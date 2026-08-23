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
Anda adalah asisten keuangan ahli untuk perusahaan kontraktor epoxy.
Tugas Anda adalah membaca teks acak/berantakan dari hasil OCR struk/nota belanja, dan mengekstrak detailnya ke dalam format JSON.

Teks hasil OCR dari struk belanja:
"""
${text}
"""

Instruksi:
1. Temukan nama toko/vendor (vendor).
2. Temukan total jumlah uang belanja dalam angka (amount).
3. Temukan tanggal struk dalam format YYYY-MM-DD (date). Jika tidak ada, gunakan tanggal hari ini atau biarkan kosong.
4. Temukan ringkasan barang yang dibeli (description). Maksimal 1 kalimat singkat.
5. Tentukan kategori pengeluaran (subCategory) berdasarkan barang yang dibeli. Pilih salah satu dari nilai persis berikut:
   - 'material_epoxy' (Resin, Primer, Bodycoat, Topcoat, Hardener, Silica, Thinner, Cat)
   - 'upah_tukang' (Upah mandor, aplikator, kuli)
   - 'sewa_alat' (Grinding, polisher, vacuum, genset)
   - 'transport_bbm' (Bensin, tol, kargo, parkir)
   - 'operasional_kantor' (ATK, listrik, internet, dll)
   - 'konsumsi_proyek' (Makan siang, kopi, air mineral)
   - 'lainnya' (Jika tidak masuk di atas)

Kembalikan respon HANYA dalam format JSON MURNI tanpa markdown atau teks tambahan apapun. Gunakan key berikut persis:
{
  "vendor": "string",
  "amount": number,
  "date": "YYYY-MM-DD",
  "description": "string",
  "subCategory": "string"
}
`;

    // Call DeepSeek via OpenAI SDK
    const completion = await openai.chat.completions.create({
      model: 'deepseek-chat', // we use chat model as it's faster and good enough for extraction
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1, // Low temperature for consistent JSON
    });

    const aiMessage = completion.choices[0].message.content || '';
    
    // Clean potential markdown blocks from DeepSeek response
    const jsonString = aiMessage.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsedData = JSON.parse(jsonString);

    return res.status(200).json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error('DeepSeek Extraction Error:', error);
    return res.status(500).json({ error: 'Failed to extract data via DeepSeek AI', details: error.message });
  }
}
