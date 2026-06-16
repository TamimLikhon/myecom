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
			user.role = role || user.role;
			user = await user.save();
		} else {
			user = await new User({
				name,
				email,
				imageUrl: image,
				role: role || 'user',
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

export async function syncCookie(req, res) {
	try {
		const { token } = req.body;

		if (!token) {
			return res.status(400).json({ success: false, message: 'Token is required' });
		}

		res.cookie('Authorization', `Bearer ${token}`, {
			httpOnly: process.env.NODE_ENV === 'production',
			secure: process.env.NODE_ENV === 'production',
			path: '/',
			maxAge: 8 * 60 * 60 * 1000,
			sameSite: 'lax',
		});

		res.json({ success: true, synced: true });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function clearCookie(req, res) {
	try {
		res.cookie('Authorization', '', {
			httpOnly: process.env.NODE_ENV === 'production',
			secure: process.env.NODE_ENV === 'production',
			path: '/',
			maxAge: 0,
			sameSite: 'lax',
		});

		res.json({ success: true, cleared: true });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}
