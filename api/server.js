
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import authRouter from "./auth.js";
import authMiddleware from "./authMiddleware.js";
import perfilRouter from "./Rotas/perfil.js";
import appRouter from "./Rotas/app.js";

const app = express();

app.set("trust proxy", 1); // o Render fica atrás de um proxy
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "100kb" }));

const limite = (janelaMin, max, erro) => rateLimit({
    windowMs: janelaMin * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { erro }
});

app.use(limite(15, 600, "Muitas requisições. Aguarde alguns minutos."));
app.use("/auth/login", limite(15, 30, "Muitas tentativas de login. Aguarde alguns minutos."));
app.use("/auth/cadastro", limite(60, 20, "Muitos cadastros deste endereço. Tente mais tarde."));
app.use("/auth/redefinir-senha", limite(15, 15, "Muitas tentativas. Aguarde alguns minutos."));

app.get("/teste", (req, res) => {
    res.json({
        mensagem: "Servidor correto!",
        porta: process.env.PORT || 3000
    });
});

app.use("/auth", authRouter);



app.get("/servidor", (req, res) => {
    const conectado = mongoose.connection.readyState === 1;

    return res.json({
        ok: true,
        banco: conectado ? "conectado" : "desconectado"
    });
});

app.use("/perfil", authMiddleware, perfilRouter);
app.use(authMiddleware, appRouter);

app.use((req, res) => {
    return res.status(404).json({
        erro: "Rota não encontrada.",
        metodo: req.method,
        caminho: req.originalUrl
    });
});



const PORT = process.env.PORT || 3000;

try {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI não configurado no arquivo .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("Conectado ao MongoDB");

    app.listen(PORT, () => {
        console.log(`API rodando na porta ${PORT}`);
    });
} catch (err) {
    console.error("Erro ao iniciar a API:", err.message);
    process.exit(1);
}
