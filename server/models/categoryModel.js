import { Schema, model } from 'mongoose';

const categorySchema = Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		description: {
			type: String,
			required: true,
			trim: true,
		},
		imageUrl: {
			type: String,
			required: true,
			trim: true,
		},
	},
	{ timestamps: true }
);

export default model('Category', categorySchema);
