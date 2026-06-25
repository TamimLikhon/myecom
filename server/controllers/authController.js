import jwt from 'jsonwebtoken';
import User from '../models/usersModel.js';

export async function googleAuth(req, res) {
	try {
		const { name, email, image, mongoId, role } = req.body;

		if (!email) {
			return res
				.status(400)
				.json({ success: false, message: 'Email is required' });
		}

		let user = await User.findOne({ email });

		if (user) {
			user.name = name;
			user.imageUrl = image;
			user.role = role;
			user = await user.save();
		} else {
			user = await new User({
				name,
				email,
				imageUrl: image,
				role: role
			});
			user = await user.save();
		}

		const token = jwt.sign(
			{
				userId: user._id,
				email: user.email,
				role: user.role,
			},
			process.env.TOKEN_SECRET,
			{ expiresIn: '8h' }
		);

		res.json({ success: true, token, data: user });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}