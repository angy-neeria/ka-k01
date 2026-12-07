/* =================================================================
   animasi.js — semua efek animasi & interaksi (OPSIONAL)

   Jika file ini dihapus, website tetap berfungsi normal.
   Matikan efek yang tidak diinginkan lewat PENGATURAN di bawah:
   ubah true → false, simpan, lalu muat ulang browser.

   Efek otomatis mati untuk pengunjung yang mengaktifkan
   "kurangi gerakan" (reduce motion) di sistem operasinya.
   Efek berbasis mouse otomatis mati di ponsel/layar sentuh.
   ================================================================= */

var PENGATURAN = {
  garisCahaya:   true,  // animasi garis ungu di beranda (bereaksi ke mouse)
  hurufAcak:     true,  // judul tersusun huruf demi huruf
  transisiSapu:  true,  // panel diagonal menyapu layar saat pindah menu
  pintasanAngka: true,  // tombol keyboard 1–4 untuk pindah bagian
  kursorCahaya:  true,  // lingkaran cahaya mengikuti mouse
  efekMiring:    true,  // gambar & kartu miring 3D mengikuti mouse
  tombolMagnet:  true,  // tombol sedikit "tertarik" ke mouse
  parallax:      true,  // lapisan latar bergerak pelan mengikuti mouse
  barProgres:    true,  // garis progres scroll di atas layar
  hud:           true,  // panel kecil kiri bawah: jam & hitung mundur
  suara:         true,  // tombol suara (bunyi dibuat lewat kode, default MATI)
};

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer  = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var gerakMouse   = finePointer && !reduceMotion;

  // posisi mouse global (dipakai beberapa efek)
  var mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, ada: false };
  window.addEventListener("pointermove", function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.ada = true;
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", function () { mouse.ada = false; });

  // angka acak yang SELALU sama untuk teks yang sama (supaya tampilan konsisten)
  function hashAngka(teks) {
    var h = 2166136261;
    for (var i = 0; i < teks.length; i++) { h ^= teks.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  /* ===============================================================
     1. HURUF ACAK — judul dipecah per huruf, huruf mulai dari posisi
        acak lalu tersusun rapi saat judul terlihat.
        Dipakai pada elemen ber-atribut data-huruf.
     =============================================================== */
  function pecahHuruf(el) {
    var label = el.textContent.replace(/\s+/g, " ").trim();
    el.setAttribute("aria-label", label);           // pembaca layar tetap membaca utuh
    var urutan = 0;

    function proses(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {                 // node teks
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (kata) {
            if (!kata) return;
            if (/^\s+$/.test(kata)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span");
            w.className = "kata"; w.setAttribute("aria-hidden", "true");
            Array.prototype.forEach.call(kata, function (c) {
              var s = document.createElement("span");
              var h = hashAngka(label + urutan);
              s.className = "ch";
              s.textContent = c;
              s.style.setProperty("--i", urutan);
              s.style.setProperty("--rot", ((h % 31) - 15) + "deg");
              s.style.setProperty("--dx", (((h >> 5) % 41) - 20) + "px");
              s.style.setProperty("--dy", (((h >> 11) % 61) - 10) + "px");
              w.appendChild(s);
              urutan++;
            });
            frag.appendChild(w);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== "BR") {
          proses(child);
        }
      });
    }
    proses(el);

    // huruf di dalam teks bergradasi: tiap huruf memotong bagian gradasinya sendiri
    el.querySelectorAll(".text-gradient").forEach(function (g) {
      g.classList.add("is-split");
      var chars = g.querySelectorAll(".ch");
      chars.forEach(function (c, i) {
        c.style.setProperty("--n", chars.length);
        c.style.setProperty("--pos", (chars.length > 1 ? i / (chars.length - 1) * 100 : 0) + "%");
      });
    });
    el.classList.add("is-huruf");
  }
  if (PENGATURAN.hurufAcak && !reduceMotion) {
    document.querySelectorAll("[data-huruf]").forEach(pecahHuruf);
  }

  /* ===============================================================
     2. TRANSISI SAPU — saat menu diklik, tiga panel diagonal menyapu
        layar; halaman berpindah ketika layar tertutup.
     =============================================================== */
  var sapu = document.getElementById("sapu");
  var sapuLabel = document.getElementById("sapuLabel");
  var sedangSapu = false;

  function pindahKe(hash, namaBagian) {
    var target = document.querySelector(hash);
    if (!target) return;

    function lompat() {
      var navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h"), 10) || 72;
      var y = target.getBoundingClientRect().top + window.scrollY - (hash === "#beranda" ? 0 : navH + 12);
      var tujuan = hash === "#beranda" ? 0 : y;
      try { window.scrollTo({ top: tujuan, behavior: "instant" }); }
      catch (err) { window.scrollTo(0, tujuan); }          // browser lama
      if (history.replaceState) history.replaceState(null, "", hash);
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }

    if (!PENGATURAN.transisiSapu || reduceMotion || !sapu || sedangSapu) {
      if (!sedangSapu) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      return;
    }
    sedangSapu = true;
    bunyi(520);
    sapuLabel.textContent = namaBagian || "";
    sapu.classList.remove("jalan"); void sapu.offsetWidth;   // ulang animasi
    sapu.classList.add("jalan");
    setTimeout(lompat, 380);                                  // saat layar tertutup
    setTimeout(function () { sapu.classList.remove("jalan"); sedangSapu = false; }, 900);
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    var hash = a.getAttribute("href");
    if (hash.length < 2 || a.classList.contains("skip-link")) return;
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var nama = (document.querySelector('.nav__menu a[href="' + hash + '"]') || a).textContent.trim();
      pindahKe(hash, nama);
    });
  });

  /* ===============================================================
     3. PINTASAN KEYBOARD — tekan 1, 2, 3, 4 untuk pindah bagian
     =============================================================== */
  if (PENGATURAN.pintasanAngka) {
    var menuLinks = document.querySelectorAll(".nav__menu a");
    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      var n = parseInt(e.key, 10);
      if (n >= 1 && n <= menuLinks.length) {
        var a = menuLinks[n - 1];
        pindahKe(a.getAttribute("href"), a.textContent.trim());
      }
    });
  }

  /* ===============================================================
     4. SUARA — bunyi "klik" lembut dibuat langsung oleh browser
        (Web Audio API), jadi tidak perlu file audio. Default MATI.
     =============================================================== */
  var audioCtx = null, suaraAktif = false;
  var tombolSuara = document.getElementById("tombolSuara");

  function bunyi(frek) {
    if (!suaraAktif || !audioCtx) return;
    var t = audioCtx.currentTime;
    var osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frek || 660, t);
    osc.frequency.exponentialRampToValueAtTime((frek || 660) * 1.6, t + 0.08);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + 0.2);
  }

  if (tombolSuara) {
    if (!PENGATURAN.suara || !(window.AudioContext || window.webkitAudioContext)) {
      tombolSuara.hidden = true;
    } else {
      tombolSuara.addEventListener("click", function () {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        suaraAktif = !suaraAktif;
        tombolSuara.setAttribute("aria-pressed", String(suaraAktif));
        tombolSuara.querySelector("span").textContent = suaraAktif ? "Suara: nyala" : "Suara: mati";
        bunyi(880);
      });
      // bunyi kecil saat mouse menyentuh menu/tombol
      document.querySelectorAll(".nav__menu a, .btn").forEach(function (el) {
        el.addEventListener("pointerenter", function () { bunyi(1200); });
      });
    }
  }

  /* ===============================================================
     5. HUD — jam & hitung mundur menuju acara
        Tanggal acara dibaca dari atribut data-tanggal di index.html.
     =============================================================== */
  var hud = document.getElementById("hud");
  if (hud) {
    if (!PENGATURAN.hud) { hud.hidden = true; }
    else {
      var jamEl = document.getElementById("hudJam");
      var hitungEl = document.getElementById("hudHitung");
      var tglAcara = new Date(hud.getAttribute("data-tanggal"));
      var perbarui = function () {
        var now = new Date();
        jamEl.textContent = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        if (isNaN(tglAcara)) { hitungEl.textContent = ""; return; }
        var sisa = tglAcara - now;
        if (sisa <= 0) { hitungEl.textContent = "Acara telah berlangsung"; return; }
        var hari = Math.floor(sisa / 864e5);
        var jam = Math.floor(sisa / 36e5) % 24;
        var menit = Math.floor(sisa / 6e4) % 60;
        hitungEl.textContent = "H-" + hari + " · " + jam + " jam " + menit + " menit lagi";
      };
      perbarui();
      setInterval(perbarui, 1000);
    }
  }

  /* ===============================================================
     6. BAR PROGRES SCROLL
     =============================================================== */
  var bar = document.getElementById("barProgres");
  if (bar) {
    if (!PENGATURAN.barProgres) bar.hidden = true;
    else {
      var updBar = function () {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
      };
      window.addEventListener("scroll", updBar, { passive: true });
      window.addEventListener("resize", updBar);
      updBar();
    }
  }

  /* ===============================================================
     7. EFEK MOUSE: kursor cahaya, miring 3D, tombol magnet, parallax
        (hanya di perangkat dengan mouse)
     =============================================================== */
  if (gerakMouse) {
    // --- kursor cahaya ---
    var kursor = document.getElementById("kursor");
    if (kursor && PENGATURAN.kursorCahaya) {
      document.body.classList.add("kursor-on");
      var kx = mouse.x, ky = mouse.y;
      document.addEventListener("pointerover", function (e) {
        var aktif = e.target.closest && e.target.closest("a, button, [data-miring]");
        kursor.classList.toggle("besar", !!aktif);
      });
      (function gerakKursor() {
        kx += (mouse.x - kx) * 0.18; ky += (mouse.y - ky) * 0.18;
        kursor.style.transform = "translate(" + kx + "px," + ky + "px)";
        kursor.style.opacity = mouse.ada ? 1 : 0;
        requestAnimationFrame(gerakKursor);
      })();
    }

    // --- miring 3D mengikuti mouse ---
    if (PENGATURAN.efekMiring) {
      document.querySelectorAll("[data-miring]").forEach(function (el) {
        el.addEventListener("pointermove", function (e) {
          var r = el.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          el.style.setProperty("--rx", (-py * 8).toFixed(2) + "deg");
          el.style.setProperty("--ry", (px * 10).toFixed(2) + "deg");
          el.style.setProperty("--gx", (px + 0.5) * 100 + "%");
          el.style.setProperty("--gy", (py + 0.5) * 100 + "%");
          el.classList.add("is-miring");
        });
        el.addEventListener("pointerleave", function () {
          el.style.setProperty("--rx", "0deg");
          el.style.setProperty("--ry", "0deg");
          el.classList.remove("is-miring");
        });
      });
    }

    // --- tombol magnet ---
    if (PENGATURAN.tombolMagnet) {
      document.querySelectorAll(".btn").forEach(function (b) {
        b.addEventListener("pointermove", function (e) {
          var r = b.getBoundingClientRect();
          var x = (e.clientX - r.left - r.width / 2) * 0.25;
          var y = (e.clientY - r.top - r.height / 2) * 0.35;
          b.style.transform = "translate(" + x + "px," + y + "px)";
        });
        b.addEventListener("pointerleave", function () { b.style.transform = ""; });
      });
    }

    // --- parallax lapisan latar ---
    var lapisan = document.querySelectorAll("[data-parallax]");
    if (PENGATURAN.parallax && lapisan.length) {
      var px = 0, py = 0;
      (function gerakLatar() {
        var tx = mouse.x / window.innerWidth - 0.5, ty = mouse.y / window.innerHeight - 0.5;
        px += (tx - px) * 0.05; py += (ty - py) * 0.05;
        lapisan.forEach(function (l) {
          var k = parseFloat(l.getAttribute("data-parallax")) || 20;
          l.style.translate = (px * k).toFixed(1) + "px " + (py * k).toFixed(1) + "px";
        });
        requestAnimationFrame(gerakLatar);
      })();
    }
  }

  /* ===============================================================
     8. GARIS CAHAYA DI BERANDA (canvas)
        Garis membentuk pita yang menyempit di tengah, berputar pelan,
        dan "tertarik" ke arah mouse.
     =============================================================== */
  var canvas = document.getElementById("heroCanvas");
  if (!PENGATURAN.garisCahaya || !canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");

  // Warna garis (R, G, B). Ubah di sini jika warna aksen di CSS diganti.
  var COLOR_A = [124, 140, 255]; // biru
  var COLOR_B = [199, 125, 255]; // ungu
  var COLOR_C = [255, 110, 170]; // merah muda

  var W = 0, H = 0, running = false, start = performance.now();
  var tarik = { x: 0, y: 0, kuat: 0 };   // posisi mouse yang diperhalus

  function resize() {
    var rect = canvas.getBoundingClientRect();
    W = rect.width; H = rect.height;
    var dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.5 : 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!running) draw(0);
  }

  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  function draw(time) {
    var small = W < 700;
    var lines = small ? 44 : 72;
    var step = small ? 12 : 10;
    var chunk = 6;
    var cx = W * 0.5;
    var cy = H * (small ? 0.2 : 0.3);      // posisi "pinggang" garis (0 = atas, 1 = bawah)
    var size = Math.min(H, W * 0.9);
    var t = time * 0.00022;

    // mouse diperhalus supaya gerakan garis lembut
    var rect = canvas.getBoundingClientRect();
    var mx = mouse.x - rect.left, my = mouse.y - rect.top;
    var diDalam = gerakMouse && mouse.ada && mx >= 0 && my >= 0 && mx <= W && my <= H;
    tarik.x += (mx - tarik.x) * 0.08;
    tarik.y += (my - tarik.y) * 0.08;
    tarik.kuat += ((diDalam ? 1 : 0) - tarik.kuat) * 0.05;
    var sigma = W * 0.11;

    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";

    for (var i = 0; i < lines; i++) {
      var k = i / lines;
      var phase = k * Math.PI * 2 + t;
      var c = k < 0.5 ? mix(COLOR_A, COLOR_B, k * 2) : mix(COLOR_B, COLOR_C, (k - 0.5) * 2);
      var rgb = Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]);

      var pts = [];
      for (var x = -30; x <= W + 30; x += step) {
        var u = Math.abs(x - cx) / (W / 2);
        var amp = size * (0.03 + 0.62 * Math.pow(u, 1.6));
        var a = phase + (x - cx) / W * 2.4;
        var y = cy + amp * Math.sin(a) + 9 * Math.sin(x / 170 + i * 0.7 + t * 2.4);
        if (tarik.kuat > 0.01) {
          var d = (x - tarik.x) / sigma;
          y += (tarik.y - y) * 0.35 * tarik.kuat * Math.exp(-d * d);
        }
        pts.push(x, y, 0.5 + 0.5 * Math.cos(a));
      }

      for (var p = 0; p < pts.length - 3; p += chunk * 3) {
        var end = Math.min(p + chunk * 3 + 3, pts.length);
        var depth = pts[Math.min(p + Math.floor(chunk / 2) * 3 + 2, end - 1)];
        var alpha = 0.06 + 0.4 * depth * depth;
        ctx.beginPath();
        ctx.moveTo(pts[p], pts[p + 1]);
        for (var q = p + 3; q < end; q += 3) ctx.lineTo(pts[q], pts[q + 1]);
        ctx.strokeStyle = "rgba(" + rgb + "," + (alpha * 0.22).toFixed(3) + ")";
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.strokeStyle = "rgba(" + rgb + "," + alpha.toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function loop(now) {
    if (!running) return;
    draw(now - start);
    requestAnimationFrame(loop);
  }
  function play() {
    if (running || reduceMotion) return;
    running = true;
    requestAnimationFrame(loop);
  }
  function pause() { running = false; }

  window.addEventListener("resize", resize);
  resize();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries[0].isIntersecting ? play() : pause();
    }).observe(canvas);
  } else {
    play();
  }
})();
