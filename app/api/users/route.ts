import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { requireRole, ADMIN_ONLY } from "@/lib/requireRole";
import { selectUserFields, VALID_ROLES } from "@/lib/userFields";

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ADMIN_ONLY);
  if (!auth.ok) return auth.response;

  try {
    const users = await prisma.user.findMany({
      select: selectUserFields,
    });
    return NextResponse.json(users, { status: 200 });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ADMIN_ONLY);
  if (!auth.ok) return auth.response;

  try {
    const { username, password, role, fullName, isActive } = await req.json();
    if (!username || !password || !role) {
      return NextResponse.json(
        { error: "Username, password, and role are required", message: "Username, password, dan role wajib diisi." },
        { status: 400 }
      );
    }
    if (!VALID_ROLES.includes(role)) {
      return NextResponse.json(
        { error: "Invalid role", message: "Role harus ADMIN atau KASIR." },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Username already exists", message: "Username sudah dipakai." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role,
        fullName: fullName || "",
        isActive: typeof isActive === "boolean" ? isActive : true,
      },
      select: selectUserFields,
    });

    return NextResponse.json(newUser, { status: 201 });
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}
