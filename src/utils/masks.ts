export function applyMask(digits: string, pattern: string): string {
  let result = '';
  let di = 0;
  for (const ch of pattern) {
    if (di >= digits.length) break;
    result += ch === '0' ? digits[di++] : ch;
  }
  return result;
}

export function maskValue(raw: string, prev: string, pattern: string): string {
  let digits = raw.replace(/\D/g, '');
  const prevDigits = prev.replace(/\D/g, '');
  // User deleted a separator character: also remove the preceding digit
  if (digits.length === prevDigits.length && raw.length < prev.length) {
    digits = digits.slice(0, -1);
  }
  return applyMask(digits, pattern);
}

export const DOC_MASKS: Partial<Record<string, string>> = {
  cpf:  '000.000.000-00',
  cnpj: '00.000.000/0000-00',
};

export const DOC_PLACEHOLDERS: Record<string, string> = {
  cpf:                '000.000.000-00',
  cnpj:               '00.000.000/0000-00',
  rg:                 'Número do RG',
  cnh:                'Número da CNH',
  passport:           'Número do passaporte',
  state_registration: 'Número da inscrição',
};

export function isValidCPF(value: string): boolean {
  const d = value.replace(/\D/g, '');
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += +d[i] * (10 - i);
  let r = (sum * 10) % 11;
  if (r >= 10) r = 0;
  if (r !== +d[9]) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += +d[i] * (11 - i);
  r = (sum * 10) % 11;
  if (r >= 10) r = 0;
  return r === +d[10];
}

export function isValidCNPJ(value: string): boolean {
  const d = value.replace(/\D/g, '');
  if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;
  const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const w2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const check = (ds: string, w: number[]) => {
    const s = w.reduce((acc, wt, i) => acc + +ds[i] * wt, 0) % 11;
    return s < 2 ? 0 : 11 - s;
  };
  return check(d, w1) === +d[12] && check(d, w2) === +d[13];
}
