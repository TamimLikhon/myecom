import { Schema, model } from 'mongoose';

const inventorySchema = Schema(
	{
		productId: {
			type: Schema.Types.ObjectId,
			ref: 'Product',
			required: true,
		},
		categoryId: {
			type: Schema.Types.ObjectId,
			ref: 'Category',
			required: true,
		},
		productName: {
			type: String,
			required: true,
		},
		imageUrl: {
			type: String,
		},
		price: {
			type: Number,
			required: true,
		},
		quantity: {
			type: Number,
			required: true,
		},
        updatedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        }
	},
	{
		timestamps: true,
	}
);

export default model('Inventory', inventorySchema);
