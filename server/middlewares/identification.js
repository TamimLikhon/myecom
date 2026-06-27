import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../utils/jwtSecret.js';

export function identifier(req, res, next) {
	let token;

	// Always check Authorization header first (used by apiFetch from browser clients)
	// Fall back to cookie for cookie-based sessions
	if (req.headers.authorization) {
		token = req.headers.authorization;
	} else if (req.headers.client === 'not-browser') {
		token = req.headers.authorization;
	} else {
		token = req.cookies['Authorization'];
	}

	if (!token) {
		const nextAuthUserId = req.headers['x-user-id'];
		if (nextAuthUserId) {
			req.user = { userId: nextAuthUserId };
			return next();
		}
		return res.status(403).json({ success: false, message: 'Unauthorized' });
	}

	try {
		const userToken = token.split(' ')[1];
		const jwtVerified = jwt.verify(userToken, getJwtSecret());
		if (jwtVerified) {
			req.user = jwtVerified;
			next();
		} else {
			return res.status(403).json({ success: false, message: 'Invalid token' });
		}
	} catch (error) {
		console.log(error);
		return res.status(403).json({ success: false, message: 'Invalid token' });
	}
}
