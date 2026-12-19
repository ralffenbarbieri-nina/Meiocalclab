import React, { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { PLATING_PRESETS } from '../data/presets';
import { fmtInt, fmtNum, fmtSci, fmtSmart, fmtVolume, parseLocaleNumber } from '../utils/format';
import { useLocalStorageState } from '../utils/storage';
import { CopyShareBar } from './CopyShareBar';

type CountMode = 'outer4' | 'center5';

const DILUTION_SHORTCUTS = [2, 4, 10];
const RESUSP_SHORTCUTS = [0.6, 1, 5];

const NeubauerDiagram: React.FC<{ mode: CountMode }> = ({ mode }) => {
  const outerActive = (r: number, c: number) =>
    mode === 'outer4' && ((r === 0 && c === 0) || (r === 0 && c === 2) || (r === 2 && c === 0) || (r === 2 && c === 2));

  const centerSubActive = (sr: number, sc: number) =>
    mode === 'center5' &&
    ((sr === 0 && sc === 0) ||
      (sr === 0 && sc === 4) ||
      (sr === 2 && sc === 2) ||
      (sr === 4 && sc === 0) ||
      (sr === 4 && sc === 4));

  return (
    <div className="flex flex-col items-center shrink-0">
      <svg
        viewBox="0 0 120 120"
        className="w-24 h-24 sm:w-28 sm:h-28"
        role="img"
        aria-label={
          mode === 'outer4'
            ? 'Diagrama da câmara de Neubauer destacando os 4 quadrantes externos'
            : 'Diagrama da câmara de Neubauer destacando 5 dos 25 quadrados centrais'
        }
      >
        <rect x="2" y="2" width="116" height="116" rx="6" fill="#F2F6F8" stroke="#BECED6" strokeWidth="2" />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const x = 6 + c * 36;
            const y = 6 + r * 36;
            const isOuter = outerActive(r, c);
            const isCenter = r === 1 && c === 1;
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={x}
                  y={y}
                  width="36"
                  height="36"
                  fill={isOuter ? '#0D7A82' : isCenter && mode === 'center5' ? '#E6F3F4' : '#FFFFFF'}
                  fillOpacity={isOuter ? 0.2 : 1}
                  stroke={isOuter ? '#0D7A82' : '#BECED6'}
                  strokeWidth={isOuter ? 1.8 : 1}
                />
                {isOuter && (
                  <text
                    x={x + 18}
                    y={y + 22}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#0D7A82"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    Q{r === 0 ? (c === 0 ? 1 : 2) : c === 0 ? 3 : 4}
                  </text>
                )}
                {isCenter &&
                  [0, 1, 2, 3, 4].map((sr) =>
                    [0, 1, 2, 3, 4].map((sc) => {
                      const sx = x + sc * 7.2;
                      const sy = y + sr * 7.2;
                      const active = centerSubActive(sr, sc);
                      return (
                        <rect
                          key={`${sr}-${sc}`}
                          x={sx}
                          y={sy}
                          width="7.2"
                          height="7.2"
                          fill={active ? '#0D7A82' : 'transparent'}
                          fillOpacity={active ? 0.85 : 0}
                          stroke="#9BB1BD"
                          strokeWidth="0.5"
                        />
                      );
                    })
                  )}
              </g>
            );
          })
        )}
      </svg>
      <span className="text-[11px] font-medium text-[#4C636E] mt-1.5 text-center">
        {mode === 'outer4' ? '4 quadrantes externos' : '5 de 25 centrais'}
      </span>
    </div>
  );
};

