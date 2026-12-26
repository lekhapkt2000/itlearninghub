/*
 * Hình minh họa động cho từng môn trên trang chủ. Mỗi hình là SVG 480x300 dùng currentColor,
 * nên cùng một hình dùng được trên nền màu (sân khấu) lẫn nền nhạt (thẻ môn).
 * Lớp chuyển động nằm trong home.css: a-flow (nét chạy), a-pulse (nhấp nháy), a-float (trôi nhẹ).
 * Môn chưa có hình riêng: Tự dùng icon của môn.
 */
(function () {
  function rect(x, y, w, h, r, o, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="currentColor" fill-opacity="' + o + '" ' + (extra || '') + '/>';
  }
  function box(x, y, w, h, r, o) { return rect(x, y, w, h, r, o == null ? 0.1 : o, 'stroke="currentColor" stroke-width="2"'); }
  function flow(d) { return '<path class="a-flow" d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="2 9"/>'; }
  function line(d, w) { return '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function dot(x, y, r, o, cls, delay) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="currentColor" fill-opacity="' + (o == null ? 1 : o) + '"' + (cls ? ' class="' + cls + '"' : '') + (delay ? ' style="animation-delay:' + delay + 's"' : '') + '/>';
  }
  function g(cls, delay, body) { return '<g class="' + cls + '" style="animation-delay:' + delay + 's">' + body + '</g>'; }

  // Bảng dữ liệu: thanh tiêu đề + các dòng, dòng thứ "hit" sáng lên như kết quả truy vấn
  function table(x, y, w, rows, hit, delay) {
    var s = box(x, y, w, 34 + rows * 26, 10) + '<path d="M' + x + ' ' + (y + 28) + 'V' + (y + 10) + 'a10 10 0 0 1 10-10h' + (w - 20) + 'a10 10 0 0 1 10 10v18z" fill="currentColor"/>';
    for (var i = 0; i < rows; i++) {
      var ry = y + 38 + i * 26;
      if (i === hit) s += rect(x + 7, ry - 2, w - 14, 20, 5, 0.4, 'class="a-pulse" style="animation-delay:' + delay + 's"');
      s += rect(x + 14, ry + 4, 14, 8, 4, 0.95) + rect(x + 36, ry + 4, (w - 50) * (i % 2 ? 0.6 : 0.9), 8, 4, 0.45);
    }
    return s;
  }
  function cube(x, y) {
    return '<path d="M' + x + ' ' + y + 'l46 26v52l-46 26-46-26v-52z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M' + x + ' ' + y + 'l46 26-46 26-46-26z" fill="currentColor" fill-opacity=".85"/>' + line('M' + x + ' ' + (y + 52) + 'v52');
  }

  var ART = {
    IT004: function () {
      return flow('M170 92H240V72H310') + flow('M170 118H240V212H310') +
        g('a-float', 0, table(30, 58, 140, 5, 2, 0)) + g('a-float', -1.6, table(310, 34, 140, 2, 0, 0.5)) + g('a-float', -3.1, table(310, 160, 140, 3, 1, 1));
    },
    IS201: function () {
      var uc = function (x, y, w) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="66" ry="30" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="2"/>' + rect(x - w / 2, y - 4, w, 8, 4, 0.9); };
      return line('M62 94a17 17 0 1 0 .01 0M62 128v46M34 142h56M62 174l-24 36M62 174l24 36', 3) +
        '<rect x="150" y="26" width="306" height="248" rx="18" fill="currentColor" fill-opacity=".06" stroke="currentColor" stroke-opacity=".5" stroke-width="2"/>' +
        flow('M98 150L176 84') + flow('M98 156L176 214') + flow('M308 84L352 136') +
        g('a-float', 0, uc(242, 82, 74)) + g('a-float', -1.8, uc(242, 216, 58)) + g('a-float', -3.4, uc(382, 150, 66)) +
        '<g class="a-pulse">' + dot(98, 153, 5) + '</g>';
    },
    IS355: function () {
      return flow('M136 158H194') + flow('M286 158H344') +
        g('a-float', 0, cube(90, 106)) + g('a-float', -1.5, cube(240, 106)) + g('a-float', -3, cube(390, 106)) +
        dot(90, 254, 5, 1, 'a-pulse', 0) + dot(240, 254, 5, 1, 'a-pulse', 0.5) + dot(390, 254, 5, 1, 'a-pulse', 1) +
        line('M90 60v22M240 60v22M390 60v22', 1.5) + rect(58, 40, 64, 14, 7, 0.4) + rect(208, 40, 64, 14, 7, 0.4) + rect(358, 40, 64, 14, 7, 0.4);
    },
    IS210: function () {
      var s = '';
      [44, 118, 192].forEach(function (y, i) {
        s += box(110, y, 260, 60, 12) + dot(140, y + 30, 6, 1, 'a-pulse', i * 0.4) + dot(162, y + 30, 6, 0.5) + rect(196, y + 24, [130, 90, 112][i], 12, 6, 0.5) + rect(338, y + 18, 6, 24, 3, 0.9);
      });
      return s + flow('M40 74H110') + flow('M370 148H440') + flow('M40 222H110');
    },
    IS336: function () {
      var p = [[96, 74], [384, 74], [96, 226], [384, 226]], s = '';
      p.forEach(function (c) { s += flow('M240 150L' + c[0] + ' ' + c[1]); });
      s += '<circle cx="240" cy="150" r="46" fill="currentColor"/>';
      p.forEach(function (c, i) { s += g('a-float', -i * 1.1, box(c[0] - 44, c[1] - 32, 88, 64, 14, 0.14) + rect(c[0] - 24, c[1] - 12, 48, 8, 4, 0.9) + rect(c[0] - 24, c[1] + 6, 30, 8, 4, 0.45)); });
      return s;
    },
    IS208: function () {
      var s = '';
      [40, 180, 320].forEach(function (x, i) {
        s += box(x, 36, 120, 228, 14, 0.07) + rect(x + 16, 54, 46, 8, 4, 0.9);
        for (var k = 0; k < 3 - i; k++) s += rect(x + 14, 78 + k * 56, 92, 44, 9, 0.28);
      });
      return s + '<g class="a-slide">' + rect(194, 190, 92, 44, 9, 0.95) + '</g>';
    }
  };

  window.HubArt = {
    svg: function (course) {
      if (ART[course.code]) return '<svg class="art" viewBox="0 0 480 300" aria-hidden="true" focusable="false">' + ART[course.code]() + '</svg>';
      return '<span class="art art-icon" aria-hidden="true">' + (window.HubIcons ? HubIcons.svg(course.lucide) : '') + '</span>';
    }
  };
})();
