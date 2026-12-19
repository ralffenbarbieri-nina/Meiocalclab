import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Beaker,
  Check,
  RotateCcw,
  SlidersHorizontal,
  Table2,
} from 'lucide-react';
import {
  computeMediaAmounts,
  DEFAULT_MEDIA_PRESETS,
  QUICK_MEDIA_VOLUMES,
  QUICK_PBS_VOLUMES,
} from '../data/presets';
import { AntibioticType, MediaConfig, MeioSubView } from '../types';
import { fmtNum, fmtSmart, fmtVolume, parseLocaleNumber } from '../utils/format';
import { useLocalStorageState } from '../utils/storage';
import { CopyShareBar } from './CopyShareBar';

interface MeioTabProps {
  subView: MeioSubView;
  onSubViewChange: (view: MeioSubView) => void;
}

const PBS_STEPS = [
  { id: 'pbs-calc', label: 'Separar PBS 10× e H₂O Milli-Q conforme o volume calculado' },
  { id: 'pbs-check', label: 'Verificar ausência de cristais no estoque PBS 10×' },
  { id: 'pbs-mix', label: 'Transferir o PBS 10× para proveta/frasco e completar q.s.p. com H₂O Milli-Q' },
  { id: 'pbs-ph', label: 'Homogeneizar e conferir pH (~7,4), se exigido pelo ensaio' },
  { id: 'pbs-ster', label: 'Esterilizar em autoclave (121 °C / 15–20 min) ou filtrar em 0,22 µm no fluxo' },
  { id: 'pbs-label', label: 'Rotular com concentração (1×), data, lote e responsável' },
];

