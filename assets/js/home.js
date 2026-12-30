/*
 * Trang chủ IT Learning Hub (vi + en). Dữ liệu: data/courses.js (TERMS, COURSES).
 * Icon: icons.js. Hình minh họa: home-art.js.
 * Gồm: Sân khấu "Tuần này học gì?" (chọn môn, chọn tuần), lưới môn học, cổng đồ án.
 */
(function () {
  var EN = document.documentElement.lang === 'en';
  var TERMS = window.TERMS || [];
  var COURSES = window.COURSES || [];
  var STORE = 'hub-home';
  var CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var I = function (name, cls) { return window.HubIcons ? HubIcons.svg(name, cls) : ''; };
  var art = function (c) { return window.HubArt ? HubArt.svg(c) : ''; };

  var T = EN ? {
    week: 'Week', openWeek: 'Open week', openCourse: 'Course page', soon: 'Coming soon', all: 'All', pickWeek: 'Pick a week', portal: 'Open portal',
    open: 'Open', details: 'View details', weeks: 'weeks', hasProject: 'Has project',
    steps: [
      ['project', 'file-text', 'Requirements'], ['dang-ky-de-tai.html', 'user-plus', 'Register topic'], ['danh-sach-de-tai.html', 'list-checks', 'Topic list'],
      ['tim-nhom.html', 'users', 'Find a group'], ['tien-do.html', 'upload', 'Submit progress'], ['lich-bao-ve.html', 'presentation', 'Final report']
    ]
  } : {
    week: 'Tuần', openWeek: 'Mở tuần', openCourse: 'Trang môn học', soon: 'Sắp mở', all: 'Tất cả', pickWeek: 'Chọn tuần', portal: 'Vào cổng đồ án',
    open: 'Đang mở', details: 'Xem chi tiết', weeks: 'tuần', hasProject: 'Có đồ án',
    steps: [
      ['project', 'file-text', 'Yêu cầu'], ['dang-ky-de-tai.html', 'user-plus', 'Đăng ký đề tài'], ['danh-sach-de-tai.html', 'list-checks', 'Danh sách đề tài'],
      ['tim-nhom.html', 'users', 'Tìm nhóm'], ['tien-do.html', 'upload', 'Nộp tiến độ'], ['lich-bao-ve.html', 'presentation', 'Báo cáo cuối kỳ']
    ]
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function name(c) { return EN ? c.englishName : c.name; }
  function code(c) { return EN && c.codeEn || c.code; }
  function dir(path) { return path.replace(/[^\/]*$/, ''); }
  function isOpen(c) { return c.status === 'active'; }
  function hue(c) { return ' style="--c:var(--hue-' + esc(c.hue || 'blue') + ')"'; }
  function termName(t) { return EN ? t.en : t.vi; }

  // Đường dẫn môn học giống nhau ở hai ngôn ngữ (en/courses/... song song với courses/...)
  var current = TERMS.filter(function (t) { return t.current; })[0] || TERMS[0] || null;
  var nowCourses = COURSES.filter(function (c) { return current && c.term === current.id && isOpen(c); });

  /* ---------- Sân khấu ---------- */
  var stage = document.getElementById('stage');
  if (stage && !nowCourses.length) stage.hidden = true;
  else if (stage) (function () {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { /* bỏ qua */ }
    var weeks = saved.weeks || {};
    var active = nowCourses.filter(function (c) { return c.code === saved.course; })[0] || nowCourses[0];

    stage.innerHTML =
      '<div class="stage-glow" aria-hidden="true"></div>' +
      '<div class="stage-tabs" role="tablist">' + nowCourses.map(function (c) {
        return '<button type="button" role="tab" id="tab-' + esc(c.code) + '" aria-controls="stage-panel" data-code="' + esc(c.code) + '">' + I(c.lucide) + esc(code(c)) + '</button>';
      }).join('') + '</div>' +
      '<div class="stage-panel" id="stage-panel" role="tabpanel">' +
      '<div class="stage-copy"><h2></h2><p class="stage-week" aria-live="polite"><b></b><span></span></p>' +
      '<div class="stage-actions"><a class="stage-go"><span></span>' + I('arrow-right') + '</a><a class="stage-more">' + T.openCourse + '</a></div></div>' +
      '<div class="stage-art"></div></div>' +
      '<div class="track" role="group" aria-label="' + T.pickWeek + '"></div>';

    var q = function (s) { return stage.querySelector(s); };
    var copy = q('.stage-copy'), artEl = q('.stage-art'), track = q('.track');

    function replay(el, cls) { if (CALM) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

    function weekOf(c) { return Math.min(Math.max(+weeks[c.code] || 1, 1), (c.roadmap || []).length || 1); }

    function showWeek(n) {
      var road = active.roadmap || [], item = road[n - 1];
      weeks[active.code] = n;
      q('.stage-week b').textContent = item ? T.week + ' ' + n : '';
      q('.stage-week span').textContent = item ? (EN ? item.en : item.vi) : '';
      q('.stage-go').href = item ? dir(active.path) + 'week-' + n + '.html' : active.path;
      q('.stage-go span').textContent = item ? T.openWeek + ' ' + n : T.openCourse;
      q('.stage-more').hidden = !item;
      track.style.setProperty('--done', road.length > 1 ? (n - 1) / (road.length - 1) : 0);
      track.querySelectorAll('button').forEach(function (b, i) {
        b.setAttribute('aria-pressed', String(i + 1 === n));
        b.classList.toggle('is-past', i + 1 < n);
      });
      try { localStorage.setItem(STORE, JSON.stringify({ course: active.code, weeks: weeks })); } catch (e) { /* bỏ qua */ }
    }

    function showCourse(c, from) {
      active = c;
      var color = 'var(--stage-' + (c.hue || 'blue') + ')';
      stage.style.setProperty('--dot', color);
      if (from && !CALM) {
        // Màu môn mới loang ra từ nút vừa bấm
        var a = stage.getBoundingClientRect(), b = from.getBoundingClientRect();
        var wipe = document.createElement('i');
        wipe.className = 'stage-wipe';
        wipe.style.cssText = '--x:' + (b.left + b.width / 2 - a.left) + 'px;--y:' + (b.top + b.height / 2 - a.top) + 'px;background:' + color;
        stage.insertBefore(wipe, q('.stage-glow'));
        // Hẹn giờ thay cho animationend: Tab chạy nền vẫn kết thúc đúng màu
        setTimeout(function () { stage.style.setProperty('--stage', color); wipe.remove(); }, 760);
      } else stage.style.setProperty('--stage', color);

      stage.querySelectorAll('[role="tab"]').forEach(function (t) {
        var on = t.getAttribute('data-code') === c.code;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      q('.stage-panel').setAttribute('aria-labelledby', 'tab-' + c.code);
      q('h2').textContent = name(c);
      q('.stage-more').href = c.path;
      artEl.innerHTML = art(c);
      track.hidden = !(c.roadmap || []).length;
      track.innerHTML = (c.roadmap || []).map(function (r, i) {
        return '<button type="button" data-week="' + (i + 1) + '" aria-label="' + T.week + ' ' + (i + 1) + ': ' + esc(EN ? r.en : r.vi) + '">' + (i + 1) + '</button>';
      }).join('');
      showWeek(weekOf(c));
      replay(copy, 'is-swap');
      replay(artEl, 'is-swap');
      replay(track, 'is-swap');
    }

    stage.addEventListener('click', function (e) {
      var tab = e.target.closest('[role="tab"]'), wk = e.target.closest('[data-week]');
      if (tab && tab.getAttribute('data-code') !== active.code) {
        showCourse(nowCourses.filter(function (c) { return c.code === tab.getAttribute('data-code'); })[0], tab);
      } else if (wk) { showWeek(+wk.getAttribute('data-week')); replay(q('.stage-week'), 'is-swap'); }
    });
    q('.stage-tabs').addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var tabs = [].slice.call(stage.querySelectorAll('[role="tab"]'));
      var next = tabs[(tabs.indexOf(document.activeElement) + d + tabs.length) % tabs.length];
      next.focus(); next.click();
    });
    if (!CALM && matchMedia('(hover: hover)').matches) {
      stage.addEventListener('pointermove', function (e) {
        var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        stage.style.setProperty('--mx', x * 100 + '%');
        stage.style.setProperty('--my', y * 100 + '%');
        stage.style.setProperty('--px', (x - 0.5).toFixed(3));
        stage.style.setProperty('--py', (y - 0.5).toFixed(3));
      });
    }
    showCourse(active);

    /* ---------- Người gõ code ---------- */
    var term = document.getElementById('term'), timer, step = 0, typed = '';
    if (!term) return;
    var cmdEl = term.querySelector('span'), outEl = term.querySelector('.term-out');
    // Đi hết tuần 1 của các môn rồi sang tuần 2...
    var reel = [];
    for (var w = 1; w <= 20; w++) nowCourses.forEach(function (c) { if ((c.roadmap || [])[w - 1]) reel.push([c, w]); });

    // Tô màu cú pháp cho đoạn đã gõ
    function put(s) {
      typed = s;
      cmdEl.innerHTML = esc(s).replace(/^\w+/, '<b>$&</b>').replace(/&#39;\w*(&#39;)?/, '<em>$&</em>').replace(/, (\d+)/, ', <u>$1</u>');
    }
    function type(c, n, then) {
      var item = (c.roadmap || [])[n - 1], text = (EN ? 'thisWeek' : 'tuanNayHocGi') + "('" + code(c) + "'" + (item ? ', ' + n : '') + ')', i = 0;
      clearTimeout(timer);
      outEl.textContent = '→ ' + (item ? (EN ? item.en : item.vi) : name(c));
      if (CALM) { put(text); term.className = 'term is-done'; return; }
      // Giữ phần đầu giống nhau, chỉ gõ lại đoạn khác
      while (i < text.length && typed[i] === text[i]) i++;
      term.className = 'term is-typing';
      (function tick() {
        var now = typed;
        if (now.length > i && now !== text.slice(0, now.length)) { put(now.slice(0, -1)); timer = setTimeout(tick, 22); }
        else if (now.length < text.length) { put(text.slice(0, now.length + 1)); timer = setTimeout(tick, 70); }
        else { term.className = 'term is-done'; if (then) timer = setTimeout(then, 2600); }
      })();
    }
    function play() { var r = reel[step++ % reel.length]; type(r[0], r[1], play); }

    if (CALM || !reel.length) type(active, weekOf(active)); else play();
    stage.addEventListener('click', function (e) {
      if (e.target.closest('[role="tab"],[data-week]')) type(active, weekOf(active));
    });
  })();

  /* ---------- Lưới môn học ---------- */
  var gridEl = document.getElementById('course-grid');
  var filterEl = document.getElementById('course-filter');
  if (gridEl) {
    gridEl.innerHTML = COURSES.slice().sort(function (a, b) { return (isOpen(a) ? 0 : 1) - (isOpen(b) ? 0 : 1); }).map(function (c) {
      var t = TERMS.filter(function (x) { return x.id === c.term; })[0], path = esc(c.path);
      return '<article class="course-card' + (isOpen(c) ? '' : ' is-soon') + '"' + hue(c) + ' data-term="' + esc(c.term || 'soon') + '">' +
        '<a class="course-cover" href="' + path + '" tabindex="-1" aria-hidden="true"><img src="' + (EN ? '../' : '') + esc(EN && c.coverEn || c.cover) + '" alt="" loading="lazy" width="640" height="360">' +
        '<span class="cover-status">' + (isOpen(c) ? T.open : T.soon) + '</span></a>' +
        '<div class="course-body"><div class="course-tags"><span class="tag">' + I(c.lucide) + esc(EN ? c.fieldEn : c.field) + '</span></div>' +
        '<h3><a href="' + path + '">' + esc(name(c)) + '</a></h3>' +
        '<p class="course-alt">' + esc(code(c)) + ' · ' + esc(EN ? c.name : c.englishName) + '</p>' +
        '<p class="course-desc">' + esc(EN ? c.descEn : c.desc) + '</p>' +
        '<ul class="course-meta"><li>' + I('calendar') + esc(t ? termName(t) : T.soon) + '</li><li>' + I('book-open') + esc(c.weeks) + ' ' + T.weeks + '</li>' +
        (c.project ? '<li>' + I('clipboard-list') + T.hasProject + '</li>' : '') + '</ul>' +
        '<a class="outline-button course-cta" href="' + path + '">' + T.details + I('arrow-right') + '</a></div></article>';
    }).join('');

    var filters = [['all', T.all]].concat(TERMS.filter(function (t) { return COURSES.some(function (c) { return c.term === t.id; }); }).map(function (t) { return [t.id, termName(t)]; }));
    if (COURSES.some(function (c) { return !c.term; })) filters.push(['soon', T.soon]);
    filterEl.innerHTML = filters.map(function (f, i) { return '<button type="button" data-term="' + esc(f[0]) + '" aria-pressed="' + !i + '">' + esc(f[1]) + '</button>'; }).join('');
    filterEl.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      filterEl.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var update = function () {
        gridEl.querySelectorAll('.course-card').forEach(function (el) { el.hidden = b.getAttribute('data-term') !== 'all' && el.getAttribute('data-term') !== b.getAttribute('data-term'); });
      };
      if (document.startViewTransition && !CALM) document.startViewTransition(update).ready.catch(function () { /* bấm liên tiếp thì bỏ hiệu ứng cũ */ }); else update();
    });
    if (!CALM) gridEl.querySelectorAll('.course-card').forEach(function (el, i) { el.style.viewTransitionName = 'course-' + i; });
  }

  /* ---------- Cổng đồ án ---------- */
  var projectEl = document.getElementById('project-list');
  if (projectEl) {
    var projects = COURSES.filter(function (c) { return isOpen(c) && c.project; });
    if (!projects.length) projectEl.closest('section').hidden = true;
    projectEl.innerHTML = projects.map(function (c) {
      return '<article class="project"' + hue(c) + '><header><h3><b>' + esc(code(c)) + '</b>' + esc(name(c)) + '</h3>' +
        '<a class="primary-button" href="' + esc(c.project) + '">' + T.portal + I('arrow-right') + '</a></header>' +
        '<ol class="route">' + T.steps.map(function (s, i) {
          return '<li style="--i:' + i + '"><a href="' + esc(s[0] === 'project' ? c.project : dir(c.project) + s[0]) + '"><span class="route-icon">' + I(s[1]) + '</span>' + esc(s[2]) + '</a></li>';
        }).join('') + '</ol></article>';
    }).join('');
  }

  /* ---------- Hiện dần khi cuộn tới ---------- */
  if ('IntersectionObserver' in window && !CALM) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.section-head, .course-card, .project, .tile').forEach(function (el) {
      el.classList.add('reveal');
      var i = [].indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--d', (i % 3) * 80 + 'ms');
      io.observe(el);
    });
  }
})();
