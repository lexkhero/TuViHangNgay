#!/usr/bin/env node
/* Gửi bản tin tử vi hằng ngày qua bot Telegram. Node 18+ (fetch có sẵn), không cần cài gói.
 *
 *   node guiTelegram.js                    gửi bản tin hôm nay (mỗi ngày chỉ gửi 1 lần)
 *   node guiTelegram.js --force            gửi lại dù hôm nay đã gửi
 *   node guiTelegram.js --dry [--date YYYY-MM-DD]   chỉ in nội dung, không gửi
 *   node guiTelegram.js --test             gửi tin "kết nối thành công" để kiểm tra bot
 *   node guiTelegram.js --chatid           in chat ID của những ai vừa nhắn cho bot
 *
 * Cấu hình: config.local.json (nằm trong .gitignore). Xem config.example.json.
 * Biến môi trường (dùng cho GitHub Actions): TELEGRAM_TOKEN, TELEGRAM_CHAT_ID, BIRTH ("1990-05-05,2,nam"), PAGE_URL.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const LC = require('./lich-core.js');
const LS = require('./laso.js');

const args = process.argv.slice(2);
const flag = f => args.includes(f);
function argVal(name) { const i = args.indexOf(name); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : null; }
const STATE = path.join(__dirname, '.tele-state.json');
const p2 = LC.pad;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- cấu hình ----------
function loadConfig() {
  let c = {};
  const f = path.join(__dirname, 'config.local.json');
  if (fs.existsSync(f)) {
    try { c = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }
    catch (e) { throw new Error('config.local.json sai cú pháp JSON: ' + e.message); }
  }
  const env = process.env;
  if (env.TELEGRAM_TOKEN) c.botToken = env.TELEGRAM_TOKEN;
  if (env.TELEGRAM_CHAT_ID) c.chatId = env.TELEGRAM_CHAT_ID;
  if (env.PAGE_URL) c.pageUrl = env.PAGE_URL;
  if (env.BIRTH) { const [n, g, gt] = env.BIRTH.split(',').map(s => s.trim()); c.profile = { ngaySinh: n, gio: g === undefined ? -1 : +g, gioiTinh: gt || '' }; }
  return c;
}
function parseYMD(s, label) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m || !LC.validDate(+m[1], +m[2], +m[3])) throw new Error(label + ' phải là ngày hợp lệ dạng YYYY-MM-DD');
  return { y: +m[1], m: +m[2], d: +m[3] };
}
function parseProfile(p) {
  if (!p || !p.ngaySinh) return null;
  const d = parseYMD(p.ngaySinh, 'profile.ngaySinh');
  const gio = p.gio === undefined || p.gio === null ? -1 : Number(p.gio);
  if (!(Number.isInteger(gio) && gio >= -1 && gio <= 11)) throw new Error('profile.gio phải là số nguyên từ 0 đến 11, hoặc -1 nếu không rõ');
  const gt = p.gioiTinh || '';
  if (gt && gt !== 'nam' && gt !== 'nu') throw new Error('profile.gioiTinh phải là "nam" hoặc "nu"');
  return { ten: String(p.ten || '').slice(0, 40), gioiTinh: gt, d: d.d, m: d.m, y: d.y, gio: gio };
}
function parseEvents(list) {
  if (!list) return [];
  if (!Array.isArray(list)) throw new Error('suKien phải là mảng');
  return list.map((e, i) => {
    const where = 'suKien[' + i + ']';
    const ten = String(e.ten || '').trim(); if (!ten || ten.length > 60) throw new Error(where + '.ten bắt buộc, tối đa 60 ký tự');
    if (e.loai !== 'am' && e.loai !== 'duong') throw new Error(where + '.loai phải là "am" hoặc "duong"');
    const m = /^(\d{1,2})\/(\d{1,2})$/.exec(String(e.ngay || '')); if (!m) throw new Error(where + '.ngay phải dạng dd/mm, ví dụ 30/10');
    const d = +m[1], mo = +m[2];
    if (mo < 1 || mo > 12) throw new Error(where + ': tháng phải từ 1 đến 12');
    if (e.loai === 'am' && (d < 1 || d > 30)) throw new Error(where + ': ngày âm phải từ 1 đến 30');
    if (e.loai === 'duong' && !LC.validDate(2024, mo, d)) throw new Error(where + ': ngày dương không tồn tại');
    const nt = e.nhacTruoc === undefined ? 1 : Number(e.nhacTruoc);
    if (!(Number.isInteger(nt) && nt >= 0 && nt <= 30)) throw new Error(where + '.nhacTruoc phải là số nguyên 0..30');
    return { ten, loai: e.loai, d, m: mo, nhacTruoc: nt };
  });
}

// ---------- soạn tin ----------
const gioNgan = g => (+g.range.slice(0, 2)) + '-' + (+g.range.slice(6, 8) + 1) + 'h';
function bar(d) { const k = Math.round(d / 10); return '█'.repeat(k) + '░'.repeat(10 - k); }

function buildMessage(day, profile, events, pageUrl) {
  const info = LC.dayInfo(day.y, day.m, day.d, profile), L = [], dIso = `${day.y}-${p2(day.m)}-${p2(day.d)}`;
  L.push(`<b>${esc(info.thu)}, ${p2(day.d)}/${p2(day.m)}/${day.y}</b>`);
  L.push(`Âm lịch <b>${info.am.d}/${info.am.m}${info.am.leap ? ' (nhuận)' : ''}</b> năm ${esc(info.am.namCanChi)}`);
  L.push(`Ngày ${esc(info.canChi.ngay)} · tháng ${esc(info.canChi.thang)} · tiết ${esc(info.tiet)}`);
  L.push('');
  L.push(`<b>${esc(info.xepLoai)}</b> ${info.diem}/100 ${bar(info.diem)}` + (info.tuoi ? `  (chung ${info.diemChung})` : ''));
  L.push(`${info.hoangDao ? 'Hoàng đạo' : 'Hắc đạo'} (${esc(info.than)}) · Trực ${esc(info.truc)} · Sao ${esc(info.tu)}${info.tuTot ? '' : ' (xấu)'}`);
  if (info.ngayKy.length) L.push('Ngày kỵ: ' + esc(info.ngayKy.map(x => x.ten).join(', ')));

  // đặc biệt hôm nay
  const ev = [];
  info.suKien.forEach(s => {
    if (s.loai === 'dauThang') ev.push(`Mùng 1 tháng ${info.am.m} âm: thắp hương, lên kế hoạch cho cả tháng.`);
    else if (s.loai === 'ram') ev.push(`Rằm tháng ${info.am.m}: cúng lễ, giữ tâm thanh tịnh.`);
    else ev.push(s.ten);
  });
  if (info.tietMoi) { const tk = LC.tietKhi(day.y, day.m, day.d).tu; ev.push(`Hôm nay vào tiết ${info.tietMoi} lúc ${p2(tk.h)}:${p2(tk.ph)}`); }
  (info.sinhNhat || []).forEach(s => ev.push(s + ' 🎂'));
  LC.suKienTrongNgay(events, day.y, day.m, day.d).forEach(e => ev.push('Hôm nay: ' + e.ten));
  if (ev.length) { L.push(''); L.push('<b>Hôm nay</b>'); ev.forEach(e => L.push('• ' + esc(e))); }

  // nhắc trước
  const nhac = [];
  const mai = LC.addDays(day.y, day.m, day.d, 1), aMai = LC.solarToLunar(mai.d, mai.m, mai.y);
  if (aMai.d === 1) nhac.push(`Mai là mùng 1 tháng ${aMai.m}${aMai.leap ? ' nhuận' : ''} âm lịch: chuẩn bị hương hoa.`);
  if (aMai.d === 15) nhac.push(`Mai là rằm tháng ${aMai.m} âm lịch.`);
  LC.suKienSapToi(events, day.y, day.m, day.d, 31).forEach(x => {
    if (x.conLai > 0 && x.conLai <= x.ev.nhacTruoc) nhac.push(`${x.ev.ten}: còn ${x.conLai} ngày (${p2(x.ngay.d)}/${p2(x.ngay.m)}${x.ev.loai === 'am' ? ', ' + x.ev.d + '/' + x.ev.m + ' âm' : ''})`);
  });
  if (nhac.length) { L.push(''); L.push('<b>Nhắc trước</b>'); nhac.forEach(e => L.push('• ' + esc(e))); }

  L.push('');
  L.push('<b>Nên:</b> ' + esc(info.nen.join(', ') || 'việc thường ngày'));
  L.push('<b>Tránh:</b> ' + esc(info.ky.join(', ') || 'không có'));
  const hop = info.gio.filter(g => g.tot && !g.xungTuoi), xa = hop.filter(g => g.ltp.tot > 0);
  L.push('<b>Giờ nên chọn:</b> ' + esc(hop.map(g => g.chi + ' ' + gioNgan(g)).join(', ')) + (xa.length ? '. Cần đi xa thì hợp nhất: ' + xa.map(gioNgan).join(', ') : ''));
  L.push(`<b>Hướng:</b> nên đi ${esc(info.huong.nen)}` + (info.huong.hacThan ? `; tránh ${esc(info.huong.tranh)}` : ''));
  if (info.saoTot.length) L.push('<b>Sao tốt:</b> ' + esc(info.saoTot.map(s => s.ten).join(', ')));
  if (info.saoXau.length) L.push('<b>Sao xấu:</b> ' + esc(info.saoXau.map(s => s.ten).join(', ')));
  L.push('<b>Tuổi xung ngày:</b> ' + esc(info.tuoiXung.join(', ')));

  if (info.tuoi) {
    L.push('');
    L.push(`<b>Tuổi ${esc(info.hoSo.tuoi)}</b> (mệnh ${esc(info.hoSo.menh)}): ${esc(info.tuoi.chi.ten)} · ${esc(info.tuoi.can.ten)} · ${esc(info.tuoi.hanh.ten)}`);
    L.push(esc(info.tuoi.loiKhuyen));
  }

  // 6 mặt cuộc sống hôm nay
  if (profile) {
    const ICON = ['⚠️', '▫️', '✅', '🌟'];
    L.push('');
    L.push('<b>Các mặt hôm nay</b>');
    LS.cacMat(profile, day.y, day.m, day.d, 'ngay').forEach(x => {
      let t = `${ICON[x.muc]} <b>${esc(x.ten)}</b> (${esc(x.nhan.toLowerCase())}): ${esc(x.loi)}`;
      if (x.muc >= 2 && x.nen.length) t += '. Nên: ' + esc(x.nen.join('; '));
      if (x.muc === 0 && x.tranh.length) t += '. Tránh: ' + esc(x.tranh.join('; '));
      L.push(t + (x.trongTam ? ' (trọng tâm hôm nay)' : ''));
    });
  }

  // đầu tháng: vận tháng chi tiết
  if (info.am.d === 1 && profile) {
    const vt = LS.vanThang(profile, day.y, day.m, day.d, events);
    L.push('');
    L.push(`<b>Vận tháng ${vt.thangAm}${vt.leap ? ' nhuận' : ''} âm (${esc(vt.canChi)})</b>: ${vt.soTot} ngày tốt, ${vt.soXau} ngày xấu`);
    vt.loi.forEach(t => L.push('• ' + esc(t)));
    if (vt.xung.length) L.push('• Ngày xung tuổi: ' + esc(vt.xung.map(o => `${p2(o.d.d)}/${p2(o.d.m)}`).join(', ')));
    LS.cacMat(profile, day.y, day.m, day.d, 'thang').filter(x => x.muc !== 1).forEach(x => L.push(`• ${esc(x.ten)}: ${esc(x.nhan.toLowerCase())}, ${esc(x.loi)}`));
  }
  // đầu năm: vận năm + lá số
  if (info.laDauNam && info.vanNam) {
    L.push('');
    L.push(`<b>Vận năm ${esc(info.vanNam.nam)}</b> (tuổi mụ ${info.vanNam.tuoiMu})`);
    info.vanNam.muc.forEach(m => L.push(`• ${esc(m.ten)}: ${esc(m.ct)}`));
    L.push('• Hướng tránh động thổ, sửa nhà lớn: ' + esc(info.vanNam.huongKy.map(h => `${h.huong} (${h.ly.join(', ')})`).join('; ')));
    try {
      const v = LS.vanTheoNam(profile, info.am.y);
      L.push(`• Trọng tâm năm: ${esc(v.tieuHan.y)} (${esc(v.tieuHan.dg.nhan.toLowerCase())}): ${esc(v.tieuHan.dg.loi)}`);
      if (v.daiVan) L.push(`• Giai đoạn ${v.daiVan.tu}-${v.daiVan.den} tuổi: ${esc(v.daiVan.y)}`);
      if (v.nen.length) L.push('• Nên: ' + esc(v.nen.join('; ')));
      if (v.tranh.length) L.push('• Tránh: ' + esc(v.tranh.join('; ')));
    } catch (e) { /* thiếu giờ sinh hoặc giới tính: bỏ qua lá số */ }
  }
  L.push('');
  L.push('<i>' + esc(info.khuyen) + '</i>');
  if (pageUrl) L.push(`<a href="${esc(pageUrl)}#/ngay/${dIso}">Xem chi tiết</a>`);
  return L.join('\n');
}

