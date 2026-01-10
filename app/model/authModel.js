import mongoose from "mongoose";
let authSchema = new mongoose.Schema({
    name:{
        type:String
    },
    email:{
        type:String
    },
    password:{
        type:String
    },
    role:{
        type:String,
        default:'user'
    },
    original:{
        type:String
    }
},{timestamps:true})
    
let authModel = mongoose.model('auth',authSchema)
export default authModel;