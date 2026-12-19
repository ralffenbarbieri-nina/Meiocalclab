import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'topbar';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'sidebar' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A82] ${
          variant === 'sidebar'
            ? 'w-full min-h-[44px] px-3 py-2 text-sm bg-[#0D7A82] text-white hover:bg-[#0A6269]'
            : 'min-h-[38px] px-3 py-1.5 text-xs bg-[#0D7A82] text-white hover:bg-[#0A6269]'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Instalar app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border border-[#BECED6] bg-white text-[#0D7A82] hover:bg-[#E6F3F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A82] ${
            variant === 'sidebar'
              ? 'w-full min-h-[44px] px-3 py-2 text-sm'
              : 'min-h-[38px] px-2.5 py-1.5 text-xs'
          }`}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{variant === 'sidebar' ? 'Instalar no iOS' : 'Instalar'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#132A33]/50 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-sm rounded-2xl border border-[#BECED6] bg-white p-6">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-[#132A33]">
                  Instalar no iPhone ou iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[#4C636E] hover:bg-[#F2F6F8] cursor-pointer"
                  aria-label="Fechar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm text-[#4C636E] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-num font-semibold text-[#0D7A82]">1.</span>
                  <span>
                    Toque no botão <strong className="text-[#132A33]">Compartilhar</strong>{' '}
                    <Share className="inline w-3.5 h-3.5 -mt-0.5 text-[#256FA1]" /> na barra do Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-num font-semibold text-[#0D7A82]">2.</span>
                  <span>
                    Role para baixo e escolha <strong className="text-[#132A33]">Adicionar à Tela de Início</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-num font-semibold text-[#0D7A82]">3.</span>
                  <span>
                    Confirme em <strong className="text-[#132A33]">Adicionar</strong> para abrir o MeioCalc offline.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[44px] rounded-lg bg-[#0D7A82] text-sm font-medium text-white hover:bg-[#0A6269] transition-colors cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 right-4 md:left-auto md:right-4 z-40 inline-flex items-center justify-center gap-2 rounded-lg border border-[#D44E66]/30 bg-[#FDF0F2] px-3.5 py-2 text-xs font-medium text-[#132A33]"
    >
      <WifiOff className="w-4 h-4 text-[#D44E66] shrink-0" />
      <span>Modo offline — calculadoras e POPs em cache disponíveis.</span>
    </div>
  );
};
