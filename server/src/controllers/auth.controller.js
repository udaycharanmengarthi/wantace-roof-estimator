import jwt from 'jsonwebtoken';

const EXPIRY_TO_MS = {
  d: 24 * 60 * 60 * 1000,
  h: 60 * 60 * 1000,
  m: 60 * 1000,
  s: 1000,
};

export function expiresInToMs(expiresIn) {
  const match = /^(\d+)([dhms])$/.exec(String(expiresIn));

  if (!match) {
    return 24 * 60 * 60 * 1000;
  }

  return Number(match[1]) * EXPIRY_TO_MS[match[2]];
}

export function login(req, res) {
  const { username, password } = req.body || {};

  if (
    username !== process.env.ADMIN_USERNAME ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({
      error: 'Invalid credentials',
    });
  }

  const token = jwt.sign(
    { role: 'owner' },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    }
  );

  const isProd = process.env.NODE_ENV === 'production';

  res.cookie(process.env.COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: expiresInToMs(
      process.env.JWT_EXPIRES_IN || '1d'
    ),
    path: '/',
  });

  return res.json({
    success: true,
  });
}

export function logout(req, res) {
  const isProd = process.env.NODE_ENV === 'production';

  res.clearCookie(process.env.COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  });

  return res.json({
    success: true,
  });
}