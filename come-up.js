/* 캠페인 설문 - 외부 JS (CMS <input> 삭제 자동 복구 + 모바일 터치 안정화 버전) */
(function () {
  'use strict';

  function init() {
    var root = document.getElementById('hbr');
    if (!root || root.getAttribute('data-ready')) return;
    root.setAttribute('data-ready', '1');

    var $ = function (id) { return document.getElementById(id); };
    var all = function (sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };

    /* ================= CMS가 삭제한 <input> 자동 복구 ================= */
    function mkInput(attrs) {
      var el = document.createElement('input');
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== undefined && attrs[k] !== null) el.setAttribute(k, attrs[k]);
      });
      return el;
    }
    function optText(opt) {
      var sp = opt.querySelector('span');
      if (!sp) return '';
      var txt = '';
      for (var i = 0; i < sp.childNodes.length; i++) {
        if (sp.childNodes[i].nodeType === 3) txt += sp.childNodes[i].nodeValue;
      }
      return txt.trim() || sp.textContent.trim();
    }

    // Q1 사원증 라디오
    all('#hbr-q1 .card').forEach(function (card) {
      if (!card.querySelector('input')) {
        card.insertBefore(mkInput({ type: 'radio', name: 'q1', value: card.getAttribute('data-k') || '' }), card.firstChild);
      }
    });

    // Q2 라디오
    var q2Map = { '1~30명': '1-30', '31~200명': '31-200', '201~800명': '201-800', '801명 이상': '801+' };
    all('[data-q="q2"] .opt').forEach(function (opt) {
      if (!opt.querySelector('input')) {
        var t = optText(opt);
        opt.insertBefore(mkInput({ type: 'radio', name: 'q2', value: q2Map[t] || t }), opt.firstChild);
      }
    });

    // Q3 체크박스
    all('[data-q="q3"] .opt').forEach(function (opt) {
      if (!opt.querySelector('input')) {
        var t = optText(opt);
        var attrs = { type: 'checkbox', name: 'q3', value: t };
        if (t === '아직 없어요') attrs['data-excl'] = '1';
        opt.insertBefore(mkInput(attrs), opt.firstChild);
      }
    });

    // Q4 체크박스 + 기타 입력칸
    all('[data-q="q4"] .opt').forEach(function (opt) {
      if (!opt.querySelector('input')) {
        var t = optText(opt);
        var isEtc = t.indexOf('기타') === 0;
        var attrs = { type: 'checkbox', name: 'q4', value: isEtc ? '기타' : t };
        if (isEtc) attrs.id = 'hbr-q4other';
        opt.insertBefore(mkInput(attrs), opt.firstChild);
      }
    });
    var q4EtcWrap = $('hbr-q4etcWrap');
    if (q4EtcWrap && !q4EtcWrap.querySelector('input')) {
      q4EtcWrap.appendChild(mkInput({ type: 'text', id: 'hbr-q4etc', name: 'q4_other', placeholder: '맡기고 싶은 일을 적어 주세요' }));
    }

    // Q5, Q6 라디오
    ['q5', 'q6'].forEach(function (q) {
      all('[data-q="' + q + '"] .opt').forEach(function (opt) {
        if (!opt.querySelector('input')) {
          opt.insertBefore(mkInput({ type: 'radio', name: q, value: optText(opt) }), opt.firstChild);
        }
      });
    });

    // Q7 라디오
    var q7Map = {
      '담당자와 이야기해보고 싶어요': '상담·데모',
      '관련 이벤트/웨비나 소식을 받고 싶어요': '이벤트·웨비나',
      '자료만 먼저 받아보고 싶어요': '자료'
    };
    all('[data-q="q7"] .opt').forEach(function (opt) {
      if (!opt.querySelector('input')) {
        var t = optText(opt);
        opt.insertBefore(mkInput({ type: 'radio', name: 'q7', value: q7Map[t] || t }), opt.firstChild);
      }
    });

    // Q8 placeholder 보완
    var q8El = $('hbr-q8');
    if (q8El && !q8El.getAttribute('placeholder')) {
      q8El.setAttribute('placeholder', '예: 고객 문의가 많은데 상담 인력이 부족해요');
    }

    // 기본 정보 입력칸
    var infoFields = {
      'hbr-nm': { type: 'text', id: 'hbr-nm', name: 'name', autocomplete: 'name', placeholder: '홍길동' },
      'hbr-org': { type: 'text', id: 'hbr-org', name: 'company', autocomplete: 'organization', placeholder: '세일즈포스' },
      'hbr-dept': { type: 'text', id: 'hbr-dept', name: 'department', autocomplete: 'organization-title', placeholder: '마케팅팀' },
      'hbr-em': { type: 'email', id: 'hbr-em', name: 'email', autocomplete: 'email', inputmode: 'email', placeholder: 'name@company.com' },
      'hbr-tel': { type: 'tel', id: 'hbr-tel', name: 'phone', autocomplete: 'tel', inputmode: 'tel', placeholder: '010-1234-5678' }
    };
    all('[data-q="info"] .field').forEach(function (field) {
      if (!field.querySelector('input')) {
        var lb = field.querySelector('label');
        var forId = lb && lb.getAttribute('for');
        if (forId && infoFields[forId]) field.appendChild(mkInput(infoFields[forId]));
      }
    });

    // 개인정보 동의 체크박스
    var chks = all('[data-q="consent"] .chk');
    chks.forEach(function (chk, idx) {
      if (!chk.querySelector('input')) {
        chk.insertBefore(mkInput({ type: 'checkbox', id: idx === 0 ? 'hbr-c1' : 'hbr-c2' }), chk.firstChild);
      }
    });

    /* ================= 기본 설정 및 유틸 ================= */
    var endpoint = root.getAttribute('data-endpoint') || '';
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    var TOTAL = 9; // 필수 단계: Q1~Q7, 기본정보, 동의

    function val(n) { var e = root.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; }
    function vals(n) { return all('input[name="' + n + '"]:checked').map(function (e) { return e.value; }); }
    function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function validPhone(str) {
      var digits = (str || '').replace(/\D/g, '');
      return digits.length >= 9 && digits.length <= 12;
    }

    /* 전화번호 자동 하이픈 포맷 */
    var telInput = $('hbr-tel');
    if (telInput) {
      telInput.addEventListener('input', function () {
        var d = telInput.value.replace(/\D/g, '').slice(0, 11);
        var formatted = d;
        if (d.indexOf('02') === 0) {
          if (d.length > 2 && d.length <= 5) formatted = d.slice(0, 2) + '-' + d.slice(2);
          else if (d.length > 5 && d.length <= 9) formatted = d.slice(0, 2) + '-' + d.slice(2, 5) + '-' + d.slice(5);
          else if (d.length > 9) formatted = d.slice(0, 2) + '-' + d.slice(2, 6) + '-' + d.slice(6);
        } else {
          if (d.length > 3 && d.length <= 7) formatted = d.slice(0, 3) + '-' + d.slice(3);
          else if (d.length > 7 && d.length <= 10) formatted = d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
          else if (d.length > 10) formatted = d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
        }
        if (telInput.value !== formatted) telInput.value = formatted;
      });
    }

    /* ================= 사원증 진자 물리 ================= */
    var pends = [];
    function addPend(el, opt) {
      var p = { el: el, th: 0, w: 0, drag: false, tgt: 0, ph: Math.random() * 6.28, amp: (opt && opt.amp) || 0.018 };
      pends.push(p);
      return p;
    }
    var running = false;
    function loop(t) {
      if (document.hidden) { running = false; return; }
      for (var i = 0; i < pends.length; i++) {
        var p = pends[i];
        if (!p.el.offsetParent) continue;
        if (p.drag) {
          var prev = p.th;
          p.th += (p.tgt - p.th) * 0.45;
          p.w = p.th - prev;
        } else {
          p.w += -0.0078 * p.th;
          p.w *= 0.968;
          p.th += p.w;
        }
        var idle = reduce ? 0 : p.amp * Math.sin(t * 0.0017 + p.ph);
        p.el.style.transform = 'rotate(' + (p.th + idle).toFixed(4) + 'rad)';
      }
      requestAnimationFrame(loop);
    }
    function start() { if (!running && !reduce) { running = true; requestAnimationFrame(loop); } }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });

    var suppressClick = false;
    function bindDrag(target, p, len, onTap) {
      var s = null;
      target.addEventListener('pointerdown', function (e) {
        if (reduce || (e.button && e.button > 0)) return;
        s = { x: e.clientX, y: e.clientY, th: p.th, id: e.pointerId, moved: false };
      });
      target.addEventListener('pointermove', function (e) {
        if (!s || e.pointerId !== s.id) return;
        var dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (!s.moved) {
          if (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
            s.moved = true; p.drag = true; target.classList.add('grab');
            try { target.setPointerCapture(s.id); } catch (err) {}
          } else if (Math.abs(dy) > 10) { s = null; return; }
        }
        if (s.moved) { p.tgt = clamp(s.th + dx / len, -0.8, 0.8); if (e.cancelable) e.preventDefault(); }
      });
      function end(e) {
        if (!s) return;
        if (s.moved) {
          p.drag = false; target.classList.remove('grab');
          suppressClick = true; setTimeout(function () { suppressClick = false; }, 300);
          buzz(6);
        } else if (typeof onTap === 'function') {
          var dx = e && typeof e.clientX === 'number' ? Math.abs(e.clientX - s.x) : 0;
          var dy = e && typeof e.clientY === 'number' ? Math.abs(e.clientY - s.y) : 0;
          if (dx <= 10 && dy <= 10) {
            suppressClick = true;
            setTimeout(function () { suppressClick = false; }, 250);
            onTap();
          }
        }
        s = null;
      }
      target.addEventListener('pointerup', end);
      target.addEventListener('pointercancel', end);
      target.addEventListener('click', function (e) {
        if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
      }, true);
    }

    /* ================= Q1: 사원증 선택 ================= */
    var cardsWrap = $('hbr-q1');
    var cards = all('#hbr-q1 .card');
    var cardPend = [];

    function burst(host) {
      if (reduce) return;
      var ac = getComputedStyle(host).getPropertyValue('--ac') || '#0B5CD5';
      var cols = [ac, '#FFC84A', '#ffffff', ac];
      for (var i = 0; i < 14; i++) {
        var sp = document.createElement('span');
        var a = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
        var d = 44 + Math.random() * 40;
        sp.className = 'hbr-burst';
        sp.style.setProperty('--bx', (Math.cos(a) * d).toFixed(1) + 'px');
        sp.style.setProperty('--by', (Math.sin(a) * d).toFixed(1) + 'px');
        sp.style.background = cols[i % cols.length];
        host.appendChild(sp);
        (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 820); })(sp);
      }
    }

    function pickCard(card) {
      if (!card) return;
      var inp = card.querySelector('input[type="radio"]');
      if (inp) inp.checked = true;
      var idx = cards.indexOf(card);
      cards.forEach(function (x, i) {
        x.classList.remove('on');
        if (i !== idx && cardPend[i]) cardPend[i].w += (i % 2 === 0 ? -1 : 1) * 0.03;
      });
      void card.offsetWidth;
      card.classList.add('on');
      if (cardsWrap) cardsWrap.classList.add('has-pick');
      if (cardPend[idx]) cardPend[idx].w += (Math.random() < 0.5 ? -1 : 1) * 0.1;
      var h = $('hbr-q1msg');
      if (h) {
        h.classList.remove('err');
        h.innerHTML = '<b>' + (card.getAttribute('data-name') || '') + '</b>, 영입 후보로 확정!';
      }
      var go = $('hbr-go');
      if (go) {
        go.classList.add('ready');
        go.textContent = '설문 이어가기';
      }
      var badge = card.querySelector('.badge');
      if (badge) burst(badge);
      buzz([12, 30, 12]);
      progress();
    }

    cards.forEach(function (c, i) {
      var p = addPend(c.querySelector('.hang'), { amp: 0.018 });
      cardPend[i] = p;
      bindDrag(c, p, 190, function () { pickCard(c); });
      c.addEventListener('click', function (e) {
        if (suppressClick) return;
        e.preventDefault();
        pickCard(c);
      });
    });
    start();

    all('#hbr-q1 input').forEach(function (inp) {
      inp.addEventListener('change', function () {
        if (inp.checked) pickCard(inp.closest('.card'));
      });
    });

    $('hbr-go').addEventListener('click', function () {
      if (!val('q1')) {
        var h = $('hbr-q1msg');
        h.classList.remove('err'); void h.offsetWidth; h.classList.add('err');
        h.textContent = '먼저 영입하고 싶은 AI 팀원의 사원증을 골라 주세요';
        cardPend.forEach(function (p, i) { p.w += (i % 2 === 0 ? -0.05 : 0.05); });
        buzz([20, 40, 20]);
        return;
      }
      root.querySelector('[data-q="q2"]').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    /* ================= Q3 / Q4 보조 동작 ================= */
    var q3 = all('#hbr-q3 input');
    q3.forEach(function (i) {
      i.addEventListener('change', function () {
        if (!i.checked) return;
        if (i.getAttribute('data-excl')) q3.forEach(function (x) { if (x !== i) x.checked = false; });
        else q3.forEach(function (x) { if (x.getAttribute('data-excl')) x.checked = false; });
      });
    });
    var oth = $('hbr-q4other');
    if (oth) {
      oth.addEventListener('change', function () {
        if ($('hbr-q4etcWrap'))$('hbr-q4etcWrap').hidden = !oth.checked;
        if (oth.checked && $('h