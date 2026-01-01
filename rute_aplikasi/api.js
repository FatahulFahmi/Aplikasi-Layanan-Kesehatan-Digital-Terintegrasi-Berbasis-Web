const express = require("express");
const axios = require("axios");
const nodemailer = require("nodemailer");
const ModelReservasi = require("../model_data/reservasi");
const ModelDokter = require("../model_data/dokter"); // <-- Import Model Dokter
const { cekSudahLoginAPI } = require("../bantuan/middleware");
const { buatHtmlEmail } = require("../bantuan/fungsi_umum");
const router = express.Router();

// Setup Nodemailer
const pengirimEmail = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

// API CEK NUTRISI
router.get("/api/cek-nutrisi", async (req, res) => {
  try {
    const queryMakanan = req.query.makanan;
    const API_KEY = process.env.NUTRITION_API_KEY;

    if (!queryMakanan) return res.json({ error: "Makanan kosong" });

    const responAPI = await axios.get(
      `https://api.calorieninjas.com/v1/nutrition?query=${queryMakanan}`,
      { headers: { "X-Api-Key": API_KEY } }
    );

    res.json(responAPI.data);
  } catch (error) {
    console.error("Error Nutrisi:", error.message);
    res.json({ error: "Gagal mengambil data nutrisi." });
  }
});

// API PUBLIC: GET DAFTAR DOKTER (Agar Frontend dinamis)
router.get("/api/get-dokter", async (req, res) => {
  try {
    const data = await ModelDokter.find();
    res.json(data);
  } catch (error) {
    res.json([]);
  }
});

// API SIMPAN RESERVASI & KIRIM EMAIL
router.post("/api/simpan-reservasi", cekSudahLoginAPI, async (req, res) => {
  try {
    const data = req.body;
    const userLogin = req.session.user;

    // 1. Simpan ke Database
    const reservasiBaru = await ModelReservasi.create({
      nama_pasien: data.nama_pasien,
      poli_tujuan: data.poli_tujuan,
      dokter_tujuan: data.dokter_tujuan,
      tanggal_reservasi: data.tanggal_reservasi,
      keluhan_awal: "Konsultasi via Robot AI",
      email_pasien: userLogin.email,
    });

    // 2. Data untuk Email
    const idTiket = reservasiBaru._id.toString().slice(-6).toUpperCase();
    const tanggalFormat = new Date(data.tanggal_reservasi).toLocaleDateString(
      "id-ID",
      {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }
    );

    // 3. Ambil HTML Template dari helper
    const isiEmail = buatHtmlEmail(userLogin, data, idTiket, tanggalFormat);

    // 4. Kirim Email
    await pengirimEmail.sendMail({
      from: '"Klinik Robot Padang" <no-reply@klinik.com>',
      to: userLogin.email,
      subject: `✅ E-TIKET RESERVASI: #${idTiket} - ${data.nama_pasien}`,
      html: isiEmail,
    });

    res.send(`
            <script>
                alert('RESERVASI BERHASIL! \\n\\nTiket E-Reservasi telah dikirim ke email: ${userLogin.email}. \\nSilakan cek Inbox/Spam.'); 
                window.location.href='/dashboard';
            </script>
        `);
  } catch (error) {
    console.error(error);
    res.send("Maaf, terjadi kesalahan sistem saat menyimpan data.");
  }
});

module.exports = router;
