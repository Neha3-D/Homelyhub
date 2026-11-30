// models : Booking, property: book dates , dates are now taken

import { Booking } from "../Models/bookingModel.js";
import {Property} from "../Models/PropertyModel.js";

// createOrder
const createOrder = async(req,res) =>{

    const{amount, propertyId, fromDate, toDate, guests} = req.body;
    
    const orderId = "order_" + Date.now()

    res.json({
        success:true,
        message:"Order created Successfully",
        orderId,
        amount,
        propertyId,
        fromDate,
        toDate,
        guests
    })
}

// verify payment: save the booking, those house are booked for that that dates
const verifyPayment = async (req,res) =>{

    const {orderId, bookingDetails, forceStatus} = req.body;

    if(forceStatus === "success"){
        const paymentId = "pay_" + Date.now()
    

    // 1. save the booking

    const newBooking = await Booking.create({
        user: req.user._id,
        property:bookingDetails.propertyId,
        price:bookingDetails.price,
        fromDate:bookingDetails.fromDate,
        toDate:bookingDetails.toDate, 
        guests:bookingDetails.guests,
        numberOfNights:bookingDetails.numberOfNigths,
        paid:true
    })

    // 2. those house are booked for that days and that dates are taken
    const updateProperty = await Property.findByIdAndUpdate(
        bookingDetails.propertyId,
        {
            $push:{
                currentBookings:{
                    bookingId:newBooking._id,
                    fromDate:bookingDetails.fromDate,
                    toDate:bookingDetails.toDate,
                    userId: req.user._id
                },
            },
        },
        {new:true}
    );
    res.json({
        success:true,
        message:"Payment successful, Booking confirmed!!",
        paymentId,
        orderId,
        booking: newBooking
    });
    
}
else{
    res.status(400).json({
        success:false,
        message:"Payment failed 1 Please try again.",
        orderId
    })
}

}

// see your bookings => getUserBookings
const getUserBookings = async(req,res)=>{
    try{
        const bookings = await Booking.find({user:req.user._id});
        res.status(200).json({
            status:"success",
            data:{
                bookings
            }
        })
    }catch(error){
        res.status(401).json({
            status:"fail",
            message: error.message
        })
    }
}

//Details of any booking get one bookings
// Details of any booking (get one booking)
const getBookingDetails = async (req, res) => {
    try {
        const bookings = await Booking.findById(req.params.bookingId);

        res.status(200).json({
            status: "success",
            data: {
                bookings
            }
        });

    } 
    catch (error) {
        res.status(401).json({
            status: "fail",
            message: error.message
        });
    }
};
export {createOrder, verifyPayment, getUserBookings, getBookingDetails};
