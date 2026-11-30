/* laso.js - Lập lá số tử vi cơ bản (Bắc phái phổ thông): 12 cung, Mệnh/Thân, Cục, 14 chính tinh,
 * phụ tinh chính (Lộc Tồn, Kình Dương, Đà La, Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Thiên Khôi, Thiên Việt, Địa Không, Địa Kiếp),
 * Tứ Hóa theo can năm, Đại vận, Tiểu hạn. Chưa xét miếu/vượng/hãm và các sao nhỏ. Cần lich-core.js.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./lich-core.js'));
  else root.LaSo = factory(root.LichCore);
})(typeof self !== 'undefined' ? self : this, function (LC) {
  'use strict';
  var mod = LC.mod, CAN = LC.CAN, CHI = LC.CHI;
  var CUNG = ['Mệnh', 'Phụ Mẫu', 'Phúc Đức', 'Điền Trạch', 'Quan Lộc', 'Nô Bộc', 'Thiên Di', 'Tật Ách', 'Tài Bạch', 'Tử Tức', 'Phu Thê', 'Huynh Đệ'];
  var CUC = { Thủy: [2, 'Thủy nhị cục'], Mộc: [3, 'Mộc tam cục'], Kim: [4, 'Kim tứ cục'], Thổ: [5, 'Thổ ngũ cục'], Hỏa: [6, 'Hỏa lục cục'] };
  var DAN_CAN = [2, 4, 6, 8, 0, 2, 4, 6, 8, 0]; // Ngũ hổ độn: can tại cung Dần theo can năm
  var LOC_TON = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
  var KHOI_VIET = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [3, 5], [3, 5]];
  // Tứ hóa: [Lộc, Quyền, Khoa, Kỵ] theo can năm (bản phổ biến ở Việt Nam; các trường phái khác nhau ở can Canh, Nhâm)
  var TU_HOA = [
    ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'], ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
    ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'], ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
    ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'], ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
    ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'], ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
    ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'], ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang']
  ];
  var HOA_TEN = ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];
  var CHINH_TINH_Y = {
    'Tử Vi': 'đế tinh: uy quyền, tự trọng, có khả năng lãnh đạo',
    'Thiên Cơ': 'mưu trí, linh hoạt, giỏi tính toán, hay thay đổi',
    'Thái Dương': 'quang minh, nhiệt tình, hướng ngoại, trọng danh dự',
    'Vũ Khúc': 'tài tinh: quyết đoán, giỏi quản lý tiền bạc, cứng rắn',
    'Thiên Đồng': 'phúc tinh: hiền hòa, thích an nhàn, dễ hòa đồng',
    'Liêm Trinh': 'cương trực, nguyên tắc, nhiều tham vọng',
    'Thiên Phủ': 'kho trời: ổn định, chắc chắn, giỏi giữ của',
    'Thái Âm': 'điền tài: tinh tế, kín đáo, tình cảm, tích lũy tốt',
    'Tham Lang': 'đa tài, giỏi giao tế, nhiều ham muốn, thích hưởng thụ',
    'Cự Môn': 'ám tinh: giỏi ăn nói, lý luận, dễ thị phi',
    'Thiên Tướng': 'ấn tinh: chính trực, trọng nghĩa, hay giúp người',
    'Thiên Lương': 'ấm tinh: nhân hậu, chín chắn, che chở người khác',
    'Thất Sát': 'tướng tinh: dũng cảm, quyết liệt, thích mạo hiểm',
    'Phá Quân': 'hao tinh: dám phá cũ làm mới, thay đổi mạnh'
  };

  function napAmHanh(can, chi) { return LC.napAm(can, chi).hanh; }

  // hs: kết quả LC.hoSo(profile) (cần gio >= 0 và gioiTinh)
  function lapLaSo(profile, namXem) {
    var hs = LC.hoSo(profile);
    if (!hs) throw new Error('Thiếu ngày sinh hợp lệ');
    if (hs.gio < 0) throw new Error('Cần giờ sinh để lập lá số');
    if (!hs.gioiTinh) throw new Error('Cần giới tính để lập lá số');
    var d = hs.amLich.d, m = hs.amLich.m, h = hs.gio, canNam = hs.can, chiNam = hs.chi;
    var duong = canNam % 2 === 0, thuan = (duong && hs.gioiTinh === 'nam') || (!duong && hs.gioiTinh === 'nu');

    var menh = mod(2 + (m - 1) - h, 12), than = mod(2 + (m - 1) + h, 12);
    function canCung(c) { return mod(DAN_CAN[canNam] + (c - 2), 10); }
    var cucInfo = CUC[napAmHanh(canCung(menh), menh)], cuc = cucInfo[0];

    // Tử Vi
    var x = 0; while ((d + x) % cuc !== 0) x++;
    var q = (d + x) / cuc, tuVi = mod(2 + q - 1 + (x % 2 === 1 ? -x : x), 12);
    var thienPhu = mod(16 - tuVi, 12);
    var sao = {}; // chi -> [{ten, loai}]
    for (var i = 0; i < 12; i++) sao[i] = [];
    function dat(ten, c, loai) { sao[mod(c, 12)].push({ ten: ten, loai: loai }); }
    [['Tử Vi', 0], ['Thiên Cơ', -1], ['Thái Dương', -3], ['Vũ Khúc', -4], ['Thiên Đồng', -5], ['Liêm Trinh', -8]].forEach(function (s) { dat(s[0], tuVi + s[1], 'chinh'); });
    [['Thiên Phủ', 0], ['Thái Âm', 1], ['Tham Lang', 2], ['Cự Môn', 3], ['Thiên Tướng', 4], ['Thiên Lương', 5], ['Thất Sát', 6], ['Phá Quân', 10]].forEach(function (s) { dat(s[0], thienPhu + s[1], 'chinh'); });

    var loc = LOC_TON[canNam];
    dat('Lộc Tồn', loc, 'cat'); dat('Kình Dương', loc + 1, 'sat'); dat('Đà La', loc - 1, 'sat');
    dat('Văn Xương', 10 - h, 'cat'); dat('Văn Khúc', 4 + h, 'cat');
    dat('Tả Phù', 4 + (m - 1), 'cat'); dat('Hữu Bật', 10 - (m - 1), 'cat');
    dat('Thiên Khôi', KHOI_VIET[canNam][0], 'cat'); dat('Thiên Việt', KHOI_VIET[canNam][1], 'cat');
    dat('Địa Kiếp', 11 + h, 'sat'); dat('Địa Không', 11 - h, 'sat');

    // Tứ hóa: gắn nhãn vào sao tương ứng
    TU_HOA[canNam].forEach(function (tenSao, k) {
      for (var c = 0; c < 12; c++) sao[c].forEach(function (s) { if (s.ten === tenSao) s.hoa = HOA_TEN[k]; });
    });

    var namAm = namXem || LC.solarToLunar(LC.todayVN().d, LC.todayVN().m, LC.todayVN().y).y;
    var tuoiMu = namAm - hs.amLich.y + 1;
    // Tiểu hạn: khởi theo nhóm tam hợp của chi năm sinh; nam thuận, nữ nghịch
    var startTH = { 0: 10, 4: 10, 8: 10, 2: 4, 6: 4, 10: 4, 5: 7, 9: 7, 1: 7, 11: 1, 3: 1, 7: 1 }[chiNam];
    var tieuHan = mod(startTH + (hs.gioiTinh === 'nam' ? 1 : -1) * (tuoiMu - 1), 12);

    var cung = [];
    for (var j = 0; j < 12; j++) {
      var c = mod(menh + j, 12), daiVanTu = cuc + 10 * (thuan ? j : mod(12 - j, 12));
      cung.push({
        chi: c, chiTen: CHI[c], can: CAN[canCung(c)], ten: CUNG[j], laThan: c === than,
        sao: sao[c], daiVan: [daiVanTu, daiVanTu + 9], tieuHan: c === tieuHan
      });
    }
    // Từ Mệnh đi thuận: Mệnh, Phụ Mẫu, Phúc Đức, ... Huynh Đệ (Mệnh - 1)
    var dvHienTai = null;
    cung.forEach(function (x) { if (tuoiMu >= x.daiVan[0] && tuoiMu <= x.daiVan[1]) dvHienTai = x; });
    var cungMenh = cung[0];
    var chinhMenh = cungMenh.sao.filter(function (s) { return s.loai === 'chinh'; }).map(function (s) { return s.ten; });
    var menhVoChinhDieu = !chinhMenh.length;
    var nhanXet = [];
    if (menhVoChinhDieu) {
      var xung = cung[6].sao.filter(function (s) { return s.loai === 'chinh'; }).map(function (s) { return s.ten; });
      nhanXet.push('Mệnh vô chính diệu, mượn chính tinh cung Thiên Di (' + (xung.join(', ') || 'không có') + ') để luận.');
      chinhMenh = xung;
    }
    chinhMenh.forEach(function (t) { if (CHINH_TINH_Y[t]) nhanXet.push(t + ': ' + CHINH_TINH_Y[t] + '.'); });
    var hanhMenh = hs.napAm.hanh, hanhCuc = Object.keys(CUC).filter(function (k) { return CUC[k][0] === cuc; })[0];
    var quanHe = hanhMenh === hanhCuc ? 'Mệnh và Cục cùng hành (bình hòa).' :
      ({ Mộc: 'Hỏa', Hỏa: 'Thổ', Thổ: 'Kim', Kim: 'Thủy', Thủy: 'Mộc' }[hanhCuc] === hanhMenh) ? 'Cục sinh Mệnh: thuận lợi, được hỗ trợ.' :
        ({ Mộc: 'Thổ', Thổ: 'Thủy', Thủy: 'Hỏa', Hỏa: 'Kim', Kim: 'Mộc' }[hanhCuc] === hanhMenh) ? 'Cục khắc Mệnh: phải nỗ lực nhiều hơn.' :
          ({ Mộc: 'Hỏa', Hỏa: 'Thổ', Thổ: 'Kim', Kim: 'Thủy', Thủy: 'Mộc' }[hanhMenh] === hanhCuc) ? 'Mệnh sinh Cục: hay lo cho người khác, hao sức.' : 'Mệnh khắc Cục: tự lập, chủ động.';
    nhanXet.push(quanHe);

    return {
      hoSo: hs, amDuong: (duong ? 'Dương ' : 'Âm ') + (hs.gioiTinh === 'nam' ? 'nam' : 'nữ'), thuan: thuan,
      menh: { chi: menh, ten: CHI[menh] }, than: { chi: than, ten: CHI[than], cung: cung.filter(function (x) { return x.laThan; })[0].ten },
      cuc: cucInfo[1], cung: cung, namXem: namAm, tuoiMu: tuoiMu,
      daiVanHienTai: dvHienTai ? { cung: dvHienTai.ten, chi: dvHienTai.chiTen, tu: dvHienTai.daiVan[0], den: dvHienTai.daiVan[1] } : null,
      tieuHan: { chi: CHI[tieuHan], cung: cung.filter(function (x) { return x.chi === tieuHan; })[0].ten },
      nhanXet: nhanXet,
      tuHoa: TU_HOA[canNam].map(function (t, k) { return HOA_TEN[k] + ': ' + t; })
    };
  }
  return { lapLaSo: lapLaSo, CUNG: CUNG, CHINH_TINH_Y: CHINH_TINH_Y };
});
