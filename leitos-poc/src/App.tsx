import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './views/Dashboard';
import PatientQueue from './views/PatientQueue';
import BedAvailability from './views/BedAvailability';
import KpiView from './views/KpiView';
import LGPDView from './views/LGPDView';

type View = 'dashboard' | 'queue' | 'beds' | 'kpis' | 'lgpd' | 'settings';

export default function App() {
  const [view, setView] = useState<View>('dashboard');

  const handleNavigate = (v: string) => {
    setView(v as View);
  };

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard onViewPatient={(id) => {
          if (id === 'queue') setView('queue');
        }} />;
      case 'queue':
        return <PatientQueue />;
      case 'beds':
        return <BedAvailability />;
      case 'kpis':
        return <KpiView />;
      case 'lgpd':
        return <LGPDView />;
      case 'settings':
        return (
          <div className="flex-1 flex items-center justify-center bg-slate-50">
            <div className="text-center">
              <div className="text-4xl mb-3">⚙️</div>
              <h2 className="text-lg font-semibold text-slate-700">Configurações</h2>
              <p className="text-slate-400 text-sm mt-1">Módulo disponível na versão completa do MVP</p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar activeView={view} onNavigate={handleNavigate} />
      <main className="flex-1 ml-64 flex flex-col min-h-screen">
        {renderView()}
      </main>
    </div>
  );
}
