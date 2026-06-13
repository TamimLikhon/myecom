import { Schema, model, models } from "mongoose";

interface IInventory {
  productName: string;
  imageUrl: string;
  price: number;
  quantity: number;
  updatedBy: Schema.Types.ObjectId;
}

const inventorySchema = new Schema<IInventory>(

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

const Inventory = models.Inventory || model<IInventory>("Inventory", inventorySchema);

export default Inventory;
