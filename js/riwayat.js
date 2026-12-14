
"use strict";

// ========================================
// MENGAMBIL ELEMEN HTML
// ========================================

const body = document.getElementById("tbody");
const searchEl = document.getElementById("cari");
const statusEl = document.getElementById("filterStatus");

// ========================================
// FUNGSI MEMBUAT CELL TABEL
// ========================================

function cell(tr, text) {
    const td = document.createElement("td");

    td.textContent = text;
    tr.appendChild(td);

    return td;
}

// ========================================
// RENDER DATA RIWAYAT PEMESANAN
// ========================================

function render() {
    const all = Store.get();

    const kata = searchEl.value.toLowerCase().trim();
    const st = statusEl.value;

    // Filter dan urutkan data pemesanan
    const data = all
        .filter(b => {
            if (st !== "Semua" && b.status !== st) {
                return false;
            }

            return (
                b.nama.toLowerCase().includes(kata) ||
                b.hp.includes(kata)
            );
        })
        .sort((a, b) =>
            (a.tanggal + a.waktu).localeCompare(b.tanggal + b.waktu)
        );

    // Kosongkan isi tabel sebelumnya
    body.innerHTML = "";

    // ========================================
    // MENAMPILKAN DATA KE DALAM TABEL
    // ========================================

    for (const b of data) {
        const tr = document.createElement("tr");

        // Nama dan email pelanggan
        const tdNama = cell(
            tr,
            b.nama + (b.email ? "\n" + b.email : "")
        );

        tdNama.style.whiteSpace = "pre-line";

        // Informasi pemesanan
        cell(tr, b.hp);
        cell(tr, b.layanan.join(", "));
        cell(tr, b.tanggal + " " + b.waktu);
        cell(tr, rupiah(b.total));

        // Status pemesanan
        const tdS = document.createElement("td");
        const badge = document.createElement("span");

        badge.className =
            "badge" + (b.status === "Selesai" ? " done" : "");

        badge.textContent = b.status;

        tdS.appendChild(badge);
        tr.appendChild(tdS);

        // ========================================
        // TOMBOL AKSI PEMESANAN
        // ========================================

        const tdA = document.createElement("td");

        // Tombol ubah status
        const toggle = document.createElement("button");

        toggle.className = "btn sm alt";
        toggle.textContent =
            b.status === "Selesai"
                ? "Tandai menunggu"
                : "Tandai selesai";

        toggle.dataset.act = "toggle";
        toggle.dataset.id = b.id;

        // Tombol hapus pemesanan
        const del = document.createElement("button");

        del.className = "btn sm";
        del.textContent = "Hapus";
        del.dataset.act = "hapus";
        del.dataset.id = b.id;

        del.style.marginLeft = ".4rem";

        // Masukkan tombol ke dalam tabel
        tdA.append(toggle, del);
        tr.appendChild(tdA);

        body.appendChild(tr);
    }

    // ========================================
    // KONDISI TAMPILAN TABEL
    // ========================================

    document.getElementById("empty").hidden =
        data.length > 0;

    document.getElementById("tableWrap").hidden =
        data.length === 0;

    // ========================================
    // STATISTIK PEMESANAN
    // ========================================

    const selesai = all.filter(
        b => b.status === "Selesai"
    );

    // Total seluruh pemesanan
    document.getElementById("stTotal").textContent =
        all.length;

    // Total pemesanan yang masih menunggu
    document.getElementById("stMenunggu").textContent =
        all.length - selesai.length;

    // Total omzet dari pemesanan selesai
    document.getElementById("stOmzet").textContent =
        rupiah(
            selesai.reduce((t, b) => t + b.total, 0)
        );
}

// ========================================
// EVENT TOMBOL AKSI
// ========================================

body.addEventListener("click", e => {
    const btn = e.target.closest("button[data-act]");

    if (!btn) return;

    const id = Number(btn.dataset.id);
    let list = Store.get();

    // ========================================
    // HAPUS DATA PEMESANAN
    // ========================================

    if (btn.dataset.act === "hapus") {
        if (!confirm("Hapus pesanan ini?")) return;

        list = list.filter(b => b.id !== id);

    } else {

        // ========================================
        // UBAH STATUS PEMESANAN
        // ========================================

        const b = list.find(x => x.id === id);

        if (b) {
            b.status =
                b.status === "Selesai"
                    ? "Menunggu"
                    : "Selesai";
        }
    }

    // Simpan perubahan dan perbarui tampilan
    Store.save(list);
    render();
});

// ========================================
// EVENT PENCARIAN DAN FILTER STATUS
// ========================================

// Pencarian berdasarkan nama atau nomor HP
searchEl.addEventListener("input", render);

// Filter berdasarkan status pemesanan
statusEl.addEventListener("change", render);

// ========================================
// TAMPILKAN DATA AWAL
// ========================================

render();
