import {Property} from "../Models/PropertyModel.js";
import { planTrip } from "../ai/tripPlanner.js";

const cleanCity = (text) => text.toLowerCase().replaceAll(" ", "")

const createTripPlan = async(req, res) =>{
    try{
        const {destination, budget, days, people, interests} = req.body;

        if(!destination || !budget || !days || !people ){
            return res.status(400).json({
                status:"fail",
                message:"please fill in destination, budget, days, people, interests"
            })
        }

        const plan = await planTrip({
            destination, 
            budget, 
            days, 
            people, 
            interests: interests || []
        })

        const perNight = Number(budget) /Number(days);
        const city = cleanCity(destination);

        const properties = await Property.find({
            $or:[
                {"address.city": city},
                {"address.state": city},
                {"address.area": city},
            ],
            price : {$lte : perNight},
            maximumGuest:{$gte: Number(people)} 
        }).limit(6);

        res.status(200).json({
            status:"success",
            data:{plan, properties, perNight}
        })

    }catch(error){
        console.error("Trip plan failed: ", error);
        res.status(500).json({
            status:"fail",
            message: "Could not create a trip plan, please try again later"
        })
    }
}
export {createTripPlan};