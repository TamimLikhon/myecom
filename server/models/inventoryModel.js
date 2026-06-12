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
		quantity: {
			type: Number,
			required: true,
		},
        updatedBy: {
            type: Schema.Types.ObjectId,
            ref: 'admin',
        }
	},
	{
		timestamps: true,
	}
);

export default model('Inventory', inventorySchema);
