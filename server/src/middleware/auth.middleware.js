import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';

export function authMiddleware(req, res, next) {
  const token = req.cookies?.[process.env.COOKIE_NAME];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ error: 'Authentication required' });
  }
}