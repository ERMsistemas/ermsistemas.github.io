// V0.4: local educational preview. No external backend or fake success.
import type { AppointmentInput } from '../utils/appointmentRules';

export const PREVIEW_MESSAGE = 'Recurso indisponível nesta versão de desenvolvimento. A integração segura será habilitada após homologação.';
export const backendEnabled = false;

export interface SiteConfigData {
  aviso?: string;
  dica?: string;
  local?: string;
  horario?: string;
  whatsapp?: string;
  instagram?: string;
  sobre?: string;
  formacoes?: string;
  atuacao?: string;
  locais?: string;
  editadoEm?: number;
}

export interface RemoteArtigo {
  id: string;
  area: 'psicologia' | 'psicopedagogia' | 'neurodiversidade' | 'brincar';
  titulo: string;
  resumo: string;
  idade?: string;
  emoji?: string;
  conteudo: string;
  criadoEm: number;
  editadoEm?: number;
}

export interface RemoteEstudo {
  id: string;
  area: 'psicologia' | 'psicopedagogia' | 'neurodiversidade' | 'brincar';
  titulo: string;
  autor?: string;
  ano?: string;
  fonte?: string;
  resumo: string;
  conteudo: string;
  tags?: string;
  criadoEm: number;
  editadoEm?: number;
}

export interface RemoteVideo {
  id: string;
  area: 'psicologia' | 'psicopedagogia' | 'neurodiversidade' | 'brincar';
  titulo: string;
  link: string;
  descricao?: string;
  duracao?: string;
  criadoEm: number;
}

export interface RemoteCartilha {
  id: string;
  area: 'psicologia' | 'psicopedagogia' | 'neurodiversidade' | 'brincar';
  titulo: string;
  resumo: string;
  emoji?: string;
  conteudo: string;
  criadoEm: number;
}

export interface RemoteEvento {
  id: string;
  titulo: string;
  data: string;
  hora?: string;
  local?: string;
  descricao?: string;
  criadoEm: number;
}

export interface AgendamentoRecord {
  id: string;
  codigo: string;
  slotId: string;
  nomeResponsavel: string;
  telefone: string;
  idadeCrianca?: string;
  servico: string;
  data: string;
  hora: string;
  observacao?: string;
  status: 'pendente' | 'confirmado' | 'concluido' | 'cancelado';
  origem: 'chatbot' | 'portal';
  ownerUid?: string;
  criadoEm: number;
  editadoEm?: number;
}

export interface AgendamentoPublicoStatus {
  codigo: string;
  slotId: string;
  servico: string;
  data: string;
  hora: string;
  status: 'pendente' | 'confirmado' | 'concluido' | 'cancelado';
  criadoEm: number;
  editadoEm?: number;
}

export interface SugestaoRecord {
  id: string;
  tipo: 'Dúvida' | 'Sugestão de tema' | 'Elogio' | 'Outro';
  texto: string;
  respondido: boolean;
  respostaIA?: string;
  criadoEm: number;
}

export interface MaterialFamiliaRecord {
  id: string;
  familyEmail: string;
  titulo: string;
  area: 'psicologia' | 'psicopedagogia' | 'neurodiversidade' | 'brincar';
  idadeAlvo?: string;
  orientacao: string;
  recursoRelacionado?: string;
  criadoEm: number;
  editadoEm?: number;
}

export interface RedeApoioRecord {
  id: string;
  nome: string;
  categoria: 'saude' | 'educacao' | 'direitos' | 'escuta';
  especialidade: string;
  cidade?: string;
  contato?: string;
  descricao: string;
  criadoEm: number;
}

export interface IndicadorAlcanceRecord {
  id: string;
  pageId: string;
  visualizacoes: number;
  interacoes: number;
  atualizadoEm: number;
}


async function unavailable(): Promise<never> { throw new Error(PREVIEW_MESSAGE); }
export async function createAppointmentAtomic(_input: AppointmentInput, _origin: 'chatbot' | 'portal'): Promise<AgendamentoPublicoStatus> { return unavailable(); }
export async function lookupAppointmentByCode(_code: string): Promise<AgendamentoPublicoStatus | null> { return unavailable(); }
export async function updatePublicAppointmentByCode(_code: string, _updates: {status?: 'pendente' | 'cancelado'; data?: string; hora?: string}): Promise<AgendamentoPublicoStatus> { return unavailable(); }
export async function submitSugestao(_tipo: SugestaoRecord['tipo'], _texto: string): Promise<void> { return unavailable(); }
export async function voteAvaliacao(_id: string, _helpful: boolean): Promise<void> { return unavailable(); }
