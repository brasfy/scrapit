import { AlertTriangle, Clock, TrendingDown, TrendingUp, Activity, Users, CheckCircle2, XCircle, Brain } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Header from '../components/Header';
import PriorityBadge from '../components/PriorityBadge';
import AIScoreBar from '../components/AIScoreBar';
import { patients, kpiHistory, currentKpis } from '../data/mock';

const AlertCard = ({ count, label, color }: { count: number; label: string; color: string }) => (
  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${color}`}>
    <span className="text-lg font-bold">{count}</span>
    <span className="text-xs font-medium">{label}</span>
  </div>
);

export default function Dashboard({ onViewPatient }: { onViewPatient: (id: string) => void }) {
  const critical = patients.filter(p => p.aiPriority === 'critical');
  const pending = patients.filter(p => p.status === 'pending');
  const allocated = patients.filter(p => p.status === 'allocated');

  return (
    <div className="flex-1 overflow-auto">
      <Header
        title="Central de Regulação de Leitos"
        subtitle="Núcleo Especial de Regulação de Internação · NERI / SESA-ES"
      />
      <div className="p-6 space-y-6">

        {/* Critical Alert Banner */}
        {critical.filter(p => p.status !== 'allocated').length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <AlertTriangle size={16} className="text-white" />
            </div>
            <div className="flex-1">
              <span className="font-semibold text-red-700 text-sm">
                {critical.filter(p => p.status !== 'allocated').length} paciente(s) em estado crítico aguardam alocação imediata
              </span>
              <p className="text-red-600 text-xs mt-0.5">
                Sistema IA detectou casos com risco iminente de vida. Ação urgente necessária.
              </p>
            </div>
            <button
              onClick={() => onViewPatient('queue')}
              className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
            >
              Ver Fila
            </button>
          </div>
        )}

        {/* Top Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Solicitações Hoje"
            value="47"
            icon={<Users size={18} className="text-blue-600" />}
            bg="bg-blue-50"
            sub={<span className="text-green-600 flex items-center gap-1"><TrendingDown size={12} />-8 vs ontem</span>}
          />
          <StatCard
            label="Aguardando Leito"
            value={pending.length.toString()}
            icon={<Clock size={18} className="text-amber-600" />}
            bg="bg-amber-50"
            sub={
              <div className="flex gap-1.5">
                <AlertCard count={critical.filter(p=>p.status!=='allocated').length} label="Crítico" color="bg-red-100 text-red-700" />
                <AlertCard count={patients.filter(p=>p.aiPriority==='high'&&p.status==='pending').length} label="Urgente" color="bg-orange-100 text-orange-700" />
              </div>
            }
          />
          <StatCard
            label="Alocados Hoje"
            value={allocated.length.toString()}
            icon={<CheckCircle2 size={18} className="text-green-600" />}
            bg="bg-green-50"
            sub={<span className="text-green-600 flex items-center gap-1"><TrendingUp size={12} />Tempo médio: 38min</span>}
          />
          <StatCard
            label="Rejeitados"
            value="3"
            icon={<XCircle size={18} className="text-red-600" />}
            bg="bg-red-50"
            sub={<span className="text-slate-500 text-xs">Taxa: 11,0% <span className="text-green-600">(meta: 10%)</span></span>}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* KPI Chart */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold text-slate-800 text-base">Taxa de Resposta em até 2h</h2>
                <p className="text-xs text-slate-500">Indicador 2 do edital · Meta: 85%</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600">78,5%</div>
                <div className="text-xs text-green-600 flex items-center justify-end gap-1">
                  <TrendingUp size={12} />+3,7% vs mês anterior
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={kpiHistory}>
                <defs>
                  <linearGradient id="colorResponse" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} domain={[55, 90]} tickFormatter={v => `${v}%`} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }}
                  formatter={(v) => [`${v}%`, 'Resposta em 2h']}
                />
                <Area type="monotone" dataKey="responseWithin2h" stroke="#2563eb" strokeWidth={2.5} fill="url(#colorResponse)" dot={{ fill: '#2563eb', r: 4 }} />
                {/* Target line */}
                <line x1="0%" y1="85%" x2="100%" y2="85%" stroke="#16a34a" strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
            {/* Target indicator */}
            <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-block w-6 h-0.5 border-t-2 border-dashed border-green-500" />
              <span>Meta: 85%</span>
              <span className="inline-block w-6 h-0.5 bg-blue-600 rounded ml-4" />
              <span>Realizado</span>
            </div>
          </div>

          {/* Mini KPIs */}
          <div className="space-y-3">
            <h2 className="font-semibold text-slate-800 text-base">Indicadores Edital</h2>
            {[
              {
                label: 'Ind. 1 · Reservas Rejeitadas',
                value: `${currentKpis.rejectionRate.value}%`,
                target: `meta: ${currentKpis.rejectionRate.target}%`,
                trend: currentKpis.rejectionRate.trend,
                good: currentKpis.rejectionRate.trend < 0,
                pct: (1 - currentKpis.rejectionRate.value / 20) * 100,
                color: 'bg-green-500',
              },
              {
                label: 'Ind. 3 · Cadastro → Aceite',
                value: `${currentKpis.avgRegistrationToAccept.value}min`,
                target: `meta: ${currentKpis.avgRegistrationToAccept.target}min`,
                trend: currentKpis.avgRegistrationToAccept.trend,
                good: currentKpis.avgRegistrationToAccept.trend < 0,
                pct: 100 - (currentKpis.avgRegistrationToAccept.value / 180) * 100,
                color: 'bg-blue-500',
              },
              {
                label: 'Ind. 4 · Vaga → Alta',
                value: `${currentKpis.avgBedToDischarge.value} dias`,
                target: `meta: ${currentKpis.avgBedToDischarge.target} dias`,
                trend: currentKpis.avgBedToDischarge.trend,
                good: currentKpis.avgBedToDischarge.trend < 0,
                pct: 100 - (currentKpis.avgBedToDischarge.value / 8) * 100,
                color: 'bg-teal-500',
              },
              {
                label: 'Ind. 5 · Alta Médica → Alta Hosp.',
                value: `${currentKpis.avgMedicalToHospitalDischarge.value}h`,
                target: `meta: ${currentKpis.avgMedicalToHospitalDischarge.target}h`,
                trend: currentKpis.avgMedicalToHospitalDischarge.trend,
                good: currentKpis.avgMedicalToHospitalDischarge.trend < 0,
                pct: 100 - (currentKpis.avgMedicalToHospitalDischarge.value / 6) * 100,
                color: 'bg-purple-500',
              },
            ].map(kpi => (
              <div key={kpi.label} className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
                  <div className={`flex items-center gap-1 text-xs font-medium ${kpi.good ? 'text-green-600' : 'text-red-600'}`}>
                    {kpi.good ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                    {kpi.trend > 0 ? `+${kpi.trend}` : kpi.trend}
                  </div>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-xl font-bold text-slate-800">{kpi.value}</span>
                  <span className="text-xs text-slate-400">{kpi.target}</span>
                </div>
                <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5">
                  <div className={`h-1.5 rounded-full ${kpi.color}`} style={{ width: `${Math.min(100, Math.max(0, kpi.pct))}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent critical patients */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Brain size={18} className="text-blue-600" />
              <h2 className="font-semibold text-slate-800 text-base">Triagem IA — Pacientes em Destaque</h2>
            </div>
            <button
              onClick={() => onViewPatient('queue')}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
            >
              Ver todos →
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {patients.slice(0, 5).map(p => (
              <div
                key={p.id}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => onViewPatient(p.id)}
              >
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
                  {p.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-slate-800">{p.name}</span>
                    <span className="text-xs text-slate-400">{p.age}a · {p.gender === 'M' ? 'Masc.' : 'Fem.'}</span>
                    <PriorityBadge priority={p.aiPriority} size="sm" />
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">{p.diagnosis} · {p.origin}</div>
                </div>
                <div className="w-28 flex-shrink-0">
                  <AIScoreBar score={p.aiScore} />
                </div>
                <div className="text-xs text-slate-400 w-16 text-right flex-shrink-0">
                  {p.requestedBedType.split(' ').slice(0, 2).join(' ')}
                </div>
                <Activity size={14} className="text-slate-300 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label, value, icon, bg, sub,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  bg: string;
  sub?: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center`}>
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold text-slate-800 mb-1">{value}</div>
      <div className="text-sm text-slate-500 mb-2">{label}</div>
      {sub && <div className="text-xs">{sub}</div>}
    </div>
  );
}
