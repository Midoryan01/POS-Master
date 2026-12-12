// lib/qris.ts
// Mengubah QRIS statis toko menjadi QRIS "dinamis" yang nominalnya sudah terisi.
// Hanya tag 01 (statis -> dinamis), tag 54 (nominal), dan tag 63 (CRC) yang diubah.
// Data merchant (tag 26-51) tidak disentuh, jadi dana tetap masuk ke akun GoPay Merchant toko.

/**
 * Isi teks QRIS statis toko, hasil decode dari public/QRIS WARUNG WONGKITO.jpg
 * (GoPay Merchant, NMID ID1025380379988). Kalau QRIS toko diganti, decode
 * gambar barunya lalu ganti string ini.
 */
export const QRIS_STATIC =
  "00020101021126610014COM.GO-JEK.WWW01189360091431929440010210G1929440010303UMI51440014ID.CO.QRIS.WWW0215ID10253803799880303UMI5204549953033605802ID5925Warung Wong Kito, Cibitun6006BEKASI61051752062070703A0163046E9E";

type TLV = { tag: string; value: string };

/** CRC16-CCITT (poly 0x1021, init 0xFFFF), sesuai spesifikasi EMVCo/QRIS. */
export function crc16(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function parseTLV(payload: string): TLV[] {
  const items: TLV[] = [];
  let i = 0;
  while (i < payload.length) {
    const tag = payload.slice(i, i + 2);
    const len = parseInt(payload.slice(i + 2, i + 4), 10);
    if (Number.isNaN(len)) throw new Error("Format QRIS tidak valid.");
    items.push({ tag, value: payload.slice(i + 4, i + 4 + len) });
    i += 4 + len;
  }
  return items;
}

function buildTLV(items: TLV[]): string {
  return items
    .map((t) => t.tag + String(t.value.length).padStart(2, "0") + t.value)
    .join("");
}

/**
 * Menghasilkan teks QRIS dengan nominal terkunci.
 * @param amount nominal dalam rupiah (dibulatkan ke rupiah terdekat)
 */
export function toDynamicQris(amount: number, staticQris: string = QRIS_STATIC): string {
  const nominal = Math.round(amount);
  if (!(nominal > 0)) throw new Error("Nominal QRIS harus lebih dari 0.");

  // Buang CRC lama, nominal lama, dan indikator tip (55/56/57) bila ada.
  const items = parseTLV(staticQris.trim()).filter(
    (t) => !["54", "55", "56", "57", "63"].includes(t.tag)
  );

  // 11 = statis, 12 = dinamis
  const poi = items.find((t) => t.tag === "01");
  if (poi) poi.value = "12";

  // Sisipkan nominal tepat setelah tag 53 (mata uang)
  const idx53 = items.findIndex((t) => t.tag === "53");
  items.splice(idx53 + 1, 0, { tag: "54", value: String(nominal) });

  const body = buildTLV(items) + "6304";
  return body + crc16(body);
}

/** Nama merchant (tag 59) dari teks QRIS, untuk ditampilkan di layar. */
export function getQrisMerchantName(staticQris: string = QRIS_STATIC): string {
  return parseTLV(staticQris.trim()).find((t) => t.tag === "59")?.value ?? "";
}
