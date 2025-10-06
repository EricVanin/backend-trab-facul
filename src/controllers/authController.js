import { validationResult } from "express-validator";
import User from "../models/User.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyToken,
} from "../utils/tokens.js";

export const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { name, email, password, role } = req.body; // role opcional; default = 'user'
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: "Email já cadastrado" });

    const user = await User.create({ name, email, password, role });

    const accessToken = signAccessToken(
      { id: user._id, email: user.email, role: user.role }, // 🔽 inclui role
      process.env.JWT_ACCESS_SECRET,
      process.env.JWT_ACCESS_EXPIRES || "15m"
    );
    const refreshToken = signRefreshToken(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_REFRESH_SECRET,
      process.env.JWT_REFRESH_EXPIRES || "7d"
    );

    res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      tokens: { accessToken, refreshToken },
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user)
      return res.status(401).json({ message: "Credenciais inválidas" });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ message: "Credenciais inválidas" });

    const accessToken = signAccessToken(
      { id: user._id, email: user.email, role: user.role }, // 🔽 inclui role
      process.env.JWT_ACCESS_SECRET,
      process.env.JWT_ACCESS_EXPIRES || "15m"
    );
    const refreshToken = signRefreshToken(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_REFRESH_SECRET,
      process.env.JWT_REFRESH_EXPIRES || "7d"
    );

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      tokens: { accessToken, refreshToken },
    });
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken)
      return res.status(400).json({ message: "refreshToken é obrigatório" });

    const decoded = verifyToken(refreshToken, process.env.JWT_REFRESH_SECRET);
    // 🔽 replica role no novo access token
    const accessToken = signAccessToken(
      { id: decoded.id, email: decoded.email, role: decoded.role },
      process.env.JWT_ACCESS_SECRET,
      process.env.JWT_ACCESS_EXPIRES || "15m"
    );
    res.json({ accessToken });
  } catch (err) {
    return res
      .status(401)
      .json({ message: "refreshToken inválido ou expirado" });
  }
};

// 🔽 NOVO: whoami
export const me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select(
      "_id name email role createdAt updatedAt"
    );
    if (!user)
      return res.status(404).json({ message: "Usuário não encontrado" });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};
