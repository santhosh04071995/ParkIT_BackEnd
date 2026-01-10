import pkg from "bullmq";
const { Worker  } = pkg;
import IORedis from "ioredis";
import mongoose from "mongoose";

import bookingModel from "../model/bookingModel.js";
import ownerModel from "../model/ownerModel.js";

//MongoDB connection 
// 🔗 Connect to MongoDB (same URL as your main app)
await mongoose.connect("mongodb://127.0.0.1:27017/ParkIT", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
console.log("✅ MongoDB connected in worker");

// Redis connection
const connection = new IORedis({
  host: "127.0.0.1",
  port: 6379,
  maxRetriesPerRequest: null, // ✅ required by BullMQ
});


//Worker listens for jobs
const ownerWorker = new Worker(
  "ownerQueue",
  async (job) => {
    
   
    
    console.log('job', job.data)
    const { booking_id, owner_id} = job.data;
    console.log('booking_id', booking_id)
    if (job.name === "makeAvailable") {
        await bookingModel.findOneAndUpdate({_id:booking_id}, { status: 'Not Reserved' },{new:true});
        console.log(`booking model get into Not Reserverd`);
        await ownerModel.findOneAndUpdate({_id:owner_id},{status:'Not Reserved'},{ new: true })
        console.log(`owner model get into Not Reserverd`);
      }
    if(job.name === "advanceBook"){
        console.log('inside advancebook', booking_id)
      
        await bookingModel.findOneAndUpdate({_id:booking_id}, { status: 'Reserved' },{new:true});
       console.log(`booking model get into Reserverd`);
          await ownerModel.findOneAndUpdate({_id:owner_id},{status:'Reserved'},{ new: true })
        console.log(`owner model get into  Reserverd`);
    }

    
  },
  { connection }
);



	console.log("👷 Owner Worker is running...");