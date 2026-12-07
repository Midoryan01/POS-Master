// app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Providers from "./providers"; // Impor provider yang berisi SessionProvider
import './globals.css'; 

// Konfigurasi font Inter dari Google Fonts untuk tampilan teks yang modern
const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap', // Mencegah teks tidak terlihat saat font sedang dimuat
});

// SEO Metadata default untuk seluruh situs
export const metadata: Metadata = {
  title: 'Warung Wongkito - Pempek Palembang Asli Tenggiri',
  description: 'Pempek Palembang premium asli ikan tenggiri dari Warung Wongkito, Cikarang. Tersedia pempek kapal selam, family pack, tekwan, dan model, lengkap dengan cuko khas Palembang.',
  keywords: ['pempek', 'pempek palembang', 'pempek tenggiri', 'pempek kapal selam', 'tekwan', 'model ikan', 'cuko', 'pempek cikarang', 'warung wongkito'],
  authors: [{ name: 'Warung Wongkito' }],
  // Menambahkan ikon untuk tab browser
  icons: {
    icon: '/favicon.ico', 
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={inter.className}>
      <body className="bg-slate-50 text-slate-800">
        {/*
          Membungkus seluruh aplikasi dengan Providers.
          Ini akan membuat SessionProvider tersedia untuk semua halaman,
          memungkinkan penggunaan hook useSession di mana pun.
        */}
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
