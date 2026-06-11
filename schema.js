// Validate incoming data before saving it to the database

const Joi = require("joi");

// Listing Validation
const listingSchema = Joi.object({
    listing : Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        image: Joi.string().uri().allow(null, ""),
        price: Joi.number().required().min(0),
        location: Joi.string().required(),  
        country: Joi.string().required(), 
        category: Joi.string().default("Other").valid(
        "Room",
        "City",
        "Mountain",
        "Pool",
        "Beach",
        "Lakefront",
        "Camping",
        "Farm",
        "Dome",
        "Boat",
        "Other").required()
    }).required()
});

// Reviews Validation
const reviewSchema = Joi.object({
    review : Joi.object({
        rating: Joi.number().required().min(1).max(5),
        comment: Joi.string().required()
    }).required()
});

module.exports.listingSchema = listingSchema;
module.exports.reviewSchema = reviewSchema;