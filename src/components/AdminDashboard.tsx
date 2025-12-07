import { useState, useEffect } from 'react';
import { ArrowLeft, RefreshCw, Package, Edit2, Save, X, LogOut, Image, Upload, Copy, Flag, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getLogoPath } from '../lib/assets';
import type { Donation, DonationStatus } from '../lib/types';
import type { Report } from '../lib/types';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

export default function AdminDashboard({ onNavigate, onLogout }: AdminDashboardProps) {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<DonationStatus>('Menunggu Verifikasi');
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [updating, setUpdating] = useState(false);

  const [editingDonorId, setEditingDonorId] = useState<string | null>(null);
  const [editDonorName, setEditDonorName] = useState('');
  const [editItemName, setEditItemName] = useState('');
  const [flaggingId, setFlaggingId] = useState<string | null>(null);
  const [flagNote, setFlagNote] = useState('');
  // Reports management state
  const [reportsList, setReportsList] = useState<Report[]>([]);
  const [reportTitle, setReportTitle] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [reportPdfFile, setReportPdfFile] = useState<File | null>(null);
  const [reportPhotoFile, setReportPhotoFile] = useState<File | null>(null);
  const [reportsLoading, setReportsLoading] = useState(false);

  const statusOptions: DonationStatus[] = [
    'Menunggu Verifikasi',
    'Dijemput Kurir',
    'Disalurkan'
  ];

  useEffect(() => {
    fetchDonations();
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setReportsLoading(true);
    try {
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReportsList(data || []);
    } catch (err) {
      console.error('Error fetching reports:', err);
      alert(err instanceof Error ? err.message : 'Gagal memuat laporan');
    } finally {
      setReportsLoading(false);
    }
  };

  const uploadFileToBucket = async (bucket: string, file: File) => {
    const ext = file.name.split('.').pop();
    const name = `${Math.random().toString(36).slice(2)}_${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from(bucket).upload(name, file);
    if (uploadError) throw uploadError;
    const { data } = supabase.storage.from(bucket).getPublicUrl(name);
    return data.publicUrl;
  };

  const handleCreateReport = async () => {
    try {
      let pdfUrl = '';
      let photoUrl = '';
      if (reportPdfFile) {
        pdfUrl = await uploadFileToBucket('report-pdfs', reportPdfFile);
      }
      if (reportPhotoFile) {
        // reuse donation-images bucket for report photos
        photoUrl = await uploadFileToBucket('donation-images', reportPhotoFile);
      }

      const payload: any = {
        title: reportTitle,
        description: reportDescription,
        photo_url: photoUrl || null,
        pdf_url: pdfUrl || null,
        report_type: 'monthly'
      };

      const { error } = await (supabase.from('reports') as any).insert([payload]);
      if (error) throw error;
      alert('Laporan berhasil dibuat');
      setReportTitle('');
      setReportDescription('');
      setReportPdfFile(null);
      setReportPhotoFile(null);
      await fetchReports();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal membuat laporan');
    }
  };

  const handleDeleteReport = async (id: string) => {
    if (!confirm('Hapus laporan ini?')) return;
    try {
      const { error } = await (supabase.from('reports') as any).delete().eq('id', id);
      if (error) throw error;
      await fetchReports();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal menghapus laporan');
    }
  };

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const { data, error: fetchError } = await supabase
        .from('donations')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      setDonations(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string) => {
    setUpdating(true);
    try {
      const updateData: any = {
        status: newStatus,
        updated_at: new Date().toISOString()
      };

      if (selectedImageFile) {
        const fileExt = selectedImageFile.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
        const filePath = fileName;

        const { error: uploadError } = await supabase.storage
          .from('donation-images')
          .upload(filePath, selectedImageFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('donation-images')
          .getPublicUrl(filePath);

        updateData.link_foto = publicUrl;
      }

      const { error: updateError } = await (supabase.from('donations') as any)
        .update(updateData)
        .eq('id', id);

      if (updateError) throw updateError;

      await fetchDonations();
      setEditingId(null);
      setSelectedImageFile(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal memperbarui status');
    } finally {
      setUpdating(false);
    }
  };

  const startEdit = (donation: Donation) => {
    setEditingId(donation.id);
    setNewStatus(donation.status);
    setSelectedImageFile(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setNewStatus('Menunggu Verifikasi');
    setSelectedImageFile(null);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('ID disalin ke clipboard!');
  };

  const startEditDonor = (donation: Donation) => {
    setEditingDonorId(donation.id);
    setEditDonorName(donation.nama_donatur);
    setEditItemName(donation.nama_barang);
  };

  const cancelEditDonor = () => {
    setEditingDonorId(null);
    setEditDonorName('');
    setEditItemName('');
  };

  const handleSaveDonorEdit = async (id: string) => {
    try {
      const { error: updateError } = await (supabase.from('donations') as any)
        .update({
          nama_donatur: editDonorName,
          nama_barang: editItemName,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (updateError) throw updateError;

      await fetchDonations();
      cancelEditDonor();
      alert('Data berhasil diperbarui!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal memperbarui data');
    }
  };

  const startFlag = (donation: Donation) => {
    setFlaggingId(donation.id);
    setFlagNote(donation.flag_note || '');
  };

  const cancelFlag = () => {
    setFlaggingId(null);
    setFlagNote('');
  };

  const handleToggleFlag = async (id: string, currentFlag: boolean) => {
    try {
      const { error: updateError } = await (supabase.from('donations') as any)
        .update({
          flag_incorrect: !currentFlag,
          flag_note: !currentFlag ? flagNote : null,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (updateError) throw updateError;

      await fetchDonations();
      cancelFlag();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal mengubah status flag');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Menunggu Verifikasi':
        return 'bg-yellow-100 text-yellow-800';
      case 'Dijemput Kurir':
        return 'bg-blue-100 text-blue-800';
      case 'Disalurkan':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusCount = (status: DonationStatus) => {
    return donations.filter(d => d.status === status).length;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Kembali</span>
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Package className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Admin Dashboard
                </h1>
                <p className="text-gray-600">
                  Kelola dan perbarui status semua donasi masuk
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchDonations}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-600 rounded-xl hover:bg-orange-200 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>

        {/* Reports management */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Kelola Laporan Bulanan</h2>
              <p className="text-gray-600 text-sm">Tambahkan atau hapus laporan bulanan transparansi</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Judul</label>
              <input value={reportTitle} onChange={(e) => setReportTitle(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />

              <label className="block text-sm font-medium text-gray-700 mt-3">Deskripsi</label>
              <textarea value={reportDescription} onChange={(e) => setReportDescription(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" rows={4} />

              <label className="block text-sm font-medium text-gray-700 mt-3">Foto (opsional)</label>
              <input type="file" accept="image/*" onChange={(e) => setReportPhotoFile(e.target.files?.[0] || null)} className="mt-1" />

              <label className="block text-sm font-medium text-gray-700 mt-3">PDF Laporan (opsional)</label>
              <input type="file" accept="application/pdf" onChange={(e) => setReportPdfFile(e.target.files?.[0] || null)} className="mt-1" />

              <div className="mt-4">
                <button onClick={handleCreateReport} className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">Buat Laporan Bulanan</button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Daftar Laporan</h3>
              {reportsLoading ? (
                <p>Memuat...</p>
              ) : reportsList.length === 0 ? (
                <p className="text-gray-500">Belum ada laporan</p>
              ) : (
                <div className="space-y-3">
                  {reportsList.map((r) => (
                    <div key={r.id} className="flex items-start justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium">{r.title}</p>
                        <p className="text-xs text-gray-500">{new Date(r.created_at).toLocaleString()}</p>
                        <div className="mt-2 flex items-center gap-2">
                          {r.pdf_url && (
                            <a href={r.pdf_url} target="_blank" rel="noopener noreferrer" className="text-purple-600 text-sm">Lihat PDF</a>
                          )}
                          {r.photo_url && (
                            <a href={r.photo_url} target="_blank" rel="noopener noreferrer" className="text-sm text-gray-700">Lihat Foto</a>
                          )}
                        </div>
                      </div>
                      <div>
                        <button onClick={() => handleDeleteReport(r.id)} className="px-2 py-1 bg-red-600 text-white rounded">Hapus</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4">
              <p className="text-2xl font-bold text-gray-900">{donations.length}</p>
              <p className="text-gray-600 text-sm">Total Donasi</p>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-4">
              <p className="text-2xl font-bold text-yellow-900">{getStatusCount('Menunggu Verifikasi')}</p>
              <p className="text-yellow-700 text-sm">Menunggu Verifikasi</p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
              <p className="text-2xl font-bold text-blue-900">{getStatusCount('Dijemput Kurir')}</p>
              <p className="text-blue-700 text-sm">Dijemput Kurir</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4">
              <p className="text-2xl font-bold text-green-900">{getStatusCount('Disalurkan')}</p>
              <p className="text-green-700 text-sm">Disalurkan</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Memuat data...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <p className="text-red-600">{error}</p>
          </div>
        ) : donations.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-600">Belum ada donasi masuk</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Donatur
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Barang
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      No. WA
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Foto
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tanggal
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {donations.map((donation) => (
                    <tr key={donation.id} className={`hover:bg-gray-50 transition-colors ${donation.flag_incorrect ? 'bg-red-50' : ''}`}>
                      <td className="px-6 py-4">
                        {editingDonorId === donation.id ? (
                          <input
                            type="text"
                            value={editDonorName}
                            onChange={(e) => setEditDonorName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm"
                            placeholder="Nama donatur"
                          />
                        ) : (
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-gray-900">{donation.nama_donatur}</p>
                              {donation.flag_incorrect && (
                                <span title={donation.flag_note || 'Data ditandai salah'}>
                                  <AlertTriangle className="w-4 h-4 text-red-500" />
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <p className="text-sm text-gray-500 font-mono text-xs">{donation.id.slice(0, 8)}...</p>
                              <button
                                onClick={() => copyToClipboard(donation.id)}
                                className="p-1 hover:bg-gray-200 rounded transition-colors"
                                title="Salin ID"
                              >
                                <Copy className="w-3 h-3 text-gray-500" />
                              </button>
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {editingDonorId === donation.id ? (
                          <input
                            type="text"
                            value={editItemName}
                            onChange={(e) => setEditItemName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm mb-2"
                            placeholder="Nama barang"
                          />
                        ) : (
                          <div>
                            <p className="font-medium text-gray-900">{donation.nama_barang}</p>
                            <p className="text-sm text-gray-500 line-clamp-1">{donation.deskripsi}</p>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-900">
                        {donation.no_wa}
                      </td>
                      <td className="px-6 py-4">
                        {editingId === donation.id ? (
                          <div className="flex flex-col gap-2">
                            <select
                              value={newStatus}
                              onChange={(e) => setNewStatus(e.target.value as DonationStatus)}
                              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm"
                            >
                              {statusOptions.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(donation.status)}`}>
                            {donation.status}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {editingId === donation.id ? (
                          <div className="flex flex-col gap-2">
                            <input
                              type="file"
                              id={`file-${donation.id}`}
                              accept="image/*"
                              onChange={(e) => setSelectedImageFile(e.target.files?.[0] || null)}
                              className="hidden"
                            />
                            <label
                              htmlFor={`file-${donation.id}`}
                              className="flex items-center justify-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer text-sm"
                            >
                              <Upload className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-700">
                                {selectedImageFile ? selectedImageFile.name : 'Upload foto baru'}
                              </span>
                            </label>
                            {donation.link_foto && (
                              <a
                                href={donation.link_foto}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs"
                              >
                                <Image className="w-3 h-3" />
                                <span>Lihat foto lama</span>
                              </a>
                            )}
                          </div>
                        ) : (
                          donation.link_foto ? (
                            <a
                              href={donation.link_foto}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm"
                            >
                              <Image className="w-4 h-4" />
                              <span>Lihat</span>
                            </a>
                          ) : (
                            <img src={getLogoPath()} alt="Logo" className="w-50 h-8 object-contain rounded" />
                          )
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDate(donation.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-2">
                          {editingId === donation.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleUpdateStatus(donation.id)}
                                disabled={updating}
                                className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                                title="Simpan perubahan status"
                              >
                                <Save className="w-4 h-4" />
                              </button>
                              <button
                                onClick={cancelEdit}
                                disabled={updating}
                                className="p-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : editingDonorId === donation.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleSaveDonorEdit(donation.id)}
                                className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                title="Simpan perubahan data"
                              >
                                <Save className="w-4 h-4" />
                              </button>
                              <button
                                onClick={cancelEditDonor}
                                className="p-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : flaggingId === donation.id ? (
                            <div className="space-y-2">
                              <textarea
                                value={flagNote}
                                onChange={(e) => setFlagNote(e.target.value)}
                                placeholder="Catatan kesalahan (opsional)"
                                className="w-full px-2 py-1 border border-gray-300 rounded text-xs resize-none"
                                rows={2}
                              />
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleToggleFlag(donation.id, donation.flag_incorrect)}
                                  className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700 transition-colors"
                                >
                                  {donation.flag_incorrect ? 'Hapus Flag' : 'Tandai Salah'}
                                </button>
                                <button
                                  onClick={cancelFlag}
                                  className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-xs hover:bg-gray-300 transition-colors"
                                >
                                  Batal
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => startEdit(donation)}
                                className="p-2 bg-orange-100 text-orange-600 rounded-lg hover:bg-orange-200 transition-colors"
                                title="Edit status"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => startEditDonor(donation)}
                                className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                                title="Edit nama donatur & barang"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => startFlag(donation)}
                                className={`p-2 rounded-lg transition-colors ${
                                  donation.flag_incorrect
                                    ? 'bg-red-100 text-red-600 hover:bg-red-200'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                                title={donation.flag_incorrect ? 'Hapus flag kesalahan' : 'Tandai kesalahan input'}
                              >
                                <Flag className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}