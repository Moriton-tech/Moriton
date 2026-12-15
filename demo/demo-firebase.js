// ============================================================
// 🧪 МОРЬТОН — ТУРШИЛТЫН (DEMO) ХУВИЛБАР
// Жинхэнэ Firebase-ийн оронд хөтөч дотор ажилладаг хуурамч сан.
// firebase.js-ийн window.__fb* API-г яг адилхан хэлбэрээр орлоно.
// Бүх өгөгдөл ЗОХИОМОЛ. Өөрчлөлт зөвхөн энэ хөтөчид хадгалагдана.
// ============================================================
(function () {
  'use strict';
  var DB_KEY = 'mtdemo_db_v1';
  // ── 🔒 Хадгалах санг тусгаарлах ──
  // Туршилтын хувилбар жинхэнэ системтэй нэг домэйн дээр байрлаж болох тул
  // localStorage/sessionStorage-ийн бүх түлхүүрийг «mtdemo__» угтвартай болгоно.
  // Ингэснээр туршилт жинхэнэ системийн кэш, нэвтрэлт, хадгалагдаагүй бичлэгт ХЭЗЭЭ Ч хүрэхгүй.
  var PFX = 'mtdemo__';
  try {
    var SP = Storage.prototype, _g = SP.getItem, _s = SP.setItem, _r = SP.removeItem;
    SP.getItem = function (k) { return _g.call(this, PFX + k); };
    SP.setItem = function (k, v) { return _s.call(this, PFX + k, v); };
    SP.removeItem = function (k) { return _r.call(this, PFX + k); };
    SP.clear = function () { var ks = []; for (var i = 0; i < this.length; i++) { var k = Storage.prototype.key.call(this, i); if (k && k.indexOf(PFX) === 0) ks.push(k); } var self = this; ks.forEach(function (k) { _r.call(self, k); }); };
  } catch (e) {}
  function demoKeys() { var out = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PFX) === 0) out.push(k.slice(PFX.length)); } } catch (e) {} return out; }


  // ── alert/confirm/prompt: sandbox дотор ажиллахгүй тул орлуулна ──
  try {
    window.alert = function (m) { try { if (typeof toast === 'function') toast(String(m).slice(0, 200), 'ok'); else console.log(m); } catch (e) {} };
    window.confirm = function () { return true; };
    window.prompt = function (m, d) { return d == null ? '' : d; };
  } catch (e) {}

  // ── Сан ачаалах ──
  var store = null;
  try { var raw = localStorage.getItem(DB_KEY); if (raw) store = JSON.parse(raw); } catch (e) {}
  if (!store || !store.__v) {
    // Шинэ эхлэл: апп-ын хуучин кэшийг цэвэрлэнэ
    try { demoKeys().forEach(function (k) { if (k.indexOf('mt_') === 0) localStorage.removeItem(k); }); } catch (e) {}
    store = window.__demoSeed();
    store.__v = 1;
  }
  var saveTimer = null;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { try { localStorage.setItem(DB_KEY, JSON.stringify(store)); } catch (e) {} }, 300);
  }
  persist();
  function col(name) { if (!store[name]) store[name] = {}; return store[name]; }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }

  // ── Шүүлт ──
  function cmp(a, op, b) {
    switch (op) {
      case '==': return a === b;
      case '!=': return a !== b;
      case '>=': return a >= b;
      case '<=': return a <= b;
      case '>': return a > b;
      case '<': return a < b;
      case 'in': return Array.isArray(b) && b.indexOf(a) >= 0;
      case 'array-contains': return Array.isArray(a) && a.indexOf(b) >= 0;
      default: return true;
    }
  }
  function runQuery(name, spec) {
    var docs = Object.keys(col(name)).map(function (id) { return { id: id, data: col(name)[id] }; });
    (spec.where || []).forEach(function (w) {
      docs = docs.filter(function (d) {
        var v = d.data[w[0]];
        if (w[1] === '!=' && v === undefined) return false; // Firestore: талбаргүйг != буцаахгүй
        if (v === undefined && w[1] !== '!=') return false;
        return cmp(v, w[1], w[2]);
      });
    });
    if (spec.orderField) {
      var f = spec.orderField, dir = spec.dir === 'asc' ? 1 : -1;
      docs.sort(function (a, b) { var x = a.data[f] || 0, y = b.data[f] || 0; return x < y ? -dir : x > y ? dir : 0; });
    }
    if (spec.limitN) docs = docs.slice(0, spec.limitN);
    return docs;
  }

  // ── Reference ба snapshot ──
  function DocRef(c, id) { this.col = c; this.id = String(id); this.__ref = true; }
  function DocSnap(c, id) {
    var d = col(c)[id];
    return { id: id, exists: function () { return d !== undefined; }, data: function () { return clone(d); } };
  }

  // ── Сонсогчид ──
  var colListeners = []; // {name, spec, cb, ids:Set}
  var docListeners = []; // {col, id, cb}
  function notify(c, id) {
    colListeners.forEach(function (L) {
      if (L.name !== c) return;
      var now = runQuery(c, L.spec);
      var nowIds = now.map(function (d) { return d.id; });
      var inNow = nowIds.indexOf(id) >= 0, inBefore = L.ids.has(id);
      var ch = null;
      if (inNow) ch = { type: inBefore ? 'modified' : 'added', docId: id, data: clone(col(c)[id]) };
      else if (inBefore) ch = { type: 'removed', docId: id, data: {} };
      L.ids = new Set(nowIds);
      if (ch) setTimeout(function () { try { L.cb([ch], nowIds, false, false, false); } catch (e) { console.error(e); } }, 0);
    });
    docListeners.forEach(function (L) {
      if (L.col === c && L.id === id) setTimeout(function () { try { L.cb(DocSnap(c, id)); } catch (e) { console.error(e); } }, 0);
    });
  }

  window.__fbColDoc = function (c, id) { return new DocRef(c, id); };
  window.__fbDocFor = function (k) { return new DocRef('clinic', k); };
  window.__fbCol = function (c) { return { col: c }; };
  window.__fbSetDoc = function (ref, data) {
    col(ref.col)[ref.id] = clone(data);
    persist(); notify(ref.col, ref.id);
    return Promise.resolve();
  };
  window.__fbGetDoc = function (ref) { return Promise.resolve(DocSnap(ref.col, ref.id)); };
  window.__fbDeleteDoc = function (ref) {
    delete col(ref.col)[ref.id];
    persist(); notify(ref.col, ref.id);
    return Promise.resolve();
  };
  window.__fbColQuery = function (c) {
    return Promise.resolve(Object.keys(col(c)).map(function (id) { var s = DocSnap(c, id); return { id: id, data: s.data }; }));
  };
  window.__fbColListen = function (c, cb, onErr, opts) {
    var spec = { where: opts && opts.where, orderField: opts && opts.limitN ? opts.orderField : null, limitN: opts && opts.orderField ? opts.limitN : null };
    var docs = runQuery(c, spec);
    var L = { name: c, spec: spec, cb: cb, ids: new Set(docs.map(function (d) { return d.id; })) };
    colListeners.push(L);
    setTimeout(function () {
      try { if (window.__fbNoteConn) window.__fbNoteConn(false); } catch (e) {}
      var changes = docs.map(function (d) { return { type: 'added', docId: d.id, data: clone(d.data) }; });
      try { cb(changes, docs.map(function (d) { return d.id; }), true, false, true); } catch (e) { console.error('[demo] listen', c, e); }
    }, 0);
    return function () { colListeners = colListeners.filter(function (x) { return x !== L; }); };
  };
  window.__fbQuery = function (c, whereArr, opts) {
    var docs = runQuery(c, { where: whereArr, orderField: opts && opts.orderField, dir: opts && opts.dir, limitN: opts && opts.limitN });
    return Promise.resolve({ docs: docs.map(function (d) { return clone(d.data); }), fromCache: false });
  };
  window.__fbDocIfExists = function (c, id) { var d = col(c)[id]; return Promise.resolve(d === undefined ? null : clone(d)); };
  window.__fbDocListen = function (ref, cb) {
    var L = { col: ref.col, id: ref.id, cb: cb };
    docListeners.push(L);
    setTimeout(function () { try { cb(DocSnap(ref.col, ref.id)); } catch (e) { console.error(e); } }, 0);
    return function () { docListeners = docListeners.filter(function (x) { return x !== L; }); };
  };
  window.__fbOnSnapshot = function (ref, cb) { return window.__fbDocListen(ref, cb); };
  window.__fbEnsureAuth = function () { return Promise.resolve('demo-user'); };
  window.__fbTokenCheck = function () { return Promise.resolve({ ok: true, expires: 'demo' }); };
  // Зураг: Storage биш, data URL-ыг шууд буцаана (хөтөчид л үлдэнэ)
  window.__fbUploadImage = function (path, dataUrl) { return Promise.resolve(dataUrl); };
  window.__fbDeleteImageByUrl = function () { return Promise.resolve(); };
  window.__fbDeletePath = function () { return Promise.resolve(); };
  window.__fbAuthInfo = function () { return { ready: !!window.__fbReady, uid: 'demo-user', anonymous: true, bucket: '(туршилт — хөтөч дотор)', projectId: 'moriton-demo', online: true }; };
  window.__fbPersistenceCheck = function () { return Promise.resolve({ ok: true, detail: 'Туршилтын сан (хөтөч дотор)' }); };
  window.__fbResetCache = function () { return Promise.resolve(); };
  window.__fbDeviceId = 'demo-' + Math.random().toString(36).slice(2, 7);

  // ── Туршилтын датаг анхны байдалд нь буцаах ──
  window.__demoReset = function () {
    try { localStorage.removeItem(DB_KEY); demoKeys().forEach(function (k) { if (k.indexOf('mt_') === 0) localStorage.removeItem(k); }); } catch (e) {}
    location.reload();
  };

  // Бүх classic script ачаалагдсаны дараа «бэлэн» гэж зарлана (жинхэнэ module-тай ижил дараалал)
  function ready() { window.__fbReady = true; window.dispatchEvent(new Event('firebase-ready')); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else setTimeout(ready, 0);
})();