// ---------- Telegram ----------
async function tg(token, method, body) {
  let last;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.ok) return j.result;
      last = new Error('Telegram trả lỗi ' + res.status + ': ' + (j.description || 'không rõ'));
      if (res.status >= 400 && res.status < 500 && res.status !== 429) throw last; // sai token/chat: không thử lại
    } catch (e) { last = e; if (/Telegram trả lỗi 4(0[0-9]|1[0-9])/.test(e.message)) throw e; }
    await new Promise(r => setTimeout(r, 3000 * (i + 1)));
  }
  throw last;
}
function chunks(text, max = 3900) { // Telegram giới hạn 4096 ký tự
  const out = []; let cur = '';
  text.split('\n').forEach(line => { if ((cur + '\n' + line).length > max) { out.push(cur); cur = line; } else cur = cur ? cur + '\n' + line : line; });
  if (cur) out.push(cur); return out;
}
async function sendText(cfg, text) { for (const part of chunks(text)) await tg(cfg.botToken, 'sendMessage', { chat_id: cfg.chatId, text: part, parse_mode: 'HTML', disable_web_page_preview: true }); }
function needBot(cfg) { if (!cfg.botToken || !/^\d+:[\w-]{30,}$/.test(cfg.botToken)) throw new Error('botToken trống hoặc sai dạng (dạng đúng: 123456789:ABC...)'); }

