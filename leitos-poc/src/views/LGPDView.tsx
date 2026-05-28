import { ShieldCheck, Lock, Eye, Trash2, FileText, AlertTriangle, CheckCircle } from 'lucide-react';
import Header from '../components/Header';

const principles = [
  { icon: <ShieldCheck size={18} className="text-green-600" />, title: 'Finalidade', desc: 'Dados utilizados exclusivamente para regulação de leitos hospitalares de urgência, conforme finalidade declarada ao titular.' },
  { icon: <Lock size={18} className="text-blue-600" />, title: 'Segurança', desc: 'Dados sensíveis de saúde criptografados em trânsito (TLS 1.3) e em repouso (AES-256). Acesso controlado por RBAC.' },
  { icon: <Eye size={18} className="text-purple-600" />, title: 'Transparência', desc: 'Portal do titular disponível para consulta, portabilidade e revogação de consentimento a qualquer momento.' },
  { icon: <Trash2 size={18} className="text-red-600" />, title: 'Não Retenção', desc: 'Dados pessoais eliminados ou anonimizados após cumprimento da finalidade, conforme art. 16 LGPD.' },
];

const controls = [
  { label: 'Consentimento coletado', status: true, detail: 'Formulário digital com LGPD explícita' },
  { label: 'Base legal identificada', status: true, detail: 'Art. 7°, VII e Art. 11, II, f da LGPD' },
  { label: 'DPO designado', status: true, detail: 'Encarregado da SESA-ES registrado na ANPD' },
  { label: 'ROPA atualizado', status: true, detail: 'Registro de Operações de Tratamento — maio/2026' },
  { label: 'DPIA realizado', status: true, detail: 'Relatório de Impacto concluído em 04/2026' },
  { label: 'Anonimização aplicada', status: true, detail: 'CPF, CNS e nome mascarados na interface' },
  { label: 'Retenção definida', status: true, detail: '5 anos após encerramento do episódio clínico' },
  { label: 'Transferência int. proibida', status: true, detail: 'Dados processados exclusivamente no Brasil' },
  { label: 'Plano de resposta a incidentes', status: true, detail: 'Procedimento formalizado — Portaria SESA 12/2026' },
  { label: 'Treinamento das equipes', status: false, detail: 'Em andamento — previsão: jun/2026' },
];

export default function LGPDView() {
  const compliant = controls.filter(c => c.status).length;
  const total = controls.length;
  const pct = Math.round((compliant / total) * 100);

  return (
    <div className="flex-1 overflow-auto">
      <Header
        title="Conformidade LGPD"
        subtitle="Lei Geral de Proteção de Dados (Lei 13.709/2018) · Módulo de Governança de Dados"
      />
      <div className="p-6 space-y-6">

        {/* Score */}
        <div className="bg-gradient-to-r from-green-600 to-teal-700 rounded-xl p-6 text-white flex items-center gap-6">
          <div className="w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center bg-white/10 flex-shrink-0">
            <div className="text-center">
              <div className="text-2xl font-bold">{pct}%</div>
              <div className="text-xs text-green-200">Conformidade</div>
            </div>
          </div>
          <div>
            <div className="text-xl font-bold mb-1">{compliant} de {total} controles ativos</div>
            <div className="text-green-100 text-sm">
              O sistema atende à maioria dos requisitos da LGPD para tratamento de dados sensíveis de saúde.
              Conformidade com o art. 11 da LGPD para dados de saúde e integração com Decreto Estadual nº 4.922-R/2021.
            </div>
          </div>
        </div>

        {/* Principles */}
        <div>
          <h2 className="font-semibold text-slate-800 text-base mb-4">Princípios LGPD Aplicados (Art. 6°)</h2>
          <div className="grid grid-cols-2 gap-4">
            {principles.map(p => (
              <div key={p.title} className="bg-white rounded-xl border border-slate-200 p-4 flex gap-3">
                <div className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  {p.icon}
                </div>
                <div>
                  <div className="font-semibold text-sm text-slate-800 mb-1">{p.title}</div>
                  <div className="text-xs text-slate-500 leading-relaxed">{p.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Controls checklist */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800 text-base">Checklist de Controles LGPD</h2>
            <p className="text-xs text-slate-500 mt-0.5">Baseado no Acordo de Confidencialidade (Anexo V do Edital)</p>
          </div>
          <div className="divide-y divide-slate-50">
            {controls.map(c => (
              <div key={c.label} className="flex items-center gap-4 px-5 py-3.5">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${c.status ? 'bg-green-100' : 'bg-amber-100'}`}>
                  {c.status
                    ? <CheckCircle size={15} className="text-green-600" />
                    : <AlertTriangle size={15} className="text-amber-600" />
                  }
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-slate-800">{c.label}</div>
                  <div className="text-xs text-slate-500">{c.detail}</div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${c.status ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                  {c.status ? 'Ativo' : 'Em andamento'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Legal basis */}
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <FileText size={16} className="text-slate-600" />
            <h2 className="font-semibold text-slate-800 text-base">Base Legal do Tratamento</h2>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="font-medium text-slate-700 text-xs uppercase tracking-wide">Dados Comuns</div>
              <div className="text-xs text-slate-600 bg-white p-3 rounded-lg border border-slate-200">
                Art. 7°, VII — Tutela da saúde: tratamento realizado por profissionais de saúde, serviços de saúde ou autoridade sanitária.
              </div>
            </div>
            <div className="space-y-2">
              <div className="font-medium text-slate-700 text-xs uppercase tracking-wide">Dados Sensíveis de Saúde</div>
              <div className="text-xs text-slate-600 bg-white p-3 rounded-lg border border-slate-200">
                Art. 11, II, f — Tutela da saúde exclusivamente por profissionais de saúde, serviços de saúde ou autoridade sanitária.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
