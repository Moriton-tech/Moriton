/* М систем 2 — туршилтын хувилбар. Үнэн эх сурвалж нь сервер (moriton-core). */
(function () {
  'use strict';
  var APP_V = '2.0.0';
  var URL_ = 'https://cuvmdveccvnsakyczjcw.supabase.co';
  var KEY = 'sb_publishable_uKnQI3c8FcygWkGLSyfP6A_th4CmbkN'; // нийтийн түлхүүр — дангаараа юу ч нээхгүй
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var show = function (id) { ['s-load', 's-login', 's-wait', 's-main'].forEach(function (s) { $(s).classList.toggle('on', s === id); }); };
  var num = function (n) { return Number(n || 0).toLocaleString('en-US'); };

  if (!window.supabase) { $('s-load').innerHTML = '<div class="empty">Интернэт холболтоо шалгаад дахин нээнэ үү.</div>'; return; }
  var sb = window.supabase.createClient(URL_, KEY);
  var ctx = null, uid = null, chan = null, tab = 'wait';

  /* хуучин М системийн service worker энэ хавтсыг кэшлэхээс хамгаална (sw.js нь юу ч кэшлэхгүй) */
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {});

  /* ── шинэ хувилбар өөрөө орно ── */
  function checkVersion() {
    fetch('version.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.v && j.v !== APP_V && sessionStorage.getItem('mt_v_try') !== j.v) { sessionStorage.setItem('mt_v_try', j.v); location.replace(location.pathname + '?v=' + encodeURIComponent(j.v)); }
    }).catch(function () {});
  }
  checkVersion(); setInterval(checkVersion, 300000);

  /* ── нэвтрэлт ── */
  var mode = 'in';
  var ERR = { 'Invalid login credentials': 'Утасны дугаар эсвэл нууц үг буруу байна.', 'User already registered': 'Энэ дугаар бүртгэлтэй байна. «Нэвтрэх» хэсгээр орно уу.', 'Email not confirmed': 'Бүртгэл идэвхжээгүй байна. Админд хандана уу.' };
  var errText = function (e) { var m = (e && e.message) || String(e); if (ERR[m]) return ERR[m]; if (/password/i.test(m) && /(6|least|short|weak)/i.test(m)) return 'Нууц үг хамгийн багадаа 6 тэмдэгт байна.'; if (/fetch|network/i.test(m)) return 'Сервертэй холбогдож чадсангүй. Интернэтээ шалгана уу.'; return m; };
  function setMode(m) {
    mode = m;
    Array.prototype.forEach.call($('lg-seg').children, function (b) { b.classList.toggle('on', b.dataset.m === m); });
    $('lg-go').textContent = m === 'in' ? 'Нэвтрэх' : 'Бүртгүүлэх';
    $('lg-pass').autocomplete = m === 'in' ? 'current-password' : 'new-password';
    $('lg-hint').textContent = m === 'up' ? 'Нууц үгээ өөрөө зохионо (6+ тэмдэгт). Бүртгүүлсний дараа админ баталж байж систем нээгдэнэ.' : '';
    $('lg-msg').textContent = '';
  }
  $('lg-seg').onclick = function (e) { if (e.target.dataset.m) setMode(e.target.dataset.m); };
  $('lg-go').onclick = function () {
    var ph = $('lg-phone').value.replace(/\D/g, ''), pw = $('lg-pass').value;
    if (ph.length !== 8) { $('lg-msg').textContent = 'Утасны дугаар 8 оронтой байна.'; return; }
    if (pw.length < 6) { $('lg-msg').textContent = 'Нууц үг хамгийн багадаа 6 тэмдэгт байна.'; return; }
    var cred = { email: 'u' + ph + '@moriton.mn', password: pw };
    $('lg-go').disabled = true; $('lg-msg').textContent = '';
    (mode === 'in' ? sb.auth.signInWithPassword(cred) : sb.auth.signUp(cred)).then(function (r) {
      $('lg-go').disabled = false;
      if (r.error) { $('lg-msg').textContent = errText(r.error); return; }
      $('lg-pass').value = '';
      if (!r.data || !r.data.session) { $('lg-msg').textContent = ERR['Email not confirmed']; return; }
      enter(r.data.session);
    }, function (e) { $('lg-go').disabled = false; $('lg-msg').textContent = errText(e); });
  };
  $('lg-pass').onkeydown = function (e) { if (e.key === 'Enter') $('lg-go').click(); };
  function signOut() { stopLive(); try { localStorage.removeItem('mt_wait_' + uid); } catch (e) {} ctx = null; uid = null; sb.auth.signOut().then(function () { setMode('in'); show('s-login'); }); }
  $('wt-out').onclick = signOut; $('me-out').onclick = signOut;
  $('wt-check').onclick = function () { sb.auth.getSession().then(function (r) { if (r.data && r.data.session) enter(r.data.session); else show('s-login'); }); };

  function enter(session) {
    uid = session.user.id;
    return sb.rpc('my_context').then(function (r) {
      if (r.error) { show('s-login'); $('lg-msg').textContent = errText(r.error); return; }
      ctx = r.data;
      if (!ctx || !ctx.linked) { $('wt-phone').textContent = 'Бүртгүүлсэн дугаар: ' + (session.user.email || '').replace(/\D/g, ''); show('s-wait'); return; }
      $('me-name').textContent = ctx.full_name;
      $('me-org').textContent = (ctx.orgs[0] ? ctx.orgs[0].name : ctx.tenant_name) + ' · ' + ctx.roles.join(', ');
      $('tab-admin').hidden = ctx.permissions.indexOf('core.admin') < 0;
      show('s-main'); setTab('wait'); startLive();
    });
  }

  /* ── таб ── */
  function setTab(t) {
    tab = t;
    Array.prototype.forEach.call($('tabs').children, function (b) { b.classList.toggle('on', b.dataset.t === t); });
    ['wait', 'horse', 'admin'].forEach(function (p) { $('p-' + p).classList.toggle('on', p === t); });
    refresh();
  }
  $('tabs').onclick = function (e) { if (e.target.dataset.t) setTab(e.target.dataset.t); };
  function refresh() { if (!ctx || !ctx.linked) return Promise.resolve(); return tab === 'wait' ? loadWait() : tab === 'admin' ? loadAdmin() : Promise.resolve(); }

  /* ── хүлээлэг (шууд шинэчлэгдэнэ) ── */
  var URG = { green: '', yellow: 'yellow', red: 'red' };
  function drawWait(rows) {
    $('wait-list').innerHTML = rows.length ? rows.map(function (v) {
      return '<div class="row" data-h="' + esc(v.horse_id) + '"><i class="dot ' + (URG[v.urgency] || '') + '"></i><div class="g"><b>' + esc(v.horse_name) + '</b><small>' + esc([v.owner_name, v.owner_phone].filter(Boolean).join(' · ')) + '</small><small>' + esc(v.symptoms || '') + '</small></div><span class="tag">' + (v.status === 'in_exam' ? 'Үзлэгт · ' + esc(v.doctor_name || '') : '№ ' + esc(v.exam_num || '—')) + '</span></div>';
    }).join('') : '<div class="empty">Хүлээлэгт адуу алга</div>';
  }
  function loadWait() {
    return sb.from('clinic_waiting_v').select('*').order('registered_at', { ascending: true }).then(function (r) {
      if (r.error) return;
      drawWait(r.data); try { localStorage.setItem('mt_wait_' + uid, JSON.stringify(r.data)); } catch (e) {}
    });
  }
  function startLive() {
    try { var c = JSON.parse(localStorage.getItem('mt_wait_' + uid) || 'null'); if (c) drawWait(c); } catch (e) {}
    stopLive();
    chan = sb.channel('clinic-live').on('postgres_changes', { event: '*', schema: 'public', table: 'clinic_visits' }, function () { loadWait(); }).subscribe();
  }
  function stopLive() { if (chan) { sb.removeChannel(chan); chan = null; } }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { checkVersion(); refresh(); } });
  $('wait-list').onclick = function (e) { var r = e.target.closest('.row'); if (r) openHorse(r.dataset.h, r.querySelector('b').textContent); };

  /* ── доош татаж шинэчлэх ── */
  ['p-wait', 'p-admin'].forEach(function (pid) {
    var p = $(pid), list = p.querySelector('.list'), pull = p.querySelector('.pull'), y0 = null, d = 0;
    list.addEventListener('touchstart', function (e) { y0 = list.scrollTop <= 0 ? e.touches[0].clientY : null; d = 0; }, { passive: true });
    list.addEventListener('touchmove', function (e) { if (y0 == null) return; d = e.touches[0].clientY - y0; if (d > 0) { pull.style.height = Math.min(d / 2, 44) + 'px'; pull.textContent = d > 90 ? 'Тавихад шинэчилнэ' : 'Доош татна уу'; } }, { passive: true });
    list.addEventListener('touchend', function () { if (y0 == null) return; var go = d > 90; y0 = null; if (!go) { pull.style.height = '0'; return; } pull.textContent = 'Шинэчилж байна…'; refresh().then(function () { pull.style.height = '0'; }); });
  });

  /* ── адуу хайх ── */
  var qt = null, qn = 0;
  $('hs-q').oninput = function () {
    clearTimeout(qt); var q = this.value.trim();
    if (q.length < 2) { $('hs-list').innerHTML = '<div class="empty">Хайх үгээ бичнэ үү</div>'; return; }
    qt = setTimeout(function () {
      var n = ++qn;
      sb.rpc('search_horses', { q: q, lim: 40 }).then(function (r) {
        if (n !== qn) return;
        if (r.error) { $('hs-list').innerHTML = '<div class="empty">' + esc(errText(r.error)) + '</div>'; return; }
        $('hs-list').innerHTML = r.data.length ? r.data.map(function (h) {
          return '<div class="row" data-h="' + esc(h.horse_id) + '"><div class="g"><b>' + esc(h.horse_name) + '</b><small>' + esc([h.owner_name, h.owner_phone].filter(Boolean).join(' · ')) + '</small></div><span class="tag">' + esc([h.age_text, h.breed].filter(Boolean).join(' · ') || '—') + '</span></div>';
        }).join('') : '<div class="empty">Олдсонгүй</div>';
      });
    }, 250);
  };
  $('hs-list').onclick = function (e) { var r = e.target.closest('.row'); if (r) openHorse(r.dataset.h, r.querySelector('b').textContent, r.querySelector('small').textContent); };

  function openHorse(id, name, sub) {
    $('sh-head').innerHTML = '<h1>' + esc(name) + '</h1><div class="sub">' + esc(sub || '') + '</div>';
    $('sh-body').innerHTML = '<div class="empty">Ачаалж байна…</div>'; $('sheet').classList.add('on');
    sb.rpc('clinic_horse_history', { p_horse: id, lim: 100 }).then(function (r) {
      if (r.error) { $('sh-body').innerHTML = '<div class="empty">' + esc(errText(r.error)) + '</div>'; return; }
      $('sh-body').innerHTML = r.data.length ? r.data.map(function (x) {
        return '<div class="box"><div style="display:flex;gap:8px;align-items:center"><b style="flex:1">' + esc(String(x.exam_date || '').slice(0, 10)) + (x.kind === 'planned' ? ' · төлөвлөгөөт' : '') + '</b><span class="tag">' + num(x.amount) + ' ₮</span></div><div class="sub">' + esc([x.doctor_name, x.exam_num ? '№ ' + x.exam_num : '', x.dx_status === 'approved' ? 'онош батлагдсан' : ''].filter(Boolean).join(' · ')) + '</div>' + (x.diagnosis ? '<div style="margin-top:6px">' + esc(x.diagnosis) + '</div>' : '') + (x.advice ? '<div class="sub" style="margin-top:4px">' + esc(x.advice) + '</div>' : '') + '</div>';
      }).join('') : '<div class="empty">Үзлэгийн түүх алга</div>';
    });
  }
  $('sh-x').onclick = function () { $('sheet').classList.remove('on'); };
  $('sheet').onclick = function (e) { if (e.target === this) this.classList.remove('on'); };

  /* ── админ ── */
  var COUNT_T = [['horses', 'Адуу'], ['owners', 'Эзэн'], ['clinic_exams', 'Үзлэг'], ['clinic_exam_services', 'Үйлчилгээний мөр'], ['clinic_exam_meds', 'Эмийн мөр'], ['people', 'Ажилтан'], ['clinic_visits', 'Хүлээлгийн бүртгэл']];
  function counts() { return Promise.all(COUNT_T.map(function (t) { return sb.from(t[0]).select('*', { count: 'exact', head: true }).then(function (r) { return r.error ? null : r.count; }); })); }
  function loadAdmin() {
    return Promise.all([sb.rpc('admin_pending_signups'), sb.from('people').select('id,full_name,auth_user_id').order('full_name'), counts()]).then(function (a) {
      var pend = a[0].data || [], people = (a[1].data || []).filter(function (p) { return !p.auth_user_id; });
      var opts = '<option value="">— ажилтан сонгох —</option>' + people.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.full_name) + '</option>'; }).join('');
      $('ad-pending').innerHTML = a[0].error ? '<div class="sub">' + esc(errText(a[0].error)) + '</div>' : pend.length ? pend.map(function (u) {
        return '<div class="row" data-u="' + esc(u.auth_user_id) + '"><div class="g"><b>' + esc(u.phone) + '</b><small>' + esc(String(u.created_at).slice(0, 16).replace('T', ' ')) + '</small></div><select style="flex:1.4">' + opts + '</select><button class="btn sm">Холбох</button></div>';
      }).join('') : '<div class="sub">Хүлээгдэж буй бүртгэл алга</div>';
      $('ad-counts').innerHTML = COUNT_T.map(function (t, i) { return '<span>' + t[1] + '</span><span>' + (a[2][i] == null ? '—' : num(a[2][i])) + '</span>'; }).join('');
    });
  }
  $('ad-pending').onclick = function (e) {
    if (e.target.tagName !== 'BUTTON') return;
    var row = e.target.closest('.row'), person = row.querySelector('select').value;
    if (!person) { row.querySelector('select').focus(); return; }
    e.target.disabled = true;
    sb.rpc('admin_link_user', { p_auth_user: row.dataset.u, p_person: person }).then(function (r) { if (r.error) { e.target.disabled = false; alert(errText(r.error)); } else loadAdmin(); });
  };

  /* ── хуучин системээс дата оруулах ── */
  $('im-file').onchange = function () {
    var f = this.files[0], out = $('im-out'); if (!f) return;
    out.innerHTML = '<div class="sub">Файлыг уншиж байна…</div>';
    f.text().then(function (txt) {
      var R = window.mtTransform(JSON.parse(txt), ctx.tenant_id, ctx.orgs[0].org_id);
      var total = R.tables.reduce(function (s, t) { return s + t[1].length; }, 0);
      out.innerHTML = '<div class="kv" style="margin-top:8px"><span>Адуу</span><span>' + num(R.counts.horses) + '</span><span>Эзэн</span><span>' + num(R.counts.owners) + '</span><span>Үзлэг</span><span>' + num(R.counts.clinic_exams) + '</span><span>Үзлэгийн нийт дүн</span><span>' + num(R.totalAmount) + ' ₮</span><span>Нийт мөр</span><span>' + num(total) + '</span></div><div class="bar"><i id="im-bar"></i></div><div class="sub" id="im-st"></div><button class="btn" id="im-go" style="width:100%;margin-top:6px">Оруулж эхлэх</button>';
      $('im-go').onclick = function () { this.disabled = true; $('im-file').disabled = true; runImport(R, total); };
    }).catch(function (e) { out.innerHTML = '<div class="msg">Файл танигдсангүй: ' + esc(e.message) + '</div>'; });
  };
  function runImport(R, total) {
    var batches = [];
    R.tables.forEach(function (t) {
      var cur = [], size = 0;
      t[1].forEach(function (row) { var s = JSON.stringify(row).length; if (cur.length >= 200 || (cur.length && size + s > 250000)) { batches.push([t[0], cur]); cur = []; size = 0; } cur.push(row); size += s; });
      if (cur.length) batches.push([t[0], cur]);
    });
    var i = 0, done = 0, st = $('im-st');
    function fail(m) { st.innerHTML = '<span class="badc">Зогслоо: ' + esc(m) + '</span> — дахин оруулахад давхардахгүй.'; $('im-go').disabled = false; $('im-file').disabled = false; }
    function next(tries) {
      if (i >= batches.length) return finish();
      var b = batches[i];
      sb.rpc('admin_import_batch', { p_table: b[0], p_rows: b[1] }).then(function (r) {
        if (r.error) { if (tries < 2 && !r.error.code) return setTimeout(function () { next(tries + 1); }, 1500); return fail(b[0] + ': ' + errText(r.error)); }
        done += b[1].length; i++; $('im-bar').style.width = (100 * done / total).toFixed(1) + '%'; st.textContent = num(done) + ' / ' + num(total) + ' мөр'; next(0);
      }, function (e) { if (tries < 2) setTimeout(function () { next(tries + 1); }, 1500); else fail(errText(e)); });
    }
    function finish() {
      counts().then(function (c) {
        var want = { horses: R.counts.horses, owners: R.counts.owners, clinic_exams: R.counts.clinic_exams, clinic_exam_services: R.counts.clinic_exam_services, clinic_exam_meds: R.counts.clinic_exam_meds };
        var bad = 0, html = COUNT_T.filter(function (t) { return want[t[0]] != null; }).map(function (t) { var got = c[COUNT_T.indexOf(t)], ok = got === want[t[0]]; if (!ok) bad++; return '<span>' + t[1] + '</span><span class="' + (ok ? 'good' : 'badc') + '">' + num(got) + ' / ' + num(want[t[0]]) + (ok ? ' ✓' : ' ✗') + '</span>'; }).join('');
        st.innerHTML = '<b class="' + (bad ? 'badc' : 'good') + '">' + (bad ? 'Тоо зөрж байна — шалгах хэрэгтэй' : 'Дууслаа. Тоо бүгд таарч байна.') + '</b><div class="kv" style="margin-top:6px">' + html + '</div>';
        $('im-file').disabled = false; loadAdmin();
      });
    }
    next(0);
  }

  /* ── эхлэл ── */
  sb.auth.getSession().then(function (r) { if (r.data && r.data.session) enter(r.data.session); else show('s-login'); }, function () { show('s-login'); });
})();
