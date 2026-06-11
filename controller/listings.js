const Listing = require("../models/listingModel.js");
const Review = require("../models/reviewModel.js");
const {cloudinary} = require("../cloudConfig.js");
const axios = require("axios");
const geoApiKey = process.env.GEOAPIFY_API_KEY;

// Function for fetching Coords
async function getCoordinates(location){
    const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(location)}&limit=1&apiKey=${geoApiKey}`;
    const response = await axios.get(url);
    const features = response.data.features;
    if(features.length === 0){
        throw new Error("Location not found");
    };
    return response.data.features[0].geometry;
};

module.exports.index = async (req, res)=>{
    const { category, search } = req.query;

    if(search) {
        listings = await Listing.find({
        $or: [
            { title: {$regex: search, $options:"i"} },
            { location: {$regex: search, $options:"i"} },
            { country: {$regex: search, $options:"i"} }
        ]
        });
        if (listings.length === 0) {
            req.flash("error", "No results found!");
            return res.redirect("/listings");
        }
        return res.render("listings/index.ejs", { listings });
    }
    if(category === "Trending"){
        listings = await Listing.find({}).populate("reviews");
        listings = listings.filter(listing => {
            if(listing.reviews.length === 0) return false;
            let avg = listing.reviews.reduce((sum, r) => sum + r.rating, 0) / listing.reviews.length;
            return avg >= 5;
        });
    }
    else if(category){
        listings = await Listing.find({
            category: category
        });
    }
    else{
        listings = await Listing.find({});
    }
    res.render("listings/index.ejs", {listings});
};

module.exports.renderNewForm = (req, res)=>{ 
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id).populate({path: "reviews", populate: {path: "author"}}).populate("owner"); // populate fetches the actual review object from the DB
    if(!listing){
        req.flash("error", "Listing Does Not Exist!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", {listing});
};

module.exports.createListing = async (req, res)=>{
    let url = req.file.path;
    let filename = req.file.filename;
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = {url, filename};
    newListing.geometry = await getCoordinates(newListing.location);
    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error", "Listing Does Not Exist!");
        return res.redirect("/listings");
    };
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_150,w_250");
    res.render("listings/edit.ejs", {listing, originalImageUrl})
};

module.exports.updateListing = async (req, res)=>{
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing}, { new: true } );
    listing.geometry = await getCoordinates(listing.location);
    if(typeof req.file !== "undefined"){
        // Delete previously save image
        if (listing.image && listing.image.filename) {
            await cloudinary.uploader.destroy(listing.image.filename);
        }; 
        // Save new image
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url, filename};
    };
    await listing.save();
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if (listing?.image?.filename) {
        await cloudinary.uploader.destroy(listing.image.filename);
    }
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};
