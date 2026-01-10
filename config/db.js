
import mongoose from "mongoose";
export default  async function db(){
    try {
        await mongoose.connect(process.env.DB_URL) 
        console.log('DB is COnnected')   
    } catch (error) {
        console.log('error in connection DB', error)
        
    }
}