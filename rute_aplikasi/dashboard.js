const express = require("express");
const ModelReservasi = require("../model_data/reservasi");
const ModelPengguna = require("../model_data/pengguna");
const ModelDokter = require("../model_data/dokter"); // [PENTING] Import Model Dokter
const { cekLogin } = require("../bantuan/middleware");
const router = express.Router();

// 1. HALAMAN DASHBOARD
router.get("/dashboard", cekLogin, async (req, res) => {
  try {
    const user = req.session.user;
    let dataReservasi = [];

    // Ambil Data Reservasi
    if (user.role === "admin") {
      dataReservasi = await ModelReservasi.find().sort({ dibuat_pada: -1 });
    } else {
      dataReservasi = await ModelReservasi.find({
        email_pasien: user.email,
      }).sort({ dibuat_pada: -1 });
    }

    // Ambil data dokter
    let dataDokter = [];
    if (user.role === "admin") {
      dataDokter = await ModelDokter.find().sort({ poli: 1 });
    }

    res.render("halaman_dashboard", {
      user: user,
      reservasi: dataReservasi,
      dokter: dataDokter, // khusus admin
    });
  } catch (error) {
    console.log(error);
    res.send("Gagal memuat dashboard.");
  }
});

// 2. TAMBAH DOKTER (Khusus Admin)
router.post("/dokter/tambah", cekLogin, async (req, res) => {
  if (req.session.user.role !== "admin") return res.send("Dilarang!");

  try {
    const { nama_dokter, nama_poli } = req.body;
    await ModelDokter.create({ nama: nama_dokter, poli: nama_poli });
    res.redirect("/dashboard"); // Redirect kembali ke dashboard setelah simpan
  } catch (e) {
    console.log(e);
    res.send("Gagal menambah dokter.");
  }
});

// 3. HAPUS DOKTER (Khusus Admin)
router.get("/dokter/hapus/:id", cekLogin, async (req, res) => {
  if (req.session.user.role !== "admin") return res.send("Dilarang!");

  try {
    await ModelDokter.findByIdAndDelete(req.params.id);
    res.redirect("/dashboard");
  } catch (e) {
    res.send("Gagal menghapus dokter.");
  }
});

// 4. SETUP ADMIN
router.get("/setup-admin", cekLogin, async (req, res) => {
  try {
    const emailUser = req.session.user.email;
    await ModelPengguna.findOneAndUpdate(
      { email: emailUser },
      { role: "admin" }
    );
    req.session.user.role = "admin";
    res.send(`
            <script>
                alert('Selamat! Akun ${emailUser} sekarang adalah ADMIN.');
                window.location.href = '/dashboard';
            </script>
        `);
  } catch (error) {
    res.send("Gagal setup admin.");
  }
});

// 5. HAPUS RESERVASI
router.get("/reservasi/hapus/:id", cekLogin, async (req, res) => {
  if (req.session.user.role !== "admin") return res.send("Dilarang!");
  await ModelReservasi.findByIdAndDelete(req.params.id);
  res.redirect("/dashboard");
});

// 6. UPDATE STATUS RESERVASI
router.get("/reservasi/status/:id/:status_baru", cekLogin, async (req, res) => {
  if (req.session.user.role !== "admin") {
    return res.send(
      "<script>alert('Anda bukan Admin!'); window.location.href='/dashboard';</script>"
    );
  }
  try {
    const { id, status_baru } = req.params;
    await ModelReservasi.findByIdAndUpdate(id, { status: status_baru });
    res.redirect("/dashboard");
  } catch (error) {
    console.log(error);
    res.send("Gagal update status.");
  }
});

module.exports = router;
