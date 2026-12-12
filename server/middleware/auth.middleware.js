import { verifyToken } from '../utils/auth.js';

/**
 * Middleware untuk verifikasi JWT token
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Token tidak ditemukan'
      }
    });
  }

  const token = authHeader.substring(7);
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Token tidak valid atau sudah kadaluarsa'
      }
    });
  }

  // Attach user info ke request
  req.user = decoded;
  next();
}

/**
 * Middleware untuk verifikasi role owner
 */
export function ownerOnly(req, res, next) {
  if (req.user.role !== 'owner') {
    return res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Akses ditolak. Hanya pemilik yang bisa mengakses.'
      }
    });
  }
  next();
}

/**
 * Optional authentication - tidak wajib login tapi kalau ada token akan di-decode
 */
export function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    if (decoded) {
      req.user = decoded;
    }
  }
  
  next();
}
