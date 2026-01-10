import jwt from 'jsonwebtoken'
import bcryptjs from "bcryptjs"
import authModel from "../model/authModel.js"
import {registerValidation, loginValidation} from "../validator/authValidator.js"
let authController={}
authController.register= async (request,response)=> {
    //parse requestbody because of express.json()
     let mybody = request.body               
    console.log('request body', mybody)

    //validation through JOI
    let {error,value} = registerValidation.validate(mybody,{abortEarly:true})
    if(error){
        return response.status(400).json({error:error.details})
    }

    // duplicate email check
    let unique = await authModel.findOne({email:value.email})
    if(unique){
        return response.status(400).json({message: `User are already Registered`})
    }

    //bcrypt an password
    let salt = await bcryptjs.genSalt()
    let hash = await bcryptjs.hash(value.password,salt)
    //admin reference password
    value.original = value.password
    value.password = hash

    //first user making admin
    let count = await authModel.countDocuments()
    if(count == 0){
        value.role='admin'
    }
    
    let result = await authModel.create(value)
    return response.status(201).json({message: 'Registration successful, please login to continue.'})
}

authController.login=async(request,response)=> {
    console.log('hyundai')
    let body = request.body
    console.log('body',body)
    let {error,value} = loginValidation.validate(body,{abortEarly:true})
    if(error){
        console.log('error',error.details.message)
        return response.status(400).json({message: error.details[0].message})
    }
    //checking Emial is present or not
    let isAvailable = await authModel.findOne({email:value.email})
    if(!isAvailable){
        return response.status(404).json({message:`You are not Registered Yet`})
    }
    
    let passwordMatch = await bcryptjs.compare(value.password,isAvailable.password)
    if(!passwordMatch){
        return response.status(400).json({message:'Incorrect Password'} )
    }
    
    let tokenContain = {userID : isAvailable._id,userRole : isAvailable.role}            //token should conatian results _id
    //Generating token
    let mytoken = jwt.sign(tokenContain,process.env.JWT_SECRET,{expiresIn: '7d'})
    response.status(200).json({token: mytoken})   
}

authController.account = async(request,response)=>{
    try {
        
            let accountResponse = await authModel.findOne({_id:request.userID})
            return response.status(200).json(accountResponse)      
    } catch (error) {
        console.log('error in fetch accountb details',error)
    }
      
}

export default authController