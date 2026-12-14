
"use strict";

// ==============================
// DATA LAYANAN SALON
// ==============================
const SERVICES = [
    {
        id: 1,
        nama: "Potong & Styling Rambut",
        kategori: "Rambut",
        harga: 85000,
        durasi: 45,
        desc: "Potong sesuai bentuk wajah dan blow dry."
    },
    {
        id: 2,
        nama: "Hair Spa",
        kategori: "Rambut",
        harga: 150000,
        durasi: 60,
        desc: "Perawatan akar hingga ujung untuk rambut lembut."
    },
    {
        id: 3,
        nama: "Creambath",
        kategori: "Rambut",
        harga: 100000,
        durasi: 50,
        desc: "Pijat kepala dengan krim nutrisi."
    },
    {
        id: 4,
        nama: "Facial Brightening",
        kategori: "Wajah",
        harga: 175000,
        durasi: 60,
        desc: "Membersihkan dan mencerahkan kulit wajah."
    },
    {
        id: 5,
        nama: "Facial Acne Care",
        kategori: "Wajah",
        harga: 200000,
        durasi: 75,
        desc: "Ekstraksi dan perawatan kulit berjerawat."
    },
    {
        id: 6,
        nama: "Manicure & Pedicure",
        kategori: "Kuku",
        harga: 120000,
        durasi: 60,
        desc: "Merapikan dan mempercantik kuku tangan dan kaki."
    },
    {
        id: 7,
        nama: "Nail Art",
        kategori: "Kuku",
        harga: 90000,
        durasi: 45,
        desc: "Desain kuku sesuai pilihan Anda."
    },
    {
        id: 8,
        nama: "Body Massage",
        kategori: "Tubuh",
        harga: 180000,
        durasi: 90,
        desc: "Pijat relaksasi dengan aromaterapi."
    }
];


// ==============================
// DAFTAR JAM KUNJUNGAN
// ==============================
const TIME_SLOTS = [
    "09:00",
    "10:00",
    "11:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00"
];


// ==============================
// FORMAT HARGA RUPIAH
// ==============================
const rupiah = n => {
    return "Rp " + n.toLocaleString("id-ID");
};


// ==============================
// PENYIMPANAN LOCALSTORAGE
// ==============================
const Store = {

    // Mengambil data pesanan
    get() {
        try {
            return JSON.parse(
                localStorage.getItem("salonBookings")
            ) || [];

        } catch (e) {
            return [];
        }
    },

    // Menyimpan data pesanan
    save(list) {
        try {
            localStorage.setItem(
                "salonBookings",
                JSON.stringify(list)
            );

        } catch (e) {
            // Penanganan jika penyimpanan gagal
        }
    }

};


// ==============================
// MENU NAVIGASI MOBILE
// ==============================
document.addEventListener("DOMContentLoaded", () => {

    const btn = document.getElementById("menuBtn");
    const nav = document.getElementById("nav");

    // Tombol menu mobile
    if (btn) {
        btn.addEventListener("click", () => {

            const open = nav.classList.toggle("open");

            btn.setAttribute("aria-expanded", open);

        });
    }

    // Menampilkan tahun saat ini pada footer
    const y = document.getElementById("year");

    if (y) {
        y.textContent = new Date().getFullYear();
    }

});
