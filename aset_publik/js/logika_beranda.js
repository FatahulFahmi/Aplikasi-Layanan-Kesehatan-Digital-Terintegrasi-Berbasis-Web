/**
 * Logika Interaksi Halaman Beranda
 * Menangani: Chatbot, Form Reservasi, dan Update Dokter Dinamis
 */

const socket = io();
const jendelaChat = document.getElementById("jendelaChat");
const inputPesan = document.getElementById("inputPesan");
const areaPesan = document.getElementById("areaPesan");
const layarHitam = document.getElementById("layarHitamForm");
const inputPoli = document.getElementById("inputPoli");
const inputDokter = document.getElementById("inputDokter");

// Variabel Global untuk menyimpan data dokter dari Database
let dataDokterGlobal = [];

// --- LOGIKA TAMPILAN CHAT ---
function bukaChat() {
  jendelaChat.style.display = "flex";
  setTimeout(() => inputPesan.focus(), 100);
}

function tutupChat() {
  jendelaChat.style.display = "none";
}

function cekEnter(e) {
  if (e.key === "Enter") kirimPesan();
}

function tutupForm() {
  layarHitam.style.display = "none";
}

// --- LOGIKA PENGIRIMAN PESAN ---
function kirimPesan() {
  const pesan = inputPesan.value;
  if (pesan.trim() !== "") {
    tambahPesan("Anda", pesan);
    socket.emit("pesan_masuk", pesan);
    inputPesan.value = "";
  }
}

socket.on("pesan_balasan", (msg) => tambahPesan("Robot", msg));

function tambahPesan(pengirim, teks) {
  const div = document.createElement("div");
  div.style.margin = "10px 0";
  if (pengirim === "Anda") {
    div.style.textAlign = "right";
    div.innerHTML = `<span style="background:var(--primary); color:white; padding:10px 15px; border-radius:15px 15px 0 15px; display:inline-block; font-size:14px; box-shadow: 2px 2px 5px rgba(0,0,0,0.1);">${teks}</span>`;
  } else {
    div.style.textAlign = "left";
    const teksFormat = teks.replace(/\*\*(.*?)\*\*/g, "<b>$1</b>");
    div.innerHTML = `<span style="background:white; border:1px solid #eee; padding:10px 15px; border-radius:15px 15px 15px 0; display:inline-block; font-size:14px; box-shadow: 2px 2px 5px rgba(0,0,0,0.05); color:#333;"><i class="fas fa-robot me-2" style="color:var(--primary)"></i>${teksFormat}</span>`;
  }
  areaPesan.appendChild(div);
  areaPesan.scrollTop = areaPesan.scrollHeight;
}

// --- LOGIKA BUKA FORM MANUAL ---
function bukaFormManual() {
  const elSistem = document.getElementById("data-sistem");
  const statusLogin = elSistem.getAttribute("data-login");

  if (statusLogin === "sudah") {
    layarHitam.style.display = "flex";
    inputPoli.value = "Poli Umum";
    updateDokter();
  } else {
    Swal.fire({
      title: "Login Diperlukan",
      text: "Silakan login untuk melanjutkan reservasi.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#0fb9b1",
      cancelButtonColor: "#d33",
      confirmButtonText: "Login Sekarang",
      cancelButtonText: "Nanti",
    }).then((result) => {
      if (result.isConfirmed) {
        window.location.href = "/login";
      }
    });
  }
}

// --- FUNGSI AMBIL DATA DOKTER DARI DATABASE ---
async function fetchDokter() {
  try {
    const respon = await fetch("/api/get-dokter");
    dataDokterGlobal = await respon.json();
    updateDokter(); // Update dropdown setelah data siap
  } catch (error) {
    console.error("Gagal mengambil data dokter:", error);
  }
}

// --- LOGIKA UPDATE DROPDOWN DOKTER ---
function updateDokter() {
  const poliTerpilih = inputPoli.value;
  inputDokter.innerHTML = ""; // Bersihkan dulu

  // Filter dokter berdasarkan Poli yang dipilih user
  const dokterTersedia = dataDokterGlobal.filter(
    (d) => d.poli === poliTerpilih
  );

  if (dokterTersedia.length > 0) {
    dokterTersedia.forEach((d) => {
      const opt = document.createElement("option");
      opt.value = d.nama;
      opt.innerHTML = d.nama;
      inputDokter.appendChild(opt);
    });
  } else {
    // Jika tidak ada dokter di poli tersebut
    const opt = document.createElement("option");
    opt.innerText = "Belum ada dokter tersedia";
    inputDokter.appendChild(opt);
  }
}

// --- LOGIKA CHATBOT BUKA FORM ---
socket.on("perintah_buka_form", (data) => {
  const elSistem = document.getElementById("data-sistem");
  const statusLogin = elSistem.getAttribute("data-login");

  if (statusLogin === "sudah") {
    inputPoli.value = data.poli;
    updateDokter();
    inputDokter.value = data.dokter; // Coba pilih dokter jika ada namanya
    layarHitam.style.display = "flex";
  } else {
    Swal.fire({
      title: "Login Diperlukan",
      text: "Silakan login untuk melanjutkan reservasi.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#0fb9b1",
      cancelButtonColor: "#d33",
      confirmButtonText: "Login Sekarang",
      cancelButtonText: "Nanti",
    }).then((result) => {
      if (result.isConfirmed) {
        window.location.href = "/login";
      }
    });
  }
});

// Listener Form Submit
const formReservasi = document.querySelector(
  'form[action="/api/simpan-reservasi"]'
);
if (formReservasi) {
  formReservasi.addEventListener("submit", function () {
    document.getElementById("layarHitamForm").style.display = "none";
    document.getElementById("loadingOverlay").style.display = "flex";
  });
}

// JALANKAN SAAT HALAMAN DIMUAT
// 1. Ambil data dokter dari server
fetchDokter();
