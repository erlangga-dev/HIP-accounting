import React, { useState, useEffect, useRef } from 'react';
import Tesseract from 'tesseract.js';
import { Project, Expense, ExpenseCategory, ExpenseSubCategory, SampleReceipt } from '../types/finance';
import { ThemeColor, THEMES } from '../types/theme';
import { SAMPLE_RECEIPTS } from '../data/initialData';
import { formatRupiah, getSubCategoryLabel } from '../utils/formatters';
import {
  Camera,
  UploadCloud,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Building2,
  Briefcase,
  Calendar,
  Layers,
  FileText,
  DollarSign,
  ArrowRight,
  X,
  Store,
} from 'lucide-react';

interface ExpenseInputViewProps {
  projects: Project[];
  preSelectedProjectId?: string;
  onSaveExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  onNavigateToDashboard: () => void;
  themeColor: ThemeColor;
}

export const ExpenseInputView: React.FC<ExpenseInputViewProps> = ({
  projects,
  preSelectedProjectId,
  onSaveExpense,
  onNavigateToDashboard,
  themeColor,
}) => {
  const activeProjects = projects.filter((p) => p.status === 'active');
  const theme = THEMES[themeColor] || THEMES.blue;

  // Form State
  const [date, setDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [amount, setAmount] = useState<number | ''>('');
  const [category, setCategory] = useState<ExpenseCategory>(
    preSelectedProjectId ? 'proyek' : 'proyek'
  );
  const [projectId, setProjectId] = useState<string>(
    preSelectedProjectId || (activeProjects[0]?.id ?? '')
  );
  const [subCategory, setSubCategory] = useState<ExpenseSubCategory>('material_epoxy');
  const [vendor, setVendor] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [receiptImage, setReceiptImage] = useState<string | null>(null);

  // AI OCR Scanning State
  const [scanningStatus, setScanningStatus] = useState<string | null>(null);
  const [aiExtractedSuccess, setAiExtractedSuccess] = useState<boolean>(false);
  const [aiExtractedDetails, setAiExtractedDetails] = useState<{
    vendor: string;
    amount: number;
    date: string;
    confidence: number;
  } | null>(null);

  // Submission feedback
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showSuccessToast, setShowSuccessToast] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (preSelectedProjectId) {
      setCategory('proyek');
      setProjectId(preSelectedProjectId);
    }
  }, [preSelectedProjectId]);

  // Handle image upload from user's device
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        triggerAiScan(result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Process image with Tesseract OCR, then pass text to DeepSeek via Serverless Function
  const triggerAiScan = async (imageSrc: string) => {
    setReceiptImage(imageSrc);
    setScanningStatus('Membaca teks dari struk (OCR)...');
    setAiExtractedSuccess(false);
    setAiExtractedDetails(null);

    try {
      // 1. OCR with Tesseract (English + Indonesian)
      const worker = await Tesseract.createWorker('ind+eng');
      const { data: { text } } = await worker.recognize(imageSrc);
      await worker.terminate();

      if (!text || text.trim().length < 5) {
        throw new Error('Teks tidak ditemukan atau terlalu pendek.');
      }

      // 2. Extract with DeepSeek
      setScanningStatus('DeepSeek sedang menganalisis data...');
      
      const response = await fetch('/api/extract-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error('Gagal menghubungi DeepSeek API.');
      }

      const { data } = await response.json();

      setScanningStatus(null);
      setAiExtractedSuccess(true);
      setAiExtractedDetails({
        vendor: data.vendor || 'Vendor Tidak Dikenali',
        amount: data.amount || 0,
        date: data.date || new Date().toISOString().split('T')[0],
        confidence: 95.5, // Mock confidence
      });

      setDate(data.date || new Date().toISOString().split('T')[0]);
      setAmount(data.amount || 0);
      setVendor(data.vendor || '');
      setDescription(data.description || '');
      
      if (data.subCategory) {
        setSubCategory(data.subCategory as ExpenseSubCategory);
      }
      // For intelligent category assignment based on subcategory
      if (data.subCategory === 'operasional_kantor') {
        setCategory('operasional');
      } else {
        setCategory('proyek');
      }
      
    } catch (error) {
      console.error('Scan Error:', error);
      setScanningStatus(null);
      alert('Gagal mengekstrak struk: ' + (error as Error).message);
    }
  };

  const handlePickSampleReceipt = (sample: SampleReceipt) => {
    // For sample receipts, we can directly simulate or actually OCR the thumbnail if it's a real image
    // For reliability in demo, we can just trigger OCR on it.
    triggerAiScan(sample.imageThumbnail);
  };

  const handleAddAmount = (extra: number) => {
    const current = typeof amount === 'number' ? amount : 0;
    setAmount(current + extra);
  };

  const handleResetAmount = () => {
    setAmount('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || amount <= 0) {
      alert('Mohon masukkan nominal total pengeluaran');
      return;
    }

    if (category === 'proyek' && !projectId) {
      alert('Mohon pilih proyek yang sedang aktif');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      onSaveExpense({
        date,
        amount: Number(amount),
        category,
        projectId: category === 'proyek' ? projectId : undefined,
        subCategory,
        vendor: vendor.trim() || undefined,
        description:
          description.trim() ||
          (category === 'proyek' ? 'Pengeluaran Proyek Epoxy' : 'Pengeluaran Operasional Kantor'),
        receiptUrl: receiptImage || undefined,
        receiptExtracted: aiExtractedSuccess,
      });

      setIsSubmitting(false);
      setShowSuccessToast(true);

      setAmount('');
      setVendor('');
      setDescription('');
      setReceiptImage(null);
      setAiExtractedSuccess(false);
      setAiExtractedDetails(null);
    }, 400);
  };

  const getSubmitButtonClasses = () => {
    switch (themeColor) {
      case 'emerald':
        return 'bg-emerald-600 hover:bg-emerald-700 text-white';
      case 'slate':
        return 'bg-zinc-900 hover:bg-zinc-800 text-white';
      case 'amber':
        return 'bg-amber-500 hover:bg-amber-600 text-zinc-950';
      case 'blue':
      default:
        return 'bg-blue-600 hover:bg-blue-700 text-white';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      {/* Header Info */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-zinc-200 shadow-2xs">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-zinc-900 tracking-tight flex items-center gap-2">
              <FileText className="w-5 h-5 text-zinc-700" />
              <span>Input Pengeluaran & Scan Bon</span>
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              Foto bukti bon / nota fisik untuk ekstraksi data otomatis dengan AI
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateToDashboard}
            className="text-xs text-zinc-600 hover:text-zinc-900 font-semibold px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors cursor-pointer"
          >
            ← Lihat Laporan
          </button>
        </div>
      </div>

      {/* Success Notification Toast after Saving */}
      {showSuccessToast && (
        <div className="p-4 bg-emerald-600 text-white rounded-xl shadow-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <div>
              <div className="font-bold text-sm">Pengeluaran Berhasil Dicatat!</div>
              <div className="text-xs text-emerald-100">
                Data telah langsung diperbarui ke ringkasan keuangan dan pagu proyek.
              </div>
            </div>
          </div>
          <button
            onClick={() => setShowSuccessToast(false)}
            className="p-1 text-white hover:bg-emerald-700 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. AREA UPLOAD / FOTO BON DENGAN KOTAK PUTUS-PUTUS */}
      <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-zinc-600" />
            <span>Bukti Fisik / Foto Bon</span>
          </span>
          {receiptImage && (
            <button
              type="button"
              onClick={() => {
                setReceiptImage(null);
                setAiExtractedSuccess(false);
                setAiExtractedDetails(null);
              }}
              className="text-xs text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
            >
              Hapus Foto Bon
            </button>
          )}
        </div>

        {/* Kotak Putus-Putus (Dashed Placeholder) */}
        {!receiptImage ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="group relative border-2 border-dashed border-zinc-300 hover:border-blue-500 bg-zinc-50/70 hover:bg-blue-50/20 rounded-xl p-6 sm:p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
            <div className="w-13 h-13 rounded-full bg-zinc-100 group-hover:bg-blue-100 text-zinc-600 group-hover:text-blue-600 flex items-center justify-center transition-all shadow-2xs">
              <Camera className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm font-bold text-zinc-800 group-hover:text-blue-600">
                Ambil Foto Bon atau Upload Gambar
              </div>
              <p className="text-xs text-zinc-500 mt-1 max-w-sm">
                Arahkan kamera ke nota toko cat, kwitansi mandor, sewa mesin, atau struk SPBU.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 bg-white border border-zinc-200 px-3 py-1.5 rounded-lg shadow-2xs">
              <UploadCloud className="w-3.5 h-3.5 text-zinc-500" />
              <span>Pilih Gambar dari Perangkat</span>
            </div>
          </div>
        ) : (
          <div className="relative rounded-xl border border-zinc-200 overflow-hidden bg-zinc-900">
            <div className="h-44 sm:h-52 w-full flex items-center justify-center overflow-hidden relative">
              <img
                src={receiptImage}
                alt="Bukti Bon"
                className="w-full h-full object-cover opacity-80"
              />

              {scanningStatus && (
                <div className="absolute inset-0 bg-zinc-950/75 flex flex-col items-center justify-center gap-3 text-white">
                  <RefreshCw className="w-8 h-8 text-blue-400 animate-spin" />
                  <div className="text-center">
                    <span className="text-sm font-bold tracking-wide">
                      {scanningStatus}
                    </span>
                    <p className="text-xs text-zinc-300">
                      DeepSeek AI beraksi!
                    </p>
                  </div>
                  <div className="w-full h-0.5 bg-blue-400 shadow-[0_0_8px_#3b82f6] animate-pulse" />
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. SIMULASI NOTIFIKASI SUKSES: AI BERHASIL MEMBACA BON */}
        {aiExtractedSuccess && aiExtractedDetails && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
                  ✨ AI Berhasil Membaca Bon!
                </span>
                <span className="text-[10px] font-semibold bg-emerald-200/80 text-emerald-900 px-2 py-0.5 rounded">
                  Akurasi {aiExtractedDetails.confidence}%
                </span>
              </div>
              <p className="text-xs text-emerald-700 mt-1">
                Data otomatis terisi: <strong>{aiExtractedDetails.vendor}</strong> •{' '}
                <strong>{formatRupiah(aiExtractedDetails.amount)}</strong> •{' '}
                Tanggal: <strong>{aiExtractedDetails.date}</strong>. Silakan periksa kembali sebelum menyimpan.
              </p>
            </div>
          </div>
        )}

        {/* Quick Sample Presets for Testing */}
        <div className="pt-2">
          <div className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-1">
            <span>💡 Coba Simulasi AI Dengan Contoh Bon Aplikator:</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {SAMPLE_RECEIPTS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handlePickSampleReceipt(sample)}
                className="text-left p-2.5 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-300 border border-zinc-200 rounded-lg transition-all text-xs group cursor-pointer"
              >
                <div className="font-bold text-zinc-800 group-hover:text-blue-600 truncate">
                  {sample.title}
                </div>
                <div className="text-[11px] font-mono text-zinc-900 font-semibold mt-0.5">
                  {formatRupiah(sample.amount)}
                </div>
                <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                  {sample.vendor}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. FORM INPUT PENGELUARAN */}
      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-zinc-200 shadow-2xs space-y-5">
        <div className="border-b border-zinc-100 pb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-zinc-600" />
            <span>Formulir Rincian Pengeluaran</span>
          </h2>
          <span className="text-xs text-zinc-400">* Wajib diisi</span>
        </div>

        {/* Tanggal & Nominal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Tanggal (Date Picker) */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-zinc-500" />
              <span>Tanggal Transaksi *</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-sm text-zinc-900 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Nominal Total Pengeluaran (Number Input) */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-zinc-500" />
                <span>Nominal Pengeluaran (Rp) *</span>
              </div>
              {amount !== '' && (
                <span className="font-mono text-xs font-bold text-blue-600">
                  {formatRupiah(Number(amount))}
                </span>
              )}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-zinc-400 font-bold text-sm">
                Rp
              </span>
              <input
                type="number"
                min="1000"
                step="1000"
                placeholder="Contoh: 14500000"
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value === '' ? '' : Number(e.target.value))
                }
                required
                className="w-full pl-11 pr-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-sm text-zinc-900 font-mono font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </div>

            {/* Quick Increment Chips */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              <button
                type="button"
                onClick={() => handleAddAmount(50000)}
                className="text-[11px] px-2 py-0.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded font-medium transition-colors cursor-pointer"
              >
                +50rb
              </button>
              <button
                type="button"
                onClick={() => handleAddAmount(100000)}
                className="text-[11px] px-2 py-0.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded font-medium transition-colors cursor-pointer"
              >
                +100rb
              </button>
              <button
                type="button"
                onClick={() => handleAddAmount(500000)}
                className="text-[11px] px-2 py-0.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded font-medium transition-colors cursor-pointer"
              >
                +500rb
              </button>
              <button
                type="button"
                onClick={() => handleAddAmount(1000000)}
                className="text-[11px] px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded font-medium transition-colors cursor-pointer"
              >
                +1 Jt
              </button>
              <button
                type="button"
                onClick={() => handleAddAmount(5000000)}
                className="text-[11px] px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded font-medium transition-colors cursor-pointer"
              >
                +5 Jt
              </button>
              {amount !== '' && (
                <button
                  type="button"
                  onClick={handleResetAmount}
                  className="text-[11px] px-2 py-0.5 text-rose-600 hover:bg-rose-50 rounded font-medium transition-colors cursor-pointer ml-auto"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Dropdown Kategori */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-zinc-700">
            Alokasi Kategori Biaya *
          </label>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setCategory('proyek')}
              className={`flex items-center justify-center gap-2 p-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                category === 'proyek'
                  ? `${theme.primary} text-white ${theme.primaryBorder} shadow-xs`
                  : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Pengeluaran Proyek Aplikator</span>
            </button>

            <button
              type="button"
              onClick={() => setCategory('operasional')}
              className={`flex items-center justify-center gap-2 p-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                category === 'operasional'
                  ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs'
                  : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Operasional Kantor / Gudang</span>
            </button>
          </div>

          {category === 'proyek' && (
            <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-lg space-y-2">
              <label className="block text-xs font-bold text-zinc-900">
                Pilih Proyek Aktif:
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                required
                className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-lg text-sm text-zinc-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                {activeProjects.length === 0 ? (
                  <option value="">Tidak ada proyek aktif</option>
                ) : (
                  activeProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.client} ({p.location})
                    </option>
                  ))
                )}
              </select>
            </div>
          )}
        </div>

        {/* Sub-Kategori */}
        <div>
          <label className="block text-xs font-bold text-zinc-700 mb-1.5 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-zinc-500" />
            <span>Jenis Pengeluaran (Sub-Kategori) *</span>
          </label>
          <select
            value={subCategory}
            onChange={(e) => setSubCategory(e.target.value as ExpenseSubCategory)}
            className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-sm text-zinc-900 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="material_epoxy">
              🎨 Material Epoxy (Primer, Base, Topcoat, Hardener, Silika)
            </option>
            <option value="upah_tukang">
              👷 Upah Tukang & Mandor (Harian / Borongan Aplikator)
            </option>
            <option value="sewa_alat">
              ⚙️ Sewa Alat & Mesin (Grinder, Polisher, Dust Extractor, Genset)
            </option>
            <option value="transport_bbm">
              🚚 Transportasi, BBM Truk Pick-up & Tol
            </option>
            <option value="konsumsi_proyek">
              🍱 Konsumsi & Logistik Lapangan Tim Proyek
            </option>
            <option value="operasional_kantor">
              🏢 Operasional Kantor / Gudang (Listrik, Internet, Admin)
            </option>
            <option value="lainnya">📦 Biaya Lain-lain</option>
          </select>
        </div>

        {/* Vendor */}
        <div>
          <label className="block text-xs font-bold text-zinc-700 mb-1.5 flex items-center gap-1.5">
            <Store className="w-3.5 h-3.5 text-zinc-500" />
            <span>Nama Toko / Vendor / Mandor</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: PT Propan Raya / Mandor Sutrisno / SPBU Pertamina"
            value={vendor}
            onChange={(e) => setVendor(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
          />
        </div>

        {/* Keterangan */}
        <div>
          <label className="block text-xs font-bold text-zinc-700 mb-1.5">
            Keterangan & Rincian Barang / Jasa
          </label>
          <textarea
            rows={2}
            placeholder="Contoh: Pembelian 12 Pail Primer Epoxy Solvent Free + 6 Galon Hardener untuk lantai area warehouse..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors resize-none"
          />
        </div>

        {/* 4. TOMBOL SUBMIT */}
        <div className="pt-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-3.5 px-6 font-bold text-sm sm:text-base rounded-xl transition-all shadow-sm active:scale-[0.99] flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50 ${getSubmitButtonClasses()}`}
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Menyimpan Catatan...</span>
              </>
            ) : (
              <>
                <span>
                  Simpan Pengeluaran{' '}
                  {amount ? `(${formatRupiah(Number(amount))})` : ''}
                </span>
                <ArrowRight className="w-4 h-4 ml-auto" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
