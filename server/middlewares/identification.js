import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../utils/jwtSecret.js';

export function identifier(req, res, next) {
	let token;
	if (req.headers.authorization) {
		token = req.headers.authorization;
	} else if (req.headers.client === 'not-browser') {
		token = req.headers.authorization;
	} else {
		token = req.cookies['Authorization'];
	}

	if (!token) {
		return res.status(403).json({ success: false, message: 'Unauthorized' });
	}

	try {
		const userToken = token.split(' ')[1];
		const jwtVerified = jwt.verify(userToken, getJwtSecret());
		if (jwtVerified) {
			req.user = jwtVerified;
			return next();
		} else {
			return res.status(403).json({ success: false, message: 'Invalid token' });
		}
	} catch (error) {
		console.log(error);
		return res.status(403).json({ success: false, message: 'Invalid token' });
	}
}
