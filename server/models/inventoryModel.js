import { Schema, model } from 'mongoose';

const inventorySchema = new Schema(
  {
    name:        { type: String, required: true },
    slug:        { type: String, unique: true },
    description: { type: String, required: true },
    brand:       String,

    category:    { type: Schema.Types.ObjectId, ref: 'Category',    required: true },
    subcategory: { type: Schema.Types.ObjectId, ref: 'Subcategory' },

    specifications: [{ key: String, value: String, _id: false }],
    hasVariants: { type: Boolean, default: false },
    basePrice: Number,
    salePrice: Number,
    quantity:  { type: Number, default: 0 },
    imageUrl:  {
      type: String,
    },

    variants: [
      {
        name: { type: String, required: true },
        attributes: [{ key: String, value: String, _id: false }],
        price:     { type: Number, required: true },
        salePrice: Number,
        quantity:  { type: Number, required: true, default: 0 },
        imageUrl:   {
          type: String,
        }
      },
    ],
  },
  { timestamps: true }
);

inventorySchema.pre('save', async function () {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
});

export default model('Inventory', inventorySchema);