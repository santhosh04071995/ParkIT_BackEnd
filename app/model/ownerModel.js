import mongoose from "mongoose";
let ownerSchema = mongoose.Schema({
    uname:{
        type:String
    },
    mobile:{
        type:String
    },
    email:{
        type: String
    },
    pincode:{
        type: Number
    },
    amount:{
        type: Number
    } ,
    size:{
        type: String
    },
    security:{
        type: String
    } ,
    address:{
        type: String
    },
    addressData :{
        type: Number
    },


    latitude:{
        type:Number
    },
    longitude :{
        type:Number
    },
    
    image:{
        type:Array
    },
    status:{
        type:String,
        default: 'pending'
    },
    isAvailable: {
        type: Boolean, 
        default: true
    },
    rating:{
        type: Number,
        default : 5
    },
    
    amount:{
        type: Number,
        default:0
    },
    // totalSpots: {
    //     type: Number,
    //     default:1
    // },

    EVCharger: {
        type: String,
    },

    owner:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth'
    }   

},{timestamps: true})
let ownerModel = mongoose.model('owner',ownerSchema)
export default ownerModel