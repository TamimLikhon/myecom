import { Schema, model } from 'mongoose';


const inventorySchema = Schema(
  {
    name: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      unique: true,
    },
    description: {
      type: String,
      required: true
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
    quantity: {
      type: Number,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    specifications: [
      {
        name: String,
      },
    ],
  variants: [
      {
        name: String,
        price: Number,
        quantity: Number,
        imageUrl: String,
        storage: String,
        region: String, 
        message: String,
        color: String,
      },
    ],
  },
  {
    timestamps: true,
  }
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
