import { Schema, model } from 'mongoose';

const inventorySchema = Schema(
	{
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
        }
	},
	{
		timestamps: true,
	}
);

export default model('Inventory', inventorySchema);
