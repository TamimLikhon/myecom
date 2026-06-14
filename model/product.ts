import mongoose, { Schema, model, models } from "mongoose";

interface IProduct {
  title: string;
  description: string;
  price: number;
  imageUrl: string[];
  category: Schema.Types.ObjectId;
}

const productSchema = new Schema<IProduct>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    imageUrl: {
      type: [String],
      required: true,
      trim: true,
    }
  },
  { timestamps: true }
);

const Product = models.Product || model<IProduct>("Product", productSchema);

export default Product;