(async () => {
  const cfg = loadConfig();
  if (flag('--chatid')) {
    needBot(cfg);
    const ups = await tg(cfg.botToken, 'getUpdates', {});
    const seen = {}; ups.forEach(u => { const c = (u.message || u.channel_post || {}).chat; if (c) seen[c.id] = (c.title || [c.first_name, c.last_name].filter(Boolean).join(' ') || c.username || '') + ' (' + c.type + ')'; });
    const ids = Object.keys(seen);
    if (!ids.length) console.log('Chưa thấy tin nhắn nào. Hãy mở Telegram, nhắn "hi" cho bot rồi chạy lại lệnh này.');
    else ids.forEach(id => console.log('chatId: ' + id + '  <- ' + seen[id]));
    return;
  }
  const profile = parseProfile(cfg.profile), events = parseEvents(cfg.suKien);
  const t = LC.todayVN(); let day = { y: t.y, m: t.m, d: t.d };
  if (argVal('--date')) day = parseYMD(argVal('--date'), '--date');
  if (flag('--test')) { needBot(cfg); if (!cfg.chatId) throw new Error('Thiếu chatId'); await sendText(cfg, '✅ Bot Tử vi hằng ngày đã kết nối thành công.'); console.log('Đã gửi tin thử.'); return; }
  const msg = buildMessage(day, profile, events, cfg.pageUrl);
  if (flag('--dry')) { console.log(msg.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); return; }
  needBot(cfg); if (!cfg.chatId || !/^-?\d+$/.test(String(cfg.chatId))) throw new Error('chatId trống hoặc sai dạng (chỉ gồm số, có thể có dấu - ở đầu)');
  const key = `${day.y}-${p2(day.m)}-${p2(day.d)}`;
  let st = {}; try { st = JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch (e) { }
  if (st.lastSent === key && !flag('--force') && !argVal('--date')) { console.log(new Date().toISOString() + ' Đã gửi ngày ' + key + ' rồi, bỏ qua (dùng --force để gửi lại).'); return; }
  await sendText(cfg, msg);
  if (!argVal('--date')) { try { fs.writeFileSync(STATE, JSON.stringify({ lastSent: key, at: new Date().toISOString() })); } catch (e) { } }
  console.log(new Date().toISOString() + ' Đã gửi bản tin ngày ' + key);
})().catch(e => { console.error(new Date().toISOString() + ' LỖI: ' + e.message); process.exit(1); });

