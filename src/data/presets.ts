import { DilutionPreset, MediaConfig, MolarPreset, PlatingPreset } from '../types';

export const QUICK_MEDIA_VOLUMES = [100, 150, 200, 250, 500, 1000] as const;

export const QUICK_PBS_VOLUMES = [50, 100, 150, 200, 250, 500, 1000] as const;

export const DEFAULT_MEDIA_PRESETS: MediaConfig[] = [
  {
    id: 'dmem-10',
    label: 'DMEM + 10% SFB',
    shortLabel: 'DMEM 10%',
    baseName: 'DMEM em pó',
    baseConcGL: 10.0,
    nahco3ConcGL: 3.7,
    hepesConcMM: 10,
    hepesMM: 238,
    sfbPercent: 10,
    includeFungizona: true,
    fungizonaStockUgMl: 250,
    fungizonaFinalUgMl: 2.5,
    antibioticType: 'gentamicina',
    includeAntibiotic: true,
    gentaStockUgMl: 50000,
    gentaFinalUgMl: 50,
    penStockUMl: 10000,
    penFinalUMl: 100,
    notes: 'Manutenção rotineira de linhagens aderentes em estufa 5% CO₂.',
  },
  {
    id: 'dmem-0',
    label: 'DMEM Sem Soro',
    shortLabel: 'DMEM S/S',
    baseName: 'DMEM em pó',
    baseConcGL: 10.0,
    nahco3ConcGL: 3.7,
    hepesConcMM: 10,
    hepesMM: 238,
    sfbPercent: 0,
    includeFungizona: true,
    fungizonaStockUgMl: 250,
    fungizonaFinalUgMl: 2.5,
    antibioticType: 'gentamicina',
    includeAntibiotic: true,
    gentaStockUgMl: 50000,
    gentaFinalUgMl: 50,
    penStockUMl: 10000,
    penFinalUMl: 100,
    notes: 'Indicado para privação sérica, ensaios de migração ou preparo de tratamentos.',
  },
  {
    id: 'dmem-20',
    label: 'DMEM + 20% SFB',
    shortLabel: 'DMEM 20%',
    baseName: 'DMEM em pó',
    baseConcGL: 10.0,
    nahco3ConcGL: 3.7,
    hepesConcMM: 10,
    hepesMM: 238,
    sfbPercent: 20,
    includeFungizona: true,
    fungizonaStockUgMl: 250,
    fungizonaFinalUgMl: 2.5,
    antibioticType: 'gentamicina',
    includeAntibiotic: true,
    gentaStockUgMl: 50000,
    gentaFinalUgMl: 50,
    penStockUMl: 10000,
    penFinalUMl: 100,
    notes: 'Recomendado na recuperação pós-descongelamento ou linhagens exigentes.',
  },
  {
    id: 'rpmi-10',
    label: 'RPMI-1640 + 10% SFB',
    shortLabel: 'RPMI 10%',
    baseName: 'RPMI-1640 em pó',
    baseConcGL: 10.4,
    nahco3ConcGL: 2.0,
    hepesConcMM: 10,
    hepesMM: 238,
    sfbPercent: 10,
    includeFungizona: true,
    fungizonaStockUgMl: 250,
    fungizonaFinalUgMl: 2.5,
    antibioticType: 'penstrepto',
    includeAntibiotic: true,
    gentaStockUgMl: 50000,
    gentaFinalUgMl: 50,
    penStockUMl: 10000,
    penFinalUMl: 100,
    notes: 'Padrão para linfócitos, PBMCs e linhagens em suspensão.',
  },
];

export const PLATING_PRESETS: PlatingPreset[] = [
  {
    id: '96-mtt',
    label: '96p MTT',
    plate: '96 poços',
    cellsPerWell: 3000,
    wells: 100,
    volPerWellUl: 200,
    refPop: 'POP 18',
  },
  {
    id: '96-linf-26',
    label: '96p Linfócitos POP 26',
    plate: '96 poços',
    cellsPerWell: 15000,
    wells: 100,
    volPerWellUl: 100,
    refPop: 'POP 26',
  },
  {
    id: '96-linf-28',
    label: '96p Linfócitos POP 28',
    plate: '96 poços',
    cellsPerWell: 8000,
    wells: 100,
    volPerWellUl: 100,
    refPop: 'POP 28',
  },
  {
    id: '24-pi',
    label: '24p PI/Tripan',
    plate: '24 poços',
    cellsPerWell: 20000,
    wells: 26,
    volPerWellUl: 600,
    refPop: 'POP 18',
  },
  {
    id: '24-mig',
    label: '24p Migração',
    plate: '24 poços',
    cellsPerWell: 28000,
    wells: 26,
    volPerWellUl: 600,
    refPop: 'POP 18',
  },
  {
    id: '6-mig',
    label: '6p Migração',
    plate: '6 poços',
    cellsPerWell: 100000,
    wells: 7,
    volPerWellUl: 2000,
    refPop: 'POP 18',
  },
  {
    id: '6-anex',
    label: '6p Anexina',
    plate: '6 poços',
    cellsPerWell: 500000,
    wells: 7,
    volPerWellUl: 2000,
    refPop: 'POP 18',
  },
];

