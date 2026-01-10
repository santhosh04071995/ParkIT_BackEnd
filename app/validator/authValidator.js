import Joi from "joi";
let registerValidation = Joi.object({
    name:Joi.string().trim().min(4).max(16).required(),
    email:Joi.string().trim().email().required(),
    password: Joi.string().trim().required().min(8),
    role: Joi.string().trim().required()
})

let loginValidation = Joi.object({
    email:Joi.string().trim().email().required(),
    password: Joi.string().trim().required().min(8)
    
    
})
export { registerValidation, loginValidation};