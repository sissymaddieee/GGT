/* GGT HQ — phone layout + 📱/💻 toggle + section picker
   Works with hq-top.html (sections are tagged with data-section="...") */
(function () {
  var root = document.documentElement;
  var LAYOUT_KEY = 'ggt-layout', SECTION_KEY = 'ggt-section';

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // real phones only (small touch screen), so touch-screen laptops keep the desktop layout
  var realPhone = (!!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches) &&
                   Math.min(screen.width, screen.height) < 700) || window.innerWidth < 600;
  function current() { return get(LAYOUT_KEY) || (realPhone ? 'phone' : 'computer'); }

  var SECTIONS = [
    ['roses', '📊 Stats & KPIs'],
    ['calendar', '📅 Calendar'],
    ['blackmail', '🖼️ Blackmail'],
    ['library', '📚 Library']
  ];
  var DEFAULT_SECTION = 'roses';  // phone always opens on the stats/budget tab
  function validSection(n) { return SECTIONS.some(function (x) { return x[0] === n; }); }
  // a link can still open another tab, e.g. hq-top.html#closet
  var hashSection = (location.hash || '').replace('#', '');
  var active = validSection(hashSection) ? hashSection : DEFAULT_SECTION;

  var css = [
    /* hidden sections are parked off-screen at full size (not display:none), so panels and charts keep their layout */
    'html.phone [data-section].ggt-hidden,html.phone .panel.ggt-hidden{position:fixed!important;left:-200vw!important;top:3.3rem!important;width:calc(100vw - .8rem)!important;height:calc(100vh - 3.7rem)!important;visibility:hidden!important;pointer-events:none!important}',
    '#ggt-bar{position:fixed;top:8px;left:8px;z-index:9999;display:flex;gap:6px;align-items:center}',
    '#ggt-bar button{width:38px;height:38px;flex:none;border-radius:50%;border:2px solid #fff;background:linear-gradient(135deg,#FF69B4,#FF1493);color:#fff;font-size:1.1rem;cursor:pointer;box-shadow:0 2px 8px rgba(255,20,147,.35)}',
    '#ggt-bar select{display:none;height:38px;border-radius:19px;border:2px solid #FF69B4;background:#fff;color:#FF1493;font:600 .95rem Quicksand,sans-serif;padding:0 .8rem}',
    'html.phone #ggt-bar{right:8px}',
    'html.phone #ggt-bar select{display:block;flex:1}',

    /* one section at a time, filling the whole screen */
    'html.phone,html.phone body{height:100%!important;overflow:hidden!important}',
    'html.phone body{padding:3.3rem .4rem .4rem!important}',
    'html.phone .container{height:100%!important;display:flex!important;flex-direction:column!important}',
    'html.phone .top-row,html.phone .col-stack,html.phone .compact-row{display:contents!important}',
    'html.phone .stats-footnote,html.phone .container > .header{display:none!important}',
    'html.phone [data-section]{flex:1 1 auto!important;width:100%!important;height:auto!important;margin:0!important;min-height:0!important}',

    /* closet / blackmail / library: panel fills the screen */
    'html.phone .panel{display:flex!important}',
    'html.phone .panel iframe{flex:1!important;height:100%!important;width:100%!important}',

    /* roses: stats on top, chart fills the rest */
    'html.phone .roses-panel{display:flex!important;flex-direction:column!important}',
    'html.phone .roses-stats{grid-template-columns:repeat(3,1fr)!important}',
    'html.phone .roses-stats .stat-value{font-size:1rem!important}',
    'html.phone .roses-stats.weight-mode{grid-template-columns:repeat(4,1fr)!important}',
    /* stats switcher: a row of thumb-sized buttons above the boxes */
    'html.phone .roses-head{flex-direction:column-reverse!important;align-items:stretch!important}',
    'html.phone .roses-head > .roses-stats,html.phone .roses-head > .reddit-stats{flex:none!important}',
    'html.phone .roses-toggle{flex-direction:row!important;margin:0!important}',
    'html.phone .roses-toggle button{flex:1!important;font-size:1.15rem!important;min-height:38px!important}',
    'html.phone .reddit-stats{grid-template-columns:repeat(4,minmax(0,1fr))!important}',
    'html.phone .reddit-stats .stat-value{font-size:1.05rem!important}',
    'html.phone .phone-stats{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:.6rem}',
    'html.phone .phone-stats div{background:#ffe4f1;color:#7a2350;border-radius:12px;padding:.45rem .2rem;text-align:center}',
    'html.phone .phone-stats strong{display:block;font-size:1.6rem;line-height:1.1}',
    'html.phone .phone-stats span{display:block;font-size:.75rem;font-weight:700;line-height:1.2}',
    'html.phone .roses-chart-wrap{flex:1 1 auto!important;min-height:0!important}',

    /* spend budget bar: moved to the top of the stats tab on phones and kept compact */
    'html.phone .roses-panel > .roses-budget{flex:none!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:.45rem!important;margin:0 0 .5rem!important;padding:.4rem .6rem .5rem!important;background:#fff0f7!important;border:3px solid #FF1493!important;border-radius:18px!important;box-shadow:0 3px 12px rgba(255,20,147,.3)!important}',
    'html.phone .roses-panel > .roses-budget .roses-budget-label{font-size:1.4rem!important;line-height:1.15!important;text-align:center!important;white-space:normal!important;color:#FF1493!important}',
    'html.phone .roses-panel > .roses-budget .roses-budget-track{flex:none!important;display:block!important;height:32px!important;border-radius:16px!important;border:3px solid #FF69B4!important;background:#fff!important;overflow:hidden!important;box-sizing:border-box!important}',
    'html.phone .roses-panel > .roses-budget #personal-bar{border-radius:13px!important;color:#fff!important;font:700 1rem/26px Quicksand,sans-serif!important;text-align:center!important;white-space:nowrap!important}',

    /* calendar: bigger KPIs and text */
    'html.phone [data-section="calendar"]{padding:.6rem!important}',
    'html.phone .cal{gap:8px!important}',
    'html.phone .cal-kpi strong{font-size:2.4rem!important}',
    'html.phone .cal-kpi span{font-size:.9rem!important}',
    'html.phone .cal-day{font-size:1.05rem!important;padding:0 .6rem!important}'
  ].join('\n');

  var style = document.createElement('style');
  style.id = 'ggt-mobile-style';
  style.textContent = css;
  (document.head || root).appendChild(style);

  function showSection(name) {
    var els = document.querySelectorAll('[data-section]');
    for (var i = 0; i < els.length; i++) {
      var hide = name !== 'all' && els[i].getAttribute('data-section') !== name;
      els[i].classList.toggle('ggt-hidden', hide);
    }
  }

  function refit() {
    // tell hq-top (panels), the panels' own carousels and Chart.js to re-measure
    function kick() {
      window.dispatchEvent(new Event('resize'));
      var fs = document.querySelectorAll('iframe');
      for (var i = 0; i < fs.length; i++) {
        try { fs[i].contentWindow.dispatchEvent(new Event('resize')); } catch (e) {}
      }
    }
    setTimeout(kick, 50);
    setTimeout(kick, 400);
    setTimeout(kick, 1200);
  }

  // the spend bar lives in the header line on computers, and at the top of the stats tab on phones
  var budgetHome = null;
  function placeBudget(phone) {
    var budget = document.querySelector('.roses-budget');
    var panel = document.querySelector('.roses-panel');
    if (!budget || !panel) return;
    if (!budgetHome) budgetHome = budget.parentNode;
    if (phone && budget.parentNode !== panel) panel.insertBefore(budget, panel.firstChild);
    else if (!phone && budget.parentNode !== budgetHome) budgetHome.appendChild(budget);
  }

  var btn, sel;
  function apply(mode) {
    var phone = mode === 'phone';
    root.classList.toggle('phone', phone);
    if (btn) {
      btn.textContent = phone ? '💻' : '📱';
      btn.title = phone ? 'Switch to computer layout' : 'Switch to phone layout';
    }
    placeBudget(phone);
    var section = phone ? active : 'all';
    if (sel) sel.value = section;
    showSection(section);
    refit();
  }

  function init() {
    // only the main HQ page gets the bar, not panels shown inside it
    var inPanel = false;
    try { inPanel = window.parent !== window && !!window.parent.document.getElementById('ggt-bar'); } catch (e) {}
    if (inPanel) return;

    var bar = document.createElement('div');
    bar.id = 'ggt-bar';

    btn = document.createElement('button');
    btn.type = 'button';
    btn.addEventListener('click', function () {
      var next = root.classList.contains('phone') ? 'computer' : 'phone';
      set(LAYOUT_KEY, next);
      apply(next);
    });

    sel = document.createElement('select');
    SECTIONS.forEach(function (s) {
      var o = document.createElement('option');
      o.value = s[0]; o.textContent = s[1];
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () {
      active = sel.value;
      showSection(sel.value);
      refit();
    });

    bar.appendChild(btn);
    bar.appendChild(sel);
    document.body.appendChild(bar);
    apply(current());
  }

  // apply early to avoid a flash of the desktop layout
  if (current() === 'phone') root.classList.add('phone');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
