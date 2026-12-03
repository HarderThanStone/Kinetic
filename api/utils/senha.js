import bcrypt from "bcryptjs";

export const SALT_ROUNDS = 12;
const COMUNS = new Set(["12345678", "123456789", "1234567890", "senha123", "password", "password1", "qwerty123", "senha1234", "kinetic123", "abc12345"]);

/** Política de senha: 8–72 caracteres, com maiúscula, minúscula e número. */
export function validarSenha(senha) {
    if (typeof senha !== "string" || !senha) return "Informe uma senha.";
    if (senha.length < 8) return "A senha deve ter pelo menos 8 caracteres.";
    if (Buffer.byteLength(senha, "utf8") > 72) return "A senha deve ter no máximo 72 caracteres.";
    if (!/[a-z]/.test(senha) || !/[A-Z]/.test(senha) || !/\d/.test(senha)) return "A senha deve ter letra maiúscula, minúscula e número.";
    if (COMUNS.has(senha.toLowerCase())) return "Essa senha é muito comum. Escolha outra.";
    return null;
}

export const hashSenha = (senha) => bcrypt.hash(senha, SALT_ROUNDS);
// Hash descartável: faz o login gastar o mesmo tempo quando o e-mail não existe.
export const HASH_FALSO = bcrypt.hashSync("kinetic-hash-descartavel", SALT_ROUNDS);
