// Data Berita Cadangan
const DATA_BERITA_CADANGAN = [
  {
    judul: "Pentingnya Menjaga Kesehatan Mental",
    sumber: "Info Klinik",
    gambar:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=500",
    link: "#",
  },
  {
    judul: "Tips Pola Makan Sehat",
    sumber: "Tips Dokter",
    gambar:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=500",
    link: "#",
  },
  {
    judul: "Jadwal Vaksinasi Terbaru",
    sumber: "Admin",
    gambar:
      "https://images.unsplash.com/photo-1584036561566-b93a945b5000?w=500",
    link: "#",
  },
];

// Fungsi Cek Status Udara
function cekStatusUdara(kodeAQI) {
  if (kodeAQI < 20)
    return {
      status: "Sangat Sehat",
      warna: "success",
      pesan: "Udara bersih, bagus untuk olahraga luar ruangan.",
    };
  if (kodeAQI < 40)
    return {
      status: "Cukup Baik",
      warna: "info",
      pesan: "Kualitas udara dapat diterima.",
    };
  if (kodeAQI < 60)
    return {
      status: "Sedang",
      warna: "warning",
      pesan: "Kelompok sensitif sebaiknya kurangi aktivitas luar.",
    };
  return {
    status: "Tidak Sehat",
    warna: "danger",
    pesan: "Disarankan menggunakan masker saat keluar.",
  };
}

// Generator HTML Email (Dipisah agar file logic tidak penuh)
function buatHtmlEmail(userLogin, data, idTiket, tanggalFormat) {
  return `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
                
                <div style="background: linear-gradient(135deg, #0fb9b1 0%, #2bcbba 100%); padding: 30px; text-align: center; color: white;">
                    <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">KLINIK ROBOT PADANG</h1>
                    <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">Solusi Kesehatan Masa Depan</p>
                </div>

                <div style="padding: 40px 30px;">
                    <p style="color: #2d3436; font-size: 16px;">Yth. <b>${userLogin.nama}</b>,</p>
                    <p style="color: #636e72; line-height: 1.6;">
                        Terima kasih telah mempercayakan kesehatan Anda kepada kami. 
                        Melalui email ini, kami mengonfirmasi bahwa jadwal konsultasi medis Anda telah 
                        <b style="color: #0fb9b1;">BERHASIL TERDAFTAR</b> di sistem kami.
                    </p>

                    <div style="background-color: #f8f9fa; border-left: 5px solid #0fb9b1; padding: 20px; margin: 25px 0; border-radius: 4px;">
                        <h3 style="margin-top: 0; color: #2d3436; border-bottom: 1px solid #dfe6e9; padding-bottom: 10px;">
                            E-TIKET RESERVASI: #${idTiket}
                        </h3>
                        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                            <tr>
                                <td style="padding: 8px 0; color: #636e72; width: 40%;">Nama Pasien</td>
                                <td style="padding: 8px 0; font-weight: bold; color: #2d3436;">${data.nama_pasien}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #636e72;">Poli Tujuan</td>
                                <td style="padding: 8px 0; font-weight: bold; color: #2d3436;">${data.poli_tujuan}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #636e72;">Dokter</td>
                                <td style="padding: 8px 0; font-weight: bold; color: #2d3436;">${data.dokter_tujuan}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #636e72;">Jadwal Kunjungan</td>
                                <td style="padding: 8px 0; font-weight: bold; color: #d63031;">${tanggalFormat}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #636e72;">Status</td>
                                <td style="padding: 8px 0;"><span style="background-color: #00b894; color: white; padding: 3px 10px; border-radius: 10px; font-size: 12px;">TERKONFIRMASI</span></td>
                            </tr>
                        </table>
                    </div>

                    <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; border: 1px solid #ffeeba;">
                        <p style="margin: 0; font-weight: bold; color: #856404; font-size: 14px;">⚠️ Panduan Kunjungan:</p>
                        <ul style="margin: 10px 0 0 0; padding-left: 20px; color: #856404; font-size: 13px;">
                            <li>Mohon hadir <b>15 menit</b> sebelum jadwal untuk verifikasi data di resepsionis.</li>
                            <li>Tunjukkan <b>Kode Tiket #${idTiket}</b> atau email ini kepada petugas kami.</li>
                            <li>Wajib menggunakan masker di area tunggu klinik.</li>
                        </ul>
                    </div>

                    <p style="text-align: center; margin-top: 30px; font-size: 14px; color: #636e72;">
                        Semoga lekas sembuh!<br>
                        <b>Tim Medis Klinik Robot</b>
                    </p>
                </div>

                <div style="background-color: #2d3436; padding: 20px; text-align: center; color: #b2bec3; font-size: 12px;">
                    <p style="margin: 0;">&copy; 2025 Klinik Robot Sehat Padang. All rights reserved.</p>
                    <p style="margin: 5px 0;">Jl. Khatib Sulaiman No. 50, Padang, Sumatera Barat</p>
                    <p style="margin: 5px 0;">(0751) 443-8890 | help@klinikrobot.com</p>
                </div>
            </div>
        `;
}

module.exports = { DATA_BERITA_CADANGAN, cekStatusUdara, buatHtmlEmail };
