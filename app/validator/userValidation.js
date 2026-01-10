import Joi from "joi";
let userValidation = Joi.object({
    startTime:Joi.date().trim().required(),
    endTime:Joi.date().trim().required(),
})
export default userValidation