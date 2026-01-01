const mongoose = require("mongoose");

const skemaReservasi = new mongoose.Schema({
  nama_pasien: String,
  poli_tujuan: String,
  dokter_tujuan: String,
  tanggal_reservasi: String,
  keluhan_awal: String,
  email_pasien: String,

  // KOLOM BARU: STATUS
  status: {
    type: String,
    default: "Menunggu", // Secara otomatis status awal adalah Menunggu
  },

  dibuat_pada: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Reservasi", skemaReservasi);
