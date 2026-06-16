import jwt from 'jsonwebtoken';

export function identifier(req, res, next) {
	let token;
	if (req.headers.client === 'not-browser') {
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
		const jwtVerified = jwt.verify(userToken, process.env.TOKEN_SECRET);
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
