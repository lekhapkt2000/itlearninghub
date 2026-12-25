/*
 * Trang chủ IT Learning Hub (vi + en). Dữ liệu: data/courses.js (TERMS, COURSES).
 * Icon: assets/js/icons.js (Lucide). Gồm: Khung "Kỳ này", lưới khóa học có tìm kiếm,
 * lọc theo học kỳ và lĩnh vực, cổng đồ án.
 */
(function () {
  var EN = document.documentElement.lang === 'en';
  var ROOT = EN ? '../' : '';
  var TERMS = window.TERMS || [];
  var COURSES = window.COURSES || [];
  var I = function (name, cls) { return window.HubIcons ? HubIcons.svg(name, cls) : ''; };

  var T = EN ? {
    weeks: function (n) { return n + ' weeks'; },
    courses: function (n) { return n + (n === 1 ? ' course' : ' courses'); },
    now: 'In progress', soon: 'Coming soon', allTerms: 'All semesters', allFields: 'All fields',
    open: 'Open', details: 'View details', project: 'Project portal', hasProject: 'Has project',
    empty: 'No course matches your filters.', reset: 'Clear filters',
    soonNote: 'Opens in the semester it is taught',
    steps: [
      ['project', 'file-text', 'Requirements', 'Scope, criteria and milestones'],
      ['dang-ky-de-tai.html', 'user-plus', 'Register topic', 'Register a topic for your group'],
      ['danh-sach-de-tai.html', 'list-checks', 'Topic list', 'See topics already registered'],
      ['tim-nhom.html', 'users', 'Find a group', 'Team up with classmates'],
      ['tien-do.html', 'upload', 'Submit progress', 'Submit your report link per milestone'],
      ['lich-bao-ve.html', 'presentation', 'Final report', 'How to submit the final report']
    ],
    openPortal: 'Open portal',
    noTerm: 'No semester yet'
  } : {
    weeks: function (n) { return n + ' tuần'; },
    courses: function (n) { return n + ' khóa học'; },
    now: 'Đang diễn ra', soon: 'Sắp mở', allTerms: 'Mọi học kỳ', allFields: 'Tất cả lĩnh vực',
    open: 'Đang mở', details: 'Xem chi tiết', project: 'Cổng đồ án', hasProject: 'Có đồ án',
    empty: 'Không có khóa học nào phù hợp với bộ lọc.', reset: 'Xóa bộ lọc',
    soonNote: 'Mở vào học kỳ môn được giảng dạy',
    steps: [
      ['project', 'file-text', 'Yêu cầu đồ án', 'Phạm vi, tiêu chí và các mốc thời gian'],
      ['dang-ky-de-tai.html', 'user-plus', 'Đăng ký đề tài', 'Đăng ký đề tài cho nhóm của bạn'],
      ['danh-sach-de-tai.html', 'list-checks', 'Danh sách đề tài', 'Xem các đề tài đã được đăng ký'],
      ['tim-nhom.html', 'users', 'Tìm nhóm', 'Ghép nhóm với bạn cùng lớp'],
      ['tien-do.html', 'upload', 'Nộp tiến độ', 'Nộp link báo cáo theo từng mốc'],
      ['lich-bao-ve.html', 'presentation', 'Báo cáo cuối kỳ', 'Hướng dẫn nộp báo cáo cuối kỳ']
    ],
    openPortal: 'Vào cổng đồ án',
    noTerm: 'Chưa có học kỳ'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase(); }
  function name(c) { return EN ? c.englishName : c.name; }
  function altName(c) { return EN ? c.name : c.englishName; }
  function pick(c, key) { return (EN && c[key + 'En']) || c[key]; }
  function dir(path) { return path.replace(/[^\/]*$/, ''); }
  function isOpen(c) { return c.status === 'active'; }
  function hue(c) { return ' style="--c:var(--hue-' + esc(c.hue || 'blue') + ')"'; }
  function termOf(id) { return TERMS.filter(function (t) { return t.id === id; })[0] || null; }
  function termName(t) { return t ? (EN ? t.en : t.vi) : T.soon; }

  var current = TERMS.filter(function (t) { return t.current; })[0] || TERMS[0] || null;
  var nowCourses = COURSES.filter(function (c) { return current && c.term === current.id && isOpen(c); });

  /* ---------- Hero ---------- */
  document.querySelectorAll('[data-term-label]').forEach(function (el) { el.textContent = current ? termName(current) : T.noTerm; });
  var stat = function (k, v) { var el = document.querySelector('[data-stat="' + k + '"]'); if (el) el.textContent = v; };
  stat('courses', nowCourses.length);
  stat('weeks', COURSES.filter(isOpen).reduce(function (s, c) { return s + (c.weeks || 0); }, 0));
  stat('projects', COURSES.filter(function (c) { return isOpen(c) && c.project; }).length);
  stat('total', COURSES.length);

  var heroList = document.getElementById('hero-term-list');
  if (heroList) {
    heroList.innerHTML = nowCourses.map(function (c) {
      return '<li><a class="now-item" href="' + ROOT + esc(c.path) + '"' + hue(c) + '>' +
        '<span class="now-icon">' + I(c.lucide) + '</span>' +
        '<span class="now-text"><b>' + esc(c.code) + '</b><span>' + esc(name(c)) + '</span></span>' +
        '<span class="now-weeks">' + T.weeks(c.weeks) + '</span>' +
        I('chevron-right', 'now-arrow') + '</a></li>';
    }).join('') || '<li class="now-empty">' + esc(T.soonNote) + '</li>';
  }

  /* ---------- Course grid ---------- */
  var gridEl = document.getElementById('course-grid');
  var searchEl = document.getElementById('course-search');
  var termEl = document.getElementById('course-term');
  var fieldsEl = document.getElementById('course-fields');
  var countEl = document.getElementById('course-count');
  var emptyEl = document.getElementById('course-empty');
  var state = { q: '', term: current ? current.id : 'all', field: '' };

  function card(c) {
    var open = isOpen(c);
    var t = termOf(c.term);
    var hay = norm([c.code, c.name, c.englishName, c.field, c.fieldEn, c.desc, c.descEn].join(' '));
    return '<article class="course-card' + (open ? '' : ' is-soon') + '"' + hue(c) + ' data-term="' + esc(c.term || 'soon') + '" data-field="' + esc(c.field) + '" data-search="' + esc(hay) + '">' +
      '<a class="course-cover" href="' + ROOT + esc(c.path) + '" tabindex="-1" aria-hidden="true"><img src="' + ROOT + esc(c.cover) + '" alt="" loading="lazy" width="640" height="360">' +
      '<span class="cover-status">' + (open ? T.open : T.soon) + '</span></a>' +
      '<div class="course-body">' +
      '<div class="course-tags"><span class="tag">' + I(c.lucide) + esc(pick(c, 'field')) + '</span></div>' +
      '<h3><a href="' + ROOT + esc(c.path) + '">' + esc(name(c)) + '</a></h3>' +
      '<p class="course-alt">' + esc(c.code) + ' · ' + esc(altName(c)) + '</p>' +
      '<p class="course-desc">' + esc(pick(c, 'desc')) + '</p>' +
      '<ul class="course-meta">' +
      '<li>' + I('calendar') + esc(t ? termName(t) : T.soon) + '</li>' +
      '<li>' + I('book-open') + T.weeks(c.weeks) + '</li>' +
      (c.project ? '<li>' + I('clipboard-list') + T.hasProject + '</li>' : '') +
      '</ul>' +
      '<a class="outline-button course-cta" href="' + ROOT + esc(c.path) + '">' + T.details + I('arrow-right') + '</a>' +
      '</div></article>';
  }

  if (gridEl) {
    gridEl.innerHTML = COURSES.slice().sort(function (a, b) { return (isOpen(a) ? 0 : 1) - (isOpen(b) ? 0 : 1); }).map(card).join('');

    if (termEl) {
      var opts = TERMS.map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(termName(t)) + (t.current ? ' · ' + T.now : '') + '</option>'; });
      if (COURSES.some(function (c) { return !termOf(c.term); })) opts.push('<option value="soon">' + T.soon + '</option>');
      termEl.innerHTML = '<option value="all">' + T.allTerms + '</option>' + opts.join('');
      termEl.value = state.term;
      termEl.addEventListener('change', function () { state.term = termEl.value; apply(); });
    }
    if (fieldsEl) {
      var fields = [];
      COURSES.forEach(function (c) { if (fields.indexOf(c.field) === -1) fields.push(c.field); });
      fieldsEl.innerHTML = '<button type="button" class="chip" data-field="" aria-pressed="true">' + I('layout-grid') + T.allFields + '<span class="n">' + COURSES.length + '</span></button>' +
        fields.map(function (f) {
          var list = COURSES.filter(function (x) { return x.field === f; });
          return '<button type="button" class="chip" data-field="' + esc(f) + '" aria-pressed="false">' + esc(EN ? list[0].fieldEn : f) + '<span class="n">' + list.length + '</span></button>';
        }).join('');
      fieldsEl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-field]');
        if (!b) return;
        state.field = b.getAttribute('data-field');
        fieldsEl.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        apply();
      });
    }
    if (searchEl) searchEl.addEventListener('input', function () { state.q = norm(searchEl.value.trim()); apply(); });
    var resetEl = document.getElementById('course-reset');
    if (resetEl) resetEl.addEventListener('click', function () {
      state = { q: '', term: 'all', field: '' };
      if (searchEl) searchEl.value = '';
      if (termEl) termEl.value = 'all';
      if (fieldsEl) fieldsEl.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', String(!x.getAttribute('data-field'))); });
      apply();
    });

    // The hero search fills the course search and jumps to the grid.
    var heroForm = document.getElementById('hero-search');
    if (heroForm) heroForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = heroForm.querySelector('input').value;
      if (searchEl) searchEl.value = v;
      state.q = norm(v.trim());
      if (state.q) { state.term = 'all'; if (termEl) termEl.value = 'all'; }
      apply();
      document.getElementById(EN ? 'courses' : 'khoa-hoc').scrollIntoView({ behavior: 'smooth' });
    });
    apply();
  }

  function apply() {
    var shown = 0;
    gridEl.querySelectorAll('.course-card').forEach(function (el) {
      var ok = (state.term === 'all' || el.getAttribute('data-term') === state.term) &&
        (!state.field || el.getAttribute('data-field') === state.field) &&
        (!state.q || el.getAttribute('data-search').indexOf(state.q) !== -1);
      if (ok && el.hidden) {
        // Card coming back into view after a filter change: Replay a short entrance.
        el.classList.remove('is-pop');
        void el.offsetWidth;
        el.style.animationDelay = (shown % 3) * 50 + 'ms';
        el.classList.add('is-pop');
      }
      el.hidden = !ok;
      if (ok) shown++;
    });
    if (countEl) countEl.textContent = T.courses(shown);
    if (emptyEl) emptyEl.hidden = shown > 0;
  }

  /* ---------- Project portals ---------- */
  var projectEl = document.getElementById('project-list');
  var projects = COURSES.filter(function (c) { return isOpen(c) && c.project; });
  if (projectEl) {
    if (!projects.length) { var sec = projectEl.closest('section'); if (sec) sec.hidden = true; }
    projectEl.innerHTML = projects.map(function (c) {
      var base = ROOT + dir(c.project);
      return '<article class="project-card"' + hue(c) + '>' +
        '<header><span class="now-icon">' + I(c.lucide) + '</span><div><b>' + esc(c.code) + '</b><h3>' + esc(name(c)) + '</h3></div>' +
        '<a class="primary-button" href="' + esc(ROOT + c.project) + '">' + T.openPortal + I('arrow-right') + '</a></header>' +
        '<ol class="project-steps">' + T.steps.map(function (s, i) {
          var href = s[0] === 'project' ? ROOT + c.project : base + s[0];
          return '<li><a href="' + esc(href) + '"><span class="step-icon">' + I(s[1]) + '<span class="step-n">' + (i + 1) + '</span></span>' +
            '<span class="step-text"><b>' + esc(s[2]) + '</b><span>' + esc(s[3]) + '</span></span>' + I('chevron-right', 'step-arrow') + '</a></li>';
        }).join('') + '</ol></article>';
    }).join('');
  }

  /* ---------- Gợi ý tìm nhanh trong hero ---------- */
  var hintsEl = document.getElementById('hero-hints');
  if (hintsEl && nowCourses.length) {
    hintsEl.insertAdjacentHTML('beforeend', nowCourses.map(function (c) {
      return '<button type="button" data-q="' + esc(c.code) + '">' + esc(c.code) + '</button>';
    }).join(''));
    hintsEl.hidden = false;
  }
  document.querySelectorAll('[data-q]').forEach(function (b) {
    b.addEventListener('click', function () {
      var form = document.getElementById('hero-search');
      if (!form) return;
      form.querySelector('input').value = b.getAttribute('data-q');
      form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true }));
    });
  });

  /* ---------- Hiện dần khi cuộn tới ---------- */
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    ['.section-head', '.toolbar', '.course-card', '.project-card', '.feature', '.cta-band'].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el, i) {
        el.classList.add('reveal');
        el.style.transitionDelay = (i % 4) * 70 + 'ms';
        io.observe(el);
      });
    });
  }
})();
