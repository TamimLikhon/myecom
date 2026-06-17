import { Schema, model } from 'mongoose';

const specificationSchema = Schema(
  {
    name: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const colorImageSchema = Schema(
  {
    color: { type: String, required: true },
    urls: { type: [String], default: [] },
  },
  { _id: false }
);

const inventorySchema = Schema(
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
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    subcategory: {
      type: Schema.Types.ObjectId,
      ref: 'Subcategory',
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

export default model('Inventory', inventorySchema);
