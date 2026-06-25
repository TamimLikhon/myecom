import Offer from '../models/offerModel.js';
import Inventory from '../models/inventoryModel.js';
import Joi from 'joi';

const offerCreateSchema = Joi.object({
	offerName: Joi.string().min(2).max(100).required(),
	discountPercentage: Joi.number().min(0).max(100).required(),
	offerstartDate: Joi.date().required(),
	offerendDate: Joi.date().greater(Joi.ref('offerstartDate')).required(),
	categoryId: Joi.string(),
	subcategoryId: Joi.string(),
	productId: Joi.string()
})

const offerUpdateSchema = Joi.object({
	offerName: Joi.string().min(2).max(100).required(),
	discountPercentage: Joi.number().min(0).max(100).required(),
	offerstartDate: Joi.date().required(),
	offerendDate: Joi.date().greater(Joi.ref('offerstartDate')).required(),
	categoryId: Joi.string(),
	subcategoryId: Joi.string(),
	productId: Joi.string(),
});
//rewrite