export const ContagemTab: React.FC = () => {
  const [mode, setMode] = useLocalStorageState<CountMode>('meiocalc_count_mode_v1', 'outer4');
  const [liveOuter, setLiveOuter] = useLocalStorageState<string[]>('meiocalc_live_outer_v1', ['65', '72', '68', '75']);
  const [deadOuter, setDeadOuter] = useLocalStorageState<string[]>('meiocalc_dead_outer_v1', ['2', '3', '1', '2']);
  const [liveCenter, setLiveCenter] = useLocalStorageState<string[]>('meiocalc_live_center_v1', ['18', '21', '19', '22', '20']);
  const [deadCenter, setDeadCenter] = useLocalStorageState<string[]>('meiocalc_dead_center_v1', ['1', '0', '1', '1', '0']);
  const [useTrypan, setUseTrypan] = useLocalStorageState<boolean>('meiocalc_trypan_v1', false);
  const [dilution, setDilution] = useLocalStorageState<number>('meiocalc_dilution_v1', 2);
  const [resuspVolMl, setResuspVolMl] = useLocalStorageState<number>('meiocalc_resusp_v1', 1);

  // Plating state
  const [selectedPlatingId, setSelectedPlatingId] = useLocalStorageState<string>('meiocalc_plating_id_v1', '96-mtt');
  const [cellsPerWell, setCellsPerWell] = useLocalStorageState<number>('meiocalc_plating_cpw_v1', 3000);
  const [wells, setWells] = useLocalStorageState<number>('meiocalc_plating_wells_v1', 100);
  const [volPerWellUl, setVolPerWellUl] = useLocalStorageState<number>('meiocalc_plating_vpw_v1', 200);

  const liveVals = (mode === 'outer4' ? liveOuter : liveCenter).map(parseLocaleNumber);
  const deadVals = (mode === 'outer4' ? deadOuter : deadCenter).map(parseLocaleNumber);

  const setLiveAt = (idx: number, val: string) => {
    if (mode === 'outer4') {
      setLiveOuter((prev) => prev.map((x, i) => (i === idx ? val : x)));
    } else {
      setLiveCenter((prev) => prev.map((x, i) => (i === idx ? val : x)));
    }
  };

  const setDeadAt = (idx: number, val: string) => {
    if (mode === 'outer4') {
      setDeadOuter((prev) => prev.map((x, i) => (i === idx ? val : x)));
    } else {
      setDeadCenter((prev) => prev.map((x, i) => (i === idx ? val : x)));
    }
  };

  const safeDil = Math.max(0, Number.isFinite(dilution) ? dilution : 0);
  const safeResusp = Math.max(0, Number.isFinite(resuspVolMl) ? resuspVolMl : 0);

  const sumLive = liveVals.reduce((a, b) => a + Math.max(0, b), 0);
  const sumDead = useTrypan ? deadVals.reduce((a, b) => a + Math.max(0, b), 0) : 0;
  const meanLive = liveVals.length > 0 ? sumLive / liveVals.length : 0;

  // Mode 1 (4 outer): média × diluição × 10⁴
  // Mode 2 (5 of 25 central): soma × 5 × 10⁴ × diluição (= média × 25 × 10⁴ × diluição)
  const cellsPerMl =
    mode === 'outer4'
      ? meanLive * safeDil * 1e4
      : sumLive * 5 * 1e4 * safeDil;

  const totalCells = cellsPerMl * safeResusp;
  const viability = useTrypan && sumLive + sumDead > 0 ? (sumLive / (sumLive + sumDead)) * 100 : null;

  // Alerts for outer 4 mode ideal range (20–200 cells/quadrant)
  const rawOuterInputs = liveOuter;
  const filledOuter = rawOuterInputs.filter((s) => s.trim() !== '').map(parseLocaleNumber);
  const outOfRangeLow = mode === 'outer4' && filledOuter.some((v) => v < 20);
  const outOfRangeHigh = mode === 'outer4' && filledOuter.some((v) => v > 200);
  const meanOutOfRange = mode === 'outer4' && filledOuter.length > 0 && (meanLive < 20 || meanLive > 200);

  // Plating calculations (POP 18)
  const platingPreset = PLATING_PRESETS.find((p) => p.id === selectedPlatingId);
  const totalCellsNeeded = Math.max(0, cellsPerWell) * Math.max(0, wells);
  const totalMixVolUl = Math.max(0, volPerWellUl) * Math.max(0, wells);
  const totalMixVolMl = totalMixVolUl / 1000;

  const suspVolTotalMl = cellsPerMl > 0 ? totalCellsNeeded / cellsPerMl : 0;
  const suspVolPerWellUl = wells > 0 ? (suspVolTotalMl * 1000) / wells : 0;
  const mediaVolTotalMl = Math.max(0, totalMixVolMl - suspVolTotalMl);
  const mediaVolPerWellUl = Math.max(0, volPerWellUl - suspVolPerWellUl);

  const exceedsWellVol = cellsPerMl > 0 && suspVolPerWellUl > volPerWellUl;
  const insufficientCells = cellsPerMl > 0 && totalCellsNeeded > totalCells;
  const missingCells = Math.max(0, totalCellsNeeded - totalCells);

  const applyPlatingPreset = (id: string) => {
    const preset = PLATING_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setSelectedPlatingId(id);
    setCellsPerWell(preset.cellsPerWell);
    setWells(preset.wells);
    setVolPerWellUl(preset.volPerWellUl);
  };

  const buildShareText = () => {
    const lines = [
      `MeioCalc — Labican IFRS (Campus Porto Alegre)`,
      `Contagem em Câmara de Neubauer (${mode === 'outer4' ? '4 quadrantes externos — POP 16/18/25' : '5/25 quadrados centrais — POP 28'})`,
      `──────────────────────────`,
      `Leituras (vivas): ${(mode === 'outer4' ? liveOuter : liveCenter).join(' / ')}`,
      mode === 'outer4'
        ? `Média: ${fmtNum(meanLive, 2)} céls/quadrante`
        : `Soma: ${fmtInt(sumLive)} · Média: ${fmtNum(meanLive, 2)}`,
      `Diluição: ${fmtSmart(safeDil, 2)}× · Volume ressusp.: ${fmtSmart(safeResusp, 2)} mL`,
      `Concentração: ${fmtInt(cellsPerMl)} cél/mL (${fmtSci(cellsPerMl)} cél/mL)`,
      `Total na suspensão: ${fmtInt(totalCells)} células (${fmtSci(totalCells)})`,
    ];
    if (viability !== null) {
      lines.push(`Viabilidade (Azul de Tripan): ${fmtNum(viability, 1)}% (${fmtInt(sumLive)} vivas / ${fmtInt(sumDead)} mortas)`);
    }
    lines.push(
      ``,
      `Plaqueamento (${platingPreset?.label ?? 'Personalizado'}):`,
      `• ${fmtInt(cellsPerWell)} cél/poço · ${fmtInt(wells)} poços · ${fmtInt(volPerWellUl)} µL/poço`,
      `• Células necessárias: ${fmtInt(totalCellsNeeded)} (${fmtSci(totalCellsNeeded)})`,
      `• Suspensão celular: ${fmtVolume(suspVolTotalMl)} total (${fmtNum(suspVolPerWellUl, 1)} µL/poço)`,
      `• Meio de cultura: ${fmtVolume(mediaVolTotalMl)} total (${fmtNum(mediaVolPerWellUl, 1)} µL/poço)`
    );
    if (exceedsWellVol) {
      lines.push(`⚠ Atenção: volume de suspensão por poço ultrapassa o volume do poço!`);
    }
    if (insufficientCells) {
      lines.push(`⚠ Atenção: faltam ${fmtInt(missingCells)} células na suspensão.`);
    }
    return lines.join('\n');
  };

  const countLabels = mode === 'outer4' ? ['Q1', 'Q2', 'Q3', 'Q4'] : ['C1', 'C2', 'C3', 'C4', 'C5'];

  const formulaText = useMemo(() => {
    if (mode === 'outer4') {
      return `(${fmtNum(meanLive, 2)}) × ${fmtSmart(safeDil, 2)} × 10⁴ = ${fmtSci(cellsPerMl)} cél/mL`;
    }
    return `(${fmtInt(sumLive)}) × 5 × 10⁴ × ${fmtSmart(safeDil, 2)} = (${fmtNum(meanLive, 2)}) × 25 × 10⁴ × ${fmtSmart(safeDil, 2)}`;
  }, [mode, meanLive, sumLive, safeDil, cellsPerMl]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#132A33]">
            Contagem e Plaqueamento
          </h2>
          <p className="text-sm text-[#4C636E] mt-1">
            Câmara de Neubauer (POP 16/18/25/28) · Viabilidade com Azul de Tripan
          </p>
        </div>
        <CopyShareBar title="Contagem e Plaqueamento" getText={buildShareText} compact />
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1 rounded-xl bg-white border border-[#BECED6]">
        <button
          type="button"
          onClick={() => setMode('outer4')}
          className={`min-h-[48px] px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer text-left sm:text-center ${
            mode === 'outer4'
              ? 'bg-[#0D7A82] text-white'
              : 'text-[#4C636E] hover:text-[#132A33] hover:bg-[#F2F6F8]'
          }`}
        >
          <span className="font-semibold block sm:inline">4 quadrantes externos</span>
          <span className={`text-xs sm:ml-2 block sm:inline ${mode === 'outer4' ? 'text-white/85' : 'text-[#4C636E]'}`}>
            POP 16 / 18 / 25
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMode('center5')}
          className={`min-h-[48px] px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer text-left sm:text-center ${
            mode === 'center5'
              ? 'bg-[#0D7A82] text-white'
              : 'text-[#4C636E] hover:text-[#132A33] hover:bg-[#F2F6F8]'
          }`}
        >
          <span className="font-semibold block sm:inline">5 de 25 centrais (Linfócitos)</span>
          <span className={`text-xs sm:ml-2 block sm:inline ${mode === 'center5' ? 'text-white/85' : 'text-[#4C636E]'}`}>
            POP 28
          </span>
        </button>
      </div>

      {/* POP 28 Notice */}
      {mode === 'center5' && (
        <div className="rounded-xl border border-[#256FA1]/30 bg-[#EAF2F8] p-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-[#256FA1] shrink-0 mt-0.5" />
          <div className="text-sm text-[#132A33] leading-relaxed">
            <strong className="font-semibold">Atenção à grafia do POP 28:</strong> o retículo central possui 25
            subquadrados (volume total 0,1 µL = 10⁻⁴ mL). Contar 5 subquadrados corresponde a 1/5 dessa área,
            portanto a equação correta é{' '}
            <span className="font-mono-num font-semibold">cél/mL = soma × 5 × 10⁴ × diluição</span>{' '}
            (equivalente a <span className="font-mono-num font-semibold">média × 25 × 10⁴ × diluição</span>).
            Essa conferência evita erros de fator 5× causados por versões resumidas do texto.
          </div>
        </div>
      )}

      {/* Counting Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#132A33]">
                  Leituras na câmara
                </h3>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#256FA1] cursor-pointer select-none min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={useTrypan}
                    onChange={(e) => setUseTrypan(e.target.checked)}
                    className="w-4 h-4 accent-[#256FA1] cursor-pointer"
                  />
                  <span>Contar mortas (Tripan)</span>
                </label>
              </div>

              <div className={`grid gap-2.5 ${mode === 'outer4' ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-5'}`}>
                {countLabels.map((lbl, idx) => {
                  const val = mode === 'outer4' ? liveOuter[idx] : liveCenter[idx];
                  const numVal = parseLocaleNumber(val);
                  const bad = mode === 'outer4' && val.trim() !== '' && (numVal < 20 || numVal > 200);
                  return (
                    <div key={lbl} className="space-y-1.5">
                      <label className="block">
                        <span className="text-xs font-semibold text-[#4C636E] flex items-center justify-between mb-1">
                          <span>{lbl} vivas</span>
                          {bad && <span className="text-[#D44E66]">!</span>}
                        </span>
                        <input
                          type="number"
                          min={0}
                          inputMode="numeric"
                          value={val}
                          onChange={(e) => setLiveAt(idx, e.target.value)}
                          className={`w-full min-h-[46px] rounded-lg border px-2.5 font-mono-num text-base font-semibold text-center focus:outline-none focus:ring-2 ${
                            bad
                              ? 'border-[#D44E66] bg-[#FDF0F2] text-[#D44E66] focus:ring-[#D44E66]/20'
                              : 'border-[#BECED6] bg-white text-[#132A33] focus:border-[#0D7A82] focus:ring-[#0D7A82]/20'
                          }`}
                        />
                      </label>
                      {useTrypan && (
                        <label className="block">
                          <span className="text-[11px] font-medium text-[#256FA1] block mb-0.5">
                            {lbl} mortas
                          </span>
                          <input
                            type="number"
                            min={0}
                            inputMode="numeric"
                            value={mode === 'outer4' ? deadOuter[idx] : deadCenter[idx]}
                            onChange={(e) => setDeadAt(idx, e.target.value)}
                            className="w-full min-h-[40px] rounded-lg border border-[#BECED6] bg-[#EAF2F8]/50 px-2 font-mono-num text-sm text-[#256FA1] text-center focus:border-[#256FA1] focus:outline-none"
                          />
                        </label>
                      )}
                    </div>
                  );
                })}
              </div>

              {(outOfRangeLow || outOfRangeHigh || meanOutOfRange) && (
                <div className="flex items-start gap-2.5 rounded-lg border border-[#F0B8C2] bg-[#FDF0F2] p-3 text-sm text-[#132A33]">
                  <AlertTriangle className="w-4 h-4 text-[#D44E66] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#D44E66]">Fora da faixa ideal (20–200 céls/quadrante).</strong>{' '}
                    {outOfRangeLow && outOfRangeHigh
                      ? 'Há quadrantes abaixo de 20 e acima de 200 — homogeneíze novamente a suspensão antes de repetir.'
                      : outOfRangeHigh
                        ? 'Suspensão muito concentrada: aumente o fator de diluição para melhorar a precisão.'
                        : 'Suspensão muito diluída: reduza a diluição ou concentre as células por centrifugação.'}
                  </div>
                </div>
              )}
            </div>

            <NeubauerDiagram mode={mode} />
          </div>

          {/* Dilution & Resuspension */}
          <div className="pt-4 border-t border-[#E3ECEF] grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <span className="text-xs font-semibold text-[#4C636E] block mb-2">
                Fator de diluição (×)
              </span>
              <div className="flex gap-2 mb-2">
                {DILUTION_SHORTCUTS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDilution(d)}
                    className={`flex-1 min-h-[40px] rounded-lg border font-mono-num text-sm font-medium cursor-pointer transition-colors ${
                      safeDil === d
                        ? 'bg-[#0D7A82] text-white border-[#0D7A82]'
                        : 'bg-white text-[#132A33] border-[#BECED6] hover:border-[#0D7A82]'
                    }`}
                  >
                    {d}×
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={0.1}
                step="any"
                value={dilution}
                onChange={(e) => setDilution(parseLocaleNumber(e.target.value))}
                className="w-full min-h-[42px] rounded-lg border border-[#BECED6] px-3 font-mono-num text-sm focus:border-[#0D7A82] focus:outline-none"
              />
            </div>

            <div>
              <span className="text-xs font-semibold text-[#4C636E] block mb-2">
                Volume de ressuspensão (mL)
              </span>
              <div className="flex gap-2 mb-2">
                {RESUSP_SHORTCUTS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setResuspVolMl(v)}
                    className={`flex-1 min-h-[40px] rounded-lg border font-mono-num text-sm font-medium cursor-pointer transition-colors ${
                      safeResusp === v
                        ? 'bg-[#256FA1] text-white border-[#256FA1]'
                        : 'bg-white text-[#132A33] border-[#BECED6] hover:border-[#256FA1]'
                    }`}
                  >
                    {fmtSmart(v, 1)} mL
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={0.01}
                step="any"
                value={resuspVolMl}
                onChange={(e) => setResuspVolMl(parseLocaleNumber(e.target.value))}
                className="w-full min-h-[42px] rounded-lg border border-[#BECED6] px-3 font-mono-num text-sm focus:border-[#256FA1] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Results Card */}
        <div className="lg:col-span-5 rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6 space-y-5">
          <div>
            <span className="text-xs font-semibold text-[#4C636E] block">
              Concentração celular {useTrypan ? '(células vivas)' : ''}
            </span>
            <p className="font-mono-num text-3xl sm:text-4xl font-bold text-[#0D7A82] mt-1 tracking-tight break-all">
              {fmtSci(cellsPerMl)}
              <span className="text-sm font-medium text-[#4C636E] ml-1.5">cél/mL</span>
            </p>
            <p className="font-mono-num text-sm text-[#132A33] mt-1">
              {fmtInt(cellsPerMl)} cél/mL
            </p>
          </div>

          <div className="pt-4 border-t border-[#E3ECEF] grid grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-[#4C636E] block">Total na suspensão</span>
              <p className="font-mono-num text-xl font-bold text-[#132A33] mt-0.5">
                {fmtSci(totalCells)}
              </p>
              <span className="font-mono-num text-xs text-[#4C636E]">
                {fmtInt(totalCells)} cél
              </span>
            </div>
            <div>
              <span className="text-xs text-[#4C636E] block">
                {mode === 'outer4' ? 'Média / quadrante' : 'Soma (5 centrais)'}
              </span>
              <p className="font-mono-num text-xl font-bold text-[#132A33] mt-0.5">
                {mode === 'outer4' ? fmtNum(meanLive, 1) : fmtInt(sumLive)}
              </p>
              <span className="font-mono-num text-xs text-[#4C636E]">
                {mode === 'outer4' ? `soma ${fmtInt(sumLive)}` : `média ${fmtNum(meanLive, 1)}`}
              </span>
            </div>
          </div>

          {viability !== null && (
            <div className="pt-4 border-t border-[#E3ECEF]">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-semibold text-[#4C636E]">
                  Viabilidade (Azul de Tripan)
                </span>
                <span
                  className={`font-mono-num text-lg font-bold ${
                    viability >= 85 ? 'text-[#0D7A82]' : 'text-[#D44E66]'
                  }`}
                >
                  {fmtNum(viability, 1)}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#E3ECEF] overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    viability >= 85 ? 'bg-[#0D7A82]' : 'bg-[#D44E66]'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, viability))}%` }}
                />
              </div>
              <p className="font-mono-num text-xs text-[#4C636E] mt-1.5">
                {fmtInt(sumLive)} vivas ÷ ({fmtInt(sumLive)} + {fmtInt(sumDead)}) × 100
              </p>
            </div>
          )}

          <p className="pt-3 border-t border-[#E3ECEF] font-mono-num text-xs text-[#4C636E] leading-relaxed">
            {formulaText}
          </p>
        </div>
      </div>

      {/* Integrated Plating Calculator (POP 18) */}
      <div className="rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="font-display text-xl font-bold text-[#132A33]">
            Plaqueamento (POP 18)
          </h3>
          <p className="text-sm text-[#4C636E] mt-0.5">
            Usa automaticamente a concentração ({fmtSci(cellsPerMl)} cél/mL) e o volume disponível ({fmtSmart(safeResusp, 2)} mL) da contagem acima.
          </p>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap gap-2">
          {PLATING_PRESETS.map((p) => {
            const active = p.id === selectedPlatingId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPlatingPreset(p.id)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#256FA1] text-white border-[#256FA1]'
                    : 'bg-white text-[#132A33] border-[#BECED6] hover:border-[#256FA1]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Inputs + Outputs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-[#4C636E] block mb-1">Células por poço</span>
              <input
                type="number"
                min={0}
                value={cellsPerWell}
                onChange={(e) => setCellsPerWell(parseLocaleNumber(e.target.value))}
                className="w-full min-h-[44px] rounded-lg border border-[#BECED6] px-3 font-mono-num text-sm font-semibold focus:border-[#256FA1] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#4C636E] block mb-1">Nº de poços (com margem)</span>
              <input
                type="number"
                min={1}
                value={wells}
                onChange={(e) => setWells(parseLocaleNumber(e.target.value))}
                className="w-full min-h-[44px] rounded-lg border border-[#BECED6] px-3 font-mono-num text-sm font-semibold focus:border-[#256FA1] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#4C636E] block mb-1">Volume por poço (µL)</span>
              <input
                type="number"
                min={1}
                value={volPerWellUl}
                onChange={(e) => setVolPerWellUl(parseLocaleNumber(e.target.value))}
                className="w-full min-h-[44px] rounded-lg border border-[#BECED6] px-3 font-mono-num text-sm font-semibold focus:border-[#256FA1] focus:outline-none"
              />
            </label>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-[#E3ECEF]">
              <div>
                <span className="text-xs text-[#4C636E] block">Células totais</span>
                <p className="font-mono-num text-lg font-bold text-[#132A33] mt-0.5">
                  {fmtSci(totalCellsNeeded)}
                </p>
                <span className="font-mono-num text-xs text-[#4C636E]">{fmtInt(totalCellsNeeded)}</span>
              </div>
              <div>
                <span className="text-xs text-[#4C636E] block">Volume total mix</span>
                <p className="font-mono-num text-lg font-bold text-[#132A33] mt-0.5">
                  {fmtNum(totalMixVolMl, 2)} mL
                </p>
                <span className="font-mono-num text-xs text-[#4C636E]">{fmtInt(totalMixVolUl)} µL</span>
              </div>
              <div>
                <span className="text-xs text-[#4C636E] block">Suspensão celular</span>
                <p
                  className={`font-mono-num text-lg font-bold mt-0.5 ${
                    exceedsWellVol || insufficientCells ? 'text-[#D44E66]' : 'text-[#0D7A82]'
                  }`}
                >
                  {fmtVolume(suspVolTotalMl)}
                </p>
                <span className="font-mono-num text-xs text-[#4C636E]">
                  {fmtNum(suspVolPerWellUl, 1)} µL/poço
                </span>
              </div>
              <div>
                <span className="text-xs text-[#4C636E] block">Meio de cultura</span>
                <p className="font-mono-num text-lg font-bold text-[#256FA1] mt-0.5">
                  {fmtVolume(mediaVolTotalMl)}
                </p>
                <span className="font-mono-num text-xs text-[#4C636E]">
                  {fmtNum(mediaVolPerWellUl, 1)} µL/poço
                </span>
              </div>
            </div>

            {exceedsWellVol && (
              <div className="flex items-start gap-2.5 rounded-lg border border-[#F0B8C2] bg-[#FDF0F2] p-3 text-sm text-[#132A33]">
                <AlertTriangle className="w-4 h-4 text-[#D44E66] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#D44E66]">Volume de suspensão ultrapassa o poço!</strong>{' '}
                  Seriam necessários {fmtNum(suspVolPerWellUl, 1)} µL/poço em um poço de{' '}
                  {fmtInt(volPerWellUl)} µL. Centrifugue e ressuspenda em volume menor.
                </span>
              </div>
            )}

            {insufficientCells && (
              <div className="flex items-start gap-2.5 rounded-lg border border-[#F0B8C2] bg-[#FDF0F2] p-3 text-sm text-[#132A33]">
                <AlertTriangle className="w-4 h-4 text-[#D44E66] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#D44E66]">Células insuficientes na suspensão!</strong>{' '}
                  Faltam <span className="font-mono-num font-semibold">{fmtInt(missingCells)}</span>{' '}
                  células ({fmtSci(missingCells)}) para {fmtInt(wells)} poços. Reduza o nº de poços
                  ou expanda a cultura.
                </span>
              </div>
            )}

            {cellsPerMl > 0 && !exceedsWellVol && !insufficientCells && (
              <div className="flex items-start gap-2.5 rounded-lg bg-[#E6F3F4] p-3 text-sm text-[#132A33]">
                <CheckCircle2 className="w-4 h-4 text-[#0D7A82] shrink-0 mt-0.5" />
                <span>
                  Suficiente para plaquear: misturar{' '}
                  <strong className="font-mono-num">{fmtVolume(suspVolTotalMl)}</strong> de suspensão +{' '}
                  <strong className="font-mono-num">{fmtVolume(mediaVolTotalMl)}</strong> de meio e
                  distribuir <strong className="font-mono-num">{fmtInt(volPerWellUl)} µL/poço</strong>.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
