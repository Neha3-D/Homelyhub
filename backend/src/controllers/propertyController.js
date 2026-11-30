// the work behind the listings 
// it is going to do 4 5 jobs
// getproperty: show me this one house
// getProperties: how me all
// getUsersProperty: show me my rented house
// write description- AI

import {Property} from "../Models/PropertyModel.js"
import { APIFeatures } from "../utils/APIFeatures.js"
import imagekit from "../utils/ImagekitIO.js";

// GET ONE PROPERTY: detail page
// take the id from the address, find that one house
// send back to user
// https://.......
const getProperty = async (req, res) =>{
    try{
        const property = await Property.findById(req.params.id)

        res.status(200).json({
            status: "success",
            data: property
        })
    }catch(error){
        res.status(404).json({
            status: "fail",
            message: error.message
        })
    }
}

// GET ALL Properties
const getProperties = async (req, res)=>{
    try{
        const features = new APIFeatures(Property.find(), req.query).filter().search().paginate()

        const allProperties = await Property.find();
        const doc = await features.query;

        res.status(200).json({
            status: "Success",
            mo_of_responses: doc.length,
            all_properties: allProperties.length,
            data:doc
        })
    }catch(error){
        console.error("Error searching properties: ", error);
        res.status(500).json({error:"Internal server Error"})
    }
}

// createProperty
const createProperty = async (req,res)=>{
    try{
        const{
            propertyName,
            description,
            extraInfo,
            propertyType,
            roomType,
            maximumGuest,
            amenities,
            images,
            price,
            address,
            checkInTime,
            checkOutTime
        } = req.body;

        const uploadedImages = []

        for(const image of images){
            const result = await imagekit.upload({
                file:image.url,
                fileName:`property_${Date.now()}.jpg`,
                folder:"property_images"
            })
            uploadedImages.push({url:result.url, public_id:result.fileId});
        }

        // save the house
        const property = await Property.create({
            propertyName,
            description,
            extraInfo,
            propertyType,
            roomType,
            maximumGuest,
            amenities,
            images: uploadedImages,
            price,
            address,
            checkInTime,
            checkOutTime,
            userId: req.user.id
        })
        res.status(200).json({status:"success", data:{data:property}})

    }catch(error){
        console.error("Error adding properties:", error);
        res.status(404).json({status:"fail", message:error.message})
    }
}

// getuserProperties
const getUsersProperties = async (req,res) =>{
    try{
        const userId = req.user_id;
        // find(not findbyid) becoz user may own many houses
        const property = await Property.find({userId})
        res.status(200).json({
            status:"success",
            data:property,
        })
    }catch(error){
        res.status(404).json({status:"fail", message: error.message})
    }
}
export {
    getProperty,
    getProperties,
    createProperty,
    getUsersProperties,
};