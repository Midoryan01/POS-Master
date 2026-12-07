// Format angka/Decimal (yang dari API berupa string, mis. "15000") menjadi "Rp 15.000"
const rupiahNumber = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function formatRupiah(value: number | string | null | undefined): string {
  const amount = Number(value ?? 0);
  return `Rp ${rupiahNumber.format(Number.isFinite(amount) ? amount : 0)}`;
}
