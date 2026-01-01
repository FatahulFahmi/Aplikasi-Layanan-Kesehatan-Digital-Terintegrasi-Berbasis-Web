const express = require("express");
const axios = require("axios");
const router = express.Router();
const {
  DATA_BERITA_CADANGAN,
  cekStatusUdara,
} = require("../bantuan/fungsi_umum");

// --- RUTE PUBLIC (HOMEPAGE) ---
router.get("/", async (req, res) => {
  let dashboard = {
    covid: { sembuh: "-", total: "-" },
    udara: { aqi: "-", status: "Loading...", warna: "secondary" },
  };
  let berita = DATA_BERITA_CADANGAN;

  try {
    const rCovid = await axios.get(
      "https://disease.sh/v3/covid-19/countries/indonesia"
    );
    dashboard.covid = {
      sembuh: rCovid.data.recovered.toLocaleString("id-ID"),
      total: rCovid.data.cases.toLocaleString("id-ID"),
    };
  } catch (e) {}

  try {
    const rUdara = await axios.get(
      "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=-0.9471&longitude=100.4172&current=european_aqi"
    );
    const aqi = rUdara.data.current.european_aqi;
    const info = cekStatusUdara(aqi);
    dashboard.udara = {
      aqi: aqi,
      status: info.status,
      warna: info.warna,
      pesan: info.pesan,
    };
  } catch (e) {}

  try {
    const KEY = process.env.NEWS_API_KEY;
    if (KEY && KEY.length > 10) {
      const rBerita = await axios.get(
        `https://newsapi.org/v2/everything?q=kesehatan&language=id&sortBy=publishedAt&apiKey=${KEY}`
      );
      if (rBerita.data.articles.length > 0) {
        berita = rBerita.data.articles.slice(0, 3).map((a) => ({
          judul: a.title,
          sumber: a.source.name,
          gambar: a.urlToImage || "https://via.placeholder.com/300",
          link: a.url,
        }));
      }
    }
  } catch (e) {}

  res.render("halaman_beranda", {
    dash: dashboard,
    berita: berita,
    user: req.session.user || null,
  });
});

// HALAMAN CEK NUTRISI
router.get("/nutrisi", (req, res) => {
  res.render("halaman_nutrisi", {
    user: req.session.user || null,
  });
});

module.exports = router;
