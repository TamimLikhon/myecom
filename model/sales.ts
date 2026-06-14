import { Schema, model, models } from "mongoose";

interface ISales {
  buyerName: string;
  buyernumber: number;
  productId: Schema.Types.ObjectId;
  quantity: number;
  price: number;
  checkoutby: Schema.Types.ObjectId;
}

const salesSchema = new Schema<ISales>(

	{
		buyerName: {
			type: String,
			required: true,
		},
		buyernumber: {
			type: Number,
			required: true,
		},
        productId: {
            type: Schema.Types.ObjectId,
            ref: 'Product',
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
            required: true

        }
	},
	{   
		timestamps: true,
	}
);

const Sales = models.Sales || model<ISales>("Sales", salesSchema);

export default Sales; 