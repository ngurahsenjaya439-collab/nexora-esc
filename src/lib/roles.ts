export const ROLE_VALUES = [
  "DIRECTOR",
  "MANAGER",
  "ANALYST",
  "MARKETING",
] as const;

export type AppRole = (typeof ROLE_VALUES)[number];

export const LEADERSHIP_ROLES = ["DIRECTOR", "MANAGER"] as const;

export const MARKETING_ROLE = "MARKETING" as const;

export function isLeadershipRole(
  role: string,
): role is "DIRECTOR" | "MANAGER" {
  return role === "DIRECTOR" || role === "MANAGER";
}

export function isMarketingRole(role: string): role is "MARKETING" {
  return role === MARKETING_ROLE;
}

export function isReadOnlyRole(role: string): boolean {
  return isMarketingRole(role);
}

export function canViewResearch(role: string): boolean {
  return ROLE_VALUES.includes(role as AppRole);
}

export function canMutateResearch(role: string): boolean {
  return isLeadershipRole(role) || role === "ANALYST";
}

export function canManageResearch(role: string): boolean {
  return isLeadershipRole(role);
}

export function canSubmitResearch(role: string): boolean {
  return role === "ANALYST";
}

export function canReviewResearch(role: string): boolean {
  return isLeadershipRole(role);
}

export function canAccessMyTasks(role: string): boolean {
  return role === "ANALYST";
}

export function canAccessTeam(role: string): boolean {
  return isLeadershipRole(role);
}

export function canUpdateAvailability(role: string): boolean {
  return !isMarketingRole(role);
}

export function canResolveRevisionNotes(
  role: string,
  isAssigned: boolean,
): boolean {
  return canMutateResearch(role) && (isLeadershipRole(role) || isAssigned);
}

export function canToggleDod(role: string, isAssigned: boolean): boolean {
  return canMutateResearch(role) && (isLeadershipRole(role) || isAssigned);
}

export const ROLE_LABELS: Record<AppRole, string> = {
  DIRECTOR: "Director",
  MANAGER: "Manager",
  ANALYST: "Analyst",
  MARKETING: "Marketing",
};