export const MeioTab: React.FC<MeioTabProps> = ({ subView, onSubViewChange }) => {
  const [presetConfigs, setPresetConfigs] = useLocalStorageState<Record<string, MediaConfig>>(
    'meiocalc_media_presets_v1',
    Object.fromEntries(DEFAULT_MEDIA_PRESETS.map((p) => [p.id, p]))
  );
  const [selectedPresetId, setSelectedPresetId] = useLocalStorageState<string>(
    'meiocalc_media_selected_v1',
    'dmem-10'
  );
  const [volumeMl, setVolumeMl] = useLocalStorageState<number>('meiocalc_media_vol_v1', 500);
  const [checkedItems, setCheckedItems] = useLocalStorageState<Record<string, boolean>>(
    'meiocalc_media_checks_v1',
    {}
  );
  const [showEditor, setShowEditor] = useState(false);

  // PBS 1× state
  const [pbsVolumeMl, setPbsVolumeMl] = useLocalStorageState<number>('meiocalc_pbs_vol_v1', 500);
  const [pbsStockX, setPbsStockX] = useLocalStorageState<number>('meiocalc_pbs_stock_v1', 10);
  const [pbsFinalX, setPbsFinalX] = useLocalStorageState<number>('meiocalc_pbs_final_v1', 1);
  const [pbsChecks, setPbsChecks] = useLocalStorageState<Record<string, boolean>>(
    'meiocalc_pbs_checks_v1',
    {}
  );

  const defaultPreset =
    DEFAULT_MEDIA_PRESETS.find((p) => p.id === selectedPresetId) ?? DEFAULT_MEDIA_PRESETS[0];
  const cfg = presetConfigs[selectedPresetId] ?? defaultPreset;

  const isModified = useMemo(() => {
    return JSON.stringify(cfg) !== JSON.stringify(defaultPreset);
  }, [cfg, defaultPreset]);

  const updateCfg = (patch: Partial<MediaConfig>) => {
    setPresetConfigs((prev) => ({
      ...prev,
      [selectedPresetId]: { ...(prev[selectedPresetId] ?? defaultPreset), ...patch },
    }));
  };

  const resetCurrentPreset = () => {
    setPresetConfigs((prev) => ({
      ...prev,
      [selectedPresetId]: { ...defaultPreset },
    }));
  };

  const safeVolume = Math.max(0, Number.isFinite(volumeMl) ? volumeMl : 0);
  const amounts = useMemo(() => computeMediaAmounts(cfg, safeVolume), [cfg, safeVolume]);

  const antibioticLabel =
    cfg.antibioticType === 'gentamicina' ? 'Gentamicina / Garamicina' : 'Pen/Strepto';
  const antibioticDetail =
    cfg.antibioticType === 'gentamicina'
      ? `${fmtSmart(cfg.gentaStockUgMl, 0)} µg/mL → ${fmtSmart(cfg.gentaFinalUgMl, 2)} µg/mL`
      : `${fmtSmart(cfg.penStockUMl, 0)} U/mL → ${fmtSmart(cfg.penFinalUMl, 1)} U/mL + ${fmtSmart(cfg.penFinalUMl, 1)} µg/mL`;

  const checklistRows = useMemo(() => {
    const rows = [
      {
        id: 'base',
        group: 'pesagem',
        label: cfg.baseName,
        spec: `${fmtSmart(cfg.baseConcGL, 2)} g/L`,
        amount: `${fmtNum(amounts.basePowderG, 3)} g`,
      },
      {
        id: 'nahco3',
        group: 'pesagem',
        label: 'NaHCO₃ (Bicarbonato de sódio)',
        spec: `${fmtSmart(cfg.nahco3ConcGL, 2)} g/L`,
        amount: `${fmtNum(amounts.nahco3G, 3)} g`,
      },
      {
        id: 'hepes',
        group: 'pesagem',
        label: 'HEPES',
        spec: `${fmtSmart(cfg.hepesConcMM, 1)} mM · MM ${fmtSmart(cfg.hepesMM, 2)}`,
        amount: `${fmtNum(amounts.hepesG, 3)} g`,
      },
      {
        id: 'agua80',
        group: 'preparo',
        label: 'Dissolver em ~80% de H₂O Milli-Q',
        spec: 'Sem completar o volume final',
        amount: `${fmtNum(amounts.waterInitial80Ml, 1)} mL`,
      },
      {
        id: 'ph',
        group: 'preparo',
        label: 'Acertar pH para 7,4',
        spec: 'Com HCl 1 M ou NaOH 1 M',
        amount: 'pH 7,4',
      },
      {
        id: 'qsp-filtro',
        group: 'preparo',
        label: 'Completar q.s.p. e filtrar em 0,22 µm',
        spec: 'Membrana estéril no fluxo laminar',
        amount: `${fmtSmart(safeVolume, 1)} mL`,
      },
    ];

    if (cfg.sfbPercent > 0) {
      rows.push({
        id: 'sfb',
        group: 'fluxo',
        label: 'SFB (Soro Fetal Bovino estéril)',
        spec: `${fmtSmart(cfg.sfbPercent, 1)}% v/v`,
        amount: `${fmtNum(amounts.sfbMl, 2)} mL`,
      });
    }

    if (cfg.includeFungizona) {
      rows.push({
        id: 'fungizona',
        group: 'fluxo',
        label: 'Fungizona (Anfotericina B)',
        spec: `${fmtSmart(cfg.fungizonaStockUgMl, 0)} → ${fmtSmart(cfg.fungizonaFinalUgMl, 2)} µg/mL`,
        amount: fmtVolume(amounts.fungizonaMl),
      });
    }

    if (cfg.includeAntibiotic) {
      rows.push({
        id: 'antibiotico',
        group: 'fluxo',
        label: antibioticLabel,
        spec: antibioticDetail,
        amount: fmtVolume(amounts.antibioticMl),
      });
    }

    return rows;
  }, [cfg, amounts, safeVolume, antibioticLabel, antibioticDetail]);

  const completedCount = checklistRows.filter((r) => checkedItems[`${selectedPresetId}:${r.id}`]).length;

  const toggleCheck = (itemId: string) => {
    const key = `${selectedPresetId}:${itemId}`;
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const clearChecks = () => {
    setCheckedItems((prev) => {
      const next = { ...prev };
      for (const row of checklistRows) {
        delete next[`${selectedPresetId}:${row.id}`];
      }
      return next;
    });
  };

  const buildMediaShareText = () => {
    const lines = [
      `MeioCalc — Labican IFRS (Campus Porto Alegre)`,
      `Preparo de Meio: ${cfg.label} (${fmtSmart(safeVolume, 1)} mL)`,
      `──────────────────────────`,
      `• ${cfg.baseName}: ${fmtNum(amounts.basePowderG, 3)} g (${fmtSmart(cfg.baseConcGL, 2)} g/L)`,
      `• NaHCO₃: ${fmtNum(amounts.nahco3G, 3)} g (${fmtSmart(cfg.nahco3ConcGL, 2)} g/L)`,
      `• HEPES: ${fmtNum(amounts.hepesG, 3)} g (${fmtSmart(cfg.hepesConcMM, 1)} mM, MM ${fmtSmart(cfg.hepesMM, 2)})`,
      `• H₂O Milli-Q inicial (~80%): ${fmtNum(amounts.waterInitial80Ml, 1)} mL`,
      `• Acertar pH para 7,4 → q.s.p. ${fmtSmart(safeVolume, 1)} mL → filtrar 0,22 µm`,
      ``,
      `No fluxo laminar (suplementos estéreis):`,
    ];
    if (cfg.sfbPercent > 0) {
      lines.push(`• SFB (${fmtSmart(cfg.sfbPercent, 1)}%): ${fmtNum(amounts.sfbMl, 2)} mL`);
    }
    if (cfg.includeFungizona) {
      lines.push(
        `• Fungizona (${fmtSmart(cfg.fungizonaStockUgMl, 0)} → ${fmtSmart(cfg.fungizonaFinalUgMl, 2)} µg/mL): ${fmtVolume(amounts.fungizonaMl)}`
      );
    }
    if (cfg.includeAntibiotic) {
      lines.push(`• ${antibioticLabel} (${antibioticDetail}): ${fmtVolume(amounts.antibioticMl)}`);
    }
    return lines.join('\n');
  };

  // PBS calculations
  const safePbsVol = Math.max(0, Number.isFinite(pbsVolumeMl) ? pbsVolumeMl : 0);
  const pbsInvalid = pbsStockX <= 0 || pbsFinalX <= 0 || pbsFinalX > pbsStockX;
  const pbsV1Ml = !pbsInvalid ? (pbsFinalX * safePbsVol) / pbsStockX : 0;
  const pbsWaterMl = !pbsInvalid ? Math.max(0, safePbsVol - pbsV1Ml) : 0;
  const pbsDoneCount = PBS_STEPS.filter((s) => pbsChecks[s.id]).length;

  const buildPbsShareText = () =>
    [
      `MeioCalc — Labican IFRS (Campus Porto Alegre)`,
      `Diluição PBS ${fmtSmart(pbsStockX, 1)}× → ${fmtSmart(pbsFinalX, 2)}×`,
      `Volume final: ${fmtSmart(safePbsVol, 1)} mL`,
      `──────────────────────────`,
      `• PBS ${fmtSmart(pbsStockX, 1)}× (estoque): ${fmtNum(pbsV1Ml, 2)} mL`,
      `• H₂O Milli-Q: ${fmtNum(pbsWaterMl, 2)} mL`,
      `• Esterilizar em autoclave (121 °C / 15–20 min) ou filtrar em 0,22 µm.`,
    ].join('\n');

  // --- SUBSCREEN: TABELA DE REFERÊNCIA ---
  if (subView === 'tabela') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => onSubViewChange('calc')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D7A82] hover:underline cursor-pointer mb-1"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar para Calculadora
            </button>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#132A33]">
              Tabela de Referência
            </h2>
            <p className="text-sm text-[#4C636E] mt-1">
              {cfg.label} · Clique em qualquer linha para carregar o volume na calculadora.
            </p>
          </div>
          <CopyShareBar
            title={`Tabela ${cfg.label}`}
            getText={() => {
              const header = `MeioCalc — ${cfg.label}\nVol (mL) | Pó (g) | NaHCO₃ (g) | HEPES (g) | SFB (mL) | Fungizona | ${antibioticLabel}`;
              const lines = QUICK_MEDIA_VOLUMES.map((v) => {
                const a = computeMediaAmounts(cfg, v);
                return `${v} mL | ${fmtNum(a.basePowderG, 2)} g | ${fmtNum(a.nahco3G, 2)} g | ${fmtNum(a.hepesG, 2)} g | ${fmtNum(a.sfbMl, 1)} mL | ${cfg.includeFungizona ? fmtVolume(a.fungizonaMl) : '—'} | ${cfg.includeAntibiotic ? fmtVolume(a.antibioticMl) : '—'}`;
              });
              return [header, ...lines].join('\n');
            }}
          />
        </div>

        {/* Preset selector inside table view */}
        <div className="flex flex-wrap gap-2">
          {DEFAULT_MEDIA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setSelectedPresetId(preset.id)}
              className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                selectedPresetId === preset.id
                  ? 'bg-[#0D7A82] text-white border-[#0D7A82]'
                  : 'bg-white text-[#132A33] border-[#BECED6] hover:border-[#0D7A82]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[#BECED6] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#BECED6] bg-[#F2F6F8] text-xs font-semibold text-[#4C636E]">
                  <th className="py-3 px-4 whitespace-nowrap">Volume</th>
                  <th className="py-3 px-4 whitespace-nowrap">{cfg.baseName}</th>
                  <th className="py-3 px-4 whitespace-nowrap">NaHCO₃</th>
                  <th className="py-3 px-4 whitespace-nowrap">HEPES</th>
                  <th className="py-3 px-4 whitespace-nowrap">H₂O ~80%</th>
                  <th className="py-3 px-4 whitespace-nowrap">SFB</th>
                  <th className="py-3 px-4 whitespace-nowrap">Fungizona</th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    {cfg.antibioticType === 'gentamicina' ? 'Gentamicina' : 'Pen/Strepto'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3ECEF] font-mono-num text-sm">
                {QUICK_MEDIA_VOLUMES.map((vol) => {
                  const row = computeMediaAmounts(cfg, vol);
                  const active = vol === safeVolume;
                  return (
                    <tr
                      key={vol}
                      onClick={() => {
                        setVolumeMl(vol);
                        onSubViewChange('calc');
                      }}
                      className={`cursor-pointer transition-colors ${
                        active ? 'bg-[#E6F3F4] hover:bg-[#D8ECEE]' : 'hover:bg-[#F2F6F8]'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-semibold text-[#0D7A82] whitespace-nowrap">
                        {vol} mL
                      </td>
                      <td className="py-3.5 px-4 text-[#132A33] whitespace-nowrap">
                        {fmtNum(row.basePowderG, 2)} g
                      </td>
                      <td className="py-3.5 px-4 text-[#132A33] whitespace-nowrap">
                        {fmtNum(row.nahco3G, 2)} g
                      </td>
                      <td className="py-3.5 px-4 text-[#132A33] whitespace-nowrap">
                        {fmtNum(row.hepesG, 3)} g
                      </td>
                      <td className="py-3.5 px-4 text-[#256FA1] whitespace-nowrap">
                        {fmtNum(row.waterInitial80Ml, 0)} mL
                      </td>
                      <td className="py-3.5 px-4 text-[#132A33] whitespace-nowrap">
                        {cfg.sfbPercent > 0 ? `${fmtNum(row.sfbMl, 1)} mL` : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-[#132A33] whitespace-nowrap">
                        {cfg.includeFungizona ? fmtVolume(row.fungizonaMl) : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-[#132A33] whitespace-nowrap">
                        {cfg.includeAntibiotic ? fmtVolume(row.antibioticMl) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-[#E3ECEF] bg-[#F8FAFB] text-xs text-[#4C636E]">
            Concentrações atuais: {cfg.baseName} {fmtSmart(cfg.baseConcGL, 2)} g/L · NaHCO₃{' '}
            {fmtSmart(cfg.nahco3ConcGL, 2)} g/L · HEPES {fmtSmart(cfg.hepesConcMM, 1)} mM (MM{' '}
            {fmtSmart(cfg.hepesMM, 2)}) · SFB {fmtSmart(cfg.sfbPercent, 1)}%.
          </div>
        </div>
      </div>
    );
  }

  // --- SUBSCREEN: PBS 1× ---
  if (subView === 'pbs') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => onSubViewChange('calc')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D7A82] hover:underline cursor-pointer mb-1"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar para Meio
            </button>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#132A33]">
              Preparo de PBS 1×
            </h2>
            <p className="text-sm text-[#4C636E] mt-1">
              Diluição do estoque concentrado via C₁ · V₁ = C₂ · V₂ em H₂O Milli-Q.
            </p>
          </div>
          <CopyShareBar title="PBS 1×" getText={buildPbsShareText} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6 space-y-5">
            <div>
              <span className="text-xs font-semibold text-[#4C636E] block mb-2.5">
                Volumes rápidos (mL)
              </span>
              <div className="grid grid-cols-4 sm:grid-cols-4 gap-2">
                {QUICK_PBS_VOLUMES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setPbsVolumeMl(v)}
                    className={`min-h-[42px] rounded-lg font-mono-num text-sm font-medium transition-colors cursor-pointer border ${
                      safePbsVol === v
                        ? 'bg-[#256FA1] text-white border-[#256FA1]'
                        : 'bg-white text-[#132A33] border-[#BECED6] hover:border-[#256FA1]'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E3ECEF]">
              <label className="block">
                <span className="text-xs font-medium text-[#4C636E] block mb-1">Volume final (mL)</span>
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={pbsVolumeMl}
                  onChange={(e) => setPbsVolumeMl(parseLocaleNumber(e.target.value))}
                  className="w-full min-h-[44px] rounded-lg border border-[#BECED6] bg-white px-3 font-mono-num text-sm text-[#132A33] focus:border-[#256FA1] focus:outline-none focus:ring-2 focus:ring-[#256FA1]/20"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[#4C636E] block mb-1">Estoque C₁ (×)</span>
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={pbsStockX}
                  onChange={(e) => setPbsStockX(parseLocaleNumber(e.target.value))}
                  className="w-full min-h-[44px] rounded-lg border border-[#BECED6] bg-white px-3 font-mono-num text-sm text-[#132A33] focus:border-[#256FA1] focus:outline-none focus:ring-2 focus:ring-[#256FA1]/20"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[#4C636E] block mb-1">Uso C₂ (×)</span>
                <input
                  type="number"
                  min={0.1}
                  step="any"
                  value={pbsFinalX}
                  onChange={(e) => setPbsFinalX(parseLocaleNumber(e.target.value))}
                  className="w-full min-h-[44px] rounded-lg border border-[#BECED6] bg-white px-3 font-mono-num text-sm text-[#132A33] focus:border-[#256FA1] focus:outline-none focus:ring-2 focus:ring-[#256FA1]/20"
                />
              </label>
            </div>

            {pbsInvalid && (
              <div className="flex items-start gap-2.5 rounded-lg border border-[#F0B8C2] bg-[#FDF0F2] p-3 text-sm text-[#132A33]">
                <AlertCircle className="w-4 h-4 text-[#D44E66] shrink-0 mt-0.5" />
                <span>A concentração final (C₂) deve ser maior que zero e menor ou igual ao estoque (C₁).</span>
              </div>
            )}

            <div className="pt-2 border-t border-[#E3ECEF] grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-[#4C636E] block">
                  PBS {fmtSmart(pbsStockX, 1)}× (estoque)
                </span>
                <p className="font-mono-num text-2xl sm:text-3xl font-bold text-[#0D7A82] mt-1">
                  {fmtNum(pbsV1Ml, 2)}
                  <span className="text-xs font-medium text-[#4C636E] ml-1">mL</span>
                </p>
              </div>
              <div>
                <span className="text-xs text-[#4C636E] block">H₂O Milli-Q (q.s.p.)</span>
                <p className="font-mono-num text-2xl sm:text-3xl font-bold text-[#256FA1] mt-1">
                  {fmtNum(pbsWaterMl, 2)}
                  <span className="text-xs font-medium text-[#4C636E] ml-1">mL</span>
                </p>
              </div>
            </div>
            <p className="font-mono-num text-xs text-[#4C636E]">
              V₁ = (C₂ × V₂) ÷ C₁ = ({fmtSmart(pbsFinalX, 2)} × {fmtSmart(safePbsVol, 1)}) ÷{' '}
              {fmtSmart(pbsStockX, 1)} = {fmtNum(pbsV1Ml, 2)} mL
            </p>
          </div>

          {/* Checklist & Guide */}
          <div className="lg:col-span-7 rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E3ECEF]">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#132A33]">
                  Checklist e Esterilização
                </h3>
                <p className="text-xs text-[#4C636E] font-mono-num mt-0.5">
                  {pbsDoneCount} de {PBS_STEPS.length} etapas concluídas
                </p>
              </div>
              {pbsDoneCount > 0 && (
                <button
                  type="button"
                  onClick={() => setPbsChecks({})}
                  className="text-xs font-medium text-[#4C636E] hover:text-[#D44E66] cursor-pointer"
                >
                  Limpar
                </button>
              )}
            </div>

            <ul className="divide-y divide-[#E3ECEF]">
              {PBS_STEPS.map((step, idx) => {
                const checked = Boolean(pbsChecks[step.id]);
                return (
                  <li key={step.id}>
                    <button
                      type="button"
                      onClick={() => setPbsChecks((prev) => ({ ...prev, [step.id]: !prev[step.id] }))}
                      className="w-full min-h-[48px] py-3 flex items-start gap-3 text-left cursor-pointer hover:bg-[#F8FAFB] transition-colors rounded-md px-1"
                    >
                      <span
                        className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#0D7A82] border-[#0D7A82] text-white'
                            : 'border-[#BECED6] bg-white'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span
                        className={`text-sm leading-relaxed ${
                          checked ? 'text-[#4C636E] line-through' : 'text-[#132A33]'
                        }`}
                      >
                        <strong className="font-mono-num text-xs text-[#0D7A82] mr-1.5">
                          {idx + 1}.
                        </strong>
                        {step.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 pt-4 border-t border-[#E3ECEF] text-sm text-[#4C636E] leading-relaxed space-y-1.5">
              <p>
                <strong className="text-[#132A33]">Autoclave:</strong> deixar a tampa levemente frouxa,
                identificar com fita indicadora e esterilizar a 121 °C por 15–20 min.
              </p>
              <p>
                <strong className="text-[#132A33]">Alternativa (filtração):</strong> filtrar em membrana
                0,22 µm dentro do fluxo laminar para frasco estéril.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- MAIN VIEW: CALCULADORA DE MEIO ---
  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#132A33]">
            Preparo de Meio
          </h2>
          <p className="text-sm text-[#4C636E] mt-1">
            {cfg.label} · {fmtSmart(safeVolume, 1)} mL · pH alvo 7,4 · Filtro 0,22 µm
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSubViewChange('tabela')}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-[#BECED6] bg-white text-xs font-medium text-[#132A33] hover:border-[#0D7A82] hover:text-[#0D7A82] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Table2 className="w-4 h-4" />
            Ver tabela
          </button>
          <button
            type="button"
            onClick={() => onSubViewChange('pbs')}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-[#BECED6] bg-white text-xs font-medium text-[#256FA1] hover:border-[#256FA1] hover:bg-[#EAF2F8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Beaker className="w-4 h-4" />
            PBS 1×
          </button>
          <CopyShareBar title={`Meio ${cfg.label}`} getText={buildMediaShareText} compact />
        </div>
      </div>

      {/* Presets */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {DEFAULT_MEDIA_PRESETS.map((preset) => {
          const active = preset.id === selectedPresetId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setSelectedPresetId(preset.id)}
              className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0D7A82] border-[#0D7A82] text-white'
                  : 'bg-white border-[#BECED6] text-[#132A33] hover:border-[#0D7A82]'
              }`}
            >
              <span className="block font-display text-sm font-semibold leading-tight">
                {preset.label}
              </span>
              <span
                className={`block font-mono-num text-xs mt-0.5 ${
                  active ? 'text-white/85' : 'text-[#4C636E]'
                }`}
              >
                {fmtSmart((presetConfigs[preset.id] ?? preset).baseConcGL, 1)} g/L · NaHCO₃{' '}
                {fmtSmart((presetConfigs[preset.id] ?? preset).nahco3ConcGL, 1)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Volume, Antibiotic & Editable Concentrations */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6 space-y-5">
            {/* Volume shortcuts */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <label htmlFor="media-vol-input" className="text-xs font-semibold text-[#4C636E]">
                  Volume final desejado (mL)
                </label>
                <span className="font-mono-num text-xs text-[#0D7A82] font-semibold">
                  {fmtSmart(safeVolume / 1000, 3)} L
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
                {QUICK_MEDIA_VOLUMES.map((vol) => (
                  <button
                    key={vol}
                    type="button"
                    onClick={() => setVolumeMl(vol)}
                    className={`min-h-[42px] rounded-lg font-mono-num text-sm font-medium border transition-colors cursor-pointer ${
                      safeVolume === vol
                        ? 'bg-[#0D7A82] text-white border-[#0D7A82]'
                        : 'bg-white text-[#132A33] border-[#BECED6] hover:border-[#0D7A82]'
                    }`}
                  >
                    {vol}
                  </button>
                ))}
              </div>
              <input
                id="media-vol-input"
                type="number"
                min={1}
                step="any"
                value={volumeMl}
                onChange={(e) => setVolumeMl(parseLocaleNumber(e.target.value))}
                className="w-full min-h-[44px] rounded-lg border border-[#BECED6] bg-white px-3.5 font-mono-num text-base font-medium text-[#132A33] focus:border-[#0D7A82] focus:outline-none focus:ring-2 focus:ring-[#0D7A82]/20"
                placeholder="Ex.: 500"
              />
            </div>

            {/* Sterile supplements selector */}
            <div className="pt-4 border-t border-[#E3ECEF] space-y-4">
              <h3 className="font-display text-sm font-semibold text-[#132A33]">
                Suplementos estéreis (fluxo laminar)
              </h3>

              <label className="flex items-start justify-between gap-3 cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-[#132A33] block">
                    Fungizona (Anfotericina B)
                  </span>
                  <span className="font-mono-num text-xs text-[#4C636E]">
                    {fmtSmart(cfg.fungizonaStockUgMl, 0)} µg/mL → {fmtSmart(cfg.fungizonaFinalUgMl, 2)} µg/mL
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={cfg.includeFungizona}
                  onChange={(e) => updateCfg({ includeFungizona: e.target.checked })}
                  className="mt-1 w-5 h-5 accent-[#0D7A82] cursor-pointer"
                />
              </label>

              <div className="space-y-2.5">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-sm font-medium text-[#132A33]">Antibiótico</span>
                  <input
                    type="checkbox"
                    checked={cfg.includeAntibiotic}
                    onChange={(e) => updateCfg({ includeAntibiotic: e.target.checked })}
                    className="w-5 h-5 accent-[#0D7A82] cursor-pointer"
                  />
                </label>

                {cfg.includeAntibiotic && (
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#F2F6F8]">
                    {(
                      [
                        { id: 'gentamicina', label: 'Gentamicina' },
                        { id: 'penstrepto', label: 'Pen/Strepto' },
                      ] as { id: AntibioticType; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateCfg({ antibioticType: opt.id })}
                        className={`min-h-[38px] rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap px-2 ${
                          cfg.antibioticType === opt.id
                            ? 'bg-white text-[#0D7A82] font-semibold'
                            : 'text-[#4C636E] hover:text-[#132A33]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
                {cfg.includeAntibiotic && (
                  <p className="font-mono-num text-xs text-[#4C636E]">{antibioticDetail}</p>
                )}
              </div>
            </div>

            {/* Editable concentrations toggle */}
            <div className="pt-4 border-t border-[#E3ECEF]">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditor((s) => !s)}
                  className="inline-flex items-center gap-2 min-h-[40px] text-sm font-medium text-[#0D7A82] hover:underline cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>{showEditor ? 'Ocultar concentrações' : 'Editar concentrações'}</span>
                </button>
                {isModified && (
                  <button
                    type="button"
                    onClick={resetCurrentPreset}
                    className="inline-flex items-center gap-1 min-h-[36px] text-xs font-medium text-[#D44E66] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restaurar padrão
                  </button>
                )}
              </div>

              {showEditor && (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="text-xs text-[#4C636E] block mb-1">Pó base (g/L)</span>
                      <input
                        type="number"
                        step="any"
                        min={0}
                        value={cfg.baseConcGL}
                        onChange={(e) => updateCfg({ baseConcGL: parseLocaleNumber(e.target.value) })}
                        className="w-full min-h-[40px] rounded-lg border border-[#BECED6] px-2.5 font-mono-num text-sm focus:border-[#0D7A82] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[#4C636E] block mb-1">NaHCO₃ (g/L)</span>
                      <input
                        type="number"
                        step="any"
                        min={0}
                        value={cfg.nahco3ConcGL}
                        onChange={(e) => updateCfg({ nahco3ConcGL: parseLocaleNumber(e.target.value) })}
                        className="w-full min-h-[40px] rounded-lg border border-[#BECED6] px-2.5 font-mono-num text-sm focus:border-[#0D7A82] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[#4C636E] block mb-1">HEPES (mM)</span>
                      <input
                        type="number"
                        step="any"
                        min={0}
                        value={cfg.hepesConcMM}
                        onChange={(e) => updateCfg({ hepesConcMM: parseLocaleNumber(e.target.value) })}
                        className="w-full min-h-[40px] rounded-lg border border-[#BECED6] px-2.5 font-mono-num text-sm focus:border-[#0D7A82] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[#4C636E] block mb-1">MM HEPES (g/mol)</span>
                      <input
                        type="number"
                        step="any"
                        min={0}
                        value={cfg.hepesMM}
                        onChange={(e) => updateCfg({ hepesMM: parseLocaleNumber(e.target.value) })}
                        className="w-full min-h-[40px] rounded-lg border border-[#BECED6] px-2.5 font-mono-num text-sm focus:border-[#0D7A82] focus:outline-none"
                      />
                    </label>
                    <label className="block col-span-2">
                      <span className="text-xs text-[#4C636E] block mb-1">SFB (% v/v)</span>
                      <input
                        type="number"
                        step="any"
                        min={0}
                        max={100}
                        value={cfg.sfbPercent}
                        onChange={(e) => updateCfg({ sfbPercent: parseLocaleNumber(e.target.value) })}
                        className="w-full min-h-[40px] rounded-lg border border-[#BECED6] px-2.5 font-mono-num text-sm focus:border-[#0D7A82] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[#4C636E] block mb-1">Fungizona estoque (µg/mL)</span>
                      <input
                        type="number"
                        step="any"
                        min={0}
                        value={cfg.fungizonaStockUgMl}
                        onChange={(e) => updateCfg({ fungizonaStockUgMl: parseLocaleNumber(e.target.value) })}
                        className="w-full min-h-[40px] rounded-lg border border-[#BECED6] px-2.5 font-mono-num text-sm focus:border-[#0D7A82] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[#4C636E] block mb-1">Fungizona final (µg/mL)</span>
                      <input
                        type="number"
                        step="any"
                        min={0}
                        value={cfg.fungizonaFinalUgMl}
                        onChange={(e) => updateCfg({ fungizonaFinalUgMl: parseLocaleNumber(e.target.value) })}
                        className="w-full min-h-[40px] rounded-lg border border-[#BECED6] px-2.5 font-mono-num text-sm focus:border-[#0D7A82] focus:outline-none"
                      />
                    </label>
                    {cfg.antibioticType === 'gentamicina' ? (
                      <>
                        <label className="block">
                          <span className="text-xs text-[#4C636E] block mb-1">Genta estoque (µg/mL)</span>
                          <input
                            type="number"
                            step="any"
                            min={0}
                            value={cfg.gentaStockUgMl}
                            onChange={(e) => updateCfg({ gentaStockUgMl: parseLocaleNumber(e.target.value) })}
                            className="w-full min-h-[40px] rounded-lg border border-[#BECED6] px-2.5 font-mono-num text-sm focus:border-[#0D7A82] focus:outline-none"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs text-[#4C636E] block mb-1">Genta final (µg/mL)</span>
                          <input
                            type="number"
                            step="any"
                            min={0}
                            value={cfg.gentaFinalUgMl}
                            onChange={(e) => updateCfg({ gentaFinalUgMl: parseLocaleNumber(e.target.value) })}
                            className="w-full min-h-[40px] rounded-lg border border-[#BECED6] px-2.5 font-mono-num text-sm focus:border-[#0D7A82] focus:outline-none"
                          />
                        </label>
                      </>
                    ) : (
                      <>
                        <label className="block">
                          <span className="text-xs text-[#4C636E] block mb-1">Pen/Strepto estoque (U/mL)</span>
                          <input
                            type="number"
                            step="any"
                            min={0}
                            value={cfg.penStockUMl}
                            onChange={(e) => updateCfg({ penStockUMl: parseLocaleNumber(e.target.value) })}
                            className="w-full min-h-[40px] rounded-lg border border-[#BECED6] px-2.5 font-mono-num text-sm focus:border-[#0D7A82] focus:outline-none"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs text-[#4C636E] block mb-1">Pen/Strepto final (U/mL)</span>
                          <input
                            type="number"
                            step="any"
                            min={0}
                            value={cfg.penFinalUMl}
                            onChange={(e) => updateCfg({ penFinalUMl: parseLocaleNumber(e.target.value) })}
                            className="w-full min-h-[40px] rounded-lg border border-[#BECED6] px-2.5 font-mono-num text-sm focus:border-[#0D7A82] focus:outline-none"
                          />
                        </label>
                      </>
                    )}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={resetCurrentPreset}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-[#BECED6] text-xs font-medium text-[#4C636E] hover:text-[#132A33] hover:bg-[#F2F6F8] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Restaurar padrão do preset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Results Checklist + Step-by-step guide */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E3ECEF]">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#132A33]">
                  Checklist de Pesagem e Suplementos
                </h3>
                <p className="text-xs text-[#4C636E] font-mono-num mt-0.5">
                  {completedCount} de {checklistRows.length} itens marcados
                </p>
              </div>
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={clearChecks}
                  className="text-xs font-medium text-[#4C636E] hover:text-[#D44E66] cursor-pointer min-h-[36px] px-2"
                >
                  Limpar marcações
                </button>
              )}
            </div>

            <div className="divide-y divide-[#E3ECEF]">
              {(['pesagem', 'preparo', 'fluxo'] as const).map((group) => {
                const items = checklistRows.filter((r) => r.group === group);
                if (items.length === 0) return null;
                const heading =
                  group === 'pesagem'
                    ? 'Pesagem na balança'
                    : group === 'preparo'
                      ? 'Dissolução, pH e filtração'
                      : 'Adição estéril no fluxo laminar (C₁·V₁ = C₂·V₂)';
                return (
                  <div key={group} className="py-3 first:pt-3 last:pb-1">
                    <p className="text-xs font-semibold text-[#0D7A82] mb-1.5 px-1">
                      {heading}
                    </p>
                    <ul className="space-y-0.5">
                      {items.map((item) => {
                        const checked = Boolean(checkedItems[`${selectedPresetId}:${item.id}`]);
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => toggleCheck(item.id)}
                              className="w-full min-h-[50px] px-2 py-2 rounded-lg flex items-center justify-between gap-3 text-left transition-colors hover:bg-[#F2F6F8] cursor-pointer"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <span
                                  className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                    checked
                                      ? 'bg-[#0D7A82] border-[#0D7A82] text-white'
                                      : 'border-[#BECED6] bg-white'
                                  }`}
                                >
                                  {checked && <Check className="w-3.5 h-3.5" />}
                                </span>
                                <div className="min-w-0">
                                  <span
                                    className={`block text-sm font-medium leading-snug ${
                                      checked ? 'text-[#4C636E] line-through' : 'text-[#132A33]'
                                    }`}
                                  >
                                    {item.label}
                                  </span>
                                  <span className="block text-xs text-[#4C636E] font-mono-num">
                                    {item.spec}
                                  </span>
                                </div>
                              </div>
                              <span
                                className={`font-mono-num text-base font-bold shrink-0 whitespace-nowrap ${
                                  checked
                                    ? 'text-[#4C636E] line-through'
                                    : group === 'preparo'
                                      ? 'text-[#256FA1]'
                                      : 'text-[#132A33]'
                                }`}
                              >
                                {item.amount}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>

            {amounts.supplementsTotalMl > 0 && (
              <p className="mt-3 pt-3 border-t border-[#E3ECEF] text-xs text-[#4C636E] leading-relaxed">
                Total de suplementos líquidos estéreis:{' '}
                <strong className="font-mono-num text-[#132A33]">
                  {fmtNum(amounts.supplementsTotalMl, 2)} mL
                </strong>
                . Para volume final exato de {fmtSmart(safeVolume, 1)} mL já suplementado, completar
                o meio basal em{' '}
                <strong className="font-mono-num text-[#256FA1]">
                  {fmtNum(amounts.baseWaterQspExactMl, 1)} mL
                </strong>{' '}
                antes de filtrar (ou adicionar os suplementos sobre {fmtSmart(safeVolume, 1)} mL
                de meio basal conforme rotina da bancada).
              </p>
            )}
          </div>

          {/* Prep guide */}
          <div className="rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6">
            <h3 className="font-display text-lg font-semibold text-[#132A33] mb-3">
              Guia rápido de preparo
            </h3>
            <ol className="space-y-3 text-sm text-[#132A33] leading-relaxed">
              <li className="flex gap-3">
                <span className="font-mono-num font-bold text-[#0D7A82] shrink-0">01</span>
                <span>
                  Dissolver <strong>{cfg.baseName}</strong>, <strong>NaHCO₃</strong> e{' '}
                  <strong>HEPES</strong> em ~80% de H₂O Milli-Q (
                  <span className="font-mono-num font-semibold text-[#256FA1]">
                    {fmtNum(amounts.waterInitial80Ml, 0)} mL
                  </span>
                  ), <strong>sem completar o volume</strong>.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono-num font-bold text-[#0D7A82] shrink-0">02</span>
                <span>
                  Acertar o <strong>pH para 7,4</strong> com HCl 1 M ou NaOH 1 M sob agitação.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono-num font-bold text-[#0D7A82] shrink-0">03</span>
                <span>
                  Completar o volume (q.s.p.) com H₂O Milli-Q e esterilizar por{' '}
                  <strong>filtração em membrana 0,22 µm</strong> para frasco estéril.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono-num font-bold text-[#0D7A82] shrink-0">04</span>
                <span>
                  Adicionar os <strong>suplementos estéreis</strong> (SFB, Fungizona e{' '}
                  {antibioticLabel}) exclusivamente <strong>no fluxo laminar</strong>.
                </span>
              </li>
            </ol>
            {cfg.notes && (
              <p className="mt-4 pt-3 border-t border-[#E3ECEF] text-xs text-[#4C636E]">
                Aplicação sugerida: {cfg.notes}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
