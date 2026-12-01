const DNI_PATTERN = /^\d{7,8}$/;
const DNI_EMAIL_DOMAIN = "dni.generacionia.local";

export const PASSWORD_CHANGE_PATH = "/acceso/nueva-clave";

export function isDni(identifier: string): boolean {
  return DNI_PATTERN.test(identifier);
}

export function buildDniEmail(dni: string): string {
  return `${dni}@${DNI_EMAIL_DOMAIN}`;
}

export function resolveLoginEmail(identifier: string): string {
  const normalizedIdentifier = identifier.trim().toLowerCase().replaceAll(".", "");
  return isDni(normalizedIdentifier) ? buildDniEmail(normalizedIdentifier) : identifier.trim().toLowerCase();
}

export function mustChangePassword(appMetadata: unknown): boolean {
  return (
    typeof appMetadata === "object" &&
    appMetadata !== null &&
    (appMetadata as Record<string, unknown>).must_change_password === true
  );
}
