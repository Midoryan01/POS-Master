import React from 'react';
import Image from 'next/image';
import { LayoutDashboard, Package, ListOrdered, FileText, History, Users, Tags } from 'lucide-react';
import type { Page } from './types/navigation';

// Tipe untuk setiap item navigasi
type NavItemData = {
  name: string;
  icon: React.ElementType;
  page: Page;
};

// Data untuk item navigasi
const navItems: NavItemData[] = [
    { name: 'Dashboard', icon: LayoutDashboard, page: 'dashboard' },
    { name: 'Produk', icon: Package, page: 'products' },
    { name: 'Kategori', icon: Tags, page: 'categories' },
    { name: 'Transaksi', icon: ListOrdered, page: 'transactions' },
    { name: 'Laporan Penjualan', icon: FileText, page: 'sales_report' },
    { name: 'Log Stok', icon: History, page: 'stock_logs' },
    { name: 'Pengguna', icon: Users, page: 'users' },
];

interface SidebarProps {
    currentPage: Page;
    setCurrentPage: (page: Page) => void;
}

// Komponen terpisah untuk setiap item di sidebar
const NavItem: React.FC<{
  item: NavItemData;
  isActive: boolean;
  onClick: () => void;
}> = ({ item, isActive, onClick }) => {
  const { name, icon: Icon } = item;

  // Menggabungkan class agar lebih mudah dibaca
  const baseClasses = "w-full flex items-center space-x-3 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg transition-all duration-200 ease-in-out text-left";
  const activeClasses = "bg-navy-700 text-white shadow-lg transform scale-105";
  const inactiveClasses = "hover:bg-navy-800 hover:text-white";
  const finalClasses = `${baseClasses} ${isActive ? activeClasses : inactiveClasses}`;

  return (
    <li>
      <button onClick={onClick} className={finalClasses}>
        <Icon className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0" />
        <span className="text-sm sm:text-base font-medium">{name}</span>
      </button>
    </li>
  );
};

// Komponen Sidebar Utama
const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage }) => {
    return (
        <aside className="w-60 md:w-64 bg-navy-900 text-navy-100 p-4 sm:p-6 flex flex-col print:hidden shadow-lg flex-shrink-0">
            <div className="flex flex-col items-center mb-6">
                <div className="bg-white rounded-xl p-1.5 shadow-md">
                    <Image src="/Logo.png" alt="Logo Warung Wongkito" width={96} height={68} className="h-auto w-24" priority />
                </div>
                <div className="mt-3 text-xl md:text-2xl font-bold text-white text-center tracking-tight">
                    Warung Wongkito
                </div>
                <div className="text-xs text-navy-300">Pempek Palembang</div>
            </div>
            <nav className="flex-1">
                <ul className="space-y-2">
                    {navItems.map(item => (
                        <NavItem
                            key={item.page}
                            item={item}
                            isActive={currentPage === item.page}
                            onClick={() => setCurrentPage(item.page)}
                        />
                    ))}
                </ul>
            </nav>
            <div className="mt-auto text-center text-xs text-navy-300 pt-6">
                © {new Date().getFullYear()} Warung Wongkito POS
            </div>
        </aside>
    );
};

export default Sidebar;
