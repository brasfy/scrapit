import {
  LayoutDashboard,
  ListOrdered,
  Building2,
  BarChart3,
  ShieldCheck,
  Settings,
  LogOut,
  Stethoscope,
} from 'lucide-react';

interface SidebarProps {
  activeView: string;
  onNavigate: (view: string) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'queue', label: 'Fila de Solicitações', icon: ListOrdered },
  { id: 'beds', label: 'Disponibilidade de Leitos', icon: Building2 },
  { id: 'kpis', label: 'Indicadores (KPIs)', icon: BarChart3 },
];

const bottomItems = [
  { id: 'lgpd', label: 'Conformidade LGPD', icon: ShieldCheck },
  { id: 'settings', label: 'Configurações', icon: Settings },
];

export default function Sidebar({ activeView, onNavigate }: SidebarProps) {
  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col min-h-screen fixed left-0 top-0 z-30">
      {/* Logo */}
      <div className="p-5 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
            <Stethoscope size={20} className="text-white" />
          </div>
          <div>
            <div className="font-bold text-sm text-white leading-tight">REGULA.ES</div>
            <div className="text-xs text-slate-400 leading-tight">Central de Leitos</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        <div className="text-xs font-semibold text-slate-500 uppercase px-3 py-2 tracking-wider">
          Navegação
        </div>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
              activeView === id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-slate-700 space-y-1">
        {bottomItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
              activeView === id
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
        <div className="mt-3 p-3 bg-slate-800 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold">
              DR
            </div>
            <div>
              <div className="text-xs font-medium text-white">Dr. Regulador</div>
              <div className="text-xs text-slate-400">NERI · SESA-ES</div>
            </div>
          </div>
        </div>
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-red-400 transition-all cursor-pointer">
          <LogOut size={18} />
          Sair
        </button>
      </div>
    </aside>
  );
}
