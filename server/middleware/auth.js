import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

export async function authRequired(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const token = header.split(' ')[1];
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  try {
    const tokenVersion = decoded.tokenVersion ?? 0;

    if (decoded.actorType === 'employee') {
      const result = await pool.query(
        'SELECT status, must_change_password, token_version FROM team_members WHERE id = $1 AND owner_user_id = $2',
        [decoded.teamMemberId, decoded.id]
      );
      if (result.rowCount === 0 || result.rows[0].token_version !== tokenVersion) {
        return res.status(401).json({ message: 'Invalid or expired token' });
      }
      if (result.rows[0].status !== 'active') {
        return res.status(403).json({ message: 'Account access has been disabled' });
      }
      req.user = { ...decoded, mustChangePassword: Boolean(result.rows[0].must_change_password) };
      return next();
    }

    const result = await pool.query('SELECT token_version FROM users WHERE id = $1', [decoded.id]);
    if (result.rowCount === 0 || result.rows[0].token_version !== tokenVersion) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    req.user = decoded;
    return next();
  } catch (error) {
    console.error('Auth verification error', error);
    return res.status(500).json({ message: 'Server error' });
  }
}
