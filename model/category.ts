import { Schema, model, models } from "mongoose";

interface ICategory {
  name: string;
  description: string;
  imageUrl: string;
}

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

const Category = models.Category || model<ICategory>("Category", categorySchema);

export default Category; 