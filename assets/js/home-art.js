/*
 * Hình minh họa động cho từng môn trên trang chủ. Mỗi hình là SVG 480x300 dùng currentColor,
 * nên cùng một hình dùng được trên nền màu (sân khấu) lẫn nền nhạt (thẻ môn).
 * Chuyển động nằm trong home.css, cùng nhịp 3.6s: a-run (tín hiệu chạy dọc đường nối), a-hit (sáng lên khi tín hiệu tới), a-slide (thẻ kanban).
 * Các khối đứng yên và có nền đặc để đường nối luôn khít mép, không xuyên vào trong.
 * Môn chưa có hình riêng: Tự dùng icon của môn.
 */
(function () {
  function rect(x, y, w, h, r, o, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="currentColor" fill-opacity="' + o + '" ' + (extra || '') + '/>';
  }
  // Nền đặc trước, lớp màu nhạt sau: che đường nối đi phía dưới
  function box(x, y, w, h, r, o) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="var(--surface)"/>' + rect(x, y, w, h, r, o == null ? 0.1 : o, 'stroke="currentColor" stroke-width="2"');
  }
  function link(d, delay) {
    return '<path d="' + d + '" fill="none" stroke="currentColor" stroke-opacity=".32" stroke-width="2" stroke-linejoin="round"/>' +
      '<path class="a-run" d="' + d + '" pathLength="100" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="30 200"' + wait(delay) + '/>';
  }
  function wait(s) { return s ? ' style="animation-delay:' + s + 's"' : ''; }
  function line(d, w) { return '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function dot(x, y, r, o, cls, delay) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="currentColor" fill-opacity="' + (o == null ? 1 : o) + '"' + (cls ? ' class="' + cls + '"' : '') + (delay ? ' style="animation-delay:' + delay + 's"' : '') + '/>';
  }

  // Bảng dữ liệu: thanh tiêu đề + các dòng, dòng thứ "hit" sáng lên như kết quả truy vấn
  function table(x, y, w, rows, hit, delay) {
    var s = box(x, y, w, 34 + rows * 26, 10) + '<path d="M' + x + ' ' + (y + 28) + 'V' + (y + 10) + 'a10 10 0 0 1 10-10h' + (w - 20) + 'a10 10 0 0 1 10 10v18z" fill="currentColor"/>';
    for (var i = 0; i < rows; i++) {
      var ry = y + 38 + i * 26;
      if (i === hit) s += rect(x + 7, ry - 2, w - 14, 20, 5, 0.4, 'class="a-hit"' + wait(delay));
      s += rect(x + 14, ry + 4, 14, 8, 4, 0.95) + rect(x + 36, ry + 4, (w - 50) * (i % 2 ? 0.6 : 0.9), 8, 4, 0.45);
    }
    return s;
  }
  function cube(x, y, delay) {
    var d = 'M' + x + ' ' + y + 'l46 26v52l-46 26-46-26v-52z';
    return '<path d="' + d + '" fill="var(--surface)"/><path d="' + d + '" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M' + x + ' ' + y + 'l46 26-46 26-46-26z" fill="currentColor" fill-opacity=".85"' + (delay == null ? '' : ' class="a-hit"' + wait(delay)) + '/>' + line('M' + x + ' ' + (y + 52) + 'v52');
  }

  var ART = {
    // Truy vấn đi từ bảng chính sang hai bảng liên quan
    IT004: function () {
      return link('M170 100H240V76H310') + link('M170 126H240V212H310', 0.5) + table(30, 58, 140, 5, 2, -1.6) + table(310, 34, 140, 2, 0, 0) + table(310, 160, 140, 3, 1, 0.5);
    },
    // Tác nhân gọi ca sử dụng, ca sử dụng này gọi tiếp ca khác
    IS201: function () {
      var uc = function (x, y, w, delay) {
        var e = '<ellipse cx="' + x + '" cy="' + y + '" rx="66" ry="30" ';
        return e + 'fill="var(--surface)"/>' + e + 'fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="2"/>' + rect(x - w / 2, y - 4, w, 8, 4, 0.9, 'class="a-hit"' + wait(delay));
      };
      return line('M58 86a17 17 0 1 0 .01 0M58 120v46M30 134h56M58 166l-24 36M58 166l24 36', 3) + box(150, 26, 306, 248, 18, 0.05) +
        link('M94 134L190 100') + link('M94 134L200 193', 0.5) + link('M286 104L330 128', 1.2) + uc(242, 82, 74, 0) + uc(242, 216, 58, 0.5) + uc(374, 150, 66, 1.2);
    },
    // Khối mới nối vào chuỗi, từng khối sáng lần lượt, dưới mỗi khối là mã băm
    IS355: function () {
      return link('M136 128H194') + link('M286 128H344', 0.9) + [90, 240, 390].map(function (x, i) {
        return cube(x, 76, i * 0.9 - 0.9) + rect(x - 36, 208, 72, 9, 4, 0.55) + rect(x - 22, 225, 44, 9, 4, 0.3);
      }).join('');
    },
    IS210: function () {
      var s = link('M30 74H110') + link('M370 148H450', 0.6) + link('M30 222H110', 1.2) + dot(30, 74, 6) + dot(450, 148, 6) + dot(30, 222, 6);
      [44, 118, 192].forEach(function (y, i) {
        s += box(110, y, 260, 60, 12) + dot(140, y + 30, 6, 1, 'a-hit', i * 0.6) + dot(162, y + 30, 6, 0.4) + rect(196, y + 24, [130, 90, 112][i], 12, 6, 0.5) + rect(338, y + 18, 6, 24, 3, 0.9);
      });
      return s;
    },
    // Hệ thống trung tâm gửi dữ liệu tới bốn bộ phận
    IS336: function () {
      var p = [[84, 66], [396, 66], [396, 234], [84, 234]], s = '', x, y;
      p.forEach(function (c, i) { x = c[0] < 240 ? -1 : 1; y = c[1] < 150 ? -1 : 1; s += link('M' + (240 + 42 * x) + ' ' + (150 + 23 * y) + 'L' + (240 + 106 * x) + ' ' + (150 + 57 * y), i * 0.4); });
      p.forEach(function (c, i) { s += box(c[0] - 50, c[1] - 36, 100, 72, 14, 0.12) + rect(c[0] - 28, c[1] - 14, 56, 9, 4, 0.9, 'class="a-hit"' + wait(i * 0.4)) + rect(c[0] - 28, c[1] + 6, 36, 9, 4, 0.4); });
      return s + '<circle cx="240" cy="150" r="48" fill="currentColor"/><path d="M222 168v-16M240 168v-36M258 168v-26" stroke="var(--surface)" stroke-width="9" stroke-linecap="round"/>';
    },
    IS208: function () {
      var s = '';
      [40, 180, 320].forEach(function (x, i) {
        s += box(x, 36, 120, 228, 14, 0.07) + rect(x + 16, 54, 46, 8, 4, 0.9);
        for (var k = 0; k < [3, 2, 1][i]; k++) s += rect(x + 14, 78 + k * 56, 92, 44, 9, 0.28);
      });
      return s + '<g class="a-slide">' + rect(194, 190, 92, 44, 9, 1) + '</g>';
    }
  };

  window.HubArt = {
    svg: function (course) {
      if (ART[course.code]) return '<svg class="art" viewBox="0 0 480 300" aria-hidden="true" focusable="false">' + ART[course.code]() + '</svg>';
      return '<span class="art art-icon" aria-hidden="true">' + (window.HubIcons ? HubIcons.svg(course.lucide) : '') + '</span>';
    }
  };
})();
