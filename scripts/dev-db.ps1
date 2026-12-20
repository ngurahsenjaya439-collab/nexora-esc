param(
  [ValidateSet("start", "stop", "status", "init")]
  [string]$Action = "start"
)

$ErrorActionPreference = "Stop"

$PgBin = "C:\Program Files\PostgreSQL\18\bin"
$PgData = Join-Path $env:LOCALAPPDATA "NEXORA\pgdata"
$PgLog = Join-Path $env:LOCALAPPDATA "NEXORA\pg.log"
$PgStdout = Join-Path $env:LOCALAPPDATA "NEXORA\pg-stdout.log"
$PgStderr = Join-Path $env:LOCALAPPDATA "NEXORA\pg-stderr.log"
$PgPort = 5434
$Database = "nexora"
$PgHost = "127.0.0.1"

# Jangan biarkan psql menggantung saat server setengah hidup.
$env:PGCONNECT_TIMEOUT = "5"

function Test-PgReady {
  & "$PgBin\pg_isready.exe" -h $PgHost -p $PgPort -U postgres -d postgres -t 3 *> $null
  return $LASTEXITCODE -eq 0
}

function Get-PostmasterPid {
  $lockFile = Join-Path $PgData "postmaster.pid"
  if (-not (Test-Path $lockFile)) {
    return $null
  }
  $firstLine = Get-Content -LiteralPath $lockFile -TotalCount 1 -ErrorAction SilentlyContinue
  if ($firstLine -match "^\d+$") {
    return [int]$firstLine
  }
  return $null
}

