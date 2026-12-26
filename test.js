// Kiểm thử lõi lịch: đối chiếu với lịch vạn niên đã công bố. Chạy: node test.js
const L = require('./lich-core.js');
let fail = 0, n = 0;
function eq(name, got, exp) { n++; const ok = JSON.stringify(got) === JSON.stringify(exp); if (!ok) fail++; console.log((ok ? 'OK  ' : 'FAIL') + ' ' + name + ' => ' + JSON.stringify(got) + (ok ? '' : ' (mong đợi ' + JSON.stringify(exp) + ')')); }
function has(name, list, item, want = true) { n++; const ok = list.includes(item) === want; if (!ok) fail++; console.log((ok ? 'OK  ' : 'FAIL') + ' ' + name + (want ? ' có ' : ' không có ') + item + (ok ? '' : ' => ' + JSON.stringify(list))); }
const sao = x => x.saoTot.concat(x.saoXau, x.ngayKy).map(s => s.ten);

// --- Âm lịch, can chi, trực, sao, giờ ---
let a = L.dayInfo(2026, 11, 29);
eq('29/11/2026 âm', [a.am.d, a.am.m, a.am.namCanChi], [21, 10, 'Bính Ngọ']);
eq('29/11/2026 can chi', [a.canChi.ngay, a.canChi.thang], ['Đinh Mùi', 'Kỷ Hợi']);
eq('29/11/2026 trực/sao/thần/tiết', [a.truc, a.tu, a.than, a.tiet], ['Thành', 'Mão', 'Minh Đường', 'Tiểu tuyết']);
eq('29/11/2026 giờ HĐ', a.gio.filter(g => g.tot).map(g => g.chi), ['Dần', 'Mão', 'Tỵ', 'Thân', 'Tuất', 'Hợi']);
eq('29/11/2026 nạp âm', a.napAmNgay.ten, 'Thiên Hà Thủy');
eq('29/11/2026 Hỷ thần', a.huong.hyThan, 'Chính Nam');
has('29/11/2026 sao', sao(a), 'Thiên Hỷ'); has('29/11/2026 sao', sao(a), 'Vãng Vong');
a = L.dayInfo(2029, 12, 26);
eq('26/12/2029', [a.am.d, a.am.m, a.am.namCanChi, a.canChi.ngay, a.truc, a.tu], [22, 11, 'Kỷ Dậu', 'Canh Dần', 'Mãn', 'Sâm']);
a = L.dayInfo(2027, 12, 26);
eq('26/12/2027', [a.canChi.ngay, a.truc], ['Kỷ Mão', 'Bình']);
eq('26/12/2027 giờ HĐ', a.gio.filter(g => g.tot).map(g => g.chi), ['Tý', 'Dần', 'Mão', 'Ngọ', 'Mùi', 'Dậu']);
eq('29/12/2026 sao', L.dayInfo(2026, 12, 29).tu, 'Chủy');
eq('29/11/2708 sao', L.dayInfo(2708, 11, 29).tu, 'Tinh');
eq('Tết 2025', L.solarToLunar(29, 1, 2025), { d: 1, m: 1, y: 2025, leap: false });
eq('Tết 2026', L.solarToLunar(17, 2, 2026), { d: 1, m: 1, y: 2026, leap: false });
eq('Tết 2027', L.solarToLunar(6, 2, 2027), { d: 1, m: 1, y: 2027, leap: false });
eq('1/1/2000', L.solarToLunar(1, 1, 2000), { d: 25, m: 11, y: 1999, leap: false });
eq('Tháng nhuận 6/2025', L.solarToLunar(25, 7, 2025), { d: 1, m: 6, y: 2025, leap: true });

