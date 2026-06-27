import jwt from 'jsonwebtoken';
import User from '../models/usersModel.js';
import { getJwtSecret } from '../utils/jwtSecret.js';

export async function googleAuth(req, res) {
	try {
		const { name, email, image, role } = req.body;

		if (!email) {
			return res
				.status(400)
				.json({ success: false, message: 'Email is required' });
		}

		let user = await User.findOne({ email });

		if (user) {
			user.name = name;
			user.imageUrl = image;
			// Only update the role from the provider if it's explicitly elevated (not the default 'user').
			// Otherwise, doing user.role = role will downgrade an 'admin' back to a 'user' on every login.
			if (role && role !== 'user') {
				user.role = role;
			}
			user = await user.save();
		} else {
			user = await new User({
				name,
				email,
				imageUrl: image,
				role: role || 'user'
			});
			user = await user.save();
		}

		const token = jwt.sign(
			{
				userId: user._id,
				email: user.email,
				role: user.role,
			},
			getJwtSecret(),
			{ expiresIn: '8h' }
		);

		res.json({ success: true, token, data: user });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}
