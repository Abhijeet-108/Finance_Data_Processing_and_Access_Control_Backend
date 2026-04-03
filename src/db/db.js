import mongoose from "mongoose";

const connectDB = async() => {
    try{
        const connection = await mongoose.connect(`${process.env.DB_CONNECT}`);
        console.log(`\n MongoDb Connected !! DB Host: ${connection.connection.host}`)
    }catch(error){
        console.log("MONGODB connection error", error);
        process.exit(1);
    }
}

export default connectDB;