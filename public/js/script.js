/* =================================================================
   script.js — fungsi DASAR website (wajib)

   1. Menu ponsel
   2. Navigasi berubah saat scroll
   3. Menu aktif + menandai bagian yang dilihat
   4. Animasi muncul saat scroll
   5. Pilih game (kartu) → tampilkan detail game
   6. Tab Ulasan / Galeri / Alur Cerita
   7. Lightbox galeri (← → Esc)

   Tanpa JavaScript, semua detail game & semua tab tetap tampil berurutan,
   dan gambar galeri terbuka sebagai file biasa.
   ================================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- 1. Menu ponsel ---------- */
  var toggle = document.getElementById("menuToggle");
  var menu = document.getElementById("menu");
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  }
  if (toggle && menu) {
    toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
    $all("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  }

  /* ---------- 2. Navigasi saat scroll ---------- */
  var nav = document.getElementById("nav");
  function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 3. Menu aktif ---------- */
  var links = $all(".nav__menu a");
  if ("IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        document.body.setAttribute("data-bagian", en.target.id);
        links.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $all("main > section[id]").forEach(function (s) { so.observe(s); });
  }

  /* ---------- 4. Animasi muncul ---------- */
  function tandaiTerlihat(el) { el.classList.add("is-visible"); }
  var reveals = $all(".reveal");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    reveals.forEach(tandaiTerlihat);
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { tandaiTerlihat(en.target); ro.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { ro.observe(el); });
  }

  // Lingkaran nilai terisi saat terlihat
  function isiNilai(root) {
    $all(".nilai", root).forEach(function (n) {
      requestAnimationFrame(function () { n.classList.add("is-isi"); });
    });
  }

  /* ---------- 5. Pilih game ---------- */
  var kartu = $all(".kartu-game");
  var detail = $all(".detail-game");

  function pilihGame(id, gulir) {
    var target = document.getElementById("detail-" + id);
    if (!target) return;
    kartu.forEach(function (k) { k.setAttribute("aria-selected", String(k.getAttribute("data-game") === id)); });
    detail.forEach(function (d) {
      var aktif = d === target;
      d.hidden = !aktif;
      if (aktif) { d.classList.remove("is-masuk"); void d.offsetWidth; d.classList.add("is-masuk"); }
    });
    isiNilai(target);
    if (gulir) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  kartu.forEach(function (k) {
    k.addEventListener("click", function () {
      if (k.disabled) return;
      pilihGame(k.getAttribute("data-game"), true);
    });
  });

  // awal: tampilkan game yang ditandai aria-selected="true"
  var awal = kartu.filter(function (k) { return k.getAttribute("aria-selected") === "true"; })[0] || kartu[0];
  if (awal) pilihGame(awal.getAttribute("data-game"), false);

  /* ---------- 6. Tab Ulasan / Galeri / Alur ---------- */
  detail.forEach(function (d) {
    var tombol = $all(".tab__btn", d);
    var panel = $all(".panel", d);
    function buka(nama) {
      tombol.forEach(function (t) { t.setAttribute("aria-selected", String(t.getAttribute("data-tab") === nama)); });
      panel.forEach(function (p) {
        var aktif = p.getAttribute("data-panel") === nama;
        p.hidden = !aktif;
        if (aktif) { p.classList.remove("is-masuk"); void p.offsetWidth; p.classList.add("is-masuk"); }
      });
    }
    tombol.forEach(function (t, i) {
      t.addEventListener("click", function () { buka(t.getAttribute("data-tab")); });
      // panah kiri/kanan berpindah tab
      t.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        var j = (i + (e.key === "ArrowRight" ? 1 : tombol.length - 1)) % tombol.length;
        tombol[j].focus(); buka(tombol[j].getAttribute("data-tab"));
      });
    });
    var awalTab = tombol.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tombol[0];
    if (awalTab) buka(awalTab.getAttribute("data-tab"));
  });

  /* ---------- 7. Lightbox galeri ---------- */
  var lb = document.getElementById("lightbox");
  if (!lb) return;
  var lbImg = document.getElementById("lbGambar");
  var lbHitung = document.getElementById("lbHitung");
  var lbJudul = document.getElementById("lbJudul");
  var daftar = [], posisi = 0, asal = null;

  function dua(n) { return (n < 10 ? "0" : "") + n; }
  function tampil(i) {
    posisi = (i + daftar.length) % daftar.length;
    var a = daftar[posisi], img = a.querySelector("img"), cap = a.parentNode.querySelector("figcaption");
    lbImg.src = a.getAttribute("href");
    lbImg.alt = img ? img.alt : "";
    lbHitung.textContent = dua(posisi + 1) + " / " + dua(daftar.length);
    lbJudul.textContent = cap ? cap.textContent.replace(/^No\.\d+\s*/, "") : "";
  }
  function bukaLb(a) {
    daftar = $all('a[data-lightbox="' + a.getAttribute("data-lightbox") + '"]');
    asal = a;
    tampil(daftar.indexOf(a));
    lb.hidden = false; lb.classList.add("is-buka");
    document.body.style.overflow = "hidden";
    lb.querySelector('[data-lb="tutup"]').focus();
  }
  function tutupLb() {
    lb.hidden = true; lb.classList.remove("is-buka");
    document.body.style.overflow = "";
    if (asal) asal.focus();
  }
  $all("a[data-lightbox]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); bukaLb(a); });
  });
  lb.addEventListener("click", function (e) {
    var aksi = e.target.closest("[data-lb]");
    if (aksi) {
      var v = aksi.getAttribute("data-lb");
      if (v === "tutup") tutupLb(); else tampil(posisi + (v === "next" ? 1 : -1));
    } else if (e.target === lb) tutupLb();       // klik area gelap = tutup
  });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) { if (e.key === "Escape" && menu) setMenu(false); return; }
    if (e.key === "Escape") tutupLb();
    if (e.key === "ArrowRight") tampil(posisi + 1);
    if (e.key === "ArrowLeft") tampil(posisi - 1);
  });
  // geser (swipe) di ponsel
  var sx = null;
  lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) tampil(posisi + (dx < 0 ? 1 : -1));
    sx = null;
  });
})();
