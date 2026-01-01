/**
 * Logika Dashboard Admin & Chat System
 * Menangani real-time chat via Socket.io dan manajemen UI Dashboard
 */

// --- INISIALISASI DATABASE & LOAD DARI STORAGE ---
let savedData = localStorage.getItem("chatKlinikData");
let databaseChat = savedData ? JSON.parse(savedData) : {};

let idUserAktif = null;
const socket = io();

// Fungsi Simpan ke LocalStorage
function simpanKeStorage() {
  localStorage.setItem("chatKlinikData", JSON.stringify(databaseChat));
}

// --- SWITCH VIEW LOGIC ---
function switchView(viewName) {
  document
    .querySelectorAll(".view-section")
    .forEach((el) => el.classList.remove("active"));
  document
    .querySelectorAll(".sidebar-link")
    .forEach((el) => el.classList.remove("active"));
  document.getElementById("view-" + viewName).classList.add("active");
  document.getElementById("link-" + viewName).classList.add("active");

  document.getElementById("pageTitle").innerText =
    viewName === "dashboard" ? "Overview" : "Inbox Pesan";

  if (viewName === "chat") {
    document.getElementById("badgeGlobal").style.display = "none";
    updateListKontak();
  }
}

// --- SOCKET LISTENER (TERIMA PESAN) ---
socket.on("notifikasi_chat_admin", (data) => {
  const id = data.idPengirim;
  if (!databaseChat[id]) databaseChat[id] = [];

  // Tambahkan ID Unik ke setiap pesan untuk keperluan Hapus
  const uniqueId = Date.now() + Math.random().toString(36).substr(2, 9);

  databaseChat[id].push({
    id: uniqueId,
    pesan: data.pesan,
    waktu: data.waktu,
    tipe: "in",
  });

  simpanKeStorage(); // Auto Save
  updateListKontak();

  if (idUserAktif === id) {
    renderBubbleChat(id);
    scrollKeBawah();
  } else {
    document.getElementById("badgeGlobal").style.display = "inline";
  }
});

// --- RENDER LIST KONTAK (KIRI) ---
function updateListKontak() {
  const listArea = document.getElementById("listKontak");
  listArea.innerHTML = "";

  // Cek jika kosong
  if (Object.keys(databaseChat).length === 0) {
    listArea.innerHTML = `<div class="text-center text-muted mt-5 pt-5 opacity-50"><p class="small">Belum ada pesan.</p></div>`;
    return;
  }

  Object.keys(databaseChat).forEach((id) => {
    const history = databaseChat[id];
    if (history.length === 0) return; // Jangan tampilkan jika chat kosong

    const lastMsg = history[history.length - 1];
    const isActive = id === idUserAktif ? "active" : "";

    const html = `
                    <div class="user-item ${isActive}" onclick="bukaChat('${id}')">
                        <div class="avatar-circle">${id
                          .charAt(0)
                          .toUpperCase()}</div>
                        <div class="w-100 overflow-hidden">
                            <div class="d-flex justify-content-between">
                                <h6 class="mb-0 fw-bold text-dark" style="font-size:14px;">Pasien ${id.substr(
                                  0,
                                  4
                                )}</h6>
                                <small class="text-muted" style="font-size:10px;">${
                                  lastMsg.waktu
                                }</small>
                            </div>
                            <small class="text-muted text-truncate d-block mt-1">
                                ${
                                  lastMsg.tipe === "out"
                                    ? '<i class="fas fa-reply text-primary me-1"></i>'
                                    : ""
                                } ${lastMsg.pesan}
                            </small>
                        </div>
                    </div>
                `;
    listArea.innerHTML += html;
  });
}

// --- BUKA CHAT (KANAN) ---
function bukaChat(id) {
  idUserAktif = id;
  document.getElementById("chatHeader").style.visibility = "visible";
  document.getElementById("chatInputArea").style.visibility = "visible";

  document.getElementById("namaUserChat").innerText = `Pasien (${id.substr(
    0,
    4
  )})`;
  document.getElementById("avatarInitial").innerText = id
    .charAt(0)
    .toUpperCase();

  renderBubbleChat(id);
  updateListKontak();
  scrollKeBawah();
}

