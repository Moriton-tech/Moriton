// ============================================================
// 🧪 ТУРШИЛТЫН ЗОХИОМОЛ ДАТА — бодит хүн, адуу, эзэн БИШ.
// Огноонууд өнөөдрөөс хамааран үүсдэг тул демо хэзээ ч хуучрахгүй.
// ============================================================
window.__demoSeed = function () {
  'use strict';
  var seed = 20261215;
  function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function rint(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
  function ds(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2); }
  var today = new Date(); today.setHours(12, 0, 0, 0);
  function dayOff(n) { var d = new Date(today); d.setDate(d.getDate() - n); return d; }
  var idc = 0; function id(p) { idc++; return p + Date.now().toString(36) + pad(idc, 4); }
  var PW = '20de2b773c7cb3f7d41375824efc7eb4383b48cc638cd77ef0fa12c4d6875130'; // «1234»

  var DB = { horses: {}, waiting: {}, exams: {}, fins: {}, inps: {}, labs: {}, doctors: {}, users: {}, staff: {}, logs: {}, deletedExams: {}, trips: {}, clinic_config: {} };

  // ── Эмч нар ──
  var DOCS = [
    { name: 'Б.Тэмүүлэн', role: 'Ахлах эмч' },
    { name: 'Д.Энхжин', role: 'Ахлах эмч' },
    { name: 'Г.Батцэцэг', role: 'Малын их эмч' },
    { name: 'О.Мөнх-Эрдэнэ', role: 'Малын их эмч' },
    { name: 'С.Номин', role: 'Малын их эмч' },
    { name: 'Ц.Анударь', role: 'Дадлагажигч' }
  ].map(function (d) { d.id = id('d'); d.exams = 0; d.rev = 0; d.ms = Date.now(); return d; });
  DOCS.forEach(function (d) { DB.doctors[d.id] = d; });

  // ── Хэрэглэгчид (бүгдийн нууц үг 1234) ──
  var USERS = [
    { name: 'Админ', role: 'Админ' },
    { name: 'Э.Ганзориг', role: 'Менежер' },
    { name: 'Н.Сарантуяа', role: 'Бүртгэлийн ажилтан' },
    { name: 'Х.Оюунаа', role: 'Санхүү' },
    { name: 'Т.Дэлгэр', role: 'Эмийн санч' }
  ].concat(DOCS.map(function (d) { return { name: d.name, role: d.role }; }));
  var RP = {
    'Ахлах эмч': ['dashboard','register','waiting','exam','inpatient','planned','lab','review','pharmacy','timesheet','finance','kpi','history','report'],
    'Малын их эмч': ['dashboard','register','waiting','exam','inpatient','lab','history'],
    'Дадлагажигч': ['dashboard','waiting','exam','inpatient','lab','history'],
    'Бүртгэлийн ажилтан': ['dashboard','register','waiting','planned','history'],
    'Санхүү': ['dashboard','finance','timesheet','history','report'],
    'Эмийн санч': ['dashboard','pharmacy','inpatient'],
    'Менежер': ['dashboard','inpatient','review','pharmacy','breeding','timesheet','finance','kpi','history','report'],
    'Админ': ['dashboard','register','waiting','exam','inpatient','planned','lab','review','pharmacy','timesheet','finance','kpi','history','report','admin']
  };
  USERS.forEach(function (u) {
    u.pages = RP[u.role].slice();
    u.pwHash = PW; u.labEdit = ['Админ', 'Ахлах эмч', 'Малын их эмч'].indexOf(u.role) >= 0;
    u.dxApprove = u.role === 'Ахлах эмч'; u.editData = ['Админ', 'Ахлах эмч', 'Менежер'].indexOf(u.role) >= 0;
    u.ms = Date.now(); u._updatedAt = 1;
    DB.users[u.name] = u;
  });

  // ── Үйлчилгээний үнэ ──
  var PRICES = {
    'Эмчийн үзлэг, оношилгоо': 30000, 'Шүд засах /аранга авах/': 80000, 'ЭХО Дотор': 60000, 'ЭХО Хөл': 60000,
    'ЭХО Ороо тодорхойлох': 40000, 'ЭХО Хээл шалгах': 40000, 'Рентген оношилгоо': 90000, 'ЭХО+Рентген оношилгоо': 130000,
    'Ходоодны дуран оношилгоо': 250000, 'Хамрын хөндий, залгиурын дуран': 150000, 'Утлага': 25000, 'Зонд тавих +liquid': 70000,
    'Ходоод угаах': 90000, 'Туурай, гахай засах урд 2 хөл': 50000, 'Туурай, гахай засах 4 хөл': 90000, 'Тариа тарих': 10000,
    'Дусал шингэн хийх': 60000, 'Боолт солих /+материал/': 35000, 'Хүйтэн боолт': 20000, 'Үений тариа /+кеналог/': 180000,
    'Эсийн эмчилгээ PRP': 450000, 'Шинжилгээ Биохими': 65000, 'Шинжилгээ Нийлүүлэг': 45000, 'Шинжилгээ Цагаан эс тоолох': 35000,
    'Шинжилгээ Хачиг': 40000, 'Дуудлага Ойрын /500м дотор/': 30000, 'Дуудлага Дунд 20км': 80000, 'Дуудлага Дунд 50км': 150000,
    'Түгжрэл колик 1-2 цаг': 180000, 'Түгжрэл колик 2-4 цаг': 300000, 'Шарх цэвэрлэх жижиг': 40000, 'Шарх цэвэрлэх дунд': 70000,
    'Шарх оёх жижиг 10см': 90000, 'Шарх оёх дунд 15см+': 150000, 'Буглаа нээх жижиг': 60000, 'Ивэрхий оёх Унага': 400000,
    'Хөнгөлөх': 350000, 'Колик мэс засал': 3500000, 'Байрлах адуу': 50000, 'Унтуулах /+хөдөөлүүлөх/': 120000
  };

  // ── Эмийн каталог ──
  var MEDS = [
    ['Baytril 100 ml', 'мл', 900], ['Depocillin 100ml', 'мл', 700], ['Gentamycin 100 ml', 'мл', 650], ['Ketoprofen 100 ml', 'мл', 1100],
    ['Fortis/flunixin/', 'мл', 1300], ['Dexaroide 50ml', 'мл', 1200], ['Calcium 500 ml', 'мл', 60], ['Hartmanh 500 ml', 'мл', 30],
    ['Metacam 10 ml', 'мл', 2500], ['Oxytetraciclin 200 la задгай', 'мл', 800], ['Hemo plus-100ml', 'мл', 750], ['Han-Tophan 100 ml', 'мл', 600],
    ['Opticure нүдний тос', 'ш', 18000], ['Aluspray цацлага', 'ш', 32000], ['Hepatrtion 600 mg', 'ш', 9000], ['Catheter', 'ш', 12000]
  ];
  var medCatalog = MEDS.map(function (m) { return { id: id('m'), name: m[0], unit: m[1], price: m[2], note: '', ms: Date.now() }; });

  // ── Нэр, газар ──
  var COATS = ['Хээр', 'Зээрд', 'Хул', 'Халзан хээр', 'Саарал', 'Буурал', 'Хонгор', 'Цавьдар', 'Хар', 'Шарга', 'Алаг', 'Бор', 'Улаан халзан', 'Хүрэн', 'Цагаан', 'Цоохор', 'Хээр халзан', 'Хул хашин'];
  var AGE = ['Даага', 'Шүдлэн', 'Хязаалан', 'Соёолон', 'Их нас', 'Унага'];
  var BREEDS = ['Монгол', 'Монгол', 'Монгол', 'Эрлийз', 'Цэвэр цусан', 'Араб эрлийз', 'Ахалтеке'];
  var LN = ['Батболд', 'Ганбаатар', 'Должинсүрэн', 'Мөнхбат', 'Сүхбат', 'Эрдэнэбат', 'Түвшинжаргал', 'Отгонбаяр', 'Пүрэвдорж', 'Цогтбаяр', 'Нямдаваа', 'Алтангэрэл', 'Баярсайхан', 'Жаргалсайхан', 'Энхтөр', 'Ганзолбоо', 'Дашдондог', 'Чинзориг', 'Хишигбаяр', 'Мягмарсүрэн', 'Лхагвасүрэн', 'Төмөрбаатар', 'Сэргэлэн', 'Бат-Очир'];
  var INI = 'АБГДЭЖЗЛМНОПРСТУХЦЧШ';
  var PROV = [['Төв', ['Зуунмод', 'Эрдэнэ', 'Баянчандмань', 'Лүн', 'Алтанбулаг']], ['Улаанбаатар', ['Хан-Уул', 'Налайх', 'Сонгинохайрхан', 'Баянзүрх']], ['Хэнтий', ['Хэрлэн', 'Мөрөн', 'Галшар', 'Дархан']], ['Сүхбаатар', ['Баруун-Урт', 'Асгат', 'Түмэнцогт']], ['Дундговь', ['Сайнцагаан', 'Луус']], ['Өвөрхангай', ['Арвайхээр', 'Хужирт']], ['Булган', ['Булган', 'Рашаант']]];
  var BREED_OWNER = 'Талын Үржүүлэг ХХК';
  var owners = [];
  for (var i = 0; i < 55; i++) {
    var pr = pick(PROV);
    owners.push({ name: INI[rint(0, INI.length - 1)] + '.' + pick(LN), phone: pick(['99', '88', '95', '91', '80']) + pad(rint(100000, 999999), 6), province: pr[0], soum: pick(pr[1]) });
  }
  owners.push({ name: BREED_OWNER, phone: '70110022', province: 'Төв', soum: 'Эрдэнэ' });

  // ── Онош, тохирох үйлчилгээ, эм ──
  var CASES = [
    { dx: 'Колик (хий дүүрэлт)', sym: ['Гавлай', 'Хоолны дур муудах'], svc: ['Эмчийн үзлэг, оношилгоо', 'Зонд тавих +liquid', 'Дусал шингэн хийх'], meds: ['Fortis/flunixin/', 'Hartmanh 500 ml'], an: 'Өглөөнөөс хойш хэвтэж босоод, хэвлийгээ хараад байна' },
    { dx: 'Түгжрэлийн колик', sym: ['Бөглөрөл', 'Гавлай'], svc: ['Эмчийн үзлэг, оношилгоо', 'Түгжрэл колик 1-2 цаг', 'Дусал шингэн хийх'], meds: ['Fortis/flunixin/', 'Calcium 500 ml'], an: '2 хоног баасгүй, идэш тасарсан' },
    { dx: 'Шөрмөсний үрэвсэл (урд баруун)', sym: ['Тахир'], svc: ['Эмчийн үзлэг, оношилгоо', 'ЭХО Хөл', 'Хүйтэн боолт'], meds: ['Ketoprofen 100 ml'], an: 'Уралдааны дараа урд хөлөө хэлтгий гишгэж байна' },
    { dx: 'Туурайн буглаа', sym: ['Тахир', 'Халуурах'], svc: ['Эмчийн үзлэг, оношилгоо', 'Буглаа нээх жижиг', 'Боолт солих /+материал/'], meds: ['Depocillin 100ml', 'Aluspray цацлага'], an: 'Хойд зүүн хөлөө газардуулахгүй байна' },
    { dx: 'Амьсгалын замын үрэвсэл', sym: ['Халуурах', 'Хоолны дур муудах'], svc: ['Эмчийн үзлэг, оношилгоо', 'Шинжилгээ Цагаан эс тоолох', 'Тариа тарих'], meds: ['Baytril 100 ml', 'Dexaroide 50ml'], an: 'Ханиалгаж, хамраас шүүрэл гарч байна' },
    { dx: 'Шүдний гажиг (аранга)', sym: ['Тураалт', 'Хоолны дур муудах'], svc: ['Эмчийн үзлэг, оношилгоо', 'Шүд засах /аранга авах/', 'Унтуулах /+хөдөөлүүлөх/'], meds: ['Metacam 10 ml'], an: 'Идэхдээ өвсөө унагаад, турж байна' },
    { dx: 'Шарх (хашааны утас)', sym: ['Шарх'], svc: ['Эмчийн үзлэг, оношилгоо', 'Шарх цэвэрлэх дунд', 'Шарх оёх жижиг 10см'], meds: ['Depocillin 100ml', 'Aluspray цацлага'], an: 'Утсанд орооцолдож шилбээ гэмтээсэн' },
    { dx: 'Үений үрэвсэл (шагай)', sym: ['Тахир'], svc: ['Эмчийн үзлэг, оношилгоо', 'Рентген оношилгоо', 'Үений тариа /+кеналог/'], meds: ['Ketoprofen 100 ml'], an: 'Хэдэн долоо хоног доголж байна' },
    { dx: 'Цус багадалт, ядаргаа', sym: ['Тураалт', 'Чичрэлт'], svc: ['Эмчийн үзлэг, оношилгоо', 'Шинжилгээ Биохими', 'Дусал шингэн хийх'], meds: ['Hemo plus-100ml', 'Han-Tophan 100 ml'], an: 'Бэлтгэлийн үед хурдан ядардаг' },
    { dx: 'Хачигт өртсөн', sym: ['Халуурах', 'Зулгарах'], svc: ['Эмчийн үзлэг, оношилгоо', 'Шинжилгээ Хачиг', 'Тариа тарих'], meds: ['Oxytetraciclin 200 la задгай'], an: 'Халуурч, хачиг олон байна' },
    { dx: 'Нүдний үрэвсэл', sym: ['Зулгарах'], svc: ['Эмчийн үзлэг, оношилгоо', 'Тариа тарих'], meds: ['Opticure нүдний тос', 'Dexaroide 50ml'], an: 'Нүд нь нулимстай, хавдсан' },
    { dx: 'Туурай засвар (урьдчилан сэргийлэх)', sym: [], svc: ['Эмчийн үзлэг, оношилгоо', 'Туурай, гахай засах 4 хөл'], meds: [], an: 'Уралдааны өмнөх бэлтгэл' },
    { dx: 'Хээл шалгалт — хээлтэй', sym: [], svc: ['ЭХО Хээл шалгах'], meds: [], an: 'Гүүний хээл шалгуулах' },
    { dx: 'Ходоодны шарх', sym: ['Хоолны дур муудах', 'Тураалт'], svc: ['Эмчийн үзлэг, оношилгоо', 'Ходоодны дуран оношилгоо'], meds: ['Hepatrtion 600 mg'], an: 'Идэш муу, ааш муутай болсон' }
  ];

  // ── Адуу ──
  var horses = [];
  for (i = 0; i < 140; i++) {
    var o = i < 8 ? owners[owners.length - 1] : pick(owners);
    var regDay = rint(0, 115);
    var h = {
      id: id('h'), name: pick(COATS) + (rnd() < 0.35 ? ' ' + pick(['азарга', 'морь', 'гүү']) : ''), owner: o.name, phone: o.phone, phone2: '',
      iabd: 'ИА-' + pad(rint(1000, 9999), 4), age: pick(AGE), breed: pick(BREEDS), mark: rnd() < 0.3 ? pick(['Зүүн гуянд тамгатай', 'Магнайд цагаан толботой', 'Баруун чихэнд тэмдэгтэй']) : '',
      province: o.province, soum: o.soum, date: ds(dayOff(regDay)), extra: '', createdAt: dayOff(regDay).getTime(), ms: dayOff(regDay).getTime()
    };
    if (o.name === BREED_OWNER) h.breeding = true;
    horses.push(h); DB.horses[h.id] = h;
  }

  // ── Үзлэг + санхүү (сүүлийн ~110 хоног) ──
  var examNo = 1000;
  var exams = [];
  var METHODS = ['бэлэн', 'карт', 'QPay', 'дансаар'];
  function svcList(names) { return names.map(function (n) { return { name: n, price: PRICES[n] || 30000 }; }); }
  function medList(names) { return names.map(function (n) { return { name: n, note: pick(['Өдөрт 1 удаа 5 хоног', 'Нэг удаа', 'Өдөрт 2 удаа 3 хоног', '10 мл булчинд']) }; }); }
  for (var day = 110; day >= 0; day--) {
    var d = dayOff(day);
    var n = day === 0 ? 3 : (d.getDay() === 0 ? rint(0, 2) : rint(1, 5));
    for (var k = 0; k < n; k++) {
      var hh = pick(horses), c = pick(CASES), doc = pick(DOCS.slice(0, 5));
      var asst = rnd() < 0.35 ? pick(DOCS.filter(function (x) { return x !== doc; })) : null;
      var hr = rint(9, 18), mi = rint(0, 59);
      var t = new Date(d); t.setHours(hr, mi, 0, 0);
      if (day === 0) { t = new Date(Date.now() - (k + 1) * 50 * 60000); d = new Date(t); hr = t.getHours(); mi = t.getMinutes(); }
      var services = svcList(c.svc), total = services.reduce(function (a, s) { return a + s.price; }, 0);
      examNo++;
      var senior = doc.role === 'Ахлах эмч' || (asst && asst.role === 'Ахлах эмч');
      var approver = senior ? (doc.role === 'Ахлах эмч' ? doc.name : asst.name) : pick(DOCS.slice(0, 2)).name;
      var e = {
        id: id('e'), horseId: hh.id, horse: hh.name, owner: hh.owner, phone: hh.phone,
        docId: doc.id, docName: doc.name, assistDocId: asst ? asst.id : '', assistDocName: asst ? asst.name : '',
        date: ds(d), time: pad(hr, 2) + ':' + pad(mi, 2), examNum: pad(examNo, 6),
        diagnosis: c.dx, note: pick(['Дахин үзлэгт 7 хоногийн дараа ирэх', 'Хоол, усыг хязгаарлах', 'Амраах, хөдөлгөөн хязгаарлах', '']),
        services: services, meds: medList(c.meds), symptoms: c.sym.join(', '), anamnesis: c.an,
        temp: (37.4 + rnd() * 1.8).toFixed(1), pulse: String(rint(32, 60)), resp: String(rint(10, 24)), wt: String(rint(320, 480)),
        province: hh.province, soum: hh.soum, images: [], amount: total,
        regMs: t.getTime() - rint(10, 40) * 60000, doneMs: t.getTime() + rint(20, 70) * 60000, ms: t.getTime(),
        dxStatus: (day < 4 && !senior && rnd() < 0.7) ? 'pending' : 'approved',
        dxApprovedBy: approver, dxApprovedMs: t.getTime() + 3600000, dxAuto: senior
      };
      if (e.dxStatus === 'pending') { delete e.dxApprovedBy; delete e.dxApprovedMs; e.dxSubmittedMs = t.getTime(); }
      e.durationMin = Math.round((e.doneMs - e.regMs) / 60000);
      e.dxHistory = [{ ms: t.getTime(), by: doc.name, action: senior ? 'auto' : 'submit', text: c.dx }];
      exams.push(e); DB.exams[e.id] = e;
      doc.exams++; doc.rev += total;
      // санхүү
      var paidState = day > 20 ? (rnd() < 0.9 ? 'paid' : rnd() < 0.5 ? 'part' : 'open') : (rnd() < 0.6 ? 'paid' : rnd() < 0.5 ? 'part' : 'open');
      var pays = [];
      var m = pick(METHODS);
      if (paidState === 'paid') pays.push({ amount: total, method: m, date: ds(d), ms: t.getTime() + 5400000 });
      if (paidState === 'part') pays.push({ amount: Math.round(total * 0.5 / 1000) * 1000, method: m, date: ds(d), ms: t.getTime() + 5400000 });
      var f = {
        id: id('f'), examId: e.id, examNum: e.examNum, horse: e.horse, owner: e.owner, phone: e.phone, docName: e.docName,
        amount: total, services: c.svc.join(', '), paid: paidState === 'paid', method: paidState === 'open' ? '' : m,
        date: e.date, paidDate: paidState === 'paid' ? e.date : '', paidMs: paidState === 'paid' ? t.getTime() + 5400000 : 0, payments: pays, ms: t.getTime()
      };
      DB.fins[f.id] = f;
      // шинжилгээ
      c.svc.forEach(function (sn) {
        if (sn.indexOf('Шинжилгээ') !== 0) return;
        var st = day > 5 ? 'done' : pick(['ordered', 'collected', 'sent', 'received']);
        var hist = [{ status: 'ordered', ms: t.getTime(), user: doc.name, note: 'Үзлэгээс автоматаар үүссэн' }];
        if (st !== 'ordered') hist.push({ status: 'collected', ms: t.getTime() + 1800000, user: doc.name });
        if (st === 'sent' || st === 'received' || st === 'done') hist.push({ status: 'sent', ms: t.getTime() + 7200000, user: 'Н.Сарантуяа' });
        if (st === 'received' || st === 'done') hist.push({ status: 'received', ms: t.getTime() + 86400000, user: 'Н.Сарантуяа' });
        if (st === 'done') hist.push({ status: 'done', ms: t.getTime() + 2 * 86400000, user: doc.name });
        var lb = { id: id('l'), examId: e.id, examNum: e.examNum, horseId: hh.id, horse: hh.name, owner: hh.owner, phone: hh.phone, docId: doc.id, docName: doc.name,
          service: sn, price: PRICES[sn] || 40000, diagnosis: c.dx, date: e.date, status: st, history: hist, results: [],
          resultNote: st === 'done' ? pick(['Хэвийн хэмжээнд', 'Цагаан эс бага зэрэг өндөр', 'Элэгний ферментүүд өндөр', 'Сөрөг']) : '',
          orderedMs: t.getTime(), doneMs: st === 'done' ? t.getTime() + 2 * 86400000 : 0, ms: t.getTime() };
        DB.labs[lb.id] = lb;
      });
    }
  }

  // ── Байрлан эмчлүүлэх ──
  var LOCS = ['Зүчээ 1', 'Зүчээ 2', 'Зүчээ 3', 'Зүчээ 4', 'Зүчээ 5', 'Нарлагаа 1', 'Нарлагаа 2', 'Нарлагаа 3', 'Нарлагаа 4'];
  var inpCases = [
    { dx: 'Колик мэс заслын дараах ажиглалт', days: 6, active: true },
    { dx: 'Шөрмөсний урагдал', days: 4, active: true },
    { dx: 'Туурайн буглаа', days: 3, active: true },
    { dx: 'Амьсгалын замын үрэвсэл', days: 2, active: true },
    { dx: 'Хачигт өртсөн', days: 1, active: true },
    { dx: 'Түгжрэлийн колик', days: 5, active: false, ago: 14 },
    { dx: 'Шарх (хашааны утас)', days: 7, active: false, ago: 30 },
    { dx: 'Цус багадалт, ядаргаа', days: 4, active: false, ago: 45 }
  ];
  inpCases.forEach(function (ic, idx) {
    var hh = horses[idx === 1 ? 2 : 10 + idx * 7], doc = DOCS[idx % 5];
    var start = dayOff((ic.ago || 0) + ic.days);
    var logs = [];
    for (var dd = 0; dd < ic.days; dd++) {
      var ld = new Date(start); ld.setDate(ld.getDate() + dd);
      var lsvc = [{ name: 'Тариа тарих', price: 10000 }].concat(dd % 2 ? [{ name: 'Боолт солих /+материал/', price: 35000 }] : []);
      var lmeds = [{ name: 'Depocillin 100ml', note: '20 мл', price: 14000, qty: 20, unit: 'мл', unitPrice: 700 }];
      logs.push({ id: id('g'), date: ds(ld), slot: pick(['Өглөө', 'Орой']), docId: doc.id, docName: doc.name, diagnosis: '', note: pick(['Биеийн байдал тогтвортой', 'Идэш сайжирсан', 'Хаван буурсан', 'Хөдөлгөөн идэвхжсэн']),
        temp: (37.5 + rnd()).toFixed(1), pulse: String(rint(34, 52)), resp: String(rint(10, 18)), wt: '', services: lsvc, meds: lmeds,
        amount: lsvc.reduce(function (a, s) { return a + s.price; }, 0) + 14000, ms: ld.getTime() + 9 * 3600000 });
    }
    var end = new Date(start); end.setDate(end.getDate() + ic.days);
    var inp = { id: id('i'), examId: '', horse: hh.name, horseId: hh.id, owner: hh.owner, phone: hh.phone, diagnosis: ic.dx, examNum: '', docId: doc.id, docName: doc.name,
      location: LOCS[idx % LOCS.length], admittedMs: start.getTime() + 10 * 3600000, admittedDate: ds(start), admittedBy: 'Н.Сарантуяа',
      initialAmount: 30000, services: [{ name: 'Эмчийн үзлэг, оношилгоо', price: 30000 }], meds: [], log: logs, discharged: !ic.active, ms: Date.now(),
      direct: true, anamnesis: 'Шууд хүлээн авсан', prepayments: [], severity: idx === 0 ? 'high' : '' };
    if (hh.owner === BREED_OWNER) inp.breeding = true;
    if (idx === 0) inp.course = [{ id: id('c'), med: 'Baytril 100 ml', dose: 50, unit: 'мл', perDay: 1, days: 5, start: ds(dayOff(4)), note: 'Булчинд', unitPrice: 900, by: doc.name, ms: Date.now() }];
    if (!ic.active) {
      inp.dischargedDate = ds(end); inp.dischargedMs = end.getTime() + 11 * 3600000; inp.dischargedBy = 'Н.Сарантуяа';
      var tot = 30000 + logs.reduce(function (a, l) { return a + l.amount; }, 0) + ic.days * 50000;
      var fi = { id: id('f'), examId: '', examNum: '', horse: hh.name, owner: hh.owner, phone: hh.phone, docName: doc.name, amount: tot,
        services: 'Байрлан эмчилгээ ' + ic.days + ' хоног', paid: true, method: 'дансаар', date: ds(end), paidDate: ds(end), paidMs: end.getTime(),
        payments: [{ amount: tot, method: 'дансаар', date: ds(end), ms: end.getTime() }], ms: end.getTime(), kind: 'inp', inpId: inp.id };
      DB.fins[fi.id] = fi;
    }
    DB.inps[inp.id] = inp;
  });

  // ── Хүлээлт (өнөөдөр ирсэн адуу) ──
  var waitSym = ['Гэнэт доголж эхэлсэн', 'Хоол идэхгүй, гавлай', 'Хамраас цус гарсан', 'Уралдааны өмнөх ерөнхий үзлэг', 'Шарх идээлсэн'];
  waitSym.forEach(function (s, j) {
    var hh = horses[60 + j * 3];
    examNo++;
    var w = { id: id('w'), horseId: hh.id, horse: hh.name, owner: hh.owner, phone: hh.phone, symptoms: s, urgency: j === 1 ? 'Яаралтай' : 'Энгийн',
      examNum: pad(examNo, 6), ms: Date.now() - (5 - j) * 900000, iabd: hh.iabd, age: hh.age, breed: hh.breed, province: hh.province, soum: hh.soum };
    DB.waiting[w.id] = w;
  });

  // ── Төлөвлөгөөт үзлэг (хөдөөгийн явц) ──
  var trip = { id: id('t'), date: ds(dayOff(20)), endDate: ds(dayOff(17)), route: 'Хэнтий, Сүхбаатар', location: 'Хэнтий, Сүхбаатар', province: '', soum: '',
    docIds: [DOCS[0].id, DOCS[2].id, DOCS[3].id], docId: DOCS[0].id, docName: DOCS[0].name, assistDocId: DOCS[2].id, assistName: DOCS[2].name,
    note: 'Намрын төлөвлөгөөт үзлэг', status: 'closed', createdBy: 'Н.Сарантуяа', ms: dayOff(17).getTime() };
  DB.trips[trip.id] = trip;
  var tn = 0;
  for (var td = 0; td < 4; td++) {
    var tdate = dayOff(20 - td);
    for (var q = 0; q < 7; q++) {
      tn++;
      var hh2 = pick(horses), pc = pick([CASES[11], CASES[12], CASES[9], CASES[5]]), pv = td < 2 ? ['Хэнтий', ['Хэрлэн', 'Мөрөн', 'Галшар']] : ['Сүхбаатар', ['Баруун-Урт', 'Асгат']];
      var ps = svcList(pc.svc), ptot = ps.reduce(function (a, s) { return a + s.price; }, 0);
      var pe = { id: id('e'), kind: 'planned', tripId: trip.id, tripLocation: trip.route, horseId: hh2.id, horse: hh2.name, owner: hh2.owner, phone: hh2.phone,
        docId: DOCS[0].id, docName: DOCS[0].name, assistDocId: DOCS[2].id, assistDocName: DOCS[2].name, docIds: trip.docIds,
        date: ds(tdate), time: pad(9 + q, 2) + ':00', examNum: 'ТҮ' + ds(tdate).slice(2).replace(/-/g, '') + '-' + pad(q + 1, 3),
        diagnosis: pc.dx, note: '', services: ps, meds: medList(pc.meds), symptoms: pc.sym.join(', '), anamnesis: pc.an,
        temp: (37.5 + rnd()).toFixed(1), pulse: String(rint(32, 48)), resp: String(rint(10, 18)), wt: '', province: pv[0], soum: pick(pv[1]),
        images: [], amount: ptot, ms: tdate.getTime(), dxStatus: 'approved', dxApprovedBy: DOCS[0].name, dxAuto: true };
      DB.exams[pe.id] = pe;
      var pf = { id: id('f'), examId: pe.id, examNum: pe.examNum, horse: pe.horse, owner: pe.owner, phone: pe.phone, docName: pe.docName, amount: ptot,
        services: pc.svc.join(', '), paid: true, method: 'бэлэн', date: pe.date, paidDate: pe.date, paidMs: tdate.getTime(),
        payments: [{ amount: ptot, method: 'бэлэн', date: pe.date, ms: tdate.getTime() }], ms: tdate.getTime() };
      DB.fins[pf.id] = pf;
    }
  }

  // ── Ажлын хуваарь (энэ ба өмнөх сар) ──
  var sched = {};
  [0, 1].forEach(function (mo) {
    var base = new Date(today.getFullYear(), today.getMonth() - mo, 1);
    var ym = base.getFullYear() + '-' + pad(base.getMonth() + 1, 2);
    sched[ym] = {};
    var days = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    DOCS.forEach(function (dc, di) {
      sched[ym][dc.id] = {};
      for (var x = 1; x <= days; x++) {
        var dstr = ym + '-' + pad(x, 2);
        var r = (x + di) % 6;
        sched[ym][dc.id][dstr] = r === 0 ? 'duty' : r === 5 ? 'off' : 'work';
      }
    });
  });

  var employees = DOCS.map(function (dc, j) { return { id: id('p'), name: dc.name, position: dc.role === 'Дадлагажигч' ? 'Дад / Эмч' : 'Малын их эмч', order: j + 1, active: true, docId: dc.id, startDate: '2024-03-01', ms: Date.now() }; })
    .concat([['Н.Сарантуяа', 'Бүртгэлийн ажилтан'], ['Т.Дэлгэр', 'Эмийн санч'], ['Х.Оюунаа', 'Нягтлан бодогч'], ['Э.Ганзориг', 'Менежер'], ['Б.Ариунбаяр', 'Адуучин'], ['Л.Төгөлдөр', 'Жолооч']]
      .map(function (p, j) { return { id: id('p'), name: p[0], position: p[1], order: 10 + j, active: true, startDate: '2024-03-01', ms: Date.now() }; }));

  DB.clinic_config.main = {
    servicePrices: PRICES, customServices: [], removedServices: [], staffSchedule: sched, labSvcOn: [], labSvcOff: [],
    finPinHash: PW, bonusCfg: null, examNumCfg: { start: 1000, pad: 6, prefix: '', since: '2000-01-01' },
    inpLocations: ['Зүчээ 1', 'Зүчээ 2', 'Зүчээ 3', 'Зүчээ 4', 'Зүчээ 5', 'Нарлагаа 1', 'Нарлагаа 2', 'Нарлагаа 3', 'Нарлагаа 4', 'Нарлагаа 5'],
    customRoles: [], callCfg: null, medCatalog: medCatalog, employees: employees, dailyCfg: null,
    opsCfg: { breed: { dailyFee: 40000, owners: [BREED_OWNER], callReminder: false } },
    _updatedAt: 1, _writer: 'seed'
  };

  // ── Лог ──
  var acts = ['Нэвтэрсэн', 'Морь бүртгэсэн', 'Үзлэг дуусгасан', 'Төлбөр бүртгэсэн', 'Шинжилгээний хариу оруулсан'];
  for (var lg = 0; lg < 40; lg++) {
    var lms = Date.now() - lg * 3 * 3600000, uu = pick(USERS);
    var L = { id: 'log_' + lms + '_' + lg, user_name: uu.name, user_role: uu.role, action: pick(acts), target_id: '', target_name: '', exam_id: '', details: 'Туршилтын бичлэг', log_date: ds(new Date(lms)), log_ms: lms };
    DB.logs[L.id] = L;
  }
  return DB;
};
