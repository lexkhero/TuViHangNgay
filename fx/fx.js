/* Bộ hiệu ứng giao diện "La bàn thiên văn". Không dùng thư viện ngoài.
   Viết để chạy được từ iOS 16 (iPhone X): chỉ dùng Web Animations, canvas và CSS transform/opacity,
   không phụ thuộc View Transitions, @starting-style, ::details-content hay animation-timeline.
   App vẫn đủ chức năng nếu file này không tải được. Mức hiệu ứng: day (đầy đủ) | nhe (nhẹ, tiết kiệm pin). */
(function () {
  'use strict';
  var root = document.documentElement, NS = 'http://www.w3.org/2000/svg', KEY = 'tuvi.fx', KEY_NG = 'tuvi.nghieng';
  var CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var EASE = 'cubic-bezier(.22,1,.36,1)', SPRING = 'cubic-bezier(.34,1.45,.64,1)';
  function $(id) { return document.getElementById(id); }
  function off() { return mq.matches; }                       // máy bật giảm chuyển động: tắt hết
  function lite() { return off() || root.getAttribute('data-fx') === 'nhe'; }
  function sv(tag, at, parent, text) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (text) e.textContent = text; if (parent) parent.appendChild(e); return e; }
  function tao(tag, cls, cha) { var e = document.createElement(tag); e.className = cls; if (cha) cha.appendChild(e); return e; }
  function kep(v, m) { return Math.max(-m, Math.min(m, v)); }
  function doc(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function luu(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function rung(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }
  function view() { return document.querySelector('.view:not([hidden])'); }

  // ---------- Mức hiệu ứng ----------
  function setLevel(v, store) {
    v = v === 'nhe' ? 'nhe' : 'day'; root.setAttribute('data-fx', v);
    document.querySelectorAll('#fxSeg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lv') === v)); });
    if (store) luu(KEY, v);
    sky.start();
  }

  // ---------- Tiết kiệm pin: 25 giây không chạm thì mọi chuyển động nền tạm dừng, chạm lại là chạy tiếp ----------
  var henNghi = 0, lanCuoi = 0;
  function thuc() {
    var n = Date.now(), nghi = root.hasAttribute('data-nghi'); if (!nghi && n - lanCuoi < 1000) return; lanCuoi = n;
    if (nghi) { root.removeAttribute('data-nghi'); sky.start(); }
    clearTimeout(henNghi); henNghi = setTimeout(function () { root.setAttribute('data-nghi', ''); sky.stop(); }, 25000);
  }

  // ---------- Số chạy từ giá trị cũ sang mới ----------
  function count(node, to) {
    var from = parseInt(node.textContent, 10) || 0; cancelAnimationFrame(node._raf);
    if (off() || from === to || document.hidden) { node.textContent = to; return; }
    var t0 = performance.now();
    (function f(t) {
      var p = Math.min(1, Math.max(0, (t - t0) / 700)), e = 1 - Math.pow(1 - p, 3);
      node.textContent = Math.round(from + (to - from) * e); if (p < 1) node._raf = requestAnimationFrame(f);
    })(t0);
  }

  // ---------- La bàn: vòng 12 con giáp xoay để chi của ngày nằm ở đỉnh, đĩa giữa là pha trăng theo ngày âm ----------
  // Mỗi vòng là một thẻ svg riêng để máy xoay bằng GPU, không phải vẽ lại cả la bàn từng khung hình.
  var goc = null;
  function buildDial() {
    var w = $('dialChi'), t = $('dialTick'); if (!w || w.firstChild) return;
    for (var i = 0; i < 12; i++) sv('text', { x: 150, y: 27, 'text-anchor': 'middle', transform: 'rotate(' + i * 30 + ' 150 150)', 'data-i': i }, w, CHI[i]);
    for (var j = 0; j < 84; j++) sv('line', { x1: 150, x2: 150, y1: 38, y2: j % 7 ? 42 : 47, transform: 'rotate(' + (j * 360 / 84) + ' 150 150)', 'class': j % 7 ? '' : 'big' }, t);
  }
  function moonPath(ngayAm, r) {
    var p = (ngayAm - 1) / 29.53, wane = p > 0.5; if (wane) p = 1 - p;
    var c = Math.cos(2 * Math.PI * p), rx = Math.abs(c) * r;
    return { d: 'M0 ' + -r + 'A' + r + ' ' + r + ' 0 0 1 0 ' + r + 'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + (c > 0 ? 0 : 1) + ' 0 ' + -r + 'Z', wane: wane };
  }
  function day(info, color, dong1) {
    buildDial(); var w = $('dialChi'); if (!w) return;
    var dich = -info.chiNgay * 30;
    if (goc === null) goc = dich; else { var d = ((dich - goc) % 360 + 540) % 360 - 180; goc += d; }  // luôn xoay theo đường ngắn nhất
    w.style.setProperty('--g', goc + 'deg'); $('dialTick').style.setProperty('--g', (-goc * 0.5) + 'deg');
    w.querySelectorAll('text').forEach(function (x) { x.classList.toggle('on', +x.getAttribute('data-i') === info.chiNgay); });
    var m = moonPath(info.am.d, 56), mp = $('dialMoon'); mp.setAttribute('d', m.d); mp.setAttribute('transform', 'translate(150 150)' + (m.wane ? ' scale(-1 1)' : ''));
    root.style.setProperty('--mood', color); sky.mood(color);
    if (mini) { mini.lastChild.textContent = dong1; mini.style.setProperty('--c', color); }
  }

  // ---------- Viên tóm tắt ngày, hiện ở mép trên khi la bàn đã cuộn khỏi màn hình ----------
  var mini = null;
  function dungMini() {
    var h = document.querySelector('.hero'); if (!h || !window.IntersectionObserver) return;
    mini = tao('button', 'mini', document.body); mini.type = 'button'; mini.setAttribute('aria-label', 'Về đầu trang'); tao('i', '', mini); tao('span', '', mini);
    mini.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: off() ? 'auto' : 'smooth' }); });
    new IntersectionObserver(xetMini, { rootMargin: '-70px 0px 0px 0px' }).observe(h);
  }
  function xetMini() { if (!mini) return; var r = document.querySelector('.hero').getBoundingClientRect(); mini.classList.toggle('hien', r.height > 0 && r.bottom < 72); } // ẩn khi sang tab khác hoặc xem lịch tháng

  // ---------- Hàng 6 mặt dưới điểm ngày ----------
  function strip(list, mkIcon, onPick) {
    var box = $('matStrip'); if (!box) return; while (box.firstChild) box.removeChild(box.firstChild);
    list.forEach(function (x, i) {
      var b = tao('button', 'ms m' + x.muc); b.type = 'button'; b.style.setProperty('--k', i);
      b.setAttribute('aria-label', x.ten + ': ' + x.nhan + '. Bấm để xem chi tiết');
      b.appendChild(mkIcon(x.k)); tao('span', '', b).textContent = x.ten.split(' – ')[0];
      var v = tao('i', 'lv', b); for (var j = 0; j < 4; j++) tao('u', j <= x.muc ? 'f' : '', v);
      b.addEventListener('click', function () { onPick(i); }); box.appendChild(b);
    });
  }

  // ---------- Biểu đồ lục giác biến hình khi đổi Ngày / Tháng / Năm ----------
  var rad = null, radRaf = 0;
  function radar(list) {
    var s = $('matRadar'); if (!s) return; var n = list.length, cx = 150, cy = 105, R = 72;
    function pt(i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    function poly(vals) { return vals.map(function (v, i) { var p = pt(i, R * (v + 1) / 4); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
    if (!s.firstChild) {
      for (var g = 1; g <= 4; g++) sv('polygon', { points: poly(list.map(function () { return g - 1; })), 'class': 'rg' }, s);
      list.forEach(function (x, i) {
        var a = pt(i, R), t = pt(i, R + 13); sv('line', { x1: cx, y1: cy, x2: a[0], y2: a[1], 'class': 'rg' }, s);
        sv('text', { x: t[0], y: t[1] + 4, 'text-anchor': i % 3 === 0 ? 'middle' : i < 3 ? 'start' : 'end' }, s, x.ten.split(' – ')[0]);
      });
      sv('polygon', { 'class': 'rp' }, s); list.forEach(function () { sv('circle', { r: 4, 'class': 'rd' }, s); });
    }
    var to = list.map(function (x) { return x.muc; }), from = rad || to.map(function () { return -1; }), P = s.querySelector('.rp'), D = s.querySelectorAll('.rd');
    s.setAttribute('aria-label', 'Mức 6 mặt: ' + list.map(function (x) { return x.ten + ' ' + x.nhan.toLowerCase(); }).join(', '));
    list.forEach(function (x, i) { D[i].setAttribute('class', 'rd m' + x.muc); });
    function draw(v) { rad = v; P.setAttribute('points', poly(v)); v.forEach(function (q, i) { var p = pt(i, R * (q + 1) / 4); D[i].setAttribute('cx', p[0]); D[i].setAttribute('cy', p[1]); }); }
    cancelAnimationFrame(radRaf); if (off() || document.hidden || String(from) === String(to)) { draw(to); return; }
    var t0 = performance.now();
    (function f(t) {
      var p = Math.min(1, Math.max(0, (t - t0) / 650)), e = p >= 1 ? 1 : 1 + 1.9 * Math.pow(p - 1, 3) + 0.9 * Math.pow(p - 1, 2);
      draw(to.map(function (v, i) { return from[i] + (v - from[i]) * e; })); if (p < 1) radRaf = requestAnimationFrame(f);
    })(t0);
  }

  // ---------- Thẻ trồi lên khi cuộn tới ----------
  var io = null;
  function hien(goc1) {
    if (!goc1 || lite() || !window.IntersectionObserver) return;
    if (!io) io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        if (e.boundingClientRect.top > innerHeight * 0.6 && !lite()) e.target.animate([{ opacity: 0, transform: 'translate3d(0,38px,0) scale(.965)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: EASE });
      });
    }, { rootMargin: '0px 0px 30px 0px' });
    goc1.querySelectorAll('.card').forEach(function (n) { io.unobserve(n); io.observe(n); });
  }

  // ---------- Chuyển tab: trang cũ lùi ra, trang mới trượt vào theo hướng ----------
  var navA = null, morph = null;
  function nav(fn, dir) {
    var m = morph, v = view(); morph = null; dir = dir < 0 ? -1 : 1; if (navA) { navA.onfinish = null; navA.cancel(); navA = null; }
    if (lite() || document.hidden || !v) { fn(); window.scrollTo(0, 0); xetMini(); return; }
    if (m) { phong(fn, m); return; }
    var a = navA = v.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(' + -dir * 30 + 'px,0,0)' }], { duration: 110, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = function () {
      navA = null; fn(); a.cancel(); window.scrollTo(0, 0); xetMini(); var w = view(); if (!w) return;
      w.animate([{ opacity: 0, transform: 'translate3d(' + dir * 46 + 'px,0,0)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE }); hien(w);
    };
  }
  // Ô lịch phóng to thành trang ngày, và trang ngày thu về đúng ô của nó
  function phong(fn, m) {
    var r0 = m.from ? m.from.getBoundingClientRect() : null; fn(); window.scrollTo(0, 0); xetMini(); var n = m.to(); hien(view()); if (!n || !r0 || !r0.width) return;
    var r = n.getBoundingClientRect(), o = n.classList.contains('mcell');
    n.style.transformOrigin = '0 0'; n.style.zIndex = 5;
    n.animate([{ transform: 'translate3d(' + (r0.left - r.left) + 'px,' + (r0.top - r.top) + 'px,0) scale(' + r0.width / r.width + ',' + r0.height / r.height + ')', opacity: 0 }, { opacity: 1, offset: o ? 0.6 : 0.3 }, { transform: 'none', opacity: 1 }], { duration: o ? 440 : 500, easing: EASE })
      .onfinish = function () { n.style.transformOrigin = ''; n.style.zIndex = ''; };
    if (o) { // các ô khác lan ra từ ô đang chọn
      var c = [].slice.call(document.querySelectorAll('.mcell')), k = c.indexOf(n), y = Math.floor(k / 7), x = k % 7;
      c.forEach(function (q, i) { if (q !== n) q.animate([{ opacity: 0, transform: 'scale(.72)' }, { opacity: q.classList.contains('out') ? 0.38 : 1, transform: 'none' }], { duration: 380, delay: 30 * Math.hypot(Math.floor(i / 7) - y, i % 7 - x), easing: EASE, fill: 'backwards' }); });
    } else [].slice.call(view().querySelectorAll('.card')).filter(function (q) { return q !== n && q.getBoundingClientRect().top < innerHeight; }).forEach(function (q, i) {
      q.animate([{ opacity: 0, transform: 'translate3d(0,30px,0)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 120 + i * 50, easing: EASE, fill: 'backwards' });
    });
  }

  // ---------- Đổi sáng/tối: loang tròn từ điểm bấm ----------
  function theme(ev, mau, fn) {
    if (lite() || document.hidden) { fn(); return; }
    var x = ev.clientX || innerWidth / 2, y = ev.clientY || innerHeight / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
    if (document.startViewTransition) {
      var t = document.startViewTransition(fn);
      t.ready.then(function () { root.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 620, easing: EASE, pseudoElement: '::view-transition-new(root)' }); }).catch(function () { });
      t.finished.catch(function () { }); return;
    }
    var o = tao('i', 'loang', document.body); o.style.left = x + 'px'; o.style.top = y + 'px'; o.style.background = mau;
    var a = o.animate([{ transform: 'scale(0)' }, { transform: 'scale(' + r / 50 + ')' }], { duration: 430, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
    a.onfinish = function () { fn(); o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { o.remove(); }; };
  }

  // ---------- Đổi ngày: trượt theo ngón tay, mép màn hình hiện trước ngày sắp tới ----------
  var vao = 0, pk = null;
  function slideIn(node, dir) {
    if (off()) return; var x = vao || dir * 60; vao = 0;
    node.getAnimations().forEach(function (a) { a.cancel(); });
    node.animate([{ transform: 'translate3d(' + x + 'px,0,0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: EASE });
    if (mini && !lite()) mini.lastChild.animate([{ opacity: 0, transform: 'translateX(' + dir * 14 + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
    sky.warp(dir);
  }
  function peek(dx, xem) {
    if (!pk) { pk = tao('div', 'peek', document.body); pk.setAttribute('aria-hidden', 'true'); tao('b', '', pk); tao('span', '', pk); }
    var dir = dx < 0 ? 1 : -1, q = Math.min(1, Math.abs(dx) / (innerWidth * 0.26));
    if (pk._d !== dir) { var o = xem(dir); pk._d = dir; pk.className = 'peek ' + (dir > 0 ? 'phai' : 'trai'); pk.firstChild.textContent = o.t; pk.lastChild.textContent = o.p; pk.style.setProperty('--c', o.c || 'var(--primary)'); }
    pk.style.opacity = q; pk.style.transform = 'translate3d(' + dir * (1 - q) * 46 + 'px,-50%,0) scale(' + (0.86 + 0.14 * q) + ')'; pk.classList.toggle('du', q >= 1);
  }
  function tatPeek() { if (!pk || !pk._d) return; pk._d = 0; pk.style.opacity = 0; }
  function swipe(area, target, step, xem) {
    var sx, sy, t0, dx = 0, on = false, lock = 0, n = null;
    area.addEventListener('touchstart', function (e) {
      var x = e.touches[0].clientX; lock = 0; dx = 0;
      on = e.touches.length === 1 && x > 22 && x < innerWidth - 22 && !e.target.closest('input,select,textarea,dialog,.chips,.nhip'); // chừa mép cho thao tác quay lại của iPhone
      if (on) { sx = x; sy = e.touches[0].clientY; t0 = Date.now(); }
    }, { passive: true });
    area.addEventListener('touchmove', function (e) {
      if (!on) return; dx = e.touches[0].clientX - sx; var dy = e.touches[0].clientY - sy;
      if (!lock) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; lock = Math.abs(dx) > Math.abs(dy) * 1.2 ? 1 : 2; if (lock === 2) { on = false; return; }
        n = target(); n.style.willChange = 'transform,opacity'; n.style.transformOrigin = '50% ' + (window.pageYOffset + innerHeight / 2 - n.offsetTop) + 'px';
      }
      if (off()) return;
      n.style.transform = 'translate3d(' + dx + 'px,0,0) rotate(' + (dx / innerWidth * 1.5) + 'deg)'; n.style.opacity = 1 - Math.min(1, Math.abs(dx) / innerWidth) * 0.55; peek(dx, xem);
    }, { passive: true });
    function end(huy) {
      if (!on || lock !== 1) { on = false; return; } on = false; tatPeek();
      var k = n, v = dx / Math.max(1, Date.now() - t0), qua = !huy && (Math.abs(dx) > innerWidth * 0.26 || (Math.abs(v) > 0.45 && Math.abs(dx) > 36)), tr = k.style.transform, op = k.style.opacity;
      k.style.transform = k.style.opacity = '';
      function xong() { k.style.willChange = k.style.transformOrigin = ''; }
      if (off()) { xong(); if (qua) step(dx < 0 ? 1 : -1); return; }
      if (!qua) { if (tr) k.animate([{ transform: tr, opacity: op }, { transform: 'none', opacity: 1 }], { duration: 420, easing: SPRING }).onfinish = xong; else xong(); return; }
      rung(8); var dir = dx < 0 ? 1 : -1;
      k.animate([{ transform: tr || 'none', opacity: op || 1 }, { transform: 'translate3d(' + (-dir * innerWidth * 0.9) + 'px,0,0)', opacity: 0 }], { duration: 150, easing: 'ease-in', fill: 'forwards' })
        .onfinish = function () { xong(); vao = dir * innerWidth * 0.45; step(dir); };
    }
    area.addEventListener('touchend', function () { end(false); }, { passive: true });
    area.addEventListener('touchcancel', function () { end(true); }, { passive: true });
  }

  // ---------- Mục thu gọn: đóng mở êm, mở mục này thì mục kia cùng nhóm khép lại ----------
  var NHOM = ['acc', 'acc-mat', 'acc-ls'];
  function chay(d, a, b, xong) {
    d.style.overflow = 'hidden';
    var n = d._an = d.animate([{ height: a + 'px' }, { height: b + 'px' }], { duration: Math.min(460, 260 + Math.abs(b - a) * 0.25), easing: EASE });
    n.onfinish = function () { d._an = null; d.style.overflow = ''; if (xong) xong(); };
  }
  function ngat(d) { if (d._an) { d._an.onfinish = null; d._an.cancel(); d._an = null; d.style.overflow = ''; } }
  function mo(d, khongGiu) {
    if (d.open && !d.classList.contains('dong')) return;
    var s = d.querySelector('summary'), a = d.offsetHeight; ngat(d); d.classList.remove('dong'); d.open = true;
    if (!d.hasAttribute('data-rieng')) NHOM.forEach(function (g) { if (d.classList.contains(g)) document.querySelectorAll('details.' + g + '[open]:not([data-rieng])').forEach(function (x) { if (x !== d) dong(x); }); });
    if (off() || !d.offsetHeight) return;
    chay(d, a, d.offsetHeight); if (!khongGiu) giuCho(d, s);
  }
  function dong(d) {
    if (!d.open || d.classList.contains('dong')) return; var a = d.offsetHeight; ngat(d);
    if (off() || !a) { d.open = false; return; }
    var c = getComputedStyle(d), b = d.querySelector('summary').offsetHeight + ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce(function (t, k) { return t + parseFloat(c[k]); }, 0);
    d.classList.add('dong'); chay(d, a, b, function () { d.open = false; d.classList.remove('dong'); });
  }
  // Mục phía trên khép lại không được kéo tiêu đề vừa chạm trôi khỏi ngón tay; mở xong thì đưa nội dung vào tầm nhìn
  function giuCho(d, s) {
    var y0 = s.getBoundingClientRect().top, t0 = performance.now(), thoi = false; function huy() { thoi = true; }
    window.addEventListener('touchmove', huy, { passive: true, once: true }); window.addEventListener('wheel', huy, { passive: true, once: true });
    (function f() {
      if (thoi) return; var y = s.getBoundingClientRect().top; if (Math.abs(y - y0) > 0.5) window.scrollBy(0, y - y0);
      if (performance.now() - t0 < 500) { requestAnimationFrame(f); return; }
      window.removeEventListener('touchmove', huy); window.removeEventListener('wheel', huy);
      var r = d.getBoundingClientRect(), du = r.bottom - (innerHeight - 110); if (du > 0 && r.top > innerHeight * 0.4) window.scrollBy({ top: Math.min(du, r.top - 90), behavior: 'smooth' });
    })();
  }

  // ---------- Hộp thoại: trên điện thoại là tấm trượt từ đáy, kéo xuống để đóng ----------
  function moDlg(d) { clearTimeout(d._hen); d.classList.remove('dong'); d.inert = false; if (d.open) return; if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  function tat(d) { clearTimeout(d._hen); d.classList.remove('dong'); d.inert = false; d.style.transform = d.style.animation = ''; if (d.close) d.close(); else d.removeAttribute('open'); }
  function dongDlg(d) { if (!d.open || d.classList.contains('dong')) return; if (off()) { tat(d); return; } d.classList.add('dong'); d.inert = true; d._hen = setTimeout(function () { tat(d); }, 210); }
  function tayCam(d) {
    var t = tao('div', 'tay'), y0 = 0, dy = 0, t0 = 0, on = false; t.setAttribute('aria-hidden', 'true'); d.insertBefore(t, d.firstChild);
    t.addEventListener('touchstart', function (e) { on = !d.classList.contains('dong'); y0 = e.touches[0].clientY; dy = 0; t0 = Date.now(); if (on) d.style.animation = 'none'; }, { passive: true });
    t.addEventListener('touchmove', function (e) { if (!on) return; dy = Math.max(0, e.touches[0].clientY - y0); d.style.transform = 'translate3d(0,' + dy + 'px,0)'; }, { passive: true });
    function tha() {
      if (!on) return; on = false; var dongLai = dy > 110 || (dy > 24 && dy / Math.max(1, Date.now() - t0) > 0.6), tr = 'translate3d(0,' + dy + 'px,0)';
      d.style.transform = '';
      if (!dongLai) { d.animate([{ transform: tr }, { transform: 'none' }], { duration: 360, easing: SPRING }); return; }
      d.inert = true; var a = d.animate([{ transform: tr }, { transform: 'translate3d(0,100%,0)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }); a.onfinish = function () { tat(d); a.cancel(); };
    }
    t.addEventListener('touchend', tha, { passive: true }); t.addEventListener('touchcancel', tha, { passive: true });
  }

  // ---------- Nghiêng 3D: theo cảm biến điện thoại (tự bật trong Hồ sơ) hoặc theo chuột trên máy tính ----------
  var ng = { bat: false, x: 0, y: 0, dx: 0, dy: 0, g: null, b: null };
  function huong(e) {
    if (e.gamma == null || e.beta == null) return; var x = e.gamma, y = e.beta, a = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    if (a === 90) { x = e.beta; y = -e.gamma; } else if (a === -90 || a === 270) { x = -e.beta; y = e.gamma; }
    if (ng.g === null || Math.abs(x - ng.g) > 50 || Math.abs(y - ng.b) > 50) { ng.g = x; ng.b = y; }
    ng.g += (x - ng.g) * 0.015; ng.b += (y - ng.b) * 0.015;  // mốc trôi dần theo tư thế cầm máy
    ng.dx = kep((x - ng.g) / 15, 1); ng.dy = kep((y - ng.b) / 15, 1); if (Math.abs(ng.dx) + Math.abs(ng.dy) > 0.15) thuc();
  }
  function nghiengVe() {
    var ex = ng.dx - ng.x, ey = ng.dy - ng.y; if (Math.abs(ex) + Math.abs(ey) < 0.002) return; ng.x += ex * 0.13; ng.y += ey * 0.13;
    var d = $('ring'); if (d) d.style.transform = 'rotateX(' + (-ng.y * 15).toFixed(2) + 'deg) rotateY(' + (ng.x * 17).toFixed(2) + 'deg)';
  }
  function batNg() { ng.bat = true; root.setAttribute('data-ng', ''); }
  function xinNghieng() { // iPhone chỉ cho xin quyền trong lúc người dùng đang chạm
    var E = window.DeviceOrientationEvent; if (!E) return Promise.resolve(false); var p;
    try { p = typeof E.requestPermission === 'function' ? E.requestPermission() : Promise.resolve('granted'); } catch (e) { return Promise.resolve(false); }
    return p.then(function (r) { if (r !== 'granted') return false; ng.g = null; window.addEventListener('deviceorientation', huong); batNg(); thuc(); return true; }, function () { return false; });
  }
  function tatNghieng() { window.removeEventListener('deviceorientation', huong); ng.dx = ng.dy = ng.x = ng.y = 0; ng.bat = false; root.removeAttribute('data-ng'); var d = $('ring'); if (d) d.style.transform = ''; }
  function caiNghieng() {
    var box = $('ngBox'), seg = $('ngSeg'), msg = $('ngMsg'), chu = msg && msg.textContent; if (!box || !window.DeviceOrientationEvent || !navigator.maxTouchPoints) return; box.hidden = false;
    function danh(v) { seg.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-ng') === v)); }); }
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; msg.textContent = chu;
      if (b.getAttribute('data-ng') === '0') { tatNghieng(); danh('0'); luu(KEY_NG, '0'); return; }
      xinNghieng().then(function (ok) { danh(ok ? '1' : '0'); luu(KEY_NG, ok ? '1' : '0'); if (!ok) msg.textContent = 'Máy chưa cho phép dùng cảm biến. Đóng hẳn app, mở lại rồi bấm Bật và chọn Cho phép.'; });
    });
    if (doc(KEY_NG) !== '1') return; danh('1');
    if (typeof window.DeviceOrientationEvent.requestPermission !== 'function') { xinNghieng(); return; }
    document.addEventListener('click', function () { xinNghieng(); }, { once: true });
  }

  // ---------- Bầu trời: cực quang đổi màu theo điểm ngày và sao, vẽ trên một canvas, 30 hình/giây ----------
  var sky = (function () {
    var cv, c, W = 0, H = 0, D = 1, st = [], raf = 0, last = 0, tg = 0, vx = 0, A = null, B = null, mau = '', tron = 1, TIM = null;
    function vet(m) { // đốm màu nhỏ, phóng to lên thành quầng sáng nên rất nhẹ
      var s = document.createElement('canvas'), n = 96, g, r, v = parseInt(m.slice(1), 16), k = (v >> 16) + ',' + (v >> 8 & 255) + ',' + (v & 255); s.width = s.height = n; g = s.getContext('2d'); r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      for (var i = 0; i <= 10; i++) r.addColorStop(i / 10, 'rgba(' + k + ',' + Math.pow(Math.cos(i * Math.PI / 20), 2).toFixed(3) + ')');
      g.fillStyle = r; g.fillRect(0, 0, n, n); return s;
    }
    function size() {
      if (!cv) return; D = Math.min(1.5, devicePixelRatio || 1); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      var n = Math.min(120, Math.round(W * H / 6000)); st = [];
      for (var i = 0; i < n; i++) st.push({ x: Math.random() * W, y: Math.random() * H, z: 0.25 + Math.random() * 0.75, p: Math.random() * 6.3, s: 0.6 + Math.random() * 1.6, g: Math.random() < 0.14 });
    }
    function quang(img, x, y, w, h, a) { if (!img || a < 0.004) return; c.globalAlpha = a; c.drawImage(img, x - w / 2, y - h / 2, w, h); }
    function paint() {
      if (!c) return; var light = root.getAttribute('data-theme') === 'light', a = light ? 0.32 : root.hasAttribute('data-oled') ? 0.26 : 0.38, s = tg / 1000, M = Math.max(W, H), y0 = window.pageYOffset;
      c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
      var x1 = W / 2 + Math.sin(s * 0.16) * M * 0.16 + ng.x * 34, y1 = -M * 0.03 + Math.sin(s * 0.11 + 1) * M * 0.05 + ng.y * 20;
      quang(B, x1, y1, M * 1.3, M * 0.72, a * (1 - tron)); quang(A, x1, y1, M * 1.3, M * 0.72, a * tron);
      quang(TIM, W / 2 + M * 0.26 + Math.sin(s * 0.09 + 2) * M * 0.12 - ng.x * 24, H * 0.5 + M * 0.28 + Math.cos(s * 0.12) * M * 0.06, M * 0.95, M * 0.62, light ? 0.13 : 0.24);
      c.lineCap = 'round';
      for (var i = 0; i < st.length; i++) {
        var q = st[i]; q.x = ((q.x - vx * q.z - 0.04 * q.z) % W + W) % W;
        var x = ((q.x + ng.x * 30 * q.z) % W + W) % W, y = ((q.y - y0 * 0.06 * q.z + ng.y * 30 * q.z) % H + H) % H, al = (light ? 0.16 : 0.28) + 0.42 * q.z * (0.5 + 0.5 * Math.sin(tg / 900 * q.s + q.p));
        c.globalAlpha = light ? al * 0.6 : al; c.strokeStyle = c.fillStyle = light ? (q.g ? '#b45309' : '#6d28d9') : (q.g ? '#fcd34d' : '#dfe6ff');
        if (Math.abs(vx) > 0.6) { c.lineWidth = q.z * 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + vx * q.z * 3, y); c.stroke(); }
        else { c.beginPath(); c.arc(x, y, q.z * 1.25, 0, 6.3); c.fill(); }
      }
      c.globalAlpha = 1;
    }
    function loop(t) {
      raf = requestAnimationFrame(loop); if (ng.bat) nghiengVe(); var dt = t - last; if (dt < (Math.abs(vx) > 0.6 ? 15 : 32)) return; last = t; dt = Math.min(dt, 60);
      tg += dt; if (tron < 1) tron = Math.min(1, tron + dt / 900); vx *= 0.93; if (Math.abs(vx) < 0.05) vx = 0; paint();
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    function start() { stop(); if (!c) return; if (lite() || document.hidden || root.hasAttribute('data-nghi')) { tron = 1; vx = 0; paint(); return; } last = performance.now(); paint(); raf = requestAnimationFrame(loop); }
    return {
      init: function () {
        cv = $('sky'); if (!cv || !cv.getContext) return; c = cv.getContext('2d'); TIM = vet('#7c3aed'); size(); var h;
        window.addEventListener('resize', function () { if (Math.abs(cv.clientWidth - W) < 2 && Math.abs(cv.clientHeight - H) < 120) return; clearTimeout(h); h = setTimeout(function () { size(); start(); }, 150); });
        document.addEventListener('visibilitychange', start); start();
      },
      start: start, stop: stop, warp: function (d) { if (raf) vx = d * 22; },
      mood: function (m) { if (!c || m === mau) return; mau = m; B = A; A = vet(m); tron = B && raf ? 0 : 1; if (!raf) paint(); }
    };
  })();

  // ---------- Khởi tạo ----------
  function init() {
    sky.init(); setLevel(doc(KEY)); dungMini(); caiNghieng(); thuc();
    document.querySelectorAll('#fxSeg button').forEach(function (b) { b.addEventListener('click', function () { setLevel(b.getAttribute('data-lv'), true); }); });
    if (mq.addEventListener) mq.addEventListener('change', sky.start);
    ['touchstart', 'pointermove', 'scroll', 'keydown'].forEach(function (k) { window.addEventListener(k, thuc, { passive: true }); }); // touchstart cũng để iPhone nhận trạng thái :active
    // Nút chọn trượt: vị trí thanh màu theo nút đang bật
    document.querySelectorAll('.mode-seg').forEach(function (s) {
      function dat() { [].forEach.call(s.children, function (b, i) { if (b.getAttribute('aria-pressed') === 'true') s.style.setProperty('--i', i); }); }
      s.style.setProperty('--n', s.children.length); dat(); s.classList.add('tr'); new MutationObserver(dat).observe(s, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    });
    // Mục thu gọn
    document.addEventListener('click', function (e) {
      var s = e.target.closest('summary'), d = s && s.parentNode; if (!d || d.tagName !== 'DETAILS' || off()) return;
      e.preventDefault(); if (d.open && !d.classList.contains('dong')) dong(d); else mo(d);
    });
    // Hộp thoại
    document.querySelectorAll('dialog').forEach(function (d) { tayCam(d); d.addEventListener('cancel', function (e) { e.preventDefault(); dongDlg(d); }); });
    var xem = $('dlgCung'); if (xem) xem.addEventListener('click', function (e) { var r = xem.getBoundingClientRect(); if (e.target === xem && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) dongDlg(xem); });
    // Gợn sóng khi chạm
    document.addEventListener('pointerdown', function (e) {
      if (lite()) return; var b = e.target.closest('.btn,.icon-btn,.chip-btn,.who-btn,.chip,.ms,.mcell,.dep-o,.moc-o,.loc button,.nhip-doc,.tabbar a,.week button,.mm-row.tap'); if (!b) return;
      var r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height) * 2.2; s.className = 'gon'; s.setAttribute('aria-hidden', 'true');
      s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px'; b.appendChild(s); setTimeout(function () { s.remove(); }, 650);
    }, { passive: true });
    // Máy có chuột: ánh sáng chạy theo con trỏ, la bàn nghiêng 3D
    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      document.addEventListener('pointermove', function (e) {
        var k = e.target.closest && e.target.closest('.card'); if (!k || lite()) return; var r = k.getBoundingClientRect();
        k.style.setProperty('--mx', (e.clientX - r.left) + 'px'); k.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
      var h = document.querySelector('.hero');
      if (h) { h.addEventListener('pointermove', function (e) { if (lite()) return; if (!ng.bat) batNg(); var r = h.getBoundingClientRect(); ng.dx = kep((e.clientX - r.left) / r.width * 2 - 1, 1) * 0.7; ng.dy = kep((e.clientY - r.top) / r.height * 2 - 1, 1) * 0.7; }); h.addEventListener('pointerleave', function () { ng.dx = ng.dy = 0; }); }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.FX = { count: count, day: day, strip: strip, radar: radar, nav: nav, theme: theme, slideIn: slideIn, swipe: swipe, hien: hien, mo: mo, dong: dong, moDlg: moDlg, dongDlg: dongDlg, setMorph: function (from, to) { morph = { from: from, to: to }; } };
})();
