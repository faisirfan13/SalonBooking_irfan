"use strict";
const form = document.getElementById("bookingForm");
const listEl = document.getElementById("serviceChecks");
const slotEl = document.getElementById("waktu");
const tanggalEl = document.getElementById("tanggal");

// Tampilkan pilihan layanan (looping)
SERVICES.forEach(s => {
  const label = document.createElement("label");
  label.className = "check";
  label.innerHTML = '<input type="checkbox" name="layanan" value="' + s.id + '"><span></span><span></span>';
  label.children[1].textContent = s.nama + " (" + s.durasi + " mnt)";
  label.children[2].textContent = rupiah(s.harga);
  listEl.appendChild(label);
});

// Pra-pilih layanan dari halaman Layanan
const pre = new URLSearchParams(location.search).get("layanan");
if (pre) { const c = listEl.querySelector('input[value="' + pre + '"]'); if (c) c.checked = true; }

// Tanggal minimal hari ini
const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
tanggalEl.min = today.toISOString().split("T")[0];

function selectedServices() {
  const ids = [...form.querySelectorAll('input[name="layanan"]:checked')].map(i => Number(i.value));
  return SERVICES.filter(s => ids.includes(s.id));
}

// Ringkasan total
function updateSummary() {
  const chosen = selectedServices();
  let total = 0, durasi = 0;
  for (const s of chosen) { total += s.harga; durasi += s.durasi; }
  document.getElementById("sumJumlah").textContent = chosen.length + " layanan";
  document.getElementById("sumDurasi").textContent = durasi + " menit";
  document.getElementById("sumTotal").textContent = rupiah(total);
}

// Slot waktu: tandai yang sudah terpesan pada tanggal terpilih
function updateSlots() {
  const taken = Store.get().filter(b => b.tanggal === tanggalEl.value).map(b => b.waktu);
  const current = slotEl.value;
  slotEl.innerHTML = '<option value="">Pilih jam</option>';
  TIME_SLOTS.forEach(t => {
    const o = document.createElement("option");
    o.value = t;
    if (taken.includes(t)) { o.disabled = true; o.textContent = t + " (penuh)"; }
    else o.textContent = t;
    slotEl.appendChild(o);
  });
  if (!taken.includes(current)) slotEl.value = current;
}

function setError(id, msg) {
  document.getElementById("err-" + id).textContent = msg;
  const el = document.getElementById(id);
  if (el) el.classList.toggle("invalid", !!msg);
  return !msg;
}

// Validasi form
function validate() {
  let ok = true;
  const nama = form.nama.value.trim(), hp = form.hp.value.trim(), email = form.email.value.trim();
  ok = setError("nama", nama.length < 3 ? "Nama minimal 3 karakter." : "") && ok;
  ok = setError("hp", !/^08\d{8,11}$/.test(hp) ? "Gunakan format 08xxxxxxxxxx (10–13 digit)." : "") && ok;
  ok = setError("email", email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Format email belum benar." : "") && ok;
  ok = setError("layanan", selectedServices().length === 0 ? "Pilih minimal satu layanan." : "") && ok;
  let msgTgl = "";
  if (!tanggalEl.value) msgTgl = "Tanggal wajib diisi.";
  else if (tanggalEl.value < tanggalEl.min) msgTgl = "Tanggal tidak boleh sudah lewat.";
  ok = setError("tanggal", msgTgl) && ok;
  ok = setError("waktu", !slotEl.value ? "Pilih jam kunjungan." : "") && ok;
  return ok;
}

form.addEventListener("change", e => {
  if (e.target.name === "layanan") updateSummary();
  if (e.target.id === "tanggal") updateSlots();
});
form.addEventListener("submit", e => {
  e.preventDefault();
  if (!validate()) { form.querySelector(".invalid, .error:not(:empty)")?.scrollIntoView({behavior:"smooth",block:"center"}); return; }
  const chosen = selectedServices();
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
  if (list.some(b => b.tanggal === booking.tanggal && b.waktu === booking.waktu)) {
    setError("waktu", "Jam ini baru saja terpesan. Pilih jam lain."); updateSlots(); return;
  }
  list.push(booking);
  Store.save(list);
  form.reset(); updateSummary(); updateSlots();
  const ok = document.getElementById("success");
  ok.textContent = "Pesanan atas nama " + booking.nama + " berhasil disimpan untuk " + booking.tanggal + " pukul " + booking.waktu + ".";
  ok.hidden = false; ok.scrollIntoView({behavior:"smooth"});
});
form.addEventListener("reset", () => setTimeout(() => { updateSummary(); updateSlots(); }, 0));
["nama","hp","email"].forEach(id => document.getElementById(id).addEventListener("blur", validate));
updateSummary(); updateSlots();
