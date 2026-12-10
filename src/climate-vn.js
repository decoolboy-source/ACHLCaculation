/* climate-vn.js — số liệu khí hậu thiết kế dùng chung cho các công cụ decoolboy-source
   (ACHLCaculation, CSHLCaculator, Toolkits, IrsWorkflows). Bản gốc: thư mục code chung,
   chép nguyên file sang từng app — KHÔNG sửa riêng trong một app.
   Phiên bản dữ liệu: 2026-12-10.

   Nguồn:
   1) QCVN 02:2022/BXD, Phụ lục A — số liệu trạm khí tượng (63 tỉnh, mỗi tỉnh 1 trạm):
      Ttx     nhiệt độ cao nhất trung bình của tháng nóng nhất (Bảng A.3), °C
      monthHot tháng nóng nhất; rhHot độ ẩm TB tháng đó (Bảng A.10), %
      tMaxAbs / tMinAbs  nhiệt độ cao nhất / thấp nhất tuyệt đối năm (Bảng A.5 / A.6), °C
      tAvg    nhiệt độ TB năm (Bảng A.2); rhAvg độ ẩm TB năm (Bảng A.10)
      TCVN 5687:2010 điều 4.2.1: thiết kế THÔNG GIÓ dùng Ttx.
   2) TCVN 5687:2010, Phụ lục B — thông số tính toán ngoài trời cho thiết kế ĐIỀU HOÀ theo
      số giờ không bảo đảm m (mùa hè): t (°C), φ (%) và tư nhiệt độ bầu ướt (°C) xảy ra đồng thời.
      Cấp I  m = 35 h/năm  (Kbđ 0,996) — công trình đặc biệt quan trọng
      Cấp II m = 150 h/năm (Kbđ 0,983) — công trình thông thường, nhà công nghiệp
      Cấp III m = 350 h/năm (Kbđ 0,960) — công trình không đòi hỏi cao
      (cấp II/III lấy đầu dưới khoảng m 150–200 / 350–400 h, tức giá trị an toàn hơn).
      Phụ lục B chỉ có 15 địa phương đại diện; tỉnh khác lấy địa phương lân cận cùng vùng khí hậu
      (TCVN 5687:2010, 4.2.2 chú thích 2) — trường tcvnRef.
   Tỉnh không có trạm số liệu riêng trong QCVN mượn trạm lân cận: trường borrowedFrom + note. */
