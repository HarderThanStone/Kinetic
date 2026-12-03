import jwt from "jsonwebtoken";
import Usuario from "./usuarios.js";

export default async function authMiddleware(req, res, next) {
    const cabecalho = req.headers.authorization;

    if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
        return res.status(401).json({
            erro: "Token não informado!"
        });
    }

    const token = cabecalho.slice("Bearer ".length).trim();
    if (!token) {
        return res.status(401).json({
            erro: "Token não informado!"
        });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET, {
            issuer: "kinetic-api",
            audience: "kinetic-app"
        });

        const conta = await Usuario.findById(payload.sub).select("+sessaoVersao").lean();

        if(!conta) {
            return res.status(401).json({
                erro: "Conta não foi encontrada. Faça login novamente."
            });
        }

        // Tokens antigos (sem "v") equivalem à versão 0; trocar a senha ou encerrar sessões invalida os demais.
        if ((payload.v ?? 0) !== (conta.sessaoVersao ?? 0)) {
            return res.status(401).json({
                erro: "Sua sessão foi encerrada. Faça login novamente."
            });
        }

        req.usuario = payload;

        return next();
    } catch {
        return res.status(401).json({
            erro: "Token inválido ou expirado."
        });
    }
}
