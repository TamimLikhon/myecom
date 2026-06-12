import mongoose, { Schema, model, models } from "mongoose";

interface IProduct {
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string[];
  userId: mongoose.Types.ObjectId;
}

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'name is required!'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'description is required!'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'price is required!'],
    },
    category: {
      type: String,
      required: [true, 'category is required!'],
      trim: true,
    },
    imageUrl: {
      type: [String],
      required: [true, 'ImageUrl is required!'],
      trim: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

const Product = models?.Product || model<IProduct>("Product", productSchema);

export default Product;
