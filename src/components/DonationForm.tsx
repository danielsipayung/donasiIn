import { useState } from 'react';
import { ArrowLeft, Send, CheckCircle, Upload, X, Copy } from 'lucide-react';
import type { Database } from '../lib/types';
import { supabase } from '../lib/supabase';

interface DonationFormProps {
  onNavigate: (page: string) => void;
}

export default function DonationForm({ onNavigate }: DonationFormProps) {
  const [formData, setFormData] = useState({
    nama_donatur: '',
    email: '',
    no_wa: '',
    nama_barang: '',
    deskripsi: ''
  });
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [donationId, setDonationId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSelectedFiles(prev => [...prev, ...filesArray]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const imageUrls: string[] = [];
      let firstPhotoUrl = '';

      for (const file of selectedFiles) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('donation-images')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('donation-images')
          .getPublicUrl(fileName);

        imageUrls.push(publicUrl);
        if (!firstPhotoUrl) firstPhotoUrl = publicUrl;
      }

      const insertResult = await supabase
        .from('donations')
        .insert([{
          nama_donatur: formData.nama_donatur,
          email: formData.email,
          no_wa: formData.no_wa,
          nama_barang: formData.nama_barang,
          deskripsi: formData.deskripsi,
          link_foto: firstPhotoUrl,
          images: imageUrls,
          is_anonymous: isAnonymous,
          status: 'Menunggu Verifikasi'
        }] as any)
        .select()
        .single();

      if (insertResult.error) throw insertResult.error;

      const data = insertResult.data as Database['public']['Tables']['donations']['Row'] | null;

      setSuccess(true);
      setDonationId(data ? data.id : null);
      setFormData({
        nama_donatur: '',
        email: '',
        no_wa: '',
        nama_barang: '',
        deskripsi: ''
      });
      setIsAnonymous(false);
      setSelectedFiles([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('ID disalin ke clipboard!');
  };

  if (success && donationId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Donasi Berhasil Diajukan!
            </h2>
            <p className="text-gray-600 mb-6">
              Terima kasih atas donasi Anda. Tim kami akan segera memverifikasi pengajuan Anda.
            </p>
            <div className="bg-gray-50 rounded-xl p-6 mb-6">
              <p className="text-sm text-gray-600 mb-2">ID Donasi Anda:</p>
              <div className="flex items-center justify-center gap-3">
                <p className="text-2xl font-mono font-bold text-gray-900 break-all">
                  {donationId}
                </p>
                <button
                  onClick={() => copyToClipboard(donationId)}
                  className="p-2 bg-white hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                  title="Salin ID"
                >
                  <Copy className="w-5 h-5 text-gray-600" />
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Simpan ID ini untuk melacak status donasi Anda
              </p>
            </div>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  setSuccess(false);
                  setDonationId(null);
                }}
                className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium"
              >
                Berdonasi
              </button>
              <button
                onClick={() => onNavigate('status')}
                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
              >
                Cek Status
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Kembali</span>
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Berdonasi
          </h1>
          <p className="text-gray-600 mb-8">
            Isi formulir di bawah ini untuk mendata donasi Anda
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="nama_donatur" className="block text-sm font-medium text-gray-700 mb-2">
                Nama Donatur <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="nama_donatur"
                name="nama_donatur"
                value={formData.nama_donatur}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                placeholder="Masukkan nama Anda"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                placeholder="contoh: donatur@email.com"
              />
            </div>

            <div>
              <label htmlFor="no_wa" className="block text-sm font-medium text-gray-700 mb-2">
                Nomor WhatsApp <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                id="no_wa"
                name="no_wa"
                value={formData.no_wa}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                placeholder="contoh: 081234567890"
              />
            </div>

            <div>
              <label htmlFor="nama_barang" className="block text-sm font-medium text-gray-700 mb-2">
                Nama Barang <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="nama_barang"
                name="nama_barang"
                value={formData.nama_barang}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                placeholder="contoh: Pakaian Anak, Buku Pelajaran, dll"
              />
            </div>

            <div>
              <label htmlFor="deskripsi" className="block text-sm font-medium text-gray-700 mb-2">
                Deskripsi Barang <span className="text-red-500">*</span>
              </label>
              <textarea
                id="deskripsi"
                name="deskripsi"
                value={formData.deskripsi}
                onChange={handleChange}
                required
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all resize-none"
                placeholder="Jelaskan kondisi dan detail barang yang akan didonasikan"
              />
            </div>

            <div>
              <label htmlFor="photo" className="block text-sm font-medium text-gray-700 mb-2">
                Foto Barang <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="file"
                  id="photo"
                  accept="image/*"
                  multiple
                  onChange={handleFilesChange}
                  className="hidden"
                />
                <label
                  htmlFor="photo"
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 transition-colors cursor-pointer bg-gray-50 hover:bg-green-50"
                >
                  <Upload className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-700">
                    {selectedFiles.length > 0 ? `${selectedFiles.length} foto dipilih` : 'Pilih foto barang '}
                  </span>
                </label>
              </div>
              {selectedFiles.length > 0 && (
                <div className="mt-3 space-y-2">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-700 truncate flex-1">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="ml-2 p-1 hover:bg-red-100 rounded-full transition-colors"
                      >
                        <X className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-sm text-gray-500 mt-1">
                Upload satu atau lebih foto barang yang akan didonasikan (maksimal 5MB per foto)
              </p>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
              <input
                type="checkbox"
                id="is_anonymous"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500"
              />
              <label htmlFor="is_anonymous" className="text-sm text-gray-700 cursor-pointer">
                Donasi sebagai <span className="font-semibold">Anonim</span> (nama saya tidak akan ditampilkan di laporan publik)
              </label>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-4 rounded-xl hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                'Mengirim...'
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>Kirim Donasi</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
