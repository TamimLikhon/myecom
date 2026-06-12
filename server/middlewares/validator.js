import { object, string, number } from 'joi';

export const createPostSchema = object({
	title: string().min(3).max(60).required(),
	description: string().min(3).max(600).required(),
	userId: string().required(),
	category: Joi.string().min(3).max(60).required(),
	imageUrl:Joi.string().min(3).max(150).required(),
	price: Joi.number().min(0).max(1000000).required(true)
});
