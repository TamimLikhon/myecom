import { Schema, model } from 'mongoose';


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
      index: true,
    },
    description: {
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
    price: {
      type: Number
    },
    quantity: {
      type: Number,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    variantstatus: {
      type: Boolean,
      default: false,
    },
    specifications: [
      {
        name: String,
        value: String,
      },
    ],
    imageUrl: {
      type: String,
    },
  variants: [
      {
        name: String,
        price: Number,
        quantity: Number,
        imageUrl: String,
        storage: String,
        message: String,
        color: String,
      },
    ]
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


export default model('Inventory', inventorySchema);
