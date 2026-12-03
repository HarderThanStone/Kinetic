import jwt from "jsonwebtoken";

export function emitirToken(usuario) {
    return jwt.sign(
        { sub: usuario._id.toString(), email: usuario.email, v: usuario.sessaoVersao || 0 },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d", issuer: "kinetic-api", audience: "kinetic-app" }
    );
}
