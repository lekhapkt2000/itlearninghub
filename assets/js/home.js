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
    doTask: 'Exercises', tasks: 'exercises', parts: 'sections', ask: 'whereToLearn', read: function (n) { return 'About ' + n + ' min read'; },
    steps: [
      ['project', 'file-text', 'Requirements'], ['dang-ky-de-tai.html', 'user-plus', 'Register topic'], ['danh-sach-de-tai.html', 'list-checks', 'Topic list'],
      ['tim-nhom.html', 'users', 'Find a group'], ['tien-do.html', 'upload', 'Submit progress'], ['lich-bao-ve.html', 'presentation', 'Final report']
    ]
  } : {
    week: 'Tuần', openWeek: 'Mở tuần', openCourse: 'Trang môn học', soon: 'Sắp mở', all: 'Tất cả', pickWeek: 'Chọn tuần', portal: 'Vào cổng đồ án',
    open: 'Đang mở', details: 'Xem chi tiết', weeks: 'tuần', hasProject: 'Có đồ án',
    doTask: 'Làm bài tập', tasks: 'bài tập', parts: 'phần nội dung', ask: 'hocODau', read: function (n) { return 'Khoảng ' + n + ' phút đọc'; },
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
      '<div class="stage-tabs" role="tablist">' + nowCourses.map(function (c) {
        return '<button type="button" role="tab" id="tab-' + esc(c.code) + '" aria-controls="stage-panel" data-code="' + esc(c.code) + '" title="' + esc(name(c)) + '">' + I(c.lucide) + esc(code(c)) + '</button>';
      }).join('') + '</div>' +
      '<div class="stage-panel" id="stage-panel" role="tabpanel">' +
      '<div class="stage-copy"><div class="stage-week" aria-live="polite"><p class="stage-kicker"></p><h2></h2><ul class="stage-topics"></ul><ul class="stage-info"></ul></div>' +
      '<div class="stage-actions"><a class="stage-go"><span></span>' + I('arrow-right') + '</a><a class="stage-more stage-task">' + T.doTask + '</a><a class="stage-more stage-course">' + T.openCourse + '</a></div></div>' +
      '<div class="stage-art"></div></div>' +
      '<div class="track" role="group" aria-label="' + T.pickWeek + '"></div>';

    var q = function (s) { return stage.querySelector(s); };
    var copy = q('.stage-copy'), artEl = q('.stage-art'), track = q('.track');

    function replay(el, cls) { if (CALM) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

    function weekOf(c) { return Math.min(Math.max(+weeks[c.code] || 1, 1), (c.roadmap || []).length || 1); }

    function showWeek(n) {
      var road = active.roadmap || [], item = road[n - 1];
      weeks[active.code] = n;
      var info = EN && active.viOnly ? [] : (active.info || [])[n - 1] || [], base = dir(active.path) + 'week-' + n;
      q('.stage-kicker').textContent = name(active) + (item ? ' · ' + T.week + ' ' + n : '');
      q('h2').textContent = item ? (EN ? item.en : item.vi) : name(active);
      q('.stage-topics').innerHTML = item ? (EN ? item.topicsEn : item.topics).split(' · ').map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') : '';
      q('.stage-info').innerHTML = [
        info[0] ? ['clipboard-list', info[0] + ' ' + T.tasks] : null,
        info[1] ? ['book-open', info[1] + ' ' + T.parts] : null,
        info[2] ? ['clock', T.read(Math.max(5, Math.round(info[2] / 200)))] : null
      ].filter(Boolean).map(function (x) { return '<li>' + I(x[0]) + x[1] + '</li>'; }).join('');
      q('.stage-go').href = item ? base + '.html' : active.path;
      q('.stage-go span').textContent = item ? T.openWeek + ' ' + n : T.openCourse;
      q('.stage-task').hidden = !info[0];
      q('.stage-task').href = base + '-bai-tap.html';
      track.style.setProperty('--done', road.length > 1 ? (n - 1) / (road.length - 1) : 0);
      track.querySelectorAll('button').forEach(function (b, i) {
        b.setAttribute('aria-pressed', String(i + 1 === n));
        b.classList.toggle('is-past', i + 1 < n);
      });
      try { localStorage.setItem(STORE, JSON.stringify({ course: active.code, weeks: weeks })); } catch (e) { /* bỏ qua */ }
    }

    function showCourse(c) {
      active = c;
      stage.style.setProperty('--stage', 'var(--hue-' + (c.hue || 'blue') + ')');

      stage.querySelectorAll('[role="tab"]').forEach(function (t) {
        var on = t.getAttribute('data-code') === c.code;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      q('.stage-panel').setAttribute('aria-labelledby', 'tab-' + c.code);
      q('.stage-course').href = c.path;
      artEl.innerHTML = art(c);
      track.hidden = !(c.roadmap || []).length;
      track.innerHTML = (c.roadmap || []).map(function (r, i) {
        return '<button type="button" data-week="' + (i + 1) + '" data-name="' + esc(EN ? r.en : r.vi) + '" aria-label="' + T.week + ' ' + (i + 1) + ': ' + esc(EN ? r.en : r.vi) + '">' + (i + 1) + '</button>';
      }).join('');
      showWeek(weekOf(c));
      replay(copy, 'is-swap');
      replay(artEl, 'is-swap');
      replay(track, 'is-swap');
    }

    stage.addEventListener('click', function (e) {
      var tab = e.target.closest('[role="tab"]'), wk = e.target.closest('[data-week]');
      if (tab && tab.getAttribute('data-code') !== active.code) {
        showCourse(nowCourses.filter(function (c) { return c.code === tab.getAttribute('data-code'); })[0]);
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
        stage.style.setProperty('--px', (x - 0.5).toFixed(3));
        stage.style.setProperty('--py', (y - 0.5).toFixed(3));
      });
    }
    showCourse(active);

    /* ---------- Người gõ code ---------- */
    var term = document.getElementById('term');
    if (!term) return;
    // Terminal: Gõ một từ khóa, trả về tuần có dạy từ khóa đó. Bấm kết quả thì thẻ bên dưới nhảy tới đúng tuần.
    var cmdEl = term.querySelector('.term-cmd span'), outEl = term.querySelector('.term-out'), words = [], timer, step = 0, hit;
    nowCourses.forEach(function (c) {
      (c.roadmap || []).forEach(function (r, i) {
        (EN ? r.topicsEn : r.topics).split(' · ').forEach(function (w) { if (w.length > 2 && w.length < 17) words.push([w, c, i + 1]); });
      });
    });
    if (!words.length) { term.hidden = true; return; }
    function put(s) { cmdEl.innerHTML = esc(s).replace(/^\w+/, '<b>$&</b>').replace(/&#39;.*?(&#39;|$)/, '<em>$&</em>'); }
    function next() {
      // Bước nhảy 17 để từ khóa đan xen giữa các môn, bỏ qua tuần đang mở bên dưới
      do { hit = words[(step++ * 17 + 5) % words.length]; } while (hit[1] === active && hit[2] === weeks[active.code] && step < 500);
      var text = T.ask + "('" + hit[0] + "')", n = 0;
      if (CALM) { put(text); show(); return; }
      term.className = 'term is-typing';
      (function tick() {
        put(text.slice(0, ++n));
        if (n < text.length) timer = setTimeout(tick, 65); else timer = setTimeout(function () { show(); timer = setTimeout(next, 3600); }, 250);
      })();
    }
    function show() {
      term.className = 'term is-done';
      outEl.innerHTML = '→ <b>' + esc(code(hit[1])) + '</b> · ' + T.week + ' ' + hit[2] + I('arrow-right');
    }
    outEl.addEventListener('click', function () {
      if (!hit || !term.classList.contains('is-done')) return;
      weeks[hit[1].code] = hit[2];
      showCourse(hit[1]);
    });
    term.addEventListener('pointerenter', function () { if (term.classList.contains('is-done')) clearTimeout(timer); });
    term.addEventListener('pointerleave', function () { if (term.classList.contains('is-done') && !CALM) { clearTimeout(timer); timer = setTimeout(next, 1200); } });
    next();
  })();

  /* ---------- Lưới môn học ---------- */
  var gridEl = document.getElementById('course-grid');
  var filterEl = document.getElementById('course-filter');
  if (gridEl) {
    gridEl.innerHTML = COURSES.slice().sort(function (a, b) { return (isOpen(a) ? 0 : 1) - (isOpen(b) ? 0 : 1); }).map(function (c) {
      var path = esc(c.path);
      return '<article class="course-card' + (isOpen(c) ? '' : ' is-soon') + '"' + hue(c) + ' data-status="' + (isOpen(c) ? 'open' : 'soon') + '">' +
        '<a class="course-cover" href="' + path + '" tabindex="-1" aria-hidden="true"><img src="' + (EN ? '../' : '') + esc(EN && c.coverEn || c.cover) + '" alt="" loading="lazy" width="640" height="360">' +
        '<span class="cover-status">' + (isOpen(c) ? T.open : T.soon) + '</span></a>' +
        '<div class="course-body"><div class="course-tags"><span class="tag">' + I(c.lucide) + esc(EN ? code(c) : c.englishName) + '</span></div>' +
        '<h3><a href="' + path + '">' + esc(name(c)) + '</a></h3>' +
        '<ul class="course-meta"><li>' + I('book-open') + esc(c.weeks) + ' ' + T.weeks + '</li>' +
        (c.project ? '<li>' + I('clipboard-list') + T.hasProject + '</li>' : '') + '</ul>' +
        '<a class="outline-button course-cta" href="' + path + '">' + T.details + I('arrow-right') + '</a></div></article>';
    }).join('');

    // Lọc theo trạng thái. Học kỳ chỉ dùng nội bộ và trong admin, không hiện cho sinh viên.
    var filters = [['all', T.all], ['open', T.open], ['soon', T.soon]];
    filterEl.hidden = COURSES.every(isOpen) || !COURSES.some(isOpen);
    filterEl.innerHTML = filters.map(function (f, i) { return '<button type="button" data-status="' + esc(f[0]) + '" aria-pressed="' + !i + '">' + esc(f[1]) + '</button>'; }).join('');
    filterEl.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      filterEl.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var update = function () {
        gridEl.querySelectorAll('.course-card').forEach(function (el) { el.hidden = b.getAttribute('data-status') !== 'all' && el.getAttribute('data-status') !== b.getAttribute('data-status'); });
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
