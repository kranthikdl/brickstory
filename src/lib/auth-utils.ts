export function isUnauthorizedError(error: Error): boolean {
  return /^401: .*Unauthorized/.test(error.message);
}

export function redirectToLogin() {
  setTimeout(() => {
    window.location.href = "/api/login";
  }, 500);
}

export function getInitials(firstName?: string | null, lastName?: string | null): string {
  return (firstName?.[0] || "") + (lastName?.[0] || "");
}

export function getDisplayName(firstName?: string | null, lastName?: string | null): string {
  if (firstName && lastName) return `${firstName} ${lastName}`;
  if (firstName) return firstName;
  if (lastName) return lastName;
  return "User";
}
