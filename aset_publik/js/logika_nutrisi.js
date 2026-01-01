/**
 * Logika Halaman Cek Nutrisi
 * Menangani request ke API dan menampilkan hasil makanan
 */

async function cariNutrisi() {
  const input = document.getElementById("inputMakanan").value;
  const loading = document.getElementById("loading");
  const area = document.getElementById("hasilArea");
  const totalBox = document.getElementById("totalBox");

  if (!input) return alert("Ketik nama makanan dulu!");

  // Reset Tampilan
  loading.style.display = "block";
  area.innerHTML = "";
  totalBox.style.display = "none";

  try {
    // Panggil API Backend Kita
    const respon = await fetch(`/api/cek-nutrisi?makanan=${input}`);
    const data = await respon.json();

    loading.style.display = "none";

    if (data.items && data.items.length > 0) {
      let totalKalori = 0;

      data.items.forEach((item) => {
        totalKalori += item.calories;

        // Buat Kartu HTML
        const html = `
                    <div class="col-md-4">
                        <div class="card-food p-4 h-100">
                            <h4 class="text-capitalize fw-bold text-dark mb-3">🍽️ ${item.name}</h4>
                            
                            <div class="d-flex justify-content-between mb-2 border-bottom pb-2">
                                <span>Kalori</span>
                                <span class="fw-bold text-danger">${item.calories} kcal</span>
                            </div>
                            <div class="d-flex justify-content-between mb-2">
                                <span>Protein</span>
                                <span class="fw-bold text-primary">${item.protein_g} g</span>
                            </div>
                            <div class="d-flex justify-content-between mb-2">
                                <span>Karbohidrat</span>
                                <span class="fw-bold text-warning">${item.carbohydrates_total_g} g</span>
                            </div>
                            <div class="d-flex justify-content-between">
                                <span>Lemak</span>
                                <span class="fw-bold text-secondary">${item.fat_total_g} g</span>
                            </div>

                            <div class="mt-3 pt-2 text-center">
                                <span class="nutri-badge">Gula: ${item.sugar_g}g</span>
                                <span class="nutri-badge">Serat: ${item.fiber_g}g</span>
                            </div>
                        </div>
                    </div>
                `;
        area.innerHTML += html;
      });

      // Tampilkan Total
      document.getElementById("angkaTotal").innerText = totalKalori.toFixed(1);
      totalBox.style.display = "block";
    } else {
      area.innerHTML = `<div class="col-12 text-center text-muted"><h5>Makanan tidak ditemukan. Coba pakai Bahasa Inggris (misal: Rice).</h5></div>`;
    }
  } catch (error) {
    loading.style.display = "none";
    alert("Gagal mengambil data.");
  }
}

// Enter Key Listener
document
  .getElementById("inputMakanan")
  .addEventListener("keypress", function (event) {
    if (event.key === "Enter") cariNutrisi();
  });
