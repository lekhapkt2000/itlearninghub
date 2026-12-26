/*
 * Kiểm tra sơ đồ StarUML (.mdj) cho IS201, chạy hoàn toàn trên trình duyệt:
 * File không được gửi đi đâu, không cần đăng nhập, không gọi API.
 *
 * Gắn vào trang: <div class="uml-check" data-week="2"></div>
 * Phần phân tích (UmlCheck.analyze) tách khỏi giao diện để kiểm thử riêng.
 *
 * Tên kiểu và giá trị mặc định theo metamodel của StarUML
 * (github.com/staruml/metadata-json). StarUML không ghi giá trị mặc định vào
 * file: Message thiếu messageSort là synchCall, Fragment thiếu
 * interactionOperator là seq, đầu Association thiếu aggregation là none.
 *
 * Mức độ: error = sai quy tắc UML, warn = rất có thể sai, tip = nên xem lại.
 */
(function (root) {
  'use strict';

  // Trang tiếng Anh nạp uml-check.en.js trước file này để có bảng dịch.
  // Thiếu bảng hoặc thiếu câu thì dùng nguyên câu tiếng Việt.
  var EN = root.UML_CHECK_EN || {};
  function T(s) { return Object.prototype.hasOwnProperty.call(EN, s) ? EN[s] : s; }

  /* ---------------------------------------------------------------- */
  /* Đọc file                                                         */
  /* ---------------------------------------------------------------- */

  var NODE_TYPES = /^UML(Action|StructuredActivityNode|ExpansionRegion|InitialNode|ActivityFinalNode|FlowFinalNode|DecisionNode|MergeNode|ForkNode|JoinNode|ObjectNode|CentralBufferNode|DataStoreNode)$/;
  var OBJECT_NODES = /^UML(ObjectNode|CentralBufferNode|DataStoreNode)$/;
  var DEFAULT_NAME = /^(actor|usecase|use case|class|interface|state|action|lifeline|role|message|activity|interaction|statemachine|collaboration|usecasesubject|subject|\w+node|\w*diagram)\s*\d+$/i;

  function strip(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  }
  /** "dangKyDichVu(goi)" / "Đăng ký dịch vụ" -> "dang ky dich vu" */
  function norm(s) {
    return strip(String(s || '').normalize('NFC').replace(/\(.*$/, ''))
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
      .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function tight(s) { return norm(s).replace(/ /g, ''); }
  function plural(list, max) {
    var names = list.slice(0, max || 5).map(function (n) { return '"' + n + '"'; }).join(', ');
    return list.length > (max || 5) ? names + T(' và ') + (list.length - (max || 5)) + T(' phần tử khác') : names;
  }

  /** Gom mọi phần tử của một hoặc nhiều file thành một model tra cứu được. */
  function load(files) {
    var byKey = {}, all = [], viewed = {}, views = 0;
    files.forEach(function (json, fi) {
      (function walk(o, owner) {
        if (!o || typeof o !== 'object') return;
        if (Array.isArray(o)) { o.forEach(function (x) { walk(x, owner); }); return; }
        if (o._type && o._id) {
          if (/View$/.test(o._type)) {
            views++;
            if (o.model && o.model.$ref) viewed[fi + ':' + o.model.$ref] = true;
          } else if (!/Compartment$/.test(o._type)) {
            var e = { raw: o, type: o._type, key: fi + ':' + o._id, file: fi, owner: owner };
            byKey[e.key] = e;
            all.push(e);
            owner = e;
          }
        }
        Object.keys(o).forEach(function (k) {
          if (k !== 'ownedViews' && k !== 'subViews' && k !== 'tags') walk(o[k], owner);
          else if (k !== 'tags') walk(o[k], null);
        });
      })(json, null);
    });
    var M = { all: all, hasViews: views > 0 };
    M.ref = function (e, r) { return r && r.$ref ? byKey[e.file + ':' + r.$ref] || null : null; };
    // Phần tử đã xóa khỏi sơ đồ (Delete) nhưng còn trong Model Explorer thì
    // không tính là lỗi vẽ, chỉ nhắc riêng.
    M.shown = function (e) { return !M.hasViews || !!viewed[e.key]; };
    M.of = function (re) {
      return all.filter(function (e) {
        return (typeof re === 'string' ? e.type === re : re.test(e.type)) && M.shown(e);
      });
    };
    M.raw = function (type) { return all.filter(function (e) { return e.type === type; }); };
    M.inside = function (e, owner) {
      for (var o = e.owner; o; o = o.owner) if (o === owner) return true;
      return false;
    };
    M.up = function (e, re) {
      for (var o = e.owner; o; o = o.owner) if (re.test(o.type)) return o;
      return null;
    };
    return M;
  }

  function nm(e) { return e ? String(e.raw.name || '').trim() || T('(chưa đặt tên)') : T('(không xác định)'); }
  function stereotype(M, e) {
    var s = e && e.raw.stereotype;
    if (!s) return '';
    return typeof s === 'string' ? s : nm(M.ref(e, s));
  }
  function list(x) { return Array.isArray(x) ? x : []; }

  function Report() { this.issues = []; }
  Report.prototype.add = function (level, msg, ask) { this.issues.push({ level: level, msg: msg, ask: ask || '' }); };

  function checkNames(rep, items, label) {
    var bad = items.filter(function (e) { return !String(e.raw.name || '').trim() || DEFAULT_NAME.test(String(e.raw.name).trim()); });
    if (bad.length) rep.add('warn', bad.length + ' ' + label + T(' chưa đặt tên hoặc còn tên mặc định: ') + plural(bad.map(nm)) + '.', T('Người đọc sơ đồ có biết phần tử này đại diện cho điều gì trong nghiệp vụ không?'));
    var seen = {}, dup = [];
    items.forEach(function (e) {
      var k = norm(e.raw.name);
      if (!k || DEFAULT_NAME.test(String(e.raw.name).trim())) return;
      if (seen[k] === 1) dup.push(nm(e));
      seen[k] = (seen[k] || 0) + 1;
    });
    return dup;
  }

  /* ---------------------------------------------------------------- */
  /* Tuần 2: Use-Case                                                 */
  /* ---------------------------------------------------------------- */

  function checkUseCase(M) {
    var actors = M.of('UMLActor'), cases = M.of('UMLUseCase');
    // Lifeline của Sequence có thể kéo theo một Actor: Không có Use-Case thì
    // không coi là sơ đồ Use-Case.
    if (!cases.length) return null;
    var rep = new Report(), questions = [];
    var isActor = function (e) { return e && e.type === 'UMLActor'; };
    var isCase = function (e) { return e && e.type === 'UMLUseCase'; };
    var ends = function (type) {
      return M.of(type).map(function (r) { return { e: r, from: M.ref(r, r.raw.source), to: M.ref(r, r.raw.target) }; });
    };
    var assoc = M.of('UMLAssociation').map(function (a) {
      return [M.ref(a, a.raw.end1 && a.raw.end1.reference), M.ref(a, a.raw.end2 && a.raw.end2.reference)];
    }).filter(function (p) { return p.some(function (e) { return isActor(e) || isCase(e); }); });
    var inc = ends('UMLInclude'), ext = ends('UMLExtend');
    var gen = ends('UMLGeneralization').filter(function (g) { return [g.from, g.to].some(function (e) { return isActor(e) || isCase(e); }); });

    checkNames(rep, actors, 'Actor');
    var dup = checkNames(rep, cases, 'Use-Case');
    if (dup.length) rep.add('warn', T('Use-Case trùng tên: ') + plural(dup) + '.', T('Đây là một chức năng vẽ hai lần, hay hai chức năng khác nhau cần tên khác nhau?'));

    var touched = function (e, pairs) { return pairs.some(function (p) { return p.from === e || p.to === e; }); };
    actors.forEach(function (a) {
      if (!assoc.some(function (p) { return p.indexOf(a) >= 0; }) && !touched(a, gen)) {
        rep.add('error', 'Actor "' + nm(a) + T('" chưa nối với Use-Case nào.'), T('Actor này trực tiếp làm gì với hệ thống? Nếu không thao tác gì thì đó là Stakeholder, không phải Actor.'));
      }
    });
    cases.forEach(function (u) {
      if (!assoc.some(function (p) { return p.indexOf(u) >= 0; }) && !touched(u, inc) && !touched(u, ext) && !touched(u, gen)) {
        rep.add('error', 'Use-Case "' + nm(u) + T('" đứng một mình, không nối với Actor hay Use-Case nào.'), T('Ai là người cần chức năng này?'));
      }
    });
    assoc.forEach(function (p) {
      if (isActor(p[0]) && isActor(p[1])) rep.add('error', T('Association nối hai Actor: "') + nm(p[0]) + T('" và "') + nm(p[1]) + '".', T('Nếu Actor này là một loại của Actor kia thì dùng Generalization. Còn việc họ trao đổi ngoài hệ thống thì không vẽ.'));
      if (isCase(p[0]) && isCase(p[1])) rep.add('error', T('Association nối hai Use-Case: "') + nm(p[0]) + T('" và "') + nm(p[1]) + '".', T('Quan hệ giữa hai Use-Case là Include, Extend hay Generalization?'));
    });
    [[inc, 'Include'], [ext, 'Extend']].forEach(function (g) {
      g[0].forEach(function (r) {
        if (!isCase(r.from) || !isCase(r.to)) rep.add('error', g[1] + T(' giữa "') + nm(r.from) + T('" và "') + nm(r.to) + T('" không nối hai Use-Case.'), g[1] + T(' chỉ dùng giữa Use-Case với Use-Case.'));
        else if (r.from === r.to) rep.add('error', 'Use-Case "' + nm(r.from) + '" ' + g[1] + T(' chính nó.'));
      });
    });
    gen.forEach(function (g) {
      if (isActor(g.from) !== isActor(g.to)) rep.add('error', T('Generalization nối Actor với Use-Case: "') + nm(g.from) + T('" và "') + nm(g.to) + '".', T('Generalization chỉ dùng giữa hai phần tử cùng loại.'));
    });
    // Include đi vòng: A include B include ... include A
    var loop = findLoop(cases, inc);
    if (loop) rep.add('error', T('Include đi vòng: ') + loop.map(nm).join(' → ') + '.', T('Chức năng nào mới là chức năng chính?'));
    inc.forEach(function (i) {
      if (ext.some(function (x) { return (x.from === i.to && x.to === i.from) || (x.from === i.from && x.to === i.to); })) {
        rep.add('error', '"' + nm(i.from) + T('" và "') + nm(i.to) + T('" vừa Include vừa Extend.'), T('Bước này bắt buộc hay tùy chọn? Chỉ chọn một.'));
      }
    });
    cases.forEach(function (u) {
      var m = /^(quan ly|manage) (.+)$/.exec(norm(u.raw.name));
      if (/^(quan ly|manage)$/.test(norm(u.raw.name))) {
        rep.add('warn', T('Tên "') + nm(u) + T('" quá chung.'), T('Quản lý cái gì? Kết quả Actor nhận được là gì?'));
      } else if (m) {
        var crud = cases.filter(function (c) {
          return new RegExp('^(them|them moi|tao|sua|cap nhat|xoa|xem|tim|tim kiem|tra cuu|add|create|update|edit|delete|view|search) ').test(norm(c.raw.name)) &&
            norm(c.raw.name).indexOf(m[2]) >= 0;
        });
        if (crud.length >= 3) rep.add('tip', '"' + nm(u) + T('" bị tách thành từng thao tác CRUD: ') + plural(crud.map(nm)) + '.', T('Các thao tác này có Actor, mục tiêu hoặc quy tắc nghiệp vụ khác nhau không? Nếu không, giữ một Use-Case và mô tả CRUD trong đặc tả.'));
      }
    });
    if (!M.of('UMLUseCaseSubject').length) rep.add('warn', T('Chưa có System Boundary (khung "Use Case Subject" trong StarUML).'), T('Phần nào thuộc hệ thống, phần nào ở bên ngoài?'));

    inc.forEach(function (r) { if (isCase(r.from) && isCase(r.to)) questions.push('Include "' + nm(r.from) + '" → "' + nm(r.to) + T('": Có trường hợp nào "') + nm(r.from) + T('" hoàn thành mà không cần "') + nm(r.to) + T('" không? Nếu có thì đây là Extend.')); });
    ext.forEach(function (r) { if (isCase(r.from) && isCase(r.to)) questions.push('Extend "' + nm(r.from) + '" → "' + nm(r.to) + T('": Điều kiện nào kích hoạt "') + nm(r.from) + T('"? Bỏ nó đi thì "') + nm(r.to) + T('" có còn hoàn thành không?')); });
    gen.forEach(function (r) { questions.push('Generalization "' + nm(r.from) + '" → "' + nm(r.to) + T('": Câu "') + nm(r.from) + T(' là một loại ') + nm(r.to) + T('" có đúng nghĩa không?')); });
    cases.slice(0, 4).forEach(function (u) { questions.push('"' + nm(u) + T('" suy ra từ yêu cầu hoặc nghiệp vụ nào đã ghi ở bước khảo sát?')); });

    return {
      id: 'usecase', title: 'Use-Case Diagram', week: 2, anchor: 'week-2.html#moi-quan-he', issues: rep.issues, questions: questions,
      stats: [[actors.length, 'Actor'], [cases.length, 'Use-Case'], [assoc.length, 'Association'], [inc.length, 'Include'], [ext.length, 'Extend'], [gen.length, 'Generalization']],
      summary: [
        'Actor: ' + actors.map(nm).join('; '), 'Use-Case: ' + cases.map(nm).join('; '),
        'Association: ' + assoc.map(function (p) { return nm(p[0]) + ' - ' + nm(p[1]); }).join('; '),
        'Include: ' + inc.map(function (r) { return nm(r.from) + ' -> ' + nm(r.to); }).join('; '),
        T('Extend (mở rộng -> gốc): ') + ext.map(function (r) { return nm(r.from) + ' -> ' + nm(r.to); }).join('; '),
        T('Generalization (con -> cha): ') + gen.map(function (r) { return nm(r.from) + ' -> ' + nm(r.to); }).join('; ')
      ]
    };
  }

  /** Một vòng lặp theo các cạnh {from, to}, hoặc null. */
  function findLoop(nodes, edges) {
    var state = {}, path = [], found = null;
    function visit(n) {
      if (found || !n) return;
      if (state[n.key] === 1) { found = path.slice(path.indexOf(n)).concat(n); return; }
      if (state[n.key]) return;
      state[n.key] = 1; path.push(n);
      edges.forEach(function (e) { if (e.from === n && e.to !== n) visit(e.to); });
      path.pop(); state[n.key] = 2;
    }
    nodes.forEach(visit);
    return found;
  }

  /** Các nút đi tới được từ starts; back = true thì đi ngược chiều mũi tên. */
  function reach(starts, edges, back) {
    var seen = {}, queue = starts.slice();
    starts.forEach(function (n) { seen[n.key] = true; });
    while (queue.length) {
      var n = queue.shift();
      edges.forEach(function (e) {
        var a = back ? e.to : e.from, b = back ? e.from : e.to;
        if (a === n && b && !seen[b.key]) { seen[b.key] = true; queue.push(b); }
      });
    }
    return seen;
  }

  /* ---------------------------------------------------------------- */
  /* Tuần 3: Activity                                                 */
  /* ---------------------------------------------------------------- */

  /** Tên hiển thị của Activity / Interaction / StateMachine: Ưu tiên tên sơ đồ đã đặt. */
  function containerName(M, c, diagramType) {
    var names = [];
    M.raw(diagramType).forEach(function (d) { if (d.owner === c) names.push(nm(d)); });
    names.push(nm(c));
    for (var o = c.owner; o && /^UML(Collaboration|UseCase|Class)$/.test(o.type); o = o.owner) names.push(nm(o));
    var good = names.filter(function (n) { return n !== T('(chưa đặt tên)') && !DEFAULT_NAME.test(n); });
    return { label: good[0] || names[0], named: good.length > 0, all: good };
  }

  function checkActivity(M) {
    var acts = M.raw('UMLActivity').filter(function (a) {
      return M.of(NODE_TYPES).some(function (n) { return M.up(n, /^UMLActivity$/) === a; });
    });
    if (!acts.length) return null;
    var rep = new Report(), questions = [], total = { a: 0, d: 0, p: 0 }, summary = [], names = [];

    acts.forEach(function (act) {
      var cn = containerName(M, act, 'UMLActivityDiagram'); names.push(cn);
      var at = acts.length > 1 ? '[' + cn.label + '] ' : '';
      var add = function (l, m, q) { rep.add(l, at + m, q); };
      var nodes = M.of(NODE_TYPES).filter(function (n) { return M.up(n, /^UMLActivity$/) === act; });
      // Cạnh có thể gắn vào Pin của Action: Quy về nút chứa nó.
      var resolve = function (e) { while (e && !NODE_TYPES.test(e.type)) e = e.owner; return e; };
      var edges = M.of(/^UML(ControlFlow|ObjectFlow|ExceptionHandler|ActivityInterrupt)$/).filter(function (e) {
        return M.up(e, /^UMLActivity$/) === act;
      }).map(function (e) {
        return { from: resolve(M.ref(e, e.raw.source)), to: resolve(M.ref(e, e.raw.target)), label: String(e.raw.guard || e.raw.name || '').trim(), type: e.type };
      });
      var out = function (n) { return edges.filter(function (e) { return e.from === n; }); };
      var into = function (n) { return edges.filter(function (e) { return e.to === n; }); };
      var kind = function (k) { return nodes.filter(function (n) { return n.type === 'UML' + k; }); };
      var actions = kind('Action'), inits = kind('InitialNode'), finals = kind('ActivityFinalNode'), flowFinals = kind('FlowFinalNode');
      var parts = M.of('UMLActivityPartition').filter(function (p) { return M.up(p, /^UMLActivity$/) === act; });
      total.a += actions.length; total.d += kind('DecisionNode').length; total.p += parts.length;

      checkNames({ add: add }, actions, 'Action');
      if (!inits.length) add('error', T('Chưa có Initial node.'), T('Quy trình bắt đầu khi nào, do ai kích hoạt?'));
      if (inits.length > 1) add('tip', T('Có ') + inits.length + T(' Initial node.'), T('UML cho phép, nhưng sơ đồ dễ đọc hơn khi chỉ có một điểm bắt đầu.'));
      if (!finals.length) add(flowFinals.length ? 'warn' : 'error', T('Chưa có Activity Final node.'), T('Khi nào toàn bộ quy trình được coi là hoàn tất?'));
      inits.forEach(function (n) { if (into(n).length) add('error', T('Initial node đang có luồng đi vào.'), T('Muốn quay lại đầu quy trình thì nối về Action đầu tiên (qua Merge).')); });
      finals.concat(flowFinals).forEach(function (n) {
        if (out(n).length) add('error', T('Node kết thúc đang có luồng đi ra.'));
        if (!into(n).length) add('warn', T('Có node kết thúc không có luồng nào đi vào.'));
      });

      kind('DecisionNode').forEach(function (d) {
        var o = out(d), i = into(d), label = d.raw.name && !DEFAULT_NAME.test(d.raw.name) ? ' "' + nm(d) + '"' : i[0] && i[0].from && i[0].from.type === 'UMLAction' ? T(' (sau "') + nm(i[0].from) + '")' : '';
        if (o.length < 2) add(i.length > 1 ? 'warn' : 'error', 'Decision' + label + T(' chỉ có ') + o.length + T(' nhánh ra.'), i.length > 1 ? T('Nút này đang gom nhánh, có phải bạn cần Merge không?') : T('Trường hợp còn lại thì sao? Mỗi Decision cần ít nhất 2 nhánh.'));
        else {
          var blank = o.filter(function (e) { return !e.label; });
          if (blank.length) add('error', 'Decision' + label + T(' có ') + blank.length + T(' nhánh ra chưa ghi điều kiện.'), T('Điền điều kiện vào ô guard của Control Flow. Các điều kiện có bao phủ mọi trường hợp không?'));
          var seen = {};
          o.forEach(function (e) { var k = String(e.label).toLowerCase(); if (k && seen[k]) add('error', 'Decision' + label + T(' có hai nhánh cùng điều kiện "') + e.label + '".'); seen[k] = true; });
        }
      });
      kind('MergeNode').forEach(function (m) {
        if (into(m).length < 2) add('warn', T('Merge chỉ có ') + into(m).length + T(' luồng vào.'), out(m).length > 1 ? T('Nút này đang rẽ nhánh, có phải bạn cần Decision không?') : T('Merge dùng để gom từ 2 nhánh trở lên.'));
        if (out(m).length > 1) add('error', T('Merge có ') + out(m).length + T(' luồng ra.'), T('Merge chỉ có 1 luồng ra. Muốn rẽ nhánh thì dùng Decision.'));
      });
      kind('ForkNode').forEach(function (f) {
        if (out(f).length < 2) add('warn', T('Fork chỉ có ') + out(f).length + T(' luồng ra.'), into(f).length > 1 ? T('Nút này đang gom luồng, có phải bạn cần Join không?') : T('Những việc nào thực sự chạy song song?'));
      });
      kind('JoinNode').forEach(function (j) {
        if (into(j).length < 2) add('warn', T('Join chỉ có ') + into(j).length + T(' luồng vào.'), out(j).length > 1 ? T('Nút này đang chia luồng, có phải bạn cần Fork không?') : T('Join chờ những luồng nào?'));
      });
      if (kind('ForkNode').length && !kind('JoinNode').length) add('tip', T('Có Fork nhưng không có Join.'), T('Các luồng song song có cần chờ nhau trước khi đi tiếp không?'));

      var ctl = function (es) { return es.filter(function (e) { return e.type === 'UMLControlFlow'; }); };
      var many = actions.filter(function (a) { return ctl(out(a)).length > 1; });
      if (many.length) add('warn', T('Action có nhiều Control flow đi ra: ') + plural(many.map(nm)) + '.', T('Theo UML, các nhánh này chạy song song. Nếu bạn muốn chọn một nhánh thì đặt Decision sau Action.'));
      var joined = actions.filter(function (a) { return ctl(into(a)).length > 1; });
      if (joined.length) add('tip', T('Action có nhiều Control flow đi vào: ') + plural(joined.map(nm)) + '.', T('Theo UML, Action này sẽ chờ đủ mọi luồng. Nếu chỉ cần một luồng tới là chạy (ví dụ quay lại nhập liệu) thì đặt Merge phía trước.'));

      var starts = inits.concat(nodes.filter(function (n) { return n.type === 'UMLAction' && /^(acceptSignal|acceptEvent|timeEvent)$/.test(n.raw.kind || ''); }));
      if (inits.length) {
        var fwd = reach(starts, edges);
        var lost = nodes.filter(function (n) { return !fwd[n.key] && !OBJECT_NODES.test(n.type) && !/Final/.test(n.type); });
        if (lost.length) add('error', T('Không đi tới được từ Initial node: ') + plural(lost.map(function (n) { return n.type === 'UMLAction' ? nm(n) : n.type.slice(3, -4); })) + '.', T('Bước nào dẫn tới đây? Có thể mũi tên chưa dính vào phần tử, hoặc bị vẽ ngược chiều.'));
        if (finals.length || flowFinals.length) {
          var bwd = reach(finals.concat(flowFinals), edges, true);
          var stuck = actions.filter(function (n) { return !bwd[n.key] && lost.indexOf(n) < 0; });
          if (stuck.length) add('error', T('Không có đường tới node kết thúc: ') + plural(stuck.map(nm)) + '.', T('Sau bước này điều gì xảy ra tiếp theo?'));
        }
      }
      var half = edges.filter(function (e) { return !e.from || !e.to; });
      if (half.length) add('error', half.length + T(' mũi tên có đầu không gắn vào phần tử nào.'));
      if (!parts.length) add('tip', T('Chưa dùng Swimlane.'), T('Bước nào do Actor làm, bước nào do hệ thống làm?'));
      if (!cn.named) add('tip', T('Activity còn tên mặc định "') + cn.label + '".', T('Đặt tên theo Use-Case để đối chiếu được giữa các tuần.'));

      actions.slice(0, 3).forEach(function (a) { questions.push(at + 'Action "' + nm(a) + T('" ứng với bước số mấy trong đặc tả Use-Case?')); });
      kind('DecisionNode').forEach(function (d) {
        var o = out(d).map(function (e) { return e.label; }).filter(Boolean);
        if (o.length > 1) questions.push(at + T('Nhánh [') + o.join('] / [') + T(']: Nhánh nào là Basic flow, nhánh nào là Alternative hay Exception flow (mã bước mấy)?'));
      });
      summary.push('Activity "' + cn.label + '": ' + edges.map(function (e) {
        var s = function (n) { return !n ? '?' : n.type === 'UMLAction' || OBJECT_NODES.test(n.type) ? nm(n) : n.type.slice(3, -4) + (n.raw.name ? ' ' + nm(n) : ''); };
        return s(e.from) + ' ->' + (e.label ? ' [' + e.label + ']' : '') + ' ' + s(e.to);
      }).join('; '));
      if (parts.length) summary.push('Swimlane: ' + parts.map(nm).join('; '));
    });
    return {
      id: 'activity', title: 'Activity Diagram', week: 3, anchor: 'week-3.html#thanh-phan', issues: rep.issues, questions: questions, names: names, summary: summary,
      stats: [[acts.length, T('sơ đồ')], [total.a, 'Action'], [total.d, 'Decision'], [total.p, 'Swimlane']]
    };
  }

  /* ---------------------------------------------------------------- */
  /* Tuần 4: Sequence                                                 */
  /* ---------------------------------------------------------------- */

  function lifelineInfo(M, l) {
    var role = M.ref(l, l.raw.represent), type = role && M.ref(role, role.raw.type);
    var typeName = type ? nm(type) : role && typeof role.raw.type === 'string' ? role.raw.type.trim() : '';
    var own = nm(l), label = (own === T('(chưa đặt tên)') || DEFAULT_NAME.test(own)) && typeName ? typeName : own;
    // "dk:DangKyController" -> lớp là phần sau dấu hai chấm
    var cls = typeName || label.replace(/^[^:]*:/, '').trim();
    var st = strip(stereotype(M, l) + ' ' + stereotype(M, type)).toLowerCase();
    var key = ' ' + norm(cls) + ' ' + norm(label) + ' ', role3 = '';
    if (type && type.type === 'UMLActor' || /actor/.test(st)) role3 = 'actor';
    else if (/boundary/.test(st)) role3 = 'boundary';
    else if (/control/.test(st)) role3 = 'controller';
    else if (/entity/.test(st)) role3 = 'entity';
    else if (/ (boundary|form|view|page|screen|ui|gui|giao dien|man hinh|trang) /.test(key)) role3 = 'boundary';
    else if (/ (controller|control|ctrl|ctl|dieu khien) /.test(key)) role3 = 'controller';
    else if (/ (entity|model|repository|dao|database|db|csdl|co so du lieu) /.test(key)) role3 = 'entity';
    else if (/^ ?(nguoi dung|khach hang|nhan vien|hoi vien|user|customer|staff|receptionist|actor|admin|le tan|quan ly) /.test(key) && !typeName) role3 = 'actor';
    return { e: l, label: label, cls: cls, role: role3 };
  }

  function checkSequence(M) {
    var ints = M.raw('UMLInteraction').filter(function (i) { return M.of('UMLLifeline').some(function (l) { return l.owner === i; }); })
      // Communication Diagram cũng dùng UMLInteraction nhưng không thuộc nội dung môn.
      .filter(function (i) { return M.raw('UMLSequenceDiagram').some(function (d) { return d.owner === i; }) || !M.hasViews; });
    if (!ints.length) return null;
    var rep = new Report(), questions = [], names = [], calls = [], lifelines = [], summary = [], nMsg = 0, nFrag = 0;
    ints.forEach(function (it) {
      var cn = containerName(M, it, 'UMLSequenceDiagram'); names.push(cn);
      var at = ints.length > 1 ? '[' + cn.label + '] ' : '';
      var add = function (l, m, q) { rep.add(l, at + m, q); };
      var lls = M.of('UMLLifeline').filter(function (l) { return l.owner === it; }).map(function (l) { return lifelineInfo(M, l); });
      var info = function (e) { return lls.filter(function (l) { return l.e === e; })[0] || null; };
      var msgs = M.of('UMLMessage').filter(function (m) { return M.inside(m, it); }).map(function (m) {
        return { e: m, from: info(M.ref(m, m.raw.source)), to: info(M.ref(m, m.raw.target)), sort: m.raw.messageSort || 'synchCall', name: String(m.raw.name || '').trim() };
      });
      nMsg += msgs.length; lifelines = lifelines.concat(lls);
      var bad = lls.filter(function (l) { return l.label === T('(chưa đặt tên)') || DEFAULT_NAME.test(l.label); });
      if (bad.length) add('warn', bad.length + T(' Lifeline còn tên mặc định: ') + plural(bad.map(function (l) { return l.label; })) + '.', T('Đối tượng này là lớp nào? Đặt tên dạng :TênLớp.'));
      var idle = lls.filter(function (l) { return !msgs.some(function (m) { return m.from === l || m.to === l; }); });
      if (idle.length) add('warn', T('Lifeline không gửi hay nhận message nào: ') + plural(idle.map(function (l) { return l.label; })) + '.', T('Đối tượng này có thật sự tham gia kịch bản không?'));
      var isCall = function (m) { return !/^(reply|createMessage|deleteMessage)$/.test(m.sort); };
      var blank = msgs.filter(function (m) { return isCall(m) && (!m.name || DEFAULT_NAME.test(m.name)); });
      if (blank.length) add('error', blank.length + T(' message chưa đặt tên hoặc còn tên mặc định.'), T('Đối tượng gửi yêu cầu đối tượng nhận làm gì? Đặt tên như một phương thức, ví dụ tinhTien().'));

      var bce = lls.filter(function (l) { return /^(boundary|controller|entity)$/.test(l.role); });
      if (!bce.length) add('tip', T('Chưa nhận ra Lifeline nào là Boundary, Controller hay Entity.'), T('Đặt stereotype boundary / control / entity cho lớp hoặc Lifeline để thể hiện mô hình BCE.'));
      var pairs = {};
      msgs.filter(isCall).forEach(function (m) {
        if (!m.from || !m.to) return;
        var k = m.from.role + '>' + m.to.role, id = k + m.from.e.key + m.to.e.key;
        if (pairs[id]) return;
        pairs[id] = true;
        var route = '"' + m.from.label + T('" gọi thẳng "') + m.to.label + '" (' + (m.name || T('chưa đặt tên')) + ')';
        if (k === 'actor>controller' || k === 'actor>entity') add('warn', 'Actor ' + route + '.', T('Actor thao tác qua màn hình nào? Theo BCE, Actor chỉ làm việc với Boundary.'));
        if (k === 'boundary>entity') add('warn', 'Boundary ' + route + '.', T('Ai kiểm tra nghiệp vụ trước khi đọc hoặc ghi dữ liệu? Bước này nên đi qua Controller.'));
        if (k === 'entity>boundary' || k === 'entity>actor') add('warn', 'Entity ' + route + '.', T('Entity thường chỉ trả kết quả (Reply) cho Controller.'));
      });
      if (msgs.length > 2 && !msgs.some(function (m) { return m.sort === 'reply'; })) add('tip', T('Không có message Reply nào.'), T('Đối tượng gọi nhận lại kết quả gì? Trong StarUML, đặt messageSort là reply để có nét đứt.'));

      var frags = M.of('UMLCombinedFragment').filter(function (f) { return M.inside(f, it); }); nFrag += frags.length;
      frags.forEach(function (f) {
        var op = f.raw.interactionOperator || 'seq', ops = list(f.raw.operands), label = op + (f.raw.name && !/^combinedfragment\d*$/i.test(f.raw.name) ? ' "' + f.raw.name + '"' : '');
        if (op === 'seq') add('warn', 'Fragment "' + nm(f) + T('" chưa chọn toán tử (StarUML để mặc định là seq).'), T('Đoạn này là rẽ nhánh (alt), tùy chọn (opt) hay lặp (loop)?'));
        if (op === 'alt' && ops.length < 2) add('error', 'Fragment ' + label + T(' chỉ có ') + ops.length + T(' ngăn.'), T('Alt cần ít nhất 2 nhánh. Nếu chỉ có một trường hợp thì dùng opt.'));
        if (op === 'par' && ops.length < 2) add('error', 'Fragment ' + label + T(' chỉ có ') + ops.length + T(' ngăn.'), T('Par cần ít nhất 2 luồng song song.'));
        if (/^(opt|loop|break|neg)$/.test(op) && ops.length > 1) add('error', 'Fragment ' + label + T(' có ') + ops.length + T(' ngăn, trong khi toán tử này chỉ có 1 ngăn.'), T('Nếu có nhiều nhánh thì dùng alt.'));
        if (/^(alt|opt|loop|break)$/.test(op)) {
          var ng = ops.filter(function (o) { return !String(o.guard || '').trim(); });
          if (ng.length) add('warn', 'Fragment ' + label + T(' có ') + ng.length + T(' ngăn chưa ghi điều kiện.'), T('Khi nào thì nhánh này chạy? Điền vào ô guard của Operand.'));
        }
        questions.push(at + 'Fragment ' + label + T(': Ứng với nhánh nào trong Activity Diagram và mã bước nào trong đặc tả?'));
      });
      if (!cn.named) add('tip', T('Interaction còn tên mặc định "') + cn.label + '".', T('Đặt tên theo Use-Case để đối chiếu được giữa các tuần.'));

      msgs.filter(isCall).forEach(function (m) { if (m.to && m.name && m.from !== undefined) calls.push({ name: m.name, to: m.to, from: m.from, at: at }); });
      msgs.filter(function (m) { return m.sort === 'asynchCall' || m.sort === 'asynchSignal'; }).slice(0, 2).forEach(function (m) {
        questions.push(at + T('Message không đồng bộ "') + (m.name || T('chưa đặt tên')) + T('": Vì sao bên gửi không cần chờ kết quả?'));
      });
      lls.filter(function (l) { return l.role === 'controller'; }).slice(0, 2).forEach(function (l) {
        questions.push(at + '"' + l.label + T('": Quy tắc nghiệp vụ nào được kiểm tra ở đây? Có quy tắc nào đang bị đặt nhầm trong Boundary không?'));
      });
      summary.push('Sequence "' + cn.label + '", Lifeline: ' + lls.map(function (l) { return l.label + (l.role ? ' (' + l.role + ')' : ''); }).join('; '));
      summary.push(T('Message theo thứ tự trong file: ') + msgs.map(function (m) { return (m.from ? m.from.label : '?') + ' -> ' + (m.to ? m.to.label : '?') + ': ' + (m.name || '?') + ' (' + m.sort + ')'; }).join('; '));
      frags.forEach(function (f) { summary.push('Fragment ' + (f.raw.interactionOperator || 'seq') + ': ' + list(f.raw.operands).map(function (o) { return '[' + (o.guard || '?') + ']'; }).join(' ')); });
    });
    return {
      id: 'sequence', title: 'Sequence Diagram', week: 4, anchor: 'week-4.html#thanh-phan', issues: rep.issues, questions: questions, names: names, calls: calls, lifelines: lifelines, summary: summary,
      stats: [[ints.length, T('sơ đồ')], [lifelines.length, 'Lifeline'], [nMsg, 'Message'], [nFrag, 'Fragment']]
    };
  }

  /* ---------------------------------------------------------------- */
  /* Tuần 5: Class                                                    */
  /* ---------------------------------------------------------------- */

  function checkClass(M) {
    var classes = M.of(/^UML(Class|Interface)$/);
    if (!classes.length) return null;
    var rep = new Report(), questions = [];
    var isCls = function (e) { return e && /^UML(Class|Interface)$/.test(e.type); };
    var ends = function (type) { return M.of(type).map(function (r) { return { from: M.ref(r, r.raw.source), to: M.ref(r, r.raw.target) }; }); };
    var gen = ends('UMLGeneralization').filter(function (g) { return isCls(g.from) || isCls(g.to); });
    var real = ends('UMLInterfaceRealization'), dep = ends('UMLDependency');
    var assoc = M.of('UMLAssociation').map(function (a) {
      var e1 = a.raw.end1 || {}, e2 = a.raw.end2 || {};
      return { e: a, a: M.ref(a, e1.reference), b: M.ref(a, e2.reference), ma: String(e1.multiplicity || '').trim(), mb: String(e2.multiplicity || '').trim(), ka: e1.aggregation || 'none', kb: e2.aggregation || 'none' };
    }).filter(function (x) { return isCls(x.a) && isCls(x.b); });
    var links = M.of('UMLAssociationClassLink').map(function (l) { return { cls: M.ref(l, l.raw.classSide), assoc: M.ref(l, l.raw.associationSide) }; });

    var dup = checkNames(rep, classes, T('lớp'));
    if (dup.length) rep.add('error', T('Lớp trùng tên: ') + plural(dup) + '.', T('Mỗi khái niệm nghiệp vụ chỉ nên có một lớp.'));
    var alone = classes.filter(function (c) {
      var linked = gen.concat(real, dep).some(function (r) { return r.from === c || r.to === c; }) ||
        assoc.some(function (x) { return x.a === c || x.b === c; }) || links.some(function (l) { return l.cls === c; });
      return !linked && classes.length > 1;
    });
    if (alone.length) rep.add('warn', T('Lớp không có quan hệ với lớp nào: ') + plural(alone.map(nm)) + '.', T('Đối tượng này liên quan đến ai trong nghiệp vụ?'));
    var bare = classes.filter(function (c) { return c.type === 'UMLClass' && !list(c.raw.attributes).length && !list(c.raw.operations).length; });
    if (bare.length) rep.add('warn', T('Lớp chưa có thuộc tính và phương thức: ') + plural(bare.map(nm)) + '.', T('Hệ thống cần lưu gì về đối tượng này?'));
    var untyped = [], open = [], lower = [];
    classes.forEach(function (c) {
      var at = list(c.raw.attributes).filter(function (a) { return a._type === 'UMLAttribute'; });
      if (at.some(function (a) { return !a.type || (typeof a.type === 'string' && !a.type.trim()); })) untyped.push(nm(c));
      if (c.type === 'UMLClass' && at.length && at.every(function (a) { return !a.visibility || a.visibility === 'public'; })) open.push(nm(c));
      if (/^[a-zà-ỹđ]/.test(String(c.raw.name || '').normalize('NFC'))) lower.push(nm(c));
    });
    if (untyped.length) rep.add('warn', T('Có thuộc tính chưa khai báo kiểu dữ liệu ở lớp: ') + plural(untyped) + '.', T('Ngày sinh là Date hay String? Số tiền dùng kiểu gì?'));
    if (open.length) rep.add('tip', T('Toàn bộ thuộc tính đang là public (+) ở lớp: ') + plural(open) + '.', T('StarUML để mặc định public. Thuộc tính nào nên là private (-)?'));
    if (lower.length) rep.add('tip', T('Tên lớp chưa viết hoa chữ đầu: ') + plural(lower) + '.');

    var pair = function (x) { return '"' + nm(x.a) + '" - "' + nm(x.b) + '"'; };
    var noMul = assoc.filter(function (x) { return !x.ma || !x.mb; });
    if (noMul.length) rep.add('error', noMul.length + T(' Association chưa ghi đủ bội số: ') + noMul.slice(0, 4).map(pair).join('; ') + (noMul.length > 4 ? '...' : '') + '.', T('Một đối tượng bên này liên kết với tối thiểu và tối đa bao nhiêu đối tượng bên kia?'));
    var isMany = function (m) { return /\*|\.\.\s*([2-9]|\d\d)|^([2-9]|\d\d+)$/.test(m); };
    assoc.forEach(function (x) {
      if (x.ka !== 'none' && x.kb !== 'none') rep.add('error', T('Quan hệ ') + pair(x) + T(' có hình thoi ở cả hai đầu.'), T('Lớp nào là toàn thể, lớp nào là thành phần?'));
      // Hình thoi nằm phía toàn thể. Composition: Thành phần thuộc tối đa 1 toàn thể.
      if ((x.ka === 'composite' && isMany(x.ma)) || (x.kb === 'composite' && isMany(x.mb))) rep.add('error', 'Composition ' + pair(x) + T(' có bội số lớn hơn 1 ở phía toàn thể (phía hình thoi).'), T('Một thành phần có thể thuộc nhiều toàn thể cùng lúc không? Nếu có thì không phải Composition.'));
      if (isMany(x.ma) && isMany(x.mb) && !links.some(function (l) { return l.assoc === x.e; })) rep.add('tip', T('Quan hệ nhiều-nhiều ') + pair(x) + T(' chưa có Association Class.'), T('Có thông tin nào thuộc về chính mối quan hệ này không, ví dụ ngày bắt đầu hay số tiền?'));
    });
    gen.forEach(function (g) {
      if (g.from && g.to && g.from.type === 'UMLClass' && g.to.type === 'UMLInterface') rep.add('error', T('Lớp "') + nm(g.from) + T('" nối Generalization tới interface "') + nm(g.to) + '".', T('Lớp hiện thực interface thì dùng Interface Realization (nét đứt).'));
    });
    var loop = findLoop(classes, gen);
    if (loop) rep.add('error', T('Kế thừa đi vòng: ') + loop.map(nm).join(' → ') + '.');

    assoc.forEach(function (x) {
      var whole = x.ka !== 'none' ? x.a : x.kb !== 'none' ? x.b : null;
      if (!whole) return;
      var part = whole === x.a ? x.b : x.a, comp = x.ka === 'composite' || x.kb === 'composite';
      questions.push((comp ? 'Composition "' : 'Aggregation "') + nm(whole) + '" - "' + nm(part) + T('": Xóa "') + nm(whole) + T('" thì "') + nm(part) + T('" còn tồn tại không? ') + (comp ? T('Nếu còn thì phải là Aggregation hoặc Association.') : T('Nếu không còn thì phải là Composition.')));
    });
    gen.forEach(function (g) { questions.push('"' + nm(g.from) + T('" là một loại "') + nm(g.to) + T('"? Lớp con thêm được gì so với lớp cha?')); });
    assoc.slice(0, 3).forEach(function (x) { questions.push(T('Đọc thành câu quan hệ ') + pair(x) + ' [' + (x.ma || '?') + ' - ' + (x.mb || '?') + T(']: Có đúng với quy định thực tế của tổ chức không?')); });
    return {
      id: 'class', title: 'Class Diagram', week: 5, anchor: 'week-5.html#quan-he', issues: rep.issues, questions: questions, classes: classes,
      stats: [[classes.length, T('lớp')], [assoc.length, 'Association'], [gen.length, 'Generalization'], [links.length, 'Association Class']],
      summary: classes.map(function (c) {
        return T('Lớp ') + nm(c) + T(': thuộc tính (') + list(c.raw.attributes).map(function (a) { return a.name + (typeof a.type === 'string' && a.type ? ': ' + a.type : ''); }).join(', ') + T('), phương thức (') + list(c.raw.operations).map(function (o) { return o.name; }).join(', ') + ')';
      }).concat(assoc.map(function (x) {
        var sym = function (k) { return k === 'composite' ? T(' <composition: toàn thể>') : k === 'shared' ? T(' <aggregation: toàn thể>') : ''; };
        return T('Quan hệ: ') + nm(x.a) + ' [' + (x.ma || '?') + ']' + sym(x.ka) + ' - ' + nm(x.b) + ' [' + (x.mb || '?') + ']' + sym(x.kb);
      }), gen.map(function (g) { return T('Kế thừa: ') + nm(g.from) + ' -> ' + nm(g.to); }))
    };
  }

  /* ---------------------------------------------------------------- */
  /* Tuần 6: State                                                    */
  /* ---------------------------------------------------------------- */

  function transitionText(t) {
    var name = String(t.raw.name || '').trim();
    var m = /^([^\[\/]*)(?:\[([^\]]*)\])?\s*(?:\/(.*))?$/.exec(name) || [];
    return {
      event: list(t.raw.triggers).map(function (x) { return x.name; }).filter(Boolean).join(', ') || String(m[1] || '').trim(),
      guard: String(t.raw.guard || m[2] || '').trim(),
      action: list(t.raw.effects).map(function (x) { return x.name; }).filter(Boolean).join(', ') || String(m[3] || '').trim()
    };
  }

  function checkState(M) {
    var regions = M.raw('UMLRegion').filter(function (r) {
      return M.of(/^UML(State|Pseudostate|FinalState)$/).some(function (s) { return s.owner === r; });
    });
    if (!regions.length) return null;
    var rep = new Report(), questions = [], names = [], summary = [];
    var allT = M.of('UMLTransition').map(function (t) {
      var x = transitionText(t);
      return { e: t, from: M.ref(t, t.raw.source), to: M.ref(t, t.raw.target), event: x.event, guard: x.guard, action: x.action };
    });
    var states = M.of('UMLState');
    checkNames(rep, states, 'State');
    regions.forEach(function (r) {
      var machine = M.up(r, /^UMLStateMachine$/), nested = r.owner && r.owner.type === 'UMLState';
      if (!nested && machine) names.push(containerName(M, machine, 'UMLStatechartDiagram'));
      var at = nested ? T('[Trong "') + nm(r.owner) + '"] ' : regions.length > 1 && machine ? '[' + containerName(M, machine, 'UMLStatechartDiagram').label + '] ' : '';
      var add = function (l, m, q) { rep.add(l, at + m, q); };
      var inR = M.of(/^UML(State|Pseudostate|FinalState)$/).filter(function (s) { return s.owner === r; });
      var inits = inR.filter(function (s) { return s.type === 'UMLPseudostate' && (s.raw.kind || 'initial') === 'initial'; });
      var finals = inR.filter(function (s) { return s.type === 'UMLFinalState'; });
      var own = inR.filter(function (s) { return s.type === 'UMLState'; });
      var out = function (s) { return allT.filter(function (t) { return t.from === s; }); };
      if (!inits.length && !nested) add('error', T('Chưa có Initial State.'), T('Đối tượng ở trạng thái nào ngay khi vừa được tạo ra?'));
      if (inits.length > 1) add('error', T('Có ') + inits.length + T(' Initial State, mỗi sơ đồ chỉ được có 1.'));
      inits.forEach(function (i) {
        var o = out(i);
        if (!o.length) add('error', T('Initial State chưa nối tới State nào.'));
        if (o.length > 1) add('error', T('Initial State có ') + o.length + T(' mũi tên ra, chỉ được có 1.'));
        if (o.some(function (t) { return t.guard; })) add('warn', T('Mũi tên từ Initial State không nên có điều kiện.'));
      });
      finals.forEach(function (f) { if (out(f).length) add('error', T('Final State đang có mũi tên đi ra.'), T('Nếu còn đi tiếp được thì đó chưa phải trạng thái kết thúc.')); });
      if (!finals.length && !nested) add('tip', T('Chưa có Final State.'), T('Vòng đời của đối tượng có lúc nào chấm dứt hẳn không? Nếu không thì giữ nguyên và giải thích trong bài.'));
      if (inits.length === 1) {
        // Chuyển vào một State con cũng là đã tới State cha, và ngược lại.
        var edges = allT.slice();
        M.of(/^UML(State|Pseudostate|FinalState)$/).forEach(function (s) {
          var p = M.up(s, /^UMLState$/);
          if (p) { edges.push({ from: s, to: p }); if (s.type === 'UMLPseudostate') edges.push({ from: p, to: s }); }
        });
        var ok = reach(inits, edges), lost = own.filter(function (s) { return !ok[s.key]; });
        if (lost.length) add('error', T('Không đi tới được từ Initial State: ') + plural(lost.map(nm)) + '.', T('Sự kiện nào đưa đối tượng vào trạng thái này?'));
      }
      own.forEach(function (s) {
        var o = out(s), parentOut = nested && out(r.owner).length;
        if (!o.length && !parentOut) {
          var child = allT.some(function (t) { return t.from && M.inside(t.from, s) && !M.inside(t.to || s, s); });
          if (!child) add('tip', 'State "' + nm(s) + T('" không có mũi tên đi ra.'), finals.length ? T('Đây có phải điểm kết thúc không? Nếu phải thì nối tới Final State.') : T('Đối tượng có bị kẹt mãi ở trạng thái này không?'));
        }
        var seen = {};
        o.forEach(function (t) {
          var k = norm(t.event) + '|' + t.guard.toLowerCase();
          if (t.event && seen[k] && seen[k] !== t.to) add('error', T('Từ "') + nm(s) + T('", sự kiện "') + t.event + T('" dẫn tới hai trạng thái khác nhau mà không có điều kiện phân biệt.'), T('Khi nào đi nhánh này, khi nào đi nhánh kia? Thêm [điều kiện].'));
          seen[k] = t.to;
        });
      });
    });
    var noEvent = allT.filter(function (t) { return t.from && t.from.type === 'UMLState' && !t.event; });
    if (noEvent.length) rep.add('warn', noEvent.length + T(' Transition chưa ghi sự kiện: ') + noEvent.slice(0, 4).map(function (t) { return '"' + nm(t.from) + '" → "' + (t.to && t.to.type === 'UMLFinalState' ? 'Final' : nm(t.to)) + '"'; }).join('; ') + '.', T('Điều gì khiến đối tượng đổi trạng thái? Chỉ bỏ trống khi trạng thái tự kết thúc sau khi làm xong hoạt động do.'));
    allT.filter(function (t) { return t.event && t.from && t.from.type === 'UMLState'; }).slice(0, 5).forEach(function (t) {
      questions.push('"' + nm(t.from) + '" → "' + (t.to && t.to.type === 'UMLFinalState' ? 'Final' : nm(t.to)) + T('" khi "') + t.event + T('": Ai hoặc điều gì gây ra sự kiện này? Use-Case nào thực hiện việc đó?'));
    });
    states.slice(0, 3).forEach(function (s) { questions.push(T('Khi đang ở "') + nm(s) + T('", đối tượng được phép và không được phép làm gì?')); });
    summary.push('State: ' + states.map(nm).join('; '));
    summary.push('Transition: ' + allT.map(function (t) {
      var s = function (n) { return !n ? '?' : n.type === 'UMLState' ? nm(n) : n.type === 'UMLFinalState' ? 'Final' : n.raw.kind || 'Initial'; };
      return s(t.from) + ' -> ' + s(t.to) + ': ' + (t.event || T('(không có sự kiện)')) + (t.guard ? ' [' + t.guard + ']' : '') + (t.action ? ' / ' + t.action : '');
    }).join('; '));
    return {
      id: 'state', title: 'State Diagram', week: 6, anchor: 'week-6.html#thanh-phan', issues: rep.issues, questions: questions, names: names, summary: summary,
      stats: [[states.length, 'State'], [allT.length, 'Transition'], [M.of('UMLFinalState').length, 'Final State']]
    };
  }

  /* ---------------------------------------------------------------- */
  /* Nhất quán giữa các sơ đồ                                         */
  /* ---------------------------------------------------------------- */

  /** Tên b có nói về cùng việc với a: Chứa nhau, hoặc trùng ít nhất 2/3 số từ. */
  function similar(a, b) {
    var x = norm(a), y = norm(b);
    if (!x || !y) return false;
    if ((' ' + y + ' ').indexOf(' ' + x + ' ') >= 0 || (' ' + x + ' ').indexOf(' ' + y + ' ') >= 0 || tight(a) === tight(b)) return true;
    var wx = x.split(' '), wy = y.split(' ');
    var hit = wx.filter(function (w) { return wy.indexOf(w) >= 0; }).length;
    return Math.min(wx.length, wy.length) > 1 && hit / Math.max(wx.length, wy.length) >= 2 / 3;
  }

  function checkTrace(M, s) {
    var rep = new Report(), matrix = null;
    var parts = ['usecase', 'activity', 'sequence', 'class', 'state'].filter(function (k) { return s[k]; });
    if (parts.length < 2) return null;
    var match = function (section, name) {
      var hit = section.names.filter(function (n) { return n.all.some(function (x) { return similar(name, x); }); })[0];
      return hit ? hit.label : '';
    };
    if (s.usecase && (s.activity || s.sequence)) {
      var cases = M.of('UMLUseCase').filter(function (u) { return u.raw.name; });
      matrix = { activity: !!s.activity, sequence: !!s.sequence, rows: cases.map(function (u) {
        return { name: nm(u), activity: s.activity ? match(s.activity, nm(u)) : '', sequence: s.sequence ? match(s.sequence, nm(u)) : '' };
      }) };
      [['activity', 'Activity'], ['sequence', 'Sequence']].forEach(function (k) {
        if (!s[k[0]]) return;
        s[k[0]].names.forEach(function (n) {
          if (n.named && !cases.some(function (u) { return n.all.some(function (x) { return similar(nm(u), x); }); })) {
            rep.add('warn', k[1] + ' "' + n.label + T('" không khớp tên Use-Case nào.'), T('Sơ đồ này mô tả chức năng nào? Đặt tên trùng với Use-Case, hoặc bổ sung Use-Case còn thiếu.'));
          }
        });
      });
    }
    if (s.sequence && s.usecase) {
      var actors = M.of('UMLActor').map(nm), seenA = {};
      s.sequence.lifelines.forEach(function (l) {
        if (l.role !== 'actor' || seenA[l.cls] || DEFAULT_NAME.test(l.cls)) return;
        seenA[l.cls] = true;
        if (!actors.some(function (a) { return similar(a, l.cls); })) rep.add('warn', 'Actor "' + l.label + T('" trong Sequence không có trong Use-Case Diagram.'));
      });
    }
    if (s.sequence && s['class']) {
      var classes = s['class'].classes, missing = [], outer = [], noOp = [], seen = {};
      var find = function (l) { return classes.filter(function (c) { return tight(c.raw.name) === tight(l.cls); })[0] || null; };
      s.sequence.lifelines.forEach(function (l) {
        if (l.role === 'actor' || seen[l.cls] || DEFAULT_NAME.test(l.cls)) return;
        seen[l.cls] = true;
        if (!find(l)) (/^(boundary|controller)$/.test(l.role) ? outer : missing).push(l.label);
      });
      if (missing.length) rep.add('warn', T('Lifeline trong Sequence chưa có lớp tương ứng trong Class Diagram: ') + plural(missing) + '.', T('Đối tượng này thuộc lớp nào? Tên ở hai sơ đồ phải giống nhau.'));
      if (outer.length) rep.add('tip', T('Boundary / Controller chưa có trong Class Diagram: ') + plural(outer) + '.', T('Có thể bỏ qua nếu Class Diagram của bạn chỉ vẽ lớp thực thể.'));
      s.sequence.calls.forEach(function (c) {
        var cls = find(c.to), op = tight(c.name), k = cls && cls.key + op;
        if (!cls || !op || seen[k]) return;
        seen[k] = true;
        if (!list(cls.raw.operations).some(function (o) { return tight(o.name) === op; })) noOp.push(c.name.replace(/\(.*$/, '()') + ' → ' + nm(cls));
      });
      if (noOp.length) rep.add('warn', T('Message gọi tới lớp nhưng lớp không có phương thức cùng tên: ') + plural(noOp) + '.', T('Đối tượng nhận message phải có phương thức để xử lý. Thiếu phương thức trong lớp, hay message gửi nhầm đối tượng?'));
    }
    if (s.state && s['class']) {
      s.state.names.forEach(function (n) {
        if (n.named && !s['class'].classes.some(function (c) { return n.all.some(function (x) { return similar(c.raw.name, x); }); })) {
          rep.add('tip', 'State Diagram "' + n.label + T('" không khớp tên lớp nào trong Class Diagram.'), T('State Diagram mô tả vòng đời của đối tượng thuộc lớp nào?'));
        }
      });
    }
    return { id: 'trace', title: T('Nhất quán giữa các sơ đồ'), issues: rep.issues, questions: [], matrix: matrix, stats: [[parts.length, T('loại sơ đồ được đối chiếu')]], summary: [] };
  }

  function analyze(files) {
    var M = load(Array.isArray(files) ? files : [files]);
    var s = { usecase: checkUseCase(M), activity: checkActivity(M), sequence: checkSequence(M), 'class': checkClass(M), state: checkState(M) };
    s.trace = checkTrace(M, s);
    var hidden = M.hasViews ? M.all.filter(function (e) {
      return /^UML(Actor|UseCase|Class|Action|State|Lifeline)$/.test(e.type) && !M.shown(e);
    }).map(nm) : [];
    var order = { error: 0, warn: 1, tip: 2 };
    var sections = ['usecase', 'activity', 'sequence', 'class', 'state', 'trace'].map(function (k) { return s[k]; }).filter(Boolean);
    sections.forEach(function (x) {
      x.issues = x.issues.map(function (i, n) { i.n = n; return i; }).sort(function (a, b) { return order[a.level] - order[b.level] || a.n - b.n; });
    });
    return { sections: sections, hidden: hidden };
  }

  /** Đoạn văn để sinh viên tự dán vào công cụ AI miễn phí mình đang dùng. */
  function buildPrompt(result) {
    var lines = [
      T('Bạn là người phản biện sơ đồ UML cho sinh viên học phần Phân tích thiết kế hệ thống thông tin.'),
      T('Hãy đọc mô tả sơ đồ bên dưới (trích tự động từ file StarUML) và giúp mình tự tìm ra chỗ sai về NGHIỆP VỤ.'),
      T('- Không vẽ lại sơ đồ, không đưa đáp án hoàn chỉnh.'),
      T('- Nêu tối đa 5 điểm đáng ngờ nhất. Mỗi điểm: Tên phần tử, vì sao đáng ngờ, và một câu hỏi để mình tự trả lời.'),
      T('- Nếu có nhiều cách mô hình hóa hợp lý, nói rõ đó là lựa chọn chứ không phải lỗi.'),
      T('- Sau khi mình trả lời, hãy hỏi tiếp từng câu một.'),
      '',
      T('Bối cảnh bài toán (mình tự điền): ...'),
      ''
    ];
    result.sections.forEach(function (s) {
      if (!s.summary.length) return;
      lines.push('## ' + s.title);
      s.summary.forEach(function (l) { lines.push('- ' + l); });
      lines.push('');
    });
    return lines.join('\n').trim();
  }

  var api = { analyze: analyze, buildPrompt: buildPrompt };
  root.UmlCheck = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  /* ---------------------------------------------------------------- */
  /* Giao diện                                                        */
  /* ---------------------------------------------------------------- */

  var MAX_MB = 20;
  var LEVELS = { error: T('Lỗi'), warn: T('Cần xem lại'), tip: T('Gợi ý') };

  // Tên phần tử đến từ file của người dùng: Luôn gán bằng textContent.
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function readFile(f) {
    return new Promise(function (resolve, reject) {
      if (!/\.mdj$/i.test(f.name)) return reject(new Error('"' + f.name + T('" không phải file .mdj. Trong StarUML, chọn File > Save để lấy file .mdj.')));
      if (f.size > MAX_MB * 1048576) return reject(new Error('"' + f.name + T('" lớn hơn ') + MAX_MB + ' MB.'));
      var r = new FileReader();
      r.onerror = function () { reject(new Error(T('Không đọc được "') + f.name + '".')); };
      r.onload = function () {
        var json;
        try { json = JSON.parse(String(r.result).replace(/^\uFEFF/, '')); } catch (e) { return reject(new Error('"' + f.name + T('" bị hỏng hoặc không phải file StarUML.'))); }
        if (!json || json._type !== 'Project') return reject(new Error('"' + f.name + T('" không phải project StarUML.')));
        resolve(json);
      };
      r.readAsText(f);
    });
  }

  function renderSection(s, current) {
    var box = el('details', 'uc-section');
    var err = s.issues.filter(function (i) { return i.level === 'error'; }).length;
    var warn = s.issues.filter(function (i) { return i.level === 'warn'; }).length;
    box.open = s.week === current || s.id === 'trace' || !current;
    var sum = el('summary');
    sum.appendChild(el('strong', '', s.title));
    sum.appendChild(el('span', 'uc-stats', s.stats.map(function (x) { return x[0] + ' ' + x[1]; }).join(' · ')));
    sum.appendChild(el('span', 'uc-badge ' + (err ? 'is-error' : warn ? 'is-warn' : 'is-ok'), err ? err + T(' lỗi') : warn ? warn + T(' cần xem') : T('Không thấy lỗi')));
    box.appendChild(sum);
    var body = el('div', 'uc-body');
    if (!s.issues.length) body.appendChild(el('p', 'uc-clean', T('Không phát hiện lỗi cấu trúc. Hãy trả lời các câu tự phản biện bên dưới để kiểm tra phần nghiệp vụ.')));
    if (s.issues.length) {
      var ul = el('ul', 'uc-issues');
      s.issues.forEach(function (i) {
        var li = el('li', 'is-' + i.level);
        li.appendChild(el('span', 'uc-level', LEVELS[i.level]));
        var d = el('div');
        d.appendChild(el('p', 'uc-msg', i.msg));
        if (i.ask) d.appendChild(el('p', 'uc-ask', i.ask));
        li.appendChild(d);
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }
    if (s.matrix) {
      body.appendChild(el('p', 'uc-label', T('Ma trận truy vết theo tên')));
      var wrap = el('div', 'table-wrap'), t = el('table', 'ref-table'), head = el('tr');
      head.appendChild(el('th', '', 'Use-Case'));
      if (s.matrix.activity) head.appendChild(el('th', '', 'Activity'));
      if (s.matrix.sequence) head.appendChild(el('th', '', 'Sequence'));
      t.appendChild(head);
      s.matrix.rows.forEach(function (r) {
        var tr = el('tr');
        tr.appendChild(el('td', '', r.name));
        ['activity', 'sequence'].forEach(function (k) { if (s.matrix[k]) tr.appendChild(el('td', r[k] ? '' : 'uc-none', r[k] ? '✓ ' + r[k] : T('Chưa có'))); });
        t.appendChild(tr);
      });
      wrap.appendChild(t); body.appendChild(wrap);
      body.appendChild(el('p', 'uc-note', T('Không phải Use-Case nào cũng cần đủ sơ đồ. Hãy ưu tiên các Use-Case cốt lõi mà đề bài yêu cầu.')));
    }
    if (s.questions.length) {
      body.appendChild(el('p', 'uc-label', T('Câu hỏi tự phản biện')));
      var ol = el('ol', 'uc-questions');
      s.questions.slice(0, 8).forEach(function (q) { ol.appendChild(el('li', '', q)); });
      body.appendChild(ol);
    }
    if (s.anchor && s.issues.length) {
      var p = el('p', 'uc-note'), a = el('a', '', T('Xem lại lý thuyết Tuần ') + s.week);
      a.href = s.anchor; p.appendChild(a); body.appendChild(p);
    }
    box.appendChild(body);
    return box;
  }

  function copyText(text, area) {
    var fallback = function () { area.focus(); area.select(); return document.execCommand('copy'); };
    if (!navigator.clipboard || !navigator.clipboard.writeText) return Promise.resolve(fallback());
    return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
  }

  function mount(host) {
    var week = Number(host.getAttribute('data-week')) || 0;
    var id = 'uml-file-' + (week || 'all');
    var drop = el('label', 'uc-drop'), input = el('input');
    input.type = 'file'; input.accept = '.mdj'; input.multiple = true; input.id = id; drop.htmlFor = id;
    drop.appendChild(input);
    drop.appendChild(el('strong', '', T('Chọn hoặc kéo thả file StarUML (.mdj)')));
    drop.appendChild(el('span', '', T('Mỗi tuần một file thì chọn cùng lúc nhiều file để đối chiếu giữa các sơ đồ.')));
    host.appendChild(drop);
    host.appendChild(el('p', 'uc-note', T('File được đọc ngay trên máy của bạn, không gửi lên máy chủ. Công cụ chỉ bắt lỗi cấu trúc: Không báo lỗi không có nghĩa là sơ đồ đã đúng nghiệp vụ, và kết quả này không phải điểm số.')));
    var out = el('div', 'uc-result'); out.setAttribute('aria-live', 'polite'); host.appendChild(out);

    function run(fileList) {
      var files = Array.prototype.slice.call(fileList || []);
      if (!files.length) return;
      out.textContent = T('Đang đọc file...');
      Promise.all(files.map(readFile)).then(function (jsons) {
        var res = analyze(jsons);
        out.textContent = '';
        out.appendChild(el('p', 'uc-files', T('Đã kiểm tra: ') + files.map(function (f) { return f.name; }).join(', ')));
        if (!res.sections.length) {
          out.appendChild(el('p', 'uc-fail', T('File không có sơ đồ Use-Case, Activity, Sequence, Class hay State nào có nội dung.')));
          return;
        }
        if (week && !res.sections.some(function (s) { return s.week === week; })) out.appendChild(el('p', 'uc-fail', T('File chưa có loại sơ đồ của tuần này. Dưới đây là kết quả cho các sơ đồ tìm thấy.')));
        var has = res.sections.some(function (s) { return s.week === week; });
        res.sections.forEach(function (s) { out.appendChild(renderSection(s, has ? week : 0)); });
        if (res.hidden.length) out.appendChild(el('p', 'uc-note', T('Còn trong Model Explorer nhưng không nằm trên sơ đồ nào: ') + plural(res.hidden, 6) + T('. Nếu không dùng nữa, chọn Delete from Model để file gọn và đúng với hình vẽ.')));

        var ai = el('details', 'uc-section uc-ai'), s = el('summary');
        s.appendChild(el('strong', '', T('Nhờ AI phản biện (tùy chọn)')));
        ai.appendChild(s);
        var b = el('div', 'uc-body');
        b.appendChild(el('p', '', T('Sao chép đoạn dưới, điền bối cảnh bài toán rồi dán vào công cụ AI bạn đang dùng. AI có thể sai, hãy đối chiếu với bài học và ghi lại việc sử dụng theo quy định của môn.')));
        var area = el('textarea'); area.readOnly = true; area.rows = 8; area.value = buildPrompt(res); area.setAttribute('aria-label', T('Nội dung gửi cho AI'));
        var btn = el('button', 'outline-button', T('Sao chép')); btn.type = 'button';
        btn.addEventListener('click', function () {
          copyText(area.value, area).then(function (ok) {
            btn.textContent = ok ? T('Đã sao chép') : T('Hãy bôi đen và sao chép thủ công');
            setTimeout(function () { btn.textContent = T('Sao chép'); }, 2500);
          });
        });
        b.appendChild(area); b.appendChild(btn); ai.appendChild(b); out.appendChild(ai);
      }).catch(function (err) {
        out.textContent = '';
        out.appendChild(el('p', 'uc-fail', err.message || T('Không kiểm tra được file này.')));
      });
    }

    input.addEventListener('change', function () { run(input.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.remove('is-over'); }); });
    drop.addEventListener('drop', function (e) { run(e.dataTransfer && e.dataTransfer.files); });
  }

  Array.prototype.forEach.call(document.querySelectorAll('.uml-check'), mount);
})(typeof window !== 'undefined' ? window : this);
