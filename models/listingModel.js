const mongoose = require("mongoose");
const Review = require("./reviewModel.js");
const { Point } = require("maplibre-gl");
const { type } = require("node:os");
const Schema = mongoose.Schema;

// Listing Schema
const listingSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    description: String,
    image: {
        url: String,
        filename: String
    },
    price: Number, 
    location: String,
    country: String,
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review"
        }
    ],
    owner:{
            type: Schema.Types.ObjectId,
            ref: "User"
    },
    geometry:{
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    },
    category: {
        type: String,
        enum: [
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
        "Other"
    ], 
    default: "Others",
    required: true
    }
});

// Mongoose Middleware
// Run automaticall after a listing is deleted to delete its reviews save in DB
listingSchema.post("findOneAndDelete", async(listing)=>{
    if(listing){
    await Review.deleteMany({_id: {$in: listing.reviews}});
    };
});


const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;