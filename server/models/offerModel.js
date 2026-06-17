import { Schema, model } from 'mongoose';

const offerSchema = Schema(
	{
		productId: {
			type: Schema.Types.ObjectId,
			ref: 'Inventory',
		},
		categoryId: {
			type: Schema.Types.ObjectId,
			ref: 'Category',
		},
		subcategoryId: {
			type: Schema.Types.ObjectId,
			ref: 'Subcategory',
		},
		offerName: {
			type: String,
			required: true,
		},
		discountPercentage: {
			type: Number,
			required: true,
		},
		offerstartDate: {
			type: Date,
			required: true,
		},
		offerendDate: {
			type: Date,
			required: true,
		},
	},
	{ timestamps: true }
);

export default model('Offer', offerSchema);
