export type TabId = 'meio' | 'contagem' | 'diluicao' | 'biosseg' | 'pops';

export type MeioSubView = 'calc' | 'tabela' | 'pbs';

export type AntibioticType = 'gentamicina' | 'penstrepto';

export interface MediaConfig {
  id: string;
  label: string;
  shortLabel: string;
  baseName: string;
  baseConcGL: number; // g/L
  nahco3ConcGL: number; // g/L
  hepesConcMM: number; // mM
  hepesMM: number; // g/mol
  sfbPercent: number; // % v/v
  includeFungizona: boolean;
  fungizonaStockUgMl: number; // µg/mL
  fungizonaFinalUgMl: number; // µg/mL
  antibioticType: AntibioticType;
  includeAntibiotic: boolean;
  gentaStockUgMl: number; // µg/mL (50 mg/mL = 50000 µg/mL)
  gentaFinalUgMl: number; // µg/mL
  penStockUMl: number; // U/mL
  penFinalUMl: number; // U/mL
  notes?: string;
}

export interface PlatingPreset {
  id: string;
  label: string;
  plate: string;
  cellsPerWell: number;
  wells: number;
  volPerWellUl: number;
  refPop: string;
}

export interface DilutionPreset {
  id: string;
  label: string;
  c1: number;
  c2: number;
  unit: string;
  defaultV2Ml: number;
  note?: string;
}

export interface MolarPreset {
  id: string;
  label: string;
  formula: string;
  mm: number;
  defaultConcMM: number;
  defaultVolMl: number;
}

export type BiosafetyCategory =
  | 'Todas'
  | 'EPIs e Luvas'
  | 'Ponteiras e Pipetas'
  | 'Fluxo Laminar'
  | 'Fontes de Contaminação'
  | 'Descarte e Químicos';

export interface BiosafetyCard {
  id: string;
  category: Exclude<BiosafetyCategory, 'Todas'>;
  title: string;
  ref?: string;
  critical?: boolean;
  evitar: string;
  comoFazer: string;
  porQue: string;
}

export type PopCategory =
  | 'Todos'
  | 'Meios e Soluções'
  | 'Limpeza'
  | 'Cultivo e Contagem'
  | 'Ensaios'
  | 'Amostras e Bioinfo';

export interface PopTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface PopDocument {
  id: string;
  code: string;
  title: string;
  category: Exclude<PopCategory, 'Todos'>;
  summary: string;
  objective: string;
  precautions: string[];
  materials?: string[];
  steps: string[];
  tables?: PopTable[];
  referenceNote?: string;
}
