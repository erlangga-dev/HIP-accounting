import { VercelRequest, VercelResponse } from '@vercel/node';
import OpenAI from 'openai';

// Initialize OpenAI client pointing to DeepSeek API
const openai = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY,
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'No text provided for extraction.' });
  }

  try {
    const prompt = `
Anda adalah asisten keuangan ahli yang menganalisis teks hasil OCR dari struk, nota, bon, invoice, atau kwitansi Indonesia.
Teks dari OCR sering kali berantakan, salah huruf, atau terpotong. Gunakan logika dan konteks untuk menebak data yang benar.

Teks hasil OCR:
"""
${text}
"""

INSTRUKSI PENTING:
1. VENDOR: Temukan nama toko, perusahaan, atau penyedia jasa. Cari di bagian atas struk (logo, header). Contoh: "Rosalia Express", "Indomaret", "SPBU Pertamina", dll.
2. AMOUNT (TOTAL UANG): Cari angka terbesar yang merupakan TOTAL BAYAR / GRAND TOTAL. Biasanya ada kata "Total", "Total Bayar", "Grand Total", "Jumlah", atau "Rp" di dekatnya. HARUS berupa angka bulat tanpa titik pemisah ribuan. Contoh: jika tertulis "Rp.198.000" atau "Rp 198.000", maka amount = 198000. Jika tertulis "1.450.000", maka amount = 1450000. JANGAN masukkan 0 kecuali benar-benar tidak ada angka sama sekali.
3. DATE (TANGGAL): Cari tanggal transaksi. Format output: YYYY-MM-DD. Cari kata "Tgl", "Tanggal", "Date", atau pola tanggal seperti "13-02-2026", "2026-02-13", "13 Feb 2026". Jika tidak ditemukan, kembalikan string kosong "".
4. DESCRIPTION: Ringkasan singkat isi transaksi dalam 1 kalimat. Contoh: "Pengiriman paket via Rosalia Express ke Karanganyar", "Pembelian bahan bangunan", dll.
5. SUBCATEGORY: Pilih SATU dari daftar berikut yang paling cocok:
   - 'material_epoxy' (Material bangunan, cat, resin, primer, semen, pasir, besi)
   - 'upah_tukang' (Upah pekerja, mandor, tukang, kuli)
   - 'sewa_alat' (Sewa mesin, alat berat, genset, scaffolding)
   - 'transport_bbm' (Bensin, solar, tol, parkir, pengiriman barang, ekspedisi, kargo, ongkir)
   - 'operasional_kantor' (ATK, listrik, internet, sewa kantor, pulsa)
   - 'konsumsi_proyek' (Makan, minum, snack, katering)
   - 'lainnya' (Jika tidak cocok dengan kategori manapun)

PENTING: Kembalikan HANYA JSON murni tanpa markdown, tanpa backtick, tanpa penjelasan. Format PERSIS:
{"vendor":"string","amount":number,"date":"YYYY-MM-DD","description":"string","subCategory":"string"}
`;

    const completion = await openai.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
    });

    const aiMessage = completion.choices[0].message.content || '';
    
    // Clean potential markdown blocks from DeepSeek response
    const jsonString = aiMessage.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsedData = JSON.parse(jsonString);

    // Robust amount parsing: handle Indonesian formats like "198.000" or "Rp.198.000"
    let amount = parsedData.amount;
    if (typeof amount === 'string') {
      // Remove "Rp", "Rp.", spaces, and dots as thousand separators
      const cleaned = amount.replace(/[Rp.\s]/gi, '').replace(/,/g, '');
      amount = parseInt(cleaned, 10) || 0;
    }
    if (typeof amount === 'number' && amount < 1000 && amount > 0) {
      // If DeepSeek returned 198 instead of 198000, it probably dropped the ".000"
      amount = amount * 1000;
    }

    // Fallback: if amount is still 0, try to extract from raw OCR text
    if (!amount || amount === 0) {
      const amountPatterns = [
        /(?:total\s*bayar|grand\s*total|total|jumlah)\s*[:\s]*(?:rp\.?\s*)?([0-9][0-9.,]*)/gi,
        /rp\.?\s*([0-9][0-9.,]{4,})/gi,
      ];
      for (const pattern of amountPatterns) {
        const match = pattern.exec(text);
        if (match) {
          const cleaned = match[1].replace(/\./g, '').replace(/,/g, '');
          const parsed = parseInt(cleaned, 10);
          if (parsed > 0) {
            amount = parsed;
            break;
          }
        }
      }
    }

    parsedData.amount = amount;

    return res.status(200).json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error('DeepSeek Extraction Error:', error);
    return res.status(500).json({ error: 'Failed to extract data via DeepSeek AI', details: error.message });
  }
}
