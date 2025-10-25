import { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { DashboardLayout } from './components/DashboardLayout';
import { Dashboard } from './components/Dashboard';
import { Campaigns } from './components/Campaigns';
import { Agents } from './components/Agents';
import { Reports } from './components/Reports';
import { Settings } from './components/Settings';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';
import { useAuthStore } from './store/auth';

export default function App() {
  // Reemplazo estados locales de auth por el store
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userInfo = useAuthStore((s) => s.userInfo);
  const logout = useAuthStore((s) => s.logout);
  const username = userInfo?.agent_user || '';

  const [currentPage, setCurrentPage] = useState('campaigns');
  const [previousPage, setPreviousPage] = useState('campaigns');

  const handleLogin = (user: string) => {
    // El store ya se actualizó desde Login.tsx
    // Mantengo la lógica de favorito
    const savedFavorite = localStorage.getItem('favoriteMenu');
    if (savedFavorite) {
      setCurrentPage(savedFavorite);
    }
  };

  const handleLogout = () => {
    logout();
    const savedFavorite = localStorage.getItem('favoriteMenu');
    setCurrentPage(savedFavorite || 'campaigns');
  };

  const handleNavigate = (menuId: string) => {
    setPreviousPage(currentPage);
    setCurrentPage(menuId);
  };
  
  // Effect para manejo de acceso a Settings
  useEffect(() => {
    if (currentPage === 'settings' && username !== 'desarrollos') {
      toast.error('No tienes permisos para acceder a esta sección');
      setCurrentPage(previousPage || 'dashboard');
    }
  }, [currentPage, username, previousPage]);

  if (!isAuthenticated) {
    return (
      <>
        <Login onLogin={handleLogin} />
        <Toaster />
      </>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard username={username} />;
      case 'campaigns':
      case 'campaigns-list':
      case 'campaigns-active':
      case 'campaigns-create':
        return <Campaigns username={username} />;
      case 'agents':
      case 'agents-list':
      case 'agents-performance':
        return <Agents username={username} />;
      case 'reports':
      case 'reports-calls':
      case 'reports-agents':
      case 'reports-campaigns':
        return <Reports username={username} />;
      case 'settings':
        return <Settings username={username} />;
      default:
        return <Dashboard username={username} />;
    }
  };

  return (
    <>
      <DashboardLayout 
        username={username} 
        onLogout={handleLogout}
        onNavigate={handleNavigate}
      >
        {renderPage()}
      </DashboardLayout>
      <Toaster />
    </>
  );
}
