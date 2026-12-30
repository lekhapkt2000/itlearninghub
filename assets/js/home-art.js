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

  /* Hình mờ phủ nền sân khấu (1240x560), vẽ đồ vật của từng môn, chừa vùng chữ bên trái */
  function cylinder(x, y, w, h) {
    var s = '', r = w / 2;
    for (var i = 1; i < 3; i++) s += 'M' + x + ' ' + (y + h * i / 3) + 'a' + r + ' 16 0 0 0 ' + w + ' 0';
    return '<ellipse cx="' + (x + r) + '" cy="' + y + '" rx="' + r + '" ry="16" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="2"/>' +
      line('M' + x + ' ' + y + 'v' + h + 'a' + r + ' 16 0 0 0 ' + w + ' 0v-' + h + s);
  }
  function actor(x, y) { return line('M' + x + ' ' + y + 'a16 16 0 1 0 .01 0M' + x + ' ' + (y + 32) + 'v42M' + (x - 26) + ' ' + (y + 46) + 'h52M' + x + ' ' + (y + 74) + 'l-22 32M' + x + ' ' + (y + 74) + 'l22 32', 3); }
  function klass(x, y) { return box(x, y, 150, 112, 6) + line('M' + x + ' ' + (y + 32) + 'h150M' + x + ' ' + (y + 74) + 'h150') + rect(x + 40, y + 13, 70, 8, 4, 0.8) + rect(x + 14, y + 44, 90, 7, 3, 0.5) + rect(x + 14, y + 58, 66, 7, 3, 0.5) + rect(x + 14, y + 88, 80, 7, 3, 0.5); }
  function server(x, y) { return box(x, y, 210, 50, 10) + dot(x + 24, y + 25, 6) + dot(x + 44, y + 25, 6, 0.5) + rect(x + 72, y + 20, 90, 10, 5, 0.5); }
  function tower(x, y, w, h) {
    var s = box(x, y, w, h, 6);
    for (var r = y + 20; r < y + h - 24; r += 34) for (var c = x + 16; c < x + w - 20; c += 30) s += rect(c, r, 14, 16, 3, 0.5);
    return s;
  }
  function kanban(x, y) { return box(x, y, 130, 220, 12) + rect(x + 16, y + 18, 50, 8, 4, 0.8) + rect(x + 14, y + 42, 102, 46, 8, 0.35) + rect(x + 14, y + 98, 102, 46, 8, 0.35); }
  var SCENE = {
    IT004: function () {
      return line('M590 74H690M530 180V416M600 490H700M860 490H960') + table(430, 10, 160, 5, 2, 0) + cylinder(690, 40, 110, 110) + table(440, 416, 160, 4, 1, 0) + table(700, 440, 160, 3, 0, 0) + cylinder(970, 440, 120, 110) + table(1110, 20, 160, 6, 3, 0) + cylinder(20, 470, 110, 90) + table(-60, 130, 100, 6, 2, 0);
    },
    IS201: function () {
      return line('M590 86H680M515 142V400M590 456H700M850 456H940') + klass(440, 30) + klass(680, 20) + klass(440, 400) + klass(700, 410) + klass(1140, 60) + actor(980, 420) + actor(1190, 380) + actor(60, 450) + klass(-90, 170);
    },
    IS355: function () {
      var s = '', p = [[520, -10], [680, -10], [840, -10], [1000, -10], [1160, -10], [440, 440], [600, 440], [760, 440], [920, 440], [1080, 440], [1220, 300], [60, 440], [220, 470]];
      p.forEach(function (c) { s += cube(c[0], c[1]); });
      return line('M566 42H634M726 42H794M886 42H954M1046 42H1114M486 492H554M646 492H714M806 492H874M966 492H1034M106 492H174M266 505H394') + s;
    },
    IS210: function () {
      return line('M680 50H740M680 485H730M850 485H900') + server(470, 0) + server(470, 60) + server(470, 120) + cylinder(740, 26, 120, 110) + server(470, 400) + server(470, 460) + server(470, 520) + cylinder(730, 420, 120, 120) + server(900, 430) + server(900, 490) + server(1100, 20) + server(1100, 80) + cylinder(1150, 230, 120, 120) + cylinder(30, 460, 120, 110);
    },
    IS336: function () {
      return tower(-20, 330, 90, 240) + tower(84, 420, 76, 150) + tower(430, 250, 100, 320) + tower(544, 350, 82, 220) + tower(640, 170, 106, 400) + tower(760, 400, 90, 170) + tower(864, 300, 100, 270) + tower(980, 420, 80, 150) + tower(1074, 220, 104, 350) + tower(1192, 340, 90, 230) + line('M0 558H1240', 3);
    },
    IS208: function () { var s = ''; [440, 590, 740, 890, 1040, 1190].forEach(function (x, i) { s += kanban(x, i % 2 ? 320 : -40); }); return s + kanban(-60, 380); }
  };

  window.HubArt = {
    scene: function (course) {
      if (SCENE[course.code]) return '<svg viewBox="0 0 1240 560" preserveAspectRatio="xMidYMid slice" focusable="false">' + SCENE[course.code]() + '</svg>';
      return window.HubIcons ? HubIcons.svg(course.lucide, 'is-icon') : '';
    },
    svg: function (course) {
      if (ART[course.code]) return '<svg class="art" viewBox="0 0 480 300" aria-hidden="true" focusable="false">' + ART[course.code]() + '</svg>';
      return '<span class="art art-icon" aria-hidden="true">' + (window.HubIcons ? HubIcons.svg(course.lucide) : '') + '</span>';
    }
  };
})();
