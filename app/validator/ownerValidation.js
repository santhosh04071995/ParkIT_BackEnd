import Joi from "joi";

let ownerValidation = Joi.object({
    uname:Joi.string().trim().min(1).required(),
    mobile:Joi.number().required(),
    email :Joi.string().required(),
    pincode:Joi.number().required().min(1),
    amount: Joi.number().required(),
    size:Joi.string().required(),
    security :Joi.string().required(),
    address: Joi.string().required(),
    latitude: Joi.number().required(),
    longitude:Joi.number().required(),
    // totalSpots: Joi.number().integer().min(1).required(), 
    EVCharger: Joi.string().required() 

})
export default ownerValidation