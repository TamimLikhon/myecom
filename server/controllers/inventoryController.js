import Inventory from '../models/inventoryModel.js';
import Offer from '../models/offerModel.js';
import Joi from 'joi';

const inventoryCreateSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  category: Joi.string().required(),
  subcategory: Joi.string(),
  quantity: Joi.number().min(0),
  specifications: Joi.array().items(),
  variants: Joi.array().items(
    Joi.object({
      name: Joi.string(),
      color: Joi.string(),
      storage: Joi.string(),
      price: Joi.number().min(0).required(),
      quantity: Joi.number().min(0).required(),
      imageUrl: Joi.string().allow(''),
      region: Joi.string().min(2).max(6).required(),
      message: Joi.string()
    })
  )
});

const inventoryUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  category: Joi.string().required(),
  subcategory: Joi.string(),
  quantity: Joi.number().min(0),
  specifications: Joi.array().items(),
  variants: Joi.array().items(
    Joi.object({
      name: Joi.string(),
      color: Joi.string(),
      storage: Joi.string(),
      price: Joi.number().min(0).required(),
      quantity: Joi.number().min(0).required(),
      imageUrl: Joi.string().allow(''),
      region: Joi.string().min(2).max(6).required(),
      message: Joi.string()
    })
  )
});
//write again