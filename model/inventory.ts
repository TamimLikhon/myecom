import { Schema, model, models } from "mongoose";

interface IColorImage {
  color: string;
  urls: string[];
}

interface IInventory {
  productName: string;
  slug: string;
  description: string;
  shortDescription: string;
  imageUrl: string;
  model: string;
  price: number;
  quantity: number;
  category: Schema.Types.ObjectId;
  subcategory?: Schema.Types.ObjectId;
  updatedBy: Schema.Types.ObjectId;
  parentProduct?: Schema.Types.ObjectId;
  isParent: boolean;
  variationAttributes: Record<string, string>;
  specifications: { name: string; value: string }[];
  colorImages: IColorImage[];
  regions: string[];
  storages: string[];
}

const specificationSchema = new Schema(
  {
    name: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const colorImageSchema = new Schema(
  {
    color: { type: String, required: true },
    urls: { type: [String], default: [] },
  },
  { _id: false }
);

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
      sparse: true,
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
    model: {
      type: String,
      default: '',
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
    parentProduct: {
      type: Schema.Types.ObjectId,
      ref: 'Inventory',
      default: null,
      index: true,
    },
    isParent: {
      type: Boolean,
      default: false,
    },
    variationAttributes: {
      type: Map,
      of: String,
      default: {},
    },
    specifications: {
      type: [specificationSchema],
      default: [],
    },
    colorImages: {
      type: [colorImageSchema],
      default: [],
    },
    regions: {
      type: [String],
      default: [],
    },
    storages: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

inventorySchema.pre('save', async function () {
  if (!this.isParent && this.parentProduct) return;
  if (this.isModified('productName') || this.isModified('isParent')) {
    this.slug = this.productName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
});

const Inventory = models.Inventory || model<IInventory>("Inventory", inventorySchema);

export default Inventory;
