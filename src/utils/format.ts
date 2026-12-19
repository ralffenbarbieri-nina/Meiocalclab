export function fmtNum(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function fmtSmart(value: number, maxDecimals = 3): string {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) >= 1000 && Math.abs(value % 1) < 1e-6) {
    return value.toLocaleString('pt-BR', { maximumFractionDigits: 0 });
  }
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}

export function fmtInt(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return Math.round(value).toLocaleString('pt-BR');
}

export function fmtSci(value: number): string {
  if (!Number.isFinite(value) || value === 0) return '0';
  const exp = Math.floor(Math.log10(Math.abs(value)));
  const mantissa = value / Math.pow(10, exp);
  const superMap: Record<string, string> = {
    '-': '⁻',
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
  };
  const expStr = String(exp)
    .split('')
    .map((ch) => superMap[ch] ?? ch)
    .join('');
  return `${fmtNum(mantissa, 2)} × 10${expStr}`;
}

export function fmtVolume(ml: number): string {
  if (!Number.isFinite(ml)) return '—';
  if (ml > 0 && ml < 1) {
    return `${fmtSmart(ml * 1000, 1)} µL`;
  }
  return `${fmtNum(ml, ml >= 100 ? 1 : 2)} mL`;
}

export function parseLocaleNumber(raw: string): number {
  const cleaned = raw.replace(/\s/g, '').replace(',', '.');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.left = '-9999px';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export async function shareText(title: string, text: string): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        return 'failed';
      }
    }
  }
  const ok = await copyText(text);
  return ok ? 'copied' : 'failed';
}
