import { Schema, model } from 'mongoose';

const categorySchema = Schema(
	{
		name: {
			type: String,
			required: [true, 'name is required!'],
			trim: true,
		},
		description: {
			type: String,
			required: [true, 'description is required!'],
			trim: true,
		},
		imageUrl: {
			type: String,
			required: [true, 'ImageUrl is required!'],
			trim: true,
		},
	},
	{ timestamps: true }
);

export default model('Category', categorySchema);
