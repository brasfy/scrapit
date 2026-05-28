export type Priority = 'critical' | 'high' | 'medium' | 'low';
export type Status = 'pending' | 'reviewing' | 'allocated' | 'rejected' | 'waiting_bed';

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'M' | 'F';
  cpf: string;
  cns: string;
  registeredAt: string;
  origin: string;
  diagnosis: string;
  cid: string;
  requestedBedType: string;
  aiScore: number;
  aiPriority: Priority;
  aiJustification: string;
  status: Status;
  regulatorNotes?: string;
  allocatedHospital?: string;
  responseTime?: number; // minutes
  vitals: {
    bp: string;
    hr: number;
    spo2: number;
    temp: number;
    gcs: number;
    sofa?: number;
  };
  lgpdConsent: boolean;
}

export interface Hospital {
  id: string;
  name: string;
  shortName: string;
  city: string;
  availableBeds: Record<string, number>;
  totalBeds: Record<string, number>;
  occupancyRate: number;
  status: 'online' | 'offline' | 'partial';
  lastSync: string;
}

export interface KpiData {
  month: string;
  rejectionRate: number;
  responseWithin2h: number;
  avgRegistrationToAccept: number;
  avgBedToDischarge: number;
  avgMedicalToHospitalDischarge: number;
  totalRegistrations: number;
}

