const { Schema, model } = require('mongoose');

const productSchema = Schema(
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
			type: Number,
			required: [true, 'price is required!'],
		},
		imageUrl: {
			type: [String],
			required: [true, 'ImageUrl is required!'],
		},
	},
	{ timestamps: true }
);

module.exports = model('Post', productSchema);
