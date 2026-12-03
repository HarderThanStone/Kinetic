export const requisitosSenha = (s: string) => [
  { ok: s.length >= 8, label: "Pelo menos 8 caracteres" },
  { ok: /[a-z]/.test(s), label: "Uma letra minúscula" },
  { ok: /[A-Z]/.test(s), label: "Uma letra maiúscula" },
  { ok: /\d/.test(s), label: "Um número" },
];

export const senhaValida = (s: string) => requisitosSenha(s).every((r) => r.ok) && s.length <= 72;
export const MSG_SENHA = "Use 8 ou mais caracteres, com letra maiúscula, minúscula e número.";

/** 0 = vazia, 1 = fraca, 2 = razoável, 3 = boa, 4 = forte */
export function forcaSenha(s: string) {
  if (!s) return 0;
  const ok = requisitosSenha(s).filter((r) => r.ok).length;
  if (ok < 4) return ok <= 2 ? 1 : 2;
  return s.length >= 12 || /[^A-Za-z0-9]/.test(s) ? 4 : 3;
}
