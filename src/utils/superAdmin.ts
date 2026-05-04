import { RUNTIME_ENV } from "../config/runtime-env.web";

export const isSuperAdminIdentifier = (identifier: string) => {
  if (!identifier) return false;

  const input = identifier.trim().toLowerCase();

  const normalize = (value?: string) =>
    typeof value === "string" ? value.toLowerCase() : undefined;

  const adminEmail = normalize(RUNTIME_ENV.EXPO_PUBLIC_SEED_ADMIN_EMAIL);
  const adminUsername = normalize(RUNTIME_ENV.EXPO_PUBLIC_SEED_ADMIN_USERNAME);
  const adminPhone = RUNTIME_ENV.EXPO_PUBLIC_SEED_ADMIN_PHONE;

  return (
    input === adminEmail ||
    input === adminUsername ||
    input === adminPhone
  );
};
