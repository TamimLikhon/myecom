import { Schema, models, model } from 'mongoose';

interface offer {
    productId: Schema.Types.ObjectId;
    categoryId: Schema.Types.ObjectId;
    subcategoryId: Schema.Types.ObjectId;
    offerName: string;
    discountPercentage: number;
    offerstartDate: Date;
    offerendDate: Date;
}

const offerSchema =  new Schema<offer>(
    {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Inventory',
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
    },
    subcategoryId: {
      type: Schema.Types.ObjectId,
        ref: 'Subcategory',
    },
    offerName: {
      type: String,
      required: true,
    },
    discountPercentage: {
      type: Number,
      required: true,
    },
    offerstartDate: {
      type: Date,
      required: true,
    },
    offerendDate: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Offer = models.Offer || model<offer>('Offer', offerSchema);

export default Offer;
