"use strict";
// Fitur jQuery: filter kategori + pencarian layanan
$(function () {
  let kategori = "Semua", kata = "";

  function render() {
    const $list = $("#serviceList").empty();
    let n = 0;
    for (const s of SERVICES) {
      const cocokKategori = kategori === "Semua" || s.kategori === kategori;
      const cocokKata = s.nama.toLowerCase().includes(kata) || s.desc.toLowerCase().includes(kata);
      if (cocokKategori && cocokKata) {
        n++;
        $("<article>").addClass("card").append(
          $("<span>").addClass("tag").text(s.kategori),
          $("<h3>").text(s.nama),
          $("<p>").text(s.desc),
          $("<p>").text("Durasi " + s.durasi + " menit"),
          $("<p>").addClass("price").text(rupiah(s.harga)),
          $("<a>").addClass("btn sm").attr("href", "booking.html?layanan=" + s.id).text("Pesan layanan ini")
        ).appendTo($list);
      }
    }
    $("#empty").prop("hidden", n > 0);
    $("#count").text(n + " layanan ditampilkan");
  }

  const kategoriList = ["Semua", ...new Set(SERVICES.map(s => s.kategori))];
  kategoriList.forEach(k => {
    $("<button>").addClass("filter" + (k === "Semua" ? " on" : "")).attr("type", "button").text(k).appendTo("#filters");
  });

  $("#filters").on("click", ".filter", function () {
    $(".filter").removeClass("on");
    $(this).addClass("on");
    kategori = $(this).text();
    render();
  });
  $("#search").on("input", function () { kata = $(this).val().toLowerCase().trim(); render(); });
  render();
});
