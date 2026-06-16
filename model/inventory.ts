import { Schema, model, models } from "mongoose";

interface IInventory {
  productName: string;
  slug: string;
  description: string;
  shortDescription: string;
  imageUrl: string;
  price: number;
  quantity: number;
  category: Schema.Types.ObjectId;
  subcategory?: Schema.Types.ObjectId;
  updatedBy: Schema.Types.ObjectId;
}

const inventorySchema = new Schema<IInventory>(
  {
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      index: true,
    },
    description: {
      type: String,
      default: '',
    },
    shortDescription: {
      type: String,
      default: '',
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
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    subcategory: {
      type: Schema.Types.ObjectId,
      ref: 'Subcategory',
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

inventorySchema.pre('save', async function () {
  if (this.isModified('productName')) {
    this.slug = this.productName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
});

const Inventory = models.Inventory || model<IInventory>("Inventory", inventorySchema);

export default Inventory;
