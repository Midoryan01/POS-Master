import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole, ADMIN_AND_KASIR, ADMIN_ONLY } from "@/lib/requireRole";
import {
  deleteStoredProductImage,
  uploadProductImageToUploadThing,
} from "@/lib/uploadthing-server";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireRole(request, ADMIN_AND_KASIR);
  if (!auth.ok) return auth.response;

  try {
    const numericId = parseInt(params.id, 10);
    if (isNaN(numericId)) {
      return NextResponse.json(
        { message: "Format ID tidak valid" },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: numericId },
      select: { id: true, name: true, imageUrl: true },
    });

    if (!product) {
      return NextResponse.json(
        { message: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("Error fetching product image:", error);
    return NextResponse.json(
      { message: "Gagal mengambil gambar produk" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireRole(request, ADMIN_ONLY);
  if (!auth.ok) return auth.response;

  let uploadedUrl: string | null = null;
  try {
    const numericId = parseInt(params.id, 10);
    if (isNaN(numericId)) {
      return NextResponse.json(
        { message: "Format ID tidak valid" },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({
      where: { id: numericId },
      select: { id: true, imageUrl: true },
    });

    if (!existing) {
      return NextResponse.json(
        { message: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    const formData = await request.formData();
    const imageFile = formData.get("image");
    if (!(imageFile instanceof File) || imageFile.size === 0) {
      return NextResponse.json(
        { message: "File gambar wajib diunggah." },
        { status: 400 }
      );
    }

    uploadedUrl = await uploadProductImageToUploadThing(imageFile);

    const updated = await prisma.product.update({
      where: { id: numericId },
      data: { imageUrl: uploadedUrl },
      include: { category: true },
    });

    if (existing.imageUrl && existing.imageUrl !== uploadedUrl) {
      await deleteStoredProductImage(existing.imageUrl);
    }

    return NextResponse.json(updated, { status: 200 });
  } catch (error: any) {
    if (uploadedUrl) {
      await deleteStoredProductImage(uploadedUrl);
    }
    console.error("Error updating product image:", error);
    return NextResponse.json(
      {
        message: "Gagal mengunggah gambar produk",
        error: error.message || String(error),
      },
      { status: 500 }
    );
  }
}
