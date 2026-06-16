import { Schema, model } from 'mongoose';

const compareSchema = new Schema(
	{
		userId: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		productIds: [
			{
				type: Schema.Types.ObjectId,
				ref: 'Inventory',
			},
		],
	},
	{ timestamps: true }
);

export default model('Compare', compareSchema);
