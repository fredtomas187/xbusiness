export function isEmailValido(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isTelefoneValido(tel: string): boolean {
  // Angola: +244 9xx xxx xxx
  return /^(\+244|00244)?[9][0-9]{8}$/.test(tel.replace(/\s/g, ''));
}

export function isNIFValido(nif: string): boolean {
  return /^\d{9,14}$/.test(nif.replace(/\D/g, ''));
}

export function isSenhaForte(senha: string): { ok: boolean; msg?: string } {
  if (senha.length < 8) return { ok: false, msg: 'Mínimo 8 caracteres' };
  if (!/[A-Z]/.test(senha)) return { ok: false, msg: 'Inclua uma letra maiúscula' };
  if (!/[0-9]/.test(senha)) return { ok: false, msg: 'Inclua um número' };
  return { ok: true };
}
