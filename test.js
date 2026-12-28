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

// --- 31 ngày tháng 12/2026 (thuvienphapluat.vn): can chi, hoàng/hắc đạo, thần, trực ---
const T12 = '01 Kỷ Dậu 0 Chu Tước Khai|02 Canh Tuất 1 Kim Quỹ Bế|03 Tân Hợi 1 Thiên Đức Kiến|04 Nhâm Tý 0 Bạch Hổ Trừ|05 Quý Sửu 1 Ngọc Đường Mãn|06 Giáp Dần 0 Thiên Lao Bình|07 Ất Mão 0 Huyền Vũ Bình|08 Bính Thìn 1 Tư Mệnh Định|09 Đinh Tỵ 0 Huyền Vũ Chấp|10 Mậu Ngọ 1 Tư Mệnh Phá|11 Kỷ Mùi 0 Câu Trần Nguy|12 Canh Thân 1 Thanh Long Thành|13 Tân Dậu 1 Minh Đường Thu|14 Nhâm Tuất 0 Thiên Hình Khai|15 Quý Hợi 0 Chu Tước Bế|16 Giáp Tý 1 Kim Quỹ Kiến|17 Ất Sửu 1 Thiên Đức Trừ|18 Bính Dần 0 Bạch Hổ Mãn|19 Đinh Mão 1 Ngọc Đường Bình|20 Mậu Thìn 0 Thiên Lao Định|21 Kỷ Tỵ 0 Huyền Vũ Chấp|22 Canh Ngọ 1 Tư Mệnh Phá|23 Tân Mùi 0 Câu Trần Nguy|24 Nhâm Thân 1 Thanh Long Thành|25 Quý Dậu 1 Minh Đường Thu|26 Giáp Tuất 0 Thiên Hình Khai|27 Ất Hợi 0 Chu Tước Bế|28 Bính Tý 1 Kim Quỹ Kiến|29 Đinh Sửu 1 Thiên Đức Trừ|30 Mậu Dần 0 Bạch Hổ Mãn|31 Kỷ Mão 1 Ngọc Đường Bình'.split('|');
eq('31 ngày 12/2026 khớp lịch đã công bố', T12.filter(r => { const x = L.dayInfo(2026, 12, +r.slice(0, 2)); return [r.slice(0, 2), x.canChi.ngay, x.hoangDao ? 1 : 0, x.than, x.truc].join(' ') !== r; }), []);
eq('8/12/2026 tháng âm và tháng tiết khí', [L.dayInfo(2026, 12, 8).canChi.thang, L.dayInfo(2026, 12, 8).canChi.thangTiet], ['Kỷ Hợi', 'Canh Tý']);
// Hoàng đạo khi tháng âm khác tháng tiết khí, và sao theo tháng âm (quantrimang.com)
[[3844, 8, 4, true], [2381, 8, 8, true], [6855, 8, 9, false], [3845, 12, 17, true], [2341, 12, 10, true], [2341, 11, 12, false], [3318, 8, 10, false], [1387, 8, 25, true]].forEach(([y, m, d, h]) => eq(`${d}/${m}/${y} hoàng đạo`, L.dayInfo(y, m, d).hoangDao, h));
[[1387, 8, 25, 'Mẫu Thương,Thọ Tử,Sát Chủ'], [3878, 8, 27, 'Thổ Ôn,Quả Tú'], [3349, 8, 12, 'Sinh Khí,Nguyệt Tài,Tai Sát'], [1608, 11, 1, 'Thiên Xá,Sinh Khí'], [4608, 8, 20, 'Giải Thần,Nguyệt Hình'], [3312, 10, 1, 'Nguyệt Đức'], [3845, 7, 2, 'Thiên Cương,Địa Tặc']].forEach(([y, m, d, ds]) => ds.split(',').forEach(t => has(`${d}/${m}/${y}`, sao(L.dayInfo(y, m, d)), t)));
eq('trực 25/8/1387', L.dayInfo(1387, 8, 25).truc, 'Chấp');
eq('Hạc thần', [[1387, 8, 25], [3318, 8, 10], [3312, 10, 1], [2026, 1, 20], [2026, 12, 8]].map(([y, m, d]) => L.dayInfo(y, m, d).huong.hacThan), ['Chính Bắc', 'Đông Bắc', 'Chính Nam', null, 'Chính Đông']);
eq('hướng tốt trùng Hạc thần thì xếp vào tránh (6/2/2027)', [L.dayInfo(2027, 2, 6).huong.nen, L.dayInfo(2027, 2, 6).huong.tranh], ['Tây Nam (Hỷ thần)', 'Chính Đông (Hạc thần, trùng hướng Tài thần)']);
// Tiết khí: giờ phút đã công bố (Đông chí 21/12/2026 20:50 UTC, Hạ chí 21/6/2025 02:42, Xuân phân 20/3/2024 03:06, Đông chí 21/12/2020 10:02)
const tk = (y, m, d) => { const t = L.tietKhi(y, m, d); return [t.ten, t.tu.d + '/' + t.tu.m, t.tu.h + ':' + L.pad(t.tu.ph)]; };
eq('Đông chí 2026', tk(2026, 12, 22), ['Đông chí', '22/12', '3:50']); eq('Hạ chí 2025', tk(2025, 6, 21), ['Hạ chí', '21/6', '9:42']); eq('Xuân phân 2024', tk(2024, 3, 20), ['Xuân phân', '20/3', '10:06']); eq('Đông chí 2020', tk(2020, 12, 21), ['Đông chí', '21/12', '17:02']);
eq('Bạch lộ 2014 rơi 00:01 ngày 8/9', [L.dayInfo(2014, 9, 7).tietMoi, L.dayInfo(2014, 9, 8).tietMoi], [null, 'Bạch lộ']);
// Hạn năm (hoatieu.vn), Thái Tuế, hướng kỵ năm
const tuoiHan = (g, h) => { const r = []; for (let i = 11; i <= 98; i++) if (L.hanNam(i, g) === h) r.push(i); return r; };
eq('nam hạn Huỳnh Tuyền', tuoiHan('nam', 'Huỳnh Tuyền'), [18, 27, 36, 45, 54, 63, 72, 81, 89, 90, 98]); eq('nữ hạn Huỳnh Tuyền', tuoiHan('nu', 'Huỳnh Tuyền'), [14, 23, 32, 41, 49, 50, 58, 67, 76, 85, 94]); eq('nữ hạn Thiên Tinh', tuoiHan('nu', 'Thiên Tinh'), [11, 19, 20, 28, 37, 46, 55, 64, 73, 82, 91]);
eq('nam 1990 năm 2026 hạn', L.vanNam(hs, 2026).han, 'Tam Kheo');
eq('hướng kỵ 2026', L.huongKyNam(2026).map(h => h.huong + ':' + h.ly.join('+')), ['Nam:Thái Tuế+Ngũ Hoàng', 'Bắc:Tuế Phá+Tam Sát']); eq('Ngũ Hoàng 2024, 2025, 2027', [2024, 2025, 2027].map(y => L.huongKyNam(y).find(h => h.ly.includes('Ngũ Hoàng')).huong), ['Tây', 'Đông Bắc', 'Bắc']);
eq('giờ xung tuổi Ngọ', L.dayInfo(2026, 12, 27, p).gio.filter(g => g.xungTuoi).map(g => g.chi), ['Tý']);
eq('ngày lễ 24/11', [L.dayInfo(2025, 11, 24).suKien.length, L.dayInfo(2026, 11, 24).suKien.map(s => s.ten)], [0, ['Ngày Văn hóa Việt Nam (nghỉ lễ)']]);

