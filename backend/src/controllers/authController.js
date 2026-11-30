import { User } from "../Models/userModel.js";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import imagekit from "../utils/ImagekitIO.js";
import { createSendToken, defaultAvatarUrl, filterObj} from "../utils/token.js"
import {sendMail, forgotPasswordMailGenContent} from "../utils/mail.js"

// signup
// take name, email, phone, password from body
//  no photo will be uploaded: use the initial picture
// User.create method saves it
// it logged them immediately 201(successfully done) => created
// if it fails , we will say whichever field is duplicated

const signup = async(req,res) =>{
    try{
        const newUser = await User.create({
            name: req.body.name,
            email: req.body.email,
            phoneNumber: req.body.phoneNumber,
            password: req.body.password,
            passwordConfirm: req.body.passwordConfirm,
            avatar:{url: req.body.avatar || defaultAvatarUrl(req.body.name)}
        });
    
        createSendToken(newUser, 201, res)
    }
    catch(error){
        const duplicateField = Object.keys(error.keyPattern || {})[0];
        const message = duplicateField ? `An account with that ${duplicateField} already exists`: error.message;
        res.status(400).json({message})
    }
}

// login=> check email and password, then give a token

const login = async(req,res)=>{
    try{
        const {email, password} = req.body;

        if(!email || !password) {
            throw new Error("Please Provide email and password")
        }

        const user = await User.findOne({email}).select("+password")

        if( !user || (await user.correctPassword(password, user.password)) === false){
            throw new Error("Incorrect email or password")
        }
        createSendToken(user, 200, res)
        }
        catch(error){
            res.status(401).json({status:"fail", message:error.message})
        }
}

// logout: throw the cookie away 

const logout =(req, res) =>{

    const cookieOptions ={
        expires: new Date(0),
        httpOnly:true,
        path:"/"
    };
    res.cookie("jwt", "loggedout", cookieOptions)

    res.status(200).json({
        status:"success",
        message:"Logged out successfully"
    })
}

// protect : the guard ; middleware

const protect = async(req,res,next)=>{
    try{

        // step1: find the token :it can come from two places
        let token;
        // place1 :the authorization header used by postman 
        // and mobile app. It looks like Bearer <token>
        // Bearer 

        if(
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer")
        ){
            // split on the space , [1] is the part after 'Bearer'
            token = req.headers.authorization.split(" ")[1];
            // place2: the cookies, which the browser sends by itself
        }else if(req.cookies.jwt && req.cookies.jwt !== "loggedout"){
            token = req.cookies.jwt
        }

        // step 2
        if(!token){
            throw new Error("You are not logged in!! Please login to access")
        }

        // step 3
        // verifies 2 jobs :
        // is the signature made with our secret if yes its not fake
        // has it expired?

        // step 4
        // token is real but the user still there?
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const currentUser = await User.findById(decoded.id);
        if(!currentUser){
            throw new Error("the user belonging to the token doesn't exist")
        }

        // step 5
        // old token must stop working
        // iat : issued_at ; when the token was made
        if(currentUser.changedPasswordAfter(decoded.iat)) {
            throw new Error("user recently changed the passwoprd, please :login")
        }

        // step 6
        // all checks are passed
        req.user = currentUser
        next();


    }catch(error){
        res.status(401).json({
            status:"fail",
            message: error.message
        })
    }
}

// update me:m change my name, phone, photo

const updateMe = async (req,res) =>{
    try{
        const filterBody = filterObj(req.body, "name", "phoneNumber", "avatar");

        const sentPhoto = req.body.avatar !== undefined && String(req.body.avatar).trim() !== "";

        const currentAvatar = (req.user.avatar && req.user.avatar.url) || "";
        const usingInitials =currentAvatar.includes("ui-avatars.com");

        if(sentPhoto){
            const uploadResponse = await imagekit.upload({
                file: req.body.avatar,
                fileName: `avatar_${Date.now()}.jpg`,
                folder:"avatars"
            });
            filterBody.avatar={
                public_id: uploadResponse.fileId,
                url: uploadResponse.url
            }
        }else if(
            req.body.avatar !== undefined || (filterBody.name && usingInitials)
        ){
            filterBody.avatar ={
                url: defaultAvatarUrl(filterBody.name || req.user.name)
            }
        }else {delete filterBody.avatar

        }

        const updateUser = await User.findByIdAndUpdate(req.user.id, filterBody,{
            returnDocument: 'after',
            runValidators:true,
        })
        res.status(200).json({
            status:"Success",
            data:{
                user: updateUser
            }
        })

    }catch(error){
        res.status(400).json({
            status:"Fail",
            message: error.message
        })
    }
}

// updatePassword
const updatePassword = async(req,res) =>{
    try{
        const user = await User.findById(req.user.id).select("+password")

        if(!(await user.correctPassword(req.body.passwordCurrent, user.password))){
            const authError = new Error("Your current password is wrong")
            authError.statusCode = 401;
            throw authError;
        }
        user.password = req.body.password;
        user.passwordConfirm = req.body.passwordConfirm;
    
        await user.save();

        createSendToken(user, 200, res)
    }
    catch(error){
        res.status(error.statusCode || 400).json({
            status:"fail",
            message:error.message
        })
    }
}

// forgot password
const forgotPassword  = async(req,res)=>{
    const genericResponse ={
        status:"success",
        message:"If that email is registerd, a reset link has been sent"
    };
    try{
        const user = await User.findOne({email: req.body.email});

        if(!user){
            return res.status(200).json(genericResponse)
        }
        const resetToken = user.createPasswordResetToken();

        await user.save({validateBeforeSave: false})

        const resetURL = `${process.env.ORIGIN_ACCESS_URL}/user/resetPassword/${resetToken}`

        try{
            await sendMail({
                email:user.email,
                subject:"Reset your Password (valid for 10 mins)",
                mailGenContent: forgotPasswordMailGenContent(user.name, resetURL)
            })
        }catch(mailError){
            const userWithToken = await User.findById(user._id).select(
                "+passwordResetToken +passwordResetExpires"
            );
            userWithToken.passwordResetToken = undefined;
            userWithToken.passwordResetExpires = undefined;
            await userWithToken.save({validateBeforeSave: false})
            throw mailError;
        }
        res.status(200).json(genericResponse);
    }
    catch(error){
        console.error("forgotPassword failed:", error);
        res.status(500).json({
            status:"fail",
            message:"Could not send the reset email, please try again"
        })
    }
}

// check function who is logged in
const check = async (req,res)=>{
    try{
        res.status(200).json({
            status:"success",
            message:"Logged In",
            user:req.user
        })
    }
    catch(error){
        res.status(400).json({
            status:"fail",
            message:"UnAuthorized"
        })
    }
}

// reset password : use the link from that email
const resetPassword = async (req,res) => {
    try{
        const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex")

        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires:{$get:Datwe.now()},
        }).select("+passwordResetToken +passwordResetExpires");

        if(!user){
            throw new Error("Token is invalid or expired")
        }

        ((user.password = req.body.password), (user.passwordConfirm = req.body.passwordConfirm));

        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;

        await user.save()
        createSendToken(user,200,res)

    }catch(error){
        res.status(400).json({status:"fail", error:error.message})
    }
}

export {signup, login, logout, updatePassword, protect, updateMe,forgotPassword, check, resetPassword}