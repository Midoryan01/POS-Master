// lib/requireRole.ts
import { getToken, type JWT } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

export type Role = "ADMIN" | "KASIR";

export const ADMIN_ONLY: Role[] = ["ADMIN"];
export const ADMIN_AND_KASIR: Role[] = ["ADMIN", "KASIR"];

type AuthResult =
  | { ok: true; token: JWT; userId: number }
  | { ok: false; response: NextResponse };

/**
 * Cek apakah request berasal dari user yang login dan punya salah satu role yang diizinkan.
 * Pakai di awal setiap handler API:
 *
 *   const auth = await requireRole(req, ADMIN_ONLY);
 *   if (!auth.ok) return auth.response;
 */
export async function requireRole(
  req: NextRequest | Request,
  roles: Role[]
): Promise<AuthResult> {
  const token = await getToken({
    req: req as NextRequest,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Silakan login terlebih dahulu.", message: "Silakan login terlebih dahulu." },
        { status: 401 }
      ),
    };
  }

  if (!roles.includes(token.role as Role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Anda tidak memiliki akses.", message: "Anda tidak memiliki akses." },
        { status: 403 }
      ),
    };
  }

  const userId = parseInt(String(token.id), 10);
  if (Number.isNaN(userId)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Sesi tidak valid, silakan login ulang.", message: "Sesi tidak valid, silakan login ulang." },
        { status: 401 }
      ),
    };
  }

  return { ok: true, token, userId };
}
