/* Bộ hiệu ứng giao diện "La bàn thiên văn". Không dùng thư viện ngoài.
   App vẫn chạy đủ chức năng nếu file này không tải được. Mức hiệu ứng: day (đầy đủ) | nhe (nhẹ, tiết kiệm pin). */
(function () {
  'use strict';
  var root = document.documentElement, NS = 'http://www.w3.org/2000/svg', KEY = 'tuvi.fx';
  var CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var EASE = 'cubic-bezier(.22,1,.36,1)', SPRING = 'cubic-bezier(.34,1.45,.64,1)';
  function $(id) { return document.getElementById(id); }
  function off() { return mq.matches; }                       // máy bật giảm chuyển động: tắt hết
  function lite() { return off() || root.getAttribute('data-fx') === 'nhe'; }
  function sv(tag, at, parent, text) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (text) e.textContent = text; if (parent) parent.appendChild(e); return e; }
  function rung(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }

  // ---------- Mức hiệu ứng ----------
  function setLevel(v, store) {
    v = v === 'nhe' ? 'nhe' : 'day'; root.setAttribute('data-fx', v);
    document.querySelectorAll('#fxSeg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lv') === v)); });
    if (store) { try { localStorage.setItem(KEY, v); } catch (e) { } }
    sky.start();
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
  function day(info, color) {
    buildDial(); var w = $('dialChi'); if (!w) return;
    var dich = -info.chiNgay * 30;
    if (goc === null) goc = dich; else { var d = ((dich - goc) % 360 + 540) % 360 - 180; goc += d; }  // luôn xoay theo đường ngắn nhất
    w.style.transform = 'rotate(' + goc + 'deg)'; $('dialTick').style.transform = 'rotate(' + (-goc * 0.5) + 'deg)';
    w.querySelectorAll('text').forEach(function (x) { x.classList.toggle('on', +x.getAttribute('data-i') === info.chiNgay); });
    var m = moonPath(info.am.d, 56), mp = $('dialMoon'); mp.setAttribute('d', m.d); mp.setAttribute('transform', 'translate(150 150)' + (m.wane ? ' scale(-1 1)' : ''));
    root.style.setProperty('--mood', color);
  }

  // ---------- Hàng 6 mặt dưới điểm ngày ----------
  function strip(list, mkIcon, onPick) {
    var box = $('matStrip'); if (!box) return; while (box.firstChild) box.removeChild(box.firstChild);
    list.forEach(function (x, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ms m' + x.muc; b.style.setProperty('--k', i);
      b.setAttribute('aria-label', x.ten + ': ' + x.nhan + '. Bấm để xem chi tiết');
      b.appendChild(mkIcon(x.k)); var n = document.createElement('span'); n.textContent = x.ten.split(' – ')[0]; b.appendChild(n);
      var v = document.createElement('i'); v.className = 'lv'; for (var j = 0; j < 4; j++) { var u = document.createElement('u'); if (j <= x.muc) u.className = 'f'; v.appendChild(u); } b.appendChild(v);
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
    cancelAnimationFrame(radRaf); if (off() || document.hidden) { draw(to); return; }
    var t0 = performance.now();
    (function f(t) {
      var p = Math.min(1, Math.max(0, (t - t0) / 650)), e = p >= 1 ? 1 : 1 + 1.9 * Math.pow(p - 1, 3) + 0.9 * Math.pow(p - 1, 2);
      draw(to.map(function (v, i) { return from[i] + (v - from[i]) * e; })); if (p < 1) radRaf = requestAnimationFrame(f);
    })(t0);
  }

  // ---------- Chuyển cảnh giữa các tab, ô lịch phóng thành trang ngày ----------
  var morph = null, cur = null;
  function canVT() { return !!document.startViewTransition && !lite() && !document.hidden; }
  function vt(cls, fn) {
    if (cur) { try { cur.skipTransition(); } catch (e) { } }
    root.setAttribute('data-vt', cls); var t = cur = document.startViewTransition(fn);
    t.ready.catch(function () { }); t.updateCallbackDone.catch(function () { });
    t.finished.catch(function () { }).then(function () { if (cur === t) { cur = null; root.removeAttribute('data-vt'); } });
    return t;
  }
  function nav(fn, dir) {
    var m = morph; morph = null; if (!canVT()) { fn(); return; }
    if (m && m.from) m.from.style.viewTransitionName = 'o-ngay';
    var dich;
    var t = vt(m ? 'morph' : dir < 0 ? 'lui' : 'toi', function () {
      if (m && m.from) m.from.style.viewTransitionName = '';
      fn(); window.scrollTo(0, 0); dich = m && m.to(); if (dich) dich.style.viewTransitionName = 'o-ngay';
    });
    t.finished.catch(function () { }).then(function () { if (dich) dich.style.viewTransitionName = ''; });
  }
  // Đổi sáng/tối: loang tròn từ điểm bấm
  function theme(ev, fn) {
    if (!canVT()) { fn(); return; }
    var x = ev.clientX || innerWidth / 2, y = ev.clientY || innerHeight / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    vt('theme', fn).ready.then(function () {
      root.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 620, easing: EASE, pseudoElement: '::view-transition-new(root)' });
    }).catch(function () { });
  }

  // ---------- Đổi ngày: trượt theo ngón tay ----------
  var vao = 0;
  function slideIn(node, dir) {
    if (off()) return; var x = vao || dir * 60; vao = 0;
    node.getAnimations().forEach(function (a) { a.cancel(); });
    node.animate([{ transform: 'translate3d(' + x + 'px,0,0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: EASE });
    sky.warp(dir);
  }
  function swipe(area, target, step) {
    var sx, sy, t0, dx = 0, on = false, lock = 0;
    area.addEventListener('touchstart', function (e) {
      on = e.touches.length === 1 && !e.target.closest('input,select,textarea,dialog,.chips'); lock = 0; dx = 0;
      if (on) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; t0 = Date.now(); }
    }, { passive: true });
    area.addEventListener('touchmove', function (e) {
      if (!on) return; dx = e.touches[0].clientX - sx; var dy = e.touches[0].clientY - sy;
      if (!lock) { if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; lock = Math.abs(dx) > Math.abs(dy) * 1.2 ? 1 : 2; }
      if (lock === 2) { on = false; return; }
      if (off()) return; var n = target(), k = Math.min(1, Math.abs(dx) / innerWidth);
      n.style.transform = 'translate3d(' + dx + 'px,0,0) rotate(' + (dx / innerWidth * 1.5) + 'deg)'; n.style.transformOrigin = '50% ' + (scrollY + innerHeight / 2 - n.offsetTop) + 'px'; n.style.opacity = 1 - k * 0.55;
    }, { passive: true });
    function end(huy) {
      if (!on || lock !== 1) { on = false; return; } on = false;
      var n = target(), v = dx / Math.max(1, Date.now() - t0), qua = !huy && (Math.abs(dx) > innerWidth * 0.26 || (Math.abs(v) > 0.45 && Math.abs(dx) > 36)), tr = n.style.transform, op = n.style.opacity;
      n.style.transform = ''; n.style.opacity = '';
      if (off()) { if (qua) step(dx < 0 ? 1 : -1); return; }
      if (!qua) { if (tr) n.animate([{ transform: tr, opacity: op }, { transform: 'none', opacity: 1 }], { duration: 420, easing: SPRING }); return; }
      rung(8); var dir = dx < 0 ? 1 : -1;
      n.animate([{ transform: tr || 'none', opacity: op || 1 }, { transform: 'translate3d(' + (-dir * innerWidth * 0.9) + 'px,0,0)', opacity: 0 }], { duration: 150, easing: 'ease-in', fill: 'forwards' })
        .onfinish = function () { vao = dir * innerWidth * 0.45; step(dir); };
    }
    area.addEventListener('touchend', function () { end(false); }, { passive: true });
    area.addEventListener('touchcancel', function () { end(true); }, { passive: true });
  }

  // ---------- Bầu trời sao: 30 hình/giây, dừng khi ẩn tab ----------
  var sky = (function () {
    var cv, c, W, H, D, st = [], raf = 0, last = 0, vx = 0, sc = 0;
    function size() {
      if (!cv) return; D = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D;
      var n = Math.min(120, Math.round(W * H / 6500)); st = [];
      for (var i = 0; i < n; i++) st.push({ x: Math.random() * W, y: Math.random() * H, z: 0.25 + Math.random() * 0.75, p: Math.random() * 6.3, s: 0.6 + Math.random() * 1.6, g: Math.random() < 0.14 });
      paint(0);
    }
    function paint(t) {
      if (!c) return; var light = root.getAttribute('data-theme') === 'light', y0 = scrollY; c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); c.lineCap = 'round';
      for (var i = 0; i < st.length; i++) {
        var q = st[i]; q.x = ((q.x - vx * q.z - 0.04 * q.z) % W + W) % W; var y = ((q.y - y0 * 0.06 * q.z) % H + H) % H, a = (light ? 0.16 : 0.28) + 0.42 * q.z * (0.5 + 0.5 * Math.sin(t / 900 * q.s + q.p));
        c.globalAlpha = light ? a * 0.6 : a; c.strokeStyle = c.fillStyle = light ? (q.g ? '#b45309' : '#6d28d9') : (q.g ? '#fcd34d' : '#dfe6ff');
        if (Math.abs(vx) > 0.6) { c.lineWidth = q.z * 1.6; c.beginPath(); c.moveTo(q.x, y); c.lineTo(q.x + vx * q.z * 3, y); c.stroke(); }
        else { c.beginPath(); c.arc(q.x, y, q.z * 1.25, 0, 6.3); c.fill(); }
      }
      c.globalAlpha = 1;
    }
    function loop(t) { raf = requestAnimationFrame(loop); if (t - last < (Math.abs(vx) > 0.6 ? 15 : 32)) return; last = t; vx *= 0.93; if (Math.abs(vx) < 0.05) vx = 0; paint(t); }
    function start() { cancelAnimationFrame(raf); raf = 0; if (!c) return; paint(0); if (!lite() && !document.hidden) raf = requestAnimationFrame(loop); }
    return {
      init: function () { cv = $('sky'); if (!cv) return; c = cv.getContext('2d'); size(); var h; addEventListener('resize', function () { if (innerWidth === W && Math.abs(innerHeight - H) < 120) return; clearTimeout(h); h = setTimeout(function () { size(); start(); }, 150); }); document.addEventListener('visibilitychange', start); start(); },
      start: start, warp: function (d) { if (!lite()) vx = d * 22; }
    };
  })();

  // ---------- Khởi tạo ----------
  function init() {
    var lv = null; try { lv = localStorage.getItem(KEY); } catch (e) { }
    if (document.startViewTransition) root.classList.add('has-vt');
    sky.init(); setLevel(lv);
    document.querySelectorAll('#fxSeg button').forEach(function (b) { b.addEventListener('click', function () { setLevel(b.getAttribute('data-lv'), true); }); });
    if (mq.addEventListener) mq.addEventListener('change', sky.start);
    // Gợn sóng khi chạm
    document.addEventListener('pointerdown', function (e) {
      if (lite()) return; var b = e.target.closest('.btn,.icon-btn,.chip-btn,.who-btn,.chip,.ms,.mcell,.tabbar a,.week button,.mm-row.tap'); if (!b) return;
      var r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height) * 2.2; s.className = 'gon'; s.setAttribute('aria-hidden', 'true');
      s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px'; b.appendChild(s); setTimeout(function () { s.remove(); }, 650);
    }, { passive: true });
    // Ánh sáng chạy theo chuột và nghiêng 3D (chỉ máy có chuột)
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      document.addEventListener('pointermove', function (e) {
        var k = e.target.closest && e.target.closest('.card'); if (!k || lite()) return; var r = k.getBoundingClientRect();
        k.style.setProperty('--mx', (e.clientX - r.left) + 'px'); k.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
      var h = document.querySelector('.hero'), dl = document.querySelector('.dial');
      if (h && dl) { h.addEventListener('pointermove', function (e) { if (lite()) return; var r = h.getBoundingClientRect(); dl.style.transform = 'perspective(700px) rotateY(' + ((e.clientX - r.left) / r.width - 0.5) * 22 + 'deg) rotateX(' + (0.5 - (e.clientY - r.top) / r.height) * 22 + 'deg)'; }); h.addEventListener('pointerleave', function () { dl.style.transform = ''; }); }
    }
    // Mở một mục làm mục phía trên đóng lại: giữ tiêu đề vừa bấm trong màn hình
    document.addEventListener('click', function (e) {
      var s = e.target.closest('summary'); if (!s) return;
      setTimeout(function () { var y = s.getBoundingClientRect().top; if (y < 8) window.scrollBy({ top: y - 72, behavior: off() ? 'auto' : 'smooth' }); }, 380);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.FX = { count: count, day: day, strip: strip, radar: radar, nav: nav, theme: theme, slideIn: slideIn, swipe: swipe, off: off, setMorph: function (from, to) { morph = { from: from, to: to }; } };
})();
