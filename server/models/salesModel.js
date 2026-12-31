import { Schema, model } from 'mongoose';

const salesSchema = Schema(
	{
		buyerName: {
			type: String,
			required: true,
		},
		buyernumber: {
			type: String,
			required: true,
		},
		buyerAddress: {
			type: String,
		},
        productId: {
            type: Schema.Types.ObjectId,
            ref: 'Inventory',
            required: true,
        },
		quantity: {
			type: Number,
			required: true,
		},
		price: {
			type: Number,
			required: true,
		},
        checkoutby: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
		selectedvarriant: {
            type: String,
        },
        transactionId: {
            type: String,
        },
	},
	{
		timestamps: true,
	}
);

export default model('Sales', salesSchema);
