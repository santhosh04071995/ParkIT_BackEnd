// app/queues/ownerQueue.js
import pkg from "bullmq";
import IORedis from "ioredis";

const { Queue } = pkg;

//conection to rediser server 
const connection = new IORedis({
  host: "127.0.0.1",
  // 6379
  port: 6379,
  maxRetriesPerRequest: null, 
});

//after connecting, create a queue named as ownerQueue in side redis
const ownerQueue = new Queue("ownerQueue", { connection });
 
console.log("✅ ownerQueue initialized successfully (BullMQ v5+)");

export default ownerQueue;
