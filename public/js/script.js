/* =================================================================
   script.js — fungsi DASAR website (wajib)

   1. Menu ponsel (tombol garis dua)
   2. Navigasi berubah gelap saat halaman di-scroll
   3. Menu aktif + menandai bagian yang sedang dilihat
   4. Animasi muncul saat scroll

   Semua efek animasi tambahan ada di js/animasi.js.
   Website tetap bisa dibaca walaupun kedua file ini gagal dimuat.
   ================================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Menu ponsel ---------- */
  var toggle = document.getElementById("menuToggle");
  var menu = document.getElementById("menu");

  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  }
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
  }

  /* ---------- 2. Navigasi saat scroll ---------- */
  var nav = document.getElementById("nav");
  function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 3. Menu aktif ----------
     Juga menulis <body data-bagian="jadwal"> dsb.
     CSS memakai ini untuk mengganti warna cahaya latar per bagian. */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav__menu a"));
  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        document.body.setAttribute("data-bagian", entry.target.id);
        links.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main > section[id]").forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ---------- 4. Animasi muncul saat scroll ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }
})();
