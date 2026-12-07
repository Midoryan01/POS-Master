import { NextResponse, NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireRole, ADMIN_ONLY, ADMIN_AND_KASIR } from '@/lib/requireRole';

// GET category by ID (admin & kasir)
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ADMIN_AND_KASIR);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const numericId = Number(id);

    if (isNaN(numericId)) {
      return NextResponse.json({ error: 'Invalid ID format' }, { status: 400 });
    }

    const category = await prisma.category.findUnique({
      where: { id: numericId },
      include: {
        products: {
          select: {
            id: true,
            name: true,
            description: true,
            sellPrice: true,
            stock: true,
            supplier: true,
            sku: true,
          },
        },
      },
    });

    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    return NextResponse.json(category);
  } catch (error) {
    console.error('Error fetching category:', error);
    return NextResponse.json({ error: 'Failed to fetch category' }, { status: 500 });
  }
}

// PATCH category (admin)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, ADMIN_ONLY);
  if (!auth.ok) return auth.response;

  try {
    const { name, description } = await req.json();

    const categoryId = parseInt((await params).id);
    if (isNaN(categoryId)) {
      return NextResponse.json({ error: 'Invalid category ID' }, { status: 400 });
    }

    if (!name && !description) {
      return NextResponse.json(
        { error: 'At least one of name or description is required' },
        { status: 400 }
      );
    }

    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!existingCategory) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    const updatedCategory = await prisma.category.update({
      where: { id: categoryId },
      data: {
        name: name || existingCategory.name,
        description: description || existingCategory.description,
      },
    });

    return NextResponse.json(updatedCategory, { status: 200 });
  } catch (error: any) {
    console.error('Error updating category:', error);

    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'A category with this name already exists' }, { status: 409 });
    }

    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

// DELETE category (admin)
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ADMIN_ONLY);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  try {
    if (isNaN(Number(id))) {
      return NextResponse.json({ error: 'Invalid ID format' }, { status: 400 });
    }

    await prisma.category.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ message: 'Category deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting category:', error);
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    if (error.code === 'P2003') {
      return NextResponse.json({ error: 'Cannot delete category with associated products' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
