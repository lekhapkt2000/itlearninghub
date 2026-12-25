/*
 * Trang chủ IT Learning Hub (vi + en). Mọi nội dung môn học lấy từ data/courses.js
 * (window.TERMS, window.COURSES): Môn chia theo học kỳ, cổng đồ án, lộ trình tuần.
 */
(function () {
  var EN = document.documentElement.lang === 'en';
  var ROOT = EN ? '../' : '';
  var TERMS = window.TERMS || [];
  var COURSES = window.COURSES || [];

  var T = EN ? {
    weeks: function (n) { return n + ' weeks'; },
    courses: function (n) { return n + (n === 1 ? ' course' : ' courses'); },
    now: 'In progress', past: 'Past semester', soon: 'Coming soon', all: 'All',
    soonTitle: 'Coming soon', soonRange: 'Opens in the semester it is taught',
    start: 'Start learning', project: 'Project portal', locked: 'Not open yet',
    empty: 'No course matches your search.', week: 'WEEK', learn: 'Open week',
    steps: [
      ['project', 'Requirements', 'What to build and how it is graded'],
      ['dang-ky-de-tai.html', 'Register topic', 'One form per group, OTP verified'],
      ['danh-sach-de-tai.html', 'Topic list', 'See what other groups chose'],
      ['tim-nhom.html', 'Find a group', 'Post or browse open spots'],
      ['tien-do.html', 'Submit progress', 'Links checked automatically'],
      ['lich-bao-ve.html', 'Final presentation', 'Schedule or video submission']
    ],
    nextTerm: 'No semester yet'
  } : {
    weeks: function (n) { return n + ' tuần'; },
    courses: function (n) { return n + ' môn'; },
    now: 'Đang diễn ra', past: 'Kỳ trước', soon: 'Sắp mở', all: 'Tất cả',
    soonTitle: 'Sắp mở', soonRange: 'Mở vào học kỳ môn được giảng dạy',
    start: 'Vào học', project: 'Cổng đồ án', locked: 'Chưa mở',
    empty: 'Không có môn nào khớp với từ khóa.', week: 'TUẦN', learn: 'Học tuần này',
    steps: [
      ['project', 'Yêu cầu đồ án', 'Làm gì và chấm điểm thế nào'],
      ['dang-ky-de-tai.html', 'Đăng ký đề tài', 'Mỗi nhóm 1 form, xác thực OTP'],
      ['danh-sach-de-tai.html', 'Danh sách đề tài', 'Xem các nhóm khác đã chọn gì'],
      ['tim-nhom.html', 'Tìm nhóm', 'Đăng tin hoặc tìm nhóm còn chỗ'],
      ['tien-do.html', 'Nộp tiến độ', 'Kiểm tra link tự động'],
      ['lich-bao-ve.html', 'Báo cáo cuối kỳ', 'Đặt lịch hoặc nộp video']
    ],
    nextTerm: 'Chưa có học kỳ'
  };

  var ARROW = '<span aria-hidden="true">›</span>';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function svg(paths, sw) {
    return '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.6) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }
  function name(c) { return EN ? c.englishName : c.name; }
  function altName(c) { return EN ? c.name : c.englishName; }
  function pick(c, key) { return (EN && c[key + 'En']) || c[key]; }
  function dir(path) { return path.replace(/[^\/]*$/, ''); }
  function isOpen(c) { return c.status === 'active'; }
  function hueStyle(c) { return ' style="--c:var(--hue-' + esc(c.hue || 'blue') + ')"'; }

  var current = TERMS.filter(function (t) { return t.current; })[0] || TERMS[0] || null;
  var termOrder = TERMS.slice().sort(function (a, b) { return a.current ? -1 : b.current ? 1 : String(b.id).localeCompare(String(a.id)); });
  var termCourses = function (id) { return COURSES.filter(function (c) { return c.term === id && (isOpen(c) || c.term); }); };
  var soon = COURSES.filter(function (c) { return !c.term || !TERMS.some(function (t) { return t.id === c.term; }); });
  var nowCourses = current ? termCourses(current.id).filter(isOpen) : [];

  /* ---------- Hero ---------- */
  var termLabel = current ? (EN ? current.en : current.vi) : T.nextTerm;
  document.querySelectorAll('[data-term-label]').forEach(function (el) { el.textContent = termLabel; });
  var stat = function (k, v) { var el = document.querySelector('[data-stat="' + k + '"]'); if (el) el.textContent = v; };
  stat('courses', nowCourses.length);
  stat('weeks', COURSES.filter(isOpen).reduce(function (s, c) { return s + (c.weeks || 0); }, 0));
  stat('projects', COURSES.filter(function (c) { return isOpen(c) && c.project; }).length);

  var heroList = document.getElementById('hero-term-list');
  if (heroList) {
    heroList.innerHTML = nowCourses.map(function (c) {
      return '<li' + hueStyle(c) + '><a class="now-item" href="' + ROOT + esc(c.path) + '">' +
        '<span class="now-icon">' + svg(c.icon) + '</span>' +
        '<span class="now-text"><b>' + esc(c.code) + '</b><span>' + esc(name(c)) + '</span></span>' +
        (c.project ? '<span class="now-tag">' + T.project + '</span>' : '<span class="now-tag is-plain">' + T.weeks(c.weeks) + '</span>') +
        '</a></li>';
    }).join('') || '<li class="now-empty">' + esc(T.soonRange) + '</li>';
  }

  /* ---------- Courses by semester ---------- */
  function card(c) {
    var open = isOpen(c);
    var topics = (pick(c, 'topics') || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    var search = [c.code, c.name, c.englishName, c.category, (c.topics || []).join(' '), (c.topicsEn || []).join(' ')].join(' ').toLowerCase();
    return '<article class="cc' + (open ? '' : ' is-soon') + '"' + hueStyle(c) + ' data-search="' + esc(search) + '">' +
      '<div class="cc-head">' +
      '<span class="cc-icon">' + svg(c.icon) + '</span>' +
      '<div class="cc-id"><span class="cc-code">' + esc(c.code) + '</span><span class="cc-cat">' + esc(pick(c, 'category')) + '</span></div>' +
      '<span class="cc-pill">' + (open ? T.weeks(c.weeks) : T.soon) + '</span>' +
      '</div>' +
      '<h3>' + esc(name(c)) + '</h3>' +
      '<p class="cc-alt">' + esc(altName(c)) + '</p>' +
      '<p class="cc-desc">' + esc(pick(c, 'desc')) + '</p>' +
      (topics ? '<ul class="cc-topics">' + topics + '</ul>' : '') +
      '<div class="cc-actions">' +
      (open
        ? '<a class="cc-btn is-primary" href="' + ROOT + esc(c.path) + '">' + T.start + ' ' + ARROW + '</a>' +
          (c.project ? '<a class="cc-btn" href="' + (EN ? '#projects' : '#do-an') + '">' + T.project + '</a>' : '')
        : '<span class="cc-btn is-disabled">' + T.locked + '</span>') +
      '</div></article>';
  }

  function group(key, title, badge, badgeClass, range, list) {
    return '<section class="term-group" data-group="' + esc(key) + '">' +
      '<header class="term-head">' +
      '<h3>' + esc(title) + '</h3>' +
      (badge ? '<span class="term-badge ' + badgeClass + '">' + esc(badge) + '</span>' : '') +
      '<span class="term-meta">' + (range ? esc(range) + ' · ' : '') + T.courses(list.length) + '</span>' +
      '</header>' +
      '<div class="cc-grid' + (key === 'soon' ? ' is-compact' : '') + '">' + list.map(card).join('') + '</div>' +
      '</section>';
  }

  var groupsEl = document.getElementById('course-groups');
  var tabsEl = document.getElementById('term-tabs');
  var searchEl = document.getElementById('course-search');
  var emptyEl = document.getElementById('course-empty');
  var tabs = [];
  if (groupsEl) {
    var html = '';
    termOrder.forEach(function (t) {
      var list = termCourses(t.id);
      if (!list.length) return;
      html += group(t.id, EN ? t.en : t.vi, t.current ? T.now : T.past, t.current ? 'is-now' : 'is-past', t.range, list);
      tabs.push({ key: t.id, label: EN ? t.en : t.vi, count: list.length, now: !!t.current });
    });
    if (soon.length) {
      html += group('soon', T.soonTitle, '', '', T.soonRange, soon);
      tabs.push({ key: 'soon', label: T.soon, count: soon.length });
    }
    groupsEl.innerHTML = html;
    if (tabs.length > 1) tabs.push({ key: 'all', label: T.all, count: COURSES.length });
  }

  var activeTab = tabs.length ? tabs[0].key : 'all';
  function applyFilter() {
    var q = searchEl ? searchEl.value.trim().toLowerCase() : '';
    var shown = 0;
    groupsEl.querySelectorAll('.term-group').forEach(function (g) {
      var inTab = q || activeTab === 'all' || g.getAttribute('data-group') === activeTab;
      var visible = 0;
      g.querySelectorAll('.cc').forEach(function (el) {
        var ok = inTab && (!q || el.getAttribute('data-search').indexOf(q) !== -1);
        el.hidden = !ok;
        if (ok) visible++;
      });
      g.hidden = !visible;
      shown += visible;
    });
    if (emptyEl) emptyEl.hidden = shown > 0;
    if (tabsEl) tabsEl.classList.toggle('is-muted', !!q);
  }
  if (tabsEl && tabs.length) {
    tabsEl.innerHTML = tabs.map(function (t) {
      return '<button type="button" role="tab" class="term-tab" data-tab="' + esc(t.key) + '" aria-selected="' + (t.key === activeTab) + '">' +
        (t.now ? '<span class="status-dot"></span>' : '') + esc(t.label) + '<span class="term-tab-count">' + t.count + '</span></button>';
    }).join('');
    tabsEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]');
      if (!b) return;
      activeTab = b.getAttribute('data-tab');
      tabsEl.querySelectorAll('[data-tab]').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
      if (searchEl) searchEl.value = '';
      applyFilter();
    });
  }
  if (searchEl) searchEl.addEventListener('input', applyFilter);
  if (groupsEl) applyFilter();

  /* ---------- Project portals ---------- */
  var projectEl = document.getElementById('project-list');
  var projects = COURSES.filter(function (c) { return isOpen(c) && c.project; });
  if (projectEl) {
    if (!projects.length) {
      var sec = document.getElementById(EN ? 'projects' : 'do-an');
      if (sec) sec.hidden = true;
    }
    projectEl.innerHTML = projects.map(function (c) {
      var base = ROOT + dir(c.project);
      var steps = T.steps.map(function (s, i) {
        var href = s[0] === 'project' ? ROOT + c.project : base + s[0];
        return '<li><a class="pj-step" href="' + esc(href) + '"><span class="pj-num">' + (i + 1) + '</span>' +
          '<span class="pj-text"><b>' + esc(s[1]) + '</b><small>' + esc(s[2]) + '</small></span></a></li>';
      }).join('');
      return '<article class="pj-card"' + hueStyle(c) + '>' +
        '<header class="pj-head"><span class="cc-icon">' + svg(c.icon) + '</span>' +
        '<div><span class="cc-code">' + esc(c.code) + '</span><h3>' + esc(name(c)) + '</h3></div>' +
        '<a class="cc-btn" href="' + esc(ROOT + c.path) + '">' + T.start + ' ' + ARROW + '</a></header>' +
        '<ol class="pj-steps">' + steps + '</ol></article>';
    }).join('');
  }

  /* ---------- Weekly roadmap ---------- */
  var rm = document.getElementById('roadmap');
  var withRoadmap = COURSES.filter(function (c) { return isOpen(c) && c.roadmap && c.roadmap.length; });
  if (rm && withRoadmap.length) {
    var tabsHtml = withRoadmap.map(function (c, i) {
      return '<button type="button" class="rm-tab" data-code="' + esc(c.code) + '"' + hueStyle(c) + ' aria-selected="' + (i === 0) + '">' + esc(c.code) + '</button>';
    }).join('');
    rm.innerHTML = '<div class="rm-tabs" role="tablist">' + tabsHtml + '</div>' +
      '<p class="rm-name"></p><div class="rm-track" role="tablist"></div>' +
      '<div class="rm-preview"><span class="rm-label">' + T.week + ' <b></b></span><h4></h4><p></p>' +
      '<a class="rm-cta" href="#">' + T.learn + ' ' + ARROW + '</a></div>';
    var cur = withRoadmap[0];
    var showWeek = function (n) {
      var w = cur.roadmap[n - 1];
      rm.querySelectorAll('.rm-node').forEach(function (b) { b.setAttribute('aria-selected', String(Number(b.getAttribute('data-week')) === n)); });
      rm.querySelector('.rm-label b').textContent = n < 10 ? '0' + n : String(n);
      rm.querySelector('.rm-preview h4').textContent = EN ? w.en : w.vi;
      rm.querySelector('.rm-preview p').textContent = (EN && w.topicsEn) || w.topics;
      rm.querySelector('.rm-cta').setAttribute('href', ROOT + dir(cur.path) + 'week-' + n + '.html');
    };
    var showCourse = function (code) {
      cur = withRoadmap.filter(function (c) { return c.code === code; })[0] || withRoadmap[0];
      rm.setAttribute('style', '--c:var(--hue-' + (cur.hue || 'blue') + ')');
      rm.querySelectorAll('.rm-tab').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-code') === cur.code)); });
      rm.querySelector('.rm-name').textContent = name(cur);
      rm.querySelector('.rm-track').innerHTML = cur.roadmap.map(function (w, i) {
        return '<button type="button" class="rm-node" data-week="' + (i + 1) + '" aria-label="' + T.week + ' ' + (i + 1) + '">' + (i + 1) + '</button>';
      }).join('');
      showWeek(1);
    };
    rm.addEventListener('click', function (e) {
      var tab = e.target.closest('.rm-tab');
      if (tab) return showCourse(tab.getAttribute('data-code'));
      var node = e.target.closest('.rm-node');
      if (node) showWeek(Number(node.getAttribute('data-week')));
    });
    showCourse(cur.code);
  } else if (rm) {
    rm.hidden = true;
  }
})();
