import { ArrowLeft, Brain, ShieldCheck, Activity, Heart, Thermometer, Wind, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import PriorityBadge from '../components/PriorityBadge';
import type { Patient } from '../data/mock';
import { hospitals } from '../data/mock';

interface Props {
  patient: Patient;
  onBack: () => void;
}

const VitalCard = ({ label, value, unit, icon, alert }: { label: string; value: string | number; unit: string; icon: React.ReactNode; alert?: boolean }) => (
  <div className={`p-3.5 rounded-xl border ${alert ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
    <div className="flex items-center gap-1.5 mb-1">
      {icon}
      <span className="text-xs text-slate-500">{label}</span>
    </div>
    <div className={`text-xl font-bold ${alert ? 'text-red-700' : 'text-slate-800'}`}>
      {value} <span className="text-sm font-normal text-slate-400">{unit}</span>
    </div>
  </div>
);

export default function PatientDetail({ patient: p, onBack }: Props) {
  const compatibleHospitals = hospitals.filter(h =>
    (h.availableBeds[p.requestedBedType] ?? 0) > 0 && h.status !== 'offline'
  );

  return (
    <div className="flex-1 overflow-auto">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4 sticky top-0 z-20">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft size={18} />
          <span className="text-sm font-medium">Voltar à Fila</span>
        </button>
        <div className="w-px h-6 bg-slate-200" />
        <div className="flex items-center gap-3 flex-1">
          <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
            {p.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-800">{p.name}</span>
              <span className="text-sm text-slate-400">|</span>
              <span className="text-sm text-slate-500">{p.age} anos · {p.gender === 'M' ? 'Masculino' : 'Feminino'}</span>
              <PriorityBadge priority={p.aiPriority} />
            </div>
            <div className="text-xs text-slate-500">{p.id} · {p.origin}</div>
          </div>
        </div>
        {/* LGPD */}
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
          p.lgpdConsent ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          <ShieldCheck size={13} />
          {p.lgpdConsent ? 'LGPD: Consentimento Ativo' : 'LGPD: Sem Consentimento'}
        </div>
      </div>

      <div className="p-6 grid grid-cols-3 gap-6">
        {/* Left column: clinical info + vitals */}
        <div className="col-span-2 space-y-5">
          {/* AI Score */}
          <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-5 text-white">
            <div className="flex items-center gap-2 mb-4">
              <Brain size={18} className="text-blue-400" />
              <span className="font-semibold text-sm">Análise de Triagem — IA</span>
              <span className="ml-auto text-xs text-slate-400">Atualizado em tempo real</span>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="bg-white/10 rounded-lg p-3 text-center">
                <div className="text-3xl font-bold text-white">{p.aiScore}</div>
                <div className="text-xs text-slate-400 mt-1">Score de Prioridade</div>
              </div>
              <div className="col-span-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-400">Escala 0–100</span>
                  <PriorityBadge priority={p.aiPriority} />
                </div>
                <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-3 rounded-full ${
                      p.aiPriority === 'critical' ? 'bg-red-500' :
                      p.aiPriority === 'high' ? 'bg-orange-500' :
                      p.aiPriority === 'medium' ? 'bg-amber-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${p.aiScore}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>Baixo</span><span>Moderado</span><span>Urgente</span><span>Crítico</span>
                </div>
              </div>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1">Justificativa automática:</div>
              <p className="text-sm text-slate-200 leading-relaxed">{p.aiJustification}</p>
            </div>
          </div>

          {/* Vitals */}
          <div>
            <h3 className="font-semibold text-slate-700 text-sm mb-3 flex items-center gap-2">
              <Activity size={15} className="text-slate-500" />
              Sinais Vitais
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <VitalCard label="PA" value={p.vitals.bp} unit="mmHg" icon={<Heart size={13} className="text-red-500" />} alert={parseInt(p.vitals.bp) < 90} />
              <VitalCard label="FC" value={p.vitals.hr} unit="bpm" icon={<Activity size={13} className="text-orange-500" />} alert={p.vitals.hr > 110 || p.vitals.hr < 50} />
              <VitalCard label="SpO₂" value={p.vitals.spo2} unit="%" icon={<Wind size={13} className="text-blue-500" />} alert={p.vitals.spo2 < 92} />
              <VitalCard label="Temperatura" value={p.vitals.temp} unit="°C" icon={<Thermometer size={13} className="text-amber-500" />} alert={p.vitals.temp > 38.5} />
              <VitalCard label="GCS" value={`${p.vitals.gcs}/15`} unit="" icon={<Brain size={13} className="text-purple-500" />} alert={p.vitals.gcs < 13} />
              {p.vitals.sofa !== undefined && (
                <VitalCard label="SOFA" value={p.vitals.sofa} unit="pts" icon={<AlertTriangle size={13} className="text-red-500" />} alert={p.vitals.sofa >= 8} />
              )}
            </div>
          </div>

          {/* Clinical info */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-700 text-sm mb-4">Informações Clínicas</h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {[
                ['Diagnóstico', p.diagnosis],
                ['CID-10', p.cid],
                ['Leito Solicitado', p.requestedBedType],
                ['Unidade de Origem', p.origin],
                ['CNS (anonimizado)', p.cns],
                ['CPF (anonimizado)', p.cpf],
              ].map(([label, val]) => (
                <div key={label}>
                  <div className="text-xs text-slate-400 mb-0.5">{label}</div>
                  <div className="font-medium text-slate-800">{val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: allocation + timeline */}
        <div className="col-span-1 space-y-5">
          {/* Status */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-700 text-sm mb-4 flex items-center gap-2">
              <Clock size={15} />
              Status da Solicitação
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Cadastro recebido', done: true, time: new Date(p.registeredAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) },
                { label: 'Triagem IA concluída', done: true, time: '+0min' },
                { label: 'Em análise pelo regulador', done: p.status !== 'pending', time: p.status !== 'pending' ? '+5min' : '—' },
                { label: 'Hospital selecionado', done: p.status === 'allocated', time: p.allocatedHospital ? '+38min' : '—' },
                { label: 'Aceite confirmado', done: p.status === 'allocated', time: p.status === 'allocated' ? `+${p.responseTime}min` : '—' },
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5 ${
                    step.done ? 'bg-green-500' : 'bg-slate-200'
                  }`}>
                    {step.done ? <CheckCircle size={11} className="text-white" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />}
                  </div>
                  <div className="flex-1">
                    <div className={`text-xs font-medium ${step.done ? 'text-slate-700' : 'text-slate-400'}`}>{step.label}</div>
                    <div className="text-xs text-slate-400">{step.time}</div>
                  </div>
                </div>
              ))}
            </div>
            {p.allocatedHospital && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="text-xs text-green-700 font-medium mb-1">✓ Alocado em:</div>
                <div className="text-sm font-semibold text-green-800">{p.allocatedHospital}</div>
                <div className="text-xs text-green-600 mt-0.5">Tempo total: {p.responseTime}min</div>
              </div>
            )}
          </div>

          {/* Compatible hospitals */}
          {!p.allocatedHospital && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-700 text-sm mb-3">Hospitais Compatíveis</h3>
              {compatibleHospitals.length === 0 ? (
                <div className="text-center py-4">
                  <AlertTriangle size={20} className="text-amber-500 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">Nenhum leito disponível do tipo {p.requestedBedType}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {compatibleHospitals.map(h => (
                    <div key={h.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="flex items-start justify-between mb-1">
                        <div className="font-medium text-xs text-slate-800">{h.shortName}</div>
                        <span className="text-xs font-bold text-green-700 bg-green-100 px-1.5 py-0.5 rounded">
                          {h.availableBeds[p.requestedBedType] ?? 0} vaga(s)
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">{h.city}</div>
                      <div className="mt-1.5 flex items-center gap-1">
                        <div className="flex-1 bg-slate-200 rounded-full h-1">
                          <div className="h-1 rounded-full bg-amber-500" style={{ width: `${h.occupancyRate}%` }} />
                        </div>
                        <span className="text-xs text-slate-500">{h.occupancyRate}% ocup.</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <button className="mt-3 w-full py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
                Alocar Paciente
              </button>
            </div>
          )}

          {/* LGPD Info */}
          <div className={`rounded-xl border p-4 ${p.lgpdConsent ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck size={15} className={p.lgpdConsent ? 'text-green-600' : 'text-red-600'} />
              <span className="text-xs font-semibold text-slate-700">Conformidade LGPD</span>
            </div>
            <ul className="space-y-1 text-xs text-slate-600">
              <li className="flex items-center gap-1.5">
                <span>{p.lgpdConsent ? '✓' : '✗'}</span> Consentimento do titular
              </li>
              <li className="flex items-center gap-1.5"><span>✓</span> Dados anonimizados</li>
              <li className="flex items-center gap-1.5"><span>✓</span> Base legal: art. 7°, VII LGPD</li>
              <li className="flex items-center gap-1.5"><span>✓</span> Finalidade: regulação de saúde</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
