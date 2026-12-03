export type Perfil = {
  objetivo?: string;
  nivel?: string;
  alturaCm?: number;
  pesoKG?: number;
};

export type Condicoes = {
  deficiencias?: string[];
  restricoes?: string[];
  observacoes?: string;
};

export type Acessibilidade = {
  fonteMaior?: boolean;
  altoContraste?: boolean;
  leitorDeTela?: boolean;
  legendas?: boolean;
  reduzirAnimacoes?: boolean;
};

export type Configuracoes = {
  monitoramentoDeTela?: boolean;
  limiteDeTelaDiario?: number;
  intervaloPausaMin?: number;
  notificacoes?: boolean;
};

export type Usuario = {
  id: string;
  _id?: string;
  nome: string;
  email: string;
  telefone?: string;
  idade?: number;
  cidade?: string;
  perfil?: Perfil;
  condicoes?: Condicoes;
  acessibilidade?: Acessibilidade;
  configuracoes?: Configuracoes;
};

export type Atividade = {
  _id: string;
  tipo: string;
  titulo?: string;
  duracaoMin: number;
  intensidade?: string;
  distanciaEmKm?: number;
  calorias?: number;
  data: string;
  observacoes?: string;
};

export type Meta = {
  _id: string;
  titulo: string;
  tipo: string;
  periodo: string;
  valorAlvo: number;
  prazo?: string;
  ativa: boolean;
  atual?: number;
};

export type RotinaItem = {
  nome: string;
  tipo?: string;
  duracaoMin: number;
  series?: number;
  repeticoes?: number;
};

export type Rotina = {
  _id: string;
  nome: string;
  dias: number[];
  horario?: string;
  itens: RotinaItem[];
  ativa: boolean;
};

export type Lembrete = {
  _id: string;
  titulo: string;
  tipo: string;
  mensagem?: string;
  horario: string;
  dias: number[];
  ativo: boolean;
};

export type UsoTela = {
  _id: string;
  dia: string;
  minutos: number;
  pausas: number;
  duracaoPausasMin?: number;
  sedentarioMin?: number | null;
};

export type Resumo = {
  dia: string;
  minutosHoje: number;
  quantidadeHoje: number;
  metaMinutos: number;
  percentual: number;
  pausas: number;
  duracaoPausasMin?: number;
  sedentarioMin?: number | null;
  pausasMeta: number;
  tempoTelaMin: number;
  tempoTelaLimite: number;
  diasAtivos: number;
  sequencia: number;
  conquistas: { id: string; titulo: string; descricao: string }[];
  proximasPausas: { titulo: string; horario: string }[];
  atividades: Atividade[];
};

export type HistoricoDia = {
  dia: string;
  minutos: number;
  quantidade: number;
  tempoTelaMin: number;
  pausas: number;
  duracaoPausasMin?: number;
  sedentarioMin?: number | null;
};

export type Historico = {
  periodo: string;
  dias: HistoricoDia[];
  atividades: Atividade[];
  totalMinutos: number;
  totalTela: number;
  totalPausas: number;
  totalDuracaoPausas?: number;
  deslocamento?: number;
};

export type Recomendacao = {
  nome: string;
  descricoes: string;
  categoria: string;
  nivel: string;
  impacto: string;
  posicao: string;
  duracaoMin: number;
  dicaAdaptacao?: string[];
};

export type RespostaRecomendacoes = {
  objetivo: string;
  nivel: string;
  observacao: string;
  itens: Recomendacao[];
};
