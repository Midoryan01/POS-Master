import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole, ADMIN_AND_KASIR, ADMIN_ONLY } from "@/lib/requireRole";
import {
  deleteStoredProductImage,
  uploadProductImageToUploadThing,
} from "@/lib/uploadthing-server";

// GET all products
export async function GET(request: NextRequest) {
  const auth = await requireRole(request, ADMIN_AND_KASIR);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);

    // Handle pagination
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    // Batasi limit supaya tidak bisa minta data tanpa batas (dashboard memakai 1000)
    const limit = Math.min(
      1000,
      Math.max(1, parseInt(searchParams.get("limit") || "10", 10) || 10)
    );

    // Handle search
    const search = searchParams.get("search") || "";

    // Handle category filter
    const categoryIdParam = searchParams.get("categoryId");
    const categoryId = categoryIdParam
      ? parseInt(categoryIdParam, 10)
      : undefined;

    // Handle sorting
    // Hanya kolom ini yang boleh dipakai untuk sorting
    const SORTABLE_FIELDS = ["createdAt", "name", "sellPrice", "buyPrice", "stock", "expiryDate", "sku"];
    const requestedSort = searchParams.get("sortBy") || "createdAt";
    const sortBy = SORTABLE_FIELDS.includes(requestedSort) ? requestedSort : "createdAt";
    const order = searchParams.get("order") === "asc" ? "asc" : "desc";

    // Base query conditions
    const where: any = {
      name: {
        contains: search,
      },
    };

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const total = await prisma.product.count({ where });

    const skip = (page - 1) * limit;
    const totalPages = Math.ceil(total / limit);

    const products = await prisma.product.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        [sortBy]: order,
      },
      skip,
      take: limit,
    });

    return NextResponse.json({
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data produk" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireRole(request, ADMIN_ONLY);
  if (!auth.ok) return auth.response;

  let serverUploadedImageUrl: string | null = null;

  try {
    const stockLogUserId = auth.userId;

    const contentType = request.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");

    let name: string | null = null;
    let buyPriceStr: string | null = null;
    let sellPriceStr: string | null = null;
    let stockStr: string | null = null;
    let description: string | null = null;
    let supplier: string | null = null;
    let expiryDateStr: string | null = null;
    let categoryIdStr: string | null = null;
    let imageUrl: string | null = null;
    let imageFile: File | null = null;

    if (isJson) {
      const body = await request.json();
      name = body.name ? String(body.name) : null;
      buyPriceStr =
        body.buyPrice !== undefined && body.buyPrice !== null
          ? String(body.buyPrice)
          : null;
      sellPriceStr =
        body.sellPrice !== undefined && body.sellPrice !== null
          ? String(body.sellPrice)
          : null;
      stockStr =
        body.stock !== undefined && body.stock !== null
          ? String(body.stock)
          : null;
      description = body.description ? String(body.description) : null;
      supplier = body.supplier ? String(body.supplier) : null;
      expiryDateStr = body.expiryDate ? String(body.expiryDate) : null;
      categoryIdStr =
        body.categoryId !== undefined &&
        body.categoryId !== null &&
        body.categoryId !== ""
          ? String(body.categoryId)
          : null;
      imageUrl =
        typeof body.imageUrl === "string" && body.imageUrl.trim() !== ""
          ? body.imageUrl.trim()
          : null;
    } else {
      const formData = await request.formData();
      name = formData.get("name") as string | null;
      buyPriceStr = formData.get("buyPrice") as string | null;
      sellPriceStr = formData.get("sellPrice") as string | null;
      stockStr = formData.get("stock") as string | null;
      description = formData.get("description") as string | null;
      supplier = formData.get("supplier") as string | null;
      expiryDateStr = formData.get("expiryDate") as string | null;
      categoryIdStr = formData.get("categoryId") as string | null;

      const rawImageUrl = formData.get("imageUrl");
      if (typeof rawImageUrl === "string" && rawImageUrl.trim() !== "") {
        imageUrl = rawImageUrl.trim();
      }

      const rawImage = formData.get("image");
      if (rawImage instanceof File && rawImage.size > 0) {
        imageFile = rawImage;
      }
    }

    // Validasi input wajib
    if (!name || !buyPriceStr || !sellPriceStr || !expiryDateStr) {
      return NextResponse.json(
        { message: "Data wajib tidak boleh kosong." },
        { status: 400 }
      );
    }

    // Konversi tipe data dan validasi
    const buyPrice = parseFloat(buyPriceStr);
    const sellPrice = parseFloat(sellPriceStr);
    const stock = stockStr ? parseInt(stockStr, 10) : 0;
    const categoryId = categoryIdStr ? parseInt(categoryIdStr, 10) : null;
    if (
      isNaN(buyPrice) ||
      isNaN(sellPrice) ||
      isNaN(stock) ||
      (categoryIdStr && isNaN(categoryId!))
    ) {
      return NextResponse.json(
        { message: "Input angka tidak valid." },
        { status: 400 }
      );
    }

    // Fallback upload jika request FormData masih mengirim File langsung ke endpoint ini
    if (!imageUrl && imageFile) {
      serverUploadedImageUrl = await uploadProductImageToUploadThing(imageFile);
      imageUrl = serverUploadedImageUrl;
    }

    // 1. Ambil id berikutnya untuk SKU otomatis
    const lastProduct = await prisma.product.findFirst({
      select: { id: true },
      orderBy: { id: "desc" },
    });
    const nextId = (lastProduct?.id ?? 0) + 1;
    const autoSKU = `SKU-${String(nextId).padStart(6, "0")}`;

    // Buat produk di database
    const newProduct = await prisma.product.create({
      data: {
        name,
        sku: autoSKU,
        buyPrice,
        sellPrice,
        stock,
        description: description || undefined,
        supplier: supplier || undefined,
        expiryDate: new Date(expiryDateStr),
        categoryId: categoryId || undefined,
        imageUrl,
      },
      include: {
        category: true,
      },
    });

    // Buat log stok jika ada stok awal
    if (stock > 0) {
      await prisma.stockLog.create({
        data: {
          productId: newProduct.id,
          quantity: stock,
          type: "PURCHASE",
          buyPrice,
          userId: stockLogUserId,
          notes: "Stok awal produk baru",
        },
      });
    }

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error: any) {
    if (serverUploadedImageUrl) {
      await deleteStoredProductImage(serverUploadedImageUrl);
    }
    console.error("Error creating product:", error);
    if (error.code === "P2002") {
      const target = error.meta?.target;
      return NextResponse.json(
        {
          message: "SKU atau data unik lainnya sudah ada.",
          details: String(target),
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      {
        message: "Gagal membuat produk",
        error: error.message || String(error),
      },
      { status: 500 }
    );
  }
}
