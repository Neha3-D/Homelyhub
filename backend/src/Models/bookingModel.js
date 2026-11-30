// one booking = one stay
// user was who, property  was thst, date and how much

import mongoose from "mongoose";
import {Property} from "./PropertyModel.js";

const bookingSchema = new mongoose.Schema(
    {
        property : {
            type: mongoose.Schema.ObjectId,
            ref:"Property",
            required: [true, "Booking must belong to a property"]
        },
        user:{
            type : mongoose.Schema.ObjectId,
            ref:"User",
            required:[true, "Booking must belong to a user"]
        },
        price: {
            type: Number,
            required:[true, "booking must have price"]
        },
        createAt:{
            type:Date,
            default:Date.now()
        },
        paid:{
            type:Boolean,
            default: true
        },
        fromDate:{
            type:Date
        },
        toDate:{
            type:Date
        },
        guest:{
            type: Number
        },
        numberOfNights:{
            type:Number
        },

    },

       { timeStamps: true}
)

//  /^find/
// populate: booked by 234466633367

bookingSchema.pre(/^find/, function(){
    this.populate("user"); 
    this.populate({
        path:"property",
        select:"maximumGuest images propertyName address"
    })
})

const Booking = mongoose.model("Booking", bookingSchema);
export {Booking};