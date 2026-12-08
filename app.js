/* SRVUZ OS enterprise demo for American Road Markings, LLC
   Private concept. No network calls. All numbers below are Sample data. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ------------------------------------------------------------------
     Toasts
     ------------------------------------------------------------------ */
  var toastRoot = $('#toasts');
  function toast(msg) {
    var el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.innerHTML = '<b>Demo</b><span>' + esc(msg) + '</span>';
    toastRoot.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3600);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-toast]');
    if (b) { e.preventDefault(); toast(b.getAttribute('data-toast')); }
  });

  /* ------------------------------------------------------------------
     Modal (demo-mode)
     ------------------------------------------------------------------ */
  var modalRoot = $('#modalRoot');
  var lastFocus = null;
  var MODALS = {
    walkthrough: function () {
      return '<h3>Book an executive walkthrough</h3>' +
        '<p class="muted small">Demo mode. This form does not send anything. In the installed version it files the request with SRVUZ.</p>' +
        '<form id="wtForm" novalidate style="display:grid;gap:12px">' +
        '<div class="grid2"><label class="field">Your name<input name="name" autocomplete="off"></label><label class="field">Role<select name="role"><option>Owner / executive</option><option>Operations</option><option>Estimating</option><option>IT</option><option>Parent group</option></select></label></div>' +
        '<label class="field">Who should join<span class="hint">Leadership, estimating, operations, IT, parent-group IT</span><input name="who" autocomplete="off"></label>' +
        '<div class="grid2"><label class="field">Preferred week<input type="week" name="week"></label><label class="field">Format<select name="fmt"><option>On site in Norfolk</option><option>Video call</option></select></label></div>' +
        '<label class="field">Topics to cover<textarea name="topics" rows="3" placeholder="Bid pipeline, estimating, crews and weather, parent-group IT requirements…"></textarea></label>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end"><button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="submit">Request walkthrough</button></div>' +
        '</form>';
    },
    walkthroughDone: function () {
      return '<h3>Request noted in demo mode</h3>' +
        '<p class="note-demo">Demo mode — nothing was sent.</p>' +
        '<p>In the installed version, a SRVUZ engineer confirms the walkthrough and sends a short agenda: current workflow review, console demonstration on your services, and the on-site install plan with your IT.</p>' +
        '<div style="display:flex;justify-content:flex-end"><button class="btn navy" type="button" data-close>Close</button></div>';
    },
    careers: function () {
      return '<h3>Careers</h3>' +
        '<p class="note-demo">Demo mode — this opens your current openings on the live site.</p>' +
        '<p>Benefits listed on your site: medical, vision, dental, 401k, vacation pay, paid holidays, direct deposit and a referral program. Drug-free workplace. Equal opportunity employer.</p>' +
        '<p class="muted small">With SRVUZ OS, applications arrive in the console as a queue, with the same approval step as every other draft.</p>' +
        '<div style="display:flex;justify-content:flex-end"><button class="btn navy" type="button" data-close>Close</button></div>';
    }
  };
  function openModal(name) {
    closeModal();
    lastFocus = document.activeElement;
    var wrap = document.createElement('div');
    wrap.className = 'modal';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML = '<div class="panel" tabindex="-1"><button class="close" type="button" aria-label="Close" data-close>&times;</button>' + MODALS[name]() + '</div>';
    modalRoot.appendChild(wrap);
    var panel = $('.panel', wrap);
    var h = $('h3', panel);
    if (h) { h.id = 'modal-title'; wrap.setAttribute('aria-labelledby', 'modal-title'); }
    panel.focus();
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.closest('[data-close]')) { closeModal(); }
    });
    var f = $('#wtForm', wrap);
    if (f) f.addEventListener('submit', function (e) { e.preventDefault(); openModal('walkthroughDone'); toast('Demo only — nothing sent.'); });
  }
  function closeModal() {
    var m = $('.modal', modalRoot);
    if (m) { m.parentNode.removeChild(m); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-demo-modal]');
    if (b) { e.preventDefault(); openModal(b.getAttribute('data-demo-modal')); }
  });

  /* ------------------------------------------------------------------
     Drawer (pipeline card detail)
     ------------------------------------------------------------------ */
  var drawerRoot = $('#drawerRoot');
  function openDrawer(html) {
    closeDrawer();
    lastFocus = document.activeElement;
    var veil = document.createElement('div'); veil.className = 'drawer-veil';
    var d = document.createElement('aside'); d.className = 'drawer'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Opportunity details'); d.tabIndex = -1;
    d.innerHTML = '<button class="close" type="button" aria-label="Close" data-close>&times;</button>' + html;
    drawerRoot.appendChild(veil); drawerRoot.appendChild(d);
    d.focus();
    veil.addEventListener('click', closeDrawer);
    d.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeDrawer(); if (e.target.closest('a[href^="#/"]')) closeDrawer(); });
  }
  function closeDrawer() {
    drawerRoot.innerHTML = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeModal(); closeDrawer(); } });

  /* ------------------------------------------------------------------
     Router
     ------------------------------------------------------------------ */
  var views = $$('.view');
  var switcherLinks = $$('#switcher a');
  var osNavLinks = $$('#osNav a');
  var screens = $$('.screen');
  var OS_SCREENS = screens.map(function (s) { return s.getAttribute('data-screen'); });
  var currentView = null;

  function parse() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    return { root: parts[0] || 'site', sub: parts[1] || '' };
  }
  function showView(name) {
    views.forEach(function (v) { v.hidden = v.getAttribute('data-view') !== name; });
    var tab = name === 'quote' ? 'site' : name;
    switcherLinks.forEach(function (a) {
      if (a.getAttribute('data-route') === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function showScreen(name) {
    if (OS_SCREENS.indexOf(name) < 0) name = 'command';
    screens.forEach(function (s) { s.hidden = s.getAttribute('data-screen') !== name; });
    osNavLinks.forEach(function (a) {
      if (a.getAttribute('data-screen') === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var active = $('#osNav a[aria-current]');
    if (active && active.scrollIntoView && window.innerWidth < 1000) active.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function focusHeading(view) {
    var h = $('h1, h2', view);
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function route() {
    var r = parse();
    closeModal(); closeDrawer();
    var changed;
    if (r.root === 'site' && r.sub === 'quote') {
      changed = currentView !== 'quote';
      showView('quote'); currentView = 'quote';
      if (changed) { window.scrollTo(0, 0); focusHeading($('#view-quote')); }
    } else if (r.root === 'site') {
      changed = currentView !== 'site';
      showView('site'); currentView = 'site';
      var target = r.sub ? $('#site-' + r.sub) : null;
      if (target) {
        var y = target.getBoundingClientRect().top + window.pageYOffset - 60;
        window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
      } else if (changed) { window.scrollTo(0, 0); focusHeading($('#view-site')); }
    } else if (r.root === 'os') {
      changed = currentView !== 'os';
      showView('os'); currentView = 'os';
      showScreen(r.sub || 'command');
      if (changed) window.scrollTo(0, 0); else if (window.innerWidth < 1000) window.scrollTo({ top: 0, behavior: 'auto' });
      var sc = $('.screen:not([hidden]) h2');
      if (sc) { sc.setAttribute('tabindex', '-1'); sc.focus({ preventScroll: true }); }
    } else if (r.root === 'install' || r.root === 'before-after') {
      changed = currentView !== r.root;
      showView(r.root); currentView = r.root;
      if (changed) { window.scrollTo(0, 0); focusHeading($('#view-' + r.root)); }
    } else {
      location.replace('#/site');
      return;
    }
    revealScan();
    videoScan();
  }
  window.addEventListener('hashchange', route);

  /* ------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------ */
  var revealIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); } });
  }, { threshold: 0.12 }) : null;
  function revealScan() {
    $$('.rv:not(.in)').forEach(function (el) {
      if (el.closest('[hidden]')) return;
      if (!revealIO || reduced) { el.classList.add('in'); return; }
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) { el.classList.add('in'); return; }
      var sib = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('rv'); });
      el.style.transitionDelay = Math.min(sib.indexOf(el), 5) * 70 + 'ms';
      revealIO.observe(el);
    });
  }

  /* ------------------------------------------------------------------
     Service clips: lazy load, autoplay muted loop when visible
     ------------------------------------------------------------------ */
  var videoIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting) {
        if (!v.dataset.ld) {
          var n = v.dataset.src;
          v.innerHTML = '<source src="assets/svc/' + n + '.webm" type="video/webm"><source src="assets/svc/' + n + '.mp4" type="video/mp4">';
          v.dataset.ld = '1';
          v.load();
        }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (v.dataset.ld) { v.pause(); }
    });
  }, { threshold: 0.2, rootMargin: '200px 0px' }) : null;
  function videoScan() {
    $$('video.sv').forEach(function (v) {
      if (reduced) { v.removeAttribute('autoplay'); return; }
      if (v.closest('[hidden]') || v.dataset.obs) return;
      if (videoIO) { v.dataset.obs = '1'; videoIO.observe(v); }
    });
  }

  /* ------------------------------------------------------------------
     Quote intake (multi-step, local only)
     ------------------------------------------------------------------ */
  (function quote() {
    var form = $('#quoteForm'); if (!form) return;
    var steps = $$('.qstep', form), stepper = $$('#stepper li');
    var prev = $('#qPrev'), next = $('#qNext'), submit = $('#qSubmit');
    var done = $('#quoteDone'), fileList = $('#fileList'), review = $('#review');
    var cur = 1, total = steps.length;
    function show(n) {
      cur = Math.max(1, Math.min(total, n));
      steps.forEach(function (s) { s.hidden = +s.getAttribute('data-step') !== cur; });
      stepper.forEach(function (li, i) { li.classList.toggle('active', i + 1 === cur); li.classList.toggle('done', i + 1 < cur); li.setAttribute('aria-current', i + 1 === cur ? 'step' : 'false'); });
      prev.disabled = cur === 1;
      next.hidden = cur === total; submit.hidden = cur !== total;
      if (cur === total) buildReview();
      var legend = $('.qstep:not([hidden]) legend', form);
      if (legend) { legend.setAttribute('tabindex', '-1'); legend.focus({ preventScroll: true }); }
      var top = form.getBoundingClientRect().top + window.pageYOffset - 70;
      if (window.pageYOffset > top) window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
    }
    function val(name) { var el = form.elements[name]; return el && !el.length ? el.value.trim() : (el && el.value !== undefined ? el.value : ''); }
    function checked(name) { return $$('input[name="' + name + '"]:checked', form).map(function (i) { return i.value; }); }
    function summary() {
      var q = [];
      var map = { lf: 'LF striping', sf_seal: 'SF sealcoat', sf_stamp: 'SF stamped asphalt', stalls: 'stalls', signs: 'signs', wheelstops: 'wheel stops', markers: 'markers', erad: 'LF eradication', ada: 'ADA stalls' };
      Object.keys(map).forEach(function (k) { var v = +val(k); if (v > 0) q.push(v.toLocaleString('en-US') + ' ' + map[k]); });
      var files = $('#plans').files;
      var fl = []; for (var i = 0; i < files.length; i++) fl.push(files[i].name);
      var req = $('input[name="requester"]:checked', form);
      return [
        ['Requester', req ? req.value : '—'],
        ['Services', checked('services').join(', ') || '—'],
        ['Project', val('project') || '—'],
        ['Site', [val('address'), val('sitetype'), val('surface')].filter(Boolean).join(' · ') || '—'],
        ['Quantities', q.join(', ') || 'Not provided'],
        ['Schedule', [val('start') && 'start ' + val('start'), val('end') && 'complete by ' + val('end'), val('due') && 'bid due ' + val('due'), val('hours')].filter(Boolean).join(' · ') || '—'],
        ['Requirements', checked('flags').join(', ') || 'None flagged'],
        ['Plans & specs', fl.length ? fl.join(', ') + ' (kept on your device)' : 'None attached'],
        ['Contact', [val('name'), val('org'), val('email'), val('phone'), val('role')].filter(Boolean).join(' · ') || '—']
      ];
    }
    function renderDl(rows) { return '<dl>' + rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>'; }
    function buildReview() { review.innerHTML = renderDl(summary()); }
    prev.addEventListener('click', function () { show(cur - 1); });
    next.addEventListener('click', function () { show(cur + 1); });
    $('#plans').addEventListener('change', function () {
      var files = this.files; fileList.innerHTML = '';
      for (var i = 0; i < files.length; i++) {
        var li = document.createElement('li');
        li.innerHTML = '<span>' + esc(files[i].name) + '</span><span class="muted">' + Math.max(1, Math.round(files[i].size / 1024)) + ' KB · local only</span>';
        fileList.appendChild(li);
      }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name, email = form.elements.email;
      if (!name.value.trim()) { name.focus(); name.setAttribute('aria-invalid', 'true'); toast('Please add your name so the estimator knows who to call back.'); return; }
      if (!email.value.trim() || !email.checkValidity()) { email.focus(); email.setAttribute('aria-invalid', 'true'); toast('Please add a valid email.'); return; }
      $('#doneSummary').innerHTML = '<h3 style="font-size:1rem;color:var(--navy);margin:8px 0 6px">What you entered (stays on this page)</h3>' + renderDl(summary());
      form.hidden = true; done.hidden = false; done.focus();
      window.scrollTo({ top: done.getBoundingClientRect().top + window.pageYOffset - 80, behavior: reduced ? 'auto' : 'smooth' });
      toast('Demo mode — nothing was sent.');
    });
    $('#qReset').addEventListener('click', function () { form.reset(); fileList.innerHTML = ''; done.hidden = true; form.hidden = false; show(1); });
    form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && cur !== total) { e.preventDefault(); show(cur + 1); } });
    show(1);
  })();

  /* ------------------------------------------------------------------
     Tabs (growth, finance)
     ------------------------------------------------------------------ */
  $$('.tabs[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    function activate(t) {
      tabs.forEach(function (x) { var p = document.getElementById(x.getAttribute('aria-controls')); var on = x === t; x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1; if (p) p.hidden = !on; });
      revealScan();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { activate(t); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
        if (j < 0 || j >= tabs.length) return; e.preventDefault(); tabs[j].focus(); activate(tabs[j]);
      });
    });
    activate(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0]);
  });

  /* ------------------------------------------------------------------
     Weather gate (shared by command center and schedule)  — Sample
     ------------------------------------------------------------------ */
  var FORECAST = [
    { d: 'Mon', date: 'Dec 8', temp: 58, surf: 62, rain: 0, dryAfter: 24, wind: 8 },
    { d: 'Tue', date: 'Dec 9', temp: 44, surf: 48, rain: 0, dryAfter: 24, wind: 12 },
    { d: 'Wed', date: 'Dec 10', temp: 61, surf: 64, rain: 0.4, dryAfter: 2, wind: 14 },
    { d: 'Thu', date: 'Dec 11', temp: 55, surf: 59, rain: 0, dryAfter: 24, wind: 24 },
    { d: 'Fri', date: 'Dec 12', temp: 49, surf: 53, rain: 0, dryAfter: 24, wind: 9 }
  ];
  function gateRule() {
    var g = function (id, dflt) { var el = $('#' + id); var v = el ? parseFloat(el.value) : NaN; return isNaN(v) ? dflt : v; };
    return { temp: g('gTemp', 50), surf: g('gSurf', 55), rain: g('gRain', 4), wind: g('gWind', 20) };
  }
  function evalDay(day, rule) {
    var reasons = [], status = 'go';
    if (day.rain > 0 && day.dryAfter < rule.rain) { status = 'stop'; reasons.push(day.rain + ' in rain, ' + day.dryAfter + ' h dry'); }
    if (day.temp < rule.temp) { if (status === 'go') status = 'hold'; reasons.push('air ' + day.temp + '°F < ' + rule.temp); }
    if (day.surf < rule.surf) { if (status === 'go') status = 'hold'; reasons.push('surface ' + day.surf + '°F < ' + rule.surf); }
    if (day.wind > rule.wind) { if (status === 'go') status = 'hold'; reasons.push('wind ' + day.wind + ' mph'); }
    return { status: status, reasons: reasons };
  }
  var CREWS = [
    { name: 'Crew A — Long line', sub: 'Long-line truck', jobs: { Mon: ['Sample county road re-stripe', 'waterborne · night'], Tue: ['Sample county road re-stripe', 'waterborne · night'], Wed: ['Sample DOT corridor', 'temporary tape'], Thu: ['Sample county road re-stripe', 'waterborne · night'], Fri: ['Sample HOA private road', 'markers'] }, outdoor: true },
    { name: 'Crew B — Thermo', sub: 'Thermo applicator', jobs: { Mon: ['Sample GC — retail center lot', 'thermo stalls · ADA'], Tue: ['Sample GC — retail center lot', 'arrows · wheel stops'], Wed: null, Thu: ['Sample GC — distribution center', 'thermo layout'], Fri: ['Sample GC — distribution center', 'thermo layout'] }, outdoor: true },
    { name: 'Eradication truck', sub: 'with walk-behind', jobs: { Mon: null, Tue: ['Sample federal facility — airfield', 'prep · night · base access'], Wed: ['Sample federal facility — airfield', 'prep · night · base access'], Thu: null, Fri: ['Sample DOT corridor', 'eradication'] }, outdoor: true },
    { name: 'Sign shop', sub: 'In shop', jobs: { Mon: ['Sample property manager program', '24 regulatory signs'], Tue: ['Sample property manager program', 'custom signs'], Wed: ['Stock', '40 wheel stops staged'], Thu: ['Sample GC — distribution center', 'sign package'], Fri: ['Sample county', 'temporary signs'] }, outdoor: false }
  ];
  function renderWeather() {
    var rule = gateRule();
    var week = $('#ccWeek'), board = $('#board'), summary = $('#gateSummary'), ccRule = $('#ccRule');
    var ruleText = 'min air ' + rule.temp + '°F · min surface ' + rule.surf + '°F · ' + rule.rain + ' h rain-free · max wind ' + rule.wind + ' mph (Sample rule)';
    if (ccRule) ccRule.textContent = ruleText;
    var evals = FORECAST.map(function (d) { return evalDay(d, rule); });
    if (week) {
      week.innerHTML = FORECAST.map(function (d, i) {
        var ev = evals[i];
        var lbl = ev.status === 'go' ? 'Go' : ev.status === 'hold' ? 'Hold' : 'No-go';
        return '<div class="day ' + ev.status + '" title="' + esc(ev.reasons.join('; ') || 'Inside gate') + '"><b>' + d.d + '</b><div class="t">' + d.temp + '°</div>' + (d.rain ? '<div>' + d.rain + ' in</div>' : '<div>dry</div>') + '<div class="st">' + lbl + '</div></div>';
      }).join('');
    }
    var atRisk = 0;
    if (board) {
      var html = '<div class="h">Crew / equipment</div>' + FORECAST.map(function (d, i) {
        var ev = evals[i];
        return '<div class="h">' + d.d + ' ' + d.date + '<br><span class="tag ' + (ev.status === 'go' ? 'ok' : ev.status === 'hold' ? 'warn' : 'bad') + '">' + d.temp + '°F · ' + (d.rain ? d.rain + ' in' : 'dry') + ' · ' + d.wind + ' mph</span></div>';
      }).join('');
      CREWS.forEach(function (c) {
        html += '<div class="row">' + esc(c.name) + '<small>' + esc(c.sub) + '</small></div>';
        FORECAST.forEach(function (d, i) {
          var j = c.jobs[d.d], ev = evals[i];
          if (!j) { html += '<div class="cell"></div>'; return; }
          var cls = '', note = '';
          if (c.outdoor && ev.status !== 'go') {
            cls = ev.status === 'stop' ? ' risk' : ' hold';
            note = '<span class="risk-l">' + (ev.status === 'stop' ? 'At risk · ' : 'Check · ') + esc(ev.reasons[0]) + '</span>';
            atRisk++;
          }
          html += '<div class="cell"><div class="job' + cls + '"><b>' + esc(j[0]) + '</b><span>' + esc(j[1]) + '</span>' + note + '</div></div>';
        });
      });
      board.innerHTML = html;
    }
    if (summary) summary.textContent = 'Right now the gate flags ' + atRisk + ' crew-day' + (atRisk === 1 ? '' : 's') + ' this week.';
  }
  var gateForm = $('#gateForm');
  if (gateForm) { gateForm.addEventListener('input', renderWeather); gateForm.addEventListener('submit', function (e) { e.preventDefault(); }); }
  renderWeather();

  /* ------------------------------------------------------------------
     Bids & pipeline (kanban + drawer)  — Sample
     ------------------------------------------------------------------ */
  var PIPE = [
    { col: 'Invited', name: 'City of [Sample] resurfacing re-stripe', sector: 'Municipal', value: 148000, due: 'Dec 11, 2026', bond: true, flags: ['Bond required', 'Certified payroll'], source: 'Bid board', scope: 'Re-stripe after resurfacing: 42,000 LF waterborne long line, thermoplastic crosswalks and stop bars, eradication of temporary tape.', timeline: [['Dec 4', 'Invitation received from bid board'], ['Dec 5', 'Added to pipeline, assigned to estimator'], ['Dec 8', 'Pre-bid questions drafted (awaiting approval)']] },
    { col: 'Invited', name: 'Sample county — 2027 pavement marking annual contract', sector: 'Municipal', value: null, due: 'Dec 19, 2026', bond: true, flags: ['Bond required', 'Prevailing wage'], source: 'Bid board', scope: 'Annual unit-price contract: long line, thermoplastic, markers, eradication. Quantities per task order.', timeline: [['Dec 8', 'Matched to your services in Growth']] },
    { col: 'Invited', name: 'Sample property manager — 3-lot sealcoat program', sector: 'Commercial property', value: 36500, due: 'Dec 22, 2026', bond: false, flags: [], source: 'Website intake', scope: '3 lots, 118,000 SF sealcoat (2 coats), crack fill, re-stripe 310 stalls, 12 ADA stalls, 18 wheel stops.', timeline: [['Dec 7', 'Submitted through the website intake with plans attached'], ['Dec 7', 'Weather window check: sealcoat season flag set for spring']] },
    { col: 'Estimating', name: 'Sample federal facility — airfield markings', sector: 'Federal / military', value: 225000, due: 'Dec 12, 2026', bond: true, flags: ['Bond required', 'Base access', 'Prevailing wage', 'Night work'], source: 'Invitation', scope: 'Taxiway and apron markings: eradication, waterborne and high-build paint, glass beads per spec, night work with escort.', timeline: [['Nov 28', 'Invitation received'], ['Dec 1', 'Site visit with escort completed'], ['Dec 6', 'Takeoff 80% complete'], ['Dec 8', 'Bid package assembling in the vault']] },
    { col: 'Estimating', name: 'Sample GC — distribution center lot', sector: 'General contractor', value: 58000, due: 'Dec 18, 2026', bond: false, flags: ['Spec submittals'], source: 'Website intake', scope: 'New lot: 9,400 LF thermoplastic, 240 stalls, 10 ADA stalls with signs, 60 wheel stops, directional arrows.', timeline: [['Dec 2', 'Submitted through the website intake'], ['Dec 3', 'Routed to estimator'], ['Dec 8', 'Material submittal drafted']] },
    { col: 'Submitted', name: 'Sample GC — retail center lot', sector: 'General contractor', value: 42000, due: 'Submitted Dec 3, 2026', bond: false, flags: ['Night work'], source: 'Referral', scope: 'Eradication and re-stripe, thermoplastic stalls, ADA layout, 24 signs, 40 wheel stops.', timeline: [['Nov 24', 'Request received'], ['Dec 3', 'Proposal submitted'], ['Dec 8', 'Follow-up email drafted in Growth, awaiting approval']] },
    { col: 'Submitted', name: 'Sample DOT corridor — temporary tape and eradication', sector: 'DOT', value: 91000, due: 'Submitted Nov 25, 2026', bond: true, flags: ['Bond required', 'Traffic control by contractor'], source: 'Prime contractor', scope: 'Phased temporary tape and eradication across four construction phases on a state corridor.', timeline: [['Nov 18', 'Invitation from prime'], ['Nov 25', 'Bid submitted with bond letter']] },
    { col: 'Awarded', name: 'Sample county road re-stripe', sector: 'Municipal', value: 118000, due: 'Awarded Nov 14, 2026', bond: true, flags: ['Bond required', 'Night work'], source: 'Bid board', scope: '18,000 LF waterborne long line per night, three nights, plus thermoplastic symbols.', timeline: [['Nov 14', 'Awarded'], ['Dec 8', 'Crew A on site, night 1 of 3']] },
    { col: 'Awarded', name: 'Sample HOA — private road markers', sector: 'Commercial property', value: 12400, due: 'Awarded Dec 1, 2026', bond: false, flags: [], source: 'Website intake', scope: '140 permanent raised markers and 36 delineator posts.', timeline: [['Dec 1', 'Awarded'], ['Dec 12', 'Scheduled with Crew A']] },
    { col: 'Lost', name: 'Sample GC — warehouse lot', sector: 'General contractor', value: 27000, due: 'Closed Nov 20, 2026', bond: false, flags: [], source: 'Website intake', scope: 'Re-stripe and wheel stops. Lost on price; the GC noted a lower unit price for paint.', timeline: [['Nov 10', 'Submitted'], ['Nov 20', 'Lost, reason recorded for the rate book review']] }
  ];
  var COLS = ['Invited', 'Estimating', 'Submitted', 'Awarded', 'Lost'];
  (function kanban() {
    var k = $('#kanban'); if (!k) return;
    k.innerHTML = COLS.map(function (c) {
      var cards = PIPE.filter(function (p) { return p.col === c; });
      return '<div class="col"><h3>' + c + ' <span>' + cards.length + '</span></h3>' + cards.map(function (p) {
        var i = PIPE.indexOf(p);
        return '<button class="card" type="button" data-card="' + i + '" aria-haspopup="dialog"><b>' + esc(p.name) + '</b><div class="meta"><span class="tag navy">' + esc(p.sector) + '</span>' + (p.bond ? '<span class="tag warn">Bond</span>' : '') + '<span class="tag sample">Sample</span></div><div class="val">' + (p.value === null ? 'Unit price' : money(p.value)) + '</div><div class="meta">' + esc(p.due) + '</div></button>';
      }).join('') + '</div>';
    }).join('');
    k.addEventListener('click', function (e) {
      var b = e.target.closest('[data-card]'); if (!b) return;
      var p = PIPE[+b.getAttribute('data-card')];
      var next = COLS[Math.min(COLS.indexOf(p.col) + 1, 3)];
      openDrawer('<h3>' + esc(p.name) + '</h3>' +
        '<div class="meta" style="display:flex;gap:6px;flex-wrap:wrap"><span class="tag navy">' + esc(p.col) + '</span><span class="tag navy">' + esc(p.sector) + '</span><span class="tag sample">Sample</span></div>' +
        '<dl class="kv"><dt>Value</dt><dd>' + (p.value === null ? 'Unit-price contract' : money(p.value)) + ' <span class="tag sample">Sample</span></dd><dt>Due</dt><dd>' + esc(p.due) + '</dd><dt>Bond</dt><dd>' + (p.bond ? 'Required' : 'Not required') + '</dd><dt>Flags</dt><dd>' + (p.flags.length ? p.flags.map(function (f) { return '<span class="tag warn">' + esc(f) + '</span> '; }).join('') : 'None') + '</dd><dt>Source</dt><dd>' + esc(p.source) + '</dd></dl>' +
        '<div><b style="color:var(--navy)">Scope</b><p class="small" style="margin:4px 0 0">' + esc(p.scope) + '</p></div>' +
        '<div><b style="color:var(--navy)">Timeline</b><ul class="timeline" style="margin-top:8px">' + p.timeline.map(function (t) { return '<li><span class="when">' + esc(t[0]) + '</span>' + esc(t[1]) + '</li>'; }).join('') + '</ul></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn navy sm" href="#/os/estimating">Open estimate</a><a class="btn quiet sm" href="#/os/compliance">Bid package</a>' + (p.col !== 'Awarded' && p.col !== 'Lost' ? '<button class="btn sm" type="button" data-toast="Demo only — in sample data this would move to ' + esc(next) + '.">Move to ' + esc(next) + '</button>' : '') + '</div>');
    });
    var open = PIPE.filter(function (p) { return ['Invited', 'Estimating', 'Submitted'].indexOf(p.col) >= 0 && p.value; }).reduce(function (s, p) { return s + p.value; }, 0);
    var kv = $('#scr-command .kpi:nth-child(2) .v'); if (kv) kv.textContent = money(open);
  })();

  /* ------------------------------------------------------------------
     Estimating  — Sample rates, editable
     ------------------------------------------------------------------ */
  var SERVICES = [
    { name: 'Pavement Markings', unit: 'LF', qty: 12000, hours: 16, days: 2, materials: [['Waterborne paint', 0.38], ['Solvent-based paint', 0.42], ['Thermoplastic', 1.65], ['Inlaid thermoplastic', 2.4], ['Preformed tape (permanent)', 3.1], ['Temporary tape', 1.2]] },
    { name: 'Markers & Delineators', unit: 'each', qty: 140, hours: 10, days: 1, materials: [['Temporary marker', 4.5], ['Permanent raised marker', 9], ['Snow-plowable marker in recessed casting', 38], ['Delineator post', 26]] },
    { name: 'Sealcoating & Crack Repair', unit: 'SF', qty: 48000, hours: 20, days: 2, materials: [['Sealcoat, 1 coat', 0.14], ['Sealcoat, 2 coats', 0.22], ['Sealcoat, 2 coats + crack fill', 0.28]] },
    { name: 'Stamped Asphalt', unit: 'SF', qty: 900, hours: 24, days: 2, materials: [['StreetPrint XD, brick pattern', 9.5], ['Traffic Pattern XD', 11]] },
    { name: 'Signs & Wheel Stops', unit: 'each', qty: 40, hours: 12, days: 1, materials: [['Regulatory sign with post', 165], ['Custom sign with post', 210], ['Concrete wheel stop, installed', 85]] },
    { name: 'Eradication', unit: 'LF', qty: 6000, hours: 10, days: 1, materials: [['Truck-mounted eradication', 0.55], ['Walk-behind eradication', 0.95]] }
  ];
  (function estimator() {
    var form = $('#estForm'); if (!form) return;
    var sSel = $('#estService'), mSel = $('#estMaterial'), qty = $('#estQty'), hrs = $('#estHours'), days = $('#estDays');
    var rMat = $('#rMat'), rLab = $('#rLab'), rEq = $('#rEq'), rMob = $('#rMob'), rTc = $('#rTc'), rOh = $('#rOh'), rMg = $('#rMg');
    sSel.innerHTML = SERVICES.map(function (s, i) { return '<option value="' + i + '">' + esc(s.name) + '</option>'; }).join('');
    function svc() { return SERVICES[+sSel.value]; }
    function fillMaterials() {
      var s = svc();
      mSel.innerHTML = s.materials.map(function (m, i) { return '<option value="' + i + '">' + esc(m[0]) + '</option>'; }).join('');
      $('#estUnitHint').textContent = '(' + s.unit + ')';
      $('#estMatUnit').textContent = 'per ' + s.unit;
      $('#estPerUnit').textContent = s.unit;
      qty.value = s.qty; hrs.value = s.hours; days.value = s.days;
      rMat.value = s.materials[0][1];
    }
    function num(el) { var v = parseFloat(el.value); return isNaN(v) ? 0 : v; }
    function calc() {
      var s = svc(), q = num(qty);
      var mat = q * num(rMat), lab = num(hrs) * num(rLab), eq = num(days) * num(rEq), mob = num(rMob), tc = num(rTc);
      var direct = mat + lab + eq + mob + tc;
      var oh = direct * num(rOh) / 100, sub = direct + oh, mg = sub * num(rMg) / 100, total = sub + mg;
      var mname = s.materials[+mSel.value] ? s.materials[+mSel.value][0] : '';
      var rows = [
        ['Material — ' + mname, q.toLocaleString('en-US') + ' ' + s.unit + ' × $' + num(rMat).toFixed(2), mat],
        ['Labor', num(hrs) + ' crew h × ' + money(num(rLab)), lab],
        ['Equipment', num(days) + ' day' + (num(days) === 1 ? '' : 's') + ' × ' + money(num(rEq)), eq],
        ['Mobilization', 'flat', mob],
        ['Traffic control', 'flat', tc],
        ['Direct cost', '', direct],
        ['Overhead', num(rOh) + '%', oh],
        ['Margin', num(rMg) + '%', mg]
      ];
      $('#estTable tbody').innerHTML = rows.map(function (r, i) {
        return '<tr' + (i === 5 ? ' class="total"' : '') + '><td>' + esc(r[0]) + '</td><td class="muted">' + esc(r[1]) + '</td><td class="num">' + money(r[2]) + '</td></tr>';
      }).join('') + '<tr class="total"><td>Total</td><td class="muted">' + (q ? '$' + (total / q).toFixed(2) + ' per ' + s.unit : '') + '</td><td class="num">' + money(total) + '</td></tr>';
      $('#estTotal').textContent = money(total);
    }
    sSel.addEventListener('change', function () { fillMaterials(); calc(); });
    mSel.addEventListener('change', function () { rMat.value = svc().materials[+mSel.value][1]; calc(); });
    form.addEventListener('input', calc);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    fillMaterials(); calc();
  })();

  /* ------------------------------------------------------------------
     Jobs & closeout  — Sample
     ------------------------------------------------------------------ */
  var JOBS = [
    { title: 'Sample GC — retail center lot', status: ['In progress', 'ok'], kv: [['Customer', 'Sample GC'], ['Services', 'Eradication, thermoplastic stalls, ADA layout, signs, wheel stops'], ['Site', 'Retail center, Norfolk (Sample)'], ['Contract value', '$42,000 (Sample)'], ['Crew', 'Crew B — Thermo'], ['Schedule', 'Dec 8–9, night work']],
      photos: [['assets/Eradication-1.webp', 'Before: old lines removed', 'Walk-behind eradication machine removing an old line'], ['assets/Sealcoating-Crack-Repair-5.webp', 'Stalls laid out and striped', 'Parking lot with fresh yellow stall lines'], ['assets/Signs-Wheel-Stops-5.webp', 'Signs staged for install', 'Regulatory signs mounted on a barricade']],
      checks: [['Layout verified against the plan', true], ['Eradication complete, scarring checked', true], ['Thermoplastic applied, thickness logged', true], ['ADA stalls, aisles and signs installed', false], ['Wheel stops pinned', false], ['Site cleaned, cones pulled', false], ['Photos captured for each area', false]],
      notes: 'Night 1: eradication and layout complete. Two stalls shifted 6 in east to clear a drain inlet; noted on the as-built.', signed: false },
    { title: 'Sample county road re-stripe', status: ['In progress', 'ok'], kv: [['Customer', 'Sample county'], ['Services', 'Waterborne long line, thermoplastic symbols'], ['Site', 'County road, 3 night sections (Sample)'], ['Contract value', '$118,000 (Sample)'], ['Crew', 'Crew A — Long line'], ['Schedule', 'Dec 8, 9, 11 · night work']],
      photos: [['assets/Pavement-Markings-6.webp', 'Night 1 centerline', 'Double yellow centerline on a freshly marked road'], ['assets/Markers-Delineators-5.webp', 'Delineators set for the closure', 'Row of red and white delineator posts along a road']],
      checks: [['Traffic control plan in place', true], ['Night 1 section complete', true], ['Bead application rate logged', true], ['Night 2 section complete', false], ['Night 3 section complete', false], ['Retroreflectivity readings recorded', false], ['Photos captured per section', false]],
      notes: 'Night 1: 18,000 LF complete. Surface temp 60°F at start.', signed: false },
    { title: 'Sample municipal crosswalk — stamped asphalt', status: ['Closed out', 'navy'], kv: [['Customer', 'Sample municipality'], ['Services', 'StreetPrint XD, brick pattern'], ['Site', 'Two crosswalks, downtown (Sample)'], ['Contract value', '$21,500 (Sample)'], ['Crew', 'Crew B — Thermo'], ['Schedule', 'Nov 17–19']],
      photos: [['assets/Stamped-Asphalt-1.webp', 'Finished crosswalk', 'Red stamped asphalt with a brick pattern beside a concrete curb']],
      checks: [['Layout verified against the plan', true], ['Asphalt heated and stamped', true], ['Coating applied, cure logged', true], ['Site cleaned', true], ['Photos captured', true], ['Closeout package sent', true]],
      notes: 'Closed out Nov 20. Customer sign-off captured on site.', signed: true }
  ];
  (function jobs() {
    var list = $('#jobList'); if (!list) return;
    var cur = 0;
    list.innerHTML = JOBS.map(function (j, i) { return '<button type="button" data-job="' + i + '" aria-pressed="' + (i === 0) + '"><b>' + esc(j.title) + '</b><small>' + esc(j.kv[4][1]) + ' · ' + esc(j.status[0]) + '</small></button>'; }).join('');
    function render() {
      var j = JOBS[cur];
      $$('button', list).forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === cur)); });
      $('#jobTitle').textContent = j.title;
      var st = $('#jobStatus'); st.textContent = j.status[0]; st.className = 'tag ' + j.status[1];
      $('#jobKv').innerHTML = j.kv.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
      $('#jobPhotos').innerHTML = j.photos.map(function (p) { return '<figure><img src="' + p[0] + '" alt="' + esc(p[2]) + '" loading="lazy"><figcaption>' + esc(p[1]) + '</figcaption></figure>'; }).join('');
      $('#checklist').innerHTML = j.checks.map(function (c, i) { return '<li><label><input type="checkbox" data-chk="' + i + '"' + (c[1] ? ' checked' : '') + '>' + esc(c[0]) + '</label></li>'; }).join('');
      $('#asbuilt').value = j.notes;
      var sb = $('#signBox'); sb.textContent = j.signed ? 'Signed on site · stored with the closeout package' : 'Awaiting signature'; sb.classList.toggle('signed', j.signed);
      $('#signBtn').hidden = j.signed;
      progress();
    }
    function progress() {
      var j = JOBS[cur], done = j.checks.filter(function (c) { return c[1]; }).length;
      $('#checkCount').textContent = done + ' of ' + j.checks.length;
      $('#checkBar').style.width = Math.round(done / j.checks.length * 100) + '%';
    }
    list.addEventListener('click', function (e) { var b = e.target.closest('[data-job]'); if (b) { cur = +b.getAttribute('data-job'); render(); } });
    $('#checklist').addEventListener('change', function (e) { var c = e.target.closest('[data-chk]'); if (c) { JOBS[cur].checks[+c.getAttribute('data-chk')][1] = c.checked; progress(); } });
    $('#asbuilt').addEventListener('input', function () { JOBS[cur].notes = this.value; });
    $('#signBtn').addEventListener('click', function () { JOBS[cur].signed = true; render(); toast('Demo only — sample signature captured, nothing sent.'); });
    render();
  })();

  /* ------------------------------------------------------------------
     Maintenance contracts  — Sample
     ------------------------------------------------------------------ */
  (function contracts() {
    var rows = $('#contractRows'); if (!rows) return;
    var data = [
      ['Sample retail center (PM A)', 'Annual re-stripe + ADA check', 'Yearly', 'Apr 14, 2027', 'Mar 1, 2027', ['Renewal due', 'warn']],
      ['Sample office park (PM A)', 'Sealcoat cycle', 'Every 3 years', 'May 2027', 'Jan 15, 2028', ['Active', 'ok']],
      ['Sample medical campus (PM B)', 'Wheel stop + sign inspection', 'Twice yearly', 'Jan 20, 2027', 'Jun 30, 2027', ['Active', 'ok']],
      ['Sample grocery lots ×4 (PM C)', 'Annual re-stripe', 'Yearly', 'Mar 3, 2027', 'Feb 1, 2027', ['Renewal due', 'warn']],
      ['Sample HOA private roads', 'Marker + delineator replacement', 'Yearly', 'Dec 12, 2026', 'Nov 30, 2027', ['Scheduled', 'navy']],
      ['Sample distribution center (GC-referred)', 'Sealcoat + crack repair', 'Every 2 years', 'Jun 2027', 'Dec 31, 2026', ['Renewal due', 'bad']]
    ];
    rows.innerHTML = data.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b> <span class="tag sample">Sample</span></td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td><td>' + esc(r[4]) + '</td><td><span class="tag ' + r[5][1] + '">' + esc(r[5][0]) + '</span></td><td><button class="btn xs quiet" type="button" data-toast="Demo only — renewal draft opens in Growth.">Renewal draft</button></td></tr>'; }).join('');
  })();

  /* ------------------------------------------------------------------
     Compliance vault
     ------------------------------------------------------------------ */
  (function vault() {
    var list = $('#docList'); if (!list) return;
    var docs = [
      ['GAF Authorized Applicator', 'Since January 2017 · StreetPrint and Traffic Pattern XD', 'Verified from your website', 'real', ''],
      ['Certificate of insurance (COI)', 'Expires Dec 26, 2026', 'Sample placeholder', 'sample', 'alert'],
      ['W-9', 'On file · updated Jan 2026', 'Sample placeholder', 'sample', ''],
      ['Bonding capacity letter', 'Dated Jan 2026 · refresh recommended', 'Sample placeholder', 'sample', 'warn'],
      ['Safety program', 'Reviewed Mar 2026', 'Sample placeholder', 'sample', ''],
      ['Drug-free workplace policy', 'On file', 'Sample placeholder', 'sample', ''],
      ['Business license', 'City of Norfolk · renews annually', 'Sample placeholder', 'sample', ''],
      ['Base access roster', 'Background-checked crew list for military work', 'Sample placeholder', 'sample', '']
    ];
    list.innerHTML = docs.map(function (d) {
      return '<div class="doc ' + d[4] + '"><div class="ico" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg></div><div><b>' + esc(d[0]) + '</b><span class="sub">' + esc(d[1]) + '</span></div><div style="display:grid;gap:4px;justify-items:end"><span class="tag ' + (d[3] === 'real' ? 'real' : 'sample') + '">' + esc(d[2]) + '</span><button class="btn xs quiet" type="button" data-toast="Demo only — document preview not available.">Open</button></div></div>';
    }).join('');
  })();

  /* ------------------------------------------------------------------
     Finance  — Sample
     ------------------------------------------------------------------ */
  (function finance() {
    var cost = $('#costRows'); if (!cost) return;
    var jobs = [['Sample county road re-stripe', 118000, 41200, 0.35], ['Sample GC — retail center lot', 42000, 23900, 0.57], ['Sample municipal crosswalk — stamped asphalt', 21500, 23050, 1.07], ['Sample HOA — private road markers', 12400, 0, 0]];
    cost.innerHTML = jobs.map(function (j) {
      var est = j[1], act = j[2], varc = est - act, pct = Math.round(j[3] * 100), over = act > est;
      return '<tr><td><b>' + esc(j[0]) + '</b> <span class="tag sample">Sample</span></td><td class="num">' + money(est) + '</td><td class="num">' + money(act) + '</td><td style="min-width:140px"><div class="bar"><i class="' + (over ? 'over' : '') + '" style="width:' + Math.min(100, pct) + '%"></i></div><span class="small muted">' + pct + '% of estimate</span></td><td class="num ' + (over ? 'var-bad' : 'var-ok') + '">' + (over ? '−' : '+') + money(Math.abs(varc)) + '</td></tr>';
    }).join('');
    var ar = [['INV-1041', 'Sample county', 48200, 'Dec 20, 2026', ['Current', 'ok']], ['INV-1038', 'Sample GC (retail)', 21000, 'Dec 15, 2026', ['Current', 'ok']], ['INV-1033', 'Sample property manager A', 27200, 'Dec 28, 2026', ['Current', 'ok']], ['INV-1027', 'Sample prime contractor', 41120, 'Nov 20, 2026', ['1–30 days', 'navy']], ['INV-1019', 'Sample municipality', 16820, 'Oct 24, 2026', ['31–60 days', 'warn']], ['INV-1012', 'Sample GC (warehouse)', 19400, 'Sep 26, 2026', ['61–90 days', 'warn']], ['INV-1004', 'Sample developer', 12500, 'Aug 30, 2026', ['90+ days', 'bad']]];
    $('#arRows').innerHTML = ar.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + ' <span class="tag sample">Sample</span></td><td class="num">' + money(r[2]) + '</td><td>' + esc(r[3]) + '</td><td><span class="tag ' + r[4][1] + '">' + esc(r[4][0]) + '</span></td><td><button class="btn xs quiet" type="button" data-toast="Demo only — reminder drafted, nothing sent.">Reminder</button></td></tr>'; }).join('');
    var ret = [['Sample county road re-stripe', 118000, 5900, 'Final acceptance and as-builts', 'Jan 2027'], ['Sample DOT corridor (prior phase)', 164000, 16400, 'Phase closeout and punch list', 'Feb 2027'], ['Sample federal facility (prior contract)', 198000, 19700, 'Final inspection and release letter', 'Mar 2027']];
    $('#retRows').innerHTML = ret.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b> <span class="tag sample">Sample</span></td><td class="num">' + money(r[1]) + '</td><td class="num">' + money(r[2]) + '</td><td>' + esc(r[3]) + '</td><td>' + esc(r[4]) + '</td></tr>'; }).join('') + '<tr class="total"><td>Total held</td><td></td><td class="num">' + money(ret.reduce(function (s, r) { return s + r[2]; }, 0)) + '</td><td colspan="2"></td></tr>';
  })();

  /* ------------------------------------------------------------------
     Sticky offsets follow the switcher height (it wraps on small screens)
     ------------------------------------------------------------------ */
  var switcher = $('.switcher');
  function measure() { if (switcher) document.documentElement.style.setProperty('--sw-h', switcher.offsetHeight + 'px'); }
  window.addEventListener('resize', measure);
  measure();

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  if (!location.hash) location.replace('#/site');
  route();
})();
