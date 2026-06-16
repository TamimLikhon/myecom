import { Schema, model, models } from "mongoose";

interface ISubcategory {
  categoryId: Schema.Types.ObjectId;
  name: string;
  description: string;
  imageUrl: string;
}

const subcategorySchema = new Schema<ISubcategory>(
  {
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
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

const Subcategory = models.Subcategory || model<ISubcategory>("Subcategory", subcategorySchema);

export default Subcategory; 