"use client";

import React, { useState, useEffect, FormEvent } from "react";
import Image from "next/image";
import { XCircle, UploadCloud, ImageOff } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";
import type { Product, Category } from "../types";

interface ProductFormModalProps {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSave: () => void;
  apiBaseUrl: string;
}

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const ProductFormModal: React.FC<ProductFormModalProps> = ({
  product,
  categories,
  onClose,
  onSave,
  apiBaseUrl,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    buyPrice: 0,
    sellPrice: 0,
    stock: 0,
    description: "",
    supplier: "",
    expiryDate: "",
    categoryId: "" as string | number,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(
    product?.imageUrl || null
  );
  const [imagePreview, setImagePreview] = useState<string | null>(
    product?.imageUrl || null
  );
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { startUpload, isUploading } = useUploadThing("productImage", {
    uploadProgressGranularity: "all",
    onUploadProgress: (progress) => {
      setUploadProgress(progress);
    },
    onUploadError: (err) => {
      setError(err.message || "Gagal mengunggah gambar ke UploadThing.");
    },
  });

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        sku: product.sku || "",
        buyPrice: Number(product.buyPrice) || 0,
        sellPrice: Number(product.sellPrice) || 0,
        stock: Number(product.stock) || 0,
        description: product.description || "",
        supplier: product.supplier || "",
        expiryDate: product.expiryDate
          ? new Date(product.expiryDate).toISOString().split("T")[0]
          : "",
        categoryId: product.categoryId || "",
      });
      setCurrentImageUrl(product.imageUrl || null);
      setImagePreview(product.imageUrl || null);
      setImageFile(null);
      setUploadedImageUrl(null);
      setUploadProgress(0);
    } else {
      setFormData({
        name: "",
        sku: "",
        buyPrice: 0,
        sellPrice: 0,
        stock: 0,
        description: "",
        supplier: "",
        expiryDate: "",
        categoryId: "",
      });
      setCurrentImageUrl(null);
      setImagePreview(null);
      setImageFile(null);
      setUploadedImageUrl(null);
      setUploadProgress(0);
    }
  }, [product]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;

    let processedValue: string | number = value;
    if (type === "number") {
      processedValue = value === "" ? "" : Number(value);
    }
    if (name === "categoryId" && value === "") {
      processedValue = "";
    } else if (name === "categoryId") {
      processedValue = Number(value);
    }

    setFormData((prev) => ({ ...prev, [name]: processedValue }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      setUploadedImageUrl(null);
      setImagePreview(currentImageUrl);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Format gambar tidak didukung. Gunakan JPG, PNG, atau WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError("Ukuran gambar melebihi batas maksimal 2MB.");
      e.target.value = "";
      return;
    }

    setError(null);
    setImageFile(file);
    setUploadedImageUrl(null);
    setUploadProgress(0);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setUploadedImageUrl(null);
    setImagePreview(null);
    setUploadProgress(0);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      let finalImageUrl: string | undefined;
      let removeCurrentImage = false;

      if (imageFile) {
        if (uploadedImageUrl) {
          finalImageUrl = uploadedImageUrl;
        } else {
          setUploadProgress(0);
          const uploadedFiles = await startUpload([imageFile]);
          const uploadedUrl =
            uploadedFiles?.[0]?.ufsUrl || uploadedFiles?.[0]?.url;

          if (!uploadedUrl) {
            throw new Error(
              "Upload gambar gagal atau dibatalkan. Silakan coba lagi."
            );
          }

          finalImageUrl = uploadedUrl;
          setUploadedImageUrl(uploadedUrl);
        }
      } else if (!imagePreview && product && product.imageUrl) {
        removeCurrentImage = true;
      }

      const payload: Record<string, any> = {
        name: formData.name,
        buyPrice: formData.buyPrice,
        sellPrice: formData.sellPrice,
        stock: formData.stock,
        expiryDate: formData.expiryDate,
        description: formData.description || null,
        supplier: formData.supplier || null,
        categoryId:
          formData.categoryId && formData.categoryId !== ""
            ? formData.categoryId
            : null,
      };

      if (formData.sku) {
        payload.sku = formData.sku;
      }
      if (finalImageUrl) {
        payload.imageUrl = finalImageUrl;
      } else if (removeCurrentImage) {
        payload.removeCurrentImage = true;
      }

      const url = product
        ? `${apiBaseUrl}/products/${product.id}`
        : `${apiBaseUrl}/products`;
      const method = product ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({
          message: `Gagal ${
            product ? "memperbarui" : "menambah"
          } produk. Respons server tidak valid.`,
        }));
        throw new Error(
          errorData.message ||
            `Gagal ${product ? "memperbarui" : "menambah"} produk`
        );
      }

      alert(`Produk berhasil ${product ? "diperbarui" : "ditambahkan"}!`);
      onSave();
    } catch (e: any) {
      console.error("Error submitting product:", e);
      setError(e.message || "Terjadi kesalahan saat menyimpan produk.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const busy = isSubmitting || isUploading;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 print:hidden">
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-2xl w-full max-w-lg max-h-[95vh] flex flex-col">
        <div className="flex justify-between items-center mb-6 pb-3 border-b border-slate-200">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800">
            {product ? "Edit Produk" : "Tambah Produk Baru"}
          </h2>
          <button
            onClick={onClose}
            disabled={busy}
            className="text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50"
          >
            <XCircle size={28} />
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-md border border-red-200 text-sm mb-4">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-4 overflow-y-auto pr-2 custom-scrollbar flex-grow"
        >
          {/* Nama Produk */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Nama Produk*
            </label>
            <input
              type="text"
              name="name"
              id="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-navy-800 focus:border-navy-800 transition-shadow"
            />
          </div>

          {/* Harga Beli & Jual */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="buyPrice"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Harga Beli*
              </label>
              <input
                type="number"
                name="buyPrice"
                id="buyPrice"
                value={formData.buyPrice}
                onChange={handleChange}
                required
                min="0"
                step="any"
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-navy-800 focus:border-navy-800 transition-shadow"
              />
            </div>
            <div>
              <label
                htmlFor="sellPrice"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Harga Jual*
              </label>
              <input
                type="number"
                name="sellPrice"
                id="sellPrice"
                value={formData.sellPrice}
                onChange={handleChange}
                required
                min="0"
                step="any"
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-navy-800 focus:border-navy-800 transition-shadow"
              />
            </div>
          </div>

          {/* Stok & Kategori */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="stock"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Stok Awal/Saat Ini*
              </label>
              <input
                type="number"
                name="stock"
                id="stock"
                value={formData.stock}
                onChange={handleChange}
                required
                min="0"
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-navy-800 focus:border-navy-800 transition-shadow"
              />
            </div>
            <div>
              <label
                htmlFor="categoryId"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Kategori
              </label>
              <select
                name="categoryId"
                id="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-navy-800 focus:border-navy-800 bg-white transition-shadow"
              >
                <option value="">Pilih Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tanggal Kadaluwarsa & Supplier */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="expiryDate"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Tanggal Kadaluwarsa*
              </label>
              <input
                type="date"
                name="expiryDate"
                id="expiryDate"
                value={formData.expiryDate}
                onChange={handleChange}
                required
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-navy-800 focus:border-navy-800 transition-shadow"
              />
            </div>
            <div>
              <label
                htmlFor="supplier"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Supplier (Opsional)
              </label>
              <input
                type="text"
                name="supplier"
                id="supplier"
                value={formData.supplier}
                onChange={handleChange}
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-navy-800 focus:border-navy-800 transition-shadow"
              />
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Deskripsi (Opsional)
            </label>
            <textarea
              name="description"
              id="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-navy-800 focus:border-navy-800 transition-shadow"
            ></textarea>
          </div>

          {/* Upload Gambar */}
          <div>
            <label
              htmlFor="image-upload-input"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Gambar Produk
            </label>
            <div className="mt-1 flex items-center gap-4">
              {imagePreview ? (
                <div className="relative group">
                  <Image
                    src={imagePreview}
                    alt="Preview Produk"
                    width={80}
                    height={80}
                    unoptimized={
                      imagePreview.startsWith("data:") ||
                      imagePreview.endsWith(".svg")
                    }
                    className="w-20 h-20 rounded-md object-cover border border-slate-300"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={busy}
                    title="Hapus Gambar"
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity disabled:hidden"
                  >
                    <XCircle size={18} />
                  </button>
                </div>
              ) : (
                <div className="w-20 h-20 bg-slate-100 rounded-md flex items-center justify-center border-2 border-dashed border-slate-300">
                  <ImageOff size={32} className="text-slate-400" />
                </div>
              )}
              <label
                htmlFor="image-upload-input"
                className={`cursor-pointer bg-white py-2 px-3 border border-slate-300 rounded-md shadow-sm text-sm leading-4 font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-navy-800 flex items-center gap-2 ${
                  busy ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                <UploadCloud size={16} />
                <span>
                  {imageFile || currentImageUrl
                    ? "Ganti Gambar"
                    : "Unggah Gambar"}
                </span>
              </label>
              <input
                id="image-upload-input"
                name="image"
                type="file"
                disabled={busy}
                onChange={handleImageChange}
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
              />
            </div>
            {isUploading && (
              <div className="mt-2">
                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-navy-900 h-1.5 transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-xs text-navy-900 mt-1">
                  Mengunggah gambar... {uploadProgress}%
                </p>
              </div>
            )}
            <p className="text-xs text-slate-500 mt-1">
              Max. 2MB (JPG, PNG, WEBP)
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-200 mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 text-sm font-medium text-white bg-navy-900 hover:bg-navy-950 rounded-lg disabled:bg-slate-400 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
            >
              {busy ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                  {isUploading ? "Mengunggah..." : "Menyimpan..."}
                </>
              ) : product ? (
                "Simpan Perubahan"
              ) : (
                "Tambah Produk"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal;
