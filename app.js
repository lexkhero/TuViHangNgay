/* Tử vi hằng ngày - giao diện (PWA). Tính toán trong lich-core.js và laso.js, chạy hoàn toàn trên máy. */
(function () {
  'use strict';
  var LC = window.LichCore, LS = window.LaSo;
  var KEY = 'tuvi.data.v2', KEY_V1 = 'tuvi.profile.v1';
  var $ = function (id) { return document.getElementById(id); };
  var THU_NGAN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  var data = { profiles: [], activeId: null, events: [] };
  var sel = null, route = 'ngay';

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
  function active() { for (var i = 0; i < data.profiles.length; i++) if (data.profiles[i].id === data.activeId) return data.profiles[i]; return null; }

  // ================= điều hướng =================
  var TITLES = { ngay: 'Tử vi hằng ngày', chon: 'Chọn ngày tốt', laso: 'Lá số tử vi', sukien: 'Sự kiện riêng', hoso: 'Hồ sơ' };
  function parseRoute() {
    var h = (location.hash || '').replace(/^#\/?/, ''), parts = h.split('/');
    var old = parseISO(h); if (old) return { r: 'ngay', d: old }; // tương thích #YYYY-MM-DD
    var r = TITLES[parts[0]] ? parts[0] : 'ngay';
    return { r: r, d: r === 'ngay' ? parseISO(parts[1]) : null };
  }
  function go(r, d) { var h = '#/' + r + (r === 'ngay' && d ? '/' + iso(d) : ''); if (location.hash !== h) location.hash = h; else applyRoute(); }
  function applyRoute() {
    var pr = parseRoute(); route = pr.r; if (pr.d) sel = pr.d; if (!sel) sel = today();
    Object.keys(TITLES).forEach(function (k) { $('v-' + k).hidden = k !== route; });
    document.querySelectorAll('.tabbar a').forEach(function (a) { var on = a.getAttribute('data-tab') === route; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('pageTitle').textContent = TITLES[route];
    renderWho(); ({ ngay: renderNgay, chon: renderChonInit, laso: renderLaSo, sukien: renderSuKien, hoso: renderHoSo })[route]();
  }
  function renderWho() { var p = active(), b = $('btnWho'); clear(b); b.appendChild(icon('user')); b.appendChild(el('span', null, p ? p.ten : 'Thêm người')); }

  // ================= NGÀY =================
  function renderNgay() {
    var prof = active(), info = LC.dayInfo(sel.y, sel.m, sel.d, prof), t = today(), isToday = iso(t) === iso(sel), nowH = LC.todayVN().h;
    $('datePick').value = iso(sel);
    try { history.replaceState(null, '', '#/ngay/' + iso(sel)); } catch (e) { }

    var bn = $('banner'); clear(bn);
    function banner(ic, title, text, big) { var b = el('div', 'banner' + (big ? ' big' : '')); b.appendChild(icon(ic)); var w = el('div'); w.appendChild(el('strong', null, title)); if (text) w.appendChild(el('span', 'muted', text)); b.appendChild(w); bn.appendChild(b); }
    info.suKien.forEach(function (s) {
      if (s.loai === 'dauThang') banner('moon', 'Mùng 1 tháng ' + info.am.m + ' âm lịch', 'Thắp hương, lên kế hoạch cho cả tháng. Xem "Vận năm và tháng" bên dưới.');
      else if (s.loai === 'ram') banner('moon', 'Rằm tháng ' + info.am.m, 'Cúng lễ, giữ tâm thanh tịnh.');
      else banner('star', s.ten, info.laDauNam ? 'Đầu năm mới: xem vận năm bên dưới.' : '', info.laDauNam);
    });
    if (info.tietMoi) banner('bell', 'Vào tiết ' + info.tietMoi, '');
    (info.sinhNhat || []).forEach(function (s) { banner('cake', s, 'Chúc mừng sinh nhật!', true); });
    LC.suKienTrongNgay(data.events, sel.y, sel.m, sel.d).forEach(function (e) { banner('bell', e.ten, e.loai === 'am' ? 'Ngày ' + e.d + '/' + e.m + ' âm lịch' : '', true); });

    $('heroSolar').textContent = info.thu + ', ' + pad(sel.d) + '/' + pad(sel.m) + '/' + sel.y + (isToday ? ' (hôm nay)' : '');
    $('heroTitle').textContent = 'Ngày ' + info.am.d + ' tháng ' + info.am.m + (info.am.leap ? ' nhuận' : '') + ' năm ' + info.am.namCanChi;
    var rk = $('heroRank'); clear(rk);
    rk.appendChild(el('span', 'tag ' + tier(info.diem), info.xepLoai));
    rk.appendChild(el('span', 'muted', info.hoangDao ? 'Hoàng đạo' : 'Hắc đạo'));
    if (info.tuoi) rk.appendChild(el('span', 'muted', 'Điểm chung ' + info.diemChung));
    $('heroAdvice').textContent = info.khuyen;
    var circ = 2 * Math.PI * 52, fg = $('ringFg'); fg.style.stroke = tierColor(info.diem); fg.style.strokeDashoffset = String(circ * (1 - info.diem / 100));
    $('ringNum').textContent = info.diem;
    $('ring').setAttribute('aria-label', 'Điểm ' + (info.tuoi ? 'theo tuổi ' : '') + info.diem + ' trên 100, ' + info.xepLoai);
    var cc = $('canchi'); clear(cc);
    [['Ngày', info.canChi.ngay], ['Tháng', info.canChi.thang], ['Năm', info.canChi.nam]].forEach(function (r) { var d = el('div'); d.appendChild(el('dt', null, r[0])); d.appendChild(el('dd', null, r[1])); cc.appendChild(d); });

    function fill(id, arr, ic, empty) { var ul = $(id); clear(ul); if (!arr.length) { ul.appendChild(el('li', null, empty)); return; } arr.forEach(function (x) { var li = el('li'); li.appendChild(icon(ic)); li.appendChild(document.createTextNode(x)); ul.appendChild(li); }); }
    fill('listNen', info.nen, 'check', 'Chỉ nên làm việc thường ngày'); fill('listKy', info.ky, 'cross', 'Không có kiêng kỵ đặc biệt');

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
      li.appendChild(el('span', 'rg', g.range + (g.tot ? ' · tốt' : ' · xấu'))); gi.appendChild(li);
    });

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
    kvp('Hướng Hỷ thần', info.huong.hyThan); kvp('Hướng Tài thần', info.huong.taiThan);
    kvp('Tuổi xung ngày', info.tuoiXung.join(', '));
    kvp('Bành Tổ bách kỵ', info.banhTo.can + '; ' + info.banhTo.chi);
    sb.appendChild(kv);

    // 7 ngày
    var wk = $('week'); clear(wk);
    for (var i = 1; i <= 7; i++) wk.appendChild(dayRow(LC.addDays(sel.y, sel.m, sel.d, i), prof));

    // vận năm / tháng
    var vb = $('vanBody'); clear(vb);
    if (info.vanNam) {
      vb.appendChild(el('p', 'muted', 'Năm ' + info.vanNam.nam + ' · ' + info.hoSo.ten + ' tuổi mụ ' + info.vanNam.tuoiMu));
      info.vanNam.muc.forEach(function (m) { var it = el('div', 'van-item ' + (m.xau ? 'warn' : 'ok')); var h = el('b'); h.appendChild(icon(m.xau ? 'alert' : 'check')); h.appendChild(document.createTextNode(m.ten)); it.appendChild(h); it.appendChild(el('p', 'muted', m.ct)); vb.appendChild(it); });
      var it2 = el('div', 'van-item'); it2.appendChild(el('b', null, 'Tháng ' + info.canChi.thang + ' (theo tiết khí)')); it2.appendChild(el('p', 'muted', info.thangVoiTuoi + ' với tuổi ' + info.hoSo.tuoi + '.')); vb.appendChild(it2);
    } else vb.appendChild(el('p', 'muted', 'Thêm người ở tab Hồ sơ để xem vận năm (sao chiếu mệnh, Kim Lâu, Hoang ốc, Tam Tai, Thái Tuế).'));
    $('detNam').open = !!(info.laDauNam || info.am.d === 1);

    var dl = $('detail'); clear(dl);
    function kd(k, v) { var d = el('div'); d.appendChild(el('dt', null, k)); d.appendChild(el('dd', null, v)); dl.appendChild(d); }
    kd('Âm lịch', info.am.d + '/' + info.am.m + (info.am.leap ? ' nhuận' : '') + '/' + info.am.y + ' · năm ' + info.am.namCanChi + ' (' + info.am.conGiap + ')');
    kd('Nạp âm ngày', info.napAmNgay.ten + ' (' + info.napAmNgay.hanh + ')'); kd('Tiết khí', info.tiet);
    kd('Trực', info.truc + (info.trucLoai > 0 ? ' (tốt)' : info.trucLoai < 0 ? ' (xấu)' : ' (trung bình)'));
    kd('Nhị thập bát tú', 'Sao ' + info.tu + (info.tuTot ? ' (tốt)' : ' (xấu)')); kd('Thần trực ngày', info.than + (info.hoangDao ? ' (Hoàng đạo)' : ' (Hắc đạo)'));
    kd('Điểm chung', String(info.diemChung) + ' = 50 ' + info.chiTietDiem.map(function (x) { return (x.diem >= 0 ? '+ ' : '− ') + Math.abs(x.diem) + ' ' + x.ten; }).join(' '));
    if (info.chiTietTuoi) kd('Điểm theo tuổi', String(info.diem) + ' = ' + info.diemChung + ' ' + info.chiTietTuoi.map(function (x) { return (x.diem >= 0 ? '+ ' : '− ') + Math.abs(x.diem) + ' ' + x.ten; }).join(' '));
  }
  function dayRow(nd, prof, extra) {
    var x = LC.dayInfo(nd.y, nd.m, nd.d, prof), sc = extra ? extra.diemViec : x.diem;
    var li = el('li'), bt = el('button'); bt.type = 'button';
    bt.setAttribute('aria-label', x.thu + ' ' + nd.d + '/' + nd.m + ', âm ' + x.am.d + '/' + x.am.m + ', ' + x.xepLoai + ', ' + sc + ' điểm');
    var a = el('div'); a.appendChild(el('div', 'd1', THU_NGAN[x.thuIdx] + ' ' + dm(nd))); a.appendChild(el('div', 'd2', 'Âm ' + x.am.d + '/' + x.am.m + (nd.y !== sel.y ? ' · ' + nd.y : '')));
    var mid = el('div'), m1 = el('div', 'm1'); m1.appendChild(el('span', tier(sc), x.xepLoai)); m1.appendChild(el('span', 'muted', 'Trực ' + x.truc + ' · ' + (x.hoangDao ? 'Hoàng đạo' : 'Hắc đạo'))); mid.appendChild(m1);
    var bar = el('div', 'bar'), f = el('i'); f.style.width = sc + '%'; f.style.background = tierColor(sc); bar.appendChild(f); mid.appendChild(bar);
    bt.appendChild(a); bt.appendChild(mid); bt.appendChild(el('div', 'sc ' + tier(sc), String(sc)));
    bt.addEventListener('click', function () { sel = nd; go('ngay', nd); window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); });
    li.appendChild(bt); return li;
  }

  // ================= CHỌN NGÀY =================
  var chonInit = false;
  function renderChonInit() {
    if (!chonInit) {
      var s = $('cViec'); clear(s); var o0 = el('option', null, '-- Chọn việc --'); o0.value = ''; s.appendChild(o0);
      LC.VIEC_CHON.forEach(function (k) { var o = el('option', null, LC.VIEC[k].charAt(0).toUpperCase() + LC.VIEC[k].slice(1)); o.value = k; s.appendChild(o); });
      $('cTu').value = iso(today()); chonInit = true;
    }
    var p = active(); $('chonWho').textContent = p ? 'Xét theo tuổi của ' + p.ten + '. Bỏ qua ngày xung tuổi, ngày trực xấu, ngày kỵ việc này.' : 'Chưa có hồ sơ: chỉ xét ngày chung, chưa xét tuổi.';
  }
  function chkChon() {
    var ok = true, v = $('cViec').value, d = parseISO($('cTu').value);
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
  function renderLaSo() {
    var b = $('lasoBody'); clear(b); var p = active();
    if (!p || p.gio < 0) {
      var c = el('section', 'card setup'); c.appendChild(el('h3', null, p ? 'Cần giờ sinh của ' + p.ten : 'Chưa có hồ sơ'));
      c.appendChild(el('p', 'muted', 'Lá số tử vi cần ngày, giờ sinh và giới tính.'));
      var bt = el('button', 'btn primary', p ? 'Bổ sung giờ sinh' : 'Thêm người'); bt.type = 'button'; bt.addEventListener('click', function () { openP(p); }); c.appendChild(bt); b.appendChild(c); return;
    }
    var r; try { r = LS.lapLaSo(p); } catch (e) { b.appendChild(el('p', 'card', e.message)); return; }
    var hs = r.hoSo, grid = el('div', 'laso'); grid.setAttribute('role', 'grid'); grid.setAttribute('aria-label', 'Lá số 12 cung');
    r.cung.forEach(function (c) {
      var pos = GRID[c.chi], cell = el('div', 'cung' + (c.ten === 'Mệnh' ? ' menh' : '') + (c.tieuHan ? ' th' : ''));
      cell.style.gridRow = pos[0]; cell.style.gridColumn = pos[1]; cell.setAttribute('role', 'gridcell');
      var hd = el('div', 'c-hd'); hd.appendChild(el('b', null, c.ten + (c.laThan ? ' · Thân' : ''))); hd.appendChild(el('span', null, c.can + ' ' + c.chiTen)); cell.appendChild(hd);
      var ul = el('ul'); c.sao.forEach(function (s) { var li = el('li', s.loai, s.ten + (s.hoa ? ' (' + s.hoa.replace('Hóa ', '') + ')' : '')); ul.appendChild(li); }); cell.appendChild(ul);
      cell.appendChild(el('div', 'c-ft', c.daiVan[0] + '-' + c.daiVan[1] + (c.tieuHan ? ' · TH' : ''))); grid.appendChild(cell);
    });
    var mid = el('div', 'cung center'); mid.style.gridRow = '2 / span 2'; mid.style.gridColumn = '2 / span 2';
    [hs.ten, 'Âm lịch ' + hs.amLich.d + '/' + hs.amLich.m + (hs.amLich.leap ? ' nhuận' : '') + ' ' + hs.tuoi, 'Giờ ' + LC.CHI[hs.gio] + ' · ' + r.amDuong, 'Mệnh ' + hs.napAm.ten, r.cuc].forEach(function (t, i) { mid.appendChild(el(i ? 'p' : 'b', null, t)); });
    grid.appendChild(mid);
    var card = el('section', 'card'); card.appendChild(el('h3', null, 'Lá số ' + hs.ten)); card.appendChild(grid);
    card.appendChild(el('p', 'muted small', 'Số dưới mỗi cung là đại vận (tuổi). TH = tiểu hạn năm ' + r.namXem + '. Viền vàng là cung Mệnh.')); b.appendChild(card);

    var tom = el('section', 'card'); tom.appendChild(el('h3', null, 'Tóm tắt'));
    var kv = el('dl', 'kv');
    function k(a, v) { var d = el('div'); d.appendChild(el('dt', null, a)); d.appendChild(el('dd', null, v)); kv.appendChild(d); }
    k('Mệnh', 'cung ' + r.menh.ten); k('Thân', 'cung ' + r.than.ten + ' (cư ' + r.than.cung + ')'); k('Cục', r.cuc);
    k('Đại vận hiện tại', r.daiVanHienTai ? r.daiVanHienTai.cung + ' (' + r.daiVanHienTai.tu + '-' + r.daiVanHienTai.den + ' tuổi)' : '-');
    k('Tiểu hạn ' + r.namXem, 'cung ' + r.tieuHan.cung + ' (' + r.tieuHan.chi + ')'); k('Tứ hóa', r.tuHoa.join('; '));
    tom.appendChild(kv); r.nhanXet.forEach(function (t) { tom.appendChild(el('p', 'note', t)); }); b.appendChild(tom);

    var ds = el('details', 'card'); ds.appendChild(el('summary', null, 'Danh sách 12 cung'));
    var ul2 = el('ul', 'list'); r.cung.forEach(function (c) { var li = el('li'); li.appendChild(el('b', null, c.ten + ' (' + c.can + ' ' + c.chiTen + ')' + (c.laThan ? ' · Thân' : ''))); li.appendChild(el('span', 'muted', c.sao.map(function (s) { return s.ten + (s.hoa ? ' ' + s.hoa : ''); }).join(', ') || 'Không có sao chính')); ul2.appendChild(li); });
    ds.appendChild(ul2); b.appendChild(ds);
    b.appendChild(el('p', 'foot muted', 'Lá số cơ bản: 14 chính tinh, phụ tinh chính, tứ hóa, đại vận, tiểu hạn. Chưa xét miếu vượng hãm và các sao nhỏ; luận giải chi tiết nên tham khảo thêm sách hoặc người có chuyên môn.'));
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
  var editP = null;
  function setErr(input, id, msg) { $(id).textContent = msg || ''; var f = input.closest('.field'); if (f) f.classList.toggle('invalid', !!msg); input.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
  function buildGio() { var s = $('pGio'); clear(s); var o0 = el('option', null, 'Không rõ'); o0.value = '-1'; s.appendChild(o0); for (var i = 0; i < 12; i++) { var o = el('option', null, 'Giờ ' + LC.CHI[i] + ' (' + LC.GIO_RANGE[i].replace('-', ' đến ') + ')'); o.value = String(i); s.appendChild(o); } }
  function chkPTen() { var v = $('pTen').value.trim(), m = !v ? 'Hãy nhập tên gọi.' : v.length > 40 ? 'Tối đa 40 ký tự.' : data.profiles.some(function (p) { return p.ten.toLowerCase() === v.toLowerCase() && (!editP || p.id !== editP.id); }) ? 'Tên này đã có, hãy đặt tên khác.' : ''; setErr($('pTen'), 'ePTen', m); return m ? null : v; }
  function chkPGt() { var r = document.querySelector('input[name="pGt"]:checked'); $('ePGt').textContent = r ? '' : 'Hãy chọn giới tính.'; return r ? r.value : null; }
  function chkPBirth() {
    var f = $('pBirth'), d = parseISO(f.value), t = today(), m = !f.value ? 'Hãy chọn ngày sinh.' : !d ? 'Ngày sinh không hợp lệ.' : d.y < 1900 ? 'Năm sinh phải từ 1900 trở đi.' : jdOf(d) > jdOf(t) ? 'Ngày sinh không được ở tương lai.' : '';
    setErr(f, 'ePBirth', m);
    if (!m) { var a = LC.solarToLunar(d.d, d.m, d.y), yc = LC.yearCanChi(a.y); $('pBirthAm').textContent = 'Âm lịch: ' + a.d + '/' + a.m + (a.leap ? ' nhuận' : '') + '/' + a.y + ' (' + LC.CAN[yc.can] + ' ' + LC.CHI[yc.chi] + ')'; } else $('pBirthAm').textContent = '';
    return m ? null : d;
  }
  function chkPGio() { var v = parseInt($('pGio').value, 10), ok = Number.isInteger(v) && v >= -1 && v <= 11; setErr($('pGio'), 'ePGio', ok ? '' : 'Giờ sinh không hợp lệ.'); return ok ? v : null; }
  function openP(p) {
    editP = p || null; var t = today(); $('pBirth').max = iso(t);
    $('dlgPTitle').textContent = p ? 'Sửa thông tin' : 'Thêm người';
    $('pTen').value = p ? p.ten : (data.profiles.length ? '' : 'Tôi');
    document.querySelectorAll('input[name="pGt"]').forEach(function (r) { r.checked = !!p && r.value === p.gioiTinh; });
    $('pBirth').value = p ? iso(p) : ''; $('pGio').value = p ? String(p.gio) : '-1'; $('pBirthAm').textContent = '';
    ['ePTen', 'ePGt', 'ePBirth', 'ePGio'].forEach(function (id) { $(id).textContent = ''; }); document.querySelectorAll('#frmP .field').forEach(function (f) { f.classList.remove('invalid'); });
    if (p) chkPBirth();
    $('btnDelP').hidden = !p; openDlg('dlgP'); $('pTen').focus();
  }
  function saveP(ev) {
    ev.preventDefault(); var ten = chkPTen(), gt = chkPGt(), d = chkPBirth(), g = chkPGio();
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
    $('btnDelE').hidden = !e; openDlg('dlgE'); $('eTen').focus();
  }
  function saveE(ev) {
    ev.preventDefault(); var ten = chkETen(), th = chkEThang(), ng = chkENgay(), nh = chkENhac();
    if (ten === null) return $('eTen').focus(); if (ng === null) return $('eNgay').focus(); if (th === null) return $('eThang').focus(); if (nh === null) return $('eNhac').focus();
    var e = { id: editE ? editE.id : uid(), ten: ten, loai: loaiE(), d: ng, m: th, nhacTruoc: nh };
    if (editE) data.events = data.events.map(function (x) { return x.id === e.id ? e : x; }); else data.events.push(e);
    save(); closeDlg('dlgE'); renderSuKien();
  }
  function delE() { if (!editE || !confirmDel('Xóa sự kiện "' + editE.ten + '"?')) return; data.events = data.events.filter(function (x) { return x.id !== editE.id; }); save(); closeDlg('dlgE'); renderSuKien(); }

  // ================= dialog, sao lưu =================
  function openDlg(id) { var d = $(id); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  function closeDlg(id) { var d = $(id); if (d.close) d.close(); else d.removeAttribute('open'); }
  function confirmDel(msg) { return window.confirm(msg); }
  function exportData() {
    var blob = new Blob([JSON.stringify({ app: 'TuViHangNgay', v: 2, profiles: data.profiles, events: data.events, activeId: data.activeId }, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tuvi-saoluu-' + iso(today()) + '.json'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); $('ioMsg').textContent = 'Đã xuất file sao lưu.';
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
  function init() {
    load(); buildGio();
    $('btnPrev').addEventListener('click', function () { sel = LC.addDays(sel.y, sel.m, sel.d, -1); renderNgay(); });
    $('btnNext').addEventListener('click', function () { sel = LC.addDays(sel.y, sel.m, sel.d, 1); renderNgay(); });
    $('btnToday').addEventListener('click', function () { sel = today(); renderNgay(); });
    $('datePick').addEventListener('change', function () { var d = parseISO(this.value); if (d && d.y >= 1900 && d.y <= 2100) { sel = d; renderNgay(); } else this.value = iso(sel); });
    $('btnWho').addEventListener('click', function () { go('hoso'); });
    document.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-go')); }); });
    document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { closeDlg(b.closest('dialog').id); }); });
    $('frmChon').addEventListener('submit', doChon); $('cViec').addEventListener('change', chkChon); $('cTu').addEventListener('change', chkChon);
    $('btnAddP').addEventListener('click', function () { openP(null); }); $('frmP').addEventListener('submit', saveP); $('btnDelP').addEventListener('click', delP);
    $('pTen').addEventListener('input', chkPTen); $('pBirth').addEventListener('input', chkPBirth); $('pBirth').addEventListener('change', chkPBirth); $('pGio').addEventListener('change', chkPGio);
    document.querySelectorAll('input[name="pGt"]').forEach(function (r) { r.addEventListener('change', chkPGt); });
    $('btnAddEv').addEventListener('click', function () { openE(null); }); $('frmE').addEventListener('submit', saveE); $('btnDelE').addEventListener('click', delE);
    ['eNgay', 'eThang', 'eNhac'].forEach(function (id) { $(id).addEventListener('input', digitsOnly); });
    $('eTen').addEventListener('input', chkETen); $('eNgay').addEventListener('input', chkENgay); $('eThang').addEventListener('input', function () { chkEThang(); if ($('eNgay').value) chkENgay(); }); $('eNhac').addEventListener('input', chkENhac);
    document.querySelectorAll('input[name="eLoai"]').forEach(function (r) { r.addEventListener('change', function () { if ($('eNgay').value) chkENgay(); }); });
    $('btnExport').addEventListener('click', exportData); $('fileImport').addEventListener('change', importData);
    window.addEventListener('hashchange', applyRoute);
    applyRoute();
    setInterval(function () { if (route === 'ngay' && iso(today()) === iso(sel)) renderNgay(); }, 5 * 60 * 1000);
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () { });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
