"use strict";
const body = document.getElementById("tbody");
const searchEl = document.getElementById("cari");
const statusEl = document.getElementById("filterStatus");

function cell(tr, text) { const td = document.createElement("td"); td.textContent = text; tr.appendChild(td); return td; }

function render() {
  const all = Store.get();
  const kata = searchEl.value.toLowerCase().trim(), st = statusEl.value;
  const data = all.filter(b => {
    if (st !== "Semua" && b.status !== st) return false;
    return b.nama.toLowerCase().includes(kata) || b.hp.includes(kata);
  }).sort((a, b) => (a.tanggal + a.waktu).localeCompare(b.tanggal + b.waktu));

  body.innerHTML = "";
  for (const b of data) {
    const tr = document.createElement("tr");
    const tdNama = cell(tr, b.nama + (b.email ? "\n" + b.email : "")); tdNama.style.whiteSpace = "pre-line";
    cell(tr, b.hp);
    cell(tr, b.layanan.join(", "));
    cell(tr, b.tanggal + " " + b.waktu);
    cell(tr, rupiah(b.total));
    const tdS = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "badge" + (b.status === "Selesai" ? " done" : "");
    badge.textContent = b.status; tdS.appendChild(badge); tr.appendChild(tdS);
    const tdA = document.createElement("td");
    const toggle = document.createElement("button");
    toggle.className = "btn sm alt"; toggle.textContent = b.status === "Selesai" ? "Tandai menunggu" : "Tandai selesai";
    toggle.dataset.act = "toggle"; toggle.dataset.id = b.id;
    const del = document.createElement("button");
    del.className = "btn sm"; del.textContent = "Hapus"; del.dataset.act = "hapus"; del.dataset.id = b.id;
    del.style.marginLeft = ".4rem";
    tdA.append(toggle, del); tr.appendChild(tdA);
    body.appendChild(tr);
  }
  document.getElementById("empty").hidden = data.length > 0;
  document.getElementById("tableWrap").hidden = data.length === 0;

  const selesai = all.filter(b => b.status === "Selesai");
  document.getElementById("stTotal").textContent = all.length;
  document.getElementById("stMenunggu").textContent = all.length - selesai.length;
  document.getElementById("stOmzet").textContent = rupiah(selesai.reduce((t, b) => t + b.total, 0));
}

body.addEventListener("click", e => {
  const btn = e.target.closest("button[data-act]"); if (!btn) return;
  const id = Number(btn.dataset.id);
  let list = Store.get();
  if (btn.dataset.act === "hapus") {
    if (!confirm("Hapus pesanan ini?")) return;
    list = list.filter(b => b.id !== id);
  } else {
    const b = list.find(x => x.id === id);
    if (b) b.status = b.status === "Selesai" ? "Menunggu" : "Selesai";
  }
  Store.save(list); render();
});
searchEl.addEventListener("input", render);
statusEl.addEventListener("change", render);
render();
