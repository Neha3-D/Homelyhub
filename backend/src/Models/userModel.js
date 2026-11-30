// user related finds
// mongoose, validator , bcrypt, node:crypto

import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcrypt";
import crypto from "node:crypto";

const userSchema = new mongoose.Schema(
    {
      name:{
        type:String,
        required: [true, "Please enter the name"],
        trim: true,
        maxlength: [50, "your name cannot be longerthan 50 characters"]
      },
      email:{
        type: String,
        required:[true, "Please enter your email"],
        unique:true,
        lowercase:true,
        trim: true,
        validate: [validator.isEmail, "please enter a valid email address"]
      },
      password:{
        type: String,
        required: [true, "Please enter password"],
        minlength:[6, "your paswword must be longerthan 6 characters"],
        select:false
      },
       passwordConfirm:{
        type: String,
        required: [true, "Please enter password"],
        validate: {
            validator: function (el) {
                return el === this.password
            },
            message: "Password are not the same!"
        },

    },
    phoneNumber:{
        type:String,
        required:true,
        unique:true,
        trim:true
    },
    role:{
        type:String,
        enum: ["user", "admin"],
        default: "user"
    },
    avatar:{
        url: {type: String},
        public_id:{type:String}
    },
    passwordChangedAt:{
        type:Date,
    },
    passwordResetToken:{type:String, select:false, index:true},
    passwordResetExpires:{type:Date, select: false}
   },
   {timesStamps:true}
)

// hiding secrets in response
userSchema.set("toJSON",{
    transform: function(doc,ret){
        delete ret.password;
        delete ret.passwordConfirm;
        delete ret.passwordResetToken;
        delete ret.passwordResetExpires;
        delete ret._v;
        return ret;
    }
})

// hashing the password
userSchema.pre("save", async function(){
    if(!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 12);
    this.passwordConfirm = undefined;
})

// login check
userSchema.methods.correctPassword = async function(
    candidatePassword, userPassword
){
    return await bcrypt.compare(candidatePassword, userPassword)
}

userSchema.methods.changedPasswordAfter = function (JWTTimeStamp){
    if(this.passwordChangedAt){
        const changedTimeStamp = parseInt(
            this.passwordChangedAt.getTime()/1000,
            10
        );
        return JWTTimeStamp > changedTimeStamp;
    }
    return false
}

// forgot password
userSchema.methods.changePasswordResetToken = function(){
    const resetToken = crypto.randomBytes(32).toString("hex")
    this.passwordResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    this.passwordResetExpires = Date.now() + 10 *60 * 1000;
    return resetToken;
}

const  User = mongoose.model("User", userSchema);
export {User};