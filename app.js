// STUDIO SOLA 플러그인 사이트 동작 — 디자인(Main.dc.html)의 Component 동작을 일반 스크립트로 옮김.
// 화면(index.html)은 from-design.ps1이 디자인에서 만들고, 이 파일은 그대로 복사됩니다(고칠 때는 site\tools\app.js를 고칠 것).
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = $('.pgroot');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- 상태 ----------
  var S = { act: 0, logOpen: false, logTab: 'all', detail: null, os: /Mac/i.test(navigator.platform || navigator.userAgent || '') ? 'mac' : 'win', pf: false, cameBack: false };

  function setIf(name, on) { $$('[data-if="' + name + '"]').forEach(function (e) { e.classList.toggle('off', !on); }); }
  function setCls(name, cls) {
    $$('[data-cls="' + name + '"]').forEach(function (e) {
      var prev = e.getAttribute('data-cur') || '';
      if (prev) e.classList.remove(prev);
      if (cls) e.classList.add(cls);
      e.setAttribute('data-cur', cls || '');
    });
  }
  function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  // ---------- 첫 화면: 메뉴에 마우스를 올리면 카드가 바뀜 ----------
  function renderHero() {
    for (var k = 0; k < 5; k++) {
      var was = !$$('[data-if="s' + k + '"]')[0].classList.contains('off');
      setIf('s' + k, S.act === k);
      setCls('c' + k, S.act === k ? 'on' : '');
      if (S.act === k && !was) $$('[data-if="s' + k + '"] > div').forEach(function (d) {
        if (d.classList.contains('pin')) replay(d, 'pin');
        if (d.classList.contains('bgin')) replay(d, 'bgin');
        $$('.nb3-pop,.nb3-sh,.nb3-float', d).forEach(function (a) { a.style.animation = 'none'; void a.offsetWidth; a.style.animation = ''; });
      });
    }
    // 영상: 보이는 것만 재생, 로고 영상은 나타날 때 처음부터 함께
    $$('video[data-vid]').forEach(function (v) {
      if (v.closest('[data-if].off')) { if (!v.paused) v.pause(); return; }
      if (v.paused) { if (v.getAttribute('data-vid') === 'lv') { try { v.currentTime = 0; } catch (e) {} v.classList.remove('fo'); } play(v); }
    });
  }
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  $$('[data-h]').forEach(function (a) {
    var k = +a.getAttribute('data-h');
    var go = function () { if (S.act !== k) { S.act = k; renderHero(); } };
    a.addEventListener('mouseenter', go); a.addEventListener('focus', go);
  });

  // 로고 영상: 끝나기 직전 흐려졌다가 잠깐 쉬고 처음부터 다시(두 영상이 함께)
  $$('video[data-vid="lv"]').forEach(function (el) {
    el.muted = true; el.loop = false;
    el.addEventListener('timeupdate', function () { if (el.duration && el.currentTime >= el.duration - 0.45) el.classList.add('fo'); });
    el.addEventListener('ended', function () {
      el.classList.add('fo');
      setTimeout(function () {
        if (el.closest('[data-if].off')) return;
        try { el.currentTime = 0; } catch (e) {}
        play(el); el.classList.remove('fo');
      }, 800);
    });
  });
  $$('video[data-vid="loop"]').forEach(function (el) { el.muted = true; el.loop = true; });

  // ---------- ABOUT 소개 장면(스크롤하면 고정되어 차례로 나타남) + 카드 올라오기 ----------
  var raf = 0;
  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var vh = window.innerHeight || 800, dark = false;
      $$('.shw').forEach(function (el) {
        el.style.setProperty('--shvh', Math.round(Math.min(Math.max(vh, 560), 1100)) + 'px');
        el.classList.add('is-live');
        var r = el.getBoundingClientRect(), st;
        if (r.top > vh * (parseFloat(el.dataset.in) || 0.12)) st = 'pre';
        else if (r.bottom < vh * (parseFloat(el.dataset.out) || 1.15)) st = 'out';
        else st = 'in';
        el.classList.toggle('is-in', st === 'in');
        el.classList.toggle('is-out', st === 'out');
        r = el.getBoundingClientRect();
        if (r.top < vh * 0.85 && r.bottom > vh * 0.75) dark = true;
      });
      $$('.rv').forEach(function (el) {
        el.classList.add('rv-armed');
        // data-rv-ref: 앞 요소를 따라 같이 올라옴. 같은 이름이 여럿이면(Windows/macOS 탭) 보이는 것 기준
        var ref = el;
        if (el.dataset.rvRef) {
          var cands = $$(el.dataset.rvRef).filter(function (c) { return c.getClientRects().length > 0; });
          if (cands.length) ref = cands[0];
        }
        var r = ref.getBoundingClientRect();
        var at = parseFloat(el.dataset.rvAt || ref.dataset.rvAt) || 0.82;
        if (r.top < vh * at) el.classList.add('rv-in'); else if (r.top > vh * 1.05) el.classList.remove('rv-in');
      });
      var tail = $('.shw-tail');
      if (tail) { var tr = tail.getBoundingClientRect(); if (tr.height > 0 && tr.top < vh && tr.bottom > vh * 0.55) dark = true; }
      root.style.backgroundColor = dark ? '#000000' : '#0A0A0A';
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true, capture: true });
  window.addEventListener('resize', onScroll);
  setInterval(onScroll, 400);

  // ---------- 메뉴 링크: 부드럽게 해당 칸으로(휠·터치하면 바로 멈춤) ----------
  var anim = 0, pendingAnchor = null;
  function stopAnim() { if (anim) { cancelAnimationFrame(anim); anim = 0; } }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    if (S.logOpen) { e.preventDefault(); pendingAnchor = a; closeNotice(); return; }
    var id = a.getAttribute('href').slice(1), t = id ? document.getElementById(id) : null;
    if (!t) { if (a.getAttribute('href') === '#') e.preventDefault(); return; }
    e.preventDefault();
    var start = root.scrollTop, bar = $('.topbar');
    var offset = id === 'top' ? 0 : (bar ? bar.offsetHeight : 0) + 16;
    var end = Math.max(0, Math.min(root.scrollHeight - root.clientHeight, start + t.getBoundingClientRect().top - root.getBoundingClientRect().top - offset));
    stopAnim();
    var dist = end - start;
    if (reduce || Math.abs(dist) < 2) { root.scrollTop = end; return; }
    var dur = Math.min(650, Math.max(380, 260 + Math.sqrt(Math.abs(dist)) * 6)), t0 = 0; // 먼 거리는 더 빨리(최대 0.65초)
    var ease = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var tick = function (now) { if (!t0) t0 = now; var k = Math.min(1, (now - t0) / dur); root.scrollTop = k < 1 ? start + dist * ease(k) : end; anim = k < 1 ? requestAnimationFrame(tick) : 0; };
    anim = requestAnimationFrame(tick);
  });
  window.addEventListener('wheel', stopAnim, { passive: true, capture: true });
  window.addEventListener('touchstart', stopAnim, { passive: true, capture: true });

  // ---------- 서버(공지·문의·후기) ----------
  // 서버 주소: Cloudflare에 올린 뒤 정해짐. 시험할 때는 주소 끝에 ?api=http://127.0.0.1:8787
  var API = 'https://sola-site.yenony360.workers.dev';
  try { var qa = new URLSearchParams(location.search).get('api'); if (qa && /^http:\/\/127\.0\.0\.1:\d+$/.test(qa)) API = qa; } catch (e) {}
  var NOTICES_LOADED = false;
  var TABLABEL = { gen: 'STUDIO SOLA', hub: 'SO Hub', fit: 'SOfit', key: 'SOkey' };
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  var MORE_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>';
  // 공지 카드(12-19 사용자: 관리자 화면처럼): 윗줄 [고정 압정][보이는 곳][공지/업데이트][Beta v…] ……… 날짜(오른쪽) / 제목 / 내용
  // 고정 압정은 허브와 같은 동그라미 아이콘. 캡슐 색은 사이트 것 그대로.
  var PIN_SVG = '<svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><g transform="rotate(40 8 8)"><rect x="5" y="1.2" width="6" height="2.2" rx="1.1"/><path d="M6.1 3.2h3.8l.7 4.9H5.4z"/><rect x="3.4" y="7.7" width="9.2" height="1.9" rx=".95"/><rect x="7.35" y="9.2" width="1.3" height="5.6" rx=".65"/></g></svg>';
  var TABCAP = { hub: 'SO Hub', fit: 'SOfit', key: 'SOkey' };
  function ntabs(n) { return n.tabs && n.tabs.length ? n.tabs : [n.tab || 'gen']; }   // 12-20: 보이는 곳 여러 개(서버 tabs)
  (function () {
    var st = document.createElement('style');
    st.textContent =
      '.nent.adm{display:flex;flex-direction:column;gap:12px;padding:24px 28px;margin-bottom:14px;border:1px solid rgba(255,255,255,0.08);border-radius:18px;background:rgba(255,255,255,0.025)}' +
      '.nent.adm .nmeta{flex-direction:row;flex-wrap:wrap;align-items:center;gap:8px}' +
      '.nent.adm .ndate{margin-left:auto;font-size:13px;color:#808080}' +
      '.nent.adm .ncap{padding:3px 9px;border-radius:999px;font-size:12px;font-weight:700;background:rgba(255,255,255,0.08);color:#D0D0D0}' +
      '.nent.adm .nver{padding:3px 9px;border-radius:999px;font-size:12px;font-weight:700;background:rgba(62,130,255,0.14);color:#8FB6FF}' +
      '.nent.adm .npin{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#2e2a24;border:1px solid #4a4130;color:#e6b468}' +
      '.nlist.solo .nent.adm{border:0;background:none;padding:8px 0 0;margin:0}' +
      '.nent.adm li.nq{position:relative;padding-left:14px;color:#BDBDBD}' +
      '.nent.adm li.nq::before{content:"";position:absolute;left:0;top:-1px;bottom:-1px;width:3px;border-radius:2px;background:rgba(255,255,255,0.22)}' +
      '.nent.adm li.nh{font-weight:700;color:#E8E8E8}' +
      '.nent.adm a.nlk{color:#6FA0FF;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}.nent.adm a.nlk:hover{color:#A9C4FF}' +
      '.nent.adm .nbtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}' +
      '.nent.adm .nbt{display:inline-flex;align-items:center;min-height:38px;box-sizing:border-box;padding:8px 16px;border-radius:999px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.05);color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;transition:background .2s,border-color .2s}' +
      '.nent.adm .nbt:hover{background:rgba(255,255,255,0.12);border-color:rgba(255,255,255,0.45)}.nent.adm a.nlk:focus-visible,.nent.adm .nbt:focus-visible{outline:2px solid #6FA0FF;outline-offset:3px}';
    document.head.appendChild(st);
  })();
  // 줄 앞 표시 읽기: \ (뒤 띄어쓰기 상관없음) · "> " · "# " (뒤에 띄어쓰기가 있어야 함 — "#1" 같은 글은 그대로)
  function lineMarks(s) {
    var f = { dot: false, q: false, b: false, text: s }, m;
    while ((m = /^\s*(\\\s?|>\s|#\s)/.exec(f.text))) {
      var c = m[1].charAt(0);
      if (c === '\\') f.dot = true; else if (c === '>') f.q = true; else f.b = true;
      f.text = f.text.slice(m[0].length);
    }
    return f;
  }
  // 12-21 글 속 [글자](주소) → 파란 링크(새 창). https만. 규칙은 site-server/src/links.js와 같음
  function outLink(text, url, cls) { return h('a', { class: cls, href: url, target: '_blank', rel: 'noopener noreferrer', text: text }); }
  function linkInto(e, t) {
    var rx = /\[([^\[\]\n]+)\]\((https:\/\/(?:[^\s()<>\"]|\([^\s()<>\"]*\))+)\)/g, m, at = 0;
    while ((m = rx.exec(t))) { e.appendChild(document.createTextNode(t.slice(at, m.index))); e.appendChild(outLink(m[1], m[2], 'nlk')); at = m.index + m[0].length; }
    e.appendChild(document.createTextNode(t.slice(at)));
    return e;
  }
  function noticeEl(n) {
    var pin = null;
    if (n.pinned) { pin = h('span', { class: 'npin', title: '고정' }); pin.innerHTML = PIN_SVG; }
    var meta = h('div', { class: 'nmeta' }, [
      pin,
    ].concat(ntabs(n).filter(function (t) { return TABCAP[t]; }).map(function (t) { return h('span', { class: 'ncap', text: TABCAP[t] }); }), [   // 전체(gen)는 캡슐 없음, 12-20 여러 개
      h('span', { class: 'ltag ' + (n.kind === 'upd' ? 'upd' : 'ntc'), text: n.kind === 'upd' ? '업데이트' : '공지' }),
      n.ver ? h('span', { class: 'nver', text: 'v' + n.ver }) : null,
      h('span', { class: 'ndate', text: (n.date || '').replace(/-/g, '.') })
    ]));
    // 한 줄 = 한 줄(점 없음). 줄 앞 표시(섞어 써도 됨): \ = 점(•) · "> " = 왼쪽 세로줄(인용) · "# " = 굵게
    var ul = h('ul', { style: 'margin: 0; padding-left: 0; list-style: none; display: flex; flex-direction: column; gap: 2px !important; font-size: 16px; line-height: 1.5; color: #A0A0A0' },
      (n.rows || n.lines || []).map(function (s) {
        var f = lineMarks(s), a = {}, cls = ((f.q ? 'nq ' : '') + (f.b ? 'nh' : '')).trim();
        if (cls) a['class'] = cls;
        if (f.dot) a.style = 'list-style: disc; margin-left: 20px';
        return linkInto(h('li', a), f.text);
      }));
    var btns = (n.btns || []).filter(function (b) { return /^https:\/\//.test(b.url); });   // 한 줄 \ (주소) → 글 아래 바로가기 버튼
    var more = h('button', { type: 'button', class: 'nmore', 'data-act': 'openDetail' }); more.innerHTML = '<span>자세히 보기</span>' + MORE_SVG;
    var main = h('div', { style: 'display: flex; flex-direction: column; gap: 10px; min-width: 0' }, [
      h('h3', { style: 'margin: 0; font-size: 22px; font-weight: 900; color: #FFFFFF', text: n.title }),
      h('div', { class: 'nclip' }, [ul]), more,
      btns.length ? h('div', { class: 'nbtns' }, btns.map(function (b) { return outLink(b.label + ' ↗', b.url, 'nbt'); })) : null
    ]);
    return h('div', { class: 'pin', 'data-ntab': ntabs(n).join(','), style: 'height: auto; display: flex; flex-direction: column' }, [h('article', { class: 'nent adm' }, [meta, main])]);
  }  // 공지 불러오기: 페이지를 열 때 + 열어 둔 동안 2분마다(창이 보일 때만) + 공지 페이지를 열 때 + 다른 창에 갔다 돌아올 때.
  // 바뀐 게 있을 때만 다시 그림. 공지 글을 자세히 보는 중이면 그 글이 사라지지 않게 목록으로 돌아올 때 반영.
  var noticeJson = '', noticePending = null, noticeAt = 0;
  function drawNotices(list) {
    var box = $('.nlist'); box.textContent = '';
    list.forEach(function (n) { box.appendChild(noticeEl(n)); });
    box.appendChild(h('p', { class: 'nempty', style: 'margin: 0; padding: 48px 0; color: #808080; font-size: 16px', text: '아직 공지가 없습니다.' }));
    NOTICES_LOADED = true; renderNotice();
    if (S.logOpen) setTimeout(applyNotice, 50); // 긴 글 접기 다시 잼
  }
  function loadNotices() {
    if (!API) return; // 서버 주소가 없으면 디자인의 예시 공지를 그대로 보여 줌
    noticeAt = Date.now();
    fetch(API + '/api/notices', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (list) {
      if (!Array.isArray(list)) return;
      var j = JSON.stringify(list);
      if (j === noticeJson) return;
      noticeJson = j;
      if (S.detail) { noticePending = list; return; }
      drawNotices(list);
    }).catch(function () {});
  }
  function flushNotices() { if (noticePending && !S.detail) { var l = noticePending; noticePending = null; drawNotices(l); } }
  setInterval(function () { if (document.visibilityState === 'visible') loadNotices(); }, 2 * 60 * 1000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && Date.now() - noticeAt > 30000) loadNotices(); });

  // ---------- 후기 칸 (게시한 후기만, 서버에서) ----------
  // 0개 = 첫 후기 안내, 1~3개 = 카드 3칸, 4개 이상 = 흐르는 두 줄 + 플러그인 탭. 디자인의 예시 후기는 지우고 진짜 후기로만 채움.
  var REVIEWS = [], rvF = 'all';
  var Q_SVG = '<svg class="rc-q" width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.6 6C6.4 7.3 4.5 9.9 4.5 13.4V18h5.6v-5.4H7.4c.1-1.9 1.1-3.3 3-4.2L9.6 6zm9 0c-3.2 1.3-5.1 3.9-5.1 7.4V18h5.6v-5.4h-2.7c.1-1.9 1.1-3.3 3-4.2L18.6 6z"></path></svg>';
  function reviewCard(rv, extra) {
    var k = rv.plugin === 'SOkey' ? 'key' : 'fit';
    var chip = h('span', { class: 'rc-chip ' + k, text: rv.plugin === 'SOkey' ? 'SOkey' : 'SOfit' });
    var top = h('div', { class: 'rc-top' }, [rv.rating ? h('span', { class: 'rc-l' }, [chip, starLine(rv.rating, 'rc-stars')]) : chip]);
    top.insertAdjacentHTML('beforeend', Q_SVG);
    var a = h('article', Object.assign({ class: 'rc ' + k }, extra || {}), [
      top,
      h('p', { class: 'rc-txt', text: rv.body }),
      h('div', { class: 'rc-by' }, [h('span', { class: 'rc-nick', text: rv.nickname }, rv.job ? [h('span', { style: 'margin-left: 6px; font-weight: 500; color: #808080', text: '· ' + rv.job })] : null), h('span', { class: 'rc-date', text: (rv.date || '').replace(/-/g, '.') })])
    ]);
    return a;
  }
  function fillMarquee() {
    var list = REVIEWS.filter(function (r) { return rvF === 'all' || (rvF === 'key') === (r.plugin === 'SOkey'); });
    if (!list.length) list = REVIEWS;
    // 한 바퀴(절반)가 화면보다 넓어야 끊김 없이 흐름: 8장 이상이 되게 되풀이
    var half = []; while (half.length < 8) half = half.concat(list);
    $$('.rvw-row').forEach(function (row, ri) {
      var track = $('.rvw-track', row); if (!track) return;
      var items = ri === 0 ? half : half.slice().reverse();
      track.textContent = '';
      items.forEach(function (rv) { track.appendChild(reviewCard(rv)); });
      var dup = h('div', { class: 'rvw-dup', 'aria-hidden': 'true' });
      items.forEach(function (rv) { dup.appendChild(reviewCard(rv)); });
      track.appendChild(dup);
    });
    [['All', 'all'], ['Fit', 'fit'], ['Key', 'key']].forEach(function (x) {
      setCls('rv' + x[0] + 'On', rvF === x[1] ? 'on' : '');
      $$('[data-chk="rv' + x[0] + 'Sel"]').forEach(function (b) { b.setAttribute('aria-selected', rvF === x[1] ? 'true' : 'false'); });
    });
    setCls('rvFiltCls', ''); // 거르기는 카드를 다시 만들어서 함(CSS로 숨기면 줄에 빈틈이 생김)
  }
  // ---------- 별점 (12-21 사용자: 꼭 고르게 + 평균 표시) — 디자인에 없어 여기서 만들어 넣음 ----------
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.75 5.95 6.5.72-4.85 4.4 1.35 6.4L12 17.02 6.25 20.27l1.35-6.4-4.85-4.4 6.5-.72z"/></svg>';
  (function () {
    var st = document.createElement('style');
    st.textContent = '.fbstars{display:inline-flex;align-self:flex-start;gap:2px;padding:4px 6px;border-radius:14px;background:#0A0A0A;border:1px solid rgba(255,255,255,0.1);transition:border-color .2s}' +
      '.fbstars.err{border-color:rgba(255,107,107,.7)}' +
      '.fbstars button{appearance:none;border:0;background:none;cursor:pointer;padding:6px 4px;line-height:0;color:#3A3A3A;transition:color .15s,transform .15s}' +
      '.fbstars button svg{width:28px;height:28px;fill:currentColor}' +
      '.fbstars button.on,.fbstars.hv button.hv{color:#FFC24B}.fbstars.hv button:not(.hv){color:#3A3A3A}' +
      '.fbstars button:hover{transform:scale(1.08)}.fbstars button:focus-visible{outline:2px solid #8FB6FF;outline-offset:1px;border-radius:6px}' +
      '.fbstar-t{align-self:center;margin-left:10px;font-size:14px;font-weight:700;color:#A0A0A0}' +
      '.rc-l{display:inline-flex;align-items:center;gap:10px}' +
      '.stars{display:inline-flex;gap:1px;line-height:0}.stars svg{width:15px;height:15px;fill:#3A3A3A}.stars svg.f{fill:#FFC24B}' +
      '.rvavg{display:inline-flex;align-items:center;gap:10px;margin:2px 0 0;font-size:15px;color:#A0A0A0}' +
      '.rvavg b{font-size:22px;font-weight:900;color:#FFFFFF}.rvavg .stars svg{width:18px;height:18px}' +
      '.dltotal{display:inline-flex;align-items:center;gap:8px;margin:2px 0 0;font-size:15px;color:#A0A0A0}.dltotal b{color:#FFFFFF;font-weight:800}.dltotal svg{color:#6FA0FF}';
    document.head.appendChild(st);
    var plug = document.getElementById('fb-plug-l'), f = plug && plug.closest('.fbf');
    if (!f) return;
    var NAMES = ['', '별로예요', '아쉬워요', '보통이에요', '좋아요', '최고예요'];
    var row = h('div', { class: 'fbstars', 'data-cls': 'eStarCls', role: 'radiogroup', 'aria-labelledby': 'fb-star-l' });
    for (var i = 1; i <= 5; i++) {
      var b = h('button', { type: 'button', role: 'radio', 'data-act': 'pickStar', 'data-v': String(i), 'aria-checked': 'false', 'aria-label': i + '점 · ' + NAMES[i] });
      b.innerHTML = STAR; row.appendChild(b);
    }
    // 마우스를 올린 별까지 미리 밝게
    row.addEventListener('mouseover', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var v = +b.getAttribute('data-v'); row.classList.add('hv');
      $$('button', row).forEach(function (x) { x.classList.toggle('hv', +x.getAttribute('data-v') <= v); });
      tx.textContent = NAMES[v];
    });
    row.addEventListener('mouseleave', function () { row.classList.remove('hv'); renderStars(); });
    var tx = h('span', { class: 'fbstar-t', 'aria-hidden': 'true' });
    var err = h('div', { 'data-if': 'eStar', class: 'off' });
    err.innerHTML = '<p class="fberr" role="alert"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7.5v5.5M12 16.5v.01"></path></svg><span>별점을 골라 주세요.</span></p>';
    var box = h('div', { class: 'fbf' }, [h('span', { class: 'fbl', id: 'fb-star-l', text: '별점' }), h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center' }, [row, tx]), err]);
    f.parentNode.insertBefore(box, f.nextSibling);
    renderStars = function () {
      var v = (FB && FB.star) || 0;
      $$('button', row).forEach(function (x) { var n = +x.getAttribute('data-v'); x.classList.toggle('on', n <= v); x.setAttribute('aria-checked', n === v ? 'true' : 'false'); });
      tx.textContent = v ? NAMES[v] : '';
    };
  })();
  function renderStars() {}
  function starLine(r, cls) {
    var w = h('span', { class: 'stars ' + (cls || ''), role: 'img', 'aria-label': '별점 ' + r + '점' });
    var o = ''; for (var i = 1; i <= 5; i++) o += STAR.replace('<svg ', '<svg class="' + (i <= Math.round(r) ? 'f' : '') + '" ');
    w.innerHTML = o; return w;
  }
  // 사용 후기 제목 아래: 평균 ★ 4.8 · 별점 N개 (별점 있는 게시 후기만)
  function renderAvg() {
    var head = $('.rv-rvw > div'); if (!head) return;
    var p = $('.rvavg', head), rated = REVIEWS.filter(function (r) { return r.rating >= 1 && r.rating <= 5; });
    if (!rated.length) { if (p) p.parentNode.removeChild(p); return; }
    var avg = rated.reduce(function (a, r) { return a + r.rating; }, 0) / rated.length;
    if (!p) { p = h('p', { class: 'rvavg' }); head.appendChild(p); }
    p.textContent = '';
    p.appendChild(h('b', { text: avg.toFixed(1) })); p.appendChild(starLine(avg)); p.appendChild(h('span', { text: '별점 ' + rated.length + '개 평균' }));
  }
  // 다운로드 제목 아래: 누적 다운로드 N회 (12-22 사용자: 업데이트·우리 시험은 빼고 사이트 버튼으로 받은 것만, 서버가 셈. 100회 전에는 서버가 null → 안 보임)
  function dlTotal(n) {
    var head = $('.rv-dl'); if (!head) return;
    var p = $('.dltotal', head);
    if (!n) { if (p) p.parentNode.removeChild(p); return; }
    if (!p) { p = h('p', { class: 'dltotal' }); head.appendChild(p); }
    p.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
    p.appendChild(document.createTextNode('누적 다운로드 ')); p.appendChild(h('b', { text: n.toLocaleString('ko-KR') + '회' }));
  }
  function renderReviews(loaded) {
    var n = REVIEWS.length;
    renderAvg();
    setIf('rvEmpty', loaded && n === 0); setIf('rvHasAny', n > 0);
    setIf('rvFew', n > 0 && n <= 3); setIf('rvMany', n > 3);
    if (n > 0 && n <= 3) {
      var grid = $('.rvw-grid');
      if (grid) { grid.textContent = ''; REVIEWS.forEach(function (rv, i) { grid.appendChild(reviewCard(rv, { 'data-rv-ref': '.rv-rvw', style: '--i: ' + i })); grid.lastChild.classList.add('rv'); }); }
    }
    if (n > 3) fillMarquee();
    onScroll();
  }
  function loadReviews() {
    // 불러오기 전에는 예시 후기를 보이지 않음
    REVIEWS = []; renderReviews(false);
    if (!API) { renderReviews(true); return; }
    fetch(API + '/api/reviews').then(function (r) { return r.ok ? r.json() : []; })
      .then(function (list) { REVIEWS = Array.isArray(list) ? list.filter(function (x) { return x && x.body; }) : []; renderReviews(true); })
      .catch(function () { REVIEWS = []; renderReviews(true); });
  }
  window.SOLA_TEST_REVIEWS = function (list) { REVIEWS = list; renderReviews(true); }; // 시험용
  var rvActs = {
    rvAll: function () { rvF = 'all'; fillMarquee(); }, rvFit: function () { rvF = 'fit'; fillMarquee(); }, rvKey: function () { rvF = 'key'; fillMarquee(); }
  };

  // ---------- 문의·후기 팝업 (디자인 .fbm 그대로, 상태만 바꿈) ----------
  // FB = { t: 'inq'|'rev', st: 'idle'|'empty'|'sending'|'done'|'fail', kind, plug, errs }
  var FB = null, fbToken = 0, fbLastFocus = null;
  function fbVal(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  function fbMissing() {
    var e = {};
    if (FB.t === 'inq') { if (!FB.kind) e.kind = 1; if (!fbVal('fb-msg')) e.msg = 1; }
    else { if (!fbVal('fb-nick')) e.nick = 1; if (!FB.plug) e.plug = 1; if (!FB.star) e.star = 1; if (!fbVal('fb-rev')) e.rev = 1; }
    return e;
  }
  function renderFb() {
    var on = !!FB, done = on && FB.st === 'done', busy = on && FB.st === 'sending', E = (on && FB.errs) || {};
    setIf('fbOpen', on);
    setCls('pgLock', on ? 'lock' : '');
    setIf('fbInq', on && FB.t === 'inq'); setIf('fbRev', on && FB.t === 'rev');
    setIf('fbInqForm', on && FB.t === 'inq' && !done); setIf('fbInqDone', on && FB.t === 'inq' && done);
    setIf('fbRevForm', on && FB.t === 'rev' && !done); setIf('fbRevDone', on && FB.t === 'rev' && done);
    setIf('fbBusy', busy); setIf('fbIdle', !busy); setCls('fbBusyCls', busy ? 'busy' : '');
    $$('.fbsend').forEach(function (b) { b.setAttribute('aria-busy', busy ? 'true' : 'false'); });
    setIf('fbEmpty', on && FB.st === 'empty'); setIf('fbFail', on && FB.st === 'fail');
    $$('.fbsl').forEach(function (s) { s.textContent = on && FB.st === 'fail' ? '다시 보내기' : '보내기'; });
    renderStars();
    ['kind', 'msg', 'nick', 'plug', 'star', 'rev'].forEach(function (k) {
      var K = k.charAt(0).toUpperCase() + k.slice(1);
      setIf('e' + K, !!E[k]); setCls('e' + K + 'Cls', E[k] ? 'err' : '');
    });
    [['Bug', 'bug'], ['Idea', 'idea'], ['Etc', 'etc']].forEach(function (x) {
      var sel = on && FB.kind === x[1];
      setCls('k' + x[0] + 'On', sel ? 'on' : '');
      $$('[data-chk="k' + x[0] + 'Sel"]').forEach(function (b) { b.setAttribute('aria-checked', sel ? 'true' : 'false'); });
    });
    [['Fit', 'fit'], ['Key', 'key']].forEach(function (x) {
      var sel = on && FB.plug === x[1];
      setCls('p' + x[0] + 'On', sel ? 'on' : '');
      $$('[data-chk="p' + x[0] + 'Sel"]').forEach(function (b) { b.setAttribute('aria-checked', sel ? 'true' : 'false'); });
    });
  }
  function fbSetDone() { myqDone(); }
  function fbSet(patch) {
    Object.keys(patch).forEach(function (k) { FB[k] = patch[k]; });
    if (FB.st === 'empty' && !Object.keys(FB.errs || {}).length) FB.st = 'idle'; // 빨간 칸을 다 채우면 알림 막대도 사라짐
    renderFb(); fbSetDone();
  }
  function fbClearErr(k) { if (FB && FB.errs && FB.errs[k]) { var e = Object.assign({}, FB.errs); delete e[k]; fbSet({ errs: e }); } }
  function openFb(t) {
    fbLastFocus = document.activeElement;
    ['fb-name', 'fb-msg', 'fb-nick', 'fb-job', 'fb-rev'].forEach(function (id) { var e = document.getElementById(id); if (e) e.value = ''; });
    FB = { t: t, st: 'idle', kind: null, plug: null, errs: {} };
    dropImgs(); renderFb();
    var card = $('.fbm-card');
    if (card) { card.scrollTop = 0; setTimeout(function () { card.focus(); }, 30); }
  }
  function closeFb() {
    if (!FB || FB.st === 'sending') return;
    FB = null; fbToken++; dropImgs(); renderFb();
    if (fbLastFocus && fbLastFocus.focus) fbLastFocus.focus();
  }
  function sendFeedback(path, body) {
    if (!API) return Promise.reject(new Error('no server'));
    return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json().catch(function () { return {}; }); });
  }
  function fbSend() {
    if (!FB || FB.st === 'sending') return;
    var errs = fbMissing();
    if (Object.keys(errs).length) { fbSet({ st: 'empty', errs: errs }); return; }
    var req = FB.t === 'inq'
      ? ['/api/contact', { topic: { bug: '버그 제보', idea: '기능 제안', etc: '기타' }[FB.kind], name: fbVal('fb-name') || '익명', message: fbVal('fb-msg') }]
      : ['/api/review', { nickname: fbVal('fb-nick'), job: fbVal('fb-job'), plugin: FB.plug === 'fit' ? 'SOfit' : 'SOkey', rating: FB.star, message: fbVal('fb-rev') }];
    var token = ++fbToken;
    fbSet({ st: 'sending', errs: {} });
    var files = FB.t === 'inq' ? IMGS.map(function (x) { return x.f; }) : [];
    Promise.all(files.map(shrinkImg)).then(function (images) { if (images.length) req[1].images = images; return sendFeedback(req[0], req[1]); }).then(function (j) {
      if (req[0] === '/api/contact' && j && j.code) { tkAdd(j.code, j.no); grpSync().catch(function () {}); } // 12-20 내 문의: 이 브라우저에 확인 코드 저장 + 연결된 허브에도 바로 보이게 묶음에 넣음
      if (token === fbToken && FB) fbSet({ st: 'done', no: j && j.no, code: j && j.code }); },
      function () { if (token === fbToken && FB) fbSet({ st: 'fail' }); });
  }
  [['fb-msg', 'msg'], ['fb-nick', 'nick'], ['fb-rev', 'rev']].forEach(function (x) {
    var e = document.getElementById(x[0]);
    if (e) e.addEventListener('input', function () { if (e.value.trim()) fbClearErr(x[1]); });
  });
  // ---------- 문의 이미지 첨부 (12-19, 디자인의 .fbth/.fbadd 모양) ----------
  // 최대 3개, 원본 10MB까지. 보낼 때 브라우저에서 줄여 보냄(긴 쪽 1600px JPG, 1MB 이하 원본은 그대로) → 관리자 화면에서만 보임
  var IMGS = [], imgErr = '', IMG_ADD_SVG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"></rect><circle cx="9" cy="10" r="1.6"></circle><path d="M20.5 15.5l-4.5-4.5-8 8"></path></svg>',
    IMG_RM_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>';
  function dropImgs() { IMGS.forEach(function (x) { try { URL.revokeObjectURL(x.url); } catch (e) {} }); IMGS = []; imgErr = ''; renderImgs(); }
  function addImgs(list) {
    var err = '';
    Array.prototype.forEach.call(list || [], function (f) {
      if (!/^image\/(png|jpe?g|gif|webp)$/.test(f.type)) { err = 'PNG, JPG, GIF, WEBP 이미지만 첨부할 수 있습니다.'; return; }
      if (f.size > 10 * 1024 * 1024) { err = '10MB 이하 이미지만 첨부할 수 있습니다.'; return; }
      if (IMGS.length >= 3) { err = '이미지는 최대 3개까지 첨부할 수 있습니다.'; return; }
      IMGS.push({ f: f, url: URL.createObjectURL(f) });
    });
    imgErr = err; renderImgs();
  }
  function renderImgs() {
    var box = $('.fbimgs'); if (!box) return;
    box.textContent = '';
    IMGS.forEach(function (x, i) {
      var rm = h('button', { type: 'button', class: 'fbrm', 'aria-label': '첨부 이미지 ' + (i + 1) + ' 삭제' }); rm.innerHTML = IMG_RM_SVG;
      rm.addEventListener('click', function (e) { e.preventDefault(); try { URL.revokeObjectURL(x.url); } catch (er) {} IMGS.splice(i, 1); imgErr = ''; renderImgs(); });
      box.appendChild(h('div', { class: 'fbth' }, [h('img', { src: x.url, alt: '첨부 이미지 ' + (i + 1) }), rm]));
    });
    if (IMGS.length < 3) {
      var inp = h('input', { class: 'fbfile', type: 'file', accept: 'image/png,image/jpeg,image/gif,image/webp', multiple: 'multiple', 'aria-label': '이미지 추가' });
      inp.addEventListener('change', function () { addImgs(inp.files); inp.value = ''; });
      var lab = h('label', { class: 'fbadd' }, [inp]);
      lab.insertAdjacentHTML('beforeend', IMG_ADD_SVG);
      lab.appendChild(h('span', { class: 'fbadd-t', text: '이미지 추가' }));
      lab.appendChild(h('span', { class: 'fbadd-n', text: IMGS.length + ' / 3' }));
      lab.addEventListener('dragover', function (e) { e.preventDefault(); lab.classList.add('drag'); });
      lab.addEventListener('dragleave', function () { lab.classList.remove('drag'); });
      lab.addEventListener('drop', function (e) { e.preventDefault(); lab.classList.remove('drag'); addImgs(e.dataTransfer && e.dataTransfer.files); });
      box.appendChild(lab);
    }
    setIf('fbImgErr', !!imgErr);
    $$('.fbimgmsg').forEach(function (s) { s.textContent = imgErr; });
  }
  // 붙여넣기(Ctrl+V)로도 첨부: 문의 창이 열려 있을 때만
  document.addEventListener('paste', function (e) {
    if (!FB || FB.t !== 'inq' || FB.st === 'sending' || FB.st === 'done') return;
    var fs = Array.prototype.filter.call((e.clipboardData && e.clipboardData.files) || [], function (f) { return /^image\//.test(f.type); });
    if (fs.length) { e.preventDefault(); addImgs(fs); }
  });
  // 보낼 때 줄이기: 1MB 이하·긴 쪽 2400px 이하면 원본, 아니면 긴 쪽 1600px JPG(85%, 그래도 크면 1280px 70%)
  function b64(blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = no; r.readAsDataURL(blob); }); }
  function shrinkImg(f) {
    return new Promise(function (ok, no) {
      var im = new Image(), url = URL.createObjectURL(f);
      im.onload = function () {
        var w = im.naturalWidth, hh = im.naturalHeight;
        if (f.size <= 1000000 && Math.max(w, hh) <= 2400) { URL.revokeObjectURL(url); return b64(f).then(function (d) { ok({ data: d }); }, no); }
        function enc(max, q) {
          var s = Math.min(1, max / Math.max(w, hh)), c = document.createElement('canvas');
          c.width = Math.round(w * s); c.height = Math.round(hh * s);
          var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
          return new Promise(function (r) { c.toBlob(r, 'image/jpeg', q); });
        }
        enc(1600, 0.85).then(function (bl) { return bl && bl.size > 1100000 ? enc(1280, 0.7) : bl; })
          .then(function (bl) { URL.revokeObjectURL(url); if (!bl) throw new Error('encode'); return b64(bl); })
          .then(function (d) { ok({ data: d }); }, no);
      };
      im.onerror = function () { URL.revokeObjectURL(url); no(new Error('image')); };
      im.src = url;
    });
  }

  // ---------- 내 문의 확인 (12-20, 사용자 "사이트에 창구"·"보이는 건 넘버링", 화면은 디자인의 .myq 창·오른쪽 아래 문의 카드) ----------
  // 문의를 보내면 서버가 no(보이는 번호 #)와 code(숨은 확인 코드 XXXX-XXXX)를 줌 → 이 브라우저 localStorage solaTickets에 저장 → 창을 열면 서버에서 답변을 읽음.
  // 다른 기기에서는 확인 코드를 넣어 봄. 계정·이메일 없음. 답변은 관리자 화면에서 씀.
  var TK_KEY = 'solaTickets', TK_SEEN = 'solaTicketsSeen';
  function tkList() { try { var a = JSON.parse(localStorage.getItem(TK_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function tkSave(a) { try { localStorage.setItem(TK_KEY, JSON.stringify(a.slice(-50))); } catch (e) {} }
  function tkAdd(code, no) { var a = tkList().filter(function (x) { return x.code !== code; }); a.push({ code: code, no: no || 0, at: new Date().toISOString() }); tkSave(a); }
  function tkSeen() { try { return JSON.parse(localStorage.getItem(TK_SEEN) || '{}') || {}; } catch (e) { return {}; } }
  function tkFetch(codes) {
    if (!API) return Promise.reject(new Error('no server'));
    return fetch(API + '/api/tickets?codes=' + encodeURIComponent(codes.join(',')), { cache: 'no-store' })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || ''); return j; }); });
  }
  // 받침에 맞는 조사: 숫자 끝이 3·6·0이면 "으로"(삼·육·영/십·백·천), 나머지는 "로"
  function roOf(n) { return /[360]$/.test(String(n)) ? '으로' : '로'; }
  var MQ = { open: false, st: 'idle', rows: null, look: false, lookBusy: false, lookErr: false, last: null };
  var mqTpl = (function () { var t = $('[data-tpl="myqCard"]'); if (t && t.parentNode) t.parentNode.removeChild(t); return t; })();
  function mqDate(s) { return (s || '').slice(0, 10).replace(/-/g, '.'); }
  function mqKind(t) { return /^버그 제보 · /.test(t || '') ? '패널 제보' : (t || '문의'); }
  function mqCard(r, isNew) {
    var c = mqTpl.cloneNode(true); c.removeAttribute('data-tpl'); c.removeAttribute('data-cls');
    c.className = 'mq ' + (r.answer ? (isNew ? 'new' : 'ok') : 'wait');
    $('.mq-st', c).textContent = r.answer ? (isNew ? '새 답변' : '답변 완료') : '확인 중';
    $('.mq-meta', c).textContent = mqKind(r.topic) + ' · #' + r.no + ' · ' + mqDate(r.date);
    $('.mq-qt', c).textContent = r.question || '';
    var q = $('.mq-q', c), more = $('.mq-more', c); q.removeAttribute('data-act');
    var long = (r.question || '').length > 90 || (r.question || '').split('\n').length > 2;
    if (long) c.classList.add('long'); else if (more) more.style.display = 'none';
    q.addEventListener('click', function () {
      if (!long || String(getSelection())) return;
      var on = c.classList.toggle('open'); q.setAttribute('aria-expanded', on ? 'true' : 'false'); if (more) more.textContent = on ? '접기' : '더 보기';
    });
    var a = $('.mq-a', c);
    if (r.answer) {
      var hs = a.querySelectorAll('.mq-ah span'); if (hs.length) hs[hs.length - 1].textContent = '· ' + mqDate(r.answered);
      $('.mq-at', a).textContent = r.answer;
    } else {
      var w = document.createElement('p'); w.className = 'mq-wait'; w.textContent = '답변을 준비하고 있습니다. 확인 후 이곳에 답변이 표시됩니다.';
      a.parentNode.replaceChild(w, a);
    }
    return c;
  }
  function renderMyq() {
    setIf('myqOpen', MQ.open);
    setIf('myqLoading', MQ.st === 'loading'); setIf('myqFail', MQ.st === 'fail');
    setIf('myqEmpty', MQ.st === 'ok' && !(MQ.rows && MQ.rows.length)); setIf('myqList', MQ.st === 'ok' && !!(MQ.rows && MQ.rows.length));
    setIf('myqLookOpen', MQ.look); setCls('myqLookOpenCls', MQ.look ? 'open' : '');
    var lt = $('.mq-lt'); if (lt) lt.setAttribute('aria-expanded', MQ.look ? 'true' : 'false');
    setIf('myqLookBusy', MQ.lookBusy); setCls('myqLookBusyCls', MQ.lookBusy ? 'busy' : '');
    setIf('myqLookErr', !!MQ.lookErr); setCls('myqLookErrCls', MQ.lookErr ? 'err' : '');
    var em = $('[data-if="myqLookErr"] span'); if (em && MQ.lookErr) em.textContent = MQ.lookErr;
    if (MQ.open || FB) setCls('pgLock', 'lock'); else setCls('pgLock', '');
  }
  function mqList(rows) {
    var L = $('[data-list="myq"]'); if (!L || !mqTpl) return;
    L.textContent = '';
    var by = {}; rows.forEach(function (r) { by[r.code] = r; });
    var seen = tkSeen();
    rows.slice().sort(function (a, b) { return b.no - a.no; }).forEach(function (r) { L.appendChild(mqCard(r, r.answer && seen[r.code] !== r.answered)); }); // 최근 문의 먼저
    rows.forEach(function (r) { if (r.answer) seen[r.code] = r.answered; }); // 창에서 본 답변은 읽음
    try { localStorage.setItem(TK_SEEN, JSON.stringify(seen)); } catch (e) {}
    mqBadge(0);
  }
  // ---- SO Hub와 연결(12-20, 사용자 "한 번만 연동하면 양쪽에 같이") ----
  // 서버 묶음 열쇠(gid)는 이 브라우저에만 숨겨 둠(localStorage solaGroup). 목록 = 묶음 전체(이 브라우저 + 연결된 허브에서 보낸 문의).
  // 연결: 허브 문의 탭 [사이트와 연결] → 6자리 번호(10분) → 여기 [SO Hub와 연결]에 입력.
  var GRP_KEY = 'solaGroup', LINKED = false;
  function grp(act, body) {
    if (!API) return Promise.reject(new Error(''));
    return fetch(API + '/api/group/' + act, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || ''); return j; }); });
  }
  function grpSync() {
    var refs = tkList().slice(-50), gid = localStorage.getItem(GRP_KEY) || '';
    if (!refs.length && !gid) return Promise.resolve([]);
    return grp('sync', { gid: gid, codes: refs.map(function (t) { return t.code; }) }).then(function (j) {
      try { localStorage.setItem(GRP_KEY, j.gid); } catch (e) {}
      LINKED = !!j.linked; linkRender(); return j.tickets || [];
    });
  }
  function myqLoad() {
    if (!tkList().length && !localStorage.getItem(GRP_KEY)) { MQ.st = 'ok'; MQ.rows = []; linkRender(); renderMyq(); return; }
    MQ.st = 'loading'; renderMyq();
    grpSync().then(function (rows) { MQ.rows = rows; MQ.st = 'ok'; mqList(rows); renderMyq(); },
      function () { MQ.st = 'fail'; renderMyq(); });
  }
  var LK = { open: false, busy: false, err: '', pin: '' }, lkEl = null;
  var LK_CSS = '.mq-hub [hidden]{display:none!important}.mq-hub{border-top:1px solid rgba(255,255,255,0.08);border-bottom:1px solid rgba(255,255,255,0.08)}.mq-hub .mq-look{border-top:0;padding-top:0}.mq-hub .mq-lp{padding-bottom:8px}' +
    '.mq-hub-on{display:flex;align-items:center;gap:8px;min-height:44px;font:500 14px Pretendard,system-ui,sans-serif;color:#7FE0B4}' +
    '.mq-hub-on i{width:7px;height:7px;border-radius:50%;background:#34C78C;box-shadow:0 0 8px rgba(52,199,140,.6)}' +
    '.mq-hub-on button{margin-left:auto;appearance:none;border:0;background:transparent;color:#808080;font:500 13px Pretendard,system-ui,sans-serif;cursor:pointer;padding:6px 0}' +
    '.mq-hub-on button:hover{color:#EEEEEE}.mq-hub-on button.sure{color:#FF8A8A}.mq-pin{letter-spacing:.3em;font-variant-numeric:tabular-nums}' +
    '.mq-in{display:flex;flex-direction:column;gap:10px}.mq-mk,.mq-made-f button{appearance:none;border:0;background:transparent;padding:4px 0;color:#8FB6FF;font:500 13px Pretendard,system-ui,sans-serif;cursor:pointer;align-self:flex-start}.mq-mk:hover,.mq-made-f button:hover{color:#FFFFFF}' +
    '.mq-made{display:flex;flex-direction:column;align-items:center;gap:10px;padding:8px 0 4px;text-align:center}.mq-made-t{margin:0;font-size:13px;line-height:1.55;color:#A0A0A0}' +
    '.mq-made-n{font:700 30px/1.1 "SFMono-Regular",Consolas,monospace;letter-spacing:.2em;color:#FFFFFF}.mq-made-n.old{color:#606060;text-decoration:line-through}' +
    '.mq-made-f{display:flex;align-items:center;gap:14px;font-size:13px;color:#808080;font-variant-numeric:tabular-nums}.mq-made-l{min-width:5.6em;text-align:right}' +
    '.fbsend.mq-go:disabled{background:#2A2A2A;color:#707070;cursor:default;opacity:1}.fbsend.mq-go.busy:disabled{background:#2B6EF0;color:#FFFFFF;opacity:.85;cursor:progress}';
  (function () { var st = document.createElement('style'); st.textContent = LK_CSS; document.head.appendChild(st); })();
  function linkBuild() {
    var look = $('.mq-look'); if (!look || lkEl) return;
    var chev = look.querySelector('.mq-chev');
    lkEl = document.createElement('div'); lkEl.className = 'mq-hub';
    // 12-20 사용자 "연결 방식으로, 다른 기기(확인 코드) 칸은 빼자": 디자인의 "다른 기기에서 보낸 문의 보기"는 숨기고 이 칸 하나로 —
    //   받은 번호 입력(허브·다른 기기에서 만든 번호) 또는 이 기기에서 번호 만들기(폰·다른 PC 사이트, 허브에서 입력)
    look.style.display = 'none';
    lkEl.innerHTML = '<div class="mq-hub-on" hidden><i></i><span>다른 기기와 연결됨</span><button type="button" class="mq-unl">연결 끊기</button></div>' +
      '<div class="mq-look mq-hub-off"><button type="button" class="mq-lt" aria-expanded="false"><span>SO Hub·다른 기기와 연결</span></button>' +
      '<div class="mq-lp" hidden><div class="mq-in"><label class="fbl" for="myq-pin">받은 연결 번호</label><div class="mq-lrow"><input id="myq-pin" class="fbin mq-code mq-pin" type="text" inputmode="numeric" maxlength="7" autocomplete="off" placeholder="예: 482 913">' +
      '<button type="button" class="fbsend mq-go"><span>연결</span></button></div><p class="fberr" role="alert" hidden><span></span></p>' +
      '<p class="fbnote"><span>SO Hub 문의 탭의 [사이트와 연결]이나 다른 기기의 [번호 만들기]에서 나온 6자리 번호를 입력해 주세요. 연결하면 두 곳의 문의와 답변이 함께 보입니다.</span></p>' +
      '<button type="button" class="mq-mk">번호가 없다면 이 기기에서 번호 만들기</button></div>' +
      '<div class="mq-made" hidden><p class="mq-made-t">다른 기기의 [내 문의 확인] → [받은 연결 번호]나 SO Hub에 이 번호를 입력해 주세요.</p><div class="mq-made-n"></div>' +
      '<div class="mq-made-f"><span class="mq-made-l"></span><button type="button" class="mq-cp">복사</button><button type="button" class="mq-mk2">새 번호</button><button type="button" class="mq-back">번호 입력으로</button></div></div></div></div>';
    if (chev) lkEl.querySelector('.mq-lt').appendChild(chev.cloneNode(true));
    var errIc = look.querySelector('.fberr svg'); if (errIc) lkEl.querySelector('.fberr').insertBefore(errIc.cloneNode(true), lkEl.querySelector('.fberr span'));
    var noteIc = look.querySelector('.fbnote svg'); if (noteIc) lkEl.querySelector('.fbnote').insertBefore(noteIc.cloneNode(true), lkEl.querySelector('.fbnote span'));
    var hd = $('.fbm-card.myq .fbhd'); // 12-20 사용자 "허브 연결 위로": 제목 바로 아래
    if (hd) hd.parentNode.insertBefore(lkEl, hd.nextSibling); else look.parentNode.insertBefore(lkEl, look);
    lkEl.querySelector('.mq-lt').addEventListener('click', function () { LK.open = !LK.open; LK.err = ''; linkRender(); if (LK.open) setTimeout(function () { $('#myq-pin').focus(); }, 30); });
    var pin = $('#myq-pin');
    pin.addEventListener('input', function () { if (LK.err) { LK.err = ''; } linkRender(); });
    pin.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); linkJoin(); } });
    lkEl.querySelector('.mq-go').addEventListener('click', linkJoin);
    lkEl.querySelector('.mq-mk').addEventListener('click', linkMake);
    lkEl.querySelector('.mq-mk2').addEventListener('click', linkMake);
    // 12-20 연결 번호 복사(사용자)
    lkEl.querySelector('.mq-cp').addEventListener('click', function () {
      var b = this, t = LK.pin; if (!t) return;
      var ok = function () { b.textContent = '복사됨'; setTimeout(function () { b.textContent = '복사'; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { b.textContent = '복사 실패'; });
    });
    lkEl.querySelector('.mq-back').addEventListener('click', function () { linkStop(); linkRender(); });
    var un = lkEl.querySelector('.mq-unl');
    un.addEventListener('click', function () {
      if (!un.classList.contains('sure')) { un.classList.add('sure'); un.textContent = '한 번 더 누르면 끊깁니다'; clearTimeout(un.t); un.t = setTimeout(function () { un.classList.remove('sure'); un.textContent = '연결 끊기'; }, 3000); return; }
      un.classList.remove('sure'); un.textContent = '연결 끊기';
      grp('leave', { gid: localStorage.getItem(GRP_KEY) || '', codes: tkList().slice(-50).map(function (t) { return t.code; }) }).catch(function () {}).then(function () {
        try { localStorage.removeItem(GRP_KEY); } catch (e) {}
        LINKED = false; linkStop(); linkRender(); myqLoad();
      });
    });
  }
  function linkRender() {
    linkBuild(); if (!lkEl) return;
    lkEl.querySelector('.mq-hub-on').hidden = !LINKED;
    var off = lkEl.querySelector('.mq-hub-off'); off.hidden = LINKED;
    off.classList.toggle('open', LK.open);
    lkEl.querySelector('.mq-lt').setAttribute('aria-expanded', LK.open ? 'true' : 'false');
    lkEl.querySelector('.mq-lp').hidden = !LK.open;
    var er = lkEl.querySelector('.fberr'); er.hidden = !LK.err; er.querySelector('span').textContent = LK.err;
    $('#myq-pin').classList.toggle('err', !!LK.err);
    var go = lkEl.querySelector('.mq-go'); go.classList.toggle('busy', LK.busy); go.disabled = LK.busy || ($('#myq-pin').value || '').replace(/\D/g, '').length !== 6; // 12-20 6자리 넣어야 켜짐(사용자)
    lkEl.querySelector('.mq-in').hidden = !!LK.pin; lkEl.querySelector('.mq-made').hidden = !LK.pin;
    if (LK.pin) lkEl.querySelector('.mq-made-n').textContent = LK.pin.slice(0, 3) + ' ' + LK.pin.slice(3);
  }
  // 이 기기에서 번호 만들기: 10분, 상대가 입력하면 5초 안에 알아채고 목록을 다시 읽음
  var lkT = 0, lkPoll = 0;
  function linkStop() { clearInterval(lkT); clearInterval(lkPoll); LK.pin = ''; }
  function linkMake() {
    if (LK.busy) return; LK.busy = true;
    var mk = lkEl.querySelector('.mq-mk'); mk.disabled = true;
    // 12-20 고침: 보낸 문의가 없으면 묶음 열쇠가 없어 "연결 정보를 찾지 못했습니다" → 서버에서 바로 받고, 기억한 열쇠가 서버에 없으면 한 번 새로
    function ensure(fresh) {
      if (localStorage.getItem(GRP_KEY) && !fresh) return Promise.resolve();
      return grp('sync', { gid: fresh ? '' : (localStorage.getItem(GRP_KEY) || ''), codes: tkList().slice(-50).map(function (t) { return t.code; }) })
        .then(function (j) { try { localStorage.setItem(GRP_KEY, j.gid); } catch (e) {} });
    }
    function pinGet() { return ensure().then(function () { return grp('pin', { gid: localStorage.getItem(GRP_KEY) || '' }); }); }
    pinGet().catch(function () { return ensure(true).then(pinGet); }).then(function (j) {
      linkStop(); LK.pin = j.pin; LK.err = ''; linkRender();
      var end = Date.now() + (j.minutes || 10) * 60000, n = lkEl.querySelector('.mq-made-n'), l = lkEl.querySelector('.mq-made-l');
      function tick() {
        var s = Math.max(0, Math.round((end - Date.now()) / 1000));
        l.textContent = s ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' 남음' : '시간이 지났습니다. [새 번호]를 눌러 주세요.';
        n.classList.toggle('old', !s); if (!s) { clearInterval(lkT); clearInterval(lkPoll); }
      }
      tick(); lkT = setInterval(tick, 1000);
      lkPoll = setInterval(function () {
        if (!MQ.open) { linkStop(); return; }
        grpSync().then(function (rows) { if (LINKED) { linkStop(); LK.open = false; MQ.rows = rows; MQ.st = 'ok'; mqList(rows); linkRender(); renderMyq(); } }, function () {});
      }, 5000);
    }, function (e) { LK.err = (e && /[가-힣]/.test(e.message) && e.message) || '번호를 만들지 못했습니다. 잠시 후 다시 시도해 주세요.'; })
      .then(function () { LK.busy = false; mk.disabled = false; linkRender(); });
  }
  function linkJoin() {
    if (LK.busy) return;
    var v = ($('#myq-pin').value || '').replace(/\D/g, '');
    if (v.length !== 6) { LK.err = '연결 번호 6자리를 입력해 주세요.'; linkRender(); return; }
    LK.busy = true; LK.err = ''; linkRender();
    grp('join', { pin: v, gid: localStorage.getItem(GRP_KEY) || '' }).then(function (j) {
      try { localStorage.setItem(GRP_KEY, j.gid); } catch (e) {}
      LINKED = true; LK.open = false; $('#myq-pin').value = '';
      MQ.rows = j.tickets || []; MQ.st = 'ok'; mqList(MQ.rows);
    }, function (e) { LK.err = (e && /[가-힣]/.test(e.message) && e.message) || '연결하지 못했습니다. 잠시 후 다시 시도해 주세요.'; })
      .then(function () { LK.busy = false; linkRender(); renderMyq(); });
  }
  function myqOpen() {
    if (FB) { FB = null; fbToken++; dropImgs(); renderFb(); }
    LK.open = false; LK.err = ''; linkStop();
    if (S.pf) { S.pf = false; renderPf(); }
    MQ.open = true; MQ.look = false; MQ.lookErr = false; MQ.last = document.activeElement;
    var ci = $('#myq-code'); if (ci) ci.value = '';
    renderMyq();
    var card = $('.fbm-card.myq'); if (card) { card.scrollTop = 0; setTimeout(function () { card.focus(); }, 30); }
    myqLoad();
  }
  function myqClose() {
    if (!MQ.open) return; MQ.open = false; renderMyq();
    if (MQ.last && MQ.last.focus) MQ.last.focus();
  }
  function myqLook() {
    if (MQ.lookBusy) return;
    var ci = $('#myq-code'), c = ci ? ci.value.toUpperCase().replace(/[^0-9A-Z]/g, '') : '';
    if (c.length !== 8) { MQ.lookErr = '확인 코드 8자리를 입력해 주세요.'; renderMyq(); return; }
    c = c.slice(0, 4) + '-' + c.slice(4);
    MQ.lookBusy = true; MQ.lookErr = false; renderMyq();
    tkFetch([c]).then(function (rows) {
      if (!rows.length) { MQ.lookErr = '이 확인 코드로 찾은 문의가 없습니다.'; return; }
      tkAdd(c, rows[0].no); if (ci) ci.value = ''; MQ.look = false; myqLoad();
    }, function (e) { MQ.lookErr = (e && /[가-힣]/.test(e.message) && e.message) || '확인하지 못했습니다. 잠시 후 다시 시도해 주세요.'; })
      .then(function () { MQ.lookBusy = false; renderMyq(); });
  }
  (function () {
    var ci = $('#myq-code'); if (!ci) return;
    ci.addEventListener('input', function () { if (MQ.lookErr) { MQ.lookErr = false; renderMyq(); } });
    ci.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); myqLook(); } });
  })();
  // 오른쪽 아래 문의 카드의 [내 문의 확인] 새 답변 숫자
  function mqBadge(n) { setIf('myqHasNew', n > 0); $$('.nbadge').forEach(function (b) { b.textContent = n ? String(n) : ''; b.setAttribute('aria-label', '새 답변 ' + n + '개'); }); }
  (function () { var src = $(".pf-mark svg"), dst = $(".mq-empty-ic"); if (src && dst) { var s = src.cloneNode(true); s.setAttribute("width", "20"); s.setAttribute("height", "20"); dst.textContent = ""; dst.appendChild(s); } })(); // 12-20 사용자: 빈 화면 아이콘 = 오른쪽 아래 문의 버튼 아이콘
  mqBadge(0); renderMyq(); // 처음엔 창·상태 칸 모두 숨김(디자인 HTML은 다 보이는 상태)
  (function () {
    if (!tkList().length && !localStorage.getItem(GRP_KEY)) return;
    grpSync().then(function (rows) {
      var seen = tkSeen(); mqBadge(rows.filter(function (r) { return r.answer && seen[r.code] !== r.answered; }).length);
    }, function () {});
  })();
  // 문의를 보낸 뒤 화면: "문의 #N(으)로 접수되었습니다" + 확인 코드(복사)
  var copyT = 0;
  function myqDone() {
    if (!(FB && FB.t === 'inq' && FB.st === 'done')) return;
    $$('[data-bind="ticketNo"]').forEach(function (e) { e.textContent = FB.no ? '#' + FB.no : ''; });
    $$('[data-bind="ticketRo"]').forEach(function (e) { e.textContent = FB.no ? roOf(FB.no) : ''; });
    codeShow(false);
    var cd = $('.fbcode'); if (cd) cd.style.display = 'none'; // 12-20 연결 방식으로 통일(사용자) → 완료 화면에 확인 코드 안 보임
  }
  // 확인 코드 가리기(12-20, 사용자 "캡처하면 코드가 찍힘"): 평소엔 ••••-••••, [보기]를 누르면 10초 동안만 보임
  var MASK = '••••-••••', showT = 0, EYE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle></svg>', EYE_OFF = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-2.2 3.1M6.6 6.6A17.3 17.3 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"></path><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"></path><path d="M3 3l18 18"></path></svg>';
  function codeShow(on) {
    clearTimeout(showT);
    $$('[data-bind="code"]').forEach(function (e) { e.textContent = on && FB && FB.code ? FB.code : MASK; e.classList.toggle('masked', !on); });
    $$('.fbshow').forEach(function (b) { b.innerHTML = on ? EYE : EYE_OFF; b.setAttribute('aria-label', on ? '코드 가리기' : '코드 보기'); b.title = on ? '코드 가리기' : '코드 보기'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (on) showT = setTimeout(function () { codeShow(false); }, 10000);
  }
  function codeExtras(cd) {
    if (cd.querySelector('.fbshow')) return;
    var row = cd.querySelector('.fbcode-row'), cp = cd.querySelector('.fbcopy');
    var sb = document.createElement('button'); sb.type = 'button'; sb.className = 'fbcopy fbshow'; sb.innerHTML = EYE_OFF; sb.setAttribute('aria-label', '코드 보기'); sb.title = '코드 보기';
    sb.addEventListener('click', function () { codeShow(sb.getAttribute('aria-pressed') !== 'true'); });
    if (row) row.insertBefore(sb, cp || null);
    var w = document.createElement('p'); w.className = 'fbcode-w';
    w.textContent = '이 코드를 알면 누구나 문의와 답변을 볼 수 있습니다.\n다른 사람에게 보여 주지 마세요.';
    cd.appendChild(w);
  }
  (function () { var st = document.createElement('style'); st.textContent = '.fbcode-v.masked{color:#808080;letter-spacing:.2em}.fbshow{display:inline-flex;align-items:center;justify-content:center;padding:0;width:34px}.fbcode-w{margin:0;white-space:pre-line;font-size:12px;line-height:1.5;color:#808080;text-align:center}'; document.head.appendChild(st); })();
  function myqCopy(b) {
    var code = FB && FB.code; if (!code) return;
    navigator.clipboard.writeText(code).then(function () {
      setCls('myqCopiedCls', 'done'); if (b) b.textContent = '복사됨';
      clearTimeout(copyT); copyT = setTimeout(function () { setCls('myqCopiedCls', ''); if (b) b.textContent = '복사'; }, 1500);
    });
  }
  var myqActs = {
    openMyq: myqOpen, myqClose: myqClose, myqRetry: myqLoad, myqLook: myqLook,
    myqBackdrop: function (b, e) { if (e.target === b) myqClose(); },
    myqLookTog: function () { MQ.look = !MQ.look; MQ.lookErr = false; renderMyq(); if (MQ.look) setTimeout(function () { var ci = $('#myq-code'); if (ci) ci.focus(); }, 30); },
    myqCopy: myqCopy,
    myqToInq: function () { MQ.open = false; renderMyq(); openFb('inq'); },
    pfInq: function () { S.pf = false; renderPf(); openFb('inq'); }
  };

  var fbActs = {
    openInq: function () { openFb('inq'); }, openRev: function () { openFb('rev'); },
    fbClose: closeFb, fbSend: fbSend,
    fbBackdrop: function (b, e) { if (e.target === b) closeFb(); },
    pickBug: function () { FB.kind = 'bug'; fbClearErr('kind'); renderFb(); }, pickIdea: function () { FB.kind = 'idea'; fbClearErr('kind'); renderFb(); },
    pickEtc: function () { FB.kind = 'etc'; fbClearErr('kind'); renderFb(); },
    pickStar: function (b) { FB.star = +b.getAttribute('data-v'); fbClearErr('star'); renderFb(); },
    pickFit: function () { FB.plug = 'fit'; fbClearErr('plug'); renderFb(); }, pickKey: function () { FB.plug = 'key'; fbClearErr('plug'); renderFb(); }
  };

  // ---------- 공지사항 페이지(같은 주소에서 본문을 바꿈, 뒤로 가기 지원) ----------
  var noticePushed = false, detailPushed = false, ignorePop = false, closingAll = false, savedScroll = 0, listScroll = 0;
  function jump(y) { root.scrollTop = y || 0; }
  function swap(change, after) {
    change();
    if (after) after();
    $$('.pgfade').forEach(function (e) { replay(e, 'pgin'); });
  }
  function renderNotice() {
    setIf('logOpen', S.logOpen); setIf('homeOn', !S.logOpen);
    setCls('noticeOn', S.logOpen ? 'on' : '');
    var nb = $('[data-cls="noticeOn"]'); if (nb) nb.setAttribute('aria-current', S.logOpen ? 'page' : 'false');
    setCls('homeAnim', S.cameBack ? 'pgin' : '');
    setIf('listOn', !S.detail); setIf('isDetail', !!S.detail);
    setCls('soloCls', S.detail ? 'solo' : '');
    var t = S.logTab;
    setIf('nGen', t === 'all'); setIf('nHub', t === 'all' || t === 'hub'); setIf('nFit', t === 'all' || t === 'fit'); setIf('nKey', t === 'all' || t === 'key');
    // 서버에서 불러온 공지: 전체 탭엔 모두, 플러그인 탭엔 그 플러그인 글만(사이트 공통 글은 전체에만)
    var shown = 0;
    $$('[data-ntab]').forEach(function (e) { var on = t === 'all' || e.getAttribute('data-ntab').split(',').indexOf(t) >= 0; e.classList.toggle('off', !on); if (on) shown++; });
    var empty = $('.nempty'); if (empty) empty.style.display = NOTICES_LOADED && !shown ? '' : 'none';
    ['all', 'hub', 'fit', 'key'].forEach(function (k) { setCls('tab' + k.charAt(0).toUpperCase() + k.slice(1) + 'On', t === k ? 'on' : ''); });
    applyNotice();
    if (!S.logOpen) renderHero();
  }
  function applyNotice() {
    var list = $('.nlist'); if (!list) return;
    var solo = !!S.detail && S.detail.isConnected;
    $$('.nent', list).forEach(function (a) {
      a.classList.toggle('on', solo && a === S.detail);
      var c = $('.nclip', a);
      if (c && !solo) a.classList.toggle('long', c.scrollHeight > c.clientHeight + 2);
    });
  }
  function push(step) { try { history.pushState({ solaNotice: true, step: step }, '', location.href); return true; } catch (e) { return false; } }
  function openNotice(tab) {
    if (Date.now() - noticeAt > 10000) loadNotices();
    if (S.logOpen && !S.detail) { S.logTab = tab || 'all'; renderNotice(); return; }
    if (S.detail && detailPushed) { detailPushed = false; ignorePop = true; try { history.back(); } catch (e) { ignorePop = false; } }
    if (!S.logOpen) { savedScroll = root.scrollTop; noticePushed = push('list'); }
    swap(function () { S.logOpen = true; S.logTab = tab || 'all'; S.detail = null; renderNotice(); flushNotices(); }, function () { jump(0); setTimeout(applyNotice, 400); });
  }
  function openDetail(el) {
    if (!el) return;
    listScroll = root.scrollTop; detailPushed = push('detail');
    swap(function () { S.detail = el; renderNotice(); }, function () { jump(0); });
  }
  function closeDetailNow() { swap(function () { S.detail = null; renderNotice(); flushNotices(); }, function () { jump(listScroll); }); }
  function closeDetail() { if (detailPushed) { detailPushed = false; try { history.back(); return; } catch (e) {} } closeDetailNow(); }
  function finishClose() {
    var a = pendingAnchor; pendingAnchor = null;
    swap(function () { S.logOpen = false; S.detail = null; S.cameBack = true; renderNotice(); flushNotices(); }, function () { jump(savedScroll); if (a) setTimeout(function () { a.click(); }, 0); });
  }
  function closeNotice() {
    var n = (detailPushed ? 1 : 0) + (noticePushed ? 1 : 0);
    detailPushed = false; noticePushed = false;
    if (n) { closingAll = true; try { history.go(-n); return; } catch (e) { closingAll = false; } }
    finishClose();
  }
  window.addEventListener('popstate', function () {
    if (ignorePop) { ignorePop = false; return; }
    if (closingAll) { closingAll = false; finishClose(); return; }
    if (S.detail) { detailPushed = false; closeDetailNow(); return; }
    if (S.logOpen) { noticePushed = false; finishClose(); }
  });
  window.addEventListener('resize', applyNotice);

  // ---------- 다운로드 운영체제 탭 ----------
  function renderOs() {
    setIf('osWin', S.os === 'win'); setIf('osMac', S.os === 'mac');
    setCls('osWinOn', S.os === 'win' ? 'on' : ''); setCls('osMacOn', S.os === 'mac' ? 'on' : '');
    $$('[data-sel]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-sel') === S.os ? 'true' : 'false'); });
  }

  // ---------- 오른쪽 아래 문의 버튼 (12-20 디자인: 포트폴리오 → 문의 카드, 포트폴리오는 페이지 섹션으로) ----------
  // 12-19 모바일 터치·스크롤 안 됨: .pf 바깥 상자가 숨은 안내 카드 크기만큼(폰에선 화면 아래 절반) 투명하게 덮어 터치를 먹었음
  //   → 상자 자체는 터치를 통과시키고, 버튼·열린 카드만 받음
  (function () { var st = document.createElement('style'); st.textContent = '.pf{pointer-events:none}.pf-fab{pointer-events:auto}.pf.on .pf-card{pointer-events:auto}'; document.head.appendChild(st); })();
  function renderPf() {
    setCls('pfOpen', S.pf ? 'on' : '');
    var card = $('.pf-card'), go = $('.pf-go'), fab = $('.pf-fab');
    if (card) card.setAttribute('aria-hidden', S.pf ? 'false' : 'true');
    $$('.pf-card button').forEach(function (x) { x.setAttribute('tabindex', S.pf ? '0' : '-1'); });
    if (fab) { fab.setAttribute('aria-expanded', S.pf ? 'true' : 'false'); fab.setAttribute('aria-label', S.pf ? '문의 카드 닫기' : '문의 카드 열기'); }
  }
  document.addEventListener('pointerdown', function (e) { if (S.pf && !(e.target.closest && e.target.closest('.pf'))) { S.pf = false; renderPf(); } });

  // ---------- 버튼 ----------
  var acts = {
    openLog: function () { openNotice('all'); }, logHub: function () { openNotice('hub'); }, logFit: function () { openNotice('fit'); }, logKey: function () { openNotice('key'); },
    closeLog: closeNotice, closeDetail: closeDetail,
    openDetail: function (b) { openDetail(b.closest('.nent')); },
    tabAll: function () { S.logTab = 'all'; renderNotice(); }, tabHub: function () { S.logTab = 'hub'; renderNotice(); },
    tabFit: function () { S.logTab = 'fit'; renderNotice(); }, tabKey: function () { S.logTab = 'key'; renderNotice(); },
    pickWin: function () { S.os = 'win'; renderOs(); }, pickMac: function () { S.os = 'mac'; renderOs(); },
    pfToggle: function () { S.pf = !S.pf; renderPf(); }
  };
  Object.keys(fbActs).forEach(function (k) { acts[k] = fbActs[k]; });
  Object.keys(myqActs).forEach(function (k) { acts[k] = myqActs[k]; });
  Object.keys(rvActs).forEach(function (k) { acts[k] = rvActs[k]; });
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null;
    if (b && acts[b.getAttribute('data-act')]) acts[b.getAttribute('data-act')](b, e);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (MQ.open) { myqClose(); return; }
    if (FB) { closeFb(); return; }
    if (S.pf) { S.pf = false; renderPf(); return; }
    if (S.detail) closeDetail(); else if (S.logOpen) closeNotice();
  });

  // ---------- 다운로드 버튼 = GitHub Releases의 최신 파일 ----------
  // 허브·패널과 같은 규칙: 태그 hub-v1.2.3 / sofit-v… / sokey-v…, 초안·시험 공개(prerelease)는 건너뜀.
  // 12-19 운영체제별 파일(사용자): Windows 탭 = SO_Hub.zip · SOfit_Windows.zip · SOkey_Windows.zip,
  //   macOS 탭 = SOLA_Mac_All.zip(통합 폴더, 태그 상관없이 가장 최근 Release에 붙은 것) · SOfit_Mac.zip · SOkey_Mac.zip.
  //   예전 이름 SOfit.zip/SOkey.zip(Windows·Mac 함께)만 있으면 그것으로.
  // 못 찾으면(아직 공개 전, 인터넷 문제) 버튼은 Releases 목록 페이지로 갑니다.
  var REPO = 'SOLAkr/plugin-sola', RELEASES = 'https://github.com/' + REPO + '/releases';
  var DL = {
    win: { 'SOHub': ['hub', ['SO_Hub.zip']], 'SOfit': ['sofit', ['SOfit_Windows.zip', 'SOfit.zip']], 'SOkey': ['sokey', ['SOkey_Windows.zip', 'SOkey.zip']] },
    mac: { '통합폴더': ['', ['SOLA_Mac_All.zip']], 'SOfit': ['sofit', ['SOfit_Mac.zip', 'SOfit.zip']], 'SOkey': ['sokey', ['SOkey_Mac.zip', 'SOkey.zip']] }
  };
  // 운영체제·이름마다 최신 Release 하나: { ver: '1.0.1', url: '…/SOfit_Windows.zip' }
  function latest(rels, os) {
    var out = {};
    Object.keys(DL[os]).forEach(function (key) {
      var d = DL[os][key];
      for (var i = 0; rels && i < rels.length; i++) {
        var r = rels[i];
        if (r.draft || r.prerelease || (d[0] && (r.tag_name || '').indexOf(d[0] + '-v') !== 0)) continue;
        var f = null;
        d[1].some(function (n) { f = (r.assets || []).filter(function (x) { return x.name === n; })[0]; return f; });
        if (!f) continue;
        out[key] = { ver: d[0] ? r.tag_name.slice(d[0].length + 2) : '', url: f.browser_download_url, sha: /^sha256:[0-9a-f]{64}$/.test(f.digest || '') ? f.digest.slice(7) : '' };
        break;
      }
    });
    return out;
  }
  var SHIELD = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>';
  // ---------- 안심 배지 (12-19 사용자 "안심하고 받게") — 실제 동작과 같은 것만 적음 ----------
  (function () {
    var IC = {
      shield: SHIELD,
      gh: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .6 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
      fp: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
      eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-3 3.8M6.6 6.6A17 17 0 0 0 2.5 12S6 19 12 19a9.7 9.7 0 0 0 5.4-1.6"/></svg>'
    };
    var B = [
      ['shield', '백신 검사 공개', '각 파일을 백신 70여 개로 검사한 결과(VirusTotal)를 누구나 볼 수 있습니다. 다운로드 옆 "백신 검사"를 눌러 확인해 주세요.'],
      ['gh', '공식 배포처 GitHub', '모든 파일은 STUDIO SOLA의 GitHub에서만 배포합니다. 다른 곳에서 받은 파일은 쓰지 말아 주세요.'],
      ['fp', '원본 확인 후 설치', '업데이트할 때 받은 파일이 올린 원본과 같은지 확인한 뒤에만 설치합니다. 하나라도 다르면 설치하지 않습니다.'],
      ['eye', '개인정보 수집 없음', '플러그인은 사용 기록이나 개인정보를 보내지 않습니다. 문제 제보에서 [보내기]를 누를 때만 그 내용이 전달됩니다.']
    ];
    var st = document.createElement('style');
    st.textContent = '.trust{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}' +
      '.trust .tb{position:relative;display:inline-flex;align-items:center;gap:7px;padding:8px 13px;border-radius:999px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);font-size:13px;font-weight:700;color:#C8C8C8;cursor:help;outline:none}' +
      '.trust .tb svg{color:#6FA0FF;flex:none}' +
      '.trust .tb .tt{position:absolute;left:0;bottom:calc(100% + 8px);width:260px;padding:10px 12px;border-radius:10px;background:#1E1E1E;border:1px solid rgba(255,255,255,0.1);box-shadow:0 8px 24px rgba(0,0,0,0.5);font-size:13px;font-weight:500;line-height:1.55;color:#C8C8C8;opacity:0;visibility:hidden;transform:translateY(4px);transition:opacity .15s,transform .15s;z-index:5;pointer-events:none}' +
      '.trust .tb:hover .tt,.trust .tb:focus .tt{opacity:1;visibility:visible;transform:none}' +
      'a.vtlink{display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:700;color:#808080;text-decoration:none;padding:6px 4px}' +
      'a.vtlink:hover{color:#8FB6FF}';
    document.head.appendChild(st);
    $$('[data-if="osWin"], [data-if="osMac"]').forEach(function (tab) {
      var first = $('.dlrow', tab); if (!first) return;
      // rv = 다른 칸과 같은 아래→위 페이드 인(onScroll이 400ms마다 rv 요소를 살핌), 다운로드 카드와 동시에(같은 기준 .rv-dl)
      var box = h('div', { class: 'trust rv', 'data-rv-ref': '.rv-dl', style: '--i: 0', role: 'list', 'aria-label': '안심하고 받으세요' });
      B.forEach(function (b) {
        var it = h('span', { class: 'tb', role: 'listitem', tabindex: '0' });
        it.innerHTML = IC[b[0]] + '<span>' + b[1] + '</span><span class="tt" role="tooltip">' + b[2] + '</span>';
        box.appendChild(it);
      });
      first.parentNode.appendChild(box);
    });
  })();
  function plugOf(box) { var h = box && $('h3', box); return h ? h.textContent.replace(/\s+/g, '') : ''; }
  function wireDownloads(rels) {
    var L = { win: latest(rels, 'win'), mac: latest(rels, 'mac') };
    // 다운로드 줄: 버튼 주소 + 버전 글자 (어느 탭 안의 줄인지로 운영체제를 정함)
    $$('.dlrow').forEach(function (row) {
      var os = row.closest('[data-if="osMac"]') ? 'mac' : 'win';
      var a = $('a.btn', row), v = $('.vlink', row), l = L[os][plugOf(row)];
      if (!a) return;
      if (l) { a.href = l.url; a.removeAttribute('target'); a.setAttribute('download', ''); if (v && l.ver) v.textContent = 'v' + l.ver; }
      else { a.href = RELEASES; a.target = '_blank'; a.rel = 'noopener'; }
      // 백신 검사 결과(VirusTotal) — 그 파일의 지문(GitHub이 주는 sha256)으로 바로 연결, 새 버전도 자동
      var vt = $('a.vtlink', row);
      if (l && l.sha) {
        if (!vt) {
          vt = h('a', { class: 'vtlink', target: '_blank', rel: 'noopener', title: '이 파일을 백신 70여 개로 검사한 결과 보기 (VirusTotal)' });
          vt.innerHTML = SHIELD + '<span>백신 검사</span>';
          // 버전 글자(또는 통합 폴더의 "플러그인 2개") 앞에
          var meta = v || (a.previousElementSibling && a.previousElementSibling.tagName === 'SPAN' ? a.previousElementSibling : a);
          a.parentNode.insertBefore(vt, meta);
        }
        vt.href = 'https://www.virustotal.com/gui/file/' + l.sha;
      } else if (vt) vt.parentNode.removeChild(vt);
    });
    // ABOUT 소개 장면·라인업 카드의 "Beta v…" 캡슐 (공지 글 안의 버전은 그 글의 버전이라 그대로 둠)
    $$('.shw-tx, article.card').forEach(function (box) {
      var l = L.win[plugOf(box)] || L.mac[plugOf(box)]; if (!l || !l.ver) return;
      $$('span', box).forEach(function (s) { if (/^(Beta )?v[\d.]+$/.test(s.textContent.trim())) s.textContent = 'v' + l.ver; });
    });
  }
  // ---------- macOS 터미널 한 줄 설치 (12-19 사용자: 맥 경고 창 없이) ----------
  // 터미널(curl)로 받은 파일은 macOS 경고 표시가 안 붙음 → mac/install.sh 가 Release의 Mac zip을 받아 다운로드 폴더에 풀고 설치하기.command 실행.
  (function () {
    var hint = $$('[data-if="osMac"] p').filter(function (p) { return /SO Hub는.*Windows만/.test(p.textContent); })[0];
    // 못 찾아도(문구가 바뀌어도) 상자는 macOS 탭 다운로드 목록 아래에 넣음
    if (!hint) { var mr = $('[data-if="osMac"] .dlrow'); if (mr) hint = mr.parentNode.lastElementChild; }
    if (!hint) return;
    var BASE = 'curl -fsSL https://solakr.github.io/sola-plugins/mac/install.sh | bash -s -- ';
    var CH = [['all', '전체'], ['SOfit', 'SOfit'], ['SOkey', 'SOkey']], cur = 'all';
    var st = document.createElement('style');
    st.textContent = '.mterm{display:flex;flex-direction:column;gap:14px;padding:24px 28px;border-radius:20px;background:#111111;border:1px solid rgba(255,255,255,0.08)}' +
      '.mterm h4{margin:0;font-size:18px;font-weight:900;color:#FFFFFF}.mterm .mt-s{margin:0;font-size:14px;line-height:1.6;color:#A0A0A0}' +
      '.mterm .mt-c{display:inline-flex;align-self:flex-start;gap:4px;padding:4px;border-radius:12px;background:#0A0A0A;border:1px solid rgba(255,255,255,0.06)}' +
      '.mterm .mt-c button{border:0;background:none;color:#808080;font:inherit;font-size:13px;font-weight:700;padding:6px 12px;border-radius:9px;cursor:pointer}' +
      '.mterm .mt-c button[aria-pressed="true"]{background:rgba(255,255,255,0.08);color:#FFFFFF}' +
      '.mterm .mt-l{display:flex;align-items:center;gap:10px;padding:12px 12px 12px 16px;border-radius:12px;background:#0A0A0A;border:1px solid rgba(255,255,255,0.08)}' +
      '.mterm code{flex:1;min-width:0;overflow-x:auto;white-space:nowrap;font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;color:#D0D0D0;user-select:all;scrollbar-width:none}' +
      '.mterm code::-webkit-scrollbar{display:none}' +
      '.mterm .mt-cp{flex:none;border:0;border-radius:9px;padding:8px 14px;background:#2B6EF0;color:#FFFFFF;font:inherit;font-size:13px;font-weight:700;cursor:pointer}' +
      '.mterm ol{margin:0;padding-left:20px;font-size:14px;line-height:1.7;color:#A0A0A0}.mterm ol b{color:#D0D0D0}';
    document.head.appendChild(st);
    var code = h('code', { text: BASE + cur });
    var cp = h('button', { type: 'button', class: 'mt-cp', text: '복사' });
    var chips = h('div', { class: 'mt-c', role: 'group', 'aria-label': '설치할 플러그인' }, CH.map(function (c) {
      return h('button', { type: 'button', 'data-v': c[0], 'aria-pressed': c[0] === cur ? 'true' : 'false', text: c[1] });
    }));
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      cur = b.getAttribute('data-v'); code.textContent = BASE + cur;
      $$('button', chips).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
    cp.addEventListener('click', function () {
      var t = code.textContent, done = function () { cp.textContent = '복사됨'; setTimeout(function () { cp.textContent = '복사'; }, 1600); };
      countDl('mac-' + cur.toLowerCase());   // 12-22 맥은 이 줄로 받으므로 복사 = 받기로 셈
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { selectCode(); });
      else selectCode();
    });
    function selectCode() { var r = document.createRange(); r.selectNodeContents(code); var s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand('copy'); cp.textContent = '복사됨'; } catch (e) {} }
    var steps = h('ol');
    steps.innerHTML = '<li><b>⌘ + Space</b>를 누르고 <b>터미널</b>을 입력해 엽니다.</li><li>아래 줄을 복사해 붙여 넣고 <b>Return</b>을 누릅니다.</li><li>설치가 끝나면 프리미어를 다시 켜 주세요.</li>';
    var box = h('div', { class: 'mterm' }, [
      h('h4', { text: '터미널로 설치 (추천)' }),
      h('p', { class: 'mt-s', text: '파일을 받아 여는 방식은 macOS가 "확인되지 않은 개발자" 창으로 막을 수 있습니다. 이 방법은 그 창 없이 최신 버전을 바로 설치합니다.' }),
      steps, chips, h('div', { class: 'mt-l' }, [code, cp]),
      h('p', { class: 'mt-s', style: 'font-size:13px;color:#808080', text: '받은 폴더는 다운로드 폴더에 남습니다. 지울 때는 그 안의 제거하기.command를 열어 주세요.' })
    ]);
    hint.parentNode.insertBefore(box, hint.nextSibling);
  })();
  // ---------- 후원 (12-21 사용자, 카카오페이 송금코드) ----------
  // 오른쪽 위 동그라미 버튼 둘(사용자): 공지 = 메가폰(디자인의 NOTICE 버튼을 아이콘으로), 후원 = 하트 → 창. PC는 QR(assets/img/donate-qr.png, tools/donate-qr.py로 만듦), 휴대폰은 송금 화면을 여는 버튼.
  (function () {
    var nt = $('.updbtn'); if (!nt) return;
    var LINK = 'https://qr.kakaopay.com/281006011181092482009209';
    var st = document.createElement('style');
    st.textContent = '.hib{display:flex;align-items:center;gap:10px}' +
      '.hib .hi{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box;width:42px;height:42px;min-width:0;min-height:0;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,0.2);background:rgba(10,10,10,0.5);color:#FFFFFF;cursor:pointer;transition:background .2s,border-color .2s,color .2s}' +
      '.hib .hi:hover{background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.45);color:#FFFFFF}.hib .hi.on{background:#2B6EF0;border-color:#2B6EF0;color:#FFFFFF}.hib .hi svg{display:block}' +
      '.hib .hi::after{content:attr(data-tip);position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%);padding:6px 10px;border-radius:8px;background:#1E1E1E;border:1px solid rgba(255,255,255,0.1);color:#E0E0E0;font-family:"Pretendard",sans-serif;font-size:12px;font-weight:600;line-height:1.3;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}' +
      '@media (hover:hover){.hib .hi:hover::after{opacity:1}}.hib .hi:focus-visible::after{opacity:1}' +
      '@media (max-width:374px){.hib{gap:6px}.hib .hi{width:38px;height:38px}}@media (max-width:339px){.hib{gap:4px;margin-left:-14px}.hib .hi{width:34px;height:34px}.hib .hi svg{width:19px;height:19px}}' +
      '.hib .hi:focus-visible{outline:2px solid #6FA0FF;outline-offset:3px}' +
      '.don button:focus-visible,.don a:focus-visible{outline:2px solid #6FA0FF;outline-offset:3px;border-radius:8px}' +
      '.don{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,0.72);box-sizing:border-box}' +
      '.don .dc{position:relative;width:min(440px,100%);max-height:calc(100dvh - 48px);overflow-y:auto;box-sizing:border-box;padding:32px 28px 28px;border-radius:24px;background:#111111;border:1px solid rgba(143,182,255,0.2);display:flex;flex-direction:column;align-items:center;gap:18px;text-align:center;word-break:keep-all}' +
      '.don h3{margin:0;font-size:22px;font-weight:900;color:#FFFFFF}.don p{margin:0;text-wrap:balance;font-size:14px;line-height:1.7;color:#A0A0A0}.don p b{color:#FFFFFF;font-weight:700}' +
      '.don img{display:block;width:220px;height:220px;border-radius:16px;background:#FFFFFF}.don .dn{font-size:13px;color:#808080}' +
      '.don .dx{position:absolute;right:14px;top:14px;width:36px;height:36px;border:0;border-radius:50%;background:none;color:#A0A0A0;font-size:18px;line-height:1;cursor:pointer}.don .dx:hover{background:rgba(255,255,255,0.08);color:#FFFFFF}' +
      '.don .dgo{display:none;width:100%;box-sizing:border-box;padding:14px;border-radius:14px;background:#FFFFFF;color:#111111;font-size:15px;font-weight:800;text-decoration:none}' +
      '@media (pointer:coarse) and (max-width:900px){.don .dq{display:none}.don .dgo{display:block}}';
    document.head.appendChild(st);
    var SV = '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'; // 오른쪽 아래 문의 아이콘(.pf-mark)과 같은 선·둥근 모서리
    var open = h('button', { type: 'button', class: 'hi', 'aria-haspopup': 'dialog', 'aria-label': '후원하기', 'data-tip': '후원하기' }), box = null, over = '';
    open.innerHTML = SV + '<path d="M12 20.3C8.2 17.7 3 14.1 3 9.2a4.8 4.8 0 0 1 9-2.3 4.8 4.8 0 0 1 9 2.3c0 4.9-5.2 8.5-9 11.1z"/></svg>';
    // 12-21 디스코드 서버(사용자). 초대 링크를 새로 만들면 DISCORD만 바꿀 것. 그림 = 디스코드 공식 마크
    var DISCORD = 'https://discord.gg/j55MfqQt8E';
    var dc = h('a', { class: 'hi', href: DISCORD, target: '_blank', rel: 'noopener noreferrer', 'aria-label': '디스코드 참여하기 (새 창)', 'data-tip': '디스코드' });
    dc.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg>';
    nt.innerHTML = SV + '<path d="M6.6 7.8h3.2c2.7 0 5.2-.9 7.2-2.5 1.2-1 3-.2 3 1.4v9.6c0 1.6-1.8 2.4-3 1.4-2-1.6-4.5-2.5-7.2-2.5H6.6a3.7 3.7 0 0 1 0-7.4z"/><path d="M7.4 15.4v2.7a2.1 2.1 0 0 0 4.2 0v-2.7"/></svg>';
    nt.classList.add('hi'); nt.classList.remove('updbtn'); nt.setAttribute('data-tip', '공지');
    var grp = h('div', { class: 'hib' }); nt.parentNode.insertBefore(grp, nt); grp.appendChild(dc); grp.appendChild(open); grp.appendChild(nt);
    function close() {
      if (!box) return;
      box.parentNode.removeChild(box); box = null; document.body.style.overflow = over; open.focus();
    }
    open.addEventListener('click', function () {
      if (box) return;
      var x = h('button', { type: 'button', class: 'dx', 'aria-label': '닫기', text: '✕' });
      var msg = h('p');
      msg.innerHTML = 'STUDIO SOLA의 플러그인은 모두 무료입니다.<br><b>후원하지 않으셔도 모든 기능을 똑같이 사용하실 수 있습니다.</b><br>보내 주신 후원은 플러그인을 만드는 데 큰 힘이 됩니다.';
      box = h('div', { class: 'don', role: 'dialog', 'aria-modal': 'true', 'aria-label': '후원하기' }, [h('div', { class: 'dc' }, [
        x, h('h3', { text: '후원하기' }), msg,
        h('img', { class: 'dq', src: 'assets/img/donate-qr.png', width: '220', height: '220', alt: '카카오페이 송금 QR 코드' }),
        h('p', { class: 'dq', text: '휴대폰 카메라나 카카오톡으로 QR을 찍어 주세요.' }),
        h('a', { class: 'dgo', href: LINK, target: '_blank', rel: 'noopener noreferrer', text: '카카오페이로 후원하기' }),
        h('p', { class: 'dn', text: '카카오페이 · 받는 분 홍정희 (STUDIO SOLA)' })
      ])]);
      over = document.body.style.overflow; document.body.style.overflow = 'hidden';
      document.body.appendChild(box); x.focus();
      x.addEventListener('click', close);
      box.addEventListener('click', function (e) { if (e.target === box) close(); });
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
        if (e.key !== 'Tab') return;
        var f = $$('button,a', box).filter(function (n) { return n.offsetParent; }), i = f.indexOf(document.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      });
    });
  })();
  // ---------- 다운로드 수 세기 (12-22 사용자) ----------
  // 버튼을 누르면 서버에 제품 이름만 보내 +1. 같은 브라우저는 제품마다 한 번(다시 받기·업데이트는 안 셈), 보낸 표시는 이 브라우저 localStorage solaDl에만.
  // 우리 브라우저 빼기: 주소 끝 #dl-off (다시 넣기 #dl-on) — 관리자 화면 다운로드 탭의 버튼이 엶
  var DL_KEY = { 'SOHub': 'hub', '통합폴더': 'all', 'SOfit': 'sofit', 'SOkey': 'sokey' };
  function countDl(key, from) {   // from 'dc-' = 디스코드 /다운로드에서 옴(따로 적되 합계에 포함)
    try {
      if (localStorage.getItem('solaDlOff')) return;
      var got = JSON.parse(localStorage.getItem('solaDl') || '{}') || {}; if (got[key]) return;
      got[key] = 1; localStorage.setItem('solaDl', JSON.stringify(got));
      fetch(API + '/api/download', { method: 'POST', keepalive: true, body: JSON.stringify({ key: (from || '') + key }) }).then(function (r) { if (!r.ok) throw 0; })
        .catch(function () { try { var g = JSON.parse(localStorage.getItem('solaDl') || '{}') || {}; delete g[key]; localStorage.setItem('solaDl', JSON.stringify(g)); } catch (e) {} });   // 못 셌으면 다음에 다시
    } catch (e) {}
  }
  function onDl(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var a = e.target.closest && e.target.closest('.dlrow a.btn'); if (!a || a.href.indexOf(RELEASES + '/download/') !== 0) return;
    var row = a.closest('.dlrow'), k = DL_KEY[plugOf(row)]; if (k) countDl((row.closest('[data-if="osMac"]') ? 'mac-' : 'win-') + k);
  }
  document.addEventListener('click', onDl); document.addEventListener('auxclick', onDl);
  try { fetch(API + '/api/downloads').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) dlTotal(j.total); }).catch(function () {}); } catch (e) {}
  (function () {
    var m = /^#dl-(off|on)$/.exec(location.hash); if (!m) return;
    var ok = true; try { if (m[1] === 'off') localStorage.setItem('solaDlOff', '1'); else localStorage.removeItem('solaDlOff'); } catch (e) { ok = false; }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    pill(!ok ? '이 브라우저에는 저장할 수 없습니다' : m[1] === 'off' ? '이 브라우저는 다운로드 수에서 제외됩니다' : '이 브라우저도 다운로드 수에 포함됩니다');
  })();
  function pill(text) {
    var t = h('div', { role: 'status', style: 'position:fixed;left:50%;bottom:32px;transform:translateX(-50%);z-index:9999;box-sizing:border-box;width:max-content;max-width:calc(100vw - 32px);padding:12px 20px;border-radius:22px;background:#1E1E1E;border:1px solid rgba(255,255,255,0.14);box-shadow:0 8px 24px rgba(0,0,0,0.5);font-size:14px;font-weight:700;line-height:1.5;color:#FFFFFF;text-align:center;word-break:keep-all', text: text });
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 7000);
  }
  // 디스코드 /다운로드 버튼 = 사이트/?dl=win-sofit&from=dc#download → 그 줄의 다운로드를 바로 시작하고 셈(디스코드는 링크 버튼을 누른 걸 봇에 안 알려 줘서 사이트를 거침)
  var AUTO = null;
  try {
    var ap = new URLSearchParams(location.search), am = /^(win|mac)-(hub|sofit|sokey)$/.exec(ap.get('dl') || '');
    if (am) {
      AUTO = { os: am[1], k: am[2], from: ap.get('from') === 'dc' ? 'dc-' : '' };
      ap.delete('dl'); ap.delete('from'); var rest = ap.toString();
      history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + '#download');   // 새로 고침해도 다시 받지 않게
      S.os = AUTO.os; renderOs();
    }
  } catch (e) {}
  function autoDl() {
    if (!AUTO) return; var A = AUTO; AUTO = null;
    var row = $$('.dlrow').filter(function (r) { return !!r.closest('[data-if="osMac"]') === (A.os === 'mac') && DL_KEY[plugOf(r)] === A.k; })[0], a = row && $('a.btn', row);
    var sec = $('#download'); if (sec) sec.scrollIntoView();
    if (!a || a.href.indexOf(RELEASES + '/download/') !== 0) { pill('최신 파일을 불러오지 못했습니다. [다운로드] 버튼을 눌러 주세요.'); return; }
    if (A.from) countDl(A.os + '-' + A.k, A.from);   // 먼저 세 두면 아래 click은 같은 제품이라 두 번 안 셈
    pill($('h3', row).textContent.trim() + ' 다운로드를 시작합니다. 시작되지 않으면 [다운로드] 버튼을 눌러 주세요.');
    a.click();
  }
  window.SOLA_TEST_RELEASES = wireDownloads; // 시험용(가짜 Release 목록 넣어 보기)
  wireDownloads(null);
  try {
    fetch('https://api.github.com/repos/' + REPO + '/releases?per_page=50', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (Array.isArray(j)) wireDownloads(j.sort(function (a, b) { return String(b.published_at || '').localeCompare(String(a.published_at || '')); })); autoDl(); })   // GitHub 목록은 날짜순이 아님(태그 이름순) → 공개한 날짜순으로
      .catch(autoDl);
  } catch (e) {}

  renderNotice(); renderOs(); renderPf(); renderFb(); renderHero(); onScroll(); loadNotices(); loadReviews();
  window.SOLA_SITE = { state: S, render: function () { renderNotice(); renderOs(); renderPf(); } };
})();
