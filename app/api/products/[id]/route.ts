import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole, ADMIN_AND_KASIR, ADMIN_ONLY } from "@/lib/requireRole";
import { Prisma } from "@prisma/client";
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
      include: {
        category: { select: { id: true, name: true } },
      },
    });

    if (!product) {
      return NextResponse.json(
        { message: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json(product, { status: 200 });
  } catch (error) {
    console.error("Error mengambil produk:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data produk" },
      { status: 500 }
    );
  }
}

/**
 * PATCH handler untuk memperbarui produk.
 * Mendukung JSON (dengan imageUrl dari UploadThing) maupun multipart/form-data.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireRole(request, ADMIN_ONLY);
  if (!auth.ok) return auth.response;

  let serverUploadedImageUrl: string | null = null;

  try {
    const numericId = parseInt(params.id, 10);
    if (isNaN(numericId)) {
      return NextResponse.json(
        { message: "ID produk tidak valid" },
        { status: 400 }
      );
    }

    const userId = auth.userId;

    const currentProduct = await prisma.product.findUnique({
      where: { id: numericId },
    });

    if (!currentProduct) {
      return NextResponse.json(
        { message: "Produk yang akan diperbarui tidak ditemukan" },
        { status: 404 }
      );
    }

    const contentType = request.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const updateData: Prisma.ProductUpdateInput = {};

    let incomingImageUrl: string | null | undefined;
    let imageFile: File | null = null;
    let removeCurrentImage = false;

    if (isJson) {
      const body = await request.json();

      if (body.name !== undefined) updateData.name = String(body.name);
      if (body.sku !== undefined && body.sku !== "")
        updateData.sku = String(body.sku);
      if (body.buyPrice !== undefined)
        updateData.buyPrice = parseFloat(String(body.buyPrice));
      if (body.sellPrice !== undefined)
        updateData.sellPrice = parseFloat(String(body.sellPrice));
      if (body.stock !== undefined)
        updateData.stock = parseInt(String(body.stock), 10);
      if (body.description !== undefined)
        updateData.description = body.description
          ? String(body.description)
          : null;
      if (body.supplier !== undefined)
        updateData.supplier = body.supplier ? String(body.supplier) : null;
      if (body.expiryDate !== undefined && body.expiryDate)
        updateData.expiryDate = new Date(String(body.expiryDate));

      if (body.categoryId !== undefined) {
        const parsedCatId =
          body.categoryId !== null && body.categoryId !== ""
            ? parseInt(String(body.categoryId), 10)
            : NaN;
        if (!isNaN(parsedCatId)) {
          updateData.category = { connect: { id: parsedCatId } };
        } else {
          updateData.category = { disconnect: true };
        }
      }

      removeCurrentImage = body.removeCurrentImage === true;
      if (typeof body.imageUrl === "string" && body.imageUrl.trim() !== "") {
        incomingImageUrl = body.imageUrl.trim();
      } else if (body.imageUrl === null) {
        removeCurrentImage = true;
      }
    } else {
      const formData = await request.formData();

      if (formData.has("name")) updateData.name = formData.get("name") as string;
      if (formData.has("sku")) updateData.sku = formData.get("sku") as string;
      if (formData.has("buyPrice"))
        updateData.buyPrice = parseFloat(formData.get("buyPrice") as string);
      if (formData.has("sellPrice"))
        updateData.sellPrice = parseFloat(formData.get("sellPrice") as string);
      if (formData.has("stock"))
        updateData.stock = parseInt(formData.get("stock") as string, 10);
      if (formData.has("description"))
        updateData.description = formData.get("description") as string;
      if (formData.has("supplier"))
        updateData.supplier = formData.get("supplier") as string;
      if (formData.has("expiryDate"))
        updateData.expiryDate = new Date(formData.get("expiryDate") as string);

      if (formData.has("categoryId")) {
        const categoryIdStr = formData.get("categoryId") as string;
        if (categoryIdStr && !isNaN(parseInt(categoryIdStr, 10))) {
          updateData.category = {
            connect: { id: parseInt(categoryIdStr, 10) },
          };
        } else {
          updateData.category = { disconnect: true };
        }
      }

      const rawImageUrl = formData.get("imageUrl");
      if (typeof rawImageUrl === "string" && rawImageUrl.trim() !== "") {
        incomingImageUrl = rawImageUrl.trim();
      }
      const rawImage = formData.get("image");
      if (rawImage instanceof File && rawImage.size > 0) {
        imageFile = rawImage;
      }
      removeCurrentImage = formData.get("removeCurrentImage") === "true";
    }

    let oldImageToDelete: string | null = null;

    if (incomingImageUrl && incomingImageUrl !== currentProduct.imageUrl) {
      updateData.imageUrl = incomingImageUrl;
      oldImageToDelete = currentProduct.imageUrl;
    } else if (imageFile) {
      serverUploadedImageUrl = await uploadProductImageToUploadThing(imageFile);
      updateData.imageUrl = serverUploadedImageUrl;
      oldImageToDelete = currentProduct.imageUrl;
    } else if (removeCurrentImage) {
      updateData.imageUrl = null;
      oldImageToDelete = currentProduct.imageUrl;
    }

    const updatedProduct = await prisma.$transaction(async (tx) => {
      const productAfterUpdate = await tx.product.update({
        where: { id: numericId },
        data: updateData,
        include: { category: true },
      });

      if (
        typeof updateData.stock === "number" &&
        updateData.stock !== currentProduct.stock
      ) {
        const stockDifference = updateData.stock - currentProduct.stock;
        await tx.stockLog.create({
          data: {
            productId: productAfterUpdate.id,
            quantity: stockDifference,
            type: "ADJUSTMENT",
            buyPrice: productAfterUpdate.buyPrice,
            userId,
            notes: "Penyesuaian stok dari form edit produk.",
          },
        });
      }
      return productAfterUpdate;
    });

    // Hapus file lama hanya setelah transaksi database berhasil
    if (oldImageToDelete && oldImageToDelete !== updatedProduct.imageUrl) {
      await deleteStoredProductImage(oldImageToDelete);
    }

    return NextResponse.json(updatedProduct, { status: 200 });
  } catch (error: any) {
    if (serverUploadedImageUrl) {
      await deleteStoredProductImage(serverUploadedImageUrl);
    }
    console.error("Error memperbarui produk:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (
        error.code === "P2002" &&
        Array.isArray(error.meta?.target) &&
        error.meta.target.includes("sku")
      ) {
        return NextResponse.json(
          { message: "SKU sudah ada. Gunakan SKU lain." },
          { status: 409 }
        );
      }
      if (error.code === "P2025") {
        return NextResponse.json(
          { message: "Kategori atau produk yang direferensikan tidak ditemukan." },
          { status: 404 }
        );
      }
    }
    return NextResponse.json(
      {
        message: "Gagal memperbarui produk",
        error: error.message || String(error),
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireRole(request, ADMIN_ONLY);
  if (!auth.ok) return auth.response;

  try {
    const numericId = parseInt(params.id, 10);
    if (isNaN(numericId)) {
      return NextResponse.json(
        { message: "Format ID tidak valid" },
        { status: 400 }
      );
    }

    const orderItemsCount = await prisma.orderItem.count({
      where: { productId: numericId },
    });
    if (orderItemsCount > 0) {
      return NextResponse.json(
        {
          message:
            "Produk tidak dapat dihapus karena sudah ada dalam transaksi pesanan. Pertimbangkan untuk menonaktifkan produk.",
        },
        { status: 400 }
      );
    }

    const productToDelete = await prisma.product.findUnique({
      where: { id: numericId },
      select: { imageUrl: true },
    });

    await prisma.$transaction(async (tx) => {
      await tx.stockLog.deleteMany({ where: { productId: numericId } });
      await tx.product.delete({ where: { id: numericId } });
    });

    if (productToDelete?.imageUrl) {
      await deleteStoredProductImage(productToDelete.imageUrl);
    }

    return NextResponse.json({ message: "Produk berhasil dihapus" });
  } catch (error: any) {
    console.error("Error menghapus produk:", error);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { message: "Produk tidak ditemukan untuk dihapus" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      {
        message: "Gagal menghapus produk",
        error: error.message || String(error),
      },
      { status: 500 }
    );
  }
}
