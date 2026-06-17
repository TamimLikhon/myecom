import { Schema, model } from 'mongoose';


const cartSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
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
        selectedColor: {
            type: String,
            default: '',
        },
        selectedStorage: {
            type: String,
            default: '',
        },
        selectedRegion: {
            type: String,
            default: '',
        },
    },
    { timestamps: true }
);

export default model('Cart', cartSchema);
