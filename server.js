import http from 'http';
import { app } from './app.js';
import dotenv from 'dotenv';
import connectDB from './src/db/db.js';

dotenv.config();

const port = process.env.PORT || 8000

const server = http.createServer(app);

(async () => {
    try {
        await connectDB();
        console.log("MongoDB Connection is Here");
        server.listen(port, () => {
            console.log(`Server is running on port ${port}`)
        });
        server.on('error', (err) => {
            console.log("Server error: ", err);
        });
    } catch (error) {
        console.log("Failed to start the server: ", error);
        process.exit(1);
    }
})();