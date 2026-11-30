// creat


import express from "express";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import { propertyRouter } from "./routes/propertyRouter.js";
import { userRouter } from "./routes/userRoutes.js";
import { bookingRouter } from "./routes/bookingRouter.js";
import cors from "cors"
import cookieParser from "cookie-parser";
import { tripRouter } from "./routes/tripRouter.js";

dotenv.config();

const app = express();

const port = process.env.PORT || 8080;

app.use(express.json());
app.use(express.json({limit:"100mb"}))
app.use(express.urlencoded({limit:"100mb", extended:true}))
app.use(cookieParser());

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://homelyhubweb.netlify.app"
  ],
  credentials: true
}));

connectDB();

app.get("/", (req, res) => {
    res.send("Homelyhub server is running");
})

app.use("/api/v1/rent/listing", propertyRouter)
app.use("/api/v1/rent/user", userRouter)
app.use("/api/v1/rent/user/booking",bookingRouter)
app.use("/api/v1/rent/trip", tripRouter)

app.listen(port, () => {
        console.log(`App running on port: ${port}`);
    })