export const patients: Patient[] = [
  {
    id: 'PAC-2026-0847',
    name: 'M. A. S.',
    age: 68,
    gender: 'M',
    cpf: '***.***.247-**',
    cns: '7080***',
    registeredAt: '2026-05-28T07:14:00',
    origin: 'UPA Cariacica',
    diagnosis: 'Insuficiência Respiratória Aguda + Sepse',
    cid: 'J96.0 / A41.9',
    requestedBedType: 'UTI Adulto',
    aiScore: 96,
    aiPriority: 'critical',
    aiJustification: 'SpO₂ crítico (82%), SOFA score 11, sepse confirmada. Risco de parada cardiorrespiratória iminente. Prioridade máxima automática.',
    status: 'reviewing',
    vitals: { bp: '88/52', hr: 124, spo2: 82, temp: 39.4, gcs: 10, sofa: 11 },
    lgpdConsent: true,
  },
  {
    id: 'PAC-2026-0851',
    name: 'C. F. O.',
    age: 54,
    gender: 'F',
    cpf: '***.***.099-**',
    cns: '7031***',
    registeredAt: '2026-05-28T07:32:00',
    origin: 'HMSA - Vitória',
    diagnosis: 'IAM com Supra de ST',
    cid: 'I21.0',
    requestedBedType: 'UTI Cardiológica',
    aiScore: 94,
    aiPriority: 'critical',
    aiJustification: 'IAM com supradesnivelamento de ST em V1-V4. Necessidade de hemodinâmica de urgência. Janela terapêutica ativa.',
    status: 'allocated',
    allocatedHospital: 'Hospital Universitário Cassiano Antônio Moraes',
    responseTime: 38,
    vitals: { bp: '95/60', hr: 108, spo2: 94, temp: 37.1, gcs: 15, sofa: 7 },
    lgpdConsent: true,
  },
  {
    id: 'PAC-2026-0855',
    name: 'J. R. T.',
    age: 34,
    gender: 'M',
    cpf: '***.***.312-**',
    cns: '7055***',
    registeredAt: '2026-05-28T08:01:00',
    origin: 'PS Hospital Jayme Santos Neves',
    diagnosis: 'TCE Grave + Hematoma Epidural',
    cid: 'S06.4',
    requestedBedType: 'UTI Neurológica',
    aiScore: 91,
    aiPriority: 'critical',
    aiJustification: 'TCE com GCS 8, hematoma epidural confirmado por TC. Risco de herniação cerebral. Necessidade de neurocirurgia de emergência.',
    status: 'pending',
    vitals: { bp: '160/95', hr: 58, spo2: 96, temp: 36.8, gcs: 8 },
    lgpdConsent: true,
  },
  {
    id: 'PAC-2026-0842',
    name: 'A. L. P.',
    age: 71,
    gender: 'F',
    cpf: '***.***.178-**',
    cns: '7042***',
    registeredAt: '2026-05-28T06:45:00',
    origin: 'UPA Leste',
    diagnosis: 'AVC Isquêmico',
    cid: 'I63.3',
    requestedBedType: 'Neurologia / AVC',
    aiScore: 78,
    aiPriority: 'high',
    aiJustification: 'AVC isquêmico com início há 2h10min. Dentro da janela terapêutica para trombólise (4,5h). NIHSS 14.',
    status: 'reviewing',
    vitals: { bp: '185/110', hr: 82, spo2: 97, temp: 37.2, gcs: 14 },
    lgpdConsent: true,
  },
  {
    id: 'PAC-2026-0849',
    name: 'P. H. S.',
    age: 45,
    gender: 'M',
    cpf: '***.***.451-**',
    cns: '7061***',
    registeredAt: '2026-05-28T07:22:00',
    origin: 'Hospital Antônio Bezerra de Faria',
    diagnosis: 'Abdome Agudo / Apendicite Perfurada',
    cid: 'K35.2',
    requestedBedType: 'Cirurgia Geral',
    aiScore: 74,
    aiPriority: 'high',
    aiJustification: 'Apendicite perfurada com peritonite localizada. Leucocitose 22.000. Necessidade de cirurgia nas próximas 2-4h.',
    status: 'pending',
    vitals: { bp: '128/78', hr: 96, spo2: 98, temp: 38.9, gcs: 15 },
    lgpdConsent: true,
  },
  {
    id: 'PAC-2026-0838',
    name: 'L. M. C.',
    age: 28,
    gender: 'F',
    cpf: '***.***.622-**',
    cns: '7029***',
    registeredAt: '2026-05-28T06:15:00',
    origin: 'UPA Norte',
    diagnosis: 'Cetoacidose Diabética',
    cid: 'E10.1',
    requestedBedType: 'Clínica Médica',
    aiScore: 65,
    aiPriority: 'medium',
    aiJustification: 'CAD moderada com pH 7.22, glicemia 480mg/dL. Estável para manejo clínico com monitorização.',
    status: 'waiting_bed',
    vitals: { bp: '118/72', hr: 104, spo2: 99, temp: 37.0, gcs: 15 },
    lgpdConsent: true,
  },
  {
    id: 'PAC-2026-0853',
    name: 'R. S. A.',
    age: 62,
    gender: 'M',
    cpf: '***.***.841-**',
    cns: '7073***',
    registeredAt: '2026-05-28T07:44:00',
    origin: 'UPA Cariacica',
    diagnosis: 'Pneumonia Bacteriana',
    cid: 'J18.9',
    requestedBedType: 'Clínica Médica',
    aiScore: 58,
    aiPriority: 'medium',
    aiJustification: 'Pneumonia com PSI III, SpO₂ 93% em ar ambiente, febre persistente. Necessita internação para antibioticoterapia IV.',
    status: 'pending',
    vitals: { bp: '132/84', hr: 88, spo2: 93, temp: 38.7, gcs: 15 },
    lgpdConsent: true,
  },
  {
    id: 'PAC-2026-0844',
    name: 'T. O. B.',
    age: 19,
    gender: 'M',
    cpf: '***.***.295-**',
    cns: '7038***',
    registeredAt: '2026-05-28T06:58:00',
    origin: 'UPA Viana',
    diagnosis: 'Fratura de Fêmur (trauma)',
    cid: 'S72.0',
    requestedBedType: 'Ortopedia',
    aiScore: 42,
    aiPriority: 'low',
    aiJustification: 'Fratura fechada de diáfise femoral. Hemodinâmicamente estável. Pode aguardar cirurgia programada em 24-48h.',
    status: 'pending',
    vitals: { bp: '122/78', hr: 86, spo2: 99, temp: 36.9, gcs: 15 },
    lgpdConsent: false,
  },
];

