const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listingModel.js");
const MONGO_URL = 'mongodb://127.0.0.1:27017/wanderlust';

main()
.then(()=>{
    console.log("connected to DB");
})
.catch(err =>{
    console.log(err);
});

async function main() {
  await mongoose.connect(MONGO_URL);
};

const initDB = async () => {
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj)=>({...obj, owner:"6a16f36522a3ae56d112c6c8"}));
    await Listing.insertMany(initData.data);
    console.log("data was initialised");
};

initDB();