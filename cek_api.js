// File: cek_api.js
const axios = require("axios");

// Key Anda
const API_KEY = "c4bacb61a0f945c99637792efaf1a1c0";

console.log("Sedang mencoba menghubungi NewsAPI...");

async function tesKoneksi() {
  try {
    // Kita tambahkan 'User-Agent' agar dianggap sebagai browser (bukan bot jahat)
    const konfigurasi = {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
      },
    };

    const url = `https://newsapi.org/v2/top-headlines?country=id&category=health&apiKey=${API_KEY}`;

    const respon = await axios.get(url, konfigurasi);

    console.log("KONEKSI BERHASIL!");
    console.log("------------------------------------------------");
    console.log("Jumlah Berita Ditemukan:", respon.data.totalResults);

    if (respon.data.articles.length > 0) {
      console.log("Judul Berita Pertama:", respon.data.articles[0].title);
      console.log("Sumber:", respon.data.articles[0].source.name);
    } else {
      console.log(
        "Koneksi sukses, TAPI tidak ada berita kesehatan hari ini di Indonesia."
      );
    }
  } catch (error) {
    console.log("KONEKSI GAGAL!");
    console.log("------------------------------------------------");
    if (error.response) {
      // Server merespon dengan kode error (401, 429, dll)
      console.log("Status Error:", error.response.status);
      console.log("Pesan Error:", JSON.stringify(error.response.data, null, 2));
    } else {
      console.log("Error Teknis:", error.message);
    }
  }
}

tesKoneksi();
