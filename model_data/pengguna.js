// File: model_data/pengguna.js
const mongoose = require("mongoose");

const skemaPengguna = new mongoose.Schema({
  nama: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true, // Email tidak boleh kembar
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["pasien", "admin"], // Hanya boleh 'pasien' atau 'admin'
    default: "pasien",
  },
  dibuat_pada: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Pengguna", skemaPengguna);
