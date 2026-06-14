import { Schema, model } from 'mongoose';

const productSchema = Schema(
	{
		title: {
			type: String,
			required: true,
			trim: true,
		},
		description: {
			type: String,
			required: true,
			trim: true,
		},
	 category: {
			type: Schema.Types.ObjectId,
			ref: 'Category',
			required: true,
		},
		price: {
			type: Number,
			required: true,
		},
		imageUrl: {
			type: [String],
			required: true,
		},
	},
	{ timestamps: true }
);

export default model('Product', productSchema);
