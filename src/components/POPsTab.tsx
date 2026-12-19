import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, Check, ChevronRight, FileText, Info, Search, X } from 'lucide-react';
import { POP_DOCUMENTS, UNATTACHED_POPS } from '../data/pops';
import { PopCategory, PopDocument } from '../types';
import { useLocalStorageState } from '../utils/storage';
import { CopyShareBar } from './CopyShareBar';

const POP_CATEGORIES: PopCategory[] = [
  'Todos',
  'Meios e Soluções',
  'Limpeza',
  'Cultivo e Contagem',
  'Ensaios',
  'Amostras e Bioinfo',
];

export const POPsTab: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PopCategory>('Todos');
  const [activePopId, setActivePopId] = useState<string | null>(null);
  const [popChecks, setPopChecks] = useLocalStorageState<Record<string, boolean>>(
    'meiocalc_pop_checks_v1',
    {}
  );

  const activePop: PopDocument | undefined = useMemo(
    () => POP_DOCUMENTS.find((p) => p.id === activePopId),
    [activePopId]
  );

  const filteredPops = useMemo(() => {
    const q = query.trim().toLowerCase();
    return POP_DOCUMENTS.filter((doc) => {
      if (category !== 'Todos' && doc.category !== category) return false;
      if (!q) return true;
      return (
        doc.code.toLowerCase().includes(q) ||
        doc.title.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        doc.objective.toLowerCase().includes(q) ||
        doc.steps.some((s) => s.toLowerCase().includes(q)) ||
        doc.precautions.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  const buildPopShareText = (doc: PopDocument) => {
    const lines = [
      `MeioCalc — Labican IFRS (Campus Porto Alegre)`,
      `${doc.code}: ${doc.title}`,
      `Categoria: ${doc.category}`,
      `──────────────────────────`,
      `Objetivo: ${doc.objective}`,
      ``,
      `Precauções:`,
      ...doc.precautions.map((p) => `⚠ ${p}`),
      ``,
      `Passo a passo:`,
      ...doc.steps.map((s, i) => `${i + 1}. ${s}`),
    ];
    return lines.join('\n');
  };

  // --- POP DETAIL VIEW ---
  if (activePop) {
    const doneSteps = activePop.steps.filter((_, i) => popChecks[`${activePop.id}:${i}`]).length;
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setActivePopId(null)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D7A82] hover:underline cursor-pointer mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar à lista de POPs
            </button>
            <p className="text-xs text-[#4C636E] flex items-center gap-1.5">
              <span className="font-mono-num font-bold text-[#0D7A82]">{activePop.code}</span>
              <span aria-hidden="true">·</span>
              <span>{activePop.category}</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#132A33] mt-1">
              {activePop.title}
            </h2>
          </div>
          <CopyShareBar
            title={`${activePop.code} — ${activePop.title}`}
            getText={() => buildPopShareText(activePop)}
          />
        </div>

        {/* Objective */}
        <div className="rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6">
          <h3 className="font-display text-sm font-semibold text-[#4C636E] mb-1.5">Objetivo</h3>
          <p className="text-sm sm:text-base text-[#132A33] leading-relaxed">{activePop.objective}</p>
        </div>

        {/* Precautions */}
        {activePop.precautions.length > 0 && (
          <div className="rounded-xl border border-[#F0B8C2] bg-[#FDF0F2] p-5 space-y-2">
            <h3 className="font-display text-sm font-semibold text-[#D44E66] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Avisos e precauções
            </h3>
            <ul className="space-y-1.5 text-sm text-[#132A33] leading-relaxed list-disc pl-5">
              {activePop.precautions.map((p, idx) => (
                <li key={idx}>{p}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Materials */}
        {activePop.materials && activePop.materials.length > 0 && (
          <div className="rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6">
            <h3 className="font-display text-lg font-semibold text-[#132A33] mb-3">
              Materiais e reagentes
            </h3>
            <ul className="space-y-1.5 text-sm text-[#132A33] leading-relaxed list-disc pl-5">
              {activePop.materials.map((m, idx) => (
                <li key={idx}>{m}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Interactive step checklist */}
        <div className="rounded-xl border border-[#BECED6] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E3ECEF]">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#132A33]">
                Checklist de execução
              </h3>
              <p className="text-xs font-mono-num text-[#4C636E] mt-0.5">
                {doneSteps} de {activePop.steps.length} passos marcados
              </p>
            </div>
            {doneSteps > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPopChecks((prev) => {
                    const next = { ...prev };
                    activePop.steps.forEach((_, i) => delete next[`${activePop.id}:${i}`]);
                    return next;
                  });
                }}
                className="text-xs font-medium text-[#4C636E] hover:text-[#D44E66] cursor-pointer min-h-[36px] px-2"
              >
                Limpar
              </button>
            )}
          </div>

          <ol className="divide-y divide-[#E3ECEF]">
            {activePop.steps.map((step, idx) => {
              const key = `${activePop.id}:${idx}`;
              const checked = Boolean(popChecks[key]);
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => setPopChecks((prev) => ({ ...prev, [key]: !prev[key] }))}
                    className="w-full min-h-[50px] py-3 px-1 flex items-start gap-3 text-left cursor-pointer hover:bg-[#F8FAFB] rounded-lg transition-colors"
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
                      {step}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Formatted reference tables */}
        {activePop.tables &&
          activePop.tables.map((tbl, tIdx) => (
            <div key={tIdx} className="rounded-xl border border-[#BECED6] bg-white overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E3ECEF] bg-[#F8FAFB]">
                <h3 className="font-display text-sm font-semibold text-[#132A33]">{tbl.caption}</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#BECED6] bg-[#F2F6F8] text-xs font-semibold text-[#4C636E]">
                      {tbl.headers.map((h) => (
                        <th key={h} className="py-2.5 px-4 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3ECEF] text-sm">
                    {tbl.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`py-3 px-4 ${
                              cIdx === 0 ? 'font-medium text-[#132A33]' : 'font-mono-num text-[#132A33]'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

        <p className="text-xs text-[#4C636E] leading-relaxed">
          Resumo de apoio offline para bancada. Confira sempre as versões oficiais assinadas em PDF no
          arquivo físico/digital do Labican IFRS antes de ensaios regulatórios ou publicações.
        </p>
      </div>
    );
  }

  // --- POP LIBRARY INDEX ---
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#132A33]">
          Biblioteca de POPs
        </h2>
        <p className="text-sm text-[#4C636E] mt-1">
          Consulta offline pesquisável com checklists interativos, tabelas e alertas de precaução.
        </p>
      </div>

      {/* Notice about unattached POPs */}
      <div className="rounded-xl border border-[#256FA1]/30 bg-[#EAF2F8] p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#256FA1] shrink-0 mt-0.5" />
        <div className="text-sm text-[#132A33] leading-relaxed space-y-1">
          <p>
            <strong>POPs não anexados ao sumário:</strong> os{' '}
            <span className="font-mono-num font-semibold">
              POPs 03, 04, 23, 31, 36, 37 e 38
            </span>{' '}
            constam no sumário, mas não foram anexados.
          </p>
          <p className="text-xs text-[#4C636E]">
            Observação: nenhum arquivo PDF foi anexado nesta sessão; os cards abaixo trazem roteiros
            estruturados de bancada com os parâmetros do Labican IFRS citados neste aplicativo para
            consulta rápida offline.
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#4C636E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar POP por código, título ou etapa (ex.: POP 28, Neubauer, PBS, MTT)..."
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
          {POP_CATEGORIES.map((cat) => (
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

      {/* POP cards */}
      {filteredPops.length === 0 ? (
        <div className="rounded-xl border border-[#BECED6] bg-white p-8 text-center text-sm text-[#4C636E]">
          Nenhum POP encontrado para &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPops.map((doc) => {
            const doneSteps = doc.steps.filter((_, i) => popChecks[`${doc.id}:${i}`]).length;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => setActivePopId(doc.id)}
                className="w-full rounded-xl border border-[#BECED6] bg-white p-5 text-left hover:border-[#0D7A82] transition-colors cursor-pointer flex items-start justify-between gap-4 group"
              >
                <div className="min-w-0 space-y-1.5">
                  <p className="text-xs text-[#4C636E] flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono-num font-bold text-[#0D7A82]">{doc.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{doc.category}</span>
                    {doneSteps > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num text-[#256FA1]">
                          {doneSteps}/{doc.steps.length} feitos
                        </span>
                      </>
                    )}
                  </p>
                  <h3 className="font-display text-base font-semibold text-[#132A33] group-hover:text-[#0D7A82] transition-colors leading-snug">
                    {doc.title}
                  </h3>
                  <p className="text-sm text-[#4C636E] leading-relaxed line-clamp-2">
                    {doc.summary}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-[#4C636E] group-hover:text-[#0D7A82] shrink-0 mt-1 transition-colors" />
              </button>
            );
          })}
        </div>
      )}

      {/* Unattached POPs compact index */}
      <div className="rounded-xl border border-[#BECED6] bg-white p-5">
        <div className="flex items-center gap-2 mb-2">
          <FileText className="w-4 h-4 text-[#4C636E]" />
          <h3 className="font-display text-sm font-semibold text-[#132A33]">
            Itens pendentes no sumário (não anexados)
          </h3>
        </div>
        <p className="font-mono-num text-sm text-[#4C636E]">
          {UNATTACHED_POPS.join(' · ')}
        </p>
      </div>
    </div>
  );
};
