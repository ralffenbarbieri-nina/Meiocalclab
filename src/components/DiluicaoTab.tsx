import React from 'react';
import { AlertCircle, ArrowRight, Beaker } from 'lucide-react';
import { DILUTION_PRESETS, MOLAR_PRESETS } from '../data/presets';
import { fmtNum, fmtSmart, fmtVolume, parseLocaleNumber } from '../utils/format';
import { useLocalStorageState } from '../utils/storage';
import { CopyShareBar } from './CopyShareBar';

type DiluicaoMode = 'c1v1' | 'molar';

const UNIT_OPTIONS = ['×', 'µg/mL', 'mg/mL', 'mM', 'M', '%', 'U/mL'];

interface DiluicaoTabProps {
  onOpenPbs: () => void;
}

export const DiluicaoTab: React.FC<DiluicaoTabProps> = ({ onOpenPbs }) => {
  const [mode, setMode] = useLocalStorageState<DiluicaoMode>('meiocalc_dil_mode_v1', 'c1v1');

  // C1*V1 = C2*V2 state
  const [c1, setC1] = useLocalStorageState<number>('meiocalc_dil_c1_v1', 250);
  const [c2, setC2] = useLocalStorageState<number>('meiocalc_dil_c2_v1', 2.5);
  const [v2Ml, setV2Ml] = useLocalStorageState<number>('meiocalc_dil_v2_v1', 100);
  const [unit, setUnit] = useLocalStorageState<string>('meiocalc_dil_unit_v1', 'µg/mL');
  const [activeDilLabel, setActiveDilLabel] = useLocalStorageState<string>(
    'meiocalc_dil_label_v1',
    'Fungizona 250 → 2,5 µg/mL'
  );

  // Molar mass state
  const [molarName, setMolarName] = useLocalStorageState<string>('meiocalc_molar_name_v1', 'HEPES');
  const [concMM, setConcMM] = useLocalStorageState<number>('meiocalc_molar_conc_v1', 10);
  const [mm, setMm] = useLocalStorageState<number>('meiocalc_molar_mm_v1', 238);
  const [volMl, setVolMl] = useLocalStorageState<number>('meiocalc_molar_vol_v1', 1000);

  // Calculations C1V1
  const c1v1Invalid = c1 <= 0 || c2 <= 0 || v2Ml <= 0 || c2 > c1;
  const v1Ml = !c1v1Invalid ? (c2 * v2Ml) / c1 : 0;
  const diluentMl = !c1v1Invalid ? Math.max(0, v2Ml - v1Ml) : 0;
  const dilutionFactor = !c1v1Invalid ? c1 / c2 : 0;

  // Calculations Molar Mass: m(g) = (C_mM / 1000) × MM × (V_mL / 1000)
  const molarInvalid = concMM < 0 || mm <= 0 || volMl <= 0;
  const massG = !molarInvalid ? (concMM / 1000) * mm * (volMl / 1000) : 0;
  const massMg = massG * 1000;

  const applyDilPreset = (presetId: string) => {
    const p = DILUTION_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setC1(p.c1);
    setC2(p.c2);
    setV2Ml(p.defaultV2Ml);
    setUnit(p.unit);
    setActiveDilLabel(p.label);
  };

  const applyMolarPreset = (presetId: string) => {
    const p = MOLAR_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setMolarName(p.label);
    setMm(p.mm);
    setConcMM(p.defaultConcMM);
    setVolMl(p.defaultVolMl);
  };

  const getShareText = () => {
    if (mode === 'c1v1') {
      return [
        `MeioCalc — Labican IFRS (Campus Porto Alegre)`,
        `Diluição C₁ · V₁ = C₂ · V₂ (${activeDilLabel || 'Personalizada'})`,
        `──────────────────────────`,
        `Estoque (C₁): ${fmtSmart(c1, 3)} ${unit}`,
        `Final (C₂): ${fmtSmart(c2, 3)} ${unit}`,
        `Volume final (V₂): ${fmtSmart(v2Ml, 2)} mL`,
        `• Volume de estoque (V₁): ${fmtVolume(v1Ml)} (${fmtNum(v1Ml, 4)} mL)`,
        `• Diluente (q.s.p.): ${fmtVolume(diluentMl)}`,
        `• Fator de diluição: 1:${fmtSmart(dilutionFactor, 1)}`,
      ].join('\n');
    }
    return [
      `MeioCalc — Labican IFRS (Campus Porto Alegre)`,
      `Massa Molar — ${molarName}`,
      `──────────────────────────`,
      `Concentração: ${fmtSmart(concMM, 3)} mM`,
      `Massa molar (MM): ${fmtSmart(mm, 2)} g/mol`,
      `Volume final: ${fmtSmart(volMl, 1)} mL`,
      `• Massa a pesar: ${fmtNum(massG, 4)} g (${fmtNum(massMg, 2)} mg)`,
      `Fórmula: (${fmtSmart(concMM, 3)} / 1000) × ${fmtSmart(mm, 2)} × (${fmtSmart(volMl, 1)} / 1000)`,
    ].join('\n');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#132A33]">
            Diluição e Massa Molar
          </h2>
          <p className="text-sm text-[#4C636E] mt-1">
            Cálculos rápidos de bancada para estoques líquidos e reagentes sólidos.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenPbs}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-[#BECED6] bg-white text-xs font-medium text-[#256FA1] hover:border-[#256FA1] hover:bg-[#EAF2F8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Beaker className="w-4 h-4" />
            <span>PBS 10× → 1×</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <CopyShareBar title={mode === 'c1v1' ? 'Diluição C₁V₁=C₂V₂' : 'Massa Molar'} getText={getShareText} compact />
        </div>
      </div>

      {/* Mode toggle */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white border border-[#BECED6] max-w-md">
        <button
          type="button"
          onClick={() => setMode('c1v1')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer font-mono-num ${
            mode === 'c1v1' ? 'bg-[#0D7A82] text-white' : 'text-[#4C636E] hover:bg-[#F2F6F8] hover:text-[#132A33]'
          }`}
        >
          C₁ · V₁ = C₂ · V₂
        </button>
        <button
          type="button"
          onClick={() => setMode('molar')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            mode === 'molar' ? 'bg-[#0D7A82] text-white' : 'text-[#4C636E] hover:bg-[#F2F6F8] hover:text-[#132A33]'
          }`}
        >
          Massa Molar
        </button>
      </div>

      {mode === 'c1v1' ? (
        <div className="space-y-5">
          {/* Presets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {DILUTION_PRESETS.map((p) => {
              const active = activeDilLabel === p.label && c1 === p.c1 && c2 === p.c2 && unit === p.unit;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyDilPreset(p.id)}
                  className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0D7A82] border-[#0D7A82] text-white'
                      : 'bg-white border-[#BECED6] text-[#132A33] hover:border-[#0D7A82]'
                  }`}
                >
                  <span className="block text-sm font-semibold leading-snug">{p.label}</span>
                  <span className={`block font-mono-num text-xs mt-0.5 ${active ? 'text-white/85' : 'text-[#4C636E]'}`}>
                    Padrão V₂: {p.defaultV2Ml} mL
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-[#4C636E] block mb-1.5">
                    Concentração estoque (C₁)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={c1}
                    onChange={(e) => {
                      setC1(parseLocaleNumber(e.target.value));
                      setActiveDilLabel('Personalizada');
                    }}
                    className="w-full min-h-[46px] rounded-lg border border-[#BECED6] px-3 font-mono-num text-base font-semibold focus:border-[#0D7A82] focus:outline-none focus:ring-2 focus:ring-[#0D7A82]/20"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#4C636E] block mb-1.5">
                    Concentração final (C₂)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={c2}
                    onChange={(e) => {
                      setC2(parseLocaleNumber(e.target.value));
                      setActiveDilLabel('Personalizada');
                    }}
                    className="w-full min-h-[46px] rounded-lg border border-[#BECED6] px-3 font-mono-num text-base font-semibold focus:border-[#0D7A82] focus:outline-none focus:ring-2 focus:ring-[#0D7A82]/20"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#4C636E] block mb-1.5">
                    Volume final (V₂, em mL)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={v2Ml}
                    onChange={(e) => setV2Ml(parseLocaleNumber(e.target.value))}
                    className="w-full min-h-[46px] rounded-lg border border-[#BECED6] px-3 font-mono-num text-base font-semibold focus:border-[#256FA1] focus:outline-none focus:ring-2 focus:ring-[#256FA1]/20"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#4C636E] block mb-1.5">
                    Unidade (C₁ e C₂)
                  </span>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full min-h-[46px] rounded-lg border border-[#BECED6] bg-white px-3 text-sm font-medium focus:border-[#0D7A82] focus:outline-none"
                  >
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {[10, 50, 100, 250, 500, 1000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setV2Ml(v)}
                    className={`min-h-[38px] px-3 rounded-lg border font-mono-num text-xs font-medium cursor-pointer transition-colors ${
                      v2Ml === v
                        ? 'bg-[#256FA1] text-white border-[#256FA1]'
                        : 'bg-white text-[#132A33] border-[#BECED6] hover:border-[#256FA1]'
                    }`}
                  >
                    {v} mL
                  </button>
                ))}
              </div>

              {c1v1Invalid && (
                <div className="flex items-start gap-2.5 rounded-lg border border-[#F0B8C2] bg-[#FDF0F2] p-3 text-sm text-[#132A33]">
                  <AlertCircle className="w-4 h-4 text-[#D44E66] shrink-0 mt-0.5" />
                  <span>
                    Informe valores positivos com C₂ menor ou igual a C₁ (não é possível diluir para uma concentração maior).
                  </span>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6 space-y-5">
              <div>
                <span className="text-xs font-semibold text-[#4C636E] block">
                  Volume de estoque a pipetar (V₁)
                </span>
                <p className="font-mono-num text-3xl sm:text-4xl font-bold text-[#0D7A82] mt-1">
                  {c1v1Invalid ? '—' : fmtVolume(v1Ml)}
                </p>
                {!c1v1Invalid && (
                  <p className="font-mono-num text-xs text-[#4C636E] mt-1">
                    {fmtNum(v1Ml, 4)} mL · {fmtNum(v1Ml * 1000, 1)} µL
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-[#E3ECEF] grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-[#4C636E] block">Diluente (q.s.p.)</span>
                  <p className="font-mono-num text-2xl font-bold text-[#256FA1] mt-0.5">
                    {c1v1Invalid ? '—' : fmtVolume(diluentMl)}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#4C636E] block">Fator de diluição</span>
                  <p className="font-mono-num text-2xl font-bold text-[#132A33] mt-0.5">
                    {c1v1Invalid ? '—' : `1:${fmtSmart(dilutionFactor, 1)}`}
                  </p>
                </div>
              </div>

              <p className="pt-3 border-t border-[#E3ECEF] font-mono-num text-xs text-[#4C636E]">
                V₁ = (C₂ × V₂) ÷ C₁ = ({fmtSmart(c2, 3)} × {fmtSmart(v2Ml, 1)}) ÷ {fmtSmart(c1, 3)}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Molar presets */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {MOLAR_PRESETS.map((p) => {
              const active = molarName === p.label && mm === p.mm;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyMolarPreset(p.id)}
                  className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0D7A82] border-[#0D7A82] text-white'
                      : 'bg-white border-[#BECED6] text-[#132A33] hover:border-[#0D7A82]'
                  }`}
                >
                  <span className="block font-display text-sm font-semibold">{p.label}</span>
                  <span className={`block font-mono-num text-xs mt-0.5 ${active ? 'text-white/85' : 'text-[#4C636E]'}`}>
                    MM {fmtSmart(p.mm, 2)} g/mol
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6 space-y-4">
              <label className="block">
                <span className="text-xs font-semibold text-[#4C636E] block mb-1.5">
                  Reagente (identificação)
                </span>
                <input
                  type="text"
                  value={molarName}
                  onChange={(e) => setMolarName(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[#BECED6] px-3 text-sm font-medium focus:border-[#0D7A82] focus:outline-none"
                  placeholder="Ex.: HEPES"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-[#4C636E] block mb-1.5">
                    Concentração (mM)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={concMM}
                    onChange={(e) => setConcMM(parseLocaleNumber(e.target.value))}
                    className="w-full min-h-[46px] rounded-lg border border-[#BECED6] px-3 font-mono-num text-base font-semibold focus:border-[#0D7A82] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#4C636E] block mb-1.5">
                    Massa molar (g/mol)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={mm}
                    onChange={(e) => setMm(parseLocaleNumber(e.target.value))}
                    className="w-full min-h-[46px] rounded-lg border border-[#BECED6] px-3 font-mono-num text-base font-semibold focus:border-[#0D7A82] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#4C636E] block mb-1.5">
                    Volume final (mL)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={volMl}
                    onChange={(e) => setVolMl(parseLocaleNumber(e.target.value))}
                    className="w-full min-h-[46px] rounded-lg border border-[#BECED6] px-3 font-mono-num text-base font-semibold focus:border-[#256FA1] focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {[50, 100, 250, 500, 1000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVolMl(v)}
                    className={`min-h-[38px] px-3 rounded-lg border font-mono-num text-xs font-medium cursor-pointer transition-colors ${
                      volMl === v
                        ? 'bg-[#256FA1] text-white border-[#256FA1]'
                        : 'bg-white text-[#132A33] border-[#BECED6] hover:border-[#256FA1]'
                    }`}
                  >
                    {v} mL
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6 space-y-5">
              <div>
                <span className="text-xs font-semibold text-[#4C636E] block">
                  Massa de {molarName || 'reagente'} a pesar
                </span>
                <p className="font-mono-num text-3xl sm:text-4xl font-bold text-[#0D7A82] mt-1">
                  {molarInvalid ? '—' : fmtNum(massG, 4)}
                  <span className="text-sm font-medium text-[#4C636E] ml-1.5">g</span>
                </p>
                {!molarInvalid && (
                  <p className="font-mono-num text-sm text-[#256FA1] font-semibold mt-1">
                    {fmtNum(massMg, 2)} mg
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-[#E3ECEF] space-y-1.5 text-xs text-[#4C636E]">
                <p className="font-semibold text-[#132A33]">Equação aplicada</p>
                <p className="font-mono-num">
                  m(g) = (C_mM / 1000) × MM × (V_mL / 1000)
                </p>
                <p className="font-mono-num">
                  m(g) = ({fmtSmart(concMM, 3)} / 1000) × {fmtSmart(mm, 2)} × ({fmtSmart(volMl, 1)} / 1000) ={' '}
                  <strong className="text-[#132A33]">{fmtNum(massG, 4)} g</strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
