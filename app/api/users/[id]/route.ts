import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { requireRole, ADMIN_ONLY } from "@/lib/requireRole";
import { selectUserFields, VALID_ROLES } from "@/lib/userFields";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ADMIN_ONLY);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const numericId = Number(id);

  if (isNaN(numericId)) {
    return NextResponse.json({ message: "Invalid users ID" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: numericId },
    select: selectUserFields,
  });

  if (!user) {
    return NextResponse.json({ message: "users not found" }, { status: 404 });
  }

  return NextResponse.json(user);
}

// PATCH update user
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireRole(req, ADMIN_ONLY);
  if (!auth.ok) return auth.response;

  try {
    const { username, password, role, fullName, isActive } = await req.json();

    if (!username && !password && !role && !fullName && typeof isActive !== "boolean") {
      return NextResponse.json(
        { error: "Nothing to update", message: "Tidak ada data yang diubah." },
        { status: 400 }
      );
    }

    if (role && !VALID_ROLES.includes(role)) {
      return NextResponse.json(
        { error: "Invalid role", message: "Role harus ADMIN atau KASIR." },
        { status: 400 }
      );
    }

    const userId = parseInt(params.id);
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    // Admin tidak boleh mengunci dirinya sendiri
    if (userId === auth.userId && (isActive === false || (role && role !== "ADMIN"))) {
      return NextResponse.json(
        { error: "Cannot demote or deactivate yourself", message: "Anda tidak bisa menonaktifkan atau menurunkan role akun sendiri." },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const hashedPassword = password ? await bcrypt.hash(password, 10) : undefined;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        username: username || existingUser.username,
        password: hashedPassword || existingUser.password,
        role: role || existingUser.role,
        fullName: fullName || existingUser.fullName,
        isActive: typeof isActive === "boolean" ? isActive : existingUser.isActive,
      },
      select: selectUserFields,
    });

    return NextResponse.json(updatedUser, { status: 200 });
  } catch (error: any) {
    console.error("Error updating user:", error);
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Username already exists", message: "Username sudah dipakai." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ADMIN_ONLY);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const numericId = Number(id);

  if (isNaN(numericId)) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  if (numericId === auth.userId) {
    return NextResponse.json(
      { error: "Cannot delete yourself", message: "Anda tidak bisa menghapus akun sendiri." },
      { status: 400 }
    );
  }

  try {
    await prisma.user.delete({
      where: { id: numericId },
    });

    return NextResponse.json(
      { message: `User with ID ${id} has been successfully deleted` },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error deleting user:", error);
    if (error.code === "P2025") {
      return NextResponse.json({ error: "User not found", message: "User tidak ditemukan." }, { status: 404 });
    }
    if (error.code === "P2003") {
      // User sudah punya transaksi / log stok -> tidak boleh dihapus, nonaktifkan saja
      return NextResponse.json(
        {
          error: "User has related records",
          message: "User ini sudah punya riwayat transaksi/stok sehingga tidak bisa dihapus. Nonaktifkan user ini saja.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Failed to delete user" },
      { status: 500 }
    );
  }
}
