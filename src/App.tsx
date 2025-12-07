import { useState } from 'react';
import LandingPage from './components/LandingPage';
import DonationForm from './components/DonationForm';
import StatusCheck from './components/StatusCheck';
import PublicReport from './components/PublicReport';
import AdminDashboard from './components/AdminDashboard';
import AdminLogin from './components/AdminLogin';

type Page = 'home' | 'form' | 'status' | 'report' | 'admin';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  const handleNavigate = (page: string) => {
    if (page === 'admin' && !isAdminAuthenticated) {
      setCurrentPage('admin');
    } else {
      setCurrentPage(page as Page);
    }
  };

  const handleAdminLogin = () => {
    setIsAdminAuthenticated(true);
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    setCurrentPage('home');
  };

  return (
    <>
      {currentPage === 'home' && <LandingPage onNavigate={handleNavigate} />}
      {currentPage === 'form' && <DonationForm onNavigate={handleNavigate} />}
      {currentPage === 'status' && <StatusCheck onNavigate={handleNavigate} />}
      {currentPage === 'report' && <PublicReport onNavigate={handleNavigate} />}
      {currentPage === 'admin' && !isAdminAuthenticated && (
        <AdminLogin onNavigate={handleNavigate} onLogin={handleAdminLogin} />
      )}
      {currentPage === 'admin' && isAdminAuthenticated && (
        <AdminDashboard onNavigate={handleNavigate} onLogout={handleAdminLogout} />
      )}
    </>
  );
}

export default App;
