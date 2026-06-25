const mongoose = require("mongoose")

mongoose.connect("mongodb://anirudhan:anirudhan@ac-4wo8ear-shard-00-00.b2m0jkn.mongodb.net:27017,ac-4wo8ear-shard-00-01.b2m0jkn.mongodb.net:27017,ac-4wo8ear-shard-00-02.b2m0jkn.mongodb.net:27017/bloodbank?ssl=true&replicaSet=atlas-107r6s-shard-0&authSource=admin&appName=Cluster0")
  .then(() => console.log("MongoDB Connected!"))
  .catch((err) => console.log(err))
module.exports = mongoose