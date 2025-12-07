import { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle, Calendar, User, FileText, Copy } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getLogoPath } from '../lib/assets';
import type { Donation, Report } from '../lib/types';

interface PublicReportProps {
  onNavigate: (page: string) => void;
}

export default function PublicReport({ onNavigate }: PublicReportProps) {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'monthly' | 'per_donation'>('monthly');

  useEffect(() => {
    fetchDistributedDonations();
    fetchReports();
  }, []);

  const fetchDistributedDonations = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('donations')
        .select('*')
        .eq('status', 'Disalurkan')
        .order('updated_at', { ascending: false });

      if (fetchError) throw fetchError;

      setDonations(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      setReports(data || []);
    } catch (err) {
      console.error('Error fetching reports:', err);
    }
  };

  const getReportForDonation = (reportId: string | null) => {
    if (!reportId) return null;
    return reports.find(r => r.id === reportId);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('ID disalin ke clipboard!');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Kembali</span>
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Laporan Transparansi
              </h1>
              <p className="text-gray-600">
                Daftar barang yang telah disalurkan kepada penerima manfaat
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <p className="text-3xl font-bold text-purple-600">{donations.length}</p>
                <p className="text-gray-600 mt-1">Total Disalurkan</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-purple-600">
                  {donations.reduce((acc, d) => acc + 1, 0)}
                </p>
                <p className="text-gray-600 mt-1">Barang Tersalurkan</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-purple-600">
                  {new Set(donations.filter(d => !d.is_anonymous).map(d => d.nama_donatur)).size}
                </p>
                <p className="text-gray-600 mt-1">Donatur Aktif</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Laporan Kegiatan</h2>
            <p className="text-gray-600 text-sm">Dokumentasi kegiatan penyaluran donasi</p>
          </div>

          <div className="flex gap-2 mb-6 border-b">
            <button
              onClick={() => setActiveTab('monthly')}
              className={`px-4 py-2 font-medium transition-colors ${
                activeTab === 'monthly'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Rekap Bulanan
            </button>
            <button
              onClick={() => setActiveTab('per_donation')}
              className={`px-4 py-2 font-medium transition-colors ${
                activeTab === 'per_donation'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Laporan per Bantuan
            </button>
          </div>

          {activeTab === 'monthly' ? (
            reports.filter(r => r.report_type === 'monthly').length > 0 ? (
              <div className="grid gap-4">
                {reports.filter(r => r.report_type === 'monthly').map((report) => (
                  <div key={report.id} className="border border-gray-200 rounded-xl p-4 hover:border-purple-300 transition-colors">
                    <div className="flex gap-4">
                      {report.photo_url && (
                        <div className="w-32 h-32 flex-shrink-0">
                          <div className="relative group">
                            <img
                              src={report.photo_url}
                              alt={report.title}
                              className="w-full h-full object-cover rounded-lg"
                            />

                            {/* Hover preview: shows a larger image above the thumbnail */}
                            <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-3 transform invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 z-50">
                              <img
                                src={report.photo_url}
                                alt={report.title}
                                className="max-w-lg max-h-96 object-contain rounded-lg shadow-lg"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">{report.title}</h3>
                        {report.description && (
                          <p className="text-gray-600 text-sm mb-2">{report.description}</p>
                        )}
                        <div className="flex items-center gap-4">
                          <span className="text-xs text-gray-500">{formatDate(report.created_at)}</span>
                          {report.pdf_url && (
                            <a
                              href={report.pdf_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-purple-600 hover:text-purple-800 text-sm font-medium"
                            >
                              <FileText className="w-4 h-4" />
                              <span>Lihat PDF</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-6">Belum ada rekap bulanan</p>
            )
          ) : loading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Memuat data...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <p className="text-red-600">{error}</p>
            </div>
          ) : donations.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-600">Belum ada barang yang disalurkan</p>
            </div>
          ) : (
          <div className="grid gap-6">
            {donations.map((donation) => (
              <div
                key={donation.id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6"
              >
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="md:w-64 flex-shrink-0">
                    {donation.images && donation.images.length > 0 ? (
                      <div className="grid grid-cols-2 gap-2">
                        {donation.images.map((imageUrl, index) => (
                          <div key={index} className="aspect-square">
                            <div className="relative group">
                              <img
                                src={imageUrl}
                                alt={`${donation.nama_barang} ${index + 1}`}
                                className="w-full h-full object-cover rounded-lg"
                                onError={(e) => {
                                  e.currentTarget.src = getLogoPath();
                                }}
                              />

                              <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-3 transform invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 z-50">
                                <img
                                  src={imageUrl}
                                  alt={`${donation.nama_barang} preview ${index + 1}`}
                                  className="max-w-lg max-h-96 object-contain rounded-lg shadow-lg"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : donation.link_foto ? (
                      <div className="aspect-square">
                        <div className="relative group">
                          <img
                            src={donation.link_foto}
                            alt={donation.nama_barang}
                            className="w-full h-full object-cover rounded-xl"
                            onError={(e) => {
                              e.currentTarget.src = getLogoPath();
                            }}
                          />

                          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-3 transform invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 z-50">
                            <img
                              src={donation.link_foto}
                              alt={`${donation.nama_barang} preview`}
                              className="max-w-lg max-h-96 object-contain rounded-lg shadow-lg"
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="aspect-square flex items-center justify-center bg-gray-50 rounded-xl">
                        <img src={getLogoPath()} alt="Logo" className="w-24 h-24 object-contain" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                          {donation.nama_barang}
                        </h3>
                        <div className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm font-medium">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          {donation.status}
                        </div>
                      </div>
                    </div>

                    <p className="text-gray-600 mb-4">{donation.deskripsi}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <User className="w-4 h-4" />
                        <span>Donatur: <span className="font-medium text-gray-900">{donation.is_anonymous ? 'Anonim' : donation.nama_donatur}</span></span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>Disalurkan: <span className="font-medium text-gray-900">{formatDate(donation.updated_at)}</span></span>
                      </div>
                    </div>

                    {donation.report_id && getReportForDonation(donation.report_id) && (
                      <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                        <div className="flex items-start gap-3">
                          <FileText className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 mb-1">
                              Terkait dengan Laporan:
                            </p>
                            <p className="text-sm text-gray-700 mb-2">
                              {getReportForDonation(donation.report_id)?.title}
                            </p>
                            {getReportForDonation(donation.report_id)?.pdf_url && (
                              <a
                                href={getReportForDonation(donation.report_id)?.pdf_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-purple-600 hover:text-purple-800 text-sm font-medium"
                              >
                                <FileText className="w-4 h-4" />
                                <span>Lihat Laporan PDF</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
