// the shape of one house on the site

// what do i need to know about house to put it on the site? fields
// name, description => what to show
// type, room type => House or flat.... room or whole....
// amenities => wifi, parking.....
// photoes => at least 6
// price per night =>price
// address => city search
// dates already booked => so we do not show it twice
// who ows it => which user added it

// sea view villa =>sea-view-villa (web address) : slugify

import mongoose from "mongoose";
import slugify from "slugify";

const propertySchema = new mongoose.Schema({
    propertyName: {
      type: String,
      required: [true, "Please enter your property name"]
    },
    description:{
      type: String,
      required: [true, "Please enter your description"]
    },
    extraInfo:{
      type: String,
      default: "-check-in time is 1pm & Check-out time is 10am. Early check-in or late check-out is permitted based on availability"
    },

    propertyType:{
        type: String,
        enum: ["house", "flat", "guest-house", "hotel"],
        default:"house"
    },
    roomType:{
        type: String,
        enum: ["Anytype", "entire-home", "room"],
        default:"Anytype"
    },
    maximumGuest:{
        type: Number,
        required: [true," Please give the max no of guest that can occupy"]
    },
    amenities:[
        {
            name:{
                type:String,
                required:true,
                enum:["wifi", "kitchen", "AC", "Washing Machine", "TV", "Pool", "Free Parking"],
            },
            icon:{
                type:String,
                required:true
            }
        }
    ],
    images:{
        type:[
            {
                public_id:{
                    type:String
                },
                url:{
                    type:String,
                    required:true
                }
             }
        ],
    validate:{
        validator:function(arr){
            return arr.length >=6
        },
        message:"The images array must contain at least 5 images"
     }
    },
    price:{
        type:Number,
        required:[true,"Please enter the price per night value"]
    },
    address:{
        area: String,
        city: String,
        state: String,
        pincode: Number
    },
    currentBookings:[
        {
           bookingId:  {
            type: mongoose.Schema.Types.ObjectId,
            ref:"Booking"
           },
           fromDate:Date,
           toDate:Date,
           userId:{
            type: mongoose.Schema.Types.ObjectId,
            ref:"User"
           }
    }
],
  
userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    slug: String,
    checkInTime:{
        type: String,
        default: "11:00"
    },
    checkOutTime:{
        type:String,
        default: "13:00"
    }
})

// 1: Sea view villa --> sea-view-villa

propertySchema.pre("save", function (next){
    this.slug = slugify(this.propertyName,{lower : true}); 
    next()
})

// search
// 2. New Delhi => newdelhi
propertySchema.pre("save", function(next){
    this.address.city = this.address.city.toLowerCase().replaceAll(" ","");
    next()
})

const Property = mongoose.models.Property || mongoose.model("Property", propertySchema);

export{Property};