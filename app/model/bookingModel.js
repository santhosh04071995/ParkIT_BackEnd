import mongoose from "mongoose";
let bookSchema = new mongoose.Schema({
    spotId :{
            type: mongoose.Schema.Types.ObjectId,
            ref:'owner'
    },
    ownerId:{
        type: mongoose.Schema.Types.ObjectId,
                ref: 'owner'
    },
    userId:{
        type: mongoose.Schema.Types.ObjectId,
                ref: 'user'
    },
    booking_starttime:{
        type:Date,
    },
    booking_endtime:{
        type:Date,
    },
    status:{
        type:String,
    }
},{timestamps:true})
    
let bookingModel = mongoose.model('booking',bookSchema)
export default bookingModel;