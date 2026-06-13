function requireSuperAdmin(req, res, next) {
	if (req.user.role !== 'superadmin') {
		return res.status(403).json({ success: false, message: 'Super Admin access required' });
	}
	next();
}

export default { requireSuperAdmin };
