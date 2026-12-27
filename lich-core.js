/* lich-core.js v3 - Lõi tính lịch âm, can chi, trực, nhị thập bát tú, sao ngày, giờ hoàng đạo, đối chiếu tuổi,
 * vận năm, sự kiện riêng, chọn ngày tốt. Dùng chung cho trình duyệt (PWA) và Node (Telegram). Không phụ thuộc thư viện ngoài.
 * Âm lịch: thuật toán Hồ Ngọc Đức (múi giờ +7). Tiết khí: hoàng kinh biểu kiến của Mặt Trời (VSOP87 rút gọn), sai số dưới 1 phút.
 * Trực tính theo tháng tiết khí. Can chi tháng, ngày hoàng đạo/hắc đạo và sao Ngọc Hạp tính theo tháng âm lịch, giống lịch in phổ biến ở Việt Nam.
 * Nội dung nên/kỵ theo quan niệm dân gian, chỉ để tham khảo.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LichCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var TZ = 7, PI = Math.PI;

  // ================= Thiên văn / âm lịch =================
  function jdFromDate(dd, mm, yy) {
    var a = Math.floor((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    var jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
    if (jd < 2299161) jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
    return jd;
  }
  function jdToDate(jd) {
    var a, b, c;
    if (jd > 2299160) { a = jd + 32044; b = Math.floor((4 * a + 3) / 146097); c = a - Math.floor(b * 146097 / 4); }
    else { b = 0; c = jd + 32082; }
    var d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return { d: e - Math.floor((153 * m + 2) / 5) + 1, m: m + 3 - 12 * Math.floor(m / 10), y: b * 100 + d - 4800 + Math.floor(m / 10) };
  }
  function newMoon(k) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 -= 0.4068 * Math.sin(Mpr * dr) - 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) - 0.0004 * Math.sin(dr * (2 * F + M));
    C1 -= 0.0004 * Math.sin(dr * (2 * F - M)) + 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 += 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    var dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - dt;
  }
  function sunLongDeg(jd) {
    var T = (jd - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) % 360; if (L < 0) L += 360;
    return L;
  }
  function sunLongAtMidnight(jdn) { return sunLongDeg(jdn - 0.5 - TZ / 24); }
  function sunSector(jdn) { return Math.floor(sunLongAtMidnight(jdn) / 30); }
  // Hoàng kinh biểu kiến của Mặt Trời (độ), jd theo giờ UT. Dùng cho tiết khí, có tính chương động, quang sai và ΔT.
  var KD0 = [[175347046, 0, 0], [3341656, 4.6692568, 6283.07585], [34894, 4.6261, 12566.1517], [3497, 2.7441, 5753.3849], [3418, 2.8289, 3.5231], [3136, 3.6277, 77713.7715], [2676, 4.4181, 7860.4194], [2343, 6.1352, 3930.2097], [1324, 0.7425, 11506.7698],
    [1273, 2.0371, 529.691], [1199, 1.1096, 1577.3435], [990, 5.233, 5884.927], [902, 2.045, 26.298], [857, 3.508, 398.149], [780, 1.179, 5223.694], [753, 2.533, 5507.553], [505, 4.583, 18849.228], [492, 4.205, 775.523],
    [357, 2.92, 0.067], [317, 5.849, 11790.629], [284, 1.899, 796.298], [271, 0.315, 10977.079], [243, 0.345, 5486.778], [206, 4.806, 2544.314], [205, 1.869, 5573.143], [202, 2.458, 6069.777], [156, 0.833, 213.299],
    [132, 3.411, 2942.463], [126, 1.083, 20.775], [115, 0.645, 0.98], [103, 0.636, 4694.003], [102, 0.976, 15720.839], [102, 4.267, 7.114], [99, 6.21, 2146.17], [98, 0.68, 155.42], [86, 5.98, 161000.69],
    [85, 1.3, 6275.96], [85, 3.67, 71430.7], [80, 1.81, 17260.15], [79, 3.04, 12036.46], [75, 1.76, 5088.63], [74, 3.5, 3154.69], [74, 4.68, 801.82], [70, 0.83, 9437.76], [62, 3.98, 8827.39],
    [61, 1.82, 7084.9], [57, 2.78, 6286.6], [56, 4.39, 14143.5], [56, 3.47, 6279.55], [52, 0.19, 12139.55], [52, 1.33, 1748.02], [51, 0.28, 5856.48], [49, 0.49, 1194.45], [41, 5.37, 8429.24],
    [41, 2.4, 19651.05], [39, 6.17, 10447.39], [37, 6.04, 10213.29], [37, 2.57, 1059.38], [36, 1.71, 2352.87], [36, 1.78, 6812.77], [33, 0.59, 17789.85], [30, 0.44, 83996.85], [30, 2.74, 1349.87],
    [25, 3.16, 4690.48]];
  var KD1 = [[628331966747, 0, 0], [206059, 2.678235, 6283.07585], [4303, 2.6351, 12566.1517], [425, 1.59, 3.523], [119, 5.796, 26.298], [109, 2.966, 1577.344], [93, 2.59, 18849.23], [72, 1.14, 529.69], [68, 1.87, 398.15],
    [67, 4.41, 5507.55], [59, 2.89, 5223.69], [56, 2.17, 155.42], [45, 0.4, 796.3], [36, 0.47, 775.52], [29, 2.65, 7.11], [21, 5.34, 0.98], [19, 1.85, 5486.78], [19, 4.97, 213.3],
    [17, 2.99, 6275.96], [16, 0.03, 2544.31], [16, 1.43, 2146.17], [15, 1.21, 10977.08], [12, 2.83, 1748.02], [12, 3.26, 5088.63], [12, 5.27, 1194.45], [12, 2.08, 4694], [11, 0.77, 553.57],
    [10, 1.3, 6286.6], [10, 4.24, 1349.87], [9, 2.7, 242.73], [9, 5.64, 951.72], [8, 5.3, 2352.87], [6, 2.65, 9437.76], [6, 4.67, 4690.48]];
  var KD2 = [[52919, 0, 0], [8720, 1.0721, 6283.0758], [309, 0.867, 12566.152], [27, 0.05, 3.52], [16, 5.19, 26.3], [16, 3.68, 155.42], [10, 0.76, 18849.23], [9, 2.06, 77713.77], [7, 0.83, 775.52],
    [5, 4.66, 1577.34], [4, 1.03, 7.11], [4, 3.44, 5573.14], [3, 5.14, 796.3], [3, 6.05, 5507.55], [3, 1.19, 242.73], [3, 6.12, 529.69], [3, 0.31, 398.15], [3, 2.28, 553.57],
    [2, 4.38, 5223.69], [2, 3.75, 0.98]];
  function deltaT(nam) { // giây, đa thức Espenak-Meeus
    var t = nam - 2000, xa = -20 + 32 * Math.pow((nam - 1820) / 100, 2); // xa: parabol dài hạn cho năm ngoài 1900-2050
    if (nam < 1900) return Math.max(-3, xa);
    if (nam < 1920) { t = nam - 1900; return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * t * t * t - 0.000197 * t * t * t * t; }
    if (nam < 1961) { t = nam - 1950; return 29.07 + 0.407 * t - t * t / 233 + t * t * t / 2547; }
    if (nam < 1986) { t = nam - 1975; return 45.45 + 1.067 * t - t * t / 260 - t * t * t / 718; }
    if (nam < 2005) return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t * t * t + 0.000651814 * Math.pow(t, 4) + 0.00002373599 * Math.pow(t, 5);
    if (nam < 2050) return 62.92 + 0.32217 * t + 0.005589 * t * t;
    return xa - (nam < 2150 ? 0.5628 * (2150 - nam) : 0);
  }
  function hoangKinh(jdUT) {
    var dr = PI / 180, t = (jdUT + deltaT(2000 + (jdUT - 2451545) / 365.25) / 86400 - 2451545) / 365250, T = t * 10;
    function tong(a) { var x = 0; for (var i = 0; i < a.length; i++) x += a[i][0] * Math.cos(a[i][1] + a[i][2] * t); return x; }
    var L = (tong(KD0) + t * (tong(KD1) + t * (tong(KD2) + t * 289 * Math.cos(5.844 + 6283.076 * t)))) / 1e8;
    var R = 1.00014 + 0.0167067 * Math.cos(3.0984635 + 6283.07585 * t) + 0.00013956 * Math.cos(3.05525 + 12566.1517 * t);
    var om = (125.04452 - 1934.136261 * T) * dr, ls = (280.4665 + 36000.7698 * T) * dr, lm = (218.3165 + 481267.8813 * T) * dr;
    var chuongDong = -17.2 * Math.sin(om) - 1.32 * Math.sin(2 * ls) - 0.23 * Math.sin(2 * lm) + 0.21 * Math.sin(2 * om);
    var x = (L / dr + 180 + (chuongDong - 0.09033 - 20.4898 / R) / 3600) % 360;
    return x < 0 ? x + 360 : x;
  }
  var nhoKD = {}, soKD = 0;
  function hoangKinhNuaDem(jdn) { // lúc 0 giờ (giờ Việt Nam) của ngày jdn
    if (nhoKD[jdn] === undefined) { if (soKD++ > 3000) { nhoKD = {}; soKD = 1; } nhoKD[jdn] = hoangKinh(jdn - 0.5 - TZ / 24); }
    return nhoKD[jdn];
  }
  function newMoonDay(k) { return Math.floor(newMoon(k) + 0.5 + TZ / 24); }
  function lunarMonth11(yy) {
    var off = jdFromDate(31, 12, yy) - 2415021, k = Math.floor(off / 29.530588853), nm = newMoonDay(k);
    if (sunSector(nm) >= 9) nm = newMoonDay(k - 1);
    return nm;
  }
  function leapMonthOffset(a11) {
    var k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5), last, i = 1, arc = sunSector(newMoonDay(k + i));
    do { last = arc; i++; arc = sunSector(newMoonDay(k + i)); } while (arc !== last && i < 14);
    return i - 1;
  }
  function solarToLunar(dd, mm, yy) {
    var dayNumber = jdFromDate(dd, mm, yy), k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
    var monthStart = newMoonDay(k + 1);
    if (monthStart > dayNumber) monthStart = newMoonDay(k);
    var a11 = lunarMonth11(yy), b11 = a11, lunarYear;
    if (a11 >= monthStart) { lunarYear = yy; a11 = lunarMonth11(yy - 1); }
    else { lunarYear = yy + 1; b11 = lunarMonth11(yy + 1); }
    var lunarDay = dayNumber - monthStart + 1, diff = Math.floor((monthStart - a11) / 29), leap = 0, lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      var ld = leapMonthOffset(a11);
      if (diff >= ld) { lunarMonth = diff + 10; if (diff === ld) leap = 1; }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
    return { d: lunarDay, m: lunarMonth, y: lunarYear, leap: leap === 1 };
  }

  // ================= Danh mục =================
  var CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  var CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  var CON_GIAP = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];
  var THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  var GIO_RANGE = ['23:00-00:59', '01:00-02:59', '03:00-04:59', '05:00-06:59', '07:00-08:59', '09:00-10:59', '11:00-12:59', '13:00-14:59', '15:00-16:59', '17:00-18:59', '19:00-20:59', '21:00-22:59'];
  var CAN_HANH = ['Mộc', 'Mộc', 'Hỏa', 'Hỏa', 'Thổ', 'Thổ', 'Kim', 'Kim', 'Thủy', 'Thủy'];

  var NAP_AM = [
    ['Hải Trung Kim', 'Kim'], ['Lô Trung Hỏa', 'Hỏa'], ['Đại Lâm Mộc', 'Mộc'], ['Lộ Bàng Thổ', 'Thổ'], ['Kiếm Phong Kim', 'Kim'],
    ['Sơn Đầu Hỏa', 'Hỏa'], ['Giản Hạ Thủy', 'Thủy'], ['Thành Đầu Thổ', 'Thổ'], ['Bạch Lạp Kim', 'Kim'], ['Dương Liễu Mộc', 'Mộc'],
    ['Tuyền Trung Thủy', 'Thủy'], ['Ốc Thượng Thổ', 'Thổ'], ['Tích Lịch Hỏa', 'Hỏa'], ['Tùng Bách Mộc', 'Mộc'], ['Trường Lưu Thủy', 'Thủy'],
    ['Sa Trung Kim', 'Kim'], ['Sơn Hạ Hỏa', 'Hỏa'], ['Bình Địa Mộc', 'Mộc'], ['Bích Thượng Thổ', 'Thổ'], ['Kim Bạch Kim', 'Kim'],
    ['Phú Đăng Hỏa', 'Hỏa'], ['Thiên Hà Thủy', 'Thủy'], ['Đại Trạch Thổ', 'Thổ'], ['Thoa Xuyến Kim', 'Kim'], ['Tang Đố Mộc', 'Mộc'],
    ['Đại Khê Thủy', 'Thủy'], ['Sa Trung Thổ', 'Thổ'], ['Thiên Thượng Hỏa', 'Hỏa'], ['Thạch Lựu Mộc', 'Mộc'], ['Đại Hải Thủy', 'Thủy']
  ];
  function hoaGiapIndex(can, chi) { for (var n = 0; n < 60; n++) if (n % 10 === can && n % 12 === chi) return n; return 0; }
  function napAm(can, chi) { var a = NAP_AM[Math.floor(hoaGiapIndex(can, chi) / 2)]; return { ten: a[0], hanh: a[1] }; }

  var SINH = { Mộc: 'Hỏa', Hỏa: 'Thổ', Thổ: 'Kim', Kim: 'Thủy', Thủy: 'Mộc' };
  var KHAC = { Mộc: 'Thổ', Thổ: 'Thủy', Thủy: 'Hỏa', Hỏa: 'Kim', Kim: 'Mộc' };
  function khacNhau(a, b) { return KHAC[a] === b || KHAC[b] === a; }

  // ---------- Việc (khóa dùng chung cho trực, sao, chọn ngày) ----------
  var VIEC = {
    cuoi: 'cưới hỏi', khaitruong: 'khai trương, mở hàng', dongtho: 'động thổ, xây dựng', nhaptrach: 'nhập trạch, chuyển nhà',
    xuathanh: 'xuất hành, đi xa', kyket: 'ký kết, giao dịch', cautai: 'cầu tài, đòi nợ', antang: 'an táng, sửa mộ',
    chuabenh: 'khám chữa bệnh không gấp', nhaphoc: 'nhập học, thi cử', cungle: 'cúng lễ, cầu an', suanha: 'sửa chữa nhà',
    dondep: 'dọn dẹp, phá dỡ', kientung: 'kiện tụng', trongtrot: 'trồng trọt, thu hoạch'
  };
  // Các việc cho phép chọn ngày tốt (bỏ kiện tụng)
  var VIEC_CHON = ['cuoi', 'khaitruong', 'dongtho', 'nhaptrach', 'xuathanh', 'kyket', 'cautai', 'nhaphoc', 'chuabenh', 'suanha', 'antang', 'cungle'];

  var TRUC = [
    { ten: 'Kiến', loai: 0, nen: ['xuathanh', 'nhaphoc', 'cautai'], ky: ['dongtho', 'antang'] },
    { ten: 'Trừ', loai: 1, nen: ['cungle', 'chuabenh', 'dondep'], ky: ['cuoi', 'xuathanh', 'khaitruong'] },
    { ten: 'Mãn', loai: 0, nen: ['cautai', 'kyket', 'cungle', 'khaitruong'], ky: ['dongtho', 'antang'] },
    { ten: 'Bình', loai: 0, nen: ['xuathanh', 'suanha'], ky: ['kientung'] },
    { ten: 'Định', loai: 1, nen: ['cuoi', 'kyket', 'nhaphoc', 'khaitruong'], ky: ['kientung', 'xuathanh', 'chuabenh'] },
    { ten: 'Chấp', loai: 1, nen: ['dongtho', 'trongtrot', 'cautai'], ky: ['xuathanh', 'nhaptrach', 'khaitruong'] },
    { ten: 'Phá', loai: -1, nen: ['dondep', 'chuabenh'], ky: ['cuoi', 'khaitruong', 'kyket', 'dongtho', 'nhaptrach', 'xuathanh'] },
    { ten: 'Nguy', loai: -1, nen: ['cungle'], ky: ['xuathanh', 'dongtho', 'cuoi', 'khaitruong'] },
    { ten: 'Thành', loai: 1, nen: ['cuoi', 'khaitruong', 'kyket', 'nhaptrach', 'xuathanh', 'nhaphoc'], ky: ['kientung'] },
    { ten: 'Thu', loai: 0, nen: ['cautai', 'trongtrot', 'kyket'], ky: ['xuathanh', 'antang', 'dongtho'] },
    { ten: 'Khai', loai: 1, nen: ['khaitruong', 'cuoi', 'xuathanh', 'nhaphoc', 'nhaptrach'], ky: ['dongtho', 'antang'] },
    { ten: 'Bế', loai: -1, nen: ['suanha', 'dondep'], ky: ['khaitruong', 'cuoi', 'xuathanh', 'dongtho', 'chuabenh'] }
  ];

  // Nhị thập bát tú: neo 29/11/2026 = sao Mão (chỉ số 17), đã đối chiếu nhiều ngày khác.
  var TU = [
    { ten: 'Giác', tot: 1, nen: ['cuoi', 'dongtho', 'nhaphoc'], ky: ['antang'] },
    { ten: 'Cang', tot: 0, nen: [], ky: ['cuoi', 'dongtho', 'antang', 'khaitruong'] },
    { ten: 'Đê', tot: 0, nen: [], ky: ['cuoi', 'dongtho', 'xuathanh', 'khaitruong'] },
    { ten: 'Phòng', tot: 1, nen: ['cuoi', 'dongtho', 'nhaptrach', 'khaitruong', 'antang'], ky: [] },
    { ten: 'Tâm', tot: 0, nen: [], ky: ['cuoi', 'dongtho', 'kientung', 'khaitruong'] },
    { ten: 'Vĩ', tot: 1, nen: ['cuoi', 'dongtho', 'khaitruong', 'antang'], ky: [] },
    { ten: 'Cơ', tot: 1, nen: ['dongtho', 'khaitruong', 'antang', 'nhaptrach'], ky: [] },
    { ten: 'Đẩu', tot: 1, nen: ['dongtho', 'suanha', 'nhaphoc', 'khaitruong'], ky: [] },
    { ten: 'Ngưu', tot: 0, nen: [], ky: ['cuoi', 'dongtho', 'khaitruong'] },
    { ten: 'Nữ', tot: 0, nen: [], ky: ['cuoi', 'antang', 'kientung', 'dongtho'] },
    { ten: 'Hư', tot: 0, nen: [], ky: ['dongtho', 'cuoi', 'khaitruong', 'antang'] },
    { ten: 'Nguy', tot: 0, nen: [], ky: ['dongtho', 'xuathanh', 'antang', 'cuoi'] },
    { ten: 'Thất', tot: 1, nen: ['dongtho', 'cuoi', 'khaitruong', 'nhaptrach', 'antang'], ky: [] },
    { ten: 'Bích', tot: 1, nen: ['dongtho', 'cuoi', 'khaitruong', 'nhaptrach', 'antang'], ky: [] },
    { ten: 'Khuê', tot: 0, nen: ['nhaphoc'], ky: ['khaitruong', 'dongtho'] },
    { ten: 'Lâu', tot: 1, nen: ['dongtho', 'cuoi', 'khaitruong', 'nhaptrach'], ky: [] },
    { ten: 'Vị', tot: 1, nen: ['cuoi', 'dongtho', 'khaitruong', 'antang'], ky: [] },
    { ten: 'Mão', tot: 0, nen: ['dongtho'], ky: ['antang', 'cuoi', 'khaitruong'] },
    { ten: 'Tất', tot: 1, nen: ['dongtho', 'cuoi', 'antang', 'trongtrot'], ky: [] },
    { ten: 'Chủy', tot: 0, nen: [], ky: ['dongtho', 'kientung', 'antang', 'cuoi'] },
    { ten: 'Sâm', tot: 1, nen: ['dongtho', 'nhaphoc', 'khaitruong'], ky: ['cuoi', 'antang'] },
    { ten: 'Tỉnh', tot: 1, nen: ['dongtho', 'nhaphoc', 'trongtrot'], ky: ['antang'] },
    { ten: 'Quỷ', tot: 0, nen: ['antang'], ky: ['cuoi', 'dongtho', 'khaitruong'] },
    { ten: 'Liễu', tot: 0, nen: [], ky: ['dongtho', 'antang', 'cuoi', 'khaitruong'] },
    { ten: 'Tinh', tot: 0, nen: ['dongtho'], ky: ['cuoi', 'antang'] },
    { ten: 'Trương', tot: 1, nen: ['dongtho', 'cuoi', 'khaitruong', 'nhaptrach'], ky: [] },
    { ten: 'Dực', tot: 0, nen: [], ky: ['dongtho', 'cuoi', 'antang'] },
    { ten: 'Chẩn', tot: 1, nen: ['dongtho', 'cuoi', 'nhaphoc', 'xuathanh'], ky: [] }
  ];
  var TU_ANCHOR_JD = jdFromDate(29, 11, 2026), TU_ANCHOR_IDX = 17;

  var THAN12 = ['Thanh Long', 'Minh Đường', 'Thiên Hình', 'Chu Tước', 'Kim Quỹ', 'Thiên Đức', 'Bạch Hổ', 'Ngọc Đường', 'Thiên Lao', 'Huyền Vũ', 'Tư Mệnh', 'Câu Trần'];
  var THAN_HOANG = { 'Thanh Long': 1, 'Minh Đường': 1, 'Kim Quỹ': 1, 'Thiên Đức': 1, 'Ngọc Đường': 1, 'Tư Mệnh': 1 };
  var THANH_LONG_START = { 2: 0, 8: 0, 3: 2, 9: 2, 4: 4, 10: 4, 5: 6, 11: 6, 6: 8, 0: 8, 7: 10, 1: 10 };

  var TIET = ['Xuân phân', 'Thanh minh', 'Cốc vũ', 'Lập hạ', 'Tiểu mãn', 'Mang chủng', 'Hạ chí', 'Tiểu thử', 'Đại thử', 'Lập thu', 'Xử thử', 'Bạch lộ',
    'Thu phân', 'Hàn lộ', 'Sương giáng', 'Lập đông', 'Tiểu tuyết', 'Đại tuyết', 'Đông chí', 'Tiểu hàn', 'Đại hàn', 'Lập xuân', 'Vũ thủy', 'Kinh trập'];

  var LUC_XUNG = { 0: 6, 6: 0, 1: 7, 7: 1, 2: 8, 8: 2, 3: 9, 9: 3, 4: 10, 10: 4, 5: 11, 11: 5 };
  var LUC_HOP = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
  var LUC_HAI = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
  var TAM_HOP = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
  function tamHopGroup(c) { for (var i = 0; i < 4; i++) if (TAM_HOP[i].indexOf(c) >= 0) return i; return -1; }
  function isTamHop(a, b) { return a !== b && tamHopGroup(a) === tamHopGroup(b); }
  function chiRelation(a, b) {
    if (a === b) return { k: 'trung', ten: 'Cùng địa chi', diem: 0 };
    if (LUC_XUNG[a] === b) return { k: 'xung', ten: 'Lục xung', diem: -15 };
    if (LUC_HAI[a] === b) return { k: 'hai', ten: 'Lục hại', diem: -7 };
    if (LUC_HOP[a] === b) return { k: 'hop', ten: 'Lục hợp', diem: 8 };
    if (isTamHop(a, b)) return { k: 'tamhop', ten: 'Tam hợp', diem: 8 };
    return { k: 'binh', ten: 'Bình thường', diem: 0 };
  }
  function canRelation(canNgay, canTuoi) {
    if ((canNgay + 5) % 10 === canTuoi) return { k: 'hop', ten: 'Thiên can hợp', diem: 4 };
    if ((canNgay + 4) % 10 === canTuoi) return { k: 'khacTuoi', ten: 'Can ngày khắc can tuổi', diem: -4 };
    if ((canTuoi + 4) % 10 === canNgay) return { k: 'tuoiKhac', ten: 'Can tuổi khắc can ngày', diem: -2 };
    return { k: 'binh', ten: 'Thiên can bình hòa', diem: 0 };
  }
  function hanhRelation(hanhNgay, hanhMenh) {
    if (hanhNgay === hanhMenh) return { k: 'dong', ten: 'Cùng hành', diem: 2 };
    if (SINH[hanhNgay] === hanhMenh) return { k: 'sinh', ten: 'Ngày sinh mệnh', diem: 6 };
    if (KHAC[hanhNgay] === hanhMenh) return { k: 'khac', ten: 'Ngày khắc mệnh', diem: -6 };
    if (SINH[hanhMenh] === hanhNgay) return { k: 'hao', ten: 'Mệnh sinh ngày (hao sức)', diem: 0 };
    return { k: 'khacNgay', ten: 'Mệnh khắc ngày', diem: 2 };
  }

  var GIO_HD = { 0: [0, 1, 3, 6, 8, 9], 6: [0, 1, 3, 6, 8, 9], 1: [2, 3, 5, 8, 10, 11], 7: [2, 3, 5, 8, 10, 11],
    2: [0, 1, 4, 5, 7, 10], 8: [0, 1, 4, 5, 7, 10], 3: [0, 2, 3, 6, 7, 9], 9: [0, 2, 3, 6, 7, 9],
    4: [2, 4, 5, 8, 9, 11], 10: [2, 4, 5, 8, 9, 11], 5: [1, 4, 6, 7, 10, 11], 11: [1, 4, 6, 7, 10, 11] };

  // ---------- Bành Tổ bách kỵ ----------
  var BANH_TO_CAN = ['Giáp: không mở kho, xuất tiền lớn', 'Ất: không trồng cây', 'Bính: không sửa bếp', 'Đinh: không cắt tóc',
    'Mậu: không nhận ruộng đất', 'Kỷ: không phá bỏ giao ước', 'Canh: không dệt cửi, khởi máy', 'Tân: không trộn tương',
    'Nhâm: không tháo nước', 'Quý: không kiện tụng'];
  var BANH_TO_CHI = ['Tý: không xem bói', 'Sửu: không nhậm chức', 'Dần: không cúng tế', 'Mão: không đào giếng', 'Thìn: không khóc lóc',
    'Tỵ: không đi xa', 'Ngọ: không lợp nhà', 'Mùi: không uống thuốc', 'Thân: không kê giường', 'Dậu: không tiếp khách',
    'Tuất: không ăn thịt chó', 'Hợi: không cưới gả'];
  var BANH_TO_KY_CAN = { 9: 'kientung' };
  var BANH_TO_KY_CHI = { 2: 'cungle', 5: 'xuathanh', 7: 'chuabenh', 11: 'cuoi' };

  // ---------- Hướng xuất hành theo can ngày ----------
  var HY_THAN = ['Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Chính Nam', 'Đông Nam', 'Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Chính Nam', 'Đông Nam'];
  var TAI_THAN = ['Đông Nam', 'Đông Nam', 'Chính Đông', 'Chính Đông', 'Chính Bắc', 'Chính Nam', 'Tây Nam', 'Tây Nam', 'Chính Tây', 'Tây Bắc'];

  // Hạc thần (hướng nên tránh khi đi xa) theo 60 can chi ngày: [từ ngày thứ mấy của hoa giáp, số ngày, hướng]
  var HAC_THAN = [[45, 6, 'Đông Bắc'], [51, 5, 'Chính Đông'], [56, 6, 'Đông Nam'], [2, 5, 'Chính Nam'], [7, 6, 'Tây Nam'], [13, 5, 'Chính Tây'], [18, 6, 'Tây Bắc'], [24, 5, 'Chính Bắc']];
  function hacThan(can, chi) {
    var n = hoaGiapIndex(can, chi);
    for (var i = 0; i < HAC_THAN.length; i++) if (mod(n - HAC_THAN[i][0], 60) < HAC_THAN[i][1]) return HAC_THAN[i][2];
    return null; // Hạc thần ở trên trời: không có hướng phải tránh
  }
  // Gộp ba thần thành hướng nên đi và hướng nên tránh; hướng tốt mà trùng Hạc thần thì xếp vào hướng tránh
  function huongNgay(can, chi) {
    var hy = HY_THAN[can], tai = TAI_THAN[can], hac = hacThan(can, chi), nen = [], trung = [];
    [[hy, 'Hỷ thần'], [tai, 'Tài thần']].forEach(function (x) { (x[0] === hac ? trung : nen).push(x); });
    return {
      hyThan: hy, taiThan: tai, hacThan: hac, nen: nen.map(function (x) { return x[0] + ' (' + x[1] + ')'; }).join(', ') || 'không có hướng nổi bật',
      tranh: hac ? hac + ' (Hạc thần' + (trung.length ? ', trùng hướng ' + trung.map(function (x) { return x[1]; }).join(' và ') : '') + ')' : 'không có, Hạc thần ở trên trời'
    };
  }

  // ---------- Giờ xuất hành Lý Thuần Phong ----------
  // Có hai bản chép ngược nhau ở Lưu Niên và Tốc Hỷ, nên chỉ dùng 4 giờ mà cả hai bản cùng ghi.
  var LTP = { 1: ['Đại An', 1], 4: ['Xích Khẩu', -1], 5: ['Tiểu Cát', 1], 0: ['Không Vong', -1] };
  function gioLTP(thangAm, ngayAm, gio) { var r = LTP[mod(thangAm + ngayAm + gio % 6 + 1 - 2, 6)]; return r ? { ten: r[0], tot: r[1] } : { ten: null, tot: 0 }; }

  // ---------- Sao ngày theo tháng âm lịch (k = 0 là tháng Giêng), bảng Ngọc Hạp Thông Thư ----------
  var THIEN_DUC = ['c3', 'h8', 'c8', 'c7', 'h11', 'c0', 'c9', 'h2', 'c2', 'c1', 'h5', 'c6']; // c = can, h = chi
  var THIEN_DUC_HOP = ['c8', 'h5', 'c3', 'c2', 'h2', 'c5', 'c4', 'h11', 'c7', 'c6', 'h8', 'c1'];
  var NGUYET_DUC = [2, 0, 8, 6]; // theo nhóm tam hợp tháng: Dần Ngọ Tuất→Bính, Hợi Mão Mùi→Giáp, Thân Tý Thìn→Nhâm, Tỵ Dậu Sửu→Canh
  var NGUYET_DUC_HOP = [7, 5, 3, 1];
  var THIEN_AN = ['Giáp Tý', 'Ất Sửu', 'Bính Dần', 'Đinh Mão', 'Mậu Thìn', 'Kỷ Mão', 'Canh Thìn', 'Tân Tỵ', 'Nhâm Ngọ', 'Quý Mùi', 'Kỷ Dậu', 'Canh Tuất', 'Tân Hợi', 'Nhâm Tý', 'Quý Sửu'];
  var VANG_VONG = [2, 5, 8, 11, 3, 6, 9, 0, 4, 7, 10, 1];
  // theo nhóm tam hợp của chi tháng (chỉ số nhóm TAM_HOP: 0 Thân Tý Thìn, 1 Hợi Mão Mùi, 2 Dần Ngọ Tuất, 3 Tỵ Dậu Sửu)
  var DICH_MA = [2, 5, 8, 11], KIEP_SAT = [5, 8, 11, 2], TAI_SAT = [6, 9, 0, 3], NGUYET_SAT = [7, 10, 1, 4];
  // theo mùa (0 xuân Dần Mão Thìn, 1 hạ, 2 thu, 3 đông)
  var MAU_THUONG = [[11, 0], [2, 3], [4, 10, 1, 7], [8, 9]];
  var HOANG_VU = [[5, 9, 1], [8, 0, 4], [11, 3, 7], [2, 6, 10]];
  // Sao bổ sung. can / chi: giá trị theo tháng 1..12, hoặc 4 nhóm theo mùa (mua). nen, ky: việc hợp, việc kỵ hẳn. nhe: việc nên cân nhắc.
  var SAO_THEM = [
    { ten: 'Thiên Quý', diem: 3, ct: 'tốt mọi việc', canMua: [[0, 1], [2, 3], [6, 7], [8, 9]] },
    { ten: 'Nguyệt Ân', diem: 3, ct: 'tốt mọi việc', can: [2, 3, 6, 5, 4, 7, 8, 9, 6, 1, 0, 7] },
    { ten: 'Ngũ Phú', diem: 3, ct: 'tốt mọi việc', chi: [11, 2, 5, 8, 11, 2, 5, 8, 11, 2, 5, 8] },
    { ten: 'Phúc Sinh', diem: 2, ct: 'tốt mọi việc', chi: [9, 3, 10, 4, 11, 5, 0, 6, 1, 7, 2, 8] },
    { ten: 'Nguyệt Tài', diem: 1, ct: 'tốt cầu tài, khai trương, xuất hành', chi: [6, 5, 5, 7, 9, 11, 6, 5, 5, 7, 9, 11], nen: ['cautai', 'khaitruong', 'xuathanh'] },
    { ten: 'Phổ Hộ', diem: 1, ct: 'tốt cho cưới hỏi, xuất hành, làm phúc', chi: [8, 2, 9, 3, 10, 4, 11, 5, 0, 6, 1, 7], nen: ['cuoi', 'xuathanh'] },
    { ten: 'Giải Thần', diem: 1, ct: 'tốt cho cúng lễ, giải oan', chi: [8, 8, 10, 10, 0, 0, 2, 2, 4, 4, 6, 6], nen: ['cungle'] },
    { ten: 'Nguyệt Không', diem: 0, ct: 'tốt cho sửa nhà, kê giường', can: [8, 6, 2, 0, 8, 6, 2, 0, 8, 6, 2, 0], nen: ['suanha'] },
    { ten: 'Nguyệt Hình', diem: -3, ct: 'xấu mọi việc', chi: [5, 0, 4, 8, 6, 1, 2, 9, 7, 11, 3, 10] },
    { ten: 'Thiên Hỏa', diem: -2, ct: 'xấu mọi việc, nhất là lợp nhà', chi: [0, 3, 6, 9, 0, 3, 6, 9, 0, 3, 6, 9], nhe: ['suanha', 'dongtho'] },
    { ten: 'Thiên Tặc', diem: -2, ct: 'kỵ động thổ, nhập trạch, khai trương', chi: [4, 9, 2, 7, 0, 5, 10, 3, 8, 1, 6, 11], nhe: ['dongtho', 'nhaptrach', 'khaitruong'] },
    { ten: 'Địa Tặc', diem: -2, ct: 'kỵ an táng, động thổ, xuất hành', chi: [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2], nhe: ['antang', 'dongtho', 'xuathanh'] },
    { ten: 'Nguyệt Yếm', diem: -2, ct: 'kỵ xuất hành, cưới hỏi', chi: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 11], nhe: ['xuathanh', 'cuoi'] },
    { ten: 'Cô Thần', diem: 0, ct: 'kỵ cưới hỏi', chi: [10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9], nhe: ['cuoi'] },
    { ten: 'Quả Tú', diem: 0, ct: 'kỵ cưới hỏi', chi: [4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3], nhe: ['cuoi'] },
    { ten: 'Ly Sàng', diem: 0, ct: 'kỵ cưới hỏi', chiMua: [[9], [2, 6], [10], [5]], nhe: ['cuoi'] },
    { ten: 'Nhân Cách', diem: 0, ct: 'kỵ cưới hỏi, khởi công', chi: [9, 7, 5, 3, 1, 11, 9, 7, 5, 3, 1, 11], nhe: ['cuoi', 'dongtho'] },
    { ten: 'Thổ Phủ', diem: 0, ct: 'kỵ động thổ', chi: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1], nhe: ['dongtho'] },
    { ten: 'Thổ Ôn', diem: 0, ct: 'kỵ xây dựng, đào ao, đào giếng', chi: [4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3], nhe: ['dongtho'] },
    { ten: 'Thổ Cấm', diem: 0, ct: 'kỵ động thổ, an táng', chi: [11, 11, 11, 2, 2, 2, 5, 5, 5, 8, 8, 8], nhe: ['dongtho', 'antang'] },
    { ten: 'Hỏa Tai', diem: 0, ct: 'kỵ làm nhà, lợp nhà', chi: [1, 7, 2, 8, 3, 9, 4, 10, 5, 11, 6, 0], nhe: ['dongtho', 'suanha'] },
    { ten: 'Nguyệt Hỏa', diem: 0, ct: 'kỵ lợp nhà, làm bếp', chi: [5, 4, 3, 2, 1, 0, 11, 10, 9, 8, 7, 6], nhe: ['suanha'] },
    { ten: 'Trùng Tang', diem: 0, ct: 'kỵ an táng, cưới hỏi, khởi công làm nhà', can: [0, 1, 5, 2, 3, 5, 6, 7, 5, 8, 9, 5], ky: ['antang'], nhe: ['cuoi', 'dongtho'] },
    { ten: 'Trùng Phục', diem: 0, ct: 'kỵ an táng, cưới hỏi', can: [6, 7, -1, 8, 9, 4, 0, 1, -1, -1, -1, -1], ky: ['antang'], nhe: ['cuoi'] } // -1: tháng trùng với Trùng Tang
  ];
  var THIEN_XA = [[4, 2], [0, 6], [4, 8], [0, 0]]; // theo mùa: Mậu Dần, Giáp Ngọ, Mậu Thân, Giáp Tý
  // theo tháng âm lịch (1..12)
  var SAT_CHU = [5, 0, 7, 3, 8, 10, 1, 11, 6, 9, 2, 4];
  var SAT_CHU_KHAC = { 7: 11, 8: 1 }; // Ngọc Hạp Chánh Tông chép ngược hai tháng này so với bảng phổ biến
  var THO_TU = [10, 4, 11, 5, 0, 6, 1, 7, 2, 8, 3, 9];
  var DUONG_CONG = { '13/1': 1, '11/2': 1, '9/3': 1, '7/4': 1, '5/5': 1, '3/6': 1, '8/7': 1, '29/7': 1, '27/8': 1, '25/9': 1, '23/10': 1, '21/11': 1, '19/12': 1 };

  var SU_KIEN = {
    '1/1': 'Tết Nguyên Đán', '2/1': 'Mùng 2 Tết', '3/1': 'Mùng 3 Tết', '15/1': 'Rằm tháng Giêng (Thượng nguyên)',
    '3/3': 'Tết Hàn thực', '10/3': 'Giỗ Tổ Hùng Vương', '15/4': 'Rằm tháng Tư (Phật đản)', '5/5': 'Tết Đoan Ngọ',
    '15/7': 'Rằm tháng Bảy (Vu lan)', '15/8': 'Tết Trung thu', '9/9': 'Tết Trùng Cửu', '10/10': 'Tết Thường tân (cơm mới)',
    '15/10': 'Rằm tháng Mười (Hạ nguyên)', '23/12': 'Ông Táo chầu trời'
  };
  var LE_DUONG = {
    '1/1': 'Tết Dương lịch (nghỉ lễ)', '3/2': 'Ngày thành lập Đảng', '27/2': 'Ngày Thầy thuốc Việt Nam', '8/3': 'Quốc tế Phụ nữ', '26/3': 'Ngày thành lập Đoàn',
    '30/4': 'Ngày Giải phóng miền Nam (nghỉ lễ)', '1/5': 'Quốc tế Lao động (nghỉ lễ)', '7/5': 'Chiến thắng Điện Biên Phủ', '19/5': 'Ngày sinh Chủ tịch Hồ Chí Minh',
    '1/6': 'Quốc tế Thiếu nhi', '21/6': 'Ngày Báo chí Cách mạng Việt Nam', '28/6': 'Ngày Gia đình Việt Nam', '27/7': 'Ngày Thương binh – Liệt sĩ', '19/8': 'Cách mạng tháng Tám',
    '2/9': 'Quốc khánh (nghỉ lễ)', '10/10': 'Ngày Giải phóng Thủ đô', '13/10': 'Ngày Doanh nhân Việt Nam', '20/10': 'Ngày Phụ nữ Việt Nam', '20/11': 'Ngày Nhà giáo Việt Nam',
    '22/12': 'Ngày thành lập Quân đội nhân dân', '25/12': 'Lễ Giáng sinh'
  };
  function leDuong(y, m, d) {
    if (d === 24 && m === 11 && y >= 2026) return 'Ngày Văn hóa Việt Nam (nghỉ lễ)'; // Nghị quyết 28/2026/QH16
    return LE_DUONG[d + '/' + m] || null;
  }

  // ================= Tiện ích =================
  function mod(a, n) { return ((a % n) + n) % n; }
  function dayCanChi(jd) { return { can: mod(jd + 9, 10), chi: mod(jd + 1, 12) }; }
  function yearCanChi(y) { return { can: mod(y + 6, 10), chi: mod(y + 8, 12) }; }
  function nameCC(o) { return CAN[o.can] + ' ' + CHI[o.chi]; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayVN() {
    try {
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      return { y: +o.year, m: +o.month, d: +o.day, h: (+o.hour) % 24 };
    } catch (e) { var n = new Date(); return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate(), h: n.getHours() }; }
  }
  function gioChiIndex(h) { return Math.floor(((h + 1) % 24) / 2); }
  function addDays(y, m, d, n) { return jdToDate(jdFromDate(d, m, y) + n); }
  function validDate(y, m, d) {
    if (![y, m, d].every(function (x) { return Number.isInteger(x); })) return false;
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    var t = jdToDate(jdFromDate(d, m, y)); return t.y === y && t.m === m && t.d === d;
  }
  function tietIndexAt(jdn) { return Math.floor(hoangKinhNuaDem(jdn) / 15) % 24; }
  // Thời điểm Mặt Trời tới hoàng kinh deg, tìm quanh jdn. Trả về ngày giờ Việt Nam, làm tròn tới phút.
  function lucToi(deg, jdn) {
    var j = jdn;
    for (var i = 0; i < 8; i++) { var l = mod(deg - hoangKinh(j) + 180, 360) - 180; j += l * 365.2422 / 360; if (Math.abs(l) < 1e-6) break; }
    var ph = Math.round((j + 0.5 + TZ / 24) * 1440), d = jdToDate(Math.floor(ph / 1440)), r = mod(ph, 1440);
    return { y: d.y, m: d.m, d: d.d, h: Math.floor(r / 60), ph: r % 60 };
  }
  // Tiết khí đang chiếu trong ngày: tên, lúc bắt đầu, và tiết kế tiếp
  function tietKhi(y, m, d) {
    var jd = jdFromDate(d, m, y), i = tietIndexAt(jd + 1), deg = hoangKinhNuaDem(jd + 1), qua = mod(deg - i * 15, 360), k = (i + 1) % 24;
    return { ten: TIET[i], tu: lucToi(i * 15, jd + 0.5 - qua * 1.0146), sauTen: TIET[k], sau: lucToi(k * 15, jd + 0.5 + (15 - qua) * 1.0146) };
  }

  // Tháng theo tiết khí tại cuối ngày jdn: k (0 = tháng Dần), chi, can
  function thangTiet(jdn) {
    var deg = hoangKinhNuaDem(jdn + 1), k = Math.floor(mod(deg - 315, 360) / 30), chi = (2 + k) % 12;
    var d = jdToDate(jdn), yy = d.y;
    if (d.m <= 2 && deg >= 285 && deg < 315) yy = d.y - 1; // trước Lập xuân
    if (d.m === 1 && deg >= 270) yy = d.y - 1;
    var can = mod(yearCanChi(yy).can * 2 + 2 + k, 10);
    return { k: k, chi: chi, can: can, deg: deg };
  }

  // Tuổi xung ngày: địa chi lục xung và nạp âm khắc
  function tuoiXungNgay(dc) {
    var na = napAm(dc.can, dc.chi).hanh, out = [];
    for (var n = 0; n < 60; n++) {
      var c = n % 10, h = n % 12;
      if (LUC_XUNG[dc.chi] === h && khacNhau(napAm(c, h).hanh, na)) out.push({ can: c, chi: h, ten: CAN[c] + ' ' + CHI[h] });
    }
    return out;
  }

  // ================= Hồ sơ & vận năm =================
  var CUU_DIEU_NAM = ['La Hầu', 'Thổ Tú', 'Thủy Diệu', 'Thái Bạch', 'Thái Dương', 'Vân Hớn', 'Kế Đô', 'Thái Âm', 'Mộc Đức'];
  var CUU_DIEU_NU = ['Kế Đô', 'Vân Hớn', 'Mộc Đức', 'Thái Âm', 'Thổ Tú', 'La Hầu', 'Thái Dương', 'Thái Bạch', 'Thủy Diệu'];
  var CUU_DIEU_INFO = {
    'La Hầu': { tot: 0, ct: 'Sao xấu, chủ thị phi, kiện tụng, lời nói; kỵ nhất với nam. Nên giữ lời ăn tiếng nói, minh bạch giấy tờ.' },
    'Thổ Tú': { tot: 0, ct: 'Sao xấu vừa, dễ gặp tiểu nhân, chuyện nhà không yên. Cẩn trọng khi đi xa và khi giao thiệp.' },
    'Thủy Diệu': { tot: 1, ct: 'Sao tốt cho tài lộc, nhưng nên cẩn thận sông nước và lời nói; nữ kỵ hơn nam.' },
    'Thái Bạch': { tot: 0, ct: 'Sao xấu về tiền bạc, dễ hao tài. Hạn chế đầu tư mạo hiểm, cho vay mượn.' },
    'Thái Dương': { tot: 1, ct: 'Sao tốt, nhất là với nam: công việc thăng tiến, có quý nhân.' },
    'Vân Hớn': { tot: 0, ct: 'Sao xấu vừa, dễ nóng nảy, va chạm, kiện cáo. Giữ bình tĩnh, chú ý sức khỏe.' },
    'Kế Đô': { tot: 0, ct: 'Sao xấu, chủ ám muội, thị phi, hao tài; kỵ nhất với nữ.' },
    'Thái Âm': { tot: 1, ct: 'Sao tốt, nhất là với nữ: tài lộc, danh vọng thuận lợi.' },
    'Mộc Đức': { tot: 1, ct: 'Sao tốt: gia đạo yên vui, công việc hanh thông.' }
  };
  // 8 hạn năm: khởi từ 10-11 tuổi mụ, mỗi năm chuyển một hạn, riêng năm tròn chục giữ nguyên hạn của năm trước
  var HAN_NAM = { nam: ['Tam Kheo', 'Ngũ Mộ', 'Thiên Tinh', 'Toán Tận', 'Thiên La', 'Địa Võng', 'Diêm Vương', 'Huỳnh Tuyền'], nu: ['Thiên Tinh', 'Ngũ Mộ', 'Tam Kheo', 'Huỳnh Tuyền', 'Diêm Vương', 'Địa Võng', 'Thiên La', 'Toán Tận'] };
  var HAN_Y = {
    'Tam Kheo': 'Hạn nhẹ: chú ý tay chân, xương khớp; tránh chỗ đông dễ va chạm.', 'Ngũ Mộ': 'Hạn nhẹ: dễ hao tiền; xem kỹ trước khi mua sắm, cho vay.',
    'Thiên Tinh': 'Hạn vừa: dễ thị phi, kiện cáo; chú ý ăn uống.', 'Toán Tận': 'Hạn nặng: dễ hao tài; không mang nhiều tiền, không hùn vốn vội.',
    'Thiên La': 'Hạn vừa: tinh thần dễ rối, nhà cửa dễ bất hòa; nên nhường nhịn.', 'Địa Võng': 'Hạn vừa: dễ tai tiếng, rắc rối giấy tờ; tránh bảo lãnh cho người khác.',
    'Diêm Vương': 'Hạn nặng: chú ý sức khỏe người thân; phụ nữ cẩn thận khi sinh nở.', 'Huỳnh Tuyền': 'Hạn nặng: chú ý sức khỏe, cẩn thận sông nước; nên khám định kỳ.'
  };
  function hanNam(tuoiMu, gioiTinh) { if (tuoiMu < 10 || !HAN_NAM[gioiTinh]) return null; return HAN_NAM[gioiTinh][tuoiMu < 12 ? 0 : (tuoiMu - 11 - (Math.floor(tuoiMu / 10) - 1)) % 8]; }
  var LUC_PHA = { 0: 9, 9: 0, 1: 4, 4: 1, 2: 11, 11: 2, 3: 6, 6: 3, 5: 8, 8: 5, 7: 10, 10: 7 };
  var TAM_HINH = [[0, 3], [2, 5, 8], [1, 7, 10]];
  function laHinh(a, b) { return a !== b && TAM_HINH.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; }); }
  // Hướng nên tránh động thổ, sửa chữa lớn trong năm: Thái Tuế, Tuế Phá, Tam Sát, Ngũ Hoàng
  var CHI_HUONG = ['Bắc', 'Đông Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây Nam', 'Tây', 'Tây Bắc', 'Tây Bắc'];
  var TAM_SAT = ['Nam', 'Tây', 'Bắc', 'Đông']; // theo nhóm TAM_HOP
  var CUU_CUNG = ['trung cung', 'Tây Bắc', 'Tây', 'Đông Bắc', 'Nam', 'Bắc', 'Tây Nam', 'Đông', 'Đông Nam']; // thứ tự bay của cửu tinh
  function huongKyNam(lunarYear) {
    var chi = yearCanChi(lunarYear).chi, giua = mod(11 - mod(lunarYear, 9) - 1, 9) + 1, ds = [];
    [[CHI_HUONG[chi], 'Thái Tuế'], [CHI_HUONG[(chi + 6) % 12], 'Tuế Phá'], [TAM_SAT[tamHopGroup(chi)], 'Tam Sát'], [CUU_CUNG[mod(5 - giua, 9)], 'Ngũ Hoàng']].forEach(function (x) {
      var c = ds.filter(function (q) { return q.huong === x[0]; })[0]; if (c) c.ly.push(x[1]); else ds.push({ huong: x[0], ly: [x[1]] });
    });
    return ds;
  }
  var HOANG_OC = [['Nhất Cát', 1], ['Nhì Nghi', 1], ['Tam Địa Sát', 0], ['Tứ Tấn Tài', 1], ['Ngũ Thọ Tử', 0], ['Lục Hoang Ốc', 0]];
  var KIM_LAU = { 1: 'Kim Lâu Thân (hại bản thân)', 3: 'Kim Lâu Thê (hại vợ/chồng)', 6: 'Kim Lâu Tử (hại con)', 8: 'Kim Lâu Lục Súc (hại tài sản, vật nuôi)' };
  var TAM_TAI = [[8, 0, 4, [2, 3, 4]], [2, 6, 10, [8, 9, 10]], [5, 9, 1, [11, 0, 1]], [11, 3, 7, [5, 6, 7]]];
  var CUNG_TEN = { 1: 'Khảm', 2: 'Khôn', 3: 'Chấn', 4: 'Tốn', 6: 'Càn', 7: 'Đoài', 8: 'Cấn', 9: 'Ly' };
  var CUNG_HUONG = { // Sinh khí, Thiên y, Diên niên, Phục vị
    'Khảm': ['Đông Nam', 'Đông', 'Nam', 'Bắc'], 'Ly': ['Đông', 'Đông Nam', 'Bắc', 'Nam'], 'Chấn': ['Nam', 'Bắc', 'Đông Nam', 'Đông'],
    'Tốn': ['Bắc', 'Nam', 'Đông', 'Đông Nam'], 'Càn': ['Tây', 'Đông Bắc', 'Tây Nam', 'Tây Bắc'], 'Khôn': ['Đông Bắc', 'Tây', 'Tây Bắc', 'Tây Nam'],
    'Cấn': ['Tây Nam', 'Tây Bắc', 'Tây', 'Đông Bắc'], 'Đoài': ['Tây Bắc', 'Tây Nam', 'Đông Bắc', 'Tây']
  };
  function cungMenh(lunarYear, gioiTinh) {
    if (gioiTinh !== 'nam' && gioiTinh !== 'nu') return null;
    var k = gioiTinh === 'nam' ? mod(11 - mod(lunarYear, 9), 9) : mod(lunarYear + 4, 9);
    if (k === 0) k = 9;
    var ten = k === 5 ? (gioiTinh === 'nam' ? 'Khôn' : 'Cấn') : CUNG_TEN[k];
    var dong = ['Khảm', 'Ly', 'Chấn', 'Tốn'].indexOf(ten) >= 0, h = CUNG_HUONG[ten];
    return { ten: ten, nhom: dong ? 'Đông tứ mệnh' : 'Tây tứ mệnh', huongTot: [{ ten: 'Sinh khí', huong: h[0] }, { ten: 'Thiên y', huong: h[1] }, { ten: 'Diên niên', huong: h[2] }, { ten: 'Phục vị', huong: h[3] }] };
  }

  // profile: { ten, gioiTinh: 'nam'|'nu', d, m, y, gio: 0..11 | -1 }
  function hoSo(profile) {
    if (!profile || !validDate(profile.y, profile.m, profile.d)) return null;
    var l = solarToLunar(profile.d, profile.m, profile.y), yc = yearCanChi(l.y);
    var gt = profile.gioiTinh === 'nam' || profile.gioiTinh === 'nu' ? profile.gioiTinh : null;
    return {
      ten: profile.ten || '', gioiTinh: gt, d: profile.d, m: profile.m, y: profile.y,
      gio: (profile.gio >= 0 && profile.gio < 12) ? profile.gio : -1,
      amLich: l, can: yc.can, chi: yc.chi, tuoi: CAN[yc.can] + ' ' + CHI[yc.chi], conGiap: CON_GIAP[yc.chi],
      napAm: napAm(yc.can, yc.chi), cung: cungMenh(l.y, gt)
    };
  }

  function vanNam(hs, lunarYear) {
    if (!hs) return null;
    var yc = yearCanChi(lunarYear), tuoiMu = lunarYear - hs.amLich.y + 1, muc = [];
    var out = { nam: CAN[yc.can] + ' ' + CHI[yc.chi], namAm: lunarYear, tuoiMu: tuoiMu, muc: muc };
    if (tuoiMu < 1) return out;
    if (hs.gioiTinh) {
      var list = hs.gioiTinh === 'nam' ? CUU_DIEU_NAM : CUU_DIEU_NU, s = list[mod(tuoiMu - 10, 9)], inf = CUU_DIEU_INFO[s];
      out.saoChieuMenh = s;
      muc.push({ xau: inf.tot ? 0 : 1, ten: 'Sao chiếu mệnh: ' + s, ct: inf.ct });
      out.han = hanNam(tuoiMu, hs.gioiTinh);
      if (out.han) muc.push({ xau: 1, nhe: 1, ten: 'Hạn năm: ' + out.han, ct: HAN_Y[out.han] });
    }
    var r = mod(tuoiMu, 9) === 0 ? 9 : mod(tuoiMu, 9);
    out.kimLau = KIM_LAU[r] || null;
    if (out.kimLau) muc.push({ xau: 1, ten: out.kimLau, ct: 'Tuổi mụ ' + tuoiMu + ' phạm Kim Lâu: theo quan niệm nên tránh cưới hỏi, làm nhà trong năm (có thể mượn tuổi).' });
    var hoIdx = mod(Math.floor(tuoiMu / 10) - 1 + tuoiMu % 10, 6), ho = HOANG_OC[hoIdx];
    out.hoangOc = { ten: ho[0], tot: !!ho[1] };
    muc.push({ xau: ho[1] ? 0 : 1, ten: 'Hoang ốc: ' + ho[0], ct: ho[1] ? 'Không phạm Hoang ốc, thuận cho việc làm nhà.' : 'Phạm Hoang ốc: theo quan niệm không nên làm nhà trong năm.' });
    out.tamTai = false;
    for (var i = 0; i < TAM_TAI.length; i++) {
      var g = TAM_TAI[i];
      if (g.slice(0, 3).indexOf(hs.chi) >= 0 && g[3].indexOf(yc.chi) >= 0) { out.tamTai = true; muc.push({ xau: 1, ten: 'Tam Tai', ct: 'Năm ' + out.nam + ' thuộc 3 năm Tam Tai của tuổi ' + hs.tuoi + ': ưu tiên ổn định, tránh mạo hiểm.' }); }
    }
    if (yc.chi === hs.chi) muc.push({ xau: 1, ten: 'Năm tuổi (Trị Thái Tuế)', ct: 'Năm tuổi: nhiều thay đổi, nên chủ động, thận trọng việc lớn, khám sức khỏe định kỳ.' });
    else if (LUC_XUNG[yc.chi] === hs.chi) muc.push({ xau: 1, ten: 'Xung Thái Tuế', ct: 'Năm xung tuổi: hạn chế quyết định lớn bốc đồng, cẩn thận đi lại.' });
    else if (LUC_HAI[yc.chi] === hs.chi) muc.push({ xau: 1, ten: 'Hại Thái Tuế', ct: 'Năm hại tuổi: dễ gặp hiểu lầm, nên mềm mỏng trong quan hệ.' });
    else if (LUC_HOP[yc.chi] === hs.chi || isTamHop(yc.chi, hs.chi)) muc.push({ xau: 0, ten: 'Hợp Thái Tuế', ct: 'Năm hợp tuổi: thuận lợi để mở rộng công việc.' });
    if (yc.chi !== hs.chi && LUC_XUNG[yc.chi] !== hs.chi) {
      if (laHinh(yc.chi, hs.chi)) muc.push({ xau: 1, nhe: 1, ten: 'Hình Thái Tuế', ct: 'Ảnh hưởng nhẹ: dễ phiền vì giấy tờ, quy định; làm việc đúng thủ tục.' });
      if (LUC_PHA[yc.chi] === hs.chi) muc.push({ xau: 1, nhe: 1, ten: 'Phá Thái Tuế', ct: 'Ảnh hưởng nhẹ: kế hoạch dễ thay đổi giữa chừng, tiền bạc nên có dự phòng.' });
    }
    out.huongKy = huongKyNam(lunarYear);
    out.lamNhaTot = !out.kimLau && out.hoangOc.tot && !out.tamTai;
    return out;
  }

  // ================= Sự kiện riêng =================
  // ev: { ten, loai: 'am'|'duong', d, m, nhacTruoc }
  function suKienKhop(ev, y, m, d, al) {
    if (ev.loai === 'duong') {
      if (ev.d === d && ev.m === m) return true;
      return ev.d === 29 && ev.m === 2 && m === 3 && d === 1 && !validDate(y, 2, 29); // 29/2 năm không nhuận → 1/3
    }
    if (al.leap || ev.m !== al.m) return false;
    if (ev.d === al.d) return true;
    if (ev.d === 30 && al.d === 29) { var n = addDays(y, m, d, 1); return solarToLunar(n.d, n.m, n.y).d === 1; } // tháng thiếu
    return false;
  }
  function suKienTrongNgay(list, y, m, d) {
    if (!list || !list.length) return [];
    var al = solarToLunar(d, m, y);
    return list.filter(function (ev) { return suKienKhop(ev, y, m, d, al); });
  }
  // Danh sách sự kiện trong n ngày tới (kể cả hôm nay)
  function suKienSapToi(list, y, m, d, n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var t = addDays(y, m, d, i);
      suKienTrongNgay(list, t.y, t.m, t.d).forEach(function (ev) { out.push({ ev: ev, ngay: t, conLai: i }); });
    }
    return out;
  }

  // Quan hệ can và chi của ngày (Bảo, Nghĩa, Chế, Phạt, Chuyên)
  var CHI_HANH = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];
  function ngayNghia(can, chi) {
    var a = CAN_HANH[can], b = CHI_HANH[chi];
    return SINH[a] === b ? 'Bảo nhật (can sinh chi, tốt)' : SINH[b] === a ? 'Nghĩa nhật (chi sinh can, tốt)' : a === b ? 'Chuyên nhật (can chi cùng hành, trung bình)' :
      KHAC[a] === b ? 'Chế nhật (can khắc chi, trung bình)' : 'Phạt nhật (chi khắc can, xấu)';
  }

  // ================= Thông tin 1 ngày =================
  function dayInfo(y, m, d, profile) {
    var jd = jdFromDate(d, m, y), dow = mod(jd + 1, 7);
    var al = solarToLunar(d, m, y), dc = dayCanChi(jd), yc = yearCanChi(al.y), tt = thangTiet(jd);
    var kAm = al.m - 1, chiAm = mod(al.m + 1, 12), canAm = mod(yc.can * 2 + 1 + al.m, 10); // tháng âm lịch
    var trucO = TRUC[mod(dc.chi - tt.chi, 12)];
    var tuO = TU[mod(TU_ANCHOR_IDX + (jd - TU_ANCHOR_JD), 28)];
    var than = THAN12[mod(dc.chi - THANH_LONG_START[chiAm], 12)], hoangDao = !!THAN_HOANG[than];
    var na = napAm(dc.can, dc.chi), ccTen = nameCC(dc);
    var gioHD = GIO_HD[dc.chi], gio = [];
    for (var g = 0; g < 12; g++) gio.push({ chi: CHI[g], idx: g, range: GIO_RANGE[g], tot: gioHD.indexOf(g) >= 0, ten: CAN[mod(dc.can * 2 + g, 10)] + ' ' + CHI[g],
      than: THAN12[mod(g - THANH_LONG_START[dc.chi], 12)], ltp: gioLTP(al.m, al.d, g), xungTuoi: false });

    var tiet = TIET[Math.floor(tt.deg / 15) % 24];
    var tiNay = tietIndexAt(jd), tiMai = tietIndexAt(jd + 1), tiMot = tietIndexAt(jd + 2);
    var tietMoi = tiNay !== tiMai ? TIET[tiMai] : null;
    var mai = tiMai !== tiMot ? tiMot : -1; // tiết bắt đầu vào ngày mai
    var tuLy = [0, 6, 12, 18].indexOf(mai) >= 0, tuTuyet = [3, 9, 15, 21].indexOf(mai) >= 0;

    // ----- Sao tốt / xấu -----
    var saoTot = [], saoXau = [], ngayKy = [], nhom = tamHopGroup(chiAm), mua = Math.floor(kAm / 3);
    function khopCC(code) { var t = code[0], v = +code.slice(1); return t === 'c' ? dc.can === v : dc.chi === v; }
    if (khopCC(THIEN_DUC[kAm])) saoTot.push({ ten: 'Thiên Đức', ct: 'tốt mọi việc', diem: 6 });
    if (khopCC(THIEN_DUC_HOP[kAm])) saoTot.push({ ten: 'Thiên Đức hợp', ct: 'tốt mọi việc', diem: 4 });
    var ndIdx = [2, 1, 0, 3][nhom]; // map nhóm TAM_HOP sang thứ tự NGUYET_DUC (Dần Ngọ Tuất, Hợi Mão Mùi, Thân Tý Thìn, Tỵ Dậu Sửu)
    if (dc.can === NGUYET_DUC[ndIdx]) saoTot.push({ ten: 'Nguyệt Đức', ct: 'tốt mọi việc', diem: 6 });
    if (dc.can === NGUYET_DUC_HOP[ndIdx]) saoTot.push({ ten: 'Nguyệt Đức hợp', ct: 'tốt mọi việc, kỵ kiện tụng', diem: 4 });
    if (THIEN_AN.indexOf(ccTen) >= 0) saoTot.push({ ten: 'Thiên Ân', ct: 'tốt mọi việc', diem: 5 });
    if (dc.chi === (kAm + 10) % 12) saoTot.push({ ten: 'Thiên Hỷ', ct: 'tốt mọi việc, nhất là cưới hỏi', diem: 3, nen: ['cuoi'] });
    if (dc.chi === kAm % 12) saoTot.push({ ten: 'Sinh Khí', ct: 'tốt mọi việc, nhất là làm nhà, trồng cây', diem: 3, nen: ['dongtho', 'trongtrot'] });
    if (MAU_THUONG[mua].indexOf(dc.chi) >= 0) saoTot.push({ ten: 'Mẫu Thương', ct: 'tốt cầu tài, khai trương', diem: 3, nen: ['cautai', 'khaitruong'] });
    if (isTamHop(dc.chi, chiAm)) saoTot.push({ ten: 'Tam Hợp', ct: 'ngày tam hợp với tháng, tốt mọi việc', diem: 3 });
    if (LUC_HOP[chiAm] === dc.chi) saoTot.push({ ten: 'Lục Hợp', ct: 'ngày lục hợp với tháng, tốt mọi việc', diem: 3 });
    if (al.m !== 5 && al.m !== 11 && dc.can === THIEN_XA[mua][0] && dc.chi === THIEN_XA[mua][1]) saoTot.push({ ten: 'Thiên Xá', ct: 'tốt cho cúng lễ, giải oan; không nên động thổ', diem: 5, nen: ['cungle'], nhe: ['dongtho'] });
    if (dc.chi === DICH_MA[nhom]) saoTot.push({ ten: 'Dịch Mã', ct: 'tốt xuất hành, di chuyển', diem: 3, nen: ['xuathanh'] });

    if (dc.chi === mod(5 + 7 * kAm, 12)) saoXau.push({ ten: 'Thiên Cương', ct: 'xấu mọi việc', diem: -6 });
    if (dc.chi === mod(11 + 7 * kAm, 12)) saoXau.push({ ten: 'Hà Khôi', ct: 'xấu mọi việc, kỵ làm nhà', diem: -6, ky: ['dongtho'] });
    if (dc.chi === VANG_VONG[kAm]) saoXau.push({ ten: 'Vãng Vong', ct: 'kỵ xuất hành, cưới hỏi, cầu tài, động thổ', diem: -4, ky: ['xuathanh', 'cuoi', 'cautai', 'dongtho'] });
    if (dc.chi === KIEP_SAT[nhom]) saoXau.push({ ten: 'Kiếp Sát', ct: 'kỵ xuất hành, cưới hỏi, an táng, xây dựng', diem: -4, ky: ['xuathanh', 'cuoi', 'antang', 'dongtho'] });
    if (dc.chi === TAI_SAT[nhom]) saoXau.push({ ten: 'Tai Sát', ct: 'xấu mọi việc', diem: -4 });
    if (dc.chi === NGUYET_SAT[nhom]) saoXau.push({ ten: 'Nguyệt Sát', ct: 'kỵ cưới hỏi, khai trương', diem: -4, ky: ['cuoi', 'khaitruong'] });
    if (HOANG_VU[mua].indexOf(dc.chi) >= 0) saoXau.push({ ten: 'Hoang Vu', ct: 'xấu mọi việc', diem: -4 });
    SAO_THEM.forEach(function (x) {
      var trung = x.can ? x.can[kAm] === dc.can : x.chi ? x.chi[kAm] === dc.chi : x.canMua ? x.canMua[mua].indexOf(dc.can) >= 0 : x.chiMua[mua].indexOf(dc.chi) >= 0;
      if (trung) (x.diem > 0 || (x.nen && !x.ky) ? saoTot : saoXau).push({ ten: x.ten, ct: x.ct, diem: x.diem, nen: x.nen, ky: x.ky, nhe: x.nhe });
    });

    // ----- Ngày kỵ -----
    if ([3, 7, 13, 18, 22, 27].indexOf(al.d) >= 0) ngayKy.push({ ten: 'Tam Nương', ct: 'kỵ khởi sự, cưới hỏi, xuất hành', diem: -6, ky: ['cuoi', 'xuathanh', 'khaitruong'] });
    if ([5, 14, 23].indexOf(al.d) >= 0) ngayKy.push({ ten: 'Nguyệt Kỵ', ct: 'kỵ đi xa, khởi sự', diem: -6, ky: ['xuathanh'] });
    if (!al.leap && DUONG_CONG[al.d + '/' + al.m]) ngayKy.push({ ten: 'Dương Công Kỵ Nhật', ct: 'đại kỵ mọi việc lớn', diem: -12, ky: ['cuoi', 'khaitruong', 'dongtho', 'nhaptrach', 'xuathanh', 'kyket'] });
    if (dc.chi === SAT_CHU[al.m - 1]) ngayKy.push({ ten: 'Sát Chủ', ct: 'xấu mọi việc, kỵ làm nhà, cưới hỏi', diem: -8, ky: ['dongtho', 'cuoi', 'nhaptrach'] });
    else if (dc.chi === SAT_CHU_KHAC[al.m]) ngayKy.push({ ten: 'Sát Chủ (dị bản)', ct: 'sách Ngọc Hạp Chánh Tông ghi là ngày Sát Chủ, phần lớn lịch khác không ghi', diem: -3, nhe: ['dongtho', 'cuoi', 'nhaptrach'] });
    if (dc.chi === THO_TU[al.m - 1]) ngayKy.push({ ten: 'Thọ Tử', ct: 'xấu mọi việc trừ săn bắn', diem: -8, ky: ['cuoi', 'khaitruong', 'dongtho', 'xuathanh', 'nhaptrach'] });
    if (tuLy) ngayKy.push({ ten: 'Tứ Ly', ct: 'trước ngày phân/chí, kỵ khởi sự', diem: -8, ky: ['cuoi', 'xuathanh', 'khaitruong'] });
    if (tuTuyet) ngayKy.push({ ten: 'Tứ Tuyệt', ct: 'trước ngày lập xuân/hạ/thu/đông, kỵ khởi sự', diem: -8, ky: ['cuoi', 'xuathanh', 'khaitruong'] });

    var nx = jdToDate(jd + 1), mai1 = solarToLunar(nx.d, nx.m, nx.y);
    if (mai1.d === 1) ngayKy.push({ ten: 'Nguyệt Tận', ct: 'ngày cuối tháng âm, không nên khởi sự việc lớn', diem: -2, nhe: ['cuoi', 'khaitruong', 'xuathanh'] });

    // ----- Nên / kỵ (kỵ thắng nên). luuY: việc nên cân nhắc và sao gây ra -----
    var kySet = {}, nenSet = {};
    function addAll(set, arr) { (arr || []).forEach(function (k) { set[k] = 1; }); }
    addAll(nenSet, trucO.nen); addAll(nenSet, tuO.nen); saoTot.forEach(function (s) { addAll(nenSet, s.nen); });
    addAll(kySet, trucO.ky); addAll(kySet, tuO.ky);
    saoXau.concat(ngayKy).forEach(function (s) { addAll(kySet, s.ky); });
    var luuY = {}; saoTot.concat(saoXau, ngayKy).forEach(function (s) { (s.nhe || []).forEach(function (k) { (luuY[k] = luuY[k] || []).push(s.ten); }); });
    if (BANH_TO_KY_CAN[dc.can]) kySet[BANH_TO_KY_CAN[dc.can]] = 1;
    if (BANH_TO_KY_CHI[dc.chi]) kySet[BANH_TO_KY_CHI[dc.chi]] = 1;
    var tuoiXung = tuoiXungNgay(dc);

    // ----- Sự kiện -----
    var sk = [], laDauNam = al.d === 1 && al.m === 1 && !al.leap;
    if (!al.leap && SU_KIEN[al.d + '/' + al.m]) sk.push({ loai: 'le', ten: SU_KIEN[al.d + '/' + al.m] });
    var ld = leDuong(y, m, d); if (ld) sk.push({ loai: 'le', ten: ld });
    if (tietMoi === 'Thanh minh') sk.push({ loai: 'le', ten: 'Tết Thanh minh (tảo mộ)' });
    if (mai1.d === 1 && mai1.m === 1 && !mai1.leap) sk.push({ loai: 'le', ten: 'Giao thừa' });
    if (al.d === 1 && !laDauNam) sk.push({ loai: 'dauThang', ten: 'Mùng 1 âm lịch' });
    if (al.d === 15) sk.push({ loai: 'ram', ten: 'Rằm (15 âm lịch)' });

    // ----- Điểm chung -----
    var ct = [];
    ct.push({ ten: 'Trực ' + trucO.ten, diem: trucO.loai > 0 ? 10 : trucO.loai < 0 ? (trucO.ten === 'Phá' ? -18 : -14) : 0 });
    ct.push({ ten: 'Sao ' + tuO.ten + (tuO.tot ? ' (tốt)' : ' (xấu)'), diem: tuO.tot ? 6 : -6 });
    ct.push({ ten: than + (hoangDao ? ' Hoàng đạo' : ' Hắc đạo'), diem: hoangDao ? 8 : -8 });
    saoTot.concat(saoXau, ngayKy).forEach(function (s) { if (s.diem) ct.push({ ten: s.ten, diem: s.diem }); });
    var chung = 50; ct.forEach(function (x) { chung += x.diem; });
    if (trucO.ten === 'Phá') chung = Math.min(chung, 50);
    if (ngayKy.some(function (x) { return x.ten === 'Dương Công Kỵ Nhật'; })) chung = Math.min(chung, 40);
    chung = clamp(chung);

    var info = {
      ngay: { y: y, m: m, d: d }, jd: jd, thu: THU[dow], thuIdx: dow,
      am: { d: al.d, m: al.m, y: al.y, leap: al.leap, namCanChi: CAN[yc.can] + ' ' + CHI[yc.chi], conGiap: CON_GIAP[yc.chi] },
      canChi: { ngay: ccTen, thang: CAN[canAm] + ' ' + CHI[chiAm], thangTiet: CAN[tt.can] + ' ' + CHI[tt.chi], nam: CAN[yc.can] + ' ' + CHI[yc.chi] },
      canNgay: dc.can, chiNgay: dc.chi, chiThang: chiAm, chiThangTiet: tt.chi, ngayNghia: ngayNghia(dc.can, dc.chi), napAmNgay: na, tiet: tiet, tietMoi: tietMoi,
      truc: trucO.ten, trucLoai: trucO.loai, tu: tuO.ten, tuTot: !!tuO.tot, than: than, hoangDao: hoangDao, gio: gio,
      saoTot: saoTot, saoXau: saoXau, ngayKy: ngayKy,
      tamNuong: ngayKy.some(function (x) { return x.ten === 'Tam Nương'; }), nguyetKy: ngayKy.some(function (x) { return x.ten === 'Nguyệt Kỵ'; }),
      banhTo: { can: BANH_TO_CAN[dc.can], chi: BANH_TO_CHI[dc.chi] },
      huong: huongNgay(dc.can, dc.chi), luuY: luuY,
      tuoiXung: tuoiXung.map(function (t) { return t.ten; }),
      suKien: sk, laDauNam: laDauNam,
      diemChung: chung, chiTietDiem: ct
    };

    // ----- Theo tuổi -----
    var hs = hoSo(profile), diem = chung;
    if (hs) {
      var cr = chiRelation(dc.chi, hs.chi), cn = canRelation(dc.can, hs.can), hr = hanhRelation(na.hanh, hs.napAm.hanh);
      var biXung = tuoiXung.some(function (t) { return t.can === hs.can && t.chi === hs.chi; });
      var pt = [{ ten: cr.ten + ' với tuổi', diem: biXung ? -18 : cr.diem }, { ten: cn.ten, diem: cn.diem }, { ten: hr.ten, diem: hr.diem }];
      pt.forEach(function (x) { diem += x.diem; });
      if (biXung || cr.k === 'xung') { ['cuoi', 'khaitruong', 'kyket', 'xuathanh', 'dongtho', 'nhaptrach'].forEach(function (k) { kySet[k] = 1; }); }
      info.chiTietTuoi = pt;
      info.tuoi = {
        ten: hs.tuoi, conGiap: hs.conGiap, menh: hs.napAm.ten, hanhMenh: hs.napAm.hanh, chi: cr, can: cn, hanh: hr, biXung: biXung,
        loiKhuyen: biXung ? 'Ngày xung khắc mạnh với tuổi ' + hs.tuoi + ' (địa chi xung, nạp âm khắc): tránh việc lớn, ký kết, đi xa; giữ bình tĩnh.' :
          cr.k === 'xung' ? 'Ngày xung tuổi ' + hs.tuoi + ': tránh quyết định lớn, ký kết, đi xa; giữ bình tĩnh khi giao tiếp.' :
            cr.k === 'hai' ? 'Ngày tương hại với tuổi ' + hs.tuoi + ': dễ hiểu lầm, cân nhắc lời nói.' :
              (cr.k === 'hop' || cr.k === 'tamhop') ? 'Ngày ' + cr.ten.toLowerCase() + ' với tuổi ' + hs.tuoi + ': thuận cho gặp gỡ, hợp tác, việc cần người giúp.' :
                hr.k === 'khac' ? 'Ngày khắc mệnh ' + hs.napAm.hanh + ': làm việc chắc chắn, tránh nóng vội.' :
                  hr.k === 'sinh' ? 'Ngày sinh mệnh ' + hs.napAm.hanh + ': thuận để bắt đầu việc cần sức bền.' : 'Ngày không xung khắc rõ với tuổi của bạn.'
      };
      info.sinhNhat = [];
      if (hs.d === d && hs.m === m) info.sinhNhat.push('Sinh nhật dương lịch' + (hs.ten ? ' của ' + hs.ten : ''));
      if (hs.amLich.d === al.d && hs.amLich.m === al.m && !al.leap) info.sinhNhat.push('Sinh nhật âm lịch' + (hs.ten ? ' của ' + hs.ten : ''));
      info.vanNam = vanNam(hs, al.y);
      gio.forEach(function (x) { x.xungTuoi = LUC_XUNG[x.idx] === hs.chi; });
      info.hoSo = { ten: hs.ten, gioiTinh: hs.gioiTinh, tuoi: hs.tuoi, conGiap: hs.conGiap, menh: hs.napAm.ten, hanh: hs.napAm.hanh, gio: hs.gio >= 0 ? CHI[hs.gio] : null, amLich: hs.amLich, cung: hs.cung };
      diem = clamp(diem);
    }
    info.diem = diem;
    info.xepLoai = xepLoai(diem); info.xepLoaiChung = xepLoai(chung);
    Object.keys(kySet).forEach(function (k) { delete nenSet[k]; });
    info.nenKeys = Object.keys(nenSet); info.kyKeys = Object.keys(kySet);
    info.nen = info.nenKeys.map(function (k) { return VIEC[k]; });
    info.ky = info.kyKeys.map(function (k) { return VIEC[k]; });
    info.khuyen = diem < 45 ? 'Hoãn việc lớn sang ngày khác nếu được; ưu tiên việc thường ngày.' :
      diem >= 72 ? 'Ngày thuận lợi: nên tranh thủ việc quan trọng đã chuẩn bị sẵn.' :
      diem >= 60 ? 'Ngày tốt: làm được việc quan trọng, nên chọn thêm giờ hoàng đạo và tránh các việc ngày kỵ.' : 'Ngày bình thường: làm việc đều đặn, chọn giờ hoàng đạo cho việc cần may mắn.';
    info.lyDo = ct.concat(info.chiTietTuoi || []).map(function (x) { return x.ten + ' (' + (x.diem > 0 ? '+' : '') + x.diem + ')'; });
    return info;
  }
  function clamp(x) { return Math.max(5, Math.min(98, Math.round(x))); }
  function xepLoai(diem) { return diem >= 72 ? 'Rất tốt' : diem >= 60 ? 'Tốt' : diem >= 45 ? 'Bình thường' : diem >= 32 ? 'Nên thận trọng' : 'Xấu'; }

  // ================= Chọn ngày tốt =================
  // Trả về các ngày phù hợp việc `viec` trong n ngày từ (y,m,d), sắp theo điểm giảm dần.
  function chonNgay(viec, y, m, d, n, profile, gioiHan) {
    if (!VIEC[viec]) throw new Error('Việc không hợp lệ');
    var out = [];
    for (var i = 0; i < n; i++) {
      var t = addDays(y, m, d, i), x = dayInfo(t.y, t.m, t.d, profile);
      if (x.kyKeys.indexOf(viec) >= 0) continue;
      if (x.tuoi && (x.tuoi.biXung || x.tuoi.chi.k === 'xung')) continue;
      if (x.trucLoai < 0) continue;
      var phuHop = x.nenKeys.indexOf(viec) >= 0;
      var canNhac = x.luuY[viec] || [], s = x.diem + (phuHop ? 6 : 0) + (x.hoangDao ? 2 : 0) - 5 * canNhac.length;
      if (s < 55) continue;
      out.push({ ngay: t, info: x, diemViec: Math.min(99, s), phuHop: phuHop, canNhac: canNhac });
    }
    out.sort(function (a, b) { return b.diemViec - a.diemViec || a.info.jd - b.info.jd; });
    return out.slice(0, gioiHan || 10);
  }
  // Cảnh báo năm cho việc lớn (Kim Lâu, Hoang ốc, Tam tai)
  function canhBaoNamViec(viec, profile, lunarYear) {
    var hs = hoSo(profile); if (!hs) return [];
    var v = vanNam(hs, lunarYear), out = [];
    if ((viec === 'cuoi' || viec === 'dongtho') && v.kimLau) out.push('Năm âm ' + lunarYear + ' bạn phạm ' + v.kimLau + '.');
    if (viec === 'dongtho' && !v.hoangOc.tot) out.push('Năm âm ' + lunarYear + ' bạn phạm Hoang ốc (' + v.hoangOc.ten + ').');
    if ((viec === 'dongtho' || viec === 'khaitruong') && v.tamTai) out.push('Năm âm ' + lunarYear + ' bạn gặp Tam Tai.');
    return out;
  }

  return {
    tietKhi: tietKhi, hanNam: hanNam, huongKyNam: huongKyNam, hoangKinh: hoangKinh, solarToLunar: solarToLunar, jdFromDate: jdFromDate, jdToDate: jdToDate, dayInfo: dayInfo, hoSo: hoSo, vanNam: vanNam,
    chonNgay: chonNgay, canhBaoNamViec: canhBaoNamViec, suKienTrongNgay: suKienTrongNgay, suKienSapToi: suKienSapToi,
    todayVN: todayVN, gioChiIndex: gioChiIndex, addDays: addDays, pad: pad, validDate: validDate, cungMenh: cungMenh,
    tuoiXungNgay: tuoiXungNgay, napAm: napAm, yearCanChi: yearCanChi, dayCanChi: dayCanChi, mod: mod,
    chiRelation: chiRelation, canRelation: canRelation, hanhRelation: hanhRelation,
    CAN: CAN, CHI: CHI, CON_GIAP: CON_GIAP, GIO_RANGE: GIO_RANGE, VIEC: VIEC, VIEC_CHON: VIEC_CHON, NAP_AM: NAP_AM, CAN_HANH: CAN_HANH
  };
});
