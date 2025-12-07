import { useState } from 'react';
import { ArrowLeft, Search, Package, Truck, CheckCircle, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getLogoPath } from '../lib/assets';
import type { Donation } from '../lib/types';

interface StatusCheckProps {
  onNavigate: (page: string) => void;
}

export default function StatusCheck({ onNavigate }: StatusCheckProps) {
  const [donationId, setDonationId] = useState('');
  const [loading, setLoading] = useState(false);
  const [donation, setDonation] = useState<Donation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setDonation(null);

    try {
      const { data, error: searchError } = await supabase
        .from('donations')
        .select('*')
        .eq('id', donationId.trim())
        .maybeSingle();

      if (searchError) throw searchError;

      if (!data) {
        setError('ID Donasi tidak ditemukan. Pastikan ID yang Anda masukkan benar.');
      } else {
        setDonation(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Menunggu Verifikasi':
        return <Clock className="w-8 h-8 text-yellow-600" />;
      case 'Dijemput Kurir':
        return <Truck className="w-8 h-8 text-blue-600" />;
      case 'Disalurkan':
        return <CheckCircle className="w-8 h-8 text-green-600" />;
      default:
        return <Package className="w-8 h-8 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Menunggu Verifikasi':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Dijemput Kurir':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Disalurkan':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Kembali</span>
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Cek Status Donasi
          </h1>
          <p className="text-gray-600 mb-8">
            Masukkan ID Donasi Anda untuk melacak status donasi
          </p>

          <form onSubmit={handleSearch} className="flex gap-3">
            <input
              type="text"
              value={donationId}
              onChange={(e) => setDonationId(e.target.value)}
              placeholder="Masukkan ID Donasi"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Search className="w-5 h-5" />
              <span className="hidden sm:inline">Cari</span>
            </button>
          </form>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {donation && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center justify-between mb-6 pb-6 border-b">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">
                  {donation.nama_barang}
                </h2>
                <p className="text-gray-600">ID: {donation.id}</p>
              </div>
              <div className="flex items-center justify-center w-16 h-16 bg-gray-50 rounded-full">
                {getStatusIcon(donation.status)}
              </div>
            </div>

            <div className={`inline-flex items-center px-4 py-2 rounded-full border font-medium mb-6 ${getStatusColor(donation.status)}`}>
              Status: {donation.status}
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  donation.status === 'Menunggu Verifikasi' || donation.status === 'Dijemput Kurir' || donation.status === 'Disalurkan'
                    ? 'bg-green-100'
                    : 'bg-gray-100'
                }`}>
                  <div className={`w-3 h-3 rounded-full ${
                    donation.status === 'Menunggu Verifikasi' || donation.status === 'Dijemput Kurir' || donation.status === 'Disalurkan'
                      ? 'bg-green-600'
                      : 'bg-gray-400'
                  }`} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Menunggu Verifikasi</p>
                  <p className="text-sm text-gray-500">Donasi Anda sedang diverifikasi tim kami</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  donation.status === 'Dijemput Kurir' || donation.status === 'Disalurkan'
                    ? 'bg-green-100'
                    : 'bg-gray-100'
                }`}>
                  <div className={`w-3 h-3 rounded-full ${
                    donation.status === 'Dijemput Kurir' || donation.status === 'Disalurkan'
                      ? 'bg-green-600'
                      : 'bg-gray-400'
                  }`} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Dijemput Kurir</p>
                  <p className="text-sm text-gray-500">Barang sedang dalam perjalanan ke gudang kami</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  donation.status === 'Disalurkan'
                    ? 'bg-green-100'
                    : 'bg-gray-100'
                }`}>
                  <div className={`w-3 h-3 rounded-full ${
                    donation.status === 'Disalurkan'
                      ? 'bg-green-600'
                      : 'bg-gray-400'
                  }`} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Disalurkan</p>
                  <p className="text-sm text-gray-500">Barang telah sampai ke penerima manfaat</p>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="font-semibold text-gray-900 mb-4">Detail Donasi</h3>
              <div className="grid gap-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Nama Donatur:</span>
                  <span className="font-medium text-gray-900">{donation.nama_donatur}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">No. WhatsApp:</span>
                  <span className="font-medium text-gray-900">{donation.no_wa}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tanggal Pengajuan:</span>
                  <span className="font-medium text-gray-900">{formatDate(donation.created_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Update Terakhir:</span>
                  <span className="font-medium text-gray-900">{formatDate(donation.updated_at)}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600 mb-2">Deskripsi:</p>
                <p className="text-gray-900">{donation.deskripsi}</p>
              </div>

              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600 mb-2">Foto Barang:</p>
                <img
                  src={donation.link_foto || getLogoPath()}
                  alt={donation.nama_barang}
                  className="w-full max-h-64 object-cover rounded-xl"
                  onError={(e) => {
                    // fallback to local logo if remote fails
                    if (!e.currentTarget.src.includes('logo.svg')) e.currentTarget.src = getLogoPath();
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
