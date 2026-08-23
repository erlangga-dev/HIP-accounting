import express from 'express';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const app = express();
app.use(express.json());

const openai = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY,
});

app.post('/api/extract-receipt', async (req, res) => {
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
3. Temukan tanggal struk dalam format YYYY-MM-DD (date). Jika tidak ada, biarkan string kosong.
4. Temukan ringkasan barang yang dibeli (description). Maksimal 1 kalimat.
5. Tentukan kategori pengeluaran (subCategory) berdasarkan barang yang dibeli. Pilih dari:
   - 'material_epoxy'
   - 'upah_tukang'
   - 'sewa_alat'
   - 'transport_bbm'
   - 'operasional_kantor'
   - 'konsumsi_proyek'
   - 'lainnya'

Kembalikan respon HANYA dalam format JSON MURNI tanpa markdown. Format:
{
  "vendor": "string",
  "amount": number,
  "date": "YYYY-MM-DD",
  "description": "string",
  "subCategory": "string"
}
`;

    const completion = await openai.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
    });

    const aiMessage = completion.choices[0].message.content || '';
    const jsonString = aiMessage.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsedData = JSON.parse(jsonString);

    res.status(200).json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error('DeepSeek Extraction Error:', error);
    res.status(500).json({ error: 'Failed to extract data', details: error.message });
  }
});

const PORT = 3005;
app.listen(PORT, () => {
  console.log(`Local DeepSeek Backend running on http://localhost:${PORT}`);
});
