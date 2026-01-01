/**
 * PROGRAM APLIKASI RESERVASI KLINIK & KONSULTASI AWAL
 * ---------------------------------------------------
 */

const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");
const dotenv = require("dotenv");
const session = require("express-session");

// Load Environment
dotenv.config();

// Load Module
const hubungkanDatabase = require("./konfigurasi/koneksi_database");
const layananChat = require("./pengendali/layanan_chat");

// Load Rute
const rutePublik = require("./rute_aplikasi/publik");
const ruteOtentikasi = require("./rute_aplikasi/otentikasi");
const ruteDashboard = require("./rute_aplikasi/dashboard");
const ruteApi = require("./rute_aplikasi/api");

// Inisialisasi App & Server
const aplikasi = express();
const server = http.createServer(aplikasi);
const io = socketIo(server);

// 1. KONEKSI DATABASE
hubungkanDatabase();

// 2. MIDDLEWARE DASAR
aplikasi.set("view engine", "ejs");
aplikasi.set("views", path.join(__dirname, "tampilan")); //set view menjadi tampilan
aplikasi.use(express.static(path.join(__dirname, "aset_publik")));
aplikasi.use(express.json());
aplikasi.use(express.urlencoded({ extended: true }));

aplikasi.use(
  session({
    secret: "rahasia_padang_klinik",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 },
  })
);

// 3. PENGATURAN RUTE (ROUTING)
aplikasi.use(rutePublik);
aplikasi.use(ruteOtentikasi);
aplikasi.use(ruteDashboard);
aplikasi.use(ruteApi);

// 4. LAYANAN CHATBOT (Socket.io)
layananChat(io);

// 5. HALAMAN 404
aplikasi.use((req, res) => {
  res.status(404).render("halaman_404");
});

// 6. JALANKAN SERVER
const PORT = process.env.PORT || 3000;
server.listen(PORT, () =>
  console.log(`[INFO] Server Berjalan: http://localhost:${PORT}`)
);
