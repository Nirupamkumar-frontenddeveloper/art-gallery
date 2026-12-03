const crypto = require("crypto");

// Set ADMIN_PASSWORD in backend/.env locally and in your host's (Render) environment settings.
// Never write the password into source code: anyone who sees the code would see it.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

if (!ADMIN_PASSWORD) {
  console.warn("ADMIN_PASSWORD is not set: admin login is disabled until it is.");
}

const sign = (payload) =>
  crypto.createHmac("sha256", ADMIN_PASSWORD).update(payload).digest("base64url");

const safeEqual = (a, b) => {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
};

const checkPassword = (password) => Boolean(ADMIN_PASSWORD) && safeEqual(password, ADMIN_PASSWORD);

const createToken = () => {
  const payload = Buffer.from(
    JSON.stringify({ expiresAt: Date.now() + TOKEN_TTL_MS })
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
};

const requireAdmin = (req, res, next) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token || !ADMIN_PASSWORD) {
    return res.status(401).json({ message: "Admin login required" });
  }

  try {
    const [payload, signature] = token.split(".");
    const { expiresAt } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!safeEqual(signature, sign(payload)) || Date.now() > expiresAt) {
      throw new Error("Invalid token");
    }
    next();
  } catch {
    return res.status(401).json({ message: "Your admin session has expired" });
  }
};

module.exports = { checkPassword, createToken, requireAdmin, TOKEN_TTL_MS };
