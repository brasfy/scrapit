import { Wifi, WifiOff, AlertTriangle, TrendingUp } from 'lucide-react';
import Header from '../components/Header';
import { hospitals } from '../data/mock';

const bedTypes = ['UTI Adulto', 'UTI Cardiológica', 'UTI Neurológica', 'Clínica Médica', 'Cirurgia Geral', 'Ortopedia', 'Neurologia'];

function OccupancyBar({ available, total }: { available: number; total: number }) {
  const rate = total > 0 ? (1 - available / total) * 100 : 100;
  const color = rate >= 95 ? 'bg-red-500' : rate >= 85 ? 'bg-amber-500' : rate >= 70 ? 'bg-yellow-400' : 'bg-green-500';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${rate}%` }} />
      </div>
      <span className={`text-xs font-semibold w-10 text-right ${rate >= 95 ? 'text-red-600' : rate >= 85 ? 'text-amber-600' : 'text-slate-600'}`}>
        {Math.round(rate)}%
      </span>
    </div>
  );
}

function BedCell({ available, total }: { available?: number; total?: number }) {
  if (available === undefined || total === undefined) {
    return <div className="text-slate-200 text-xs text-center">—</div>;
  }
  const rate = (1 - available / total) * 100;
  const bg = available === 0 ? 'bg-red-100 text-red-700 font-bold' : rate >= 85 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700';
  return (
    <div className={`text-center rounded-md px-2 py-1 text-xs font-medium ${bg}`}>
      {available}/{total}
    </div>
  );
}

export default function BedAvailability() {
  const totalAvailable = hospitals.reduce((acc, h) =>
    acc + Object.values(h.availableBeds).reduce((a, b) => a + b, 0), 0);
  const totalBeds = hospitals.reduce((acc, h) =>
    acc + Object.values(h.totalBeds).reduce((a, b) => a + b, 0), 0);
  const avgOccupancy = hospitals.reduce((acc, h) => acc + h.occupancyRate, 0) / hospitals.length;

  return (
    <div className="flex-1 overflow-auto">
      <Header
        title="Disponibilidade de Leitos"
        subtitle="Integração em tempo real com hospitais da rede estadual"
      />
      <div className="p-6 space-y-6">

        {/* Summary cards */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Leitos Disponíveis', value: totalAvailable, sub: `de ${totalBeds} totais`, color: 'text-green-600', bg: 'bg-green-50' },
            { label: 'Hospitais Online', value: hospitals.filter(h => h.status === 'online').length, sub: `de ${hospitals.length} na rede`, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Ocupação Média', value: `${avgOccupancy.toFixed(0)}%`, sub: 'rede estadual', color: avgOccupancy >= 90 ? 'text-red-600' : 'text-amber-600', bg: avgOccupancy >= 90 ? 'bg-red-50' : 'bg-amber-50' },
            { label: 'UTIs Críticas', value: hospitals.filter(h => (h.availableBeds['UTI Adulto'] ?? 0) === 0).length, sub: 'unidades sem vaga UTI', color: 'text-red-600', bg: 'bg-red-50' },
          ].map(c => (
            <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4">
              <div className={`text-3xl font-bold ${c.color} mb-1`}>{c.value}</div>
              <div className="text-sm font-medium text-slate-700">{c.label}</div>
              <div className="text-xs text-slate-400">{c.sub}</div>
            </div>
          ))}
        </div>

        {/* Matrix table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800 text-base">Mapa de Leitos por Tipo · Rede Estadual</h2>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-green-100 border border-green-200" /> Disponível</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-100 border border-amber-200" /> Atenção</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-100 border border-red-200" /> Lotado</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide w-52">Hospital</th>
                  <th className="px-3 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide text-center w-16">Status</th>
                  {bedTypes.map(t => (
                    <th key={t} className="px-3 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide text-center min-w-24">
                      {t.replace('UTI ', 'UTI\n')}
                    </th>
                  ))}
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide w-36">Ocupação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {hospitals.map(h => (
                  <tr key={h.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-800 text-sm">{h.shortName}</div>
                      <div className="text-xs text-slate-400">{h.city}</div>
                      <div className="text-xs text-slate-300">Sync: {new Date(h.lastSync).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      {h.status === 'online' ? (
                        <div className="flex items-center justify-center gap-1 text-green-600">
                          <Wifi size={13} />
                        </div>
                      ) : h.status === 'offline' ? (
                        <div className="flex items-center justify-center gap-1 text-red-500">
                          <WifiOff size={13} />
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-1 text-amber-500">
                          <AlertTriangle size={13} />
                        </div>
                      )}
                    </td>
                    {bedTypes.map(t => (
                      <td key={t} className="px-3 py-3.5">
                        <BedCell available={h.availableBeds[t]} total={h.totalBeds[t]} />
                      </td>
                    ))}
                    <td className="px-5 py-3.5">
                      <OccupancyBar
                        available={Object.values(h.availableBeds).reduce((a, b) => a + b, 0)}
                        total={Object.values(h.totalBeds).reduce((a, b) => a + b, 0)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Hospital cards */}
        <div>
          <h2 className="font-semibold text-slate-800 text-base mb-4">Detalhamento por Hospital</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {hospitals.map(h => {
              const totalAvail = Object.values(h.availableBeds).reduce((a, b) => a + b, 0);
              const totalH = Object.values(h.totalBeds).reduce((a, b) => a + b, 0);
              return (
                <div key={h.id} className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-semibold text-slate-800 text-sm">{h.shortName}</div>
                      <div className="text-xs text-slate-500">{h.city}</div>
                    </div>
                    <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${
                      h.status === 'online' ? 'bg-green-100 text-green-700' :
                      h.status === 'partial' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        h.status === 'online' ? 'bg-green-500 animate-pulse' :
                        h.status === 'partial' ? 'bg-amber-500' : 'bg-red-500'
                      }`} />
                      {h.status === 'online' ? 'Online' : h.status === 'partial' ? 'Parcial' : 'Offline'}
                    </div>
                  </div>
                  <div className="flex items-end gap-2 mb-3">
                    <div className="text-2xl font-bold text-slate-800">{totalAvail}</div>
                    <div className="text-sm text-slate-400 mb-0.5">leitos disponíveis de {totalH}</div>
                  </div>
                  <OccupancyBar available={totalAvail} total={totalH} />
                  <div className="mt-3 grid grid-cols-2 gap-1.5">
                    {Object.entries(h.availableBeds).slice(0, 4).map(([type, avail]) => (
                      <div key={type} className="flex items-center justify-between text-xs bg-slate-50 px-2 py-1 rounded">
                        <span className="text-slate-500 truncate">{type.replace('UTI ', '')}</span>
                        <span className={`font-semibold ${avail === 0 ? 'text-red-600' : 'text-green-600'}`}>{avail}</span>
                      </div>
                    ))}
                  </div>
                  {h.occupancyRate >= 90 && (
                    <div className="mt-2 flex items-center gap-1 text-xs text-amber-600 bg-amber-50 rounded px-2 py-1">
                      <TrendingUp size={11} />
                      Alta ocupação — monitorar capacidade
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
