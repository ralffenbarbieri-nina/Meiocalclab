import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onDone: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDone }) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const startExit = window.setTimeout(() => {
      setExiting(true);
    }, 1500);
    const finish = window.setTimeout(() => {
      onDone();
    }, 1850);

    return () => {
      window.clearTimeout(startExit);
      window.clearTimeout(finish);
    };
  }, [onDone]);

  const skip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onDone, 180);
  };

  return (
    <div
      onClick={skip}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          skip();
        }
      }}
      aria-label="Toque para entrar no MeioCalc"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#DCE5EB] select-none cursor-pointer ${
        exiting ? 'splash-exit pointer-events-none' : ''
      }`}
    >
      <div className="flex flex-col items-center text-center px-6">
        <p className="font-sans text-sm font-semibold tracking-[0.18em] text-[#0D7A82]">
          Labican IFRS
        </p>
        <h1 className="mt-2 font-display text-5xl sm:text-6xl font-bold tracking-tight text-[#132A33]">
          MeioCalc
        </h1>
      </div>
    </div>
  );
};
