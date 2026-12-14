
"use strict";

// ==============================
// DEKLARASI ELEMEN HTML
// ==============================
const form = document.getElementById("bookingForm");
const listEl = document.getElementById("serviceChecks");
const slotEl = document.getElementById("waktu");
const tanggalEl = document.getElementById("tanggal");


// ==============================
// TAMPILKAN PILIHAN LAYANAN
// ==============================
SERVICES.forEach(s => {
    const label = document.createElement("label");

    label.className = "check";

    label.innerHTML = `
        <input type="checkbox" name="layanan" value="${s.id}">
        <span></span>
        <span></span>
    `;

    label.children[1].textContent = s.nama + " (" + s.durasi + " mnt)";
    label.children[2].textContent = rupiah(s.harga);

    listEl.appendChild(label);
});


// ==============================
// PRA-PILIH LAYANAN DARI HALAMAN LAYANAN
// ==============================
const pre = new URLSearchParams(location.search).get("layanan");

if (pre) {
    const c = listEl.querySelector('input[value="' + pre + '"]');

    if (c) {
        c.checked = true;
    }
}


// ==============================
// TANGGAL MINIMAL HARI INI
// ==============================
const today = new Date();

today.setMinutes(today.getMinutes() - today.getTimezoneOffset());

tanggalEl.min = today.toISOString().split("T")[0];


// ==============================
// MENGAMBIL LAYANAN YANG DIPILIH
// ==============================
function selectedServices() {
    const ids = [
        ...form.querySelectorAll('input[name="layanan"]:checked')
    ].map(i => Number(i.value));

    return SERVICES.filter(s => ids.includes(s.id));
}


// ==============================
// UPDATE RINGKASAN PESANAN
// ==============================
function updateSummary() {
    const chosen = selectedServices();

    let total = 0;
    let durasi = 0;

    for (const s of chosen) {
        total += s.harga;
        durasi += s.durasi;
    }

    document.getElementById("sumJumlah").textContent =
        chosen.length + " layanan";

    document.getElementById("sumDurasi").textContent =
        durasi + " menit";

    document.getElementById("sumTotal").textContent =
        rupiah(total);
}


// ==============================
// UPDATE SLOT WAKTU
// ==============================
function updateSlots() {
    const taken = Store.get()
        .filter(b => b.tanggal === tanggalEl.value)
        .map(b => b.waktu);

    const current = slotEl.value;

    slotEl.innerHTML = '<option value="">Pilih jam</option>';

    TIME_SLOTS.forEach(t => {
        const o = document.createElement("option");

        o.value = t;

        if (taken.includes(t)) {
            o.disabled = true;
            o.textContent = t + " (penuh)";
        } else {
            o.textContent = t;
        }

        slotEl.appendChild(o);
    });

    if (!taken.includes(current)) {
        slotEl.value = current;
    }
}


// ==============================
// FUNGSI MENAMPILKAN ERROR
// ==============================
function setError(id, msg) {
    document.getElementById("err-" + id).textContent = msg;

    const el = document.getElementById(id);

    if (el) {
        el.classList.toggle("invalid", !!msg);
    }

    return !msg;
}


// ==============================
// VALIDASI FORM PEMESANAN
// ==============================
function validate() {
    let ok = true;

    const nama = form.nama.value.trim();
    const hp = form.hp.value.trim();
    const email = form.email.value.trim();

    // Validasi nama
    ok = setError(
        "nama",
        nama.length < 3 ? "Nama minimal 3 karakter." : ""
    ) && ok;

    // Validasi nomor HP
    ok = setError(
        "hp",
        !/^08\d{8,11}$/.test(hp)
            ? "Gunakan format 08xxxxxxxxxx (10–13 digit)."
            : ""
    ) && ok;

    // Validasi email
    ok = setError(
        "email",
        email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
            ? "Format email belum benar."
            : ""
    ) && ok;

    // Validasi layanan
    ok = setError(
        "layanan",
        selectedServices().length === 0
            ? "Pilih minimal satu layanan."
            : ""
    ) && ok;

    // Validasi tanggal
    let msgTgl = "";

    if (!tanggalEl.value) {
        msgTgl = "Tanggal wajib diisi.";
    } else if (tanggalEl.value < tanggalEl.min) {
        msgTgl = "Tanggal tidak boleh sudah lewat.";
    }

    ok = setError("tanggal", msgTgl) && ok;

    // Validasi jam kunjungan
    ok = setError(
        "waktu",
        !slotEl.value ? "Pilih jam kunjungan." : ""
    ) && ok;

    return ok;
}


// ==============================
// EVENT CHANGE
// ==============================
form.addEventListener("change", e => {

    if (e.target.name === "layanan") {
        updateSummary();
    }

    if (e.target.id === "tanggal") {
        updateSlots();
    }

});


// ==============================
// EVENT SUBMIT / SIMPAN PESANAN
// ==============================
form.addEventListener("submit", e => {
    e.preventDefault();

    if (!validate()) {
        form.querySelector(".invalid, .error:not(:empty)")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        return;
    }

    const chosen = selectedServices();

    // Data pesanan
    const booking = {
        id: Date.now(),
        nama: form.nama.value.trim(),
        hp: form.hp.value.trim(),
        email: form.email.value.trim(),

        layanan: chosen.map(s => s.nama),

        total: chosen.reduce((t, s) => t + s.harga, 0),

        tanggal: tanggalEl.value,
        waktu: slotEl.value,
        catatan: form.catatan.value.trim(),

        status: "Menunggu"
    };

    const list = Store.get();

    // Periksa jadwal yang sudah dipesan
    if (
        list.some(
            b => b.tanggal === booking.tanggal &&
                 b.waktu === booking.waktu
        )
    ) {
        setError(
            "waktu",
            "Jam ini baru saja terpesan. Pilih jam lain."
        );

        updateSlots();

        return;
    }

    // Simpan pesanan
    list.push(booking);

    Store.save(list);

    // Kosongkan form dan update ringkasan
    form.reset();

    updateSummary();
    updateSlots();

    // Tampilkan notifikasi berhasil
    const ok = document.getElementById("success");

    ok.textContent =
        "Pesanan atas nama " +
        booking.nama +
        " berhasil disimpan untuk " +
        booking.tanggal +
        " pukul " +
        booking.waktu +
        ".";

    ok.hidden = false;

    ok.scrollIntoView({
        behavior: "smooth"
    });
});


// ==============================
// EVENT RESET FORM
// ==============================
form.addEventListener("reset", () => {
    setTimeout(() => {
        updateSummary();
        updateSlots();
    }, 0);
});


// ==============================
// VALIDASI SAAT INPUT KEHILANGAN FOKUS
// ==============================
["nama", "hp", "email"].forEach(id => {
    document.getElementById(id).addEventListener("blur", validate);
});


// ==============================
// INISIALISASI AWAL
// ==============================
updateSummary();
updateSlots();