// --- Lá số: Cục theo bảng chuẩn (hàng: can năm Giáp Kỷ, Ất Canh, Bính Tân, Đinh Nhâm, Mậu Quý; cột: cung Mệnh Tý..Hợi) ---
const S = require('./laso.js'), CUC = ['226633554466', '665544332255', '553322446633', '334466225544', '442255663322'], soCuc = { 'Thủy': 2, 'Mộc': 3, 'Kim': 4, 'Thổ': 5, 'Hỏa': 6 };
let saiCuc = 0, thieuSao = 0; for (let i = 0; i < 2400; i++) { const t = L.addDays(1940, 1, 1, (i * 7919) % 30000), r = S.lapLaSo({ gioiTinh: i % 2 ? 'nam' : 'nu', d: t.d, m: t.m, y: t.y, gio: i % 12 }, 2026); if (soCuc[r.cuc.split(' ')[0]] !== +CUC[r.hoSo.can % 5][r.menh.chi]) saiCuc++; if (new Set(r.cung.flatMap(c => c.sao.map(s => s.ten))).size !== 44 || r.cung.filter(c => c.tuan).length !== 2 || r.cung.filter(c => c.triet).length !== 2) thieuSao++; }
eq('Cục đúng trên 2400 lá số', saiCuc, 0); eq('đủ 44 sao, Tuần và Triệt mỗi loại 2 cung', thieuSao, 0);
const lsLee = S.lapLaSo(p, 2026), oCung = t => lsLee.cung.find(c => c.sao.some(s => s.ten === t)).chiTen;
eq('lá số nam Canh Ngọ 11/4 giờ Dần', [lsLee.menh.ten, lsLee.than.ten, lsLee.cuc, oCung('Tử Vi'), oCung('Thiên Khôi'), oCung('Thiên Việt'), oCung('Lộc Tồn')], ['Mão', 'Mùi', 'Thổ ngũ cục', 'Thân', 'Ngọ', 'Dần', 'Thân']);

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
const lay = (file, re) => { const m = f(file).match(re); return m && m[1].replace(/\s+/g, ' '); };
eq('hồ sơ mặc định ở vong.html khớp app.js', lay('vong.html', /HO_SO = (\{[^}]+\})/), lay('app.js', /DEFAULT_PROFILE = (\{[^}]+\})/));
eq('sự kiện mặc định ở vong.html khớp app.js', lay('vong.html', /SU_KIEN = \[(\{[^}]+\})\]/), lay('app.js', /DEFAULT_EVENT = (\{[^}]+\})/));
eq('SHELL có mọi script và css của trang', [...f('index.html').matchAll(/(?:<script src|<link rel="stylesheet" href)="([^"]+)"/g)].map(m => m[1]).filter(s => !shell.includes(s)), []);

console.log('\nTổng ' + n + ' phép thử, fail=' + fail);
process.exitCode = fail ? 1 : 0;
