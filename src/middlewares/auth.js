import { verifyToken } from "../utils/tokens.js";

export function auth(required = true) {
  return (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      if (!required) return next();
      return res.status(401).json({ message: "Token não informado" });
    }

    try {
      const decoded = verifyToken(token, process.env.JWT_ACCESS_SECRET);
      // 🔽 inclui role do payload
      req.user = { id: decoded.id, email: decoded.email, role: decoded.role };
      return next();
    } catch (err) {
      return res.status(401).json({ message: "Token inválido ou expirado" });
    }
  };
}

// 🔽 NOVO: exigir um dos papéis
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Acesso negado" });
    }
    next();
  };
}
