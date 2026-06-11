if(process.env.NODE_ENV != "production"){
    require("dotenv").config()
}
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override")
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const session =  require('express-session');
const flash = require("connect-flash");
const MongoStore = require('connect-mongo').default;
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/userModel.js");
const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]); // Fix for local DNS resolution issue with MongoDB Atlas
const dbUrl = process.env.ATLASDB_URL;
// MongoDB connection
main()
.then(()=>{
    console.log("connected to DB");
})
.catch(err =>{
    console.error(err);
    console.error(err.message);
});

async function main() {
  await mongoose.connect(dbUrl);
};

// Middlewares and App Configuration
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

// Session, Flash and Authentication 
const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24*3600
});

store.on("error", ()=>{
    console.log("ERROR in MONGO session store", err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET, // sign and protect the session ID cookie
    resave: false, // session shouldn't be saved again to the session store even if nothing changed.
    saveUninitialized: false, // A session that is created but has no data yet.
    cookie:{
        expires: Date.now()+7*24*60*60*1000, // The cookie expires after 7 days
        maxAge: 7*24*60*60*1000, // How long the cookie should live from the current time
        httpOnly: true // It prevents JavaScript in the browser from accessing the cookie
    }
};

app.use(session(sessionOptions));
app.use(flash()); // Flash messages

app.use(passport.initialize()); // initializes Passport in Express app
app.use(passport.session()); // allows Passport to use Express sessions to keep users logged in
passport.use(new LocalStrategy(User.authenticate()));  // Use local username/password authentication 

passport.serializeUser(User.serializeUser()); // stores user info in session(generally user id)
passport.deserializeUser(User.deserializeUser()); // fetches the full user from the database

// App locals(can be accessed in all templates/views)
app.use((req, res, next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
}
);

app.get("/", (req, res)=>{
    res.redirect("/listings");
});

// Listings Route
app.use("/listings", listingRouter);

// Reviews Route
app.use("/listings/:id/reviews", reviewRouter);

// User Route
app.use("/", userRouter);

// Error Handling Middleware
app.use((req, res, next)=>{
    next(new ExpressError(404, "Page Not Found"));
});

app.use((err, req, res, next)=>{
    let { statusCode = 500 , message = "Something went wrong"} = err;
    res.status(statusCode).render("./listings/error.ejs", {message});
});

// Listen
app.listen(8080, ((req, res)=>{
    console.log("listening to port 8080");
}));
