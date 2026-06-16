import { Schema, model } from 'mongoose';

const subcategorySchema = Schema(
	{
        categoryId: {
            type: Schema.Types.ObjectId,
            ref: 'Category',
            required: true,
        },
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

export default model('Subcategory', subcategorySchema);
