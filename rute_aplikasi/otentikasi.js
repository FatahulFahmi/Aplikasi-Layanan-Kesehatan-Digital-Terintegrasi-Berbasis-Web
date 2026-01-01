const express = require("express");
const bcrypt = require("bcryptjs");
const ModelPengguna = require("../model_data/pengguna");
const router = express.Router();

// TAMPILAN
router.get("/login", (req, res) => res.render("halaman_login"));
router.get("/register", (req, res) => res.render("halaman_register"));
router.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

// PROSES REGISTER
router.post("/auth/register", async (req, res) => {
  try {
    const { nama, email, password } = req.body;
    const cek = await ModelPengguna.findOne({ email });
    if (cek)
      return res.send(
        `<script>alert('Email sudah ada!'); window.location.href='/register';</script>`
      );
    const hashed = await bcrypt.hash(password, 10);
    await ModelPengguna.create({
      nama,
      email,
      password: hashed,
      role: "pasien",
    });
    res.send(
      `<script>alert('Daftar Berhasil!'); window.location.href='/login';</script>`
    );
  } catch (e) {
    res.send("Gagal Daftar");
  }
});

// PROSES LOGIN
router.post("/auth/login", async (req, res) => {
  try {
    const user = await ModelPengguna.findOne({ email: req.body.email });
    if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
      return res.render("halaman_login", {
        error: "Email atau Password Salah!",
      });
    }
    req.session.user = user;
    res.redirect("/");
  } catch (e) {
    res.send("Gagal Login");
  }
});

module.exports = router;
