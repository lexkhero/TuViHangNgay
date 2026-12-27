/* Tử vi hằng ngày - giao diện (PWA). Tính toán trong lich-core.js và laso.js, chạy hoàn toàn trên máy. */
(function () {
  'use strict';
  var LC = window.LichCore, LS = window.LaSo;
  var KEY = 'tuvi.data.v2', KEY_V1 = 'tuvi.profile.v1';
  var $ = function (id) { return document.getElementById(id); };
  var THU_NGAN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  var data = { profiles: [], activeId: null, events: [] };
  var sel = null, route = 'ngay', mode = 'day', moreOpen = { nen: false, ky: false };

  // ================= tiện ích =================
  var SVGNS = 'http://www.w3.org/2000/svg';
  var PATHS = {
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
    cake: 'M4 21h16M5 21v-7h14v7M8 14V9M12 14V7M16 14V9', bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 0 0 4 0',
    alert: 'M12 3l10 18H2zM12 10v5M12 18h.01', check: 'M5 12.5l4.5 4.5L19 7.5', cross: 'M6 6l12 12M18 6L6 18',
    edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.4 3.6-8 8-8s8 3.6 8 8', compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z'
  };
  function icon(name) {
    var s = document.createElementNS(SVGNS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ico'); s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(SVGNS, 'path'); p.setAttribute('d', PATHS[name]); s.appendChild(p); return s;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(o) { return o.y + '-' + pad(o.m) + '-' + pad(o.d); }
  function dm(o) { return pad(o.d) + '/' + pad(o.m); }
  function parseISO(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return null; var y = +m[1], mo = +m[2], d = +m[3]; return LC.validDate(y, mo, d) ? { y: y, m: mo, d: d } : null; }
  function today() { var t = LC.todayVN(); return { y: t.y, m: t.m, d: t.d }; }
  function jdOf(o) { return LC.jdFromDate(o.d, o.m, o.y); }
  function tier(s) { return s >= 72 ? 't-great' : s >= 60 ? 't-good' : s >= 45 ? 't-mid' : s >= 32 ? 't-care' : 't-bad'; }
  function tierColor(s) { return s >= 60 ? '#34d399' : s >= 45 ? '#fbbf24' : s >= 32 ? '#fb923c' : '#f87171'; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function reduced() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  // ================= dữ liệu =================
  function validProfile(p) {
    if (!p || typeof p !== 'object') return false;
    if (typeof p.ten !== 'string' || !p.ten.trim() || p.ten.length > 40) return false;
    if (p.gioiTinh !== 'nam' && p.gioiTinh !== 'nu') return false;
    if (!LC.validDate(p.y, p.m, p.d) || p.y < 1900 || jdOf(p) > jdOf(today())) return false;
    return Number.isInteger(p.gio) && p.gio >= -1 && p.gio <= 11;
  }
  function validEvent(e) {
    if (!e || typeof e !== 'object' || typeof e.ten !== 'string' || !e.ten.trim() || e.ten.length > 60) return false;
    if (e.loai !== 'am' && e.loai !== 'duong') return false;
    if (!Number.isInteger(e.m) || e.m < 1 || e.m > 12 || !Number.isInteger(e.d)) return false;
    if (e.loai === 'am' ? (e.d < 1 || e.d > 30) : !LC.validDate(2024, e.m, e.d)) return false;
    return Number.isInteger(e.nhacTruoc) && e.nhacTruoc >= 0 && e.nhacTruoc <= 30;
  }
  function sanitize(obj) {
    var out = { profiles: [], activeId: null, events: [] };
    if (!obj || typeof obj !== 'object') return out;
    (Array.isArray(obj.profiles) ? obj.profiles : []).forEach(function (p) { if (validProfile(p)) out.profiles.push({ id: String(p.id || uid()), ten: p.ten.trim(), gioiTinh: p.gioiTinh, d: p.d, m: p.m, y: p.y, gio: p.gio }); });
    (Array.isArray(obj.events) ? obj.events : []).forEach(function (e) { if (validEvent(e)) out.events.push({ id: String(e.id || uid()), ten: e.ten.trim(), loai: e.loai, d: e.d, m: e.m, nhacTruoc: e.nhacTruoc }); });
    out.activeId = out.profiles.some(function (p) { return p.id === obj.activeId; }) ? obj.activeId : (out.profiles[0] ? out.profiles[0].id : null);
    return out;
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { data = sanitize(JSON.parse(raw)); return; }
      var v1 = localStorage.getItem(KEY_V1); // chuyển dữ liệu bản cũ
      if (v1) { var p = JSON.parse(v1); data = sanitize({ profiles: [{ ten: 'Tôi', gioiTinh: 'nam', d: p.d, m: p.m, y: p.y, gio: p.gio }] }); save(); }
    } catch (e) { data = sanitize(null); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { } }
  // Thông tin cố định của chủ app: luôn có sẵn sau khi đẩy git hoặc xóa bộ nhớ trình duyệt.
  var DEFAULT_PROFILE = { id: 'mr-lee', ten: 'Mr.Lee', gioiTinh: 'nam', d: 5, m: 5, y: 1990, gio: 2 };
  var DEFAULT_EVENT = { id: 'gio-bo', ten: 'Giỗ bố', loai: 'am', d: 21, m: 3, nhacTruoc: 3 };
  function ensureDefaults() {
    var changed = false;
    if (!data.profiles.some(function (p) { return p.d === DEFAULT_PROFILE.d && p.m === DEFAULT_PROFILE.m && p.y === DEFAULT_PROFILE.y; })) {
      data.profiles.push(Object.assign({}, DEFAULT_PROFILE)); changed = true;
    }
    if (!data.activeId) data.activeId = DEFAULT_PROFILE.id;
    if (!data.events.some(function (e) { return e.ten === DEFAULT_EVENT.ten; })) {
      data.events.push(Object.assign({}, DEFAULT_EVENT)); changed = true;
    }
    if (changed) save();
  }
  function active() { for (var i = 0; i < data.profiles.length; i++) if (data.profiles[i].id === data.activeId) return data.profiles[i]; return null; }

  // ================= điều hướng =================
  var TITLES = { ngay: 'Tử vi hằng ngày', chon: 'Chọn ngày tốt', laso: 'Lá số tử vi', sukien: 'Sự kiện riêng', hoso: 'Hồ sơ' };
  function parseRoute() {
    var h = (location.hash || '').replace(/^#\/?/, ''), parts = h.split('/');
    var old = parseISO(h); if (old) return { r: 'ngay', d: old, m: 'day' }; // tương thích #YYYY-MM-DD
    if (parts[0] === 'thang') return { r: 'ngay', d: parseISO(parts[1]), m: 'month' };
    var r = TITLES[parts[0]] ? parts[0] : 'ngay';
    return { r: r, d: r === 'ngay' ? parseISO(parts[1]) : null, m: 'day' };
  }
  // Quay lại tab sau một lúc (hoặc đã sang ngày mới) thì tự về ngày hiện tại
  var LAST_KEY = 'tuvi.last', VE_HOM_NAY_MS = 10 * 60 * 1000;
  function saveLast() { try { localStorage.setItem(LAST_KEY, JSON.stringify({ h: location.hash, t: Date.now(), day: iso(today()) })); } catch (e) { } }
  function daLau(o) { return !!o && (Date.now() - o.t > VE_HOM_NAY_MS || o.day !== iso(today())); }
  function docLast() { try { return JSON.parse(localStorage.getItem(LAST_KEY) || 'null'); } catch (e) { return null; } }
  function veHomNay() {
    if (document.hidden || !daLau(docLast())) return;
    if (document.querySelector('dialog[open]')) return; // đang nhập dở thì không đổi
    sel = today(); if (route === 'ngay') { mode = 'day'; renderNgay(); }
    saveLast();
  }
  function hashFor(r, d, m) { return r === 'ngay' ? '#/' + (m === 'month' ? 'thang' : 'ngay') + (d ? '/' + iso(d) : '') : '#/' + r; }
  function go(r, d, m) { var h = hashFor(r, d, m || 'day'); if (location.hash !== h) location.hash = h; else applyRoute(); }
  var FX = window.FX || null, TABS = Object.keys(TITLES);
  function chuyenTrang() { // chuyển trang có hiệu ứng; không có FX thì đổi thẳng
    var i = TABS.indexOf(route), j = TABS.indexOf(parseRoute().r);
    if (FX) FX.nav(applyRoute, j - i || 1); else applyRoute();
  }
  function applyRoute() {
    var pr = parseRoute(); route = pr.r; if (pr.d) sel = pr.d; if (!sel) sel = today(); if (route === 'ngay') mode = pr.m;
    Object.keys(TITLES).forEach(function (k) { $('v-' + k).hidden = k !== route; });
    document.querySelectorAll('.tabbar a').forEach(function (a) { var on = a.getAttribute('data-tab') === route; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.querySelector('.tabbar').style.setProperty('--i', TABS.indexOf(route)); $('pageTitle').textContent = TITLES[route];
    renderWho(); ({ ngay: renderNgay, chon: renderChonInit, laso: renderLaSo, sukien: renderSuKien, hoso: renderHoSo })[route]();
  }
  function renderWho() {
    var p = active(), b = $('btnWho'); clear(b); b.appendChild(icon('user'));
    var full = p ? p.ten : 'Thêm người', words = full.trim().split(/\s+/), short = p ? words[words.length - 1] : 'Thêm';
    b.appendChild(el('span', 'full', full)); b.appendChild(el('span', 'short', short));
    b.setAttribute('aria-label', p ? 'Đang xem: ' + full + '. Bấm để đổi người' : 'Thêm người');
  }
  function amText(d) { var a = LC.solarToLunar(d.d, d.m, d.y); return a.d + '/' + a.m + (a.leap ? ' nhuận' : '') + ' âm'; }
  function vnDate(d) { return pad(d.d) + '/' + pad(d.m) + '/' + d.y; }
  function addMonths(d, n) { var m = d.m - 1 + n, y = d.y + Math.floor(m / 12); m = LC.mod(m, 12) + 1; var day = d.d; while (!LC.validDate(y, m, day)) day--; return { y: y, m: m, d: day }; }
  function setMode(m) {
    if (m === mode) return;
    if (FX) { if (m === 'month') FX.setMorph(document.querySelector('.hero'), function () { return document.querySelector('.mcell.sel'); }); else FX.setMorph(document.querySelector('.mcell.sel'), function () { return document.querySelector('.hero'); }); }
    go('ngay', sel, m); // mode được đặt lại trong applyRoute
  }
  function xemTruoc(n) { // ngày (hoặc tháng) sẽ tới khi vuốt, hiện ở mép màn hình
    if (mode === 'month') { var m = addMonths(sel, n); return { t: 'Tháng ' + m.m + '/' + m.y, p: '' }; }
    var d = LC.addDays(sel.y, sel.m, sel.d, n), x = LC.dayInfo(d.y, d.m, d.d, active()); return { t: THU_NGAN[x.thuIdx] + ' ' + dm(d), p: x.diem + ' điểm · ' + x.xepLoai, c: tierColor(x.diem) };
  }
  function step(n) {
    if (mode === 'month') sel = addMonths(sel, n); else sel = LC.addDays(sel.y, sel.m, sel.d, n);
    if (sel.y < 1900 || sel.y > 2100) sel = today();
    renderNgay(n);
  }

  // ================= NGÀY =================
  function renderNgay(dir) {
    var month = mode === 'month';
    $('mDay').setAttribute('aria-pressed', String(!month)); $('mMonth').setAttribute('aria-pressed', String(month));
    $('monthView').hidden = !month; $('dayView').hidden = month;
    $('btnPrev').setAttribute('aria-label', month ? 'Tháng trước' : 'Ngày trước'); $('btnNext').setAttribute('aria-label', month ? 'Tháng sau' : 'Ngày sau');
    $('datePick').value = iso(sel);
    var dtx = $('dateText'); clear(dtx);
    if (month) {
      var l1 = LC.solarToLunar(1, sel.m, sel.y), e = LC.addDays(sel.y, sel.m, 1, 40), le = LC.addDays(e.y, e.m, 1, -1), l2 = LC.solarToLunar(le.d, le.m, le.y);
      dtx.appendChild(el('b', null, 'Tháng ' + sel.m + '/' + sel.y)); dtx.appendChild(el('small', null, 'tháng ' + l1.m + (l2.m !== l1.m ? '-' + l2.m : '') + ' âm'));
    } else { dtx.appendChild(el('b', null, vnDate(sel))); dtx.appendChild(el('small', null, amText(sel))); }
    try { history.replaceState(null, '', hashFor('ngay', sel, mode)); } catch (e) { }
    var target = month ? $('monthView') : $('dayView');
    if (dir && FX) FX.slideIn(target, dir);
    if (month) return renderThang();
    var prof = active(), info = LC.dayInfo(sel.y, sel.m, sel.d, prof), t = today(), isToday = iso(t) === iso(sel), nowH = LC.todayVN().h;

    var bn = $('banner'); clear(bn);
    function banner(ic, title, text, big) { var b = el('div', 'banner' + (big ? ' big' : '')); b.appendChild(icon(ic)); var w = el('div'); w.appendChild(el('strong', null, title)); if (text) w.appendChild(el('span', 'muted', text)); b.appendChild(w); bn.appendChild(b); }
    info.suKien.forEach(function (s) {
      if (s.loai === 'dauThang') banner('moon', 'Mùng 1 tháng ' + info.am.m + ' âm lịch', 'Thắp hương, lên kế hoạch cho cả tháng. Xem "Vận năm và tháng" bên dưới.');
      else if (s.loai === 'ram') banner('moon', 'Rằm tháng ' + info.am.m, 'Cúng lễ, giữ tâm thanh tịnh.');
      else banner('star', s.ten, info.laDauNam ? 'Đầu năm mới: xem vận năm bên dưới.' : '', info.laDauNam);
    });
    var tk = LC.tietKhi(sel.y, sel.m, sel.d);
    if (info.tietMoi) banner('bell', 'Vào tiết ' + info.tietMoi, 'Lúc ' + gioPhut(tk.tu) + ' hôm nay.');
    (info.sinhNhat || []).forEach(function (s) { banner('cake', s, 'Chúc mừng sinh nhật!', true); });
    LC.suKienTrongNgay(data.events, sel.y, sel.m, sel.d).forEach(function (e) { banner('bell', e.ten, e.loai === 'am' ? 'Ngày ' + e.d + '/' + e.m + ' âm lịch' : '', true); });

    $('heroSolar').textContent = info.thu + ', ' + pad(sel.d) + '/' + pad(sel.m) + '/' + sel.y + (isToday ? ' (hôm nay)' : '');
    $('heroTitle').textContent = 'Ngày ' + info.am.d + ' tháng ' + info.am.m + (info.am.leap ? ' nhuận' : '') + ' âm'; // năm can chi đã có ở hàng Ngày / Tháng / Năm
    var rk = $('heroRank'); clear(rk);
    rk.appendChild(el('span', 'tag ' + tier(info.diem), info.xepLoai));
    rk.appendChild(el('span', 'muted', info.hoangDao ? 'Hoàng đạo' : 'Hắc đạo'));
    if (info.tuoi) rk.appendChild(el('span', 'muted', 'Điểm chung ' + info.diemChung));
    $('heroAdvice').textContent = info.khuyen;
    var circ = 2 * Math.PI * 82, fg = $('ringFg'); fg.style.stroke = tierColor(info.diem); fg.style.strokeDashoffset = String(circ * (1 - info.diem / 100));
    if (FX) { FX.count($('ringNum'), info.diem); FX.day(info, tierColor(info.diem), THU_NGAN[info.thuIdx] + ' ' + dm(sel) + ' · ' + info.diem + ' điểm · ' + info.xepLoai); } else $('ringNum').textContent = info.diem;
    $('ring').setAttribute('aria-label', 'Điểm ' + (info.tuoi ? 'theo tuổi ' : '') + info.diem + ' trên 100, ' + info.xepLoai);
    var cc = $('canchi'); clear(cc);
    [['Ngày', info.canChi.ngay], ['Tháng', info.canChi.thang], ['Năm', info.canChi.nam]].forEach(function (r) { var d = el('div'); d.appendChild(el('dt', null, r[0])); d.appendChild(el('dd', null, r[1])); cc.appendChild(d); });

    function prio(keys) { return keys.slice().sort(function (a, b) { var ia = LC.VIEC_CHON.indexOf(a), ib = LC.VIEC_CHON.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); }); }
    function fill(id, btnId, key, keys, ic, empty) {
      var ul = $(id), bt = $(btnId), LIM = 4; clear(ul);
      if (!keys.length) { ul.appendChild(el('li', null, empty)); bt.hidden = true; return; }
      var open = moreOpen[key], list = prio(keys);
      list.forEach(function (k, i) { var li = el('li'); li.appendChild(icon(ic)); li.appendChild(document.createTextNode(LC.VIEC[k])); if (i >= LIM && !open) li.hidden = true; ul.appendChild(li); });
      bt.hidden = list.length <= LIM;
      bt.textContent = open ? 'Thu gọn' : 'Xem thêm ' + (list.length - LIM) + ' mục';
      bt.setAttribute('aria-expanded', String(open));
    }
    fill('listNen', 'moreNen', 'nen', info.nenKeys, 'check', 'Chỉ nên làm việc thường ngày'); fill('listKy', 'moreKy', 'ky', info.kyKeys, 'cross', 'Không có kiêng kỵ đặc biệt');

    // tuổi
    if (info.tuoi) {
      $('cardTuoi').hidden = false; $('cardSetup').hidden = true;
      $('tTuoiText').textContent = 'Dành cho ' + info.hoSo.ten + ' (' + info.hoSo.tuoi + ')';
      var b = $('tuoiBody'); clear(b); var rel = el('div', 'rel');
      function row(k, v, cls) { var r = el('div', 'rel-row'); r.appendChild(el('span', null, k)); r.appendChild(el('span', 'v ' + (cls || ''), v)); rel.appendChild(r); }
      row('Bản mệnh', info.hoSo.menh + ' (' + info.hoSo.hanh + ')');
      row('Địa chi ngày và tuổi', info.tuoi.biXung ? 'Xung khắc mạnh' : info.tuoi.chi.ten, info.tuoi.chi.diem < 0 || info.tuoi.biXung ? 't-bad' : info.tuoi.chi.diem > 0 ? 't-good' : '');
      row('Thiên can', info.tuoi.can.ten, info.tuoi.can.diem < 0 ? 't-bad' : info.tuoi.can.diem > 0 ? 't-good' : '');
      row('Ngũ hành', info.tuoi.hanh.ten + ' · ngày ' + info.napAmNgay.ten, info.tuoi.hanh.diem < 0 ? 't-bad' : info.tuoi.hanh.diem > 2 ? 't-good' : '');
      b.appendChild(rel); b.appendChild(el('p', 'note', info.tuoi.loiKhuyen));
    } else { $('cardTuoi').hidden = true; $('cardSetup').hidden = false; }

    // giờ
    var gi = $('gioGrid'); clear(gi); var nowIdx = isToday ? LC.gioChiIndex(nowH) : -1;
    info.gio.forEach(function (g) {
      var li = el('li', (g.tot ? 't' : 'x') + (g.idx === nowIdx ? ' now' : ''));
      var st = el('span', 'st'); st.appendChild(icon(g.tot ? 'star' : 'alert')); li.appendChild(st);
      var nm = el('span', 'nm', g.ten); if (g.idx === nowIdx) nm.appendChild(el('span', 'now-tag', 'Bây giờ')); li.appendChild(nm);
      li.appendChild(el('span', 'rg', g.range.replace('-', '–'))); li.appendChild(el('span', 'th', g.than + (g.tot ? ' · tốt' : ' · xấu')));
      if (g.xungTuoi) li.appendChild(el('span', 'xt', 'Xung tuổi'));
      gi.appendChild(li);
    });
    // giờ nên chọn: hoàng đạo và không xung tuổi; hôm nay thì chỉ gợi ý giờ chưa qua
    var nc = $('gioChon'), hop = info.gio.filter(function (g) { return g.tot && !g.xungTuoi; }), con = nowIdx < 0 ? hop : nowH === 23 ? [] : hop.filter(function (g) { return g.idx >= nowIdx; }); clear(nc);
    var ke = con.length ? con : hop, xa = ke.filter(function (g) { return g.ltp.tot > 0; }), tr = ke.filter(function (g) { return g.ltp.tot < 0; });
    nc.appendChild(el('b', null, (nowIdx >= 0 && con.length ? 'Từ giờ đến tối nên chọn: ' : 'Giờ nên chọn: ') + ke.map(gioNgan).join(', ')));
    nc.appendChild(el('span', null, 'Hoàng đạo' + (info.tuoi ? ', không xung tuổi ' + info.hoSo.tuoi : '') + (nowIdx >= 0 && !con.length ? '; hôm nay các giờ này đã qua.' : '.') +
      (xa.length ? ' Cần đi xa thì hợp nhất ' + xa.map(gioNgan).join(', ') + '.' : '') + (tr.length ? ' Đi xa nên tránh ' + tr.map(gioNgan).join(', ') + '.' : '')));

    // sao
    var sb = $('saoBody'); clear(sb);
    function group(title, arr, cls) {
      if (!arr.length) return; sb.appendChild(el('p', 'sub ' + cls, title));
      var ul = el('ul', 'stars'); arr.forEach(function (s) { var li = el('li'); li.appendChild(el('b', null, s.ten)); li.appendChild(document.createTextNode(': ' + s.ct)); ul.appendChild(li); }); sb.appendChild(ul);
    }
    group('Sao tốt', info.saoTot, 't-good'); group('Sao xấu', info.saoXau, 't-bad'); group('Ngày kỵ', info.ngayKy, 't-bad');
    if (!info.saoTot.length && !info.saoXau.length && !info.ngayKy.length) sb.appendChild(el('p', 'muted', 'Không có sao đặc biệt.'));
    var kv = el('dl', 'kv');
    function kvp(k, v) { var d = el('div'); d.appendChild(el('dt', null, k)); d.appendChild(el('dd', null, v)); kv.appendChild(d); }
    kvp('Hướng tốt khi xuất hành', cap1(info.huong.nen)); kvp('Hướng nên tránh', cap1(info.huong.tranh));
    kvp('Tuổi xung ngày', info.tuoiXung.join(', '));
    kvp('Bành Tổ bách kỵ', info.banhTo.can + '; ' + info.banhTo.chi);
    sb.appendChild(kv);

    // 7 ngày
    var wk = $('week'); clear(wk);
    for (var i = 1; i <= 7; i++) wk.appendChild(dayRow(LC.addDays(sel.y, sel.m, sel.d, i), prof));

    // vận năm / tháng
    renderVanThang(info, prof); renderVanNam(info, prof); renderMat(prof);
    // Mùng 1 mở sẵn vận tháng, mùng 1 Tết mở sẵn vận năm
    if (info.laDauNam) $('detNam').open = true; else if (info.am.d === 1) $('detThang').open = true;

    var dl = $('detail'); clear(dl);
    function kd(k, v) { var d = el('div'); d.appendChild(el('dt', null, k)); d.appendChild(el('dd', null, v)); dl.appendChild(d); }
    kd('Âm lịch', info.am.d + '/' + info.am.m + (info.am.leap ? ' nhuận' : '') + '/' + info.am.y + ' · năm ' + info.am.namCanChi + ' (' + info.am.conGiap + ')');
    kd('Nạp âm ngày', info.napAmNgay.ten + ' (' + info.napAmNgay.hanh + ')'); kd('Can chi ngày', info.ngayNghia);
    kd('Tiết khí', info.tiet + ' (từ ' + gioPhut(tk.tu) + ' ngày ' + ddmm(tk.tu) + '). Tiếp theo: ' + tk.sauTen + ' lúc ' + gioPhut(tk.sau) + ' ngày ' + ddmm(tk.sau) + '/' + tk.sau.y);
    kd('Tháng tiết khí', info.canChi.thangTiet + (info.canChi.thangTiet === info.canChi.thang ? '' : ' (khác tháng âm ' + info.canChi.thang + ')'));
    kd('Trực', info.truc + (info.trucLoai > 0 ? ' (tốt)' : info.trucLoai < 0 ? ' (xấu)' : ' (trung bình)'));
    kd('Nhị thập bát tú', 'Sao ' + info.tu + (info.tuTot ? ' (tốt)' : ' (xấu)')); kd('Thần trực ngày', info.than + (info.hoangDao ? ' (Hoàng đạo)' : ' (Hắc đạo)'));
    kd('Điểm chung', String(info.diemChung) + ' = 50 ' + info.chiTietDiem.map(function (x) { return (x.diem >= 0 ? '+ ' : '− ') + Math.abs(x.diem) + ' ' + x.ten; }).join(' '));
    if (info.chiTietTuoi) kd('Điểm theo tuổi', String(info.diem) + ' = ' + info.diemChung + ' ' + info.chiTietTuoi.map(function (x) { return (x.diem >= 0 ? '+ ' : '− ') + Math.abs(x.diem) + ' ' + x.ten; }).join(' '));
    kd('Cách tính', 'Trực theo tháng tiết khí. Can chi tháng, hoàng đạo và sao ngày theo tháng âm lịch, giống lịch in phổ biến.');
  }
  function gioPhut(o) { return pad(o.h) + ':' + pad(o.ph); }
  function gioNgan(g) { return +g.range.slice(0, 2) + '\u2060–\u2060' + (+g.range.slice(6, 8) + 1) + 'h'; } // \u2060: không ngắt dòng giữa khoảng giờ

  // ================= VẬN THÁNG / VẬN NĂM / 6 MẶT (tab Ngày) =================
  var matCap = 'ngay', vtCache = {};
  function ddmm(o) { return pad(o.d) + '/' + pad(o.m); }
  function badge(muc, txt) { return el('span', 'badge m' + muc, txt || LS.MUC_TEN[muc]); }
  function kvRow(dl, k, v) { var d = el('div'); d.appendChild(el('dt', null, k)); d.appendChild(el('dd', null, v)); dl.appendChild(d); }
  function bullets(parent, title, arr, cls) {
    if (!arr || !arr.length) return;
    parent.appendChild(el('p', 'sub-h ' + (cls || ''), title));
    var ul = el('ul', 'bl'); arr.forEach(function (t) { ul.appendChild(el('li', null, t)); }); parent.appendChild(ul);
  }
  function renderVanThang(info, prof) {
    var key = (prof ? prof.id : '-') + '|' + info.am.y + '|' + info.am.m + '|' + info.am.leap + '|' + data.events.length;
    var vt = vtCache[key] || (vtCache[key] = LS.vanThang(prof, sel.y, sel.m, sel.d, data.events));
    var sm = $('sumThang'); clear(sm);
    sm.appendChild(el('span', null, 'Vận tháng ' + vt.thangAm + (vt.leap ? ' nhuận' : '') + ' âm (' + vt.canChi + ')'));
    if (vt.nguyetHan) sm.appendChild(badge(vt.nguyetHan.dg.muc));
    var b = $('thangBody'); clear(b);
    b.appendChild(el('p', 'muted', 'Từ ' + ddmm(vt.tu) + ' đến ' + ddmm(vt.den) + '/' + vt.den.y + ' · ' + vt.ngay.length + ' ngày · ' + vt.soTot + ' ngày tốt, ' + vt.soXau + ' ngày xấu' + (prof ? ' với ' + prof.ten : '')));
    bullets(b, 'Nhận định', vt.loi);
    if (vt.nguyetHan) {
      var nh = vt.nguyetHan, box = el('div', 'van-item');
      var hb = el('b'); hb.appendChild(document.createTextNode('Trọng tâm tháng: ' + nh.y + ' (cung ' + nh.cung.ten + ') ')); hb.appendChild(badge(nh.dg.muc)); box.appendChild(hb);
      if (nh.dg.tot.length) box.appendChild(el('p', 'small good-t', 'Sao tốt: ' + nh.dg.tot.join('; ')));
      if (nh.dg.xau.length) box.appendChild(el('p', 'small bad-t', 'Sao xấu: ' + nh.dg.xau.join('; ')));
      b.appendChild(box);
    }
    var dl = el('dl', 'kv');
    kvRow(dl, 'Ngày tốt nhất', vt.top.map(function (o) { return ddmm(o.d) + ' (' + o.am + ' âm, ' + o.x.diem + 'đ)'; }).join(', ') || '-');
    kvRow(dl, 'Ngày xung tuổi', vt.xung.map(function (o) { return ddmm(o.d); }).join(', ') || 'Không có');
    kvRow(dl, 'Ngày đặc biệt', vt.dacBiet.map(function (o) { return ddmm(o.d) + ' ' + o.ten; }).join('; ') || '-');
    b.appendChild(dl);
  }
  function renderVanNam(info, prof) {
    var sm = $('sumNam'), b = $('vanBody'); clear(sm); clear(b);
    var hs = info.hoSo;
    sm.appendChild(el('span', null, 'Vận năm ' + info.am.namCanChi + (hs && info.vanNam ? ' (' + info.vanNam.tuoiMu + ' tuổi)' : '')));
    if (!info.vanNam) { b.appendChild(el('p', 'muted', 'Thêm người ở tab Hồ sơ để xem vận năm.')); return; }
    var vy = null; try { if (prof.gio >= 0 && prof.gioiTinh) vy = LS.vanTheoNam(prof, info.am.y); } catch (e) { vy = null; }
    if (vy) {
      sm.appendChild(badge(vy.tieuHan.dg.muc));
      var box = el('div', 'van-item'), hb = el('b');
      hb.appendChild(document.createTextNode('Trọng tâm năm: ' + vy.tieuHan.y + ' (cung ' + vy.tieuHan.cung.ten + ') ')); hb.appendChild(badge(vy.tieuHan.dg.muc)); box.appendChild(hb);
      box.appendChild(el('p', null, cap1(vy.tieuHan.dg.loi) + '.'));
      if (vy.tieuHan.dg.tot.length) box.appendChild(el('p', 'small good-t', 'Sao tốt: ' + vy.tieuHan.dg.tot.join('; ')));
      if (vy.tieuHan.dg.xau.length) box.appendChild(el('p', 'small bad-t', 'Sao xấu: ' + vy.tieuHan.dg.xau.join('; ')));
      b.appendChild(box);
      if (vy.daiVan) {
        var dv = el('div', 'van-item'), db = el('b');
        db.appendChild(document.createTextNode('Giai đoạn ' + vy.daiVan.tu + '–' + vy.daiVan.den + ' tuổi: ' + vy.daiVan.y + ' ')); db.appendChild(badge(vy.daiVan.dg.muc)); dv.appendChild(db);
        dv.appendChild(el('p', 'muted', 'Đại vận 10 năm ở cung ' + vy.daiVan.cung.ten + ': ' + vy.daiVan.dg.loi + '.')); b.appendChild(dv);
      }
      bullets(b, 'Sao của năm (tứ hóa)', vy.luuHoa.filter(function (h) { return h.cung; }).map(function (h) { return h.hoa + ' (' + h.sao + ') vào chuyện ' + h.y; }));
      bullets(b, 'Nên', vy.nen.map(cap1), 'good-t'); bullets(b, 'Nên tránh', vy.tranh.map(cap1), 'bad-t');
    }
    b.appendChild(el('p', 'sub-h', 'Vận hạn theo tuổi'));
    info.vanNam.muc.forEach(function (m) { var it = el('div', 'van-item ' + (m.xau ? 'warn' : 'ok')); var h = el('b'); h.appendChild(icon(m.xau ? 'alert' : 'check')); h.appendChild(document.createTextNode(m.ten)); it.appendChild(h); it.appendChild(el('p', 'muted', m.ct)); b.appendChild(it); });
    b.appendChild(huongNam(info.vanNam));
    if (!vy) b.appendChild(el('p', 'muted small', 'Bổ sung giờ sinh và giới tính để xem trọng tâm năm theo lá số.'));
  }
  function huongNam(v) { // hướng tránh động thổ, sửa chữa lớn trong năm
    var p = el('p', 'note'); p.appendChild(el('b', null, 'Hướng tránh động thổ, sửa nhà lớn năm ' + v.nam + ': ')); p.appendChild(document.createTextNode(v.huongKy.map(function (h) { return h.huong + ' (' + h.ly.join(', ') + ')'; }).join('; ') + '.')); return p;
  }
  function cap1(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  var MAT_ICON = { congviec: 'M4 8h16v11H4zM9 8V5h6v3', taichinh: 'M12 3v18M16 7H10a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H8', giadinh: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
    suckhoe: 'M3 12h4l2-5 4 10 2-5h6', nhacua: 'M3 11l9-7 9 7v9H3zM9 20v-6h6v6', dilai: 'M12 21s-7-6.3-7-12a7 7 0 0 1 14 0c0 5.7-7 12-7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4' };
  function svgIco(d) { var ns = 'http://www.w3.org/2000/svg', sv = document.createElementNS(ns, 'svg'); sv.setAttribute('class', 'ico'); sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('aria-hidden', 'true'); var pa = document.createElementNS(ns, 'path'); pa.setAttribute('d', d); sv.appendChild(pa); return sv; }
  var stripKey = '';
  function moMat(i) { // chạm biểu tượng dưới điểm ngày: mở đúng mục bên dưới
    if (matCap !== 'ngay') { matCap = 'ngay'; renderMat(active()); }
    var d = document.querySelectorAll('#matBody details')[i]; if (!d) return; if (FX) FX.mo(d, true); else d.open = true;
    setTimeout(function () { d.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }); }, 60);
  }
  function renderMat(prof) {
    document.querySelectorAll('#matSeg button').forEach(function (bt) { bt.setAttribute('aria-pressed', String(bt.getAttribute('data-cap') === matCap)); });
    var al = LC.solarToLunar(sel.d, sel.m, sel.y), sub = $('matSub'), body = $('matBody'); clear(body);
    sub.textContent = (matCap === 'ngay' ? 'Ngày ' + vnDate(sel) : matCap === 'thang' ? 'Tháng ' + al.m + (al.leap ? ' nhuận' : '') + ' âm lịch' : 'Năm ' + al.y + ' âm lịch')
      + (prof ? ' · ' + prof.ten : '') + '. Chạm từng mục để xem lý do.';
    var list = LS.cacMat(prof, sel.y, sel.m, sel.d, matCap);
    if (FX) {
      FX.radar(list);
      var kNgay = (prof ? JSON.stringify(prof) : '') + iso(sel); // chỉ dựng lại hàng 6 mặt khi đổi ngày hoặc đổi người
      if (kNgay !== stripKey) { stripKey = kNgay; FX.strip(matCap === 'ngay' ? list : LS.cacMat(prof, sel.y, sel.m, sel.d, 'ngay'), function (k) { return svgIco(MAT_ICON[k]); }, moMat); }
    }
    list.forEach(function (x) {
      var dt = el('details', 'mat acc-mat'), su = el('summary'), ic = el('span', 'mat-ic'); ic.appendChild(svgIco(MAT_ICON[x.k])); su.appendChild(ic);
      var tx = el('span', 'mat-tx'); tx.appendChild(el('b', null, x.ten)); tx.appendChild(el('span', 'muted small', cap1(x.loi))); su.appendChild(tx);
      su.appendChild(badge(x.muc)); dt.appendChild(su);
      var bd = el('div', 'mat-bd');
      if (x.trongTam) bd.appendChild(el('p', 'note', 'Đây là chuyện trọng tâm của ' + (matCap === 'ngay' ? 'hôm nay' : matCap === 'thang' ? 'tháng này' : 'năm nay') + '.'));
      bullets(bd, 'Nên', x.nen.map(cap1), 'good-t'); bullets(bd, 'Nên tránh', x.tranh.map(cap1), 'bad-t');
      bullets(bd, 'Vì sao', x.lyDo.length ? x.lyDo : ['Không có yếu tố nổi bật, giữ nhịp bình thường.']);
      if (!x.coLaSo) bd.appendChild(el('p', 'muted small', 'Chỉ tính theo ngày giờ. Bổ sung giờ sinh và giới tính để tính thêm theo lá số.'));
      dt.appendChild(bd); body.appendChild(dt);
    });
  }
  // Mở mục này thì đóng mục khác cùng nhóm, để màn hình nhỏ không bị dài. Mục có data-rieng (Giờ hoàng đạo) đứng ngoài nhóm
  document.addEventListener('toggle', function (e) {
    var t = e.target; if (!t.open || !t.classList || t.hasAttribute('data-rieng')) return;
    var grp = t.classList.contains('acc') ? '.acc' : t.classList.contains('acc-mat') ? '.acc-mat' : t.classList.contains('acc-ls') ? '.acc-ls' : null; if (!grp) return;
    document.querySelectorAll('details' + grp + '[open]:not([data-rieng])').forEach(function (d) { if (d !== t) { if (FX) FX.dong(d); else d.open = false; } });
  }, true);

  function dayRow(nd, prof, extra) {
    var x = LC.dayInfo(nd.y, nd.m, nd.d, prof), sc = extra ? extra.diemViec : x.diem;
    var li = el('li'), bt = el('button'); bt.type = 'button';
    bt.setAttribute('aria-label', x.thu + ' ' + nd.d + '/' + nd.m + ', âm ' + x.am.d + '/' + x.am.m + ', ' + x.xepLoai + ', ' + sc + ' điểm');
    var a = el('div'); a.appendChild(el('div', 'd1', THU_NGAN[x.thuIdx] + ' ' + dm(nd))); a.appendChild(el('div', 'd2', 'Âm ' + x.am.d + '/' + x.am.m + (nd.y !== sel.y ? ' · ' + nd.y : '')));
    var mid = el('div'), m1 = el('div', 'm1'); m1.appendChild(el('span', tier(sc), x.xepLoai)); m1.appendChild(el('span', 'muted', 'Trực ' + x.truc + ' · ' + (x.hoangDao ? 'Hoàng đạo' : 'Hắc đạo'))); mid.appendChild(m1);
    var bar = el('div', 'bar'), f = el('i'); f.style.width = sc + '%'; f.style.background = tierColor(sc); bar.appendChild(f); mid.appendChild(bar);
    if (extra) mid.appendChild(el('div', 'why', 'Vì: ' + lyDoChon(x, extra).join(', ')));
    bt.appendChild(a); bt.appendChild(mid); bt.appendChild(el('div', 'sc ' + tier(sc), String(sc)));
    bt.addEventListener('click', function () { sel = nd; go('ngay', nd); window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); });
    li.appendChild(bt); return li;
  }

  function lyDoChon(x, r) {
    var out = [];
    if (r.phuHop) out.push('hợp việc này');
    if (x.trucLoai > 0) out.push('trực ' + x.truc + ' tốt');
    if (x.tuTot) out.push('sao ' + x.tu + ' tốt');
    if (x.hoangDao) out.push('Hoàng đạo');
    x.saoTot.forEach(function (s) { out.push(s.ten); });
    if (x.tuoi && (x.tuoi.chi.k === 'hop' || x.tuoi.chi.k === 'tamhop')) out.push(x.tuoi.chi.ten.toLowerCase() + ' tuổi');
    if (x.tuoi && x.tuoi.hanh.k === 'sinh') out.push('ngày sinh mệnh');
    if (r.canNhac && r.canNhac.length) out.push('nên cân nhắc cho việc này: ' + r.canNhac.join(', '));
    var xau = x.saoXau.concat(x.ngayKy).filter(function (s) { return s.diem < 0 && (r.canNhac || []).indexOf(s.ten) < 0; });
    if (xau.length) out.push('lưu ý: ' + xau.map(function (s) { return s.ten; }).join(', '));
    return out.length ? out : ['không có yếu tố xấu đáng kể'];
  }

  // ================= LỊCH THÁNG =================
  var MUC_THANG = [{ k: 'tot', ten: 'Tốt' }, { k: 'vua', ten: 'Bình thường' }, { k: 'care', ten: 'Thận trọng' }, { k: 'xau', ten: 'Xấu' }];
  var TRANG_KHUYET = 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z', locThang = -1;
  function mucThang(s) { return s >= 60 ? 0 : s >= 45 ? 1 : s >= 32 ? 2 : 3; }
  function svgEl(tag, at, cha) { var e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in at) e.setAttribute(k, at[k]); if (cha) cha.appendChild(e); return e; }
  function vongDiem(diem) { // vòng cung dài theo điểm, cùng kiểu với la bàn ở trang ngày
    var s = svgEl('svg', { 'class': 'vong-diem', viewBox: '0 0 40 40', 'aria-hidden': 'true' });
    svgEl('circle', { 'class': 'nen', cx: 20, cy: 20, r: 17.5 }, s);
    svgEl('circle', { 'class': 'cung-diem', cx: 20, cy: 20, r: 17.5, pathLength: 100, 'stroke-dasharray': diem + ' 100', transform: 'rotate(-90 20 20)' }, s).style.setProperty('--p', diem);
    return s;
  }
  function moNgay(d, tu) { sel = d; if (FX) FX.setMorph(tu, function () { return document.querySelector('.hero'); }); go('ngay', d, 'day'); }
  function apLoc() {
    $('monthGrid').classList.toggle('dang-loc', locThang >= 0);
    document.querySelectorAll('#monthGrid .mcell').forEach(function (c) { c.classList.toggle('trung', c.getAttribute('data-muc') === String(locThang)); });
    document.querySelectorAll('#monthLoc button').forEach(function (c, i) { c.setAttribute('aria-pressed', String(i === locThang)); });
  }
  function renderThang() {
    var prof = active(), t = today(), y = sel.y, m = sel.m;
    var startDow = (LC.jdFromDate(1, m, y) + 1) % 7, offset = (startDow + 6) % 7; // thứ Hai đầu tuần
    var start = LC.addDays(y, m, 1, -offset), g = $('monthGrid'); clear(g);
    var a1 = LC.solarToLunar(1, m, y), last = LC.addDays(y, m, 1, 40); last = LC.addDays(last.y, last.m, 1, -1);
    var a2 = LC.solarToLunar(last.d, last.m, last.y);
    $('monthLunar').textContent = 'Âm lịch ' + a1.d + '/' + a1.m + ' đến ' + a2.d + '/' + a2.m + ' năm ' + LC.CAN[LC.yearCanChi(a2.y).can] + ' ' + LC.CHI[LC.yearCanChi(a2.y).chi];
    var days = [], row;
    for (var i = 0; i < 42; i++) {
      if (i % 7 === 0) { row = el('div', 'mrow'); row.setAttribute('role', 'row'); g.appendChild(row); }
      var d = LC.addDays(start.y, start.m, start.d, i), x = LC.dayInfo(d.y, d.m, d.d, prof), inM = d.m === m, muc = mucThang(x.diem);
      var ev = LC.suKienTrongNgay(data.events, d.y, d.m, d.d), special = x.am.d === 1 || x.am.d === 15;
      var b = el('button', 'mcell k' + muc + (inM ? '' : ' out') + (iso(d) === iso(t) ? ' today' : '') + (iso(d) === iso(sel) ? ' sel' : ''));
      b.type = 'button'; b.setAttribute('role', 'gridcell'); b.style.setProperty('--tre', (Math.floor(i / 7) + i % 7) * 28 + 'ms');
      if (inM) b.setAttribute('data-muc', muc);
      var v = el('span', 'vong-o'); if (inM) v.appendChild(vongDiem(x.diem)); v.appendChild(el('span', 'sd', String(d.d))); b.appendChild(v);
      var ld = el('span', 'ld' + (special ? ' l1' : '')); if (inM) ld.appendChild(el('i', 'hdot ' + (x.hoangDao ? 'hd' : 'hac')));
      ld.appendChild(document.createTextNode(x.am.d === 1 ? x.am.d + '/' + x.am.m : String(x.am.d))); b.appendChild(ld);
      if (inM && special) { var tr = svgIco(TRANG_KHUYET); tr.setAttribute('class', 'mk sp'); b.appendChild(tr); }
      if (inM && ev.length) b.appendChild(el('i', 'mk ev', '★'));
      b.setAttribute('aria-label', THU_NGAN[x.thuIdx] + ' ' + vnDate(d) + ', âm ' + x.am.d + '/' + x.am.m + ', ' + x.xepLoai + ' ' + x.diem + ' điểm, ' + (x.hoangDao ? 'hoàng đạo' : 'hắc đạo') + (ev.length ? ', ' + ev.map(function (e) { return e.ten; }).join(', ') : ''));
      (function (d) { b.addEventListener('click', function () { moNgay(d, this); }); })(d);
      row.appendChild(b);
      if (inM) days.push({ d: d, x: x, ev: ev, muc: muc, o: b });
      if (i === 34 && LC.addDays(start.y, start.m, start.d, 35).m !== m) break; // tháng chỉ cần 5 hàng
    }
    // số ngày theo mức: vừa là chú thích màu, vừa là bộ lọc
    var dem = [0, 0, 0, 0]; days.forEach(function (o) { dem[o.muc]++; });
    $('monthTitle').textContent = 'Tháng ' + m + (dem[0] ? ' có ' + dem[0] + ' ngày tốt' : ' không có ngày tốt');
    var pho = $('monthPho'), loc = $('monthLoc'); clear(pho); clear(loc);
    MUC_THANG.forEach(function (q, k) {
      if (dem[k]) { var u = el('i', 'k' + k); u.style.flexGrow = dem[k]; pho.appendChild(u); }
      var c = el('button', 'k' + k); c.type = 'button'; c.appendChild(el('b', null, String(dem[k]))); c.appendChild(el('span', null, q.ten));
      c.setAttribute('aria-label', q.ten + ': ' + dem[k] + ' ngày. Bấm để chỉ làm nổi các ngày này');
      c.addEventListener('click', function () { locThang = locThang === k ? -1 : k; apLoc(); }); loc.appendChild(c);
    });
    apLoc(); renderNhip(days, t); renderDep(days, t); renderMoc(days, t, prof);
  }
  // Đường điểm cả tháng, kéo ngón tay để dò từng ngày
  function renderNhip(days, t) {
    var box = $('nhip'), docSo = $('nhipDoc'), n = days.length, chon = -1; clear(box);
    function px(i) { return (i + 0.5) / n * 100; }
    function py(s) { return 94 - Math.max(0, Math.min(1, (s - 10) / 80)) * 86; }
    var s = svgEl('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' }), df = svgEl('defs', {}, s);
    [['nhipNet', 1], ['nhipNen', 0.3]].forEach(function (q) { // màu đổi theo độ cao, khớp với 4 mức điểm
      var lg = svgEl('linearGradient', { id: q[0], gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: 0, y2: 100 }, df);
      [[66, 0], [52, 1], [38, 2], [24, 3]].forEach(function (z) { svgEl('stop', { offset: py(z[0]) + '%', 'class': 'k' + z[1], 'stop-opacity': q[1] === 1 ? 1 : q[1] * z[0] / 66 }, lg); });
    });
    var p = days.map(function (o, i) { return [px(i), py(o.x.diem)]; }), net = 'M0 ' + p[0][1] + 'L' + p[0][0] + ' ' + p[0][1];
    for (var i = 1; i < n; i++) { var gx = (p[i - 1][0] + p[i][0]) / 2; net += 'C' + gx + ' ' + p[i - 1][1] + ' ' + gx + ' ' + p[i][1] + ' ' + p[i][0] + ' ' + p[i][1]; }
    net += 'L100 ' + p[n - 1][1];
    svgEl('path', { d: net + 'V100H0Z', fill: 'url(#nhipNen)' }, s); svgEl('line', { 'class': 'moc-tot', x1: 0, x2: 100, y1: py(60), y2: py(60) }, s);
    svgEl('path', { 'class': 'net', d: net, stroke: 'url(#nhipNet)' }, s); box.appendChild(s);
    var chu = el('span', 'nhan-tot', 'Tốt'); chu.style.top = py(60) + '%'; box.appendChild(chu);
    var tia = el('i', 'tia'), cham = el('i', 'cham'); box.appendChild(tia); box.appendChild(cham);
    var truc = el('div', 'truc'); [1, 8, 15, 22, 29].forEach(function (k) { if (k <= n) { var q = el('span', null, String(k)); q.style.left = px(k - 1) + '%'; truc.appendChild(q); } }); truc.setAttribute('aria-hidden', 'true'); box.appendChild(truc);
    function dat(i) {
      i = Math.max(0, Math.min(n - 1, i)); if (i === chon) return; if (days[chon]) days[chon].o.classList.remove('soi');
      var dau = chon < 0, o = days[chon = i]; if (!dau) o.o.classList.add('soi');
      tia.style.left = cham.style.left = px(i) + '%'; cham.style.top = py(o.x.diem) + '%'; cham.className = 'cham k' + o.muc;
      clear(docSo); docSo.className = 'nhip-doc k' + o.muc; docSo.appendChild(el('i', 'mau'));
      docSo.appendChild(el('b', null, THU_NGAN[o.x.thuIdx] + ' ' + dm(o.d) + (iso(o.d) === iso(t) ? ' (hôm nay)' : ''))); docSo.appendChild(el('span', null, o.x.diem + ' điểm · ' + o.x.xepLoai)); docSo.appendChild(svgIco('M9 6l6 6-6 6'));
      docSo.setAttribute('aria-label', 'Mở ngày ' + vnDate(o.d) + ', ' + o.x.diem + ' điểm, ' + o.x.xepLoai);
      box.setAttribute('aria-valuemin', 1); box.setAttribute('aria-valuemax', n); box.setAttribute('aria-valuenow', i + 1); box.setAttribute('aria-valuetext', dm(o.d) + ', ' + o.x.diem + ' điểm, ' + o.x.xepLoai);
    }
    function theo(e) { var r = box.getBoundingClientRect(); dat(Math.floor((e.clientX - r.left) / r.width * n)); }
    box.onpointerdown = function (e) { try { box.setPointerCapture(e.pointerId); } catch (x) { } theo(e); };
    box.onpointermove = function (e) { if (e.pointerType === 'mouse' ? e.buttons : e.isPrimary) theo(e); };
    box.onpointerup = box.onpointercancel = function () { if (days[chon]) days[chon].o.classList.remove('soi'); };
    box.onblur = box.onpointerup;
    box.onkeydown = function (e) { var k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 7, PageDown: -7, Home: -99, End: 99 }[e.key]; if (!k) return; e.preventDefault(); e.stopPropagation(); dat(chon + k); };
    docSo.onclick = function () { moNgay(days[chon].d, docSo); };
    dat(sel.d - 1);
  }
  function renderDep(days, t) {
    var box = $('monthBest'), nay = LC.jdFromDate(t.d, t.m, t.y), con = 0; clear(box);
    days.slice().sort(function (p, q) { return q.x.diem - p.x.diem; }).slice(0, 5).sort(function (p, q) { return p.x.jd - q.x.jd; }).forEach(function (o) {
      var qua = o.x.jd < nay; if (!qua) con++; var b = el('button', 'dep-o k' + o.muc + (qua ? ' qua' : '')); b.type = 'button'; b.appendChild(el('span', 'thu', THU_NGAN[o.x.thuIdx]));
      var v = el('span', 'vong-o'); v.appendChild(vongDiem(o.x.diem)); v.appendChild(el('b', null, String(o.d.d))); b.appendChild(v);
      b.appendChild(el('span', 'so', qua ? 'đã qua' : o.x.diem + 'đ')); b.setAttribute('aria-label', THU_NGAN[o.x.thuIdx] + ' ' + vnDate(o.d) + ', ' + o.x.diem + ' điểm' + (qua ? ', đã qua' : ''));
      b.addEventListener('click', function () { moNgay(o.d, b); }); box.appendChild(b);
    });
    var toi = addMonths(t, 1), sau = $('depSau'); sau.hidden = !!con || sel.m !== t.m || sel.y !== t.y; // tháng này hết ngày đẹp thì mời xem tháng sau
    sau.textContent = 'Xem ngày đẹp tháng ' + toi.m; sau.onclick = function () { step(1); window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); };
  }
  function renderMoc(days, t, prof) {
    var box = $('monthSum'), nay = LC.jdFromDate(t.d, t.m, t.y), ds = []; clear(box);
    days.forEach(function (o) {
      function them(loai, ten) { ds.push({ o: o, loai: loai, ten: ten }); }
      o.ev.forEach(function (e) { them('ev', e.ten); });
      o.x.suKien.forEach(function (s) { if (s.loai === 'le') them('le', s.ten); });
      if (o.x.am.d === 1) them('trang', 'Mùng 1 tháng ' + o.x.am.m + ' âm'); if (o.x.am.d === 15) them('trang', 'Rằm tháng ' + o.x.am.m + ' âm');
      if (o.x.tuoi && (o.x.tuoi.biXung || o.x.tuoi.chi.k === 'xung')) them('xung', 'Xung tuổi ' + prof.ten);
    });
    if (!ds.length) { box.appendChild(el('p', 'muted', 'Tháng này không có mốc nào.')); return; }
    ds = ds.filter(function (q) { return q.o.x.jd >= nay; }).concat(ds.filter(function (q) { return q.o.x.jd < nay; })); // mốc sắp tới lên trước
    var HINH = { ev: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z', le: 'M5 21V4h13l-2.5 4L18 12H5', trang: TRANG_KHUYET, xung: 'M12 4l9 16H3zM12 10v4M12 17v.2' };
    ds.forEach(function (q) {
      var c = q.o.x.jd - nay, b = el('button', 'moc-o ' + q.loai + (c < 0 ? ' qua' : '')); b.type = 'button';
      var h = el('span', 'hinh'); h.appendChild(svgIco(HINH[q.loai])); b.appendChild(h);
      var tx = el('span', 'tx'); tx.appendChild(el('b', null, q.ten)); tx.appendChild(el('span', 'muted small', THU_NGAN[q.o.x.thuIdx] + ' ' + dm(q.o.d) + ' · âm ' + q.o.x.am.d + '/' + q.o.x.am.m)); b.appendChild(tx);
      b.appendChild(el('span', 'con', c < 0 ? 'đã qua' : c === 0 ? 'hôm nay' : 'còn ' + c + ' ngày'));
      b.addEventListener('click', function () { moNgay(q.o.d, b); }); box.appendChild(b);
    });
  }

  // ================= CHỌN NGÀY =================
  var chonInit = false;
  function renderChonInit() {
    if (!chonInit) {
      var s = $('cViec'); clear(s); var o0 = el('option', null, '-- Chọn việc --'); o0.value = ''; s.appendChild(o0);
      LC.VIEC_CHON.forEach(function (k) { var o = el('option', null, LC.VIEC[k].charAt(0).toUpperCase() + LC.VIEC[k].slice(1)); o.value = k; s.appendChild(o); });
      $('cTu').value = iso(today()); chonInit = true; chkChon(true);
    }
    var p = active(); $('chonWho').textContent = p ? 'Xét theo tuổi của ' + p.ten + '. Bỏ qua ngày xung tuổi, ngày trực xấu, ngày kỵ việc này.' : 'Chưa có hồ sơ: chỉ xét ngày chung, chưa xét tuổi.';
  }
  function chkChon(onlyDate) {
    var ok = true, v = $('cViec').value, d = parseISO($('cTu').value);
    $('cTuText').textContent = d ? vnDate(d) + ' (' + amText(d) + ')' : '';
    if (onlyDate === true) return null;
    setErr($('cViec'), 'eViec', LC.VIEC[v] ? '' : 'Hãy chọn việc cần làm.'); if (!LC.VIEC[v]) ok = false;
    var msg = !$('cTu').value ? 'Hãy chọn ngày bắt đầu.' : !d ? 'Ngày không hợp lệ.' : (d.y < 1900 || d.y > 2100) ? 'Năm phải từ 1900 đến 2100.' : '';
    setErr($('cTu'), 'eTu', msg); if (msg) ok = false;
    return ok ? { viec: v, d: d, n: Math.min(365, Math.max(1, parseInt($('cSo').value, 10) || 60)) } : null;
  }
  function doChon(ev) {
    ev.preventDefault(); var q = chkChon(); var kq = $('chonKq'), wr = $('chonWarn'); clear(kq); clear(wr);
    if (!q) { ($('cViec').value ? $('cTu') : $('cViec')).focus(); return; }
    var prof = active(), list = LC.chonNgay(q.viec, q.d.y, q.d.m, q.d.d, q.n, prof, 12);
    var years = {}; for (var i = 0; i < q.n; i += 20) { var t = LC.addDays(q.d.y, q.d.m, q.d.d, i); years[LC.solarToLunar(t.d, t.m, t.y).y] = 1; }
    Object.keys(years).forEach(function (y) { LC.canhBaoNamViec(q.viec, prof, +y).forEach(function (m) { var b = el('div', 'banner'); b.appendChild(icon('alert')); b.appendChild(el('span', null, m + ' Theo quan niệm nên cân nhắc hoặc mượn tuổi.')); wr.appendChild(b); }); });
    if (!list.length) { kq.appendChild(el('li', 'card muted', 'Không tìm thấy ngày phù hợp. Hãy mở rộng khoảng thời gian.')); return; }
    kq.appendChild(el('li', 'muted small', 'Tìm thấy ' + list.length + ' ngày tốt nhất cho "' + LC.VIEC[q.viec] + '" (sắp theo điểm):'));
    list.forEach(function (r) { kq.appendChild(dayRow(r.ngay, prof, r)); });
  }

  // ================= LÁ SỐ =================
  var GRID = { 5: [1, 1], 6: [1, 2], 7: [1, 3], 8: [1, 4], 9: [2, 4], 10: [3, 4], 11: [4, 4], 0: [4, 3], 1: [4, 2], 2: [4, 1], 3: [3, 1], 4: [2, 1] };
  var lasoSeen = false, lasoNam = 0;
  // Ngày dương ứng với mùng 1 tháng 6 âm của năm âm (để tính vận cả năm)
  function lasoNamSolar(namAm) { var d = { y: namAm, m: 5, d: 1 }; for (var i = 0; i < 130; i++) { var a = LC.solarToLunar(d.d, d.m, d.y); if (a.y === namAm && a.m === 6) return d; d = LC.addDays(d.y, d.m, d.d, 1); } return { y: namAm, m: 7, d: 15 }; }
  function renderLaSo() {
    var b = $('lasoBody'); clear(b); var p = active();
    if (!p || p.gio < 0) {
      var c = el('section', 'card setup'); c.appendChild(el('h3', null, p ? 'Cần giờ sinh của ' + p.ten : 'Chưa có hồ sơ'));
      c.appendChild(el('p', 'muted', 'Lá số tử vi cần ngày, giờ sinh và giới tính.'));
      var bt = el('button', 'btn primary', p ? 'Bổ sung giờ sinh' : 'Thêm người'); bt.type = 'button'; bt.addEventListener('click', function () { openP(p); }); c.appendChild(bt); b.appendChild(c); return;
    }
    var r; try { r = LS.lapLaSo(p); } catch (e) { b.appendChild(el('p', 'card', e.message)); return; }
    var hs = r.hoSo, namNay = r.namXem;
    // 1. Cách đọc
    var cd = el('details', 'card acc-ls'); cd.open = !lasoSeen; lasoSeen = true;
    cd.appendChild(el('summary', null, 'Cách đọc lá số trong 1 phút'));
    var ulcd = el('ul', 'bl');
    ['Lá số chia cuộc đời thành 12 mặt (gọi là 12 cung): bản thân, công việc, tiền bạc, vợ chồng, sức khỏe, nhà cửa...',
     'Mỗi mặt có các sao. Sao tốt làm mặt đó thuận lợi, sao xấu làm mặt đó cần lưu ý. Sao sáng (miếu, vượng, đắc) phát huy mặt tốt, sao tối (hãm) thì yếu hoặc xấu hơn.',
     'App đã chấm sẵn thành 4 mức: Thuận lợi, Khá, Bình thường, Cần lưu ý. Điểm có tính cả các cung chiếu tới.',
     'Cứ 10 năm cuộc đời đi qua một cung (gọi là đại vận): cho biết chủ đề chính của giai đoạn đó.',
     'Mỗi năm có một cung là trọng tâm (gọi là tiểu hạn), cộng thêm 4 sao của năm (tứ hóa) rơi vào các mặt khác nhau.',
     'Đọc nhanh: xem mục "Theo từng năm" để biết năm nay và các năm tới cần chú ý gì.'].forEach(function (t) { ulcd.appendChild(el('li', null, t)); });
    cd.appendChild(ulcd); b.appendChild(cd);

    // 2. Tính cách
    var tc = el('section', 'card'); tc.appendChild(el('h3', null, hs.ten + ' là người thế nào'));
    var menh = r.cung[0], chinh = menh.sao.filter(function (x) { return x.loai === 'chinh'; });
    if (!chinh.length) chinh = r.cung[6].sao.filter(function (x) { return x.loai === 'chinh'; });
    var ultc = el('ul', 'bl');
    chinh.forEach(function (x) { ultc.appendChild(el('li', null, cap1(LS.SAO_NGAN[x.ten]) + ' (sao ' + x.ten + ' ' + x.sangTen + ' ở cung Mệnh' + (menh.sao.indexOf(x) < 0 ? ', mượn từ cung đối diện' : '') + ').')); });
    menh.sao.filter(function (x) { return x.loai !== 'chinh' && Math.abs(LS.diemSao(x, 'Mệnh')) >= 0.5; }).forEach(function (x) { ultc.appendChild(el('li', LS.diemSao(x, 'Mệnh') < 0 ? 'bad-t' : 'good-t', cap1(LS.SAO_NGAN[x.ten]) + ' (sao ' + x.ten + ').')); });
    r.nhanXet.filter(function (t) { return /Cục|Mệnh khắc|Mệnh sinh|Mệnh gặp/.test(t); }).forEach(function (t) { ultc.appendChild(el('li', 'muted', t)); });
    tc.appendChild(ultc);
    tc.appendChild(el('p', 'muted small', 'Mệnh ' + hs.napAm.ten + ' · ' + r.cuc + ' · ' + r.amDuong));
    b.appendChild(tc);

    // 3. Theo từng năm
    var tn = el('section', 'card'); tn.appendChild(el('h3', null, 'Theo từng năm'));
    var chips = el('div', 'chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Chọn năm');
    var tnBody = el('div');
    if (!lasoNam) lasoNam = namNay;
    for (var yy = namNay - 1; yy <= namNay + 8; yy++) (function (yy) {
      var tu = yy - hs.amLich.y + 1, bt = el('button', 'chip', String(yy)); bt.type = 'button';
      bt.appendChild(el('small', null, tu + ' tuổi')); bt.setAttribute('aria-pressed', String(yy === lasoNam));
      bt.addEventListener('click', function () { lasoNam = yy; chips.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === bt)); }); veNam(); });
      chips.appendChild(bt);
    })(yy);
    function veNam() {
      clear(tnBody); var v = LS.vanTheoNam(p, lasoNam);
      tnBody.appendChild(el('p', 'muted', 'Năm ' + v.nam + ' (' + v.namAm + ') · ' + v.tuoiMu + ' tuổi (tuổi mụ)'));
      var bx = el('div', 'van-item'), bb = el('b'); bb.appendChild(document.createTextNode('Trọng tâm năm: ' + v.tieuHan.y + ' ')); bb.appendChild(badge(v.tieuHan.dg.muc)); bx.appendChild(bb);
      bx.appendChild(el('p', null, cap1(v.tieuHan.dg.loi) + '.')); tnBody.appendChild(bx);
      if (v.daiVan) { var dvx = el('div', 'van-item'), dvb = el('b'); dvb.appendChild(document.createTextNode('Giai đoạn ' + v.daiVan.tu + '–' + v.daiVan.den + ' tuổi: ' + v.daiVan.y + ' ')); dvb.appendChild(badge(v.daiVan.dg.muc)); dvx.appendChild(dvb); dvx.appendChild(el('p', 'muted', cap1(v.daiVan.dg.loi) + '.')); tnBody.appendChild(dvx); }
      // 6 mặt của năm: lấy ngày giữa năm âm (mùng 1 tháng 6) để tính
      var g = LS.cacMat(p, lasoNamSolar(lasoNam).y, lasoNamSolar(lasoNam).m, lasoNamSolar(lasoNam).d, 'nam');
      tnBody.appendChild(el('p', 'sub-h', 'Các mặt trong năm'));
      var ml = el('div', 'mat-mini'); g.forEach(function (x) { var row = el('div', 'mm-row'); row.appendChild(el('b', null, x.ten)); row.appendChild(badge(x.muc)); row.appendChild(el('span', 'muted small', cap1(x.loi))); ml.appendChild(row); }); tnBody.appendChild(ml);
      bullets(tnBody, 'Sao của năm (tứ hóa)', v.luuHoa.filter(function (h) { return h.cung; }).map(function (h) { return h.hoa + ' (' + h.sao + ') vào chuyện ' + h.y; }));
      bullets(tnBody, 'Nên', v.nen.map(cap1), 'good-t'); bullets(tnBody, 'Nên tránh', v.tranh.map(cap1), 'bad-t');
      if (v.vanNam) { bullets(tnBody, 'Vận hạn theo tuổi', v.vanNam.muc.map(function (m) { return m.ten + ': ' + m.ct; })); tnBody.appendChild(huongNam(v.vanNam)); }
    }
    tn.appendChild(chips); tn.appendChild(tnBody); b.appendChild(tn); veNam();

    // 4. 12 mặt cả đời
    var cm = el('details', 'card acc-ls'); cm.appendChild(el('summary', null, 'Các mặt cuộc đời (cả đời)'));
    cm.appendChild(el('p', 'muted small', 'Chạm vào một mặt để xem các sao và ý nghĩa.'));
    var cml = el('div', 'mat-mini');
    LS.cacMatCuocSong(r).forEach(function (x) {
      var row = el('button', 'mm-row tap'); row.type = 'button';
      row.appendChild(el('b', null, cap1(x.y))); row.appendChild(badge(x.dg.muc)); row.appendChild(el('span', 'muted small', cap1(x.dg.loi) + ' (cung ' + x.cung.ten + ')'));
      row.addEventListener('click', function () { openCung(x.cung, r); }); cml.appendChild(row);
    });
    cm.appendChild(cml); b.appendChild(cm);

    // 5. Các giai đoạn 10 năm
    var gd = el('details', 'card acc-ls'); gd.appendChild(el('summary', null, 'Các giai đoạn 10 năm (đại vận)'));
    var gdl = el('div', 'mat-mini');
    LS.cacDaiVan(r).forEach(function (x) {
      var row = el('div', 'mm-row' + (x.hienTai ? ' now' : ''));
      row.appendChild(el('b', null, x.tu + '–' + x.den + ' tuổi' + (x.hienTai ? ' (hiện tại)' : ''))); row.appendChild(badge(x.dg.muc));
      row.appendChild(el('span', 'muted small', 'Chủ đề: ' + x.y + '. ' + cap1(x.dg.loi) + '.')); gdl.appendChild(row);
    });
    gd.appendChild(gdl); b.appendChild(gd);

    var grid = el('div', 'laso'); grid.setAttribute('role', 'grid'); grid.setAttribute('aria-label', 'Lá số 12 cung');
    r.cung.forEach(function (c) {
      var pos = GRID[c.chi], cell = el('div', 'cung tap' + (c.ten === 'Mệnh' ? ' menh' : '') + (c.tieuHan ? ' th' : ''));
      cell.style.gridRow = pos[0]; cell.style.gridColumn = pos[1]; cell.setAttribute('role', 'button'); cell.tabIndex = 0;
      cell.setAttribute('aria-label', 'Cung ' + c.ten + ', ' + c.can + ' ' + c.chiTen + ', ' + (c.sao.map(function (s) { return s.ten; }).join(', ') || 'không có sao') + '. Bấm để xem chi tiết');
      (function (c) {
        cell.addEventListener('click', function () { openCung(c, r); });
        cell.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCung(c, r); } });
      })(c);
      var hd = el('div', 'c-hd'); hd.appendChild(el('b', null, c.ten + (c.laThan ? ' · Thân' : ''))); hd.appendChild(el('span', null, c.can + ' ' + c.chiTen)); cell.appendChild(hd);
      var ul = el('ul'); c.sao.forEach(function (s) {
        if (s.loai.slice(0, 3) === 'nho') return; // sao nhỏ xem khi chạm vào cung
        var li = el('li', s.loai, s.ten); if (s.sang) li.appendChild(el('i', 'sg s' + s.sang, SANG_CHU[s.sang])); if (s.hoa) li.appendChild(document.createTextNode(' (' + s.hoa.replace('Hóa ', '') + ')')); ul.appendChild(li);
      });
      if (c.tuan || c.triet) ul.appendChild(el('li', 'tt', [c.tuan && 'Tuần', c.triet && 'Triệt'].filter(Boolean).join(', '))); cell.appendChild(ul);
      cell.appendChild(el('div', 'c-ft', c.daiVan[0] + '-' + c.daiVan[1] + (c.tieuHan ? ' · TH' : ''))); grid.appendChild(cell);
    });
    var mid = el('div', 'cung center'); mid.style.gridRow = '2 / span 2'; mid.style.gridColumn = '2 / span 2';
    [hs.ten, 'Âm lịch ' + hs.amLich.d + '/' + hs.amLich.m + (hs.amLich.leap ? ' nhuận' : '') + ' ' + hs.tuoi, 'Giờ ' + LC.CHI[hs.gio] + ' · ' + r.amDuong, 'Mệnh ' + hs.napAm.ten, r.cuc].forEach(function (t, i) { mid.appendChild(el(i ? 'p' : 'b', null, t)); });
    grid.appendChild(mid);
    var card = el('details', 'card acc-ls'); card.appendChild(el('summary', null, 'Lá số đầy đủ (bảng 12 cung)')); card.appendChild(grid);
    card.appendChild(el('p', 'muted small', 'Chạm vào một cung để xem chi tiết. Số dưới mỗi cung là đại vận (tuổi). TH = tiểu hạn năm ' + r.namXem + '. Viền vàng là cung Mệnh. Chữ cạnh sao là độ sáng: M miếu, V vượng, Đ đắc (sáng); B bình hòa; H hãm (tối). Tuần, Triệt làm sao trong cung giảm lực.')); b.appendChild(card);

    var tom = el('details', 'card acc-ls'); tom.appendChild(el('summary', null, 'Thông số kỹ thuật'));
    var kv = el('dl', 'kv');
    function k(a, v) { var d = el('div'); d.appendChild(el('dt', null, a)); d.appendChild(el('dd', null, v)); kv.appendChild(d); }
    k('Mệnh', 'cung ' + r.menh.ten); k('Thân', 'cung ' + r.than.ten + ' (cư ' + r.than.cung + ')'); k('Cục', r.cuc);
    k('Đại vận hiện tại', r.daiVanHienTai ? r.daiVanHienTai.cung + ' (' + r.daiVanHienTai.tu + '-' + r.daiVanHienTai.den + ' tuổi)' : '-');
    k('Tiểu hạn ' + r.namXem, 'cung ' + r.tieuHan.cung + ' (' + r.tieuHan.chi + ')'); k('Tứ hóa', r.tuHoa.join('; '));
    tom.appendChild(kv); r.nhanXet.forEach(function (t) { tom.appendChild(el('p', 'note', t)); }); b.appendChild(tom);

    var ds = el('details', 'card acc-ls'); ds.appendChild(el('summary', null, 'Danh sách sao 12 cung'));
    var ul2 = el('ul', 'list'); r.cung.forEach(function (c) { var li = el('li'); li.appendChild(el('b', null, c.ten + ' (' + c.can + ' ' + c.chiTen + ')' + (c.laThan ? ' · Thân' : ''))); li.appendChild(el('span', 'muted', c.sao.map(function (s) { return s.ten + (s.sang ? ' (' + SANG_CHU[s.sang] + ')' : '') + (s.hoa ? ' ' + s.hoa : ''); }).concat(c.tuan ? 'Tuần' : [], c.triet ? 'Triệt' : [], c.trangSinh).join(', '))); ul2.appendChild(li); });
    ds.appendChild(ul2); b.appendChild(ds);
    b.appendChild(el('p', 'foot muted', 'Lá số gồm 14 chính tinh có độ sáng, lục cát, lục sát, 17 phụ tinh thường dùng, Tuần, Triệt, tứ hóa, đại vận, tiểu hạn; an theo cách phổ biến ở Việt Nam. Các sách khác nhau ở vài sao (tứ hóa can Canh và Nhâm, Khôi Việt can Canh). Luận giải ở đây là bản rút gọn để tham khảo.'));
  }

  var CUNG_Y = {
    'Mệnh': 'bản thân, tính cách, năng lực', 'Phụ Mẫu': 'cha mẹ, cấp trên, giấy tờ', 'Phúc Đức': 'phúc phần, dòng họ, đời sống tinh thần',
    'Điền Trạch': 'nhà cửa, đất đai, tài sản cố định', 'Quan Lộc': 'công việc, sự nghiệp', 'Nô Bộc': 'bạn bè, đồng nghiệp, cấp dưới',
    'Thiên Di': 'đi xa, giao tiếp xã hội, môi trường bên ngoài', 'Tật Ách': 'sức khỏe, tai họa', 'Tài Bạch': 'tiền bạc, cách kiếm và giữ tiền',
    'Tử Tức': 'con cái', 'Phu Thê': 'vợ chồng, hôn nhân', 'Huynh Đệ': 'anh chị em'
  };
  var PHU_Y = {
    'Lộc Tồn': 'tài lộc, giữ của', 'Kình Dương': 'sát tinh: cương cường, dễ va chạm', 'Đà La': 'sát tinh: trì trệ, dây dưa',
    'Văn Xương': 'học hành, văn chương', 'Văn Khúc': 'tài năng, ăn nói', 'Tả Phù': 'được giúp đỡ', 'Hữu Bật': 'được giúp đỡ',
    'Thiên Khôi': 'quý nhân (dương)', 'Thiên Việt': 'quý nhân (âm)', 'Địa Không': 'sát tinh: hao tán, bất ngờ', 'Địa Kiếp': 'sát tinh: hao tán, trắc trở'
  };
  var SANG_CHU = { M: 'M', V: 'V', D: 'Đ', B: 'B', H: 'H' };
  var HOA_Y = { 'Hóa Lộc': 'thêm tài lộc', 'Hóa Quyền': 'thêm quyền lực', 'Hóa Khoa': 'thêm danh tiếng, học vấn', 'Hóa Kỵ': 'gặp trở ngại, thị phi' };
  function openCung(c, r) {
    $('dlgCungTitle').textContent = 'Cung ' + c.ten + ' (' + c.can + ' ' + c.chiTen + ')';
    var b = $('dlgCungBody'); clear(b);
    b.appendChild(el('p', 'muted', 'Chủ về ' + CUNG_Y[c.ten] + '.'));
    var kv = el('dl', 'kv');
    function k(a, v) { var d = el('div'); d.appendChild(el('dt', null, a)); d.appendChild(el('dd', null, v)); kv.appendChild(d); }
    k('Đại vận', c.daiVan[0] + ' đến ' + c.daiVan[1] + ' tuổi' + (r.daiVanHienTai && r.daiVanHienTai.cung === c.ten ? ' (đang đi)' : ''));
    if (c.laThan) k('Thân cư', 'Có');
    if (c.tieuHan) k('Tiểu hạn', 'Năm ' + r.namXem);
    if (c.tuan || c.triet) k('Tuần, Triệt', [c.tuan && 'Tuần', c.triet && 'Triệt'].filter(Boolean).join(', ') + ' (sao giảm lực)');
    k('Vòng Tràng Sinh', c.trangSinh + ' (tên bước ' + (LS.TRANG_SINH.indexOf(c.trangSinh) + 1) + '/12, không phải điềm)'); var dg = LS.danhGiaCung(c); k('Đánh giá', dg.nhan);
    b.appendChild(kv);
    var groups = [['Chính tinh', 'chinh'], ['Cát tinh', 'cat'], ['Sát tinh', 'sat'], ['Phụ tinh tốt', 'nho+'], ['Phụ tinh cần lưu ý', 'nho-']];
    groups.forEach(function (gp) {
      var list = c.sao.filter(function (s) { return s.loai === gp[1]; }); if (!list.length) return;
      b.appendChild(el('p', 'sub ' + (/sat|-/.test(gp[1]) ? 't-bad' : /cat|\+/.test(gp[1]) ? 't-good' : ''), gp[0]));
      var ul = el('ul', 'stars');
      list.forEach(function (s) { var li = el('li'); li.appendChild(el('b', null, s.ten + (s.sang ? ' ' + s.sangTen : '') + (s.hoa ? ' (' + s.hoa + ')' : ''))); li.appendChild(document.createTextNode(': ' + (LS.CHINH_TINH_Y[s.ten] || PHU_Y[s.ten] || LS.SAO_NGAN[s.ten] || '') + (s.hoa ? '; ' + HOA_Y[s.hoa] : ''))); ul.appendChild(li); });
      b.appendChild(ul);
    });
    if (!c.sao.some(function (s) { return s.loai === 'chinh'; })) b.appendChild(el('p', 'note', 'Cung không có sao chính (vô chính diệu): app mượn sao chính của cung đối diện để chấm.'));
    openDlg('dlgCung');
  }

  // ================= TOAST cập nhật =================
  function showToast(text, btnText, fn) {
    $('toastText').textContent = text; var bt = $('toastBtn'); bt.textContent = btnText; bt.onclick = fn; $('toast').hidden = false;
  }

  // ================= SỰ KIỆN =================
  function evDesc(e) { return (e.loai === 'am' ? 'Âm lịch ' : 'Dương lịch ') + e.d + '/' + e.m + ' · nhắc trước ' + e.nhacTruoc + ' ngày'; }
  function renderSuKien() {
    var t = today(), up = LC.suKienSapToi(data.events, t.y, t.m, t.d, 60), ul = $('skSapToi'); clear(ul);
    if (!up.length) ul.appendChild(el('li', 'muted', data.events.length ? 'Không có sự kiện nào trong 60 ngày tới.' : 'Chưa có sự kiện. Bấm "Thêm" để thêm ngày giỗ, kỷ niệm.'));
    up.forEach(function (x) {
      var li = el('li'); li.appendChild(el('b', null, x.ev.ten));
      li.appendChild(el('span', x.conLai <= x.ev.nhacTruoc ? 't-mid' : 'muted', (x.conLai === 0 ? 'Hôm nay' : 'Còn ' + x.conLai + ' ngày') + ' · ' + dm(x.ngay) + '/' + x.ngay.y + (x.ev.loai === 'am' ? ' (' + x.ev.d + '/' + x.ev.m + ' âm)' : '')));
      ul.appendChild(li);
    });
    var all = $('skAll'); clear(all);
    if (!data.events.length) all.appendChild(el('li', 'muted', 'Chưa có.'));
    data.events.slice().sort(function (a, b) { return a.loai.localeCompare(b.loai) || a.m - b.m || a.d - b.d; }).forEach(function (e) {
      var li = el('li', 'row-between'), w = el('div'); w.appendChild(el('b', null, e.ten)); w.appendChild(el('span', 'muted', evDesc(e))); li.appendChild(w);
      var bt = el('button', 'icon-btn'); bt.type = 'button'; bt.setAttribute('aria-label', 'Sửa ' + e.ten); bt.appendChild(icon('edit')); bt.addEventListener('click', function () { openE(e); }); li.appendChild(bt); all.appendChild(li);
    });
  }

  // ================= HỒ SƠ =================
  function renderHoSo() {
    var ul = $('pList'); clear(ul);
    if (!data.profiles.length) ul.appendChild(el('li', 'muted', 'Chưa có ai. Bấm "Thêm" để nhập ngày giờ sinh.'));
    data.profiles.forEach(function (p) {
      var hs = LC.hoSo(p), li = el('li', 'row-between');
      var lab = el('label', 'pick'), r = el('input'); r.type = 'radio'; r.name = 'activeP'; r.checked = p.id === data.activeId;
      r.addEventListener('change', function () { data.activeId = p.id; save(); renderWho(); renderHoSo(); });
      lab.appendChild(r); var w = el('span'); w.appendChild(el('b', null, p.ten));
      w.appendChild(el('span', 'muted', (p.gioiTinh === 'nam' ? 'Nam' : 'Nữ') + ' · ' + pad(p.d) + '/' + pad(p.m) + '/' + p.y + ' · ' + hs.tuoi + ' · ' + hs.napAm.ten + (p.gio >= 0 ? ' · giờ ' + LC.CHI[p.gio] : ' · chưa có giờ')));
      lab.appendChild(w); li.appendChild(lab);
      var bt = el('button', 'icon-btn'); bt.type = 'button'; bt.setAttribute('aria-label', 'Sửa ' + p.ten); bt.appendChild(icon('edit')); bt.addEventListener('click', function () { openP(p); }); li.appendChild(bt); ul.appendChild(li);
    });
    var p = active(), cc = $('cungCard'), cb = $('cungBody'); clear(cb);
    if (!p) { cc.hidden = true; return; }
    cc.hidden = false; var hs = LC.hoSo(p), v = LC.vanNam(hs, LC.solarToLunar(today().d, today().m, today().y).y);
    var kv = el('dl', 'kv');
    function k(a, b) { var d = el('div'); d.appendChild(el('dt', null, a)); d.appendChild(el('dd', null, b)); kv.appendChild(d); }
    k('Người', p.ten + ' · ' + hs.tuoi + ' (' + hs.conGiap + ')'); k('Mệnh', hs.napAm.ten + ' (' + hs.napAm.hanh + ')');
    k('Cung mệnh', hs.cung.ten + ' · ' + hs.cung.nhom); hs.cung.huongTot.forEach(function (h) { k('Hướng ' + h.ten, h.huong); });
    if (v && v.saoChieuMenh) k('Sao năm ' + v.nam, v.saoChieuMenh);
    if (v) { var nam = []; for (var y = v.namAm; y < v.namAm + 10; y++) if (LC.vanNam(hs, y).lamNhaTot) nam.push(y); k('Năm làm nhà đẹp (10 năm tới)', nam.join(', ') || 'Không có'); }
    cb.appendChild(kv);
  }

  // ================= form người =================
  // Điện thoại: không tự nhảy vào ô nhập khi mở hộp thoại để bàn phím không che mất form
  var CHUOT = window.matchMedia('(hover: hover)').matches;
  function datTrong() { ['pBirth', 'cTu'].forEach(function (id) { $(id).classList.toggle('trong', !$(id).value); }); }
  var editP = null;
  function setErr(input, id, msg) { $(id).textContent = msg || ''; var f = input.closest('.field'); if (f) f.classList.toggle('invalid', !!msg); input.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
  function buildGio() { var s = $('pGio'); clear(s); var o0 = el('option', null, 'Không rõ'); o0.value = '-1'; s.appendChild(o0); for (var i = 0; i < 12; i++) { var o = el('option', null, 'Giờ ' + LC.CHI[i] + ' (' + LC.GIO_RANGE[i].replace('-', ' đến ') + ')'); o.value = String(i); s.appendChild(o); } }
  function chkPTen() { var v = $('pTen').value.trim(), m = !v ? 'Hãy nhập tên gọi.' : v.length > 40 ? 'Tối đa 40 ký tự.' : data.profiles.some(function (p) { return p.ten.toLowerCase() === v.toLowerCase() && (!editP || p.id !== editP.id); }) ? 'Tên này đã có, hãy đặt tên khác.' : ''; setErr($('pTen'), 'ePTen', m); return m ? null : v; }
  function chkPGt() { var r = document.querySelector('input[name="pGt"]:checked'); $('ePGt').textContent = r ? '' : 'Hãy chọn giới tính.'; return r ? r.value : null; }
  function chkPBirth() {
    var f = $('pBirth'), d = parseISO(f.value), t = today(), m = !f.value ? 'Hãy chọn ngày sinh.' : !d ? 'Ngày sinh không hợp lệ.' : d.y < 1900 ? 'Năm sinh phải từ 1900 trở đi.' : jdOf(d) > jdOf(t) ? 'Ngày sinh không được ở tương lai.' : '';
    setErr(f, 'ePBirth', m);
    if (!m) { var a = LC.solarToLunar(d.d, d.m, d.y), yc = LC.yearCanChi(a.y); $('pBirthAm').textContent = vnDate(d) + ' · Âm lịch: ' + a.d + '/' + a.m + (a.leap ? ' nhuận' : '') + '/' + a.y + ' (' + LC.CAN[yc.can] + ' ' + LC.CHI[yc.chi] + ')'; } else $('pBirthAm').textContent = '';
    return m ? null : d;
  }
  function chkPGio() { var v = parseInt($('pGio').value, 10), ok = Number.isInteger(v) && v >= -1 && v <= 11; setErr($('pGio'), 'ePGio', ok ? '' : 'Giờ sinh không hợp lệ.'); ghiChuGio(); return ok ? v : null; }
  // Hai trường hợp hay chọn nhầm: giờ Tý thuộc ngày mới, và giờ đồng hồ miền Nam 1960-1975 nhanh hơn 1 tiếng
  function ghiChuGio() {
    var d = parseISO($('pBirth').value), t = [];
    if ($('pGio').value === '0') t.push('Sinh từ 23:00 đến 23:59 thì chọn ngày sinh là ngày hôm sau, vì giờ Tý đã sang ngày mới.');
    if (d && jdOf(d) >= jdOf({ y: 1960, m: 1, d: 1 }) && jdOf(d) < jdOf({ y: 1975, m: 6, d: 13 })) t.push('Nếu sinh ở miền Nam trước 13/6/1975: đồng hồ khi đó nhanh hơn hiện nay 1 tiếng, hãy trừ 1 tiếng rồi chọn giờ.');
    $('pGioNote').textContent = t.join(' ') || 'Cần giờ sinh để lập lá số tử vi.';
  }
  function openP(p) {
    editP = p || null; var t = today(); $('pBirth').max = iso(t);
    $('dlgPTitle').textContent = p ? 'Sửa thông tin' : 'Thêm người';
    $('pTen').value = p ? p.ten : (data.profiles.length ? '' : 'Tôi');
    document.querySelectorAll('input[name="pGt"]').forEach(function (r) { r.checked = !!p && r.value === p.gioiTinh; });
    $('pBirth').value = p ? iso(p) : ''; $('pGio').value = p ? String(p.gio) : '-1'; $('pBirthAm').textContent = '';
    ['ePTen', 'ePGt', 'ePBirth', 'ePGio'].forEach(function (id) { $(id).textContent = ''; }); document.querySelectorAll('#frmP .field').forEach(function (f) { f.classList.remove('invalid'); });
    if (p) chkPBirth(); ghiChuGio();
    $('btnDelP').hidden = !p; datTrong(); openDlg('dlgP'); if (CHUOT) $('pTen').focus();
  }
  function saveP(ev) {
    ev.preventDefault(); if ($('dlgP').classList.contains('dong')) return; // đang đóng, bỏ qua lần bấm Lưu thứ hai
    var ten = chkPTen(), gt = chkPGt(), d = chkPBirth(), g = chkPGio();
    if (ten === null) return $('pTen').focus(); if (!gt) return document.querySelector('input[name="pGt"]').focus(); if (!d) return $('pBirth').focus(); if (g === null) return $('pGio').focus();
    var p = { id: editP ? editP.id : uid(), ten: ten, gioiTinh: gt, d: d.d, m: d.m, y: d.y, gio: g };
    if (editP) data.profiles = data.profiles.map(function (x) { return x.id === p.id ? p : x; }); else data.profiles.push(p);
    if (!data.activeId || !editP) data.activeId = p.id;
    save(); closeDlg('dlgP'); applyRoute();
  }
  function delP() {
    if (!editP || !confirmDel('Xóa hồ sơ "' + editP.ten + '"?')) return;
    data.profiles = data.profiles.filter(function (x) { return x.id !== editP.id; });
    if (data.activeId === editP.id) data.activeId = data.profiles[0] ? data.profiles[0].id : null;
    save(); closeDlg('dlgP'); applyRoute();
  }

  // ================= form sự kiện =================
  var editE = null;
  function digitsOnly(e) { var v = e.target.value.replace(/\D/g, '').slice(0, 2); if (v !== e.target.value) e.target.value = v; }
  function loaiE() { var r = document.querySelector('input[name="eLoai"]:checked'); return r ? r.value : 'am'; }
  function chkETen() { var v = $('eTen').value.trim(), m = !v ? 'Hãy nhập tên sự kiện.' : v.length > 60 ? 'Tối đa 60 ký tự.' : ''; setErr($('eTen'), 'eETen', m); return m ? null : v; }
  function chkEThang() { var s = $('eThang').value, v = +s, m = !s ? 'Nhập tháng.' : (v < 1 || v > 12) ? 'Tháng từ 1 đến 12.' : ''; setErr($('eThang'), 'eEThang', m); return m ? null : v; }
  function chkENgay() {
    var s = $('eNgay').value, v = +s, mo = +$('eThang').value, l = loaiE(), m = '';
    if (!s) m = 'Nhập ngày.'; else if (l === 'am' && (v < 1 || v > 30)) m = 'Ngày âm từ 1 đến 30.';
    else if (l === 'duong' && (v < 1 || v > 31)) m = 'Ngày từ 1 đến 31.';
    else if (l === 'duong' && mo >= 1 && mo <= 12 && !LC.validDate(2024, mo, v)) m = 'Tháng ' + mo + ' không có ngày ' + v + '.';
    setErr($('eNgay'), 'eENgay', m); return m ? null : v;
  }
  function chkENhac() { var s = $('eNhac').value, v = +s, m = s === '' ? 'Nhập số ngày (0 nếu không cần nhắc).' : (v < 0 || v > 30) ? 'Từ 0 đến 30 ngày.' : ''; setErr($('eNhac'), 'eENhac', m); return m ? null : v; }
  function openE(e) {
    editE = e || null; $('dlgETitle').textContent = e ? 'Sửa sự kiện' : 'Thêm sự kiện';
    $('eTen').value = e ? e.ten : ''; document.querySelectorAll('input[name="eLoai"]').forEach(function (r) { r.checked = r.value === (e ? e.loai : 'am'); });
    $('eNgay').value = e ? e.d : ''; $('eThang').value = e ? e.m : ''; $('eNhac').value = e ? e.nhacTruoc : 3;
    ['eETen', 'eENgay', 'eEThang', 'eENhac'].forEach(function (id) { $(id).textContent = ''; }); document.querySelectorAll('#frmE .field').forEach(function (f) { f.classList.remove('invalid'); });
    $('btnDelE').hidden = !e; openDlg('dlgE'); if (CHUOT) $('eTen').focus();
  }
  function saveE(ev) {
    ev.preventDefault(); if ($('dlgE').classList.contains('dong')) return;
    var ten = chkETen(), th = chkEThang(), ng = chkENgay(), nh = chkENhac();
    if (ten === null) return $('eTen').focus(); if (ng === null) return $('eNgay').focus(); if (th === null) return $('eThang').focus(); if (nh === null) return $('eNhac').focus();
    var e = { id: editE ? editE.id : uid(), ten: ten, loai: loaiE(), d: ng, m: th, nhacTruoc: nh };
    if (editE) data.events = data.events.map(function (x) { return x.id === e.id ? e : x; }); else data.events.push(e);
    save(); closeDlg('dlgE'); renderSuKien();
  }
  function delE() { if (!editE || !confirmDel('Xóa sự kiện "' + editE.ten + '"?')) return; data.events = data.events.filter(function (x) { return x.id !== editE.id; }); save(); closeDlg('dlgE'); renderSuKien(); }

  // ================= dialog, sao lưu =================
  function openDlg(id) { var d = $(id); if (FX) FX.moDlg(d); else if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  function closeDlg(id) { var d = $(id); if (FX) FX.dongDlg(d); else if (d.close) d.close(); else d.removeAttribute('open'); }
  function confirmDel(msg) { return window.confirm(msg); }
  var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function exportData() {
    var ten = 'tuvi-saoluu-' + iso(today()) + '.json', txt = JSON.stringify({ app: 'TuViHangNgay', v: 2, profiles: data.profiles, events: data.events, activeId: data.activeId }, null, 2), msg = $('ioMsg'), f = null;
    function taiVe() {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = ten; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); msg.textContent = 'Đã xuất file sao lưu.';
    }
    // iPhone: mở bảng Chia sẻ để lưu vào Tệp hoặc gửi sang máy khác
    try { f = new File([txt], ten, { type: 'application/json' }); } catch (e) { }
    if (IOS && f && navigator.canShare && navigator.canShare({ files: [f] })) {
      navigator.share({ files: [f] }).then(function () { msg.textContent = 'Đã xuất file sao lưu.'; }, function (e) { if (e && e.name === 'AbortError') msg.textContent = 'Chưa xuất file. Bấm lại khi cần.'; else taiVe(); });
    } else taiVe();
  }
  function importData(ev) {
    var f = ev.target.files && ev.target.files[0]; if (!f) return; var msg = $('ioMsg');
    if (f.size > 200000) { msg.textContent = 'File quá lớn, không phải file sao lưu của app.'; ev.target.value = ''; return; }
    var r = new FileReader();
    r.onload = function () {
      try {
        var o = JSON.parse(r.result); if (o.app !== 'TuViHangNgay') throw new Error('x');
        var nd = sanitize(o), bo = (o.profiles || []).length - nd.profiles.length + (o.events || []).length - nd.events.length;
        data = nd; save(); applyRoute(); msg.textContent = 'Đã nhập ' + nd.profiles.length + ' người, ' + nd.events.length + ' sự kiện' + (bo > 0 ? ' (bỏ qua ' + bo + ' dòng không hợp lệ).' : '.');
      } catch (e) { msg.textContent = 'File không đúng định dạng sao lưu của app.'; }
      ev.target.value = '';
    };
    r.readAsText(f);
  }

  // ================= khởi tạo =================
  // ================= GIAO DIỆN SÁNG / TỐI =================
  var THEME_KEY = 'tuvi.theme';
  function applyTheme(t) {
    var chon = t === 'light' || t === 'auto' || t === 'oled' ? t : 'dark';
    t = chon === 'auto' ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : chon === 'oled' ? 'dark' : chon;
    document.documentElement.toggleAttribute('data-oled', chon === 'oled');
    document.documentElement.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', chon === 'oled' ? '#000000' : t === 'light' ? '#eef1fb' : '#070a18');
    document.querySelectorAll('#themeSeg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-th') === chon)); });
  }
  function initTheme() {
    var saved = null; try { saved = localStorage.getItem(THEME_KEY); } catch (e) { }
    applyTheme(saved);
    var mqL = window.matchMedia('(prefers-color-scheme: light)');
    if (mqL.addEventListener) mqL.addEventListener('change', function () { var v = null; try { v = localStorage.getItem(THEME_KEY); } catch (e) { } if (v === 'auto') applyTheme('auto'); });
    document.querySelectorAll('#themeSeg button').forEach(function (b) {
      b.addEventListener('click', function (e) { var t = b.getAttribute('data-th'); if (b.getAttribute('aria-pressed') === 'true') return; var sang = t === 'light' || (t === 'auto' && window.matchMedia('(prefers-color-scheme: light)').matches); if (FX) FX.theme(e, sang ? '#eef1fb' : t === 'oled' ? '#000000' : '#070a18', function () { applyTheme(t); }); else applyTheme(t); try { localStorage.setItem(THEME_KEY, t); } catch (e) { } });
    });
  }

  function init() {
    initTheme(); load(); ensureDefaults(); buildGio();
    document.querySelectorAll('#matSeg button').forEach(function (bt) { bt.addEventListener('click', function () { matCap = bt.getAttribute('data-cap'); renderMat(active()); }); });
    $('btnPrev').addEventListener('click', function () { step(-1); });
    $('btnNext').addEventListener('click', function () { step(1); });
    $('btnToday').addEventListener('click', function () { var t = today(), n = iso(t) > iso(sel) ? 1 : iso(t) < iso(sel) ? -1 : 0; sel = t; renderNgay(n); });
    $('mDay').addEventListener('click', function () { setMode('day'); });
    $('mMonth').addEventListener('click', function () { setMode('month'); });
    $('datePick').addEventListener('change', function () { var d = parseISO(this.value); if (d && d.y >= 1900 && d.y <= 2100) { sel = d; renderNgay(); } else this.value = iso(sel); });
    $('datePick').addEventListener('click', function () { try { if (this.showPicker) this.showPicker(); } catch (e) { } });
    ['moreNen', 'moreKy'].forEach(function (id) { $(id).addEventListener('click', function () { var k = id === 'moreNen' ? 'nen' : 'ky'; moreOpen[k] = !moreOpen[k]; renderNgay(); }); });
    // Vuốt trái/phải để đổi ngày (hoặc tháng), trang trượt theo ngón tay
    if (FX) FX.swipe($('v-ngay'), function () { return mode === 'month' ? $('monthView') : $('dayView'); }, step, xemTruoc);
    $('appVer').textContent = (window.APP_VERSION || '?') + ' (' + (window.APP_DATE || '') + ')';
    $('btnWho').addEventListener('click', function () { go('hoso'); });
    document.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-go')); }); });
    document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { closeDlg(b.closest('dialog').id); }); });
    $('frmChon').addEventListener('submit', doChon); $('cViec').addEventListener('change', chkChon); $('cTu').addEventListener('change', chkChon);
    $('btnAddP').addEventListener('click', function () { openP(null); }); $('frmP').addEventListener('submit', saveP); $('btnDelP').addEventListener('click', delP);
    $('pTen').addEventListener('input', chkPTen); $('pBirth').addEventListener('input', chkPBirth); $('pBirth').addEventListener('change', function () { chkPBirth(); ghiChuGio(); }); $('pGio').addEventListener('change', chkPGio);
    document.querySelectorAll('input[name="pGt"]').forEach(function (r) { r.addEventListener('change', chkPGt); });
    $('btnAddEv').addEventListener('click', function () { openE(null); }); $('frmE').addEventListener('submit', saveE); $('btnDelE').addEventListener('click', delE);
    ['eNgay', 'eThang', 'eNhac'].forEach(function (id) { $(id).addEventListener('input', digitsOnly); });
    $('eTen').addEventListener('input', chkETen); $('eNgay').addEventListener('input', chkENgay); $('eThang').addEventListener('input', function () { chkEThang(); if ($('eNgay').value) chkENgay(); }); $('eNhac').addEventListener('input', chkENhac);
    document.querySelectorAll('input[name="eLoai"]').forEach(function (r) { r.addEventListener('change', function () { if ($('eNgay').value) chkENgay(); }); });
    $('btnExport').addEventListener('click', exportData); $('fileImport').addEventListener('change', importData);
    window.addEventListener('hashchange', chuyenTrang);
    // Trình duyệt tự tải lại tab cũ: địa chỉ còn ngày cũ thì cũng về hôm nay (link mở mới có ngày khác vẫn giữ)
    var last = docLast();
    if (last && last.h === location.hash && daLau(last) && parseRoute().r === 'ngay') { try { history.replaceState(null, '', '#/ngay'); } catch (e) { } }
    applyRoute(); saveLast(); if (FX) FX.hien($('v-' + route));
    $('cardCai').hidden = !IOS || document.documentElement.hasAttribute('data-app'); datTrong(); ['pBirth', 'cTu'].forEach(function (id) { $(id).addEventListener('input', datTrong); $(id).addEventListener('change', datTrong); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) saveLast(); else veHomNay(); });
    window.addEventListener('pagehide', saveLast);
    window.addEventListener('pageshow', function (e) { if (e.persisted) veHomNay(); });
    setInterval(function () { if (route === 'ngay' && iso(today()) === iso(sel)) renderNgay(); }, 5 * 60 * 1000);
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      var hadCtrl = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (hadCtrl) showToast('Đã có phiên bản mới', 'Tải lại', function () { location.reload(); });
        hadCtrl = true;
      });
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
        document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () { }); });
        setInterval(function () { reg.update().catch(function () { }); }, 30 * 60 * 1000);
      }).catch(function () { });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
