import { useState } from 'react';
import { Search, Filter, Brain, ChevronRight, Clock, MapPin, Bed } from 'lucide-react';
import Header from '../components/Header';
import PriorityBadge from '../components/PriorityBadge';
import AIScoreBar from '../components/AIScoreBar';
import { patients, type Priority, type Status } from '../data/mock';
import PatientDetail from './PatientDetail';

const statusLabel: Record<Status, { label: string; classes: string }> = {
  pending: { label: 'Aguardando', classes: 'bg-amber-100 text-amber-700' },
  reviewing: { label: 'Em Análise', classes: 'bg-blue-100 text-blue-700' },
  allocated: { label: 'Alocado', classes: 'bg-green-100 text-green-700' },
  rejected: { label: 'Rejeitado', classes: 'bg-red-100 text-red-700' },
  waiting_bed: { label: 'Aguarda Vaga', classes: 'bg-purple-100 text-purple-700' },
};

const priorityOrder: Record<Priority, number> = { critical: 0, high: 1, medium: 2, low: 3 };

export default function PatientQueue() {
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<Status | 'all'>('all');
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);

  if (selectedPatient) {
    const p = patients.find(p => p.id === selectedPatient);
    if (p) return <PatientDetail patient={p} onBack={() => setSelectedPatient(null)} />;
  }

  const filtered = patients
    .filter(p => {
      const q = search.toLowerCase();
      if (search && !p.name.toLowerCase().includes(q) && !p.id.toLowerCase().includes(q) && !p.diagnosis.toLowerCase().includes(q)) return false;
      if (filterPriority !== 'all' && p.aiPriority !== filterPriority) return false;
      if (filterStatus !== 'all' && p.status !== filterStatus) return false;
      return true;
    })
    .sort((a, b) => priorityOrder[a.aiPriority] - priorityOrder[b.aiPriority] || b.aiScore - a.aiScore);

  const timeSince = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}min atrás`;
    return `${Math.floor(mins / 60)}h ${mins % 60}min atrás`;
  };

  return (
    <div className="flex-1 overflow-auto">
      <Header
        title="Fila de Solicitações"
        subtitle="Triagem automatizada por IA · Ordenação por prioridade clínica"
      />
      <div className="p-6">
        {/* AI Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-4 mb-6 flex items-center gap-4 text-white">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <Brain size={22} className="text-white" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-sm">Triagem Inteligente Ativa</div>
            <div className="text-blue-100 text-xs mt-0.5">
              O algoritmo de IA analisa GCS, SOFA score, SpO₂, PA, diagnóstico e dados clínicos para gerar scores de 0–100 e ordenar automaticamente a fila por criticidade.
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="text-xl font-bold">{filtered.length}</div>
            <div className="text-blue-200 text-xs">solicitações ativas</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nome, ID ou diagnóstico..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={15} className="text-slate-400" />
            <select
              value={filterPriority}
              onChange={e => setFilterPriority(e.target.value as Priority | 'all')}
              className="text-sm bg-white border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">Todas Prioridades</option>
              <option value="critical">Crítico</option>
              <option value="high">Urgente</option>
              <option value="medium">Moderado</option>
              <option value="low">Baixo</option>
            </select>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value as Status | 'all')}
              className="text-sm bg-white border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">Todos Status</option>
              <option value="pending">Aguardando</option>
              <option value="reviewing">Em Análise</option>
              <option value="allocated">Alocado</option>
              <option value="waiting_bed">Aguarda Vaga</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-12 px-5 py-3 bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wide">
            <div className="col-span-1 text-center">#</div>
            <div className="col-span-3">Paciente / Diagnóstico</div>
            <div className="col-span-1 text-center">Prioridade</div>
            <div className="col-span-2">Score IA</div>
            <div className="col-span-2">Leito Solicitado</div>
            <div className="col-span-1 text-center">Status</div>
            <div className="col-span-1">Tempo</div>
            <div className="col-span-1" />
          </div>

          {filtered.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <Search size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nenhuma solicitação encontrada</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {filtered.map((p, idx) => {
                const s = statusLabel[p.status];
                const isUrgent = p.aiPriority === 'critical' && p.status !== 'allocated';
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedPatient(p.id)}
                    className={`grid grid-cols-12 px-5 py-4 items-center cursor-pointer transition-colors ${
                      isUrgent ? 'bg-red-50/60 hover:bg-red-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    {/* Rank */}
                    <div className="col-span-1 text-center">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mx-auto ${
                        idx === 0 ? 'bg-red-600 text-white' :
                        idx === 1 ? 'bg-orange-500 text-white' :
                        idx === 2 ? 'bg-amber-500 text-white' :
                        'bg-slate-200 text-slate-600'
                      }`}>
                        {idx + 1}
                      </div>
                    </div>

                    {/* Patient */}
                    <div className="col-span-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
                          {p.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium text-sm text-slate-800">{p.name}</div>
                          <div className="text-xs text-slate-400">{p.age}a · {p.id}</div>
                          <div className="text-xs text-slate-500 truncate max-w-40">{p.diagnosis}</div>
                        </div>
                      </div>
                    </div>

                    {/* Priority */}
                    <div className="col-span-1 flex justify-center">
                      <PriorityBadge priority={p.aiPriority} size="sm" />
                    </div>

                    {/* Score */}
                    <div className="col-span-2 pr-3">
                      <AIScoreBar score={p.aiScore} />
                    </div>

                    {/* Bed type */}
                    <div className="col-span-2">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Bed size={13} className="text-slate-400" />
                        {p.requestedBedType}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                        <MapPin size={11} />
                        {p.origin}
                      </div>
                    </div>

                    {/* Status */}
                    <div className="col-span-1 flex justify-center">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${s.classes}`}>
                        {s.label}
                      </span>
                    </div>

                    {/* Time */}
                    <div className="col-span-1 flex items-center gap-1 text-xs text-slate-500">
                      <Clock size={11} />
                      {timeSince(p.registeredAt)}
                    </div>

                    {/* Arrow */}
                    <div className="col-span-1 flex justify-end">
                      <ChevronRight size={16} className="text-slate-300" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
