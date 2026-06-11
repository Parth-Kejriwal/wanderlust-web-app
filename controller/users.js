const User = require("../models/userModel.js");

module.exports.renderSignupForm = (req, res)=>{
    res.render("users/signup.ejs");
};

module.exports.signup = async(req, res)=>{
    try{
        let {username, email, password} = req.body;
        const newUser = new User({email, username}); // password is NOT added. Passport handles password separately
        const registeredUser = await User.register(newUser, password); // hashes, salts & stores the password & saves user to DB
        req.login(registeredUser, (err) => { // logs the user in immediately after signup
            // creates session & stores user ID in it & the user becomes authenticated
            if (err) {
                return next(err);
            }
            req.flash("success", "Welcome to WanderLust!");
            res.redirect("/listings");
        });
    } catch(err){
        req.flash("error", err.message);
        res.redirect("/signup");
    }
};

module.exports.renderLoginForm = (req, res)=>{
    res.render("users/login.ejs");
};

module.exports.login = async(req, res)=>{
    req.flash('success', "Welcome Back to WanderLust");
    let redirectUrl  = res.locals.redirectUrl || "/listings"; 
    res.redirect(redirectUrl);
};

module.exports.logout = (req, res, next)=>{
    req.logout((err)=>{ // logs out the user
        if(err){
            return next(err);
        }
        req.flash("success", "You are logged out!");
        res.redirect("/listings");
    });
};