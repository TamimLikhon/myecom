const { Schema, model } = require('mongoose');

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
			required: [true, 'imageUrl is required!'],
			trim: true,
		},
	},
	{ timestamps: true }
);

module.exports = model('Category', categorySchema);
