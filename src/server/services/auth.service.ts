import "server-only";

import { prisma } from "@/server/db/prisma";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import type { AppRole } from "@/lib/roles";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  username: string | null;
  role: AppRole;
  departmentId: string | null;
};

let dummyHashPromise: Promise<string> | undefined;

function getDummyHash(): Promise<string> {
  dummyHashPromise ??= hashPassword("nexora-invalid-login-placeholder");
  return dummyHashPromise;
}

export async function authenticateUser(
  identifier: string,
  password: string,
): Promise<AuthUser | null> {
  const normalizedIdentifier = identifier.trim().toLowerCase();

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        {
          email: {
            equals: normalizedIdentifier,
            mode: "insensitive",
          },
        },
        {
          username: {
            equals: normalizedIdentifier,
            mode: "insensitive",
          },
        },
      ],
    },
    select: {
      id: true,
      name: true,
      email: true,
      username: true,
      role: true,
      departmentId: true,
      isActive: true,
      passwordHash: true,
    },
  });

  if (!user || !user.isActive || !user.passwordHash) {
    // Keep the response time comparable when the account does not exist.
    await verifyPassword(password, await getDummyHash());
    return null;
  }

  const passwordMatches = await verifyPassword(password, user.passwordHash);
  if (!passwordMatches) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    username: user.username,
    role: user.role,
    departmentId: user.departmentId,
  };
}

export async function findRegistrationConflict(
  username: string,
  email: string,
): Promise<{ username: boolean; email: boolean }> {
  const existing = await prisma.user.findMany({
    where: {
      OR: [
        {
          username: {
            equals: username,
            mode: "insensitive",
          },
        },
        {
          email: {
            equals: email,
            mode: "insensitive",
          },
        },
      ],
    },
    select: { username: true, email: true },
  });

  return {
    username: existing.some(
      (user) => user.username?.toLowerCase() === username,
    ),
    email: existing.some((user) => user.email.toLowerCase() === email),
  };
}

export async function getResearchDepartmentId(): Promise<string | null> {
  const department = await prisma.department.findUnique({
    where: { slug: "research" },
    select: { id: true },
  });

  return department?.id ?? null;
}

export async function createAnalystAccount(input: {
  name: string;
  username: string;
  email: string;
  password: string;
  departmentId: string | null;
}): Promise<AuthUser> {
  const passwordHash = await hashPassword(input.password);

  return prisma.user.create({
    data: {
      name: input.name,
      username: input.username,
      email: input.email,
      passwordHash,
      role: "ANALYST",
      availability: "AVAILABLE",
      isActive: true,
      departmentId: input.departmentId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      username: true,
      role: true,
      departmentId: true,
    },
  });
}

export async function touchLastLogin(userId: string): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { lastLoginAt: new Date() },
  });
}
