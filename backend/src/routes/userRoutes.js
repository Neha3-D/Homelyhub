import express from "express";
import {signup, login, logout, updatePassword, protect, updateMe, forgotPassword, 
    check, resetPassword} from "../controllers/authController.js"
 
import {
    createProperty,
    getUsersProperties
} from "../controllers/propertyController.js";    

const userRouter = express.Router();

userRouter.route("/signup").post(signup);
userRouter.route("/login").post(login);
userRouter.route("/logout").get(protect, logout);
userRouter.route("/updateMe").patch(protect, updateMe);
userRouter.route("/me").get(protect, check);
userRouter.route("/updateMyPassword").patch(protect,updatePassword);
userRouter.route("/forgotPassword").post(protect, forgotPassword);
userRouter.route("/resetPassword/:token").patch(resetPassword);
userRouter.route("/newAccommodation").post(protect, createProperty);
userRouter.route("/myAccommodation").get(protect, getUsersProperties)

export{userRouter};