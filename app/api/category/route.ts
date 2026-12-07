import { NextResponse, NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireRole, ADMIN_ONLY, ADMIN_AND_KASIR } from '@/lib/requireRole';

// GET semua kategori (admin & kasir)
export async function GET(request: NextRequest) {
  const auth = await requireRole(request, ADMIN_AND_KASIR);
  if (!auth.ok) return auth.response;

  try {
    const categories = await prisma.category.findMany();
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

// POST kategori baru (admin)
export async function POST(request: NextRequest) {
  const auth = await requireRole(request, ADMIN_ONLY);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    const name = body.name?.toString().trim();
    const description = body.description?.toString() || null;

    if (!name) {
      return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
    }

    const newCategory = await prisma.category.create({
      data: { name, description },
    });

    return NextResponse.json(newCategory, { status: 201 });
  } catch (error: any) {
    console.error('Error creating category:', error);

    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'A category with this name already exists' }, { status: 409 });
    }

    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
