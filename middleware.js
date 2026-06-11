const Listing = require("./models/listingModel.js");
const Review = require("./models/reviewModel.js");
const ExpressError = require("./utils/ExpressError");
const { listingSchema, reviewSchema } = require("./schema.js");

module.exports.isLoggedIn = (req, res, next)=>{
    if(!req.isAuthenticated()){ // checks if user is logged in
        req.session.redirectUrl = req.originalUrl; // saves the requested url in session
        // Which page user originally wanted before being forced to login
        req.flash("error", "You must be logged in to create listings!");
        return res.redirect("/login");
    }
    next();
};

module.exports.saveRedirectUrl = (req, res, next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl; // saves the requestes url as a res.local
    }
    next();
};

// To check if the user is the owner of the listing
module.exports.isOwner = async(req, res, next)=>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    if(!listing.owner.equals(res.locals.currUser._id)){
        req.flash("error", "You don't have permission to commit changes");
        return res.redirect(`/listings/${id}`);
    };
    next();
}


// For validation of listings
module.exports.validateListing = (req, res, next)=>{
    let {error} = listingSchema.validate(req.body); // Validates the data with the Joi listing Schema
    if(error){
        let errMsg = error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

// For validation of reviews
module.exports.validateReview = (req, res, next)=>{
    let {error} = reviewSchema.validate(req.body); // Validates the data with the Joi review Schema
    if(error){
        let errMsg = error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

// To check if the user is the author of the review
module.exports.isAuthor = async(req, res, next)=>{
    let {id, reviewId} = req.params;
    let review = await Review.findById(reviewId);
    if(!review.author.equals(res.locals.currUser._id)){
        req.flash("error", "You don't have permission to commit changes");
        return res.redirect(`/listings/${id}`);
    };
    next();
}