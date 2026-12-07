// Field user yang aman dikembalikan ke client (TANPA password)
export const selectUserFields = {
  id: true,
  username: true,
  fullName: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const VALID_ROLES = ["ADMIN", "KASIR"];
