import { Schema, model, models } from "mongoose";

interface IInventory {
  productName: string;
  slug?: string;
  description: string;
  category: Schema.Types.ObjectId;
  subcategory?: Schema.Types.ObjectId;
  price: number;
  quantity: number;
  updatedBy: Schema.Types.ObjectId;
  variantstatus: boolean;
  imageUrl: string;
  specifications: { name: string; value: string }[];
  variants?: {
    name: string;
    price: number;
    quantity: number;
    imageUrl: string;
    storage: string;
    color: string;
    message: string;
  }[];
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
      imageUrl: {
        type: String,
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
    variants: [
        {
          name: String,
          price: Number,
          quantity: Number,
          imageUrl: String,
          storage: String,
          color: String,
          message: String,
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

const Inventory = models.Inventory || model<IInventory>("Inventory", inventorySchema);

export default Inventory;
