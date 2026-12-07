// app/page.tsx

"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

const WHATSAPP_URL =
  "https://wa.me/6282113278886?text=Halo%2C%20saya%20mau%20pesan%20pempek%20Warung%20Wongkito.";

// --- Komponen Ikon SVG ---
const FishIcon = () => (
  <div className="flex-shrink-0 bg-navy-100 text-navy-700 p-3 rounded-full">
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z" /><path d="M18 12v.5" /><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86" /><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33" /></svg>
  </div>
);
const CertificateIcon = () => (
  <div className="flex-shrink-0 bg-navy-100 text-navy-900 p-3 rounded-full">
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" /><path d="m9 12 2 2 4-4" /></svg>
  </div>
);
const BottleIcon = () => (
  <div className="flex-shrink-0 bg-navy-100 text-navy-700 p-3 rounded-full">
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2h4" /><path d="M10 2v4.5L7.5 9A3 3 0 0 0 7 10.7V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.3a3 3 0 0 0-.5-1.7L14 6.5V2" /><path d="M7 14h10" /></svg>
  </div>
);
const MapPinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
);

// --- Komponen Kartu Produk ---
interface ProductCardProps {
  imgSrc: string;
  title: string;
  description: string;
  alt: string;
  badge?: string;
}

const ProductCard = ({ imgSrc, title, description, alt, badge }: ProductCardProps) => (
  <motion.div
    className="bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden group h-full flex flex-col"
    whileHover={{ y: -8, scale: 1.02 }}
    transition={{ type: "spring", stiffness: 300 }}
  >
    <div className="relative w-full aspect-[4/5] bg-slate-100">
      <Image
        src={imgSrc}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="object-cover group-hover:scale-105 transition-transform duration-300"
      />
      {badge && (
        <span className="absolute top-3 left-3 bg-navy-900 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
          {badge}
        </span>
      )}
    </div>
    <div className="p-6 flex-1">
      <h3 className="text-xl font-semibold mb-2 text-navy-900">{title}</h3>
      <p className="text-slate-600 text-sm">{description}</p>
    </div>
  </motion.div>
);

