import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { TrendingDown, TrendingUp, Target, Info } from 'lucide-react';
import Header from '../components/Header';
import { kpiHistory, currentKpis } from '../data/mock';

interface KpiCardProps {
  indicador: string;
  titulo: string;
  descricao: string;
  value: string;
  target: string;
  trend: number;
  goodTrend: boolean;
  onTarget: boolean;
  polaridade: string;
}

function KpiCard({ indicador, titulo, descricao, value, target, trend, goodTrend, onTarget, polaridade }: KpiCardProps) {
  return (
    <div className={`bg-white rounded-xl border p-5 ${onTarget ? 'border-green-200' : 'border-slate-200'}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">{indicador}</div>
          <div className="font-semibold text-slate-800 text-sm">{titulo}</div>
        </div>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${onTarget ? 'bg-green-100' : 'bg-amber-100'}`}>
          <Target size={16} className={onTarget ? 'text-green-600' : 'text-amber-600'} />
        </div>
      </div>
      <div className="flex items-end gap-3 mb-2">
        <div className="text-3xl font-bold text-slate-800">{value}</div>
        <div className={`flex items-center gap-1 text-sm font-medium pb-1 ${goodTrend ? 'text-green-600' : 'text-red-600'}`}>
          {goodTrend ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
          {trend > 0 ? `+${trend}` : trend}
        </div>
      </div>
      <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
        <span>{descricao}</span>
      </div>
      <div className="flex items-center gap-2 text-xs">
        <div className={`px-2 py-1 rounded-full font-medium ${onTarget ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
          Meta: {target}
        </div>
        <div className="text-slate-400 flex items-center gap-1">
          <Info size={11} />
          Polaridade: {polaridade}
        </div>
      </div>
    </div>
  );
}

export default function KpiView() {
  return (
    <div className="flex-1 overflow-auto">
      <Header
        title="Indicadores de Desempenho"
        subtitle="6 KPIs definidos no Edital CPSI 005/2026 · Monitoramento em tempo real"
      />
      <div className="p-6 space-y-6">

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <KpiCard
            indicador="Indicador 1"
            titulo="Taxa de Reservas Rejeitadas"
            descricao="Proporção de reservas recusadas pelos hospitais"
            value={`${currentKpis.rejectionRate.value}%`}
            target={`${currentKpis.rejectionRate.target}%`}
            trend={currentKpis.rejectionRate.trend}
            goodTrend={currentKpis.rejectionRate.trend < 0}
            onTarget={currentKpis.rejectionRate.value <= currentKpis.rejectionRate.target}
            polaridade="Quanto menor, melhor"
          />
          <KpiCard
            indicador="Indicador 2"
            titulo="Respostas em até 2 Horas"
            descricao="% de solicitações respondidas em ≤ 2h após cadastro"
            value={`${currentKpis.responseWithin2h.value}%`}
            target={`${currentKpis.responseWithin2h.target}%`}
            trend={currentKpis.responseWithin2h.trend}
            goodTrend={currentKpis.responseWithin2h.trend > 0}
            onTarget={currentKpis.responseWithin2h.value >= currentKpis.responseWithin2h.target}
            polaridade="Quanto maior, melhor"
          />
          <KpiCard
            indicador="Indicador 3"
            titulo="Tempo: Cadastro → Aceite"
            descricao="Tempo médio entre registro e aceitação pelo hospital"
            value={`${currentKpis.avgRegistrationToAccept.value}min`}
            target={`${currentKpis.avgRegistrationToAccept.target}min`}
            trend={currentKpis.avgRegistrationToAccept.trend}
            goodTrend={currentKpis.avgRegistrationToAccept.trend < 0}
            onTarget={currentKpis.avgRegistrationToAccept.value <= currentKpis.avgRegistrationToAccept.target}
            polaridade="Quanto menor, melhor"
          />
          <KpiCard
            indicador="Indicador 4"
            titulo="Tempo: Vaga → Alta Hospitalar"
            descricao="Tempo total de uso do leito: reserva até desocupação"
            value={`${currentKpis.avgBedToDischarge.value} dias`}
            target={`${currentKpis.avgBedToDischarge.target} dias`}
            trend={currentKpis.avgBedToDischarge.trend}
            goodTrend={currentKpis.avgBedToDischarge.trend < 0}
            onTarget={currentKpis.avgBedToDischarge.value <= currentKpis.avgBedToDischarge.target}
            polaridade="Quanto menor (respeitando protocolos), melhor"
          />
          <KpiCard
            indicador="Indicador 5"
            titulo="Alta Médica → Alta Hospitalar"
            descricao="Intervalo entre emissão de alta médica e saída do paciente"
            value={`${currentKpis.avgMedicalToHospitalDischarge.value}h`}
            target={`${currentKpis.avgMedicalToHospitalDischarge.target}h`}
            trend={currentKpis.avgMedicalToHospitalDischarge.trend}
            goodTrend={currentKpis.avgMedicalToHospitalDischarge.trend < 0}
            onTarget={currentKpis.avgMedicalToHospitalDischarge.value <= currentKpis.avgMedicalToHospitalDischarge.target}
            polaridade="Quanto menor, melhor"
          />
          <KpiCard
            indicador="Indicador 6"
            titulo="Cadastros no MV Regulação"
            descricao="Volume total de pacientes cadastrados no sistema"
            value={currentKpis.totalRegistrations.value.toLocaleString('pt-BR')}
            target="Informativo"
            trend={currentKpis.totalRegistrations.trend}
            goodTrend={false}
            onTarget={true}
            polaridade="Informativo"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-2 gap-6">
          {/* Response rate */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="mb-4">
              <h3 className="font-semibold text-slate-800 text-sm">Ind. 2 · Taxa de Resposta em 2h (histórico)</h3>
              <p className="text-xs text-slate-500">Meta: 85%</p>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={kpiHistory}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} domain={[55, 90]} tickFormatter={v => `${v}%`} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }} formatter={(v) => [`${v}%`, 'Taxa']} />
                <ReferenceLine y={85} stroke="#16a34a" strokeDasharray="4 4" label={{ value: 'Meta', position: 'right', fontSize: 10, fill: '#16a34a' }} />
                <Area type="monotone" dataKey="responseWithin2h" stroke="#2563eb" strokeWidth={2.5} fill="url(#g1)" dot={{ fill: '#2563eb', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Rejection rate */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="mb-4">
              <h3 className="font-semibold text-slate-800 text-sm">Ind. 1 · Taxa de Rejeição (histórico)</h3>
              <p className="text-xs text-slate-500">Meta: ≤ 10%</p>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={kpiHistory} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }} formatter={(v) => [`${v}%`, 'Rejeição']} />
                <ReferenceLine y={10} stroke="#16a34a" strokeDasharray="4 4" label={{ value: 'Meta', position: 'right', fontSize: 10, fill: '#16a34a' }} />
                <Bar dataKey="rejectionRate" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Avg registration to accept */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="mb-4">
              <h3 className="font-semibold text-slate-800 text-sm">Ind. 3 · Tempo Médio: Cadastro → Aceite (minutos)</h3>
              <p className="text-xs text-slate-500">Meta: 90 minutos</p>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={kpiHistory}>
                <defs>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} domain={[80, 160]} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }} formatter={(v) => [`${v}min`, 'Tempo médio']} />
                <ReferenceLine y={90} stroke="#16a34a" strokeDasharray="4 4" label={{ value: 'Meta', position: 'right', fontSize: 10, fill: '#16a34a' }} />
                <Area type="monotone" dataKey="avgRegistrationToAccept" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#g2)" dot={{ fill: '#8b5cf6', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Registrations */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="mb-4">
              <h3 className="font-semibold text-slate-800 text-sm">Ind. 6 · Cadastros no MV Regulação (volume)</h3>
              <p className="text-xs text-slate-500">Indicador informativo</p>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={kpiHistory} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} domain={[1600, 2000]} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }} formatter={(v) => [Number(v).toLocaleString('pt-BR'), 'Cadastros']} />
                <Bar dataKey="totalRegistrations" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Methodology note */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Info size={16} className="text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-blue-700">
              <span className="font-semibold">Metodologia dos Indicadores:</span> Todos os 6 indicadores acima foram definidos no Anexo I do Edital CPSI 005/2026 (ICEPI / SESA-ES).
              Os dados são extraídos em tempo real do sistema MV Regulação via API de integração e atualizados a cada 5 minutos.
              Em conformidade com a LGPD (Lei 13.709/2018), os dados individuais são anonimizados antes do processamento analítico.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