(function (root) {
  'use strict';
  var LEVELS = [
    { id: 'I',   m: 35,  kbd: 0.996, label: 'Cấp I (m = 35 h/năm)',   use: 'Công trình đặc biệt quan trọng' },
    { id: 'II',  m: 150, kbd: 0.983, label: 'Cấp II (m = 150 h/năm)', use: 'Công trình thông thường, nhà công nghiệp' },
    { id: 'III', m: 350, kbd: 0.960, label: 'Cấp III (m = 350 h/năm)', use: 'Công trình không đòi hỏi cao' }
  ];
  /* TCVN 5687:2010 Phụ lục B — 15 địa phương, mùa hè */
  var REFS = {
    "Hà Giang":{"years":"1981, 1983–2000","I":{"m":35,"t":37.0,"rh":55.1,"twb":28.8},"II":{"m":150,"t":35.8,"rh":55.5,"twb":27.8},"III":{"m":350,"t":35.2,"rh":54.9,"twb":27.2}},
    "Sapa":{"years":"1988–2004","I":{"m":35,"t":27.4,"rh":62.9,"twb":21.7},"II":{"m":150,"t":26.7,"rh":60.7,"twb":20.7},"III":{"m":350,"t":26.1,"rh":59.7,"twb":20.0}},
    "Lai Châu":{"years":"1983–2002","I":{"m":35,"t":38.1,"rh":46.9,"twb":27.8},"II":{"m":150,"t":37.0,"rh":46.9,"twb":26.9},"III":{"m":350,"t":36.2,"rh":47.0,"twb":26.3}},
    "Lạng Sơn":{"years":"1985–2004","I":{"m":35,"t":35.4,"rh":55.8,"twb":27.6},"II":{"m":150,"t":34.7,"rh":54.2,"twb":26.6},"III":{"m":350,"t":34.1,"rh":54.1,"twb":26.0}},
    "Yên Bái":{"years":"1985–2004","I":{"m":35,"t":37.1,"rh":55.8,"twb":29.0},"II":{"m":150,"t":35.8,"rh":57.4,"twb":28.3},"III":{"m":350,"t":35.2,"rh":57.2,"twb":27.7}},
    "Quảng Ninh":{"years":"1982–2001","I":{"m":35,"t":34.6,"rh":65.0,"twb":28.7},"II":{"m":150,"t":34.0,"rh":64.1,"twb":27.9},"III":{"m":350,"t":33.0,"rh":66.1,"twb":27.5}},
    "Hà Nội":{"years":"1971–1990","I":{"m":35,"t":37.8,"rh":53.4,"twb":29.1},"II":{"m":150,"t":36.4,"rh":55.2,"twb":28.3},"III":{"m":350,"t":35.4,"rh":56.6,"twb":27.7}},
    "Nghệ An (Vinh)":{"years":"1979–1985, 1989–2001","I":{"m":35,"t":38.4,"rh":50.3,"twb":28.9},"II":{"m":150,"t":36.9,"rh":50.6,"twb":27.8},"III":{"m":350,"t":36.1,"rh":50.7,"twb":27.1}},
    "Đà Nẵng":{"years":"1985–2004","I":{"m":35,"t":37.6,"rh":50.5,"twb":28.3},"II":{"m":150,"t":36.8,"rh":50.2,"twb":27.5},"III":{"m":350,"t":36.0,"rh":51.1,"twb":27.1}},
    "Buôn Ma Thuột":{"years":"1981–2000","I":{"m":35,"t":35.7,"rh":44.0,"twb":25.1},"II":{"m":150,"t":34.8,"rh":44.8,"twb":24.6},"III":{"m":350,"t":34.0,"rh":46.1,"twb":24.2}},
    "Nha Trang":{"years":"1981–1987, 1989–2000","I":{"m":35,"t":35.2,"rh":57.8,"twb":27.8},"II":{"m":150,"t":34.7,"rh":56.6,"twb":27.2},"III":{"m":350,"t":34.3,"rh":56.0,"twb":26.7}},
    "Đà Lạt":{"years":"1985–2004","I":{"m":35,"t":27.5,"rh":56.0,"twb":20.5},"II":{"m":150,"t":26.9,"rh":54.0,"twb":19.7},"III":{"m":350,"t":26.4,"rh":53.4,"twb":19.2}},
    "TP. Hồ Chí Minh":{"years":"1983–2002","I":{"m":35,"t":36.8,"rh":56.0,"twb":28.8},"II":{"m":150,"t":36.1,"rh":50.1,"twb":27.0},"III":{"m":350,"t":35.7,"rh":49.7,"twb":26.5}},
    "Cần Thơ":{"years":"1986–1997, 1999–2000","I":{"m":35,"t":34.9,"rh":62.2,"twb":28.4},"II":{"m":150,"t":34.4,"rh":58.7,"twb":27.3},"III":{"m":350,"t":33.9,"rh":58.1,"twb":26.8}},
    "Cà Mau":{"years":"1985–2004","I":{"m":35,"t":35.1,"rh":57.7,"twb":27.8},"II":{"m":150,"t":34.6,"rh":56.8,"twb":27.1},"III":{"m":350,"t":34.2,"rh":56.8,"twb":26.7}},
  };
  /* 63 tỉnh, thứ tự theo Bảng A.1 QCVN 02:2022/BXD (Bắc → Nam) */
  var PROVINCES = [
    {"province":"Lai Châu","station":"Tam Đường","Ttx":27.5,"monthHot":5,"rhHot":81.3,"tMaxAbs":34.7,"tMinAbs":-0.4,"tAvg":19.5,"rhAvg":82.2,"tcvnRef":"Lai Châu","note":"Trạm Tam Đường là trạm của TP. Lai Châu (cao 900 m); trạm tên \"Lai Châu\" nằm ở Mường Lay"},
    {"province":"Điện Biên","station":"Điện Biên","Ttx":31.7,"monthHot":5,"rhHot":82.2,"tMaxAbs":37.9,"tMinAbs":-1.3,"tAvg":22.2,"rhAvg":83.4,"tcvnRef":"Lai Châu"},
    {"province":"Sơn La","station":"Sơn La","Ttx":30.6,"monthHot":5,"rhHot":77.8,"tMaxAbs":39.2,"tMinAbs":-0.5,"tAvg":21.2,"rhAvg":79.9,"tcvnRef":"Lai Châu"},
    {"province":"Hoà Bình","station":"Hoà Bình","Ttx":33.9,"monthHot":6,"rhHot":82.2,"tMaxAbs":41.8,"tMinAbs":1.9,"tAvg":23.6,"rhAvg":83.4,"tcvnRef":"Hà Nội"},
    {"province":"Hà Giang","station":"Hà Giang","Ttx":32.8,"monthHot":8,"rhHot":85.7,"tMaxAbs":40.7,"tMinAbs":1.5,"tAvg":22.9,"rhAvg":83.8,"tcvnRef":"Hà Giang"},
    {"province":"Lào Cai","station":"Phố Ràng","Ttx":33.1,"monthHot":7,"rhHot":85.2,"tMaxAbs":40.6,"tMinAbs":1.3,"tAvg":23.0,"rhAvg":85.4,"tcvnRef":"Yên Bái","note":"TP. Lào Cai không có trạm riêng; dùng trạm Phố Ràng (Bảo Yên, cao 150 m). Thị xã Sa Pa dùng TCVN 5687 Phụ lục B \"Sapa\""},
    {"province":"Yên Bái","station":"Yên Bái","Ttx":32.7,"monthHot":6,"rhHot":84.6,"tMaxAbs":40.4,"tMinAbs":2.9,"tAvg":23.0,"rhAvg":86.1,"tcvnRef":"Yên Bái"},
    {"province":"Tuyên Quang","station":"Tuyên Quang","Ttx":33.1,"monthHot":6,"rhHot":81.8,"tMaxAbs":41.0,"tMinAbs":1.8,"tAvg":23.5,"rhAvg":82.5,"tcvnRef":"Yên Bái"},
    {"province":"Bắc Kạn","station":"Bắc Kạn","Ttx":32.5,"monthHot":6,"rhHot":84.0,"tMaxAbs":40.5,"tMinAbs":-1.0,"tAvg":22.4,"rhAvg":83.0,"tcvnRef":"Lạng Sơn"},
    {"province":"Thái Nguyên","station":"Thái Nguyên","Ttx":32.8,"monthHot":6,"rhHot":82.3,"tMaxAbs":40.8,"tMinAbs":3.0,"tAvg":23.4,"rhAvg":81.6,"tcvnRef":"Hà Nội"},
    {"province":"Phú Thọ","station":"Việt Trì","Ttx":33.0,"monthHot":6,"rhHot":81.9,"tMaxAbs":41.4,"tMinAbs":5.0,"tAvg":23.7,"rhAvg":83.0,"tcvnRef":"Hà Nội"},
    {"province":"Vĩnh Phúc","station":"Vĩnh Yên","Ttx":33.3,"monthHot":6,"rhHot":80.7,"tMaxAbs":41.4,"tMinAbs":3.7,"tAvg":24.0,"rhAvg":81.3,"tcvnRef":"Hà Nội"},
    {"province":"Cao Bằng","station":"Cao Bằng","Ttx":32.5,"monthHot":7,"rhHot":84.7,"tMaxAbs":40.4,"tMinAbs":-1.3,"tAvg":21.7,"rhAvg":82.1,"tcvnRef":"Lạng Sơn"},
    {"province":"Lạng Sơn","station":"Lạng Sơn","Ttx":31.7,"monthHot":7,"rhHot":84.2,"tMaxAbs":38.8,"tMinAbs":-2.1,"tAvg":21.3,"rhAvg":82.5,"tcvnRef":"Lạng Sơn"},
    {"province":"Bắc Giang","station":"Bắc Giang","Ttx":32.8,"monthHot":6,"rhHot":82.3,"tMaxAbs":40.8,"tMinAbs":2.8,"tAvg":23.6,"rhAvg":81.7,"tcvnRef":"Hà Nội"},
    {"province":"Bắc Ninh","station":"Bắc Giang","Ttx":32.8,"monthHot":6,"rhHot":82.3,"tMaxAbs":40.8,"tMinAbs":2.8,"tAvg":23.6,"rhAvg":81.7,"tcvnRef":"Hà Nội","borrowedFrom":"Bắc Giang","note":"Không có trạm trong Bảng A.1; mượn trạm Bắc Giang (cách TP. Bắc Ninh ~20 km, cùng vùng đồng bằng Bắc Bộ)"},
    {"province":"Quảng Ninh","station":"Bãi Cháy","Ttx":31.7,"monthHot":7,"rhHot":83.6,"tMaxAbs":37.9,"tMinAbs":1.7,"tAvg":23.3,"rhAvg":82.4,"tcvnRef":"Quảng Ninh"},
    {"province":"Hải Phòng","station":"Phù Liễn","Ttx":32.1,"monthHot":7,"rhHot":86.6,"tMaxAbs":39.5,"tMinAbs":4.5,"tAvg":23.2,"rhAvg":86.0,"tcvnRef":"Quảng Ninh","note":"Trạm Phù Liễn (Kiến An) đại diện nội thành; trạm Hòn Dấu là trạm đảo"},
    {"province":"Hà Nội","station":"Hà Nội","Ttx":33.4,"monthHot":6,"rhHot":80.0,"tMaxAbs":41.8,"tMinAbs":5.0,"tAvg":23.9,"rhAvg":80.7,"tcvnRef":"Hà Nội"},
    {"province":"Hải Dương","station":"Hải Dương","Ttx":32.6,"monthHot":6,"rhHot":83.5,"tMaxAbs":40.2,"tMinAbs":3.2,"tAvg":23.6,"rhAvg":84.3,"tcvnRef":"Hà Nội"},
    {"province":"Hưng Yên","station":"Hưng Yên","Ttx":32.8,"monthHot":6,"rhHot":83.1,"tMaxAbs":40.5,"tMinAbs":4.8,"tAvg":23.5,"rhAvg":85.2,"tcvnRef":"Hà Nội"},
    {"province":"Nam Định","station":"Nam Định","Ttx":33.0,"monthHot":6,"rhHot":82.0,"tMaxAbs":40.2,"tMinAbs":4.6,"tAvg":23.7,"rhAvg":84.6,"tcvnRef":"Hà Nội"},
    {"province":"Thái Bình","station":"Thái Bình","Ttx":32.5,"monthHot":6,"rhHot":83.5,"tMaxAbs":39.2,"tMinAbs":4.1,"tAvg":23.4,"rhAvg":85.9,"tcvnRef":"Hà Nội"},
    {"province":"Hà Nam","station":"Hà Nam","Ttx":33.1,"monthHot":6,"rhHot":82.2,"tMaxAbs":41.0,"tMinAbs":5.2,"tAvg":23.6,"rhAvg":84.5,"tcvnRef":"Hà Nội"},
    {"province":"Ninh Bình","station":"Ninh Bình","Ttx":32.9,"monthHot":6,"rhHot":82.4,"tMaxAbs":40.4,"tMinAbs":5.4,"tAvg":23.7,"rhAvg":84.5,"tcvnRef":"Hà Nội"},
    {"province":"Thanh Hoá","station":"Thanh Hoá","Ttx":33.2,"monthHot":6,"rhHot":80.6,"tMaxAbs":40.7,"tMinAbs":5.6,"tAvg":23.7,"rhAvg":84.5,"tcvnRef":"Nghệ An (Vinh)"},
    {"province":"Nghệ An","station":"Vinh","Ttx":34.3,"monthHot":7,"rhHot":73.7,"tMaxAbs":40.9,"tMinAbs":5.2,"tAvg":24.1,"rhAvg":84.2,"tcvnRef":"Nghệ An (Vinh)"},
    {"province":"Hà Tĩnh","station":"Hà Tĩnh","Ttx":34.3,"monthHot":7,"rhHot":73.4,"tMaxAbs":40.7,"tMinAbs":5.6,"tAvg":24.2,"rhAvg":84.4,"tcvnRef":"Nghệ An (Vinh)"},
    {"province":"Quảng Bình","station":"Đồng Hới","Ttx":34.0,"monthHot":6,"rhHot":72.2,"tMaxAbs":41.0,"tMinAbs":6.7,"tAvg":24.7,"rhAvg":82.5,"tcvnRef":"Đà Nẵng"},
    {"province":"Quảng Trị","station":"Đông Hà","Ttx":34.8,"monthHot":6,"rhHot":72.6,"tMaxAbs":42.1,"tMinAbs":9.4,"tAvg":25.1,"rhAvg":83.1,"tcvnRef":"Đà Nẵng"},
    {"province":"Thừa Thiên Huế","station":"Huế","Ttx":34.7,"monthHot":6,"rhHot":75.4,"tMaxAbs":41.3,"tMinAbs":9.5,"tAvg":25.1,"rhAvg":83.9,"tcvnRef":"Đà Nẵng"},
    {"province":"Đà Nẵng","station":"Đà Nẵng","Ttx":34.5,"monthHot":6,"rhHot":76.4,"tMaxAbs":40.6,"tMinAbs":9.2,"tAvg":25.9,"rhAvg":81.7,"tcvnRef":"Đà Nẵng"},
    {"province":"Quảng Nam","station":"Tam Kỳ","Ttx":34.4,"monthHot":6,"rhHot":78.1,"tMaxAbs":41.0,"tMinAbs":12.0,"tAvg":25.7,"rhAvg":84.3,"tcvnRef":"Đà Nẵng"},
    {"province":"Quảng Ngãi","station":"Quảng Ngãi","Ttx":34.6,"monthHot":6,"rhHot":78.5,"tMaxAbs":40.5,"tMinAbs":12.4,"tAvg":25.9,"rhAvg":83.9,"tcvnRef":"Đà Nẵng"},
    {"province":"Bình Định","station":"Quy Nhơn","Ttx":34.3,"monthHot":7,"rhHot":71.7,"tMaxAbs":40.7,"tMinAbs":15.5,"tAvg":27.1,"rhAvg":79.0,"tcvnRef":"Nha Trang"},
    {"province":"Phú Yên","station":"Tuy Hoà","Ttx":34.5,"monthHot":6,"rhHot":73.9,"tMaxAbs":40.5,"tMinAbs":15.2,"tAvg":26.7,"rhAvg":80.6,"tcvnRef":"Nha Trang"},
    {"province":"Khánh Hoà","station":"Nha Trang","Ttx":32.7,"monthHot":6,"rhHot":77.2,"tMaxAbs":37.9,"tMinAbs":15.4,"tAvg":26.8,"rhAvg":79.3,"tcvnRef":"Nha Trang"},
    {"province":"Ninh Thuận","station":"Cam Ranh","Ttx":33.7,"monthHot":8,"rhHot":73.9,"tMaxAbs":39.0,"tMinAbs":14.4,"tAvg":27.2,"rhAvg":76.1,"tcvnRef":"Nha Trang","borrowedFrom":"Cam Ranh","note":"Trạm Phan Rang có toạ độ nhưng không có bảng số liệu tháng; mượn trạm Cam Ranh (cách ~45 km, cùng vùng khô hạn Nam Trung Bộ)"},
    {"province":"Bình Thuận","station":"Phan Thiết","Ttx":32.6,"monthHot":5,"rhHot":79.8,"tMaxAbs":38.7,"tMinAbs":15.4,"tAvg":26.9,"rhAvg":79.7,"tcvnRef":"Nha Trang"},
    {"province":"Kon Tum","station":"Kon Tum","Ttx":33.2,"monthHot":4,"rhHot":71.7,"tMaxAbs":39.0,"tMinAbs":5.5,"tAvg":23.8,"rhAvg":77.2,"tcvnRef":"Buôn Ma Thuột"},
    {"province":"Gia Lai","station":"Pleiku","Ttx":31.1,"monthHot":4,"rhHot":75.1,"tMaxAbs":36.2,"tMinAbs":5.6,"tAvg":21.9,"rhAvg":82.5,"tcvnRef":"Buôn Ma Thuột"},
    {"province":"Đắk Lắk","station":"Buôn Ma Thuột","Ttx":33.3,"monthHot":4,"rhHot":72.8,"tMaxAbs":38.5,"tMinAbs":9.1,"tAvg":23.7,"rhAvg":81.4,"tcvnRef":"Buôn Ma Thuột"},
    {"province":"Đắk Nông","station":"Đắk Nông","Ttx":31.9,"monthHot":3,"rhHot":75.7,"tMaxAbs":37.1,"tMinAbs":7.6,"tAvg":22.7,"rhAvg":83.1,"tcvnRef":"Buôn Ma Thuột"},
    {"province":"Lâm Đồng","station":"Đà Lạt","Ttx":25.3,"monthHot":4,"rhHot":83.3,"tMaxAbs":30.5,"tMinAbs":4.5,"tAvg":18.0,"rhAvg":85.5,"tcvnRef":"Đà Lạt"},
    {"province":"Bình Phước","station":"Đồng Phú","Ttx":35.6,"monthHot":4,"rhHot":74.4,"tMaxAbs":40.6,"tMinAbs":11.9,"tAvg":26.6,"rhAvg":79.3,"tcvnRef":"TP. Hồ Chí Minh"},
    {"province":"Tây Ninh","station":"Tây Ninh","Ttx":35.2,"monthHot":4,"rhHot":74.7,"tMaxAbs":39.9,"tMinAbs":13.9,"tAvg":27.2,"rhAvg":79.4,"tcvnRef":"TP. Hồ Chí Minh"},
    {"province":"Bình Dương","station":"Tây Ninh","Ttx":35.2,"monthHot":4,"rhHot":74.7,"tMaxAbs":39.9,"tMinAbs":13.9,"tAvg":27.2,"rhAvg":79.4,"tcvnRef":"TP. Hồ Chí Minh","borrowedFrom":"Tây Ninh","note":"Không có trạm trong Bảng A.1; mượn trạm Tây Ninh (nội địa, cùng vùng Đông Nam Bộ)"},
    {"province":"Đồng Nai","station":"Đồng Phú","Ttx":35.6,"monthHot":4,"rhHot":74.4,"tMaxAbs":40.6,"tMinAbs":11.9,"tAvg":26.6,"rhAvg":79.3,"tcvnRef":"TP. Hồ Chí Minh","borrowedFrom":"Đồng Phú","note":"Không có trạm trong Bảng A.1; mượn trạm Đồng Phú – Đồng Xoài (nội địa, cùng vùng Đông Nam Bộ)"},
    {"province":"Bà Rịa - Vũng Tàu","station":"Vũng Tàu","Ttx":32.4,"monthHot":5,"rhHot":79.1,"tMaxAbs":36.7,"tMinAbs":17.0,"tAvg":27.1,"rhAvg":80.3,"tcvnRef":"TP. Hồ Chí Minh"},
    {"province":"TP. Hồ Chí Minh","station":"Tây Ninh","Ttx":35.2,"monthHot":4,"rhHot":74.7,"tMaxAbs":39.9,"tMinAbs":13.9,"tAvg":27.2,"rhAvg":79.4,"tcvnRef":"TP. Hồ Chí Minh","borrowedFrom":"Tây Ninh","note":"Trạm Tân Sơn Hoà có toạ độ trong Bảng A.1 nhưng không có bảng số liệu tháng; mượn trạm Tây Ninh (trạm nội địa cùng vùng Đông Nam Bộ). Thông số thiết kế điều hoà vẫn lấy đúng TP. Hồ Chí Minh theo TCVN 5687:2010 Phụ lục B"},
    {"province":"Long An","station":"Mộc Hoá","Ttx":34.8,"monthHot":4,"rhHot":77.1,"tMaxAbs":38.6,"tMinAbs":15.7,"tAvg":27.5,"rhAvg":80.7,"tcvnRef":"TP. Hồ Chí Minh"},
    {"province":"Tiền Giang","station":"Mỹ Tho","Ttx":33.6,"monthHot":4,"rhHot":78.0,"tMaxAbs":38.9,"tMinAbs":14.9,"tAvg":27.1,"rhAvg":82.2,"tcvnRef":"Cần Thơ"},
    {"province":"Đồng Tháp","station":"Cao Lãnh","Ttx":33.9,"monthHot":4,"rhHot":79.0,"tMaxAbs":37.4,"tMinAbs":15.8,"tAvg":27.2,"rhAvg":82.8,"tcvnRef":"Cần Thơ"},
    {"province":"Bến Tre","station":"Ba Tri","Ttx":32.8,"monthHot":5,"rhHot":82.7,"tMaxAbs":38.7,"tMinAbs":17.2,"tAvg":27.0,"rhAvg":83.6,"tcvnRef":"Cần Thơ"},
    {"province":"Trà Vinh","station":"Càng Long","Ttx":33.5,"monthHot":4,"rhHot":79.9,"tMaxAbs":37.7,"tMinAbs":17.0,"tAvg":26.9,"rhAvg":84.0,"tcvnRef":"Cần Thơ"},
    {"province":"Vĩnh Long","station":"Càng Long","Ttx":33.5,"monthHot":4,"rhHot":79.9,"tMaxAbs":37.7,"tMinAbs":17.0,"tAvg":26.9,"rhAvg":84.0,"tcvnRef":"Cần Thơ","borrowedFrom":"Càng Long","note":"Trạm Vĩnh Long có toạ độ nhưng không có bảng số liệu tháng; mượn trạm Càng Long (Trà Vinh, giáp ranh)"},
    {"province":"An Giang","station":"Châu Đốc","Ttx":34.7,"monthHot":4,"rhHot":77.1,"tMaxAbs":38.6,"tMinAbs":16.8,"tAvg":27.4,"rhAvg":80.7,"tcvnRef":"Cần Thơ"},
    {"province":"Cần Thơ","station":"Cần Thơ","Ttx":33.9,"monthHot":4,"rhHot":78.2,"tMaxAbs":40.0,"tMinAbs":14.8,"tAvg":26.9,"rhAvg":83.4,"tcvnRef":"Cần Thơ"},
    {"province":"Hậu Giang","station":"Cần Thơ","Ttx":33.9,"monthHot":4,"rhHot":78.2,"tMaxAbs":40.0,"tMinAbs":14.8,"tAvg":26.9,"rhAvg":83.4,"tcvnRef":"Cần Thơ","borrowedFrom":"Cần Thơ","note":"Không có trạm trong Bảng A.1; mượn trạm Cần Thơ (giáp ranh)"},
    {"province":"Sóc Trăng","station":"Sóc Trăng","Ttx":33.9,"monthHot":4,"rhHot":78.3,"tMaxAbs":37.2,"tMinAbs":13.0,"tAvg":26.9,"rhAvg":83.5,"tcvnRef":"Cần Thơ"},
    {"province":"Kiên Giang","station":"Rạch Giá","Ttx":33.5,"monthHot":4,"rhHot":78.2,"tMaxAbs":37.9,"tMinAbs":14.8,"tAvg":27.5,"rhAvg":81.5,"tcvnRef":"Cần Thơ"},
    {"province":"Bạc Liêu","station":"Bạc Liêu","Ttx":32.8,"monthHot":4,"rhHot":78.8,"tMaxAbs":36.7,"tMinAbs":13.1,"tAvg":26.9,"rhAvg":84.1,"tcvnRef":"Cà Mau"},
    {"province":"Cà Mau","station":"Cà Mau","Ttx":33.4,"monthHot":4,"rhHot":78.2,"tMaxAbs":38.2,"tMinAbs":15.3,"tAvg":27.1,"rhAvg":83.0,"tcvnRef":"Cà Mau"},
  ];
  /* Tên cũ / cách viết khác đã lưu trong dự án của các app */
  var ALIASES = {
    'Bắc Cạn': 'Bắc Kạn', 'Đắc Lắc': 'Đắk Lắk', 'Đắc Nông': 'Đắk Nông', 'Bà Rịa Vũng Tàu': 'Bà Rịa - Vũng Tàu',
    'Hòa Bình': 'Hoà Bình', 'Khánh Hòa': 'Khánh Hoà', 'Thanh Hóa': 'Thanh Hoá', 'Hồ Chí Minh': 'TP. Hồ Chí Minh',
    'TP Hồ Chí Minh': 'TP. Hồ Chí Minh', 'TP.HCM': 'TP. Hồ Chí Minh', 'Huế': 'Thừa Thiên Huế', 'Thừa Thiên - Huế': 'Thừa Thiên Huế'
  };
  function find(name) {
    if (!name) return null;
    var n = ALIASES[name] || name;
    for (var i = 0; i < PROVINCES.length; i++) if (PROVINCES[i].province === n) return PROVINCES[i];
    return null;
  }
  /* Thông số thiết kế điều hoà theo cấp (TCVN 5687:2010 Phụ lục B): {t, rh, twb, m, ref, years} */
  function design(name, level) {
    var p = find(name); if (!p) return null;
    var r = REFS[p.tcvnRef]; var L = r[level] || r.II;
    return { t: L.t, rh: L.rh, twb: L.twb, m: L.m, level: r[level] ? level : 'II', ref: p.tcvnRef, years: r.years };
  }
  root.CLIMATE_VN = { version: '2026-12-10', LEVELS: LEVELS, REFS: REFS, PROVINCES: PROVINCES, ALIASES: ALIASES, find: find, design: design };
})(typeof window !== 'undefined' ? window : globalThis);
