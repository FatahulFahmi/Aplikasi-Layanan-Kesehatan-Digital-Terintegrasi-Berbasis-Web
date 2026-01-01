const mongoose = require("mongoose");

const hubungkanDatabase = () => {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("SUKSES: Database Terhubung"))
    .catch((e) => console.log("ERROR: Database Gagal", e));
};

module.exports = hubungkanDatabase;