// --- 6. RENDER BUBBLE & FITUR HAPUS ---
function renderBubbleChat(id) {
  const body = document.getElementById("isiChat");
  body.innerHTML = "";

  if (!databaseChat[id]) return;

  databaseChat[id].forEach((item) => {
    const rowClass = item.tipe === "in" ? "in" : "out";

    // HTML Bubble dengan Tombol Hapus (Sampah)
    const html = `
                    <div class="msg-row ${rowClass}">
                        <i class="fas fa-trash delete-btn" onclick="hapusSatuPesan('${id}', '${item.id}')" title="Hapus pesan ini"></i>
                        <div class="bubble">
                            ${item.pesan}
                            <span class="msg-time">${item.waktu}</span>
                        </div>
                    </div>
                `;
    body.innerHTML += html;
  });
}

// --- 7. LOGIKA HAPUS PESAN ---
function hapusSatuPesan(userId, msgId) {
  if (!confirm("Hapus pesan ini?")) return;

  // Filter array: Hapus pesan yang ID-nya cocok
  databaseChat[userId] = databaseChat[userId].filter((msg) => msg.id !== msgId);

  simpanKeStorage(); // Save perubahan
  renderBubbleChat(userId); // Refresh tampilan
  updateListKontak(); // Refresh list kiri
}

function hapusSeluruhChat() {
  if (!idUserAktif) return;
  if (!confirm("Yakin ingin menghapus SELURUH riwayat chat user ini?")) return;

  delete databaseChat[idUserAktif];

  simpanKeStorage();
  idUserAktif = null;
  document.getElementById("chatHeader").style.visibility = "hidden";
  document.getElementById("chatInputArea").style.visibility = "hidden";
  document.getElementById("isiChat").innerHTML =
    '<div class="h-100 d-flex align-items-center justify-content-center text-muted opacity-25"><p>Chat dihapus.</p></div>';

  updateListKontak();
}

// --- 8. KIRIM PESAN ---
function kirimPesan() {
  const input = document.getElementById("inputPesan");
  const pesan = input.value;
  if (!pesan || !idUserAktif) return;

  socket.emit("admin_kirim_balasan", {
    targetId: idUserAktif,
    pesan: pesan,
  });

  const uniqueId = Date.now() + Math.random().toString(36).substr(2, 9);
  databaseChat[idUserAktif].push({
    id: uniqueId,
    pesan: pesan,
    waktu: new Date().toLocaleTimeString(),
    tipe: "out",
  });

  simpanKeStorage(); // Auto Save
  renderBubbleChat(idUserAktif);
  updateListKontak();
  scrollKeBawah();
  input.value = "";
}

function scrollKeBawah() {
  const body = document.getElementById("isiChat");
  body.scrollTop = body.scrollHeight;
}

document
  .getElementById("inputPesan")
  .addEventListener("keypress", function (e) {
    if (e.key === "Enter") kirimPesan();
  });

// Load awal saat halaman dibuka
updateListKontak();

// --- 9. LOGIKA MANAJEMEN RESERVASI (BARU) ---
function updateStatus(id, statusBaru) {
  Swal.fire({
    title: "Konfirmasi Pasien?",
    text: "Status pasien akan diubah menjadi SELESAI.",
    icon: "question",
    showCancelButton: true,
    confirmButtonColor: "#198754", // Warna Hijau
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Ya, Selesai!",
    cancelButtonText: "Batal",
  }).then((result) => {
    if (result.isConfirmed) {
      // Panggil Rute Backend
      window.location.href = `/reservasi/status/${id}/${statusBaru}`;
    }
  });
}

function hapusReservasi(id) {
  Swal.fire({
    title: "Hapus Data?",
    text: "Data reservasi ini akan dihapus permanen!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33", // Warna Merah
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Ya, Hapus!",
    cancelButtonText: "Batal",
  }).then((result) => {
    if (result.isConfirmed) {
      // Panggil Rute Backend
      window.location.href = `/reservasi/hapus/${id}`;
    }
  });
}
