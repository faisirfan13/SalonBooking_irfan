
"use strict";

// ========================================
// FITUR JQUERY: FILTER KATEGORI DAN PENCARIAN
// ========================================

$(function () {
    let kategori = "Semua";
    let kata = "";

    // ========================================
    // RENDER DAFTAR LAYANAN
    // ========================================

    function render() {
        const $list = $("#serviceList").empty();
        let n = 0;

        for (const s of SERVICES) {
            const cocokKategori =
                kategori === "Semua" || s.kategori === kategori;

            const cocokKata =
                s.nama.toLowerCase().includes(kata) ||
                s.desc.toLowerCase().includes(kata);

            if (cocokKategori && cocokKata) {
                n++;

                $("<article>")
                    .addClass("card")
                    .append(
                        $("<span>")
                            .addClass("tag")
                            .text(s.kategori),

                        $("<h3>")
                            .text(s.nama),

                        $("<p>")
                            .text(s.desc),

                        $("<p>")
                            .text("Durasi " + s.durasi + " menit"),

                        $("<p>")
                            .addClass("price")
                            .text(rupiah(s.harga)),

                        $("<a>")
                            .addClass("btn sm")
                            .attr("href", "booking.html?layanan=" + s.id)
                            .text("Pesan layanan ini")
                    )
                    .appendTo($list);
            }
        }

        // Tampilkan pesan jika layanan tidak ditemukan
        $("#empty").prop("hidden", n > 0);

        // Perbarui jumlah layanan
        $("#count").text(n + " layanan ditampilkan");
    }

    // ========================================
    // MEMBUAT FILTER KATEGORI
    // ========================================

    const kategoriList = [
        "Semua",
        ...new Set(SERVICES.map(s => s.kategori))
    ];

    kategoriList.forEach(k => {
        $("<button>")
            .addClass("filter" + (k === "Semua" ? " on" : ""))
            .attr("type", "button")
            .text(k)
            .appendTo("#filters");
    });

    // ========================================
    // EVENT FILTER KATEGORI
    // ========================================

    $("#filters").on("click", ".filter", function () {
        $(".filter").removeClass("on");
        $(this).addClass("on");

        kategori = $(this).text();

        render();
    });

    // ========================================
    // EVENT PENCARIAN LAYANAN
    // ========================================

    $("#search").on("input", function () {
        kata = $(this).val().toLowerCase().trim();

        render();
    });

    // ========================================
    // TAMPILKAN DATA AWAL
    // ========================================

    render();
});
