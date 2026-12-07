
import { PrismaClient } from '@prisma/client';


enum StockLogType {
  PURCHASE = 'PURCHASE',
  SALE = 'SALE',
}


enum OrderStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

import bcrypt from 'bcryptjs';
import { Decimal } from 'decimal.js';

const prisma = new PrismaClient();
const saltRounds = 10;

async function main() {
  console.log(`Mulai proses seeding ... 🌱`);

  // --- 1. Seed Users (Admin & Kasir) ---
  console.log('Seeding Users...');
  const hashedPasswordAdmin = await bcrypt.hash('admin123', saltRounds);
  const hashedPasswordKasir = await bcrypt.hash('kasir123', saltRounds);

  const adminUser = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPasswordAdmin,
      fullName: 'Administrator Utama',
      role: 'ADMIN',
      isActive: true,
    },
  });
  console.log(`User Admin dibuat/ditemukan: ${adminUser.username}`);

  const cashierUser1 = await prisma.user.upsert({
    where: { username: 'kasir01' },
    update: {},
    create: {
      username: 'kasir01',
      password: hashedPasswordKasir,
      fullName: 'Budi Kasir',
      role: 'KASIR',
      isActive: true,
    },
  });
  console.log(`User Kasir dibuat/ditemukan: ${cashierUser1.username}`);

  const cashierUser2 = await prisma.user.upsert({
    where: { username: 'kasir02' },
    update: {},
    create: {
      username: 'kasir02',
      password: hashedPasswordKasir, // Gunakan password yang sama atau berbeda
      fullName: 'Ani Kasirwati',
      role: 'KASIR',
      isActive: true,
    },
  });
  console.log(`User Kasir dibuat/ditemukan: ${cashierUser2.username}`);


  // --- 2. Seed Categories ---
  console.log('Seeding Categories...');
  const categoriesData = [
    { name: 'Paket Pempek', description: 'Paket pempek Palembang lengkap dengan cuko.' },
    { name: 'Pempek Satuan', description: 'Pempek Palembang asli ikan tenggiri per jenis.' },
    { name: 'Tekwan & Model', description: 'Olahan ikan tenggiri berkuah kaldu udang.' },
    { name: 'Cuko & Pelengkap', description: 'Cuko khas Palembang dan pelengkap lainnya.' },
  ];

  const createdCategories = [];
  for (const catData of categoriesData) {
    // Asumsi 'name' pada Category sudah @unique di schema.prisma
    // Jika belum, modifikasi schema dan migrate, atau gunakan logika findFirst + create/update seperti sebelumnya.
    // Untuk contoh ini, saya asumsikan name sudah @unique agar bisa pakai upsert:
    const category = await prisma.category.upsert({
        where: { name: catData.name },
        update: { description: catData.description },
        create: catData,
    });
    createdCategories.push(category);
    console.log(`Kategori dibuat/ditemukan: ${category.name}`);
  }


  // --- 3. Seed Products (Pempek Palembang Warung Wongkito) ---
  // Catatan: harga di bawah hanya contoh, sesuaikan dengan harga jual sebenarnya.
  console.log('Seeding Products...');
  const defaultImageUrl = '/Produk-Pempek.jpeg'; // Gambar menu default di folder public
  const inMonths = (months: number) => new Date(new Date().setMonth(new Date().getMonth() + months));

  const productsData = [
    {
      name: 'Pempek Family Pack', sku: 'PMP-PKT-FAMILY-001', buyPrice: new Decimal('90000.00'), sellPrice: new Decimal('120000.00'), stock: 40,
      description: 'Lenjer 6, telur 6, adaan 4, kulit 4 + 1 botol cuko.', supplier: 'Produksi Warung Wongkito', expiryDate: inMonths(3),
      categoryId: createdCategories.find(c => c.name === 'Paket Pempek')?.id, imageUrl: '/Pempek-Familypack.jpeg'
    },
    {
      name: 'Pempek Kapal Selam isi 2', sku: 'PMP-PKT-KAPAL-001', buyPrice: new Decimal('35000.00'), sellPrice: new Decimal('50000.00'), stock: 50,
      description: 'Kapal selam isi 2 + 1 botol cuko.', supplier: 'Produksi Warung Wongkito', expiryDate: inMonths(3),
      categoryId: createdCategories.find(c => c.name === 'Paket Pempek')?.id, imageUrl: '/Pempek-KapalSelam.jpeg'
    },
    {
      name: 'Pempek Personal isi 4', sku: 'PMP-PKT-PERSONAL-001', buyPrice: new Decimal('20000.00'), sellPrice: new Decimal('30000.00'), stock: 60,
      description: 'Lenjer, telur, adaan, dan kulit + cuko.', supplier: 'Produksi Warung Wongkito', expiryDate: inMonths(3),
      categoryId: createdCategories.find(c => c.name === 'Paket Pempek')?.id, imageUrl: defaultImageUrl
    },
    {
      name: 'Pempek Lenjer', sku: 'PMP-SAT-LENJER-001', buyPrice: new Decimal('8000.00'), sellPrice: new Decimal('12000.00'), stock: 80,
      description: 'Pempek lenjer asli ikan tenggiri, per potong.', supplier: 'Produksi Warung Wongkito', expiryDate: inMonths(3),
      categoryId: createdCategories.find(c => c.name === 'Pempek Satuan')?.id, imageUrl: '/Frozen-food-Pempek.jpeg'
    },
    {
      name: 'Tekwan Ikan Kuah Kaldu Udang', sku: 'PMP-TKW-IKAN-001', buyPrice: new Decimal('15000.00'), sellPrice: new Decimal('25000.00'), stock: 30,
      description: 'Tekwan ikan tenggiri dengan kuah kaldu udang.', supplier: 'Produksi Warung Wongkito', expiryDate: inMonths(1),
      categoryId: createdCategories.find(c => c.name === 'Tekwan & Model')?.id, imageUrl: defaultImageUrl
    },
    {
      name: 'Model Ikan Isi Tahu', sku: 'PMP-MDL-TAHU-001', buyPrice: new Decimal('15000.00'), sellPrice: new Decimal('25000.00'), stock: 30,
      description: 'Model ikan isi tahu dengan kuah kaldu udang.', supplier: 'Produksi Warung Wongkito', expiryDate: inMonths(1),
      categoryId: createdCategories.find(c => c.name === 'Tekwan & Model')?.id, imageUrl: defaultImageUrl
    },
    {
      name: 'Cuko Botol', sku: 'PMP-CUKO-BTL-001', buyPrice: new Decimal('7000.00'), sellPrice: new Decimal('12000.00'), stock: 100,
      description: 'Cuko khas Palembang, 1 botol.', supplier: 'Produksi Warung Wongkito', expiryDate: inMonths(6),
      categoryId: createdCategories.find(c => c.name === 'Cuko & Pelengkap')?.id, imageUrl: defaultImageUrl
    },
  ];

  const createdProducts = [];
  for (const prodData of productsData) {
    if (!prodData.categoryId) {
      console.warn(`Kategori untuk produk ${prodData.name} tidak ditemukan, produk dilewati.`);
      continue;
    }
    const product = await prisma.product.upsert({
      where: { sku: prodData.sku || `${prodData.name.replace(/\s+/g, '-')}-${Date.now()}` },
      update: { ...prodData }, // Pastikan imageUrl diperbarui jika produk sudah ada
      create: { ...prodData },
    });
    createdProducts.push(product);
    console.log(`Produk dibuat/ditemukan: ${product.name}`);
  }


  // --- 4. Seed Stock Logs (Initial Stock for Products) ---
  console.log('Seeding Stock Logs (Initial Stock)...');
  const stockLogsData = [];
  for (const product of createdProducts) {
    if (product.stock > 0) {
      stockLogsData.push({
        productId: product.id,
        quantity: product.stock,
        type: StockLogType.PURCHASE,
        buyPrice: product.buyPrice,
        userId: adminUser.id,
        notes: 'Stok awal produk',
      });
    }
  }
  if (stockLogsData.length > 0) {
    await prisma.stockLog.createMany({
      data: stockLogsData,
      skipDuplicates: true,
    });
    console.log(`${stockLogsData.length} StockLog (initial) berhasil dibuat.`);
  }


  // --- 5. Seed Orders (Contoh Beberapa Transaksi) ---
  console.log('Seeding Orders...');
  if (createdProducts.length >= 2) {
    const order1Product1 = createdProducts[0];
    const order1Product2 = createdProducts[3];

    // Pastikan produk yang diorder ada
    if (!order1Product1 || !order1Product2) {
        console.warn('Satu atau lebih produk untuk order pertama tidak ditemukan. Melewati pembuatan order pertama.');
    } else {
        const order1ItemsData = [
          {
            productId: order1Product1.id,
            quantity: 2,
            buyPrice: order1Product1.buyPrice,
            sellPrice: order1Product1.sellPrice,
            subtotal: order1Product1.sellPrice.mul(2),
          },
          {
            productId: order1Product2.id,
            quantity: 1,
            buyPrice: order1Product2.buyPrice,
            sellPrice: order1Product2.sellPrice,
            subtotal: order1Product2.sellPrice.mul(1),
          },
        ];

        const order1TotalAmount = order1ItemsData.reduce((sum, item) => sum.add(item.subtotal), new Decimal(0));

        const order1 = await prisma.order.create({
          data: {
            customerName: 'Pelanggan Setia',
            cashierId: cashierUser1.id,
            status: OrderStatus.COMPLETED,
            totalAmount: order1TotalAmount,
            amountPaid: order1TotalAmount,
            changeAmount: new Decimal(0),
            paymentMethod: 'CASH',
            items: {
              create: order1ItemsData,
            },
          },
        });
        console.log(`Order dibuat: ${order1.orderNumber} oleh ${cashierUser1.fullName}`);

        for (const item of order1ItemsData) {
          await prisma.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
          await prisma.stockLog.create({
            data: {
              productId: item.productId,
              quantity: -item.quantity,
              type: StockLogType.SALE,
              userId: cashierUser1.id,
              notes: `Penjualan dari order ${order1.orderNumber}`,
            },
          });
        }
        console.log(`Stok produk diupdate dan StockLog (SALE) dibuat untuk order ${order1.orderNumber}`);
    }

    const order2Product1 = createdProducts[4];
    if (order2Product1 && order2Product1.stock > 0) {
        const order2ItemsData = [
            {
                productId: order2Product1.id,
                quantity: 1,
                buyPrice: order2Product1.buyPrice,
                sellPrice: order2Product1.sellPrice,
                subtotal: order2Product1.sellPrice.mul(1),
            }
        ];
        const order2TotalAmount = order2ItemsData.reduce((sum, item) => sum.add(item.subtotal), new Decimal(0));

        const order2 = await prisma.order.create({
            data: {
                customerName: 'Pelanggan Baru',
                cashierId: cashierUser2.id,
                status: OrderStatus.PENDING,
                totalAmount: order2TotalAmount,
                paymentMethod: 'CASH',
                items: {
                    create: order2ItemsData,
                },
            },
        });
        console.log(`Order (PENDING) dibuat: ${order2.orderNumber} oleh ${cashierUser2.fullName}`);
    } else {
        console.log(`Produk ${createdProducts[4]?.name || 'Tekwan'} tidak tersedia atau stok habis untuk Order 2.`);
    }
  } else {
    console.log('Tidak cukup produk untuk membuat contoh order.');
  }

  console.log(`Proses seeding selesai. 🎉`);
}

main()
  .catch(async (e) => {
    console.error('Terjadi kesalahan saat seeding:', e);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });