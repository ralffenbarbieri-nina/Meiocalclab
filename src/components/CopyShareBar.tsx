import React, { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { copyText, shareText } from '../utils/format';

interface CopyShareBarProps {
  title: string;
  getText: () => string;
  compact?: boolean;
}

export const CopyShareBar: React.FC<CopyShareBarProps> = ({ title, getText, compact = false }) => {
  const [status, setStatus] = useState<'idle' | 'copied' | 'shared' | 'error'>('idle');

  const triggerStatus = (next: 'copied' | 'shared' | 'error') => {
    setStatus(next);
    window.setTimeout(() => setStatus('idle'), 2000);
  };

  const handleCopy = async () => {
    const ok = await copyText(getText());
    triggerStatus(ok ? 'copied' : 'error');
  };

  const handleShare = async () => {
    const result = await shareText(title, getText());
    if (result === 'shared') {
      triggerStatus('shared');
    } else if (result === 'copied') {
      triggerStatus('copied');
    }
  };

  return (
    <div className="flex items-center gap-2 shrink-0">
      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#BECED6] bg-white text-[#132A33] font-medium transition-colors hover:bg-[#F2F6F8] hover:border-[#0D7A82] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A82] cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[40px] px-3 text-xs' : 'min-h-[42px] px-3.5 text-sm'
        }`}
        aria-label={`Copiar resumo de ${title}`}
      >
        {status === 'copied' ? (
          <>
            <Check className="w-4 h-4 text-[#0D7A82]" />
            <span className="text-[#0D7A82]">Copiado</span>
          </>
        ) : status === 'error' ? (
          <span className="text-[#D44E66]">Erro ao copiar</span>
        ) : (
          <>
            <Copy className="w-4 h-4 text-[#4C636E]" />
            <span>Copiar</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleShare}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0D7A82] text-white font-medium transition-colors hover:bg-[#0A6269] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A82] focus-visible:ring-offset-1 cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[40px] px-3 text-xs' : 'min-h-[42px] px-3.5 text-sm'
        }`}
        aria-label={`Compartilhar resumo de ${title}`}
      >
        {status === 'shared' ? (
          <>
            <Check className="w-4 h-4" />
            <span>Enviado</span>
          </>
        ) : (
          <>
            <Share2 className="w-4 h-4" />
            <span>Compartilhar</span>
          </>
        )}
      </button>
    </div>
  );
};
