import mongoose from "mongoose";
let userSchema = new mongoose.Schema({
    parkingSpot:{
        type:String
    },
    startTime:{
        type:Date
    },
    endTime:{
        type:Date
    },
    id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth'
    }    
},{timestamps:true})

let userModel = mongoose.model(user,userSchema)
export default userModel