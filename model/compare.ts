import { Schema, model, models } from "mongoose";

interface ICompare {
  userId: Schema.Types.ObjectId;
  productIds: Schema.Types.ObjectId[];
}

const compareSchema = new Schema<ICompare>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        productIds: [
            {
                type: Schema.Types.ObjectId,
                ref: 'Product',
            },
        ],
    },
    { timestamps: true }
);

const Compare = models.Compare || model<ICompare>("Compare", compareSchema);

export default Compare;