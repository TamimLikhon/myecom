function requireAdmin(req, res, next) {
	if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'superAdmin')) {
		return res.status(403).json({ success: false, message: 'Admin access required' });
	}
	next();
}

export default { requireAdmin };
