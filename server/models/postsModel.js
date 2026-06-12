import { Schema, model } from 'mongoose';

const postSchema = Schema(
	{
		title: {
			type: String,
			required: [true, 'title is required!'],
			trim: true,
		},
		description: {
			type: String,
			required: [true, 'description is required!'],
			trim: true,
		},
		userId: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		category: {
			type: String,
			required: [true, 'category is required!'],
			trim: true,
		},
		price: {
			type: number,
			required: [true, 'price is required!'],
			trim: true,
		},
		imageUrl: {
			type: Array,
			required: [true, 'ImageUrl is required!'],
			trim: true,
		},
	},
	{ timestamps: true }
);

export default model('Post', postSchema);
