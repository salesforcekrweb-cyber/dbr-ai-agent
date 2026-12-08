/* 캠페인 설문 - 외부 JS (CMS <input> 삭제 자동 복구 + 안내형 placeholder + 모바일 터치 안정화) */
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

    // 기본 정보 입력칸 (없으면 생성, 있으면 placeholder만 교체)
    var infoFields = {
      'hbr-nm': { type: 'text', id: 'hbr-nm', name: 'name', autocomplete: 'name', placeholder: '성함을 입력해 주세요' },
      'hbr-org': { type: 'text', id: 'hbr-org', name: 'company', autocomplete: 'organization', placeholder: '회사명을 입력해 주세요' },
      'hbr-dept': { type: 'text', id: 'hbr-dept', name: 'department', autocomplete: 'organization-title', placeholder: '소속 부서를 입력해 주세요' },
      'hbr-em': { type: 'email', id: 'hbr-em', name: 'email', autocomplete: 'email', inputmode: 'email', placeholder: '이메일을 입력해 주세요' },
      'hbr-tel': { type: 'tel', id: 'hbr-tel', name: 'phone', autocomplete: 'tel', inputmode: 'tel', placeholder: '전화번호를 입력해 주세요' }
    };
    all('[data-q="info"] .field').forEach(function (field) {
      var lb = field.querySelector('label');
      var forId = lb && lb.getAttribute('for');
      if (!forId || !infoFields[forId]) return;
      var inp = field.querySelector('input');
      if (!inp) {
        field.appendChild(mkInput(infoFields[forId]));
      } else {
        inp.setAttribute('placeholder', infoFields[forId].placeholder);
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
        if ($('hbr-q4etcWrap')) $('hbr-q4etcWrap').hidden = !oth.checked;
        if (oth.checked && $('hbr-q4etc')) $('hbr-q4etc').focus();
      });
    }

    /* ================= 진행률 ================= */
    var steps = all('#hbr-steps li');
    function setSteps(stage) {
      if (steps.length < 3) return;
      steps[0].className = stage >= 1 ? 'ok' : 'on';
      steps[1].className = stage >= 2 ? 'ok' : (stage === 1 ? 'on' : '');
      steps[2].className = stage >= 2 ? 'on' : '';
    }
    function answered(q) {
      var el = root.querySelector('input[name="' + q + '"]:checked');
      if (q === 'q4' && el && oth && oth.checked && !$('hbr-q4etc').value.trim()) return false;
      return !!el;
    }
    function infoOk() {
      return !!(
        $('hbr-nm') && $('hbr-nm').value.trim() &&
        $('hbr-org') && $('hbr-org').value.trim() &&
        $('hbr-dept') && $('hbr-dept').value.trim() &&
        $('hbr-em') && EMAIL.test($('hbr-em').value.trim()) &&
        $('hbr-tel') && validPhone($('hbr-tel').value.trim())
      );
    }
    var bar = $('hbr-prog'), hero = $('hbr-hero');
    function progress() {
      var n = val('q1') ? 1 : 0;
      ['q2', 'q3', 'q4', 'q5', 'q6', 'q7'].forEach(function (q) {
        var ok = answered(q), el = root.querySelector('[data-q="' + q + '"]');
        if (ok) { n++; el.classList.remove('err'); }
        el.classList.toggle('done', ok);
      });
      var iok = infoOk(), cok = !!($('hbr-c1') && $('hbr-c1').checked);
      if (iok) { n++; root.querySelector('[data-q="info"]').classList.remove('err'); }
      if (cok) { n++; root.querySelector('[data-q="consent"]').classList.remove('err'); }
      root.querySelector('[data-q="info"]').classList.toggle('done', iok);
      root.querySelector('[data-q="consent"]').classList.toggle('done', cok);
      root.querySelector('[data-q="q8"]').classList.toggle('done', !!($('hbr-q8') && $('hbr-q8').value.trim()));
      $('hbr-progbar').style.width = (n / TOTAL * 100) + '%';
      $('hbr-progtxt').textContent = n + '/' + TOTAL;
      bar.classList.toggle('full', n === TOTAL);
      $('hbr-submit').textContent = n === TOTAL ? '사원증 발급받기' : '제출하기';
      setSteps(n === TOTAL ? 2 : (val('q1') ? 1 : 0));
    }
    function onScroll() {
      bar.classList.toggle('show', hero.getBoundingClientRect().bottom < 120 && !$('hbr-survey').hidden);
    }
    root.addEventListener('change', progress);
    root.addEventListener('input', progress);
    window.addEventListener('scroll', onScroll, { passive: true });
    progress(); onScroll();

    /* 단일 선택 → 다음 미응답 문항으로 */
    ['q2', 'q5', 'q6', 'q7'].forEach(function (q) {
      all('input[name="' + q + '"]').forEach(function (i) {
        i.addEventListener('change', function () {
          buzz(8);
          var nx = root.querySelector('[data-q="' + q + '"]').nextElementSibling;
          if (!nx || !nx.classList.contains('q') || nx.querySelector('input:checked')) return;
          setTimeout(function () { nx.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 320);
        });
      });
    });

    /* ================= 제출 ================= */
    var sending = false;
    $('hbr-submit').addEventListener('click', function () {
      if (sending) return;
      var ok = true, first = null;
      function mark(sel, bad) {
        var el = root.querySelector(sel);
        el.classList.remove('err');
        if (bad) { void el.offsetWidth; el.classList.add('err'); ok = false; first = first || el; }
      }
      var q1 = val('q1');
      if (!q1) {
        ok = false;
        var h = $('hbr-q1msg');
        h.classList.remove('err'); void h.offsetWidth; h.classList.add('err');
        h.textContent = '먼저 영입하고 싶은 AI 팀원의 사원증을 골라 주세요';
        first = hero;
      }
      ['q2', 'q5', 'q6', 'q7'].forEach(function (q) { mark('[data-q="' + q + '"]', !val(q)); });
      mark('[data-q="q3"]', !vals('q3').length);
      var etc = $('hbr-q4etc') ? $('hbr-q4etc').value.trim() : '';
      mark('[data-q="q4"]', !vals('q4').length || (oth && oth.checked && !etc));

      var nm = $('hbr-nm').value.trim(),
          org = $('hbr-org').value.trim(),
          dept = $('hbr-dept').value.trim(),
          em = $('hbr-em').value.trim(),
          tel = $('hbr-tel').value.trim();

      mark('[data-q="info"]', !nm || !org || !dept || !EMAIL.test(em) || !validPhone(tel));
      mark('[data-q="consent"]', !($('hbr-c1') && $('hbr-c1').checked));
      if (!ok) { buzz([20, 40, 20]); first.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }

      var data = {
        submitted_at: new Date().toISOString(),
        q1_ai_member: q1,
        q2_employees: val('q2'),
        q3_current_ai: vals('q3').join(', '),
        q4_tasks: vals('q4').join(', '),
        q4_other: (oth && oth.checked) ? etc : '',
        q5_data_state: val('q5'),
        q6_agent_plan: val('q6'),
        q7_next_step: val('q7'),
        q8_comment: $('hbr-q8') ? $('hbr-q8').value.trim() : '',
        name: nm,
        company: org,
        department: dept,
        email: em,
        phone: tel,
        consent_privacy: 'Y',
        consent_marketing: ($('hbr-c2') && $('hbr-c2').checked) ? 'Y' : 'N'
      };

      sending = true;
      $('hbr-submit').disabled = true;
      if (endpoint && endpoint.indexOf('http') === 0) {
        try {
          var body = new URLSearchParams();
          Object.keys(data).forEach(function (k) { body.append(k, data[k]); });
          fetch(endpoint, { method: 'POST', body: body, mode: 'no-cors', keepalive: true }).catch(function () {});
        } catch (e) {}
      } else if (window.console) {
        console.log('[Survey] data-endpoint 미설정 - 미전송', data);
      }
      showResult(q1);
    });

    /* ================= 결과: 사원증 발급 ================= */
    function confetti() {
      if (reduce) return;
      var wrap = document.createElement('div');
      wrap.className = 'hbr-confetti';
      var cols = ['#FFC84A', '#0B5CD5', '#F2672F', '#6D4AFF', '#C2185B', '#1F77B4', '#12A36B', '#ffffff'];
      for (var i = 0; i < 70; i++) {
        var c = document.createElement('i');
        c.style.left = (Math.random() * 100).toFixed(1) + '%';
        c.style.background = cols[i % cols.length];
        c.style.setProperty('--x', (Math.random() * 140 - 70).toFixed(0) + 'px');
        c.style.setProperty('--r', (360 + Math.random() * 720).toFixed(0) + 'deg');
        c.style.setProperty('--d', (1.8 + Math.random() * 1.5).toFixed(2) + 's');
        c.style.setProperty('--w', (Math.random() * 0.6).toFixed(2) + 's');
        wrap.appendChild(c);
      }
      document.body.appendChild(wrap);
      setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 4200);
    }
    function pad(n) { return ('0' + n).slice(-2); }
    function showResult(k) {
      var t = new Date();
      var ds = t.getFullYear() + '.' + pad(t.getMonth() + 1) + '.' + pad(t.getDate());
      all('.js-date').forEach(function (el) { el.textContent = ds; });
      all('.js-id').forEach(function (el) {
        el.textContent = 'AX-' + (el.getAttribute('data-code') || 'AI') + '-' + String(t.getFullYear()).slice(-2) + pad(t.getMonth() + 1) + '-' + (100 + Math.floor(Math.random() * 900));
      });
      root.classList.add('is-result');
      $('hbr-survey').hidden = true;
      bar.classList.remove('show');
      $('hbr-result').hidden = false;
      $('hbr-issuing').hidden = false;
      all('#hbr-result .res').forEach(function (r) { r.hidden = true; });
      window.scrollTo(0, 0);

      setTimeout(function () {
        $('hbr-issuing').hidden = true;
        var res = null;
        all('#hbr-result .res').forEach(function (r) {
          var on = r.getAttribute('data-k') === k;
          r.hidden = !on;
          if (on) res = r;
        });
        window.scrollTo(0, 0);
        if (res) {
          var sw = res.querySelector('.r-swing');
          var p = addPend(sw, { amp: 0.012 });
          setTimeout(function () { p.w += 0.07; }, 650);
          bindDrag(sw, p, 320);
          start();
          setTimeout(function () { buzz([30, 60, 30]); confetti(); }, 1050);
        }
      }, reduce ? 200 : 1350);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();