import User from '../models/usersModel.js';

export async function requireAdmin(req, res, next) {
	try {
		const user = await User.findById(req.user.userId);
		if (!user || user.role !== 'admin') {
			return res.status(403).json({ success: false, message: 'Admin access required' });
		}
		return next();
	} catch (error) {
		console.log('Error in requireAdmin:', error);
		return res.status(500).json({ success: false, message: 'Server error during admin check' });
	}
}
