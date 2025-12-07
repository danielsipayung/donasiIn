import { Package, BarChart3, Shield } from 'lucide-react';
import { getLogoPath } from '../lib/assets';

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <img src={getLogoPath()} alt="Donasiln" className="w-25 h-auto object-contain" />
            </div>
            <div className="hidden md:flex items-center gap-6">
              <button
                onClick={() => onNavigate('form')}
                className="text-gray-700 hover:text-green-600 font-medium transition-colors"
              >
                Berdonasi
              </button>
              <button
                onClick={() => onNavigate('status')}
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
              >
                Cek Status
              </button>
              <button
                onClick={() => onNavigate('report')}
                className="text-gray-700 hover:text-purple-600 font-medium transition-colors"
              >
                Laporan
              </button>
              <button
                onClick={() => onNavigate('admin')}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium transition-colors"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </nav>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <img
              src={getLogoPath()}
              alt="Donasiln"
              style={{ width: '500px', height: 'auto' }}
              className="h-auto object-contain"
            />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            <span className="sr-only">Donasiln</span>
          </h1>
          <p className="text-xl text-gray-800 max-w-2xl mx-auto">
            Platform donasi barang bekas yang transparan dan terpercaya.
            Salurkan barang yang tidak terpakai Anda untuk membantu mereka yang membutuhkan.
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Bagaimana Cara Kerjanya?
          </h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-green-600">1</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Pendataan</h3>
              <p className="text-gray-600 text-sm">
                Isi formulir dengan detail barang yang ingin Anda donasikan
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">2</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Verifikasi & Penjemputan</h3>
              <p className="text-gray-600 text-sm">
                Tim kami akan menghubungi Anda lewat WhatsApp atau e-mail, memverifikasi Anda dan menjemput barang Anda
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600">3</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Disalurkan</h3>
              <p className="text-gray-600 text-sm">
                Barang disalurkan kepada yang membutuhkan 
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600">4</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Laporan & Dokumentasi</h3>
              <p className="text-gray-600 text-sm">Lihat dokumentasi dan bukti penyaluran untuk transparansi penuh</p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <button
            onClick={() => onNavigate('form')}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 text-left border-2 border-transparent hover:border-green-500"
          >
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
              <Package className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Berdonasi
            </h3>
            <p className="text-gray-600">
              Donasikan barang bekas Anda dengan mudah melalui formulir online
            </p>
          </button>

          <button
            onClick={() => onNavigate('status')}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 text-left border-2 border-transparent hover:border-blue-500"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Cek Status
            </h3>
            <p className="text-gray-600">
              Lacak status donasi Anda secara real-time dengan ID donasi
            </p>
          </button>

          <button
            onClick={() => onNavigate('report')}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 text-left border-2 border-transparent hover:border-purple-500"
          >
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Laporan
            </h3>
            <p className="text-gray-600">
              Lihat laporan transparansi barang yang telah disalurkan
            </p>
          </button>

          <button
            onClick={() => onNavigate('admin')}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 text-left border-2 border-transparent hover:border-orange-500"
          >
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Admin
            </h3>
            <p className="text-xs text-orange-600 font-medium">
              Hanya untuk admin
            </p>
          </button>
        </div>


        <div className="text-center text-gray-500 text-sm">
          <p>© 2024 Donasiln - Platform Donasi Barang Bekas Terpercaya</p>
        </div>
      </div>
    </div>
  );
}
