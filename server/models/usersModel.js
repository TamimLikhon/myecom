import { Schema, model } from 'mongoose';

const userSchema = Schema(
	{
		name: {
			type: String,
			required: true,
		},
		email: {
			type: String,
			required: true,
			unique: true,
		},
		imageUrl: {
			type: String,
		},
		role: {
			type: String,
			enum: ['user', 'moderator', 'admin', 'superadmin'],
			default: 'user',
		},
		location: {
			type: String,
		},
		phone: {
			type: String,
		},
		address: {
			type: String,
		},
		region: {
			type: String,
		},

		profileCompleted: {
			type: Boolean,
			default: false,
		},
	},
	{
		timestamps: true,
	}
);

export default model('User', userSchema);
