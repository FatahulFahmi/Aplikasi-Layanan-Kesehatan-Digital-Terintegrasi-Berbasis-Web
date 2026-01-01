const mongoose = require("mongoose");

const skemaDokter = new mongoose.Schema({
  nama: {
    type: String,
    required: true,
  },
  poli: {
    type: String, // Contoh: "Poli Gigi", "Poli Umum"
    required: true,
  },
  dibuat_pada: {
    type: Date,
    default: Date.now,
  },
});

const ModelDokter = mongoose.model("Dokter", skemaDokter);

module.exports = ModelDokter;
