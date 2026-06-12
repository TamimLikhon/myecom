const Joi = require('joi');

const createPostSchema = Joi.object({
	title: Joi.string().min(3).max(60).required(),
	description: Joi.string().min(3).max(600).required(),
	userId: Joi.string().required(),
	category: Joi.string().min(3).max(60).required(),
	imageUrl: Joi.array().items(Joi.string()).min(1).required(),
	price: Joi.number().min(0).max(1000000).required(),
});

module.exports = { createPostSchema };
