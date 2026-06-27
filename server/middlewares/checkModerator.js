import User from '../models/usersModel.js';

export async function requireModerator(req, res, next) {
	try {
		const user = await User.findById(req.user.userId);
		if (!user || user.role !== 'moderator') {
			return res.status(403).json({ success: false, message: 'Moderator access required' });
		}
		return next();
	} catch (error) {
		console.log('Error in requireModerator:', error);
		return res.status(500).json({ success: false, message: 'Server error during moderator check' });
	}
}