// --- Đối chiếu sao ngày, tuổi xung, hướng (quantrimang.com lịch âm) ---
a = L.dayInfo(3310, 8, 22); // Kỷ Mão, trực Nguy, sao Cang, Hoang vu, tuổi xung Tân Dậu, Ất Dậu, Hỷ Đông Bắc, Tài Nam
eq('22/8/3310', [a.canChi.ngay, a.truc, a.tu, a.huong.hyThan, a.huong.taiThan], ['Kỷ Mão', 'Nguy', 'Cang', 'Đông Bắc', 'Chính Nam']);
eq('22/8/3310 tuổi xung', a.tuoiXung.sort(), ['Tân Dậu', 'Ất Dậu'].sort()); has('22/8/3310', sao(a), 'Hoang Vu');
a = L.dayInfo(3310, 10, 6); has('6/10/3310 Giáp Tý', sao(a), 'Hà Khôi'); has('6/10/3310', sao(a), 'Vãng Vong'); eq('6/10/3310 sao', a.tu, 'Tất');
a = L.dayInfo(2346, 10, 21); eq('21/10/2346', a.canChi.ngay, 'Ất Sửu'); has('21/10/2346', sao(a), 'Thiên Cương'); has('21/10/2346', sao(a), 'Thiên Ân'); has('21/10/2346', sao(a), 'Nguyệt Sát');
a = L.dayInfo(2359, 10, 6); eq('6/10/2359', a.canChi.ngay, 'Mậu Ngọ'); has('6/10/2359', sao(a), 'Thiên Cương');
a = L.dayInfo(4606, 8, 14); eq('14/8/4606', a.canChi.ngay, 'Ất Dậu'); has('14/8/4606', sao(a), 'Vãng Vong');
a = L.dayInfo(4606, 9, 13); eq('13/9/4606', a.canChi.ngay, 'Ất Mão'); has('13/9/4606', sao(a), 'Nguyệt Đức hợp'); eq('13/9/4606 Tài', a.huong.taiThan, 'Đông Nam');
a = L.dayInfo(3911, 1, 6); eq('6/1/3911', a.canChi.ngay, 'Tân Dậu'); has('6/1/3911', sao(a), 'Mẫu Thương'); eq('6/1/3911 Tài', a.huong.taiThan, 'Tây Nam');
eq('6/1/3911 tuổi xung (một phần)', ['Quý Mão', 'Kỷ Mão'].every(t => a.tuoiXung.includes(t)), true);
a = L.dayInfo(2316, 12, 6); eq('6/12/2316', [a.canChi.ngay, a.truc, a.tu], ['Giáp Tuất', 'Bế', 'Sâm']);
eq('6/12/2316 tuổi xung (một phần)', ['Nhâm Thìn', 'Canh Thìn'].every(t => a.tuoiXung.includes(t)), true);
// Sát Chủ theo Ngọc Hạp Chính Tông (xemlicham.com): gần nhất sau 9/11/2026 là 19/11/2026 (11/10 âm)
has('19/11/2026', sao(L.dayInfo(2026, 11, 19)), 'Sát Chủ');
for (let d = 10; d <= 18; d++) has(d + '/11/2026', sao(L.dayInfo(2026, 11, d)), 'Sát Chủ', false);

// --- Hồ sơ, vận năm (đối chiếu các trang tử vi cho nam/nữ Canh Ngọ 1990) ---
const p = { ten: 'Lê', gioiTinh: 'nam', d: 5, m: 5, y: 1990, gio: 2 };
const hs = L.hoSo(p);
eq('hồ sơ', [hs.tuoi, hs.napAm.ten, hs.amLich.d + '/' + hs.amLich.m, hs.cung.ten], ['Canh Ngọ', 'Lộ Bàng Thổ', '11/4', 'Khảm']);
eq('nữ 1990 cung', L.cungMenh(1990, 'nu').ten, 'Cấn'); eq('nam 2000 cung', L.cungMenh(2000, 'nam').ten, 'Ly'); eq('nữ 2000 cung', L.cungMenh(2000, 'nu').ten, 'Càn'); eq('nam 1985 cung', L.cungMenh(1985, 'nam').ten, 'Càn');
let v = L.vanNam(hs, 2026); eq('2026 nam Canh Ngọ', [v.tuoiMu, v.saoChieuMenh, v.kimLau, v.tamTai], [37, 'La Hầu', 'Kim Lâu Thân (hại bản thân)', false]);
eq('2027 sao', L.vanNam(hs, 2027).saoChieuMenh, 'Thổ Tú'); eq('2028 sao', L.vanNam(hs, 2028).saoChieuMenh, 'Thủy Diệu');
eq('nữ 1990 năm 2026 sao', L.vanNam(L.hoSo({ ...p, gioiTinh: 'nu' }), 2026).saoChieuMenh, 'Kế Đô');
eq('nam 1930 năm 2026 sao', L.vanNam(L.hoSo({ gioiTinh: 'nam', d: 1, m: 6, y: 1930, gio: -1 }), 2026).saoChieuMenh, 'Kế Đô');
const namDep = []; for (let y = 2026; y <= 2033; y++) if (L.vanNam(hs, y).lamNhaTot) namDep.push(y);
eq('năm làm nhà đẹp 2026-2033', namDep, [2032]);

