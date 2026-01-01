module.exports = (io) => {
  let sesiChat = {};

  io.on("connection", (socket) => {
    console.log(`User connect: ${socket.id}`);

    // Default session
    sesiChat[socket.id] = {
      mode: "bot",
      tahap: 0,
      poli: null,
      dokter: null,
    };

    // KETIKA ADA PESAN DARI USER
    socket.on("pesan_masuk", (pesanUser) => {
      const pesan = pesanUser.toLowerCase();
      let sesi = sesiChat[socket.id];
      let balasan = "";
      let paketData = null;

      // JIKA MODE LIVE CHAT
      if (sesi.mode === "live") {
        io.emit("notifikasi_chat_admin", {
          idPengirim: socket.id,
          pesan: pesanUser,
          waktu: new Date().toLocaleTimeString(),
        });
        return;
      }

      // JIKA MODE BOT

      // FITUR RESET / REQUEST ADMIN
      if (
        pesan.includes("admin") ||
        pesan.includes("staff") ||
        pesan.includes("live")
      ) {
        sesi.mode = "live";
        balasan =
          "Baik, sepertinya Anda butuh bantuan lebih spesifik. \nSaya sambungkan ke Staff Admin kami sekarang. Silakan ketik pesan Anda...";
        socket.emit("pesan_balasan", balasan);
        return;
      }

      // DETEKSI GEJALA
      if (
        pesan.includes("gigi") ||
        pesan.includes("gusi") ||
        pesan.includes("ngilu")
      ) {
        sesi.tahap = 1;
        sesi.poli = "Poli Gigi";
        sesi.dokter = "drg. Siti Aminah";
        balasan =
          "Waduh, sakit gigi itu menyiksa banget ya... \n\nCoba langkah awal ini: Kumur dengan air garam hangat dan hindari makanan manis/dingin dulu. \n\nNamun, kalau sakitnya berlanjut takutnya ada infeksi. Apakah Anda ingin diperiksa lebih lanjut kondisinya?";
      } else if (
        pesan.includes("perut") ||
        pesan.includes("lambung") ||
        pesan.includes("mual") ||
        pesan.includes("maag")
      ) {
        sesi.tahap = 1;
        sesi.poli = "Poli Penyakit Dalam";
        sesi.dokter = "dr. Haryono, Sp.PD";
        balasan =
          "Duh, perut melilit pasti gak nyaman banget. \n\nSaran saya: Coba minum air jahe hangat, hindari pedas/asam, dan makan porsi kecil tapi sering. \n\nJika tidak membaik dalam 24 jam, sebaiknya dicek dokter. Apakah Anda ingin diperiksa lebih lanjut?";
      } else if (
        pesan.includes("demam") ||
        pesan.includes("pusing") ||
        pesan.includes("badan")
      ) {
        sesi.tahap = 1;
        sesi.poli = "Poli Umum";
        sesi.dokter = "dr. Budi Santoso";
        balasan =
          "Sepertinya kondisi badan lagi drop ya? \n\nPastikan Anda minum banyak air putih dan istirahat total hari ini. Jangan begadang ya. \n\nKalau demam tidak turun, saran saya konsultasi ke dokter. Apakah Anda ingin diperiksa lebih lanjut?";
      }

      // 2. RESPON PERSETUJUAN
      else if (
        sesi.tahap === 1 &&
        (pesan.includes("ya") ||
          pesan.includes("mau") ||
          pesan.includes("boleh") ||
          pesan.includes("ingin"))
      ) {
        sesi.tahap = 2;
        balasan = `Baik, keputusan yang tepat. Dokter kami di **${sesi.poli}** (${sesi.dokter}) bisa menangani keluhan ini. 🏥 \n\nApakah Anda ingin melakukan Reservasi Jadwal sekarang?`;
      }

      // 3. EKSEKUSI BOOKING
      else if (
        sesi.tahap === 2 &&
        (pesan.includes("ya") ||
          pesan.includes("mau") ||
          pesan.includes("booking") ||
          pesan.includes("gas"))
      ) {
        sesi.tahap = 0;
        balasan =
          "Siap! Formulir pendaftaran sedang saya siapkan di layar Anda... \nSemoga lekas sembuh ya! ✨";
        paketData = { aksi: "buka_form", poli: sesi.poli, dokter: sesi.dokter };
      }

      // 4. PENOLAKAN
      else if (
        pesan.includes("tidak") ||
        pesan.includes("enggak") ||
        pesan.includes("makasih")
      ) {
        sesi.tahap = 0;
        balasan =
          "Baik, tidak masalah. Jaga kesehatan ya! Jangan lupa minum air putih yang cukup. 👋";
      }

      // 5. SAPAAN AWAL
      else if (
        sesi.tahap === 0 &&
        (pesan.includes("halo") ||
          pesan.includes("hi") ||
          pesan.includes("pagi"))
      ) {
        balasan =
          "Halo! Saya Asisten Robot Klinik. \nSaya bisa bantu diagnosa awal. Apa yang sedang Anda rasakan? (Contoh: Sakit gigi, Mual, Demam)";
      }

      // 6. DEFAULT
      else {
        balasan =
          "Maaf, saya kurang mengerti. \nBisa ceritakan sakit apa yang dirasakan? Atau ketik 'Admin' untuk chat staff kami.";
      }

      if (balasan) socket.emit("pesan_balasan", balasan);
      if (paketData)
        setTimeout(() => {
          socket.emit("perintah_buka_form", paketData);
        }, 1500);
    });

    // 2. KETIKA ADMIN MEMBALAS
    socket.on("admin_kirim_balasan", (data) => {
      io.to(data.targetId).emit("pesan_balasan", `Admin: ${data.pesan}`);
    });

    // 3. USER DISCONNECT
    socket.on("disconnect", () => {
      delete sesiChat[socket.id];
    });
  });
};
