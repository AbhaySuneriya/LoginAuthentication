import mongoose from "mongoose";
import { db_name } from "../constants/dbname.js";


const connectDB = async () =>{
    try {
    
       const connectionInstance =  await mongoose.connect(`${process.env.MONGO_URI}/${db_name}`)
       console.log(`mongodb connected !! DB Host: ${connectionInstance.connection.host}`)
        
    } catch (error) {
        console.log("Mongo DB connection error : ", error.message)
        process.exit(1);
    }
}

export default connectDB;