// --- Komponen Utama Halaman ---
export default function HomePage() {
  const products: ProductCardProps[] = [
    {
      imgSrc: "/Pempek-Familypack.jpeg",
      title: "Pempek Family Pack",
      description: "Isi lengkap untuk keluarga: lenjer 6, telur 6, adaan 4, dan kulit 4, plus 1 botol cuko khas Palembang.",
      alt: "Pempek Palembang Family Pack Warung Wongkito",
      badge: "Favorit",
    },
    {
      imgSrc: "/Pempek-KapalSelam.jpeg",
      title: "Pempek Kapal Selam",
      description: "Pempek kapal selam isi telur utuh, isi 2, lengkap dengan 1 botol cuko.",
      alt: "Pempek Kapal Selam Warung Wongkito",
    },
    {
      imgSrc: "/Produk-Pempek.jpeg",
      title: "Personal, Tekwan & Model",
      description: "Pempek personal isi 4 (lenjer, telur, adaan, kulit), tekwan ikan dan model ikan isi tahu dengan kuah kaldu udang.",
      alt: "Menu pempek personal, tekwan, dan model Warung Wongkito",
    },
  ];

  // --- VARIAN ANIMASI untuk Framer Motion ---
  const fadeInAnimation = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: "easeInOut" },
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  // Scroll halus ke section, dikurangi tinggi header yang menempel di atas
  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const headerHeight = document.getElementById("header")?.offsetHeight ?? 0;
    const top =
      id === "top"
        ? 0
        : (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + window.scrollY - headerHeight;
    window.scrollTo({ top, behavior: "smooth" });
    history.replaceState(null, "", id === "top" ? "/" : `#${id}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header & Navigasi */}
      <motion.header
        id="header"
        className="bg-white/90 backdrop-blur-lg shadow-sm sticky top-0 z-50"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="container mx-auto px-6 py-3 flex justify-between items-center">
          <Link href="/" onClick={(e) => scrollToSection(e, "top")} className="flex items-center gap-3">
            <Image src="/Logo.png" alt="Logo Warung Wongkito" width={72} height={50} className="h-12 w-auto" priority />
            <span className="text-2xl font-bold">
              <span className="text-navy-900">Warung</span> <span className="text-navy-700">Wongkito</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#produk" onClick={(e) => scrollToSection(e, "produk")} className="text-slate-600 hover:text-navy-900 transition-colors">Menu</a>
            <a href="#tentang-kami" onClick={(e) => scrollToSection(e, "tentang-kami")} className="text-slate-600 hover:text-navy-900 transition-colors">Tentang Kami</a>
            <a href="#kontak" onClick={(e) => scrollToSection(e, "kontak")} className="text-slate-600 hover:text-navy-900 transition-colors">Kontak</a>
          </nav>
          <Link href="/login" className="bg-navy-700 text-white px-5 py-2 rounded-full hover:bg-navy-800 transition-colors text-sm font-semibold shadow-md hover:shadow-lg">
            Masuk
          </Link>
        </div>
      </motion.header>

      <main className="flex-grow">
        {/* Hero Section */}
        <section id="hero" className="relative w-full min-h-[calc(100vh-76px)] text-white overflow-hidden">
          <Image src="/Frozen-food-Pempek.jpeg" alt="Pempek Palembang Warung Wongkito dalam kemasan vakum beserta cuko" fill priority sizes="100vw" className="object-cover -z-10" />
          <div className="absolute inset-0 bg-gradient-to-br from-navy-950/90 via-navy-900/75 to-navy-800/70"></div>

          <div className="absolute inset-0 z-20 flex items-center justify-center px-6">
            <motion.div
              className="text-center w-full max-w-3xl"
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              <motion.p
                className="inline-block bg-navy-900 text-white text-sm font-semibold px-4 py-1.5 rounded-full mb-6 shadow"
                variants={fadeInAnimation}
              >
                Premium · Asli Ikan Tenggiri
              </motion.p>

              <motion.h1
                className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4"
                variants={fadeInAnimation}
              >
                Pempek Palembang Asli, Rasa Kampung Halaman
              </motion.h1>

              <motion.p
                className="text-lg md:text-xl text-slate-200 mb-8"
                variants={fadeInAnimation}
              >
                Pempek tenggiri buatan Warung Wongkito lengkap dengan cuko khas Palembang. Dikemas vakum, praktis disimpan dan tinggal goreng kapan saja.
              </motion.p>

              <motion.div variants={fadeInAnimation} className="flex flex-col sm:flex-row gap-4 justify-center">
                <a href="#produk" onClick={(e) => scrollToSection(e, "produk")} className="bg-navy-900 text-white px-8 py-4 rounded-full text-lg font-bold hover:bg-navy-950 transition-all duration-300 shadow-xl transform hover:scale-105 inline-block">
                  Lihat Menu
                </a>
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="bg-white text-navy-800 px-8 py-4 rounded-full text-lg font-bold hover:bg-slate-100 transition-all duration-300 shadow-xl transform hover:scale-105 inline-block">
                  Pesan via WhatsApp
                </a>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Menu / Produk Section */}
        <section id="produk" className="scroll-mt-20 py-20 md:py-24 bg-slate-50">
          <div className="container mx-auto px-6">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-navy-900">Menu Pempek Kami</h2>
              <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-navy-900" />
              <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
                Pilihan pempek dan olahan ikan tenggiri khas Palembang, cocok untuk keluarga maupun stok di rumah.
              </p>
            </motion.div>

            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
              variants={staggerContainer}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
            >
              {products.map((product) => (
                <motion.div key={product.title} variants={fadeInAnimation}>
                  <ProductCard {...product} />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* About Us Section */}
        <section id="tentang-kami" className="scroll-mt-20 py-20 md:py-24 bg-white overflow-hidden">
          <div className="container mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              className="order-2 md:order-1"
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-navy-900">Mengapa Pempek Warung Wongkito?</h2>
              <p className="mt-4 text-lg text-slate-600">
                Kami membuat pempek dengan resep khas Palembang dan ikan tenggiri pilihan, supaya rasa aslinya tetap terjaga sampai ke meja makan Anda.
              </p>
              <div className="mt-8 space-y-6">
                <div className="flex items-start gap-4"><FishIcon /><div><h4 className="font-semibold text-lg text-navy-900">Asli Ikan Tenggiri</h4><p className="text-slate-600">Dibuat dari ikan tenggiri premium, gurih dan kenyal khas pempek Palembang.</p></div></div>
                <div className="flex items-start gap-4"><BottleIcon /><div><h4 className="font-semibold text-lg text-navy-900">Lengkap dengan Cuko</h4><p className="text-slate-600">Setiap paket disertai cuko khas Palembang yang asam, manis, dan pedas.</p></div></div>
                <div className="flex items-start gap-4"><CertificateIcon /><div><h4 className="font-semibold text-lg text-navy-900">Bersertifikat Halal</h4><p className="text-slate-600">Nomor sertifikat halal: ID 32410040878650126.</p></div></div>
              </div>
            </motion.div>
            <motion.div
              className="relative w-full aspect-[4/5] max-h-[560px] rounded-2xl overflow-hidden shadow-2xl order-1 md:order-2"
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <Image src="/Pempek-KapalSelam.jpeg" alt="Pempek kapal selam Warung Wongkito" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </motion.div>
          </div>
        </section>

        {/* Call to Action Section */}
        <section id="kontak" className="scroll-mt-20 bg-gradient-to-r from-navy-950 to-navy-800">
          <motion.div
            className="container mx-auto px-6 py-20 text-center text-white"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <h2 className="text-3xl md:text-4xl font-bold">Kangen Pempek Palembang?</h2>
            <p className="mt-4 text-lg text-navy-100 max-w-2xl mx-auto">
              Hubungi kami melalui WhatsApp untuk pemesanan, info menu, atau peluang menjadi reseller pempek Warung Wongkito.
            </p>
            <div className="mt-8">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="bg-white text-navy-900 px-8 py-4 rounded-full text-lg font-bold hover:bg-slate-100 transition-all duration-300 shadow-xl transform hover:scale-105 inline-block">
                <span className="mr-2">✓</span> Pesan via WhatsApp (0821 1327 8886)
              </a>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Footer  */}
      <footer className="bg-navy-950 text-navy-200 py-12">
        <div className="container mx-auto px-6 text-center">
          <p className="font-bold text-lg text-white mb-1">Warung Wongkito</p>
          <p className="text-sm text-navy-300 mb-4">Pempek Palembang Premium Asli Tenggiri</p>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Millenia+Hub+Millenia+City+Telaga+Murni+Cikarang+Barat"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm inline-flex items-start justify-center gap-2 hover:text-white transition-colors max-w-xl mx-auto"
          >
            <span className="mt-0.5 flex-shrink-0">
              <MapPinIcon />
            </span>
            <span>
              Millenia Hub, Selasar belakang Millenia Hub (Bioskop). Seberang
              seafood kerang tumpah Bang Djaloe. Millenia City, Kelurahan Telaga
              Murni, Kecamatan Cikarang Barat
            </span>
          </a>
          <div className="flex justify-center space-x-6 my-6">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" aria-label="WhatsApp">WhatsApp</a>
          </div>
          <div className="mt-6 border-t border-navy-800 pt-8 text-sm">
            <p>© {new Date().getFullYear()} Warung Wongkito. Semua Hak Cipta Dilindungi.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