export const hospitals: Hospital[] = [
  {
    id: 'HUCAM',
    name: 'Hospital Universitário Cassiano Antônio Moraes',
    shortName: 'HUCAM',
    city: 'Vitória',
    availableBeds: { 'UTI Adulto': 3, 'UTI Cardiológica': 1, 'Clínica Médica': 8, 'Cirurgia Geral': 4, 'Neurologia': 2 },
    totalBeds: { 'UTI Adulto': 20, 'UTI Cardiológica': 8, 'Clínica Médica': 40, 'Cirurgia Geral': 20, 'Neurologia': 12 },
    occupancyRate: 88,
    status: 'online',
    lastSync: '2026-05-28T08:45:00',
  },
  {
    id: 'HJSN',
    name: 'Hospital Jayme Santos Neves',
    shortName: 'HJSN',
    city: 'Serra',
    availableBeds: { 'UTI Adulto': 0, 'UTI Neurológica': 1, 'Clínica Médica': 12, 'Cirurgia Geral': 6, 'Ortopedia': 5 },
    totalBeds: { 'UTI Adulto': 24, 'UTI Neurológica': 10, 'Clínica Médica': 50, 'Cirurgia Geral': 25, 'Ortopedia': 18 },
    occupancyRate: 94,
    status: 'online',
    lastSync: '2026-05-28T08:43:00',
  },
  {
    id: 'HABF',
    name: 'Hospital Antônio Bezerra de Faria',
    shortName: 'HABF',
    city: 'Vila Velha',
    availableBeds: { 'UTI Adulto': 2, 'Clínica Médica': 5, 'Cirurgia Geral': 2, 'Ortopedia': 3 },
    totalBeds: { 'UTI Adulto': 10, 'Clínica Médica': 30, 'Cirurgia Geral': 15, 'Ortopedia': 10 },
    occupancyRate: 82,
    status: 'online',
    lastSync: '2026-05-28T08:40:00',
  },
  {
    id: 'HMSA',
    name: 'Hospital Municipal São Mateus',
    shortName: 'HMSA',
    city: 'São Mateus',
    availableBeds: { 'Clínica Médica': 4, 'Cirurgia Geral': 1 },
    totalBeds: { 'Clínica Médica': 20, 'Cirurgia Geral': 8 },
    occupancyRate: 76,
    status: 'partial',
    lastSync: '2026-05-28T07:55:00',
  },
  {
    id: 'HRSL',
    name: 'Hospital Regional de Colatina',
    shortName: 'HRC',
    city: 'Colatina',
    availableBeds: { 'UTI Adulto': 4, 'Clínica Médica': 10, 'Cirurgia Geral': 5 },
    totalBeds: { 'UTI Adulto': 12, 'Clínica Médica': 35, 'Cirurgia Geral': 14 },
    occupancyRate: 71,
    status: 'online',
    lastSync: '2026-05-28T08:44:00',
  },
];

export const kpiHistory: KpiData[] = [
  { month: 'Dez/25', rejectionRate: 18.2, responseWithin2h: 61.4, avgRegistrationToAccept: 148, avgBedToDischarge: 5.8, avgMedicalToHospitalDischarge: 4.2, totalRegistrations: 1820 },
  { month: 'Jan/26', rejectionRate: 16.8, responseWithin2h: 64.2, avgRegistrationToAccept: 142, avgBedToDischarge: 5.5, avgMedicalToHospitalDischarge: 4.0, totalRegistrations: 1754 },
  { month: 'Fev/26', rejectionRate: 15.4, responseWithin2h: 67.1, avgRegistrationToAccept: 136, avgBedToDischarge: 5.2, avgMedicalToHospitalDischarge: 3.8, totalRegistrations: 1690 },
  { month: 'Mar/26', rejectionRate: 14.1, responseWithin2h: 71.0, avgRegistrationToAccept: 128, avgBedToDischarge: 5.0, avgMedicalToHospitalDischarge: 3.5, totalRegistrations: 1812 },
  { month: 'Abr/26', rejectionRate: 12.3, responseWithin2h: 74.8, avgRegistrationToAccept: 118, avgBedToDischarge: 4.7, avgMedicalToHospitalDischarge: 3.2, totalRegistrations: 1923 },
  { month: 'Mai/26', rejectionRate: 11.0, responseWithin2h: 78.5, avgRegistrationToAccept: 105, avgBedToDischarge: 4.4, avgMedicalToHospitalDischarge: 2.9, totalRegistrations: 1876 },
];

export const currentKpis = {
  rejectionRate: { value: 11.0, target: 10.0, trend: -1.3, unit: '%' },
  responseWithin2h: { value: 78.5, target: 85.0, trend: +3.7, unit: '%' },
  avgRegistrationToAccept: { value: 105, target: 90, trend: -13, unit: 'min' },
  avgBedToDischarge: { value: 4.4, target: 4.0, trend: -0.3, unit: 'dias' },
  avgMedicalToHospitalDischarge: { value: 2.9, target: 2.5, trend: -0.3, unit: 'h' },
  totalRegistrations: { value: 1876, target: null, trend: -47, unit: 'cadastros' },
};