export const DILUTION_PRESETS: DilutionPreset[] = [
  {
    id: 'pbs-10x',
    label: 'PBS 10× → 1×',
    c1: 10,
    c2: 1,
    unit: '×',
    defaultV2Ml: 500,
    note: 'Completar com H₂O Milli-Q e esterilizar (autoclave ou filtro 0,22 µm).',
  },
  {
    id: 'fungizona',
    label: 'Fungizona 250 → 2,5 µg/mL',
    c1: 250,
    c2: 2.5,
    unit: 'µg/mL',
    defaultV2Ml: 100,
    note: 'Anfotericina B — adicionar no fluxo laminar ao meio já filtrado.',
  },
  {
    id: 'gentamicina',
    label: 'Gentamicina 50.000 → 50 µg/mL',
    c1: 50000,
    c2: 50,
    unit: 'µg/mL',
    defaultV2Ml: 100,
    note: 'Estoque 50 mg/mL = 50.000 µg/mL (fator 1:1000).',
  },
  {
    id: 'pen-strepto',
    label: 'Pen/Strepto 100× → 1×',
    c1: 100,
    c2: 1,
    unit: '×',
    defaultV2Ml: 100,
    note: 'Equivale a 10.000 U/mL → 100 U/mL penicilina + 100 µg/mL estreptomicina.',
  },
];

export const MOLAR_PRESETS: MolarPreset[] = [
  {
    id: 'hepes',
    label: 'HEPES',
    formula: 'C₈H₁₈N₂O₄S',
    mm: 238,
    defaultConcMM: 10,
    defaultVolMl: 1000,
  },
  {
    id: 'nahco3',
    label: 'NaHCO₃',
    formula: 'Bicarbonato de sódio',
    mm: 84.01,
    defaultConcMM: 44,
    defaultVolMl: 1000,
  },
  {
    id: 'nacl',
    label: 'NaCl',
    formula: 'Cloreto de sódio',
    mm: 58.44,
    defaultConcMM: 150,
    defaultVolMl: 500,
  },
  {
    id: 'glicose',
    label: 'Glicose',
    formula: 'C₆H₁₂O₆ (anidra)',
    mm: 180.16,
    defaultConcMM: 25,
    defaultVolMl: 500,
  },
];

export function computeMediaAmounts(cfg: MediaConfig, volumeMl: number) {
  const factorL = volumeMl / 1000;
  const basePowderG = cfg.baseConcGL * factorL;
  const nahco3G = cfg.nahco3ConcGL * factorL;
  const hepesG = (cfg.hepesConcMM / 1000) * cfg.hepesMM * factorL;
  const sfbMl = (cfg.sfbPercent / 100) * volumeMl;

  const fungizonaMl =
    cfg.includeFungizona && cfg.fungizonaStockUgMl > 0
      ? (cfg.fungizonaFinalUgMl / cfg.fungizonaStockUgMl) * volumeMl
      : 0;

  const antibioticMl = !cfg.includeAntibiotic
    ? 0
    : cfg.antibioticType === 'gentamicina'
      ? cfg.gentaStockUgMl > 0
        ? (cfg.gentaFinalUgMl / cfg.gentaStockUgMl) * volumeMl
        : 0
      : cfg.penStockUMl > 0
        ? (cfg.penFinalUMl / cfg.penStockUMl) * volumeMl
        : 0;

  const waterInitial80Ml = volumeMl * 0.8;
  const supplementsTotalMl = sfbMl + fungizonaMl + antibioticMl;
  const baseWaterQspExactMl = Math.max(0, volumeMl - supplementsTotalMl);

  return {
    basePowderG,
    nahco3G,
    hepesG,
    sfbMl,
    fungizonaMl,
    antibioticMl,
    waterInitial80Ml,
    supplementsTotalMl,
    baseWaterQspExactMl,
  };
}
