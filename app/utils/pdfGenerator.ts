import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import { formatRupiah } from '@/app/utils/formatRupiah';
// Tipe data yang telah diproses yang akan kita teruskan ke fungsi ini
type ProcessedSoldItem = ReturnType<typeof Array.prototype.flatMap<any>>[0];

export const generateSalesReportPDF = (
    items: ProcessedSoldItem[], 
    dateRange: { start: string, end: string },
    totalRevenue: number,
    totalProfit: number,
    userName: string = 'ADMIN'
) => {
    // Inisialisasi dokumen PDF
    const doc = new jsPDF();

    // Judul Dokumen
    doc.setFontSize(18);
    doc.text("Laporan Penjualan", 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);

    // Informasi Filter Tanggal
    if (dateRange.start && dateRange.end) {
        const formattedStartDate = new Date(dateRange.start).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
        const formattedEndDate = new Date(dateRange.end).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
        doc.text(`Periode: ${formattedStartDate} - ${formattedEndDate}`, 14, 30);
    } else {
        doc.text("Periode: Semua Waktu", 14, 30);
    }

    doc.text(`Dicetak oleh: ${userName}`, 14, 38);
    doc.text(
    `Waktu Cetak: ${new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })}`,
    14,
    46
    );
    const startY = 48;
    // Buat salinan array dan urutkan berdasarkan tanggal ascending
    const sortedItems = [...items].sort((a, b) => new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime());
    
    const tableColumns = ["No", "Tanggal", "No. Order", "Produk", "Qty", "Harga Jual", "Profit"];
    // Gunakan 'sortedItems' yang sudah diurutkan untuk membuat baris tabel
    const tableRows = sortedItems.map((item, index) => [
        index + 1,
        new Date(item.orderDate).toLocaleDateString('id-ID'),
        item.orderNumber,
        item.product.name,
        item.quantity,
        `${formatRupiah(item.sellPrice)}`,
        `${formatRupiah(item.profit)}`
    ]);

    autoTable(doc, {
        head: [tableColumns],
        body: tableRows,
        startY: 56,
        theme: 'grid',
        headStyles: { fillColor: [31, 90, 150] },
    });
    
    const finalY = (doc as any).lastAutoTable.finalY || 200;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    
    const revenueText = `Total Pendapatan: ${formatRupiah(totalRevenue)}`;
    const profitText = `Total Keuntungan:  ${formatRupiah(totalProfit)}`;
    
    doc.text(revenueText, 14, finalY + 10);
    doc.setTextColor(29, 63, 100);
    doc.text(profitText, 14, finalY + 18);

    const fileName = `Laporan_Penjualan_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
};