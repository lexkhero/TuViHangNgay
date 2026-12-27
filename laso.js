/* laso.js - Lập lá số tử vi cơ bản (Bắc phái phổ thông): 12 cung, Mệnh/Thân, Cục, 14 chính tinh,
 * lục cát, lục sát, Lộc Tồn, các phụ tinh thường dùng, độ sáng (miếu, vượng, đắc, bình, hãm), Tuần, Triệt, vòng Tràng Sinh,
 * Tứ Hóa theo can năm, Đại vận, Tiểu hạn. Theo cách an sao phổ biến ở Việt Nam. Cần lich-core.js.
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
  var KHOI_VIET = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [6, 2], [6, 2], [3, 5], [3, 5]]; // can Canh: bản phổ biến ở Việt Nam là Ngọ, Dần; có sách ghi Sửu, Mùi
  // Tứ hóa: [Lộc, Quyền, Khoa, Kỵ] theo can năm (bản phổ biến ở Việt Nam; các trường phái khác nhau ở can Canh, Nhâm)
  var TU_HOA = [
    ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'], ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
    ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'], ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
    ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'], ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
    ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'], ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
    ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'], ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang']
  ];
  // Độ sáng theo 12 cung từ Tý đến Hợi: M miếu, V vượng, D đắc, B bình hòa, H hãm
  var SANG = {
    'Tử Vi': 'BDMBVMMDMBVB', 'Liêm Trinh': 'VDVHMHVDVHMH', 'Thiên Đồng': 'VHMDHDHHMHHD', 'Vũ Khúc': 'VMVDMHVMVDMH', 'Thái Dương': 'HDVVVMMDHHHH', 'Thiên Cơ': 'DDHMMVDDVMMH',
    'Thiên Phủ': 'MBMBVDMDMBVD', 'Thái Âm': 'VDHHHHHDVMMM', 'Tham Lang': 'HMDHVHHMDHVH', 'Cự Môn': 'VHVMHHVHDMHD', 'Thiên Tướng': 'VDMHVDVDMHVD', 'Thiên Lương': 'VDVVMHMDVHMH',
    'Thất Sát': 'MDMHHVMDMHHV', 'Phá Quân': 'MVHHDHMVHHDH', 'Kình Dương': 'HDHHDHHDHHDH', 'Đà La': 'HDHHDHHDHHDH', 'Hỏa Tinh': 'HHDDDDDHHHHH', 'Linh Tinh': 'HHDDDDDHHHHH',
    'Địa Không': 'HHDHHDHHDHHD', 'Địa Kiếp': 'HHDHHDHHDHHD'
  };
  var SANG_TEN = { M: 'miếu địa', V: 'vượng địa', D: 'đắc địa', B: 'bình hòa', H: 'hãm địa' };
  var TRANG_SINH = ['Tràng Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'];
  var TRANG_SINH_KHOI = { 2: 8, 5: 8, 3: 11, 4: 5, 6: 2 }; // theo cục
  // theo nhóm tam hợp của chi năm: 0 Thân Tý Thìn, 1 Hợi Mão Mùi, 2 Dần Ngọ Tuất, 3 Tỵ Dậu Sửu
  var NHOM = [0, 3, 2, 1, 0, 3, 2, 1, 0, 3, 2, 1], HOA_KHOI = [2, 9, 1, 3], LINH_KHOI = [10, 10, 3, 10], THIEN_MA = [2, 5, 8, 11], DAO_HOA = [9, 0, 3, 6];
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
    function canCung(c) { return mod(DAN_CAN[canNam] + mod(c - 2, 12), 10); } // đếm từ Dần đi thuận, Tý và Sửu là cung thứ 11, 12
    var cucInfo = CUC[napAmHanh(canCung(menh), menh)], cuc = cucInfo[0];

    // Tử Vi
    var x = 0; while ((d + x) % cuc !== 0) x++;
    var q = (d + x) / cuc, tuVi = mod(2 + q - 1 + (x % 2 === 1 ? -x : x), 12);
    var thienPhu = mod(16 - tuVi, 12);
    var sao = {}; // chi -> [{ten, loai}]
    for (var i = 0; i < 12; i++) sao[i] = [];
    function dat(ten, c, loai) { c = mod(c, 12); var g = SANG[ten] ? SANG[ten].charAt(c) : null; sao[c].push({ ten: ten, loai: loai, sang: g, sangTen: g ? SANG_TEN[g] : '' }); }
    [['Tử Vi', 0], ['Thiên Cơ', -1], ['Thái Dương', -3], ['Vũ Khúc', -4], ['Thiên Đồng', -5], ['Liêm Trinh', -8]].forEach(function (s) { dat(s[0], tuVi + s[1], 'chinh'); });
    [['Thiên Phủ', 0], ['Thái Âm', 1], ['Tham Lang', 2], ['Cự Môn', 3], ['Thiên Tướng', 4], ['Thiên Lương', 5], ['Thất Sát', 6], ['Phá Quân', 10]].forEach(function (s) { dat(s[0], thienPhu + s[1], 'chinh'); });

    var loc = LOC_TON[canNam];
    dat('Lộc Tồn', loc, 'cat'); dat('Kình Dương', loc + 1, 'sat'); dat('Đà La', loc - 1, 'sat');
    dat('Văn Xương', 10 - h, 'cat'); dat('Văn Khúc', 4 + h, 'cat');
    dat('Tả Phù', 4 + (m - 1), 'cat'); dat('Hữu Bật', 10 - (m - 1), 'cat');
    dat('Thiên Khôi', KHOI_VIET[canNam][0], 'cat'); dat('Thiên Việt', KHOI_VIET[canNam][1], 'cat');
    dat('Địa Kiếp', 11 + h, 'sat'); dat('Địa Không', 11 - h, 'sat');
    // Hỏa, Linh: dương nam âm nữ thì Hỏa đi thuận, Linh đi nghịch; âm nam dương nữ ngược lại
    var nh = NHOM[chiNam], ch = thuan ? 1 : -1;
    dat('Hỏa Tinh', HOA_KHOI[nh] + ch * h, 'sat'); dat('Linh Tinh', LINH_KHOI[nh] - ch * h, 'sat');
    // Phụ tinh nhỏ: nho+ là tốt, nho- là xấu
    dat('Thiên Mã', THIEN_MA[nh], 'nho+'); dat('Đào Hoa', DAO_HOA[nh], 'nho+'); dat('Hồng Loan', 3 - chiNam, 'nho+'); dat('Thiên Hỷ', 9 - chiNam, 'nho+');
    dat('Long Trì', 4 + chiNam, 'nho+'); dat('Phượng Các', 10 - chiNam, 'nho+');
    var mua = Math.floor(mod(chiNam - 2, 12) / 3); dat('Cô Thần', [5, 8, 11, 2][mua], 'nho-'); dat('Quả Tú', [1, 4, 7, 10][mua], 'nho-');
    dat('Thiên Hình', 9 + (m - 1), 'nho-'); dat('Thiên Riêu', 1 + (m - 1), 'nho-'); dat('Thiên Khốc', 6 - chiNam, 'nho-'); dat('Thiên Hư', 6 + chiNam, 'nho-');
    dat('Thái Tuế', chiNam, 'nho-'); dat('Tang Môn', chiNam + 2, 'nho-'); dat('Bạch Hổ', chiNam + 8, 'nho-');
    dat('Tiểu Hao', loc + ch * 3, 'nho-'); dat('Đại Hao', loc + ch * 9, 'nho-');
    // Tuần theo tuần giáp của năm sinh, Triệt theo can năm sinh
    var dauTuan = mod(chiNam - canNam, 12), tuan = [mod(dauTuan + 10, 12), mod(dauTuan + 11, 12)], triet = [[8, 9], [6, 7], [4, 5], [2, 3], [0, 1]][canNam % 5];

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
        tuan: tuan.indexOf(c) >= 0, triet: triet.indexOf(c) >= 0, trangSinh: TRANG_SINH[mod(ch * (c - TRANG_SINH_KHOI[cuc]), 12)],
        sao: sao[c], daiVan: [daiVanTu, daiVanTu + 9], tieuHan: c === tieuHan
      });
    }
    chamGoc(cung);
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
    var saoMenh = (menhVoChinhDieu ? cung[6] : cungMenh).sao;
    chinhMenh.forEach(function (t) { if (CHINH_TINH_Y[t]) nhanXet.push(t + ' (' + saoMenh.filter(function (s) { return s.ten === t; })[0].sangTen + '): ' + CHINH_TINH_Y[t] + '.'); });
    if (cungMenh.tuan || cungMenh.triet) nhanXet.push('Mệnh gặp ' + [cungMenh.tuan && 'Tuần', cungMenh.triet && 'Triệt'].filter(Boolean).join(', ') + ': đường đời thường khó ở nửa đầu, sao tốt và sao xấu đều giảm lực.');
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
  // ================= LUẬN GIẢI DỄ HIỂU =================
  // Ý nghĩa từng cung bằng lời thường
  var CUNG_Y = {
    'Mệnh': 'bản thân, tính cách, năng lực', 'Phụ Mẫu': 'cha mẹ, cấp trên, giấy tờ', 'Phúc Đức': 'phúc phần, dòng họ, đời sống tinh thần',
    'Điền Trạch': 'nhà cửa, đất đai', 'Quan Lộc': 'công việc, sự nghiệp', 'Nô Bộc': 'bạn bè, đồng nghiệp, cấp dưới',
    'Thiên Di': 'đi xa, ra ngoài xã hội', 'Tật Ách': 'sức khỏe', 'Tài Bạch': 'tiền bạc, thu nhập',
    'Tử Tức': 'con cái', 'Phu Thê': 'vợ chồng', 'Huynh Đệ': 'anh chị em'
  };
  // Lời nhận định theo mức: [cần lưu ý, bình thường, thuận lợi]
  var CUNG_LOI = {
    'Mệnh': ['dễ mệt mỏi, nóng vội; nên giữ sức và bình tĩnh trước việc lớn', 'bản thân ổn định, ít biến động', 'tự tin, có sức bật, được người khác tin tưởng'],
    'Phụ Mẫu': ['việc của cha mẹ, cấp trên hoặc giấy tờ có điều phải lo; kiểm tra kỹ hồ sơ', 'quan hệ với cha mẹ, cấp trên bình thường', 'được cha mẹ, cấp trên hỗ trợ; giấy tờ suôn sẻ'],
    'Phúc Đức': ['tinh thần dễ căng thẳng, việc họ hàng cần quan tâm', 'đời sống tinh thần ổn', 'tinh thần thoải mái, gặp nhiều may mắn'],
    'Điền Trạch': ['nhà đất dễ phát sinh sửa chữa hoặc tranh chấp; chưa nên mua bán lớn', 'nhà cửa ổn định', 'thuận mua sắm, sửa sang nhà cửa, đất đai'],
    'Quan Lộc': ['công việc áp lực, dễ va chạm với đồng nghiệp hoặc cấp trên', 'công việc đều đặn, không nhiều thay đổi', 'công việc thuận, dễ được ghi nhận, thăng tiến'],
    'Nô Bộc': ['bạn bè, cấp dưới dễ gây phiền; cẩn thận cho vay, bảo lãnh', 'quan hệ bạn bè, đồng nghiệp bình thường', 'được bạn bè, đồng nghiệp giúp đỡ'],
    'Thiên Di': ['đi lại, ra ngoài dễ gặp trở ngại; cẩn thận giao thông', 'đi lại bình thường', 'ra ngoài gặp may, thuận đi xa, mở rộng quan hệ'],
    'Tật Ách': ['sức khỏe cần chú ý; nên khám định kỳ, tránh làm quá sức', 'sức khỏe bình thường', 'sức khỏe tốt, ít bệnh vặt'],
    'Tài Bạch': ['tiền bạc dễ hao hụt; tránh đầu tư mạo hiểm, cho vay', 'thu chi cân bằng', 'tài chính thuận, dễ có thêm thu nhập'],
    'Tử Tức': ['con cái cần được quan tâm nhiều hơn', 'chuyện con cái bình thường', 'con cái ngoan, có tin vui về con'],
    'Phu Thê': ['vợ chồng dễ bất đồng; nên nhường nhịn, nói chuyện nhẹ nhàng', 'quan hệ vợ chồng ổn', 'vợ chồng hòa thuận, được bạn đời hỗ trợ'],
    'Huynh Đệ': ['anh chị em có việc phải lo hoặc dễ bất đồng', 'quan hệ anh chị em bình thường', 'anh chị em hỗ trợ nhau tốt']
  };
  var CUNG_NEN = {
    'Mệnh': 'chủ động thể hiện năng lực, nhận việc mới', 'Phụ Mẫu': 'làm giấy tờ, xin ý kiến cấp trên', 'Phúc Đức': 'lo việc họ, tu sửa mộ phần, nghỉ ngơi tinh thần',
    'Điền Trạch': 'mua bán, sửa sang nhà đất', 'Quan Lộc': 'xin thăng tiến, nhận dự án mới', 'Nô Bộc': 'mở rộng quan hệ, tuyển người',
    'Thiên Di': 'đi xa, công tác, mở rộng thị trường', 'Tật Ách': 'khám sức khỏe, bắt đầu tập luyện', 'Tài Bạch': 'tích lũy, tìm thêm nguồn thu, đầu tư có kế hoạch',
    'Tử Tức': 'dành thời gian cho con, lo việc học của con', 'Phu Thê': 'cùng bạn đời bàn việc lớn, đi chơi gia đình', 'Huynh Đệ': 'hợp tác, giúp đỡ anh chị em'
  };
  var CUNG_TRANH = {
    'Mệnh': 'nóng vội, ôm đồm quá nhiều việc', 'Phụ Mẫu': 'sơ suất giấy tờ, căng thẳng với cấp trên', 'Phúc Đức': 'suy nghĩ quá nhiều, bỏ bê việc họ',
    'Điền Trạch': 'mua bán nhà đất vội vàng, ký giấy tờ đất khi chưa rõ', 'Quan Lộc': 'va chạm với cấp trên, bỏ việc bốc đồng', 'Nô Bộc': 'cho vay, đứng ra bảo lãnh, tin người dễ dãi',
    'Thiên Di': 'đi đường xa ban đêm, chạy xe nhanh', 'Tật Ách': 'làm quá sức, chủ quan với bệnh vặt', 'Tài Bạch': 'đầu tư mạo hiểm, cho vay số tiền lớn',
    'Tử Tức': 'bỏ bê con cái', 'Phu Thê': 'to tiếng, tự quyết việc lớn một mình', 'Huynh Đệ': 'chung vốn với anh em khi chưa rõ ràng'
  };
  var SAO_NGAN = {
    'Tử Vi': 'uy tín, lãnh đạo', 'Thiên Cơ': 'mưu trí, hay thay đổi', 'Thái Dương': 'nhiệt tình, danh tiếng', 'Vũ Khúc': 'quyết đoán, giỏi quản lý tiền',
    'Thiên Đồng': 'hiền hòa, an nhàn', 'Liêm Trinh': 'nguyên tắc, tham vọng', 'Thiên Phủ': 'ổn định, giữ của', 'Thái Âm': 'tinh tế, tích lũy',
    'Tham Lang': 'giao tế giỏi, nhiều ham muốn', 'Cự Môn': 'giỏi ăn nói, dễ thị phi', 'Thiên Tướng': 'chính trực, hay giúp người', 'Thiên Lương': 'chín chắn, che chở',
    'Thất Sát': 'quyết liệt, mạo hiểm', 'Phá Quân': 'thay đổi mạnh, phá cũ làm mới',
    'Lộc Tồn': 'tiền bạc, giữ của', 'Kình Dương': 'va chạm, nóng vội', 'Đà La': 'chậm trễ, dây dưa', 'Văn Xương': 'học hành, giấy tờ', 'Văn Khúc': 'ăn nói, tài năng',
    'Tả Phù': 'có người giúp', 'Hữu Bật': 'có người giúp', 'Thiên Khôi': 'gặp quý nhân', 'Thiên Việt': 'gặp quý nhân', 'Địa Không': 'hao tán bất ngờ', 'Địa Kiếp': 'hao tán, trắc trở',
    'Hỏa Tinh': 'nóng nảy, việc đến đột ngột', 'Linh Tinh': 'lo nghĩ, việc vặt dai dẳng', 'Thiên Mã': 'đi lại, chuyển động', 'Đào Hoa': 'duyên dáng, được lòng người', 'Hồng Loan': 'tình cảm, cưới hỏi', 'Thiên Hỷ': 'tin vui',
    'Long Trì': 'nhà cửa khang trang', 'Phượng Các': 'vẻ vang, tiếng tốt', 'Cô Thần': 'khép kín, thích một mình', 'Quả Tú': 'lẻ loi, ít chia sẻ', 'Thiên Hình': 'nghiêm khắc, dao kéo, pháp luật', 'Thiên Riêu': 'ham vui, hay nghi ngờ',
    'Thiên Khốc': 'buồn phiền', 'Thiên Hư': 'lo lắng, hư hao', 'Thái Tuế': 'lời nói, giấy tờ, tranh luận', 'Tang Môn': 'chuyện buồn', 'Bạch Hổ': 'cứng rắn, dễ va chạm', 'Tiểu Hao': 'tiêu tiền lặt vặt', 'Đại Hao': 'chi tiêu lớn'
  };
  var HOA_NGAN = { 'Hóa Lộc': 'thêm lộc', 'Hóa Quyền': 'thêm quyền', 'Hóa Khoa': 'thêm tiếng tốt', 'Hóa Kỵ': 'gặp trở ngại' };
  // Điểm sao chính theo độ sáng. Sao hiền sáng thì tốt, tối thì yếu; sao động (Tham, Liêm, Cự, Sát, Phá) sáng thì dùng được, tối thì xấu rõ.
  var DIEM_SANG = { dai: { M: 2.5, V: 2, D: 1.5, B: 1, H: 0.5 }, hien: { M: 2, V: 1.5, D: 1, B: 0.5, H: -1 }, dong: { M: 1, V: 1, D: 0.5, B: 0, H: -1.5 } };
  var NHOM_CHINH = { 'Tử Vi': 'dai', 'Thiên Phủ': 'dai', 'Tham Lang': 'dong', 'Liêm Trinh': 'dong', 'Cự Môn': 'dong', 'Thất Sát': 'dong', 'Phá Quân': 'dong' };
  // Phụ tinh nhỏ chỉ có sức nặng ở cung liên quan, cung khác tính một nửa
  var CUNG_CUA_SAO = { 'Thiên Mã': 'Thiên Di Quan Lộc Tài Bạch', 'Đào Hoa': 'Mệnh Phu Thê Nô Bộc', 'Hồng Loan': 'Mệnh Phu Thê Tử Tức', 'Thiên Hỷ': 'Phu Thê Tử Tức Phúc Đức', 'Long Trì': 'Điền Trạch Quan Lộc', 'Phượng Các': 'Điền Trạch Quan Lộc',
    'Cô Thần': 'Phu Thê Tử Tức Phụ Mẫu', 'Quả Tú': 'Phu Thê Tử Tức Phụ Mẫu', 'Thiên Hình': 'Tật Ách Phu Thê', 'Thiên Riêu': 'Phu Thê Tật Ách', 'Thiên Khốc': 'Phúc Đức Tật Ách', 'Thiên Hư': 'Phúc Đức Tật Ách', 'Thái Tuế': 'Quan Lộc Nô Bộc',
    'Tang Môn': 'Phụ Mẫu Phúc Đức Tật Ách', 'Bạch Hổ': 'Tật Ách Thiên Di', 'Tiểu Hao': 'Tài Bạch Điền Trạch', 'Đại Hao': 'Tài Bạch Điền Trạch' };
  function diemSao(s, tenCung) {
    var v = s.loai === 'chinh' ? DIEM_SANG[NHOM_CHINH[s.ten] || 'hien'][s.sang] : s.loai === 'sat' ? (s.sang === 'D' ? -0.5 : -1.5) : s.ten === 'Lộc Tồn' ? 2 : s.loai === 'cat' ? 1 :
      (s.loai === 'nho+' ? 1 : -1) * (CUNG_CUA_SAO[s.ten].indexOf(tenCung) >= 0 ? 0.75 : 0.25);
    return v + (s.hoa ? HOA_DIEM[s.hoa] : 0);
  }
  // Điểm gốc của từng cung: sao trong cung (gặp Tuần, Triệt thì giảm lực), không có sao chính thì mượn cung đối diện,
  // cộng một phần ảnh hưởng của cung đối diện và hai cung tam hợp.
  function chamGoc(cung) {
    var rieng = cung.map(function (c, i) {
      var t = 0; c.sao.forEach(function (s) { t += diemSao(s, c.ten); });
      if (!c.sao.some(function (s) { return s.loai === 'chinh'; })) cung[(i + 6) % 12].sao.forEach(function (s) { if (s.loai === 'chinh') t += 0.5 * diemSao(s, c.ten); });
      return c.tuan || c.triet ? t * 0.6 : t;
    });
    cung.forEach(function (c, i) { c.chieu = 0.3 * rieng[(i + 6) % 12] + 0.2 * (rieng[(i + 4) % 12] + rieng[(i + 8) % 12]); c.diemGoc = rieng[i] + c.chieu; });
  }
  var HOA_DIEM = { 'Hóa Lộc': 2, 'Hóa Quyền': 1, 'Hóa Khoa': 1, 'Hóa Kỵ': -2 };
  var MUC_TEN = ['Cần lưu ý', 'Bình thường', 'Khá', 'Thuận lợi'];

  // Chấm một cung: điểm gốc (chamGoc) cộng tứ hóa của năm/tháng/ngày (luuHoa), kèm danh sách sao tốt, sao xấu để giải thích.
  function danhGiaCung(c, luuHoa) {
    var d = c.diemGoc, tot = [], xau = [], trung = [];
    c.sao.forEach(function (s) {
      var v = diemSao(s, c.ten); if (s.loai.slice(0, 3) === 'nho' && Math.abs(v) < 0.5) return; // sao nhỏ ngoài cung liên quan: chỉ ghi ở bảng đầy đủ
      var t = s.ten + (s.hoa ? ' ' + s.hoa : '') + (s.loai === 'chinh' ? ' ' + s.sangTen : '') + ' (' + SAO_NGAN[s.ten] + (s.hoa ? ', ' + HOA_NGAN[s.hoa] : '') + ')';
      (v > 0 ? tot : v < 0 ? xau : trung).push(t);
    });
    if (c.tuan || c.triet) trung.push([c.tuan && 'Tuần', c.triet && 'Triệt'].filter(Boolean).join(', ') + ' (sao trong cung giảm lực, cả tốt lẫn xấu)');
    if (c.chieu >= 1) tot.push('các cung chiếu tới có nhiều sao tốt'); else if (c.chieu <= -1) xau.push('các cung chiếu tới có nhiều sao xấu');
    (luuHoa || []).forEach(function (h) {
      d += HOA_DIEM[h.hoa];
      (HOA_DIEM[h.hoa] > 0 ? tot : xau).push(h.hoa + ' của ' + h.nguon + ' (' + HOA_NGAN[h.hoa] + ')');
    });
    var muc = d >= 3.6 ? 3 : d >= 1.4 ? 2 : d > -0.8 ? 1 : 0; // ngưỡng chia khoảng 20 / 27 / 32 / 21% trên lá số ngẫu nhiên
    return { diem: d, muc: muc, nhan: MUC_TEN[muc], loi: CUNG_LOI[c.ten][muc === 0 ? 0 : muc === 1 ? 1 : 2], tot: tot, xau: xau, trung: trung };
  }
  // Tứ hóa theo can của một năm (hoặc tháng): sao nào được hóa, nằm ở cung nào
  function tuHoaLuu(r, can, nguon) {
    return TU_HOA[can].map(function (t, k) {
      var c = r.cung.filter(function (x) { return x.sao.some(function (s) { return s.ten === t; }); })[0];
      return { hoa: HOA_TEN[k], sao: t, cung: c ? c.ten : null, nguon: nguon };
    });
  }
  function cungTen(r, ten) { return r.cung.filter(function (x) { return x.ten === ten; })[0]; }

  // Đánh giá 12 mặt cuộc sống (cả đời, theo lá số gốc)
  var THU_TU_MAT = ['Mệnh', 'Quan Lộc', 'Tài Bạch', 'Phu Thê', 'Tật Ách', 'Điền Trạch', 'Tử Tức', 'Thiên Di', 'Phúc Đức', 'Phụ Mẫu', 'Huynh Đệ', 'Nô Bộc'];
  function cacMatCuocSong(r) {
    return THU_TU_MAT.map(function (ten) { var c = cungTen(r, ten); return { cung: c, y: CUNG_Y[ten], dg: danhGiaCung(c) }; });
  }
  // Các giai đoạn 10 năm (đại vận) theo thứ tự tuổi
  function cacDaiVan(r) {
    return r.cung.slice().sort(function (a, b) { return a.daiVan[0] - b.daiVan[0]; }).filter(function (c) { return c.daiVan[0] <= 95; })
      .map(function (c) { return { cung: c, tu: c.daiVan[0], den: c.daiVan[1], y: CUNG_Y[c.ten], dg: danhGiaCung(c), hienTai: r.tuoiMu >= c.daiVan[0] && r.tuoiMu <= c.daiVan[1] }; });
  }

  // Vận một năm âm lịch: đại vận đang đi, tiểu hạn (trọng tâm năm), tứ hóa của năm, vận hạn dân gian, nên/tránh
  function vanTheoNam(profile, namAm) {
    var r = lapLaSo(profile, namAm), yc = LC.yearCanChi(namAm), nam = CAN[yc.can] + ' ' + CHI[yc.chi];
    var luu = tuHoaLuu(r, yc.can, 'năm ' + nam);
    function luuTai(c) { return luu.filter(function (h) { return h.cung === c.ten; }); }
    var dv = r.daiVanHienTai ? cungTen(r, r.daiVanHienTai.cung) : null, th = cungTen(r, r.tieuHan.cung);
    var vn = LC.vanNam(r.hoSo, namAm), nen = [], tranh = [];
    var dgTH = danhGiaCung(th, luuTai(th));
    if (dgTH.muc >= 2) nen.push(CUNG_NEN[th.ten]); else if (dgTH.muc === 0) tranh.push(CUNG_TRANH[th.ten]);
    luu.forEach(function (h) {
      if (!h.cung) return;
      if (h.hoa === 'Hóa Lộc' || h.hoa === 'Hóa Quyền') nen.push(CUNG_NEN[h.cung]);
      if (h.hoa === 'Hóa Kỵ') tranh.push(CUNG_TRANH[h.cung]);
    });
    if (vn) {
      if (vn.kimLau) tranh.push('cưới hỏi, làm nhà (phạm Kim Lâu)');
      if (vn.hoangOc && !vn.hoangOc.tot) tranh.push('làm nhà (phạm Hoang ốc)');
      if (vn.tamTai) tranh.push('việc mạo hiểm, thay đổi lớn (năm Tam Tai)');
      if (vn.lamNhaTot) nen.push('làm nhà, sửa nhà (không phạm Kim Lâu, Hoang ốc, Tam Tai)');
    }
    function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
    return {
      namAm: namAm, nam: nam, tuoiMu: r.tuoiMu,
      daiVan: dv ? { cung: dv, tu: dv.daiVan[0], den: dv.daiVan[1], y: CUNG_Y[dv.ten], dg: danhGiaCung(dv) } : null,
      tieuHan: { cung: th, y: CUNG_Y[th.ten], dg: dgTH },
      luuHoa: luu.map(function (h) { return { hoa: h.hoa, sao: h.sao, cung: h.cung, y: h.cung ? CUNG_Y[h.cung] : '' }; }),
      vanNam: vn, nen: uniq(nen), tranh: uniq(tranh)
    };
  }

  // Nguyệt hạn (Đẩu quân): từ cung có chi của năm xem, đếm nghịch đến tháng sinh, rồi đếm thuận đến giờ sinh
  // được cung của tháng Giêng; các tháng sau đi thuận mỗi tháng một cung.
  function nguyetHan(profile, namAm, thangAm) {
    var r = lapLaSo(profile, namAm), hs = r.hoSo, yc = LC.yearCanChi(namAm);
    var dq = mod(yc.chi - (hs.amLich.m - 1) + hs.gio, 12), chi = mod(dq + thangAm - 1, 12);
    var c = r.cung.filter(function (x) { return x.chi === chi; })[0];
    var canThang = mod(yc.can * 2 + 1 + thangAm, 10);
    var luu = tuHoaLuu(r, yc.can, 'năm').concat(tuHoaLuu(r, canThang, 'tháng')).filter(function (h) { return h.cung === c.ten; });
    return { chi: chi, cung: c, y: CUNG_Y[c.ten], dg: danhGiaCung(c, luu), nen: CUNG_NEN[c.ten], tranh: CUNG_TRANH[c.ten] };
  }

  // Vận tháng âm lịch chứa ngày (y,m,d): can chi tháng, quan hệ với tuổi, nguyệt hạn, thống kê ngày trong tháng
  function vanThang(profile, y, m, d, events) {
    var al = LC.solarToLunar(d, m, y), hs = LC.hoSo(profile);
    var yc = LC.yearCanChi(al.y), can = mod(yc.can * 2 + 1 + al.m, 10), chi = mod(al.m + 1, 12);
    var out = { thangAm: al.m, leap: al.leap, namAm: al.y, canChi: CAN[can] + ' ' + CHI[chi], ngay: [], loi: [] };
    var start = LC.addDays(y, m, d, -(al.d - 1));
    for (var i = 0; i < 30; i++) {
      var t = LC.addDays(start.y, start.m, start.d, i), a = LC.solarToLunar(t.d, t.m, t.y);
      if (a.m !== al.m || a.leap !== al.leap) break;
      var x = LC.dayInfo(t.y, t.m, t.d, profile);
      out.ngay.push({ d: t, am: a.d, x: x, ev: LC.suKienTrongNgay(events || [], t.y, t.m, t.d) });
    }
    out.tu = out.ngay[0].d; out.den = out.ngay[out.ngay.length - 1].d;
    out.soTot = out.ngay.filter(function (o) { return o.x.diem >= 60; }).length;
    out.soXau = out.ngay.filter(function (o) { return o.x.diem < 45; }).length;
    out.top = out.ngay.slice().sort(function (p, q) { return q.x.diem - p.x.diem; }).slice(0, 3).sort(function (p, q) { return p.x.jd - q.x.jd; });
    out.xung = out.ngay.filter(function (o) { return o.x.tuoi && (o.x.tuoi.biXung || o.x.tuoi.chi.k === 'xung'); });
    out.dacBiet = [];
    out.ngay.forEach(function (o) {
      o.ev.forEach(function (e) { out.dacBiet.push({ d: o.d, am: o.am, ten: e.ten }); });
      o.x.suKien.forEach(function (s) { out.dacBiet.push({ d: o.d, am: o.am, ten: s.loai === 'dauThang' ? 'Mùng 1' : s.loai === 'ram' ? 'Rằm' : s.ten }); });
    });
    if (!hs) return out;
    var cr = LC.chiRelation(chi, hs.chi), hr = LC.hanhRelation(LC.napAm(can, chi).hanh, hs.napAm.hanh);
    out.quanHe = cr; out.hanh = hr;
    if (cr.k === 'xung') out.loi.push('Tháng xung tuổi ' + hs.tuoi + ': tránh quyết định lớn, ký kết quan trọng; nếu bắt buộc thì chọn một trong các ngày tốt nhất bên dưới.');
    else if (cr.k === 'hai') out.loi.push('Tháng tương hại với tuổi: dễ hiểu lầm, nên nói rõ ràng, giữ hòa khí.');
    else if (cr.k === 'hop' || cr.k === 'tamhop') out.loi.push('Tháng ' + cr.ten.toLowerCase() + ' với tuổi ' + hs.tuoi + ': nên đẩy mạnh việc quan trọng, gặp gỡ, hợp tác.');
    else if (cr.k === 'trung') out.loi.push('Tháng cùng địa chi với tuổi: nhiều việc dồn đến, nên sắp xếp ưu tiên rõ ràng.');
    else out.loi.push('Tháng bình hòa với tuổi: làm việc theo kế hoạch, không có trở ngại lớn từ tháng.');
    if (hr.k === 'sinh') out.loi.push('Hành của tháng sinh mệnh ' + hs.napAm.hanh + ': được hỗ trợ, sức khỏe và tinh thần tốt.');
    else if (hr.k === 'khac') out.loi.push('Hành của tháng khắc mệnh ' + hs.napAm.hanh + ': dễ mệt, hao sức; nên nghỉ ngơi đủ.');
    if (hs.gio >= 0 && hs.gioiTinh) {
      try {
        var nh = nguyetHan(profile, al.y, al.m); out.nguyetHan = nh;
        out.loi.push('Trọng tâm tháng là chuyện ' + nh.y + ': ' + nh.dg.loi + '.');
        out.loi.push(nh.dg.muc >= 2 ? 'Nên: ' + nh.nen + '.' : nh.dg.muc === 0 ? 'Tránh: ' + nh.tranh + '.' : 'Giữ ổn định chuyện ' + nh.y + ', không cần thay đổi lớn.');
      } catch (e) { /* thiếu thông tin lá số */ }
    }
    if (out.top.length) out.loi.push('Việc lớn trong tháng nên chọn: ' + out.top.map(function (o) { return LC.pad(o.d.d) + '/' + LC.pad(o.d.m); }).join(', ') + '.');
    return out;
  }


  // ================= 6 MẶT CUỘC SỐNG THEO NGÀY / THÁNG / NĂM =================
  var MAT = [
    { k: 'congviec', ten: 'Công việc – Sự nghiệp', cung: ['Quan Lộc'], viec: ['kyket', 'khaitruong', 'nhaphoc'] },
    { k: 'taichinh', ten: 'Tiền bạc – Tài chính', cung: ['Tài Bạch'], viec: ['cautai', 'kyket'] },
    { k: 'giadinh', ten: 'Gia đình – Tình cảm', cung: ['Phu Thê', 'Tử Tức'], viec: ['cuoi', 'cungle'] },
    { k: 'suckhoe', ten: 'Sức khỏe', cung: ['Tật Ách'], viec: ['chuabenh'] },
    { k: 'nhacua', ten: 'Nhà cửa – Tài sản', cung: ['Điền Trạch'], viec: ['dongtho', 'nhaptrach', 'suanha'] },
    { k: 'dilai', ten: 'Đi lại – Quan hệ', cung: ['Thiên Di', 'Nô Bộc'], viec: ['xuathanh'] }
  ];
  var CAP_TEN = { ngay: 'hôm nay', thang: 'tháng này', nam: 'năm nay' };
  // cap: 'ngay' | 'thang' | 'nam'. Trả về 6 mặt, mỗi mặt có mức (0-3), lời nhận định, lý do, nên/tránh.
  function cacMat(profile, y, m, d, cap) {
    var al = LC.solarToLunar(d, m, y), hs = LC.hoSo(profile), info = LC.dayInfo(y, m, d, profile);
    var yc = LC.yearCanChi(al.y), canThang = mod(yc.can * 2 + 1 + al.m, 10), chiThang = mod(al.m + 1, 12);
    var r = null; try { if (hs && hs.gio >= 0 && hs.gioiTinh) r = lapLaSo(profile, al.y); } catch (e) { r = null; }
    var luu = [], hanChi = null, capTen = CAP_TEN[cap];
    if (r) {
      luu = tuHoaLuu(r, yc.can, 'năm');
      if (cap !== 'nam') luu = luu.concat(tuHoaLuu(r, canThang, 'tháng'));
      if (cap === 'ngay') luu = luu.concat(tuHoaLuu(r, info.canNgay, 'ngày'));
      var nh = nguyetHan(profile, al.y, al.m);
      hanChi = cap === 'nam' ? r.cung.filter(function (x) { return x.ten === r.tieuHan.cung; })[0].chi : cap === 'thang' ? nh.chi : mod(nh.chi + al.d - 1, 12);
    }
    var vn = hs ? LC.vanNam(hs, al.y) : null;
    var crThang = hs ? LC.chiRelation(chiThang, hs.chi) : null, hrThang = hs ? LC.hanhRelation(LC.napAm(canThang, chiThang).hanh, hs.napAm.hanh) : null;
    return MAT.map(function (mt) {
      var s = 0, ly = [], nen = [], tranh = [], trongTam = false, chinh = mt.cung[0], sub = {};
      function add(v, t) { s += v; if (t) ly.push((v > 0 ? '+ ' : '− ') + t); }
      if (r) {
        mt.cung.forEach(function (ten) {
          var c = cungTen(r, ten), goc = danhGiaCung(c), s0 = s;
          s += Math.max(-3, Math.min(3, goc.diem)) * 0.3;
          luu.filter(function (h) { return h.cung === ten; }).forEach(function (h) { add(HOA_DIEM[h.hoa] * 0.75, h.hoa + ' của ' + h.nguon + ' vào cung ' + ten + ' (' + HOA_NGAN[h.hoa] + ')'); });
          if (c.chi === hanChi) {
            trongTam = true; var dgH = danhGiaCung(c, luu.filter(function (h) { return h.cung === ten; }));
            add(dgH.muc >= 2 ? 1 : dgH.muc === 0 ? -1 : 0, 'trọng tâm của ' + capTen + ' rơi vào cung ' + ten);
            if (dgH.muc === 1) ly.push('• trọng tâm của ' + capTen + ' rơi vào cung ' + ten);
          }
          sub[ten] = s - s0;
        });
      }
      if (cap === 'nam' && vn) {
        if (vn.saoChieuMenh && (mt.k === 'suckhoe' || mt.k === 'congviec')) { var tot = vn.muc[0] && !vn.muc[0].xau; add(tot ? 0.5 : -0.5, 'sao chiếu mệnh ' + vn.saoChieuMenh); }
        if (vn.tamTai) add(-0.5, 'năm Tam Tai');
        if (vn.han && ({ suckhoe: 'Tam Kheo Huỳnh Tuyền Diêm Vương', taichinh: 'Ngũ Mộ Toán Tận', giadinh: 'Thiên La', dilai: 'Thiên Tinh Địa Võng' }[mt.k] || '').indexOf(vn.han) >= 0) add(-0.5, 'hạn ' + vn.han);
        if (vn.kimLau && (mt.k === 'nhacua' || mt.k === 'giadinh')) add(-1, 'phạm Kim Lâu (kỵ cưới hỏi, làm nhà)');
        if (vn.hoangOc && !vn.hoangOc.tot && mt.k === 'nhacua') add(-1, 'phạm Hoang ốc (kỵ làm nhà)');
        if (vn.lamNhaTot && mt.k === 'nhacua') add(1, 'không phạm Kim Lâu, Hoang ốc, Tam Tai');
        vn.muc.forEach(function (x) { if (/Thái Tuế|Năm tuổi/.test(x.ten) && (mt.k === 'congviec' || mt.k === 'dilai')) add(x.xau ? (x.nhe ? -0.5 : -1) : 0.5, x.ten); });
      }
      if (cap === 'thang' && crThang) {
        if (crThang.k === 'xung') add(-1, 'tháng xung tuổi');
        else if (crThang.k === 'hop' || crThang.k === 'tamhop') add(0.75, 'tháng ' + crThang.ten.toLowerCase() + ' với tuổi');
        else if (crThang.k === 'hai' && (mt.k === 'giadinh' || mt.k === 'dilai')) add(-0.75, 'tháng tương hại với tuổi (dễ hiểu lầm)');
        if (mt.k === 'suckhoe' && hrThang.k === 'khac') add(-1, 'hành tháng khắc mệnh');
        if (mt.k === 'suckhoe' && hrThang.k === 'sinh') add(1, 'hành tháng sinh mệnh');
      }
      if (cap === 'ngay') {
        if (info.diem >= 60) add(0.75, 'ngày tốt chung (' + info.diem + ' điểm)'); else if (info.diem < 45) add(-0.75, 'ngày xấu chung (' + info.diem + ' điểm)');
        var hop = mt.viec.filter(function (v) { return info.nenKeys.indexOf(v) >= 0 && info.kyKeys.indexOf(v) < 0; });
        var ky = mt.viec.filter(function (v) { return info.kyKeys.indexOf(v) >= 0; });
        if (hop.length) { add(0.75, 'ngày hợp ' + hop.map(function (v) { return LC.VIEC[v]; }).join(', ')); nen.push(hop.map(function (v) { return LC.VIEC[v]; }).join(', ')); }
        if (ky.length) { add(-0.75, 'ngày kỵ ' + ky.map(function (v) { return LC.VIEC[v]; }).join(', ')); tranh.push(ky.map(function (v) { return LC.VIEC[v]; }).join(', ')); }
        if (info.tuoi && (info.tuoi.biXung || info.tuoi.chi.k === 'xung')) add(-1, 'ngày xung tuổi');
        if (mt.k === 'suckhoe' && info.tuoi && info.tuoi.hanh.k === 'khac') add(-0.75, 'hành ngày khắc mệnh');
      }
      var muc = s >= 2 ? 3 : s >= 0.75 ? 2 : s > -0.75 ? 1 : 0;
      if (mt.cung.length > 1 && muc !== 1) chinh = mt.cung.slice().sort(function (a, b) { return muc === 0 ? (sub[a] || 0) - (sub[b] || 0) : (sub[b] || 0) - (sub[a] || 0); })[0];
      if (muc >= 2) nen.unshift(CUNG_NEN[chinh]); else if (muc === 0) tranh.unshift(CUNG_TRANH[chinh]);
      return { k: mt.k, ten: mt.ten, muc: muc, nhan: MUC_TEN[muc], trongTam: trongTam, coLaSo: !!r,
        loi: CUNG_LOI[chinh][muc === 0 ? 0 : muc === 1 ? 1 : 2], lyDo: ly, nen: nen, tranh: tranh, diem: Math.round(s * 10) / 10 };
    });
  }

  return {
    lapLaSo: lapLaSo, diemSao: diemSao, TRANG_SINH: TRANG_SINH, cacMat: cacMat, MAT: MAT, CUNG: CUNG, CHINH_TINH_Y: CHINH_TINH_Y, CUNG_Y: CUNG_Y, SAO_NGAN: SAO_NGAN, MUC_TEN: MUC_TEN,
    danhGiaCung: danhGiaCung, cacMatCuocSong: cacMatCuocSong, cacDaiVan: cacDaiVan, vanTheoNam: vanTheoNam, nguyetHan: nguyetHan, vanThang: vanThang
  };
});
