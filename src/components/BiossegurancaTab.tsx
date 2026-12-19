import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Search, X } from 'lucide-react';
import { BIOSAFETY_CARDS, CONTAMINATION_TABLE, PRE_BENCH_CHECKLIST } from '../data/biosafety';
import { BiosafetyCategory } from '../types';
import { useLocalStorageState } from '../utils/storage';

const CATEGORIES: BiosafetyCategory[] = [
  'Todas',
  'EPIs e Luvas',
  'Ponteiras e Pipetas',
  'Fluxo Laminar',
  'Fontes de Contaminação',
  'Descarte e Químicos',
];

export const BiossegurancaTab: React.FC = () => {
  const [checks, setChecks] = useLocalStorageState<Record<string, boolean>>(
    'meiocalc_prebench_checks_v1',
    {}
  );
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<BiosafetyCategory>('Todas');

  const doneCount = PRE_BENCH_CHECKLIST.filter((i) => checks[i.id]).length;
  const allDone = doneCount === PRE_BENCH_CHECKLIST.length;

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BIOSAFETY_CARDS.filter((card) => {
      if (category !== 'Todas' && card.category !== category) return false;
      if (!q) return true;
      return (
        card.title.toLowerCase().includes(q) ||
        card.category.toLowerCase().includes(q) ||
        card.evitar.toLowerCase().includes(q) ||
        card.comoFazer.toLowerCase().includes(q) ||
        card.porQue.toLowerCase().includes(q) ||
        (card.ref ?? '').toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#132A33]">
          Biossegurança na Bancada
        </h2>
        <p className="text-sm text-[#4C636E] mt-1">
          Checklist pré-bancada, boas práticas no fluxo laminar e identificação de contaminações.
        </p>
      </div>

      {/* Pre-bench interactive checklist */}
      <div className="rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-[#E3ECEF]">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#132A33]">
              Checklist pré-bancada
            </h3>
            <p className="text-xs text-[#4C636E] font-mono-num mt-0.5">
              {doneCount} de {PRE_BENCH_CHECKLIST.length} verificados
              {allDone ? ' · Pronto para iniciar no fluxo' : ''}
            </p>
          </div>
          {doneCount > 0 && (
            <button
              type="button"
              onClick={() => setChecks({})}
              className="self-start sm:self-auto text-xs font-medium text-[#4C636E] hover:text-[#D44E66] cursor-pointer min-h-[36px] px-2"
            >
              Limpar checklist
            </button>
          )}
        </div>

        <div className="h-1.5 w-full bg-[#E3ECEF] rounded-full overflow-hidden my-3">
          <div
            className="h-full bg-[#0D7A82] transition-all duration-200"
            style={{ width: `${(doneCount / PRE_BENCH_CHECKLIST.length) * 100}%` }}
          />
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 divide-y md:divide-y-0 divide-[#E3ECEF]">
          {PRE_BENCH_CHECKLIST.map((item) => {
            const checked = Boolean(checks[item.id]);
            return (
              <li key={item.id} className="md:border-b md:border-[#E3ECEF] md:last:border-b-0">
                <button
                  type="button"
                  onClick={() => setChecks((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                  className="w-full min-h-[54px] py-3 px-1 flex items-start gap-3 text-left cursor-pointer hover:bg-[#F8FAFB] rounded-lg transition-colors"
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
                  <div className="min-w-0">
                    <span
                      className={`block text-sm font-semibold ${
                        checked ? 'text-[#4C636E] line-through' : 'text-[#132A33]'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="block text-xs text-[#4C636E] mt-0.5 leading-relaxed">
                      {item.detail}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Search & Category filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#4C636E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar orientação (ex.: luvas, banho-maria, PFA, hipoclorito, LB)..."
            className="w-full min-h-[46px] rounded-xl border border-[#BECED6] bg-white pl-10 pr-10 text-sm text-[#132A33] placeholder:text-[#4C636E]/80 focus:border-[#0D7A82] focus:outline-none focus:ring-2 focus:ring-[#0D7A82]/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-[#4C636E] hover:text-[#132A33] cursor-pointer"
              aria-label="Limpar busca"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[38px] px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#0D7A82] text-white border-[#0D7A82]'
                  : 'bg-white text-[#132A33] border-[#BECED6] hover:border-[#0D7A82]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Cards grid */}
      {filteredCards.length === 0 ? (
        <div className="rounded-xl border border-[#BECED6] bg-white p-8 text-center text-sm text-[#4C636E]">
          Nenhuma recomendação encontrada para &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredCards.map((card) => (
            <article
              key={card.id}
              className={`rounded-xl border bg-white p-5 space-y-3.5 ${
                card.critical ? 'border-[#F0B8C2]' : 'border-[#BECED6]'
              }`}
            >
              <div>
                <p className="text-xs text-[#4C636E] flex items-center gap-1.5 flex-wrap">
                  <span className={card.critical ? 'text-[#D44E66] font-semibold' : 'text-[#0D7A82] font-medium'}>
                    {card.category}
                  </span>
                  {card.ref && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{card.ref}</span>
                    </>
                  )}
                  {card.critical && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#D44E66] font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Crítico
                      </span>
                    </>
                  )}
                </p>
                <h3 className="font-display text-base font-semibold text-[#132A33] mt-1 leading-snug">
                  {card.title}
                </h3>
              </div>

              <dl className="space-y-2.5 text-sm leading-relaxed border-t border-[#E3ECEF] pt-3">
                <div>
                  <dt className="text-xs font-semibold text-[#D44E66]">Evitar</dt>
                  <dd className="text-[#132A33] mt-0.5">{card.evitar}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#0D7A82]">Como fazer</dt>
                  <dd className="text-[#132A33] mt-0.5">{card.comoFazer}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#256FA1]">Por quê</dt>
                  <dd className="text-[#4C636E] mt-0.5">{card.porQue}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}

      {/* Contamination recognition table */}
      <div className="rounded-xl border border-[#BECED6] bg-white overflow-hidden">
        <div className="p-5 sm:px-6 border-b border-[#E3ECEF]">
          <h3 className="font-display text-xl font-bold text-[#132A33]">
            Como reconhecer contaminação
          </h3>
          <p className="text-sm text-[#4C636E] mt-0.5">
            Inspeção visual do frasco e ao microscópio invertido antes de qualquer manipulação.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#BECED6] bg-[#F2F6F8] text-xs font-semibold text-[#4C636E]">
                <th className="py-3 px-5 w-40">Tipo</th>
                <th className="py-3 px-4">Aspecto do meio / pH</th>
                <th className="py-3 px-4">Microscopia</th>
                <th className="py-3 px-4 w-36">Evolução</th>
                <th className="py-3 px-5">Ação imediata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECEF] text-sm align-top">
              {CONTAMINATION_TABLE.map((row) => (
                <tr key={row.type}>
                  <td className="py-4 px-5 font-display font-semibold text-[#D44E66]">
                    {row.type}
                  </td>
                  <td className="py-4 px-4 text-[#132A33] leading-relaxed">{row.mediumLook}</td>
                  <td className="py-4 px-4 text-[#132A33] leading-relaxed">{row.microscopy}</td>
                  <td className="py-4 px-4 text-[#4C636E] leading-relaxed">{row.speed}</td>
                  <td className="py-4 px-5 text-[#132A33] leading-relaxed font-medium">
                    {row.action}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
