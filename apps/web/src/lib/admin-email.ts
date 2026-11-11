// This public identity controls navigation and account protection only.
// The API independently verifies Firebase tokens and authorizes every request.
export const ADMIN_EMAIL = (
  process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim() || "luandev93@gmail.com"
).toLowerCase();

export function isAdminEmail(email: string | null | undefined): boolean {
  return email?.trim().toLowerCase() === ADMIN_EMAIL;
}