function Remove-StalePostmasterPid {
  $lockFile = Join-Path $PgData "postmaster.pid"
  if (-not (Test-Path $lockFile)) {
    return
  }
  $postmasterPid = Get-PostmasterPid
  if ($null -eq $postmasterPid) {
    Remove-Item -LiteralPath $lockFile -Force
    Write-Host "postmaster.pid tidak valid, dihapus."
    return
  }

  $process = Get-Process -Id $postmasterPid -ErrorAction SilentlyContinue
  $isOurCluster = $false
  if ($null -ne $process -and $process.ProcessName -eq "postgres") {
    $commandLine = (Get-CimInstance Win32_Process -Filter "ProcessId = $postmasterPid" -ErrorAction SilentlyContinue).CommandLine
    if ($commandLine) {
      $normalizedData = $PgData.Replace("\", "/").ToLowerInvariant()
      $normalizedCommand = $commandLine.Replace("\", "/").ToLowerInvariant()
      $isOurCluster = $normalizedCommand.Contains($normalizedData)
    }
  }

  if (-not $isOurCluster) {
    Remove-Item -LiteralPath $lockFile -Force
    Write-Host "postmaster.pid basi (PID $postmasterPid), dihapus."
  }
}

function Get-PortOwnerPid {
  try {
    $connection = Get-NetTCPConnection -LocalPort $PgPort -State Listen -ErrorAction Stop |
      Select-Object -First 1
    if ($null -ne $connection) {
      return $connection.OwningProcess
    }
  } catch {
    return $null
  }
  return $null
}

function Start-PgServer {
  Remove-StalePostmasterPid

  # Jalankan postgres langsung (bukan lewat pg_ctl) agar proses induk tidak
  # menunggu handle stdout yang diwariskan oleh child pg_ctl.
  $process = Start-Process -FilePath "$PgBin\postgres.exe" `
    -ArgumentList "-D `"$PgData`" -p $PgPort" `
    -RedirectStandardOutput $PgStdout `
    -RedirectStandardError $PgStderr `
    -WindowStyle Hidden `
    -PassThru

  for ($attempt = 0; $attempt -lt 60; $attempt++) {
    Start-Sleep -Milliseconds 500
    if (Test-PgReady) {
      return $true
    }
    if ($process.HasExited) {
      break
    }
  }

  return (Test-PgReady)
}

if ($Action -eq "init") {
  if (Test-Path $PgData) {
    Write-Host "Cluster sudah ada: $PgData"
    exit 0
  }
  New-Item -ItemType Directory -Force -Path (Split-Path $PgData) | Out-Null
  & "$PgBin\initdb.exe" -D $PgData -U postgres --auth=trust --encoding=UTF8 --locale=C
  Write-Host "Cluster dibuat: $PgData"
  exit 0
}

if ($Action -eq "start") {
  if (-not (Test-Path $PgData)) {
    New-Item -ItemType Directory -Force -Path (Split-Path $PgData) | Out-Null
    & "$PgBin\initdb.exe" -D $PgData -U postgres --auth=trust --encoding=UTF8 --locale=C | Out-Null
    Write-Host "Cluster dev dibuat: $PgData"
  }

  if (-not (Test-PgReady)) {
    # Server mungkin masih hidup tetapi macet (mis. selesai shutdown paksa).
    $postmasterPid = Get-PostmasterPid
    if ($null -ne $postmasterPid -and (Get-Process -Id $postmasterPid -ErrorAction SilentlyContinue)) {
      Write-Host "Server tidak merespons (PID $postmasterPid), menghentikan paksa..."
      & "$PgBin\pg_ctl.exe" -D $PgData stop -m immediate -w -t 30 *> $null
      Start-Sleep -Seconds 1
    }

    $started = Start-PgServer

    if (-not $started) {
      Write-Host "Percobaan start gagal, mencoba restart bersih..."
      & "$PgBin\pg_ctl.exe" -D $PgData stop -m immediate -w -t 30 *> $null
      Start-Sleep -Seconds 1
      $started = Start-PgServer
    }

    if (-not $started) {
      $ownerPid = Get-PortOwnerPid
      if ($null -ne $ownerPid) {
        $owner = Get-Process -Id $ownerPid -ErrorAction SilentlyContinue
        if ($null -ne $owner -and $owner.ProcessName -ne "postgres") {
          Write-Error "Port $PgPort dipakai proses lain: $($owner.ProcessName) (PID $ownerPid). Hentikan proses tersebut atau ubah port."
          exit 1
        }
      }
      if (Test-Path $PgStderr) {
        $errorTail = Get-Content -LiteralPath $PgStderr -Tail 5 -ErrorAction SilentlyContinue
        if ($errorTail) {
          Write-Host "Error terakhir:"
          $errorTail | ForEach-Object { Write-Host "  $_" }
        }
      }
      Write-Error "PostgreSQL dev gagal start. Cek log: $PgLog dan $PgStderr"
      exit 1
    }
  }

  $exists = & "$PgBin\psql.exe" -w -h $PgHost -p $PgPort -U postgres -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname = '$Database'"
  if ($exists -ne "1") {
    & "$PgBin\createdb.exe" -h $PgHost -p $PgPort -U postgres $Database
    Write-Host "Database '$Database' dibuat."
  }

  Write-Host "PostgreSQL dev siap di localhost:$PgPort (database: $Database)"
  exit 0
}

if ($Action -eq "stop") {
  if (-not (Test-Path $PgData)) {
    Write-Host "Cluster dev belum dibuat."
    exit 0
  }

  if (-not (Test-PgReady) -and $null -eq (Get-PostmasterPid)) {
    Write-Host "PostgreSQL dev sudah berhenti."
    exit 0
  }

  & "$PgBin\pg_ctl.exe" -D $PgData stop -m fast -w -t 60
  if ($LASTEXITCODE -ne 0 -or (Test-PgReady)) {
    Write-Host "Fast shutdown gagal, mencoba immediate shutdown..."
    & "$PgBin\pg_ctl.exe" -D $PgData stop -m immediate -w -t 30
  }

  if (Test-PgReady) {
    Write-Error "PostgreSQL dev masih berjalan di port $PgPort."
    exit 1
  }

  Write-Host "PostgreSQL dev dihentikan."
  exit 0
}

if ($Action -eq "status") {
  if (Test-PgReady) {
    Write-Host "PostgreSQL dev AKTIF di localhost:$PgPort (database: $Database)."
    exit 0
  }
  Write-Host "PostgreSQL dev TIDAK aktif di port $PgPort."
  exit 1
}
