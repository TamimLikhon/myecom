import { Schema, model } from 'mongoose';

const productSchema = Schema(
	{
		title: {
			type: String,
			required: true,
			trim: true,
		},
		slug: {
			type: String,
			unique: true,
			index: true,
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

productSchema.pre('save', async function () {
	if (this.isModified('title')) {
		this.slug = this.title
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/(^-|-$)/g, '');
	}
});

export default model('Product', productSchema);
