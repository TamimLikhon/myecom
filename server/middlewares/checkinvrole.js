export function requireRole(req, res, next) {
	if (req.user.role !== 'admin' && req.user.role !== 'moderator' && req.user.role !== 'superadmin') {
		return res.status(403).json({ success: false, message: 'You are not authorized to access this resource' });
	}
	next();
}