// --- Sự kiện riêng ---
const ev = [{ ten: 'Giỗ ông', loai: 'am', d: 30, m: 10, nhacTruoc: 3 }, { ten: 'Kỷ niệm', loai: 'duong', d: 29, m: 2, nhacTruoc: 0 }];
const am3010 = L.suKienSapToi(ev, 2026, 11, 29, 40).map(x => x.ngay.d + '/' + x.ngay.m);
console.log('    giỗ 30/10 âm (tháng thiếu rơi vào ngày cuối tháng):', am3010);
eq('29/2 năm thường', L.suKienTrongNgay(ev, 2027, 3, 1).map(e => e.ten), ['Kỷ niệm']);

// --- Phân bố điểm, chọn ngày ---
const cnt = {}; let sum = 0; for (let i = 0; i < 365; i++) { const t = L.addDays(2026, 1, 1, i), x = L.dayInfo(t.y, t.m, t.d, p); cnt[x.xepLoai] = (cnt[x.xepLoai] || 0) + 1; sum += x.diem; }
console.log('    phân bố 2026 (theo tuổi):', JSON.stringify(cnt), 'TB', (sum / 365).toFixed(1));
const c = L.chonNgay('cuoi', 2026, 12, 1, 60, p, 5); console.log('    chọn ngày cưới 60 ngày từ 1/12/2026:', c.map(x => x.ngay.d + '/' + x.ngay.m + ' ' + x.diemViec));
eq('chọn ngày không có ngày kỵ cưới', c.every(x => !x.info.kyKeys.includes('cuoi')), true);
// --- Lời khuyên phải khớp xếp loại; file cần lưu để chạy khi mất mạng phải có đủ ---
const khuyen = {}; for (let i = 0; i < 400; i++) { const t = L.addDays(2026, 1, 1, i), x = L.dayInfo(t.y, t.m, t.d, p); (khuyen[x.xepLoai] = khuyen[x.xepLoai] || new Set()).add(x.khuyen.split(':')[0]); }
eq('khuyên ngày Tốt', [...khuyen['Tốt']], ['Ngày tốt']); eq('khuyên ngày Bình thường', [...khuyen['Bình thường']], ['Ngày bình thường']); eq('khuyên ngày Rất tốt', [...khuyen['Rất tốt']], ['Ngày thuận lợi']);
const fs = require('fs'), path = require('path'), f = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
const shell = f('sw.js').match(/SHELL = \[([^\]]+)\]/)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1)).filter(s => s !== './');
eq('SHELL đủ file', shell.filter(s => !fs.existsSync(path.join(__dirname, s))), []);
eq('SHELL có mọi script và css của trang', [...f('index.html').matchAll(/(?:<script src|<link rel="stylesheet" href)="([^"]+)"/g)].map(m => m[1]).filter(s => !shell.includes(s)), []);

console.log('\nTổng ' + n + ' phép thử, fail=' + fail);
process.exitCode = fail ? 1 : 0;
