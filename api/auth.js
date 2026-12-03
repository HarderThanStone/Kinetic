import express from "express";
import bcrypt from "bcryptjs";
import { validarSenha, hashSenha, HASH_FALSO } from "./utils/senha.js";
import { emitirToken } from "./utils/token.js";
import Usuario from "./usuarios.js";

const router = express.Router();

router.post("/cadastro", async (req, res) => {
    try {
        const { nome, email, telefone, idade, senha } = req.body;

        if (!nome || !email || !telefone || idade === undefined || !senha) {
            return res.status(400).json({
                erro: "Preencha todos os campos obrigatórios."
            });
        }

        if (
            typeof nome !== "string" ||
            typeof email !== "string" ||
            typeof senha !== "string" ||
            typeof telefone !== "string" && typeof telefone !== "number"
        ) {
            return res.status(400).json({
                erro: "Os dados informados são inválidos."
            });
        }

        const erroSenha = validarSenha(senha);

        if (erroSenha) {
            return res.status(400).json({ erro: erroSenha });
        }

        const emailNormalizado = email.trim().toLowerCase();
        const telefoneNormalizado = String(telefone).trim();

        if (!nome.trim() || !emailNormalizado || !telefoneNormalizado) {
            return res.status(400).json({
                erro: "Preencha todos os campos obrigatórios."
            });
        }

        const idadeNumerica = Number(idade);

        if (!Number.isInteger(idadeNumerica) || idadeNumerica < 1 || idadeNumerica > 100) {
            return res.status(400).json({
                erro: "Informe uma idade válida."
            });
        }

        const existente = await Usuario.findOne({
            $or: [
                { email: emailNormalizado },
                { telefone: telefoneNormalizado }
            ]
        });

        if (existente) {
            return res.status(409).json({
                erro: "Este e-mail ou telefone já está cadastrado."
            });
        }

        const senhaHash = await hashSenha(senha);

        const usuario = await Usuario.create({
            nome: nome.trim(),
            email: emailNormalizado,
            telefone: telefoneNormalizado,
            idade: idadeNumerica,
            senhaHash
        });

        return res.status(201).json({
            id: usuario._id,
            nome: usuario.nome,
            email: usuario.email
        });
    } catch (err) {
        if (err.name === "ValidationError") {
            return res.status(400).json({
                erro: "Dados inválidos.",
                detalhes: Object.values(err.errors).map((e) => e.message)
            });
        }

        if (err.code === 11000) {
            return res.status(409).json({
                erro: "Este e-mail ou telefone já está cadastrado."
            });
        }

        console.error("Erro no cadastro:", err.message);

        return res.status(500).json({
            erro: "Não foi possível concluir o cadastro."
        });
    }
});

const MAX_TENTATIVAS = 5;
const BLOQUEIO_MIN = 15;

router.post("/login", async (req, res) => {
    try {
        const { email, senha } = req.body || {};

        if (typeof email !== "string" || typeof senha !== "string" || !email.trim() || !senha) {
            return res.status(400).json({ erro: "Informe o e-mail e a senha." });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET não configurado.");
            return res.status(500).json({ erro: "Erro de configuração do servidor." });
        }

        const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() })
            .select("+senhaHash +tentativasLogin +bloqueadoAte +sessaoVersao");

        if (usuario?.bloqueadoAte && usuario.bloqueadoAte > new Date()) {
            const minutos = Math.ceil((usuario.bloqueadoAte - Date.now()) / 60000);
            return res.status(429).json({
                erro: `Muitas tentativas incorretas. Tente novamente em ${minutos} minuto(s) ou redefina sua senha.`
            });
        }

        // Compara sempre, mesmo sem usuário, para não revelar quais e-mails existem pelo tempo de resposta.
        const senhaConfere = await bcrypt.compare(senha, usuario?.senhaHash || HASH_FALSO);

        if (!usuario || !senhaConfere) {
            if (usuario) {
                const tentativas = (usuario.tentativasLogin || 0) + 1;
                const bloquear = tentativas >= MAX_TENTATIVAS;
                await Usuario.updateOne(
                    { _id: usuario._id },
                    bloquear
                        ? { tentativasLogin: 0, bloqueadoAte: new Date(Date.now() + BLOQUEIO_MIN * 60000) }
                        : { tentativasLogin: tentativas }
                );
            }
            return res.status(401).json({ erro: "E-mail ou senha inválidos." });
        }

        await Usuario.updateOne(
            { _id: usuario._id },
            { tentativasLogin: 0, $unset: { bloqueadoAte: "" }, acessoAnteriorEm: usuario.ultimoAcessoEm || null, ultimoAcessoEm: new Date() }
        );

        return res.status(200).json({
            token: emitirToken(usuario),
            usuario: { id: usuario._id, nome: usuario.nome, email: usuario.email }
        });
    } catch (err) {
        console.error("Erro no login:", err.message);
        return res.status(500).json({ erro: "Não foi possível realizar o login." });
    }
});

const tentativasRedefinicao = new Map();

function liberarTentativa(chave) {
    const agora = Date.now();
    const recentes = (tentativasRedefinicao.get(chave) || []).filter((t) => agora - t < 15 * 60 * 1000);
    if (recentes.length >= 5) {
        tentativasRedefinicao.set(chave, recentes);
        return false;
    }
    recentes.push(agora);
    tentativasRedefinicao.set(chave, recentes);
    return true;
}

const soDigitos = (valor) => String(valor ?? "").replace(/\D/g, "");

// Redefinição de senha confirmando e-mail + telefone cadastrados (sem serviço de e-mail).
router.post("/redefinir-senha", async (req, res) => {
    try {
        const { email, telefone, novaSenha } = req.body || {};

        if (typeof email !== "string" || !email.trim() || !telefone || typeof novaSenha !== "string") {
            return res.status(400).json({ erro: "Informe e-mail, telefone e a nova senha." });
        }

        const erroNovaSenha = validarSenha(novaSenha);

        if (erroNovaSenha) {
            return res.status(400).json({ erro: erroNovaSenha });
        }

        const emailNormalizado = email.trim().toLowerCase();

        if (!liberarTentativa(`${req.ip}|${emailNormalizado}`)) {
            return res.status(429).json({ erro: "Muitas tentativas. Aguarde alguns minutos e tente novamente." });
        }

        const usuario = await Usuario.findOne({ email: emailNormalizado }).select("+senhaHash +sessaoVersao +tentativasLogin +bloqueadoAte");
        const digitos = soDigitos(telefone);

        if (!usuario || digitos.length < 10 || soDigitos(usuario.telefone) !== digitos) {
            return res.status(400).json({ erro: "Os dados informados não conferem com o cadastro." });
        }

        usuario.senhaHash = await hashSenha(novaSenha);
        usuario.senhaAlteradaEm = new Date();
        usuario.sessaoVersao = (usuario.sessaoVersao || 0) + 1; // encerra as sessões abertas
        usuario.tentativasLogin = 0;
        usuario.bloqueadoAte = undefined;
        await usuario.save();

        return res.json({ mensagem: "Senha redefinida com sucesso." });
    } catch (err) {
        console.error("Erro ao redefinir senha:", err.message);
        return res.status(500).json({ erro: "Não foi possível redefinir a senha." });
    }
});

export default router;
