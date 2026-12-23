// Демо-сервер: живёт в телефоне, все цифры придуманы. Реальных данных заводов здесь нет.
// Приложение общается с ним только через Backend.*; с настоящей базой
// вместо этого файла работает live.js, экраны те же. Ответы report() повторяют API бота InPulse.

const addDays = (iso, d) => new Date(Date.parse(iso) + d * 864e5).toISOString().slice(0, 10);
const tashkentNow = () => new Date(Date.now() + 5 * 36e5).toISOString();
const TODAY = () => tashkentNow().slice(0, 10);
const m0 = (iso) => iso.slice(0, 8) + "01";
const dim = (iso) => new Date(+iso.slice(0, 4), +iso.slice(5, 7), 0).getDate();

let PLANTS = [{ id: 1, name: "Наноплекс" }, { id: 2, name: "Терраплекс" }];
const plantOf = (id) => PLANTS.find((p) => p.id === +id) ?? { name: "" };
const BRANDS = ["Nanoplex", "Terraplex", "Protecto", "Neo"];
const PRODUCTS = BRANDS.flatMap((b) => [2, 3, 5, 10].map((t) => ({ id: `${b}-${t}`, brand: b, t })));
let productsOf = (plant) => +plant === 1 ? PRODUCTS : PRODUCTS.filter((p) => p.brand === "Terraplex" && p.t < 10);
let MATERIALS = ["Гранулы полистирола", "Антипирен", "Тальк", "Краситель"];
const EXP = { "фура": ["Оплата декларанта", "Склад", "Таможенник", "Весы", "Непредвиденные"], rail: ["Оплата декларанта", "Станция", "Склад", "Логистика", "Разгрузка", "Досмотр", "Непредвиденные"] };
const UTIL = ["свет", "газ", "вода", "связь", "охрана", "вывоз мусора"];
const RATE = 12100; // демо-курс

// Роли: что видит и что вносит. plant — только один завод.
const ROLES = {
  owner: { ru: "Владелец", uz: "Egasi", tabs: ["rw", "pr", "st", "sh", "dn", "dl", "bk", "tm", "fn"], flows: ["price", "pay", "plan", "news"] },
  director: { ru: "Директор", uz: "Direktor", tabs: ["pr", "st", "sh", "dn", "tm"], flows: ["prod", "issue", "news"] },
  ship: { ru: "Отгрузка", uz: "Joʻnatish", plant: 1, tabs: ["st", "sh"], flows: ["ship", "noship"] },
  tech: { ru: "Технолог", uz: "Texnolog", tabs: ["dn"], flows: ["down", "lines", "use", "issue"] },
  raw: { ru: "Сырьё", uz: "Xomashyo", tabs: ["rw"], flows: ["raw"] },
  supply: { ru: "Хозчасть", uz: "Xoʻjalik", plant: 1, tabs: [], flows: ["power", "gas", "repair", "septic"] },
  acc: { ru: "Бухгалтер", uz: "Buxgalter", tabs: ["bk"], flows: ["cin", "cout", "util", "unexp"] },
  worker: { ru: "Рабочий", uz: "Ishchi", plant: 1, tabs: [], flows: ["issue", "req"] },
  dealer: { ru: "Дилер", uz: "Diler", tabs: ["st", "dl"], flows: [] },
};

// Рабочие (имена придуманы). rate — за полную смену 12 ч, в сумах. team 0..3: две бригады днём, две ночью, график 2 через 2.
const CATS = { "Оператор": 280000, "Помощник": 220000, "Упаковщик": 190000, "Грузчик": 180000 };
const WORKERS = ["Алишер К.", "Бобур Т.", "Достон Р.", "Жасур М.", "Илхом С.", "Камол Н.", "Лазиз О.", "Мурод Э.", "Нодир А.", "Отабек Ю.", "Рустам Х.", "Санжар Б.", "Тимур Г.", "Улугбек П.", "Фаррух Д.", "Шерзод И.", "Элдор В.", "Юсуф Ш.", "Азиз Л.", "Хасан Ж."]
  .map((name, i) => ({ id: i + 1, name, plant: i < 12 ? 1 : 2, team: i % 4, cat: Object.keys(CATS)[i < 4 ? 0 : i < 8 ? 1 : i < 12 ? 2 : [0, 0, 0, 0, 2, 2, 3, 3][i - 12]] }));
const ME = 1; // в демо кабинет открыт от имени первого рабочего

const Demo = (() => {
  const KEY = "inpulse-demo-2";
  let db;
  const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }, set() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* без памяти тоже работает */ } } };

  function seed() {
    let s = 20261; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    const vary = (x, k = .12) => Math.round(x * (1 - k + rnd() * 2 * k));
    const today = TODAY(), y = addDays(today, -1), start = m0(addDays(m0(today), -1));
    db = {
      day: today, next: 1, entries: [], opening: {},
      lines: [
        { id: 1, plant: 1, name: "Новый цех", stopped: false, since: null },
        { id: 2, plant: 1, name: "Старый цех", stopped: true, since: addDays(today, -4) },
        { id: 3, plant: 2, name: "Линия", stopped: false, since: null }],
    };
    PLANTS.forEach((p) => productsOf(p.id).forEach((x) => db.opening[`${p.id}|${x.id}`] = p.id === 1 ? 260 + Math.round(rnd() * 420) : 900 + Math.round(rnd() * 500)));
    const put = (flow, by, date, v, time, status = "ok") => db.entries.push({ id: db.next++, flow, by, at: `${date}T${time}`, v: { date, ...v }, status, log: [] });
    const t = (h) => `${String(h).padStart(2, "0")}:${String(Math.floor(rnd() * 60)).padStart(2, "0")}`;
    const mix = { 1: [["Nanoplex", .4], ["Terraplex", .3], ["Protecto", .2], ["Neo", .1]], 2: [["Terraplex", 1]] };
    const meter = { 1: 1284000, 2: 402000 };
    const nDays = Math.round((Date.parse(today) - Date.parse(start)) / 864e5);
    let truckN = 0;
    const plate = () => `01${"ABEHKM"[truckN % 6]}${String(100 + (truckN++ * 137) % 900)}${["AA", "BA", "CA"][truckN % 3]}`;
    for (let i = 0; i <= nDays; i++) {
      const d = addDays(start, i), isToday = d === today, made = { 1: 0, 2: 0 };
      for (const l of db.lines) {
        if (l.since && d >= l.since) continue;
        for (const shift of ["день", "ночь"]) {
          if (l.id === 3 && (isToday || d === addDays(today, -1) && shift === "ночь")) continue; // «забыли внести» — видно в напоминаниях
          const base = { 1: 430, 2: 260, 3: 235 }[l.id] * (shift === "ночь" ? .88 : 1);
          const b = mix[l.plant][l.plant === 1 ? (rnd() < .5 ? 0 : 1 + Math.floor(rnd() * 3)) : 0][0];
          const qty = {}; let total = vary(base);
          if (i % 11 === 6 && l.id === 1) total = Math.round(total * .55);
          [[2, .22], [3, .33], [5, .45]].forEach(([th, k]) => qty[`${b}-${th}`] = Math.round(total * k));
          put("prod", "director", d, { plant: l.plant, line: l.id, shift, qty }, t(shift === "день" ? 20 : 8));
          if (shift === "ночь") db.entries.at(-1).at = `${addDays(d, 1)}T${t(8)}`; // ночь вносят утром
          made[l.plant] += Object.values(qty).reduce((a, x) => a + x, 0);
        }
      }
      for (const p of PLANTS) {
        const cars = isToday ? (p.id === 1 ? 1 : 2) : 1 + Math.floor(rnd() * 3);
        for (let c = 0; c < cars; c++) {
          const big = rnd() < .5, bs = p.id === 1 ? [BRANDS[Math.floor(rnd() * 4)], BRANDS[Math.floor(rnd() * 2)]] : ["Terraplex"], qty = {};
          for (const b of new Set(bs)) for (const th of [2, 3, 5]) if (rnd() < .75) qty[`${b}-${th}`] = vary(big ? (p.id === 1 ? 300 : 150) : (p.id === 1 ? 95 : 55), .3);
          if (Object.keys(qty).length) put("ship", "ship", d, { plant: p.id, qty, transport: big ? "фура" : "газель", truck: plate() }, t(9 + c * 3));
        }
        if (!isToday || p.id === 2) {
          meter[p.id] += Math.round((made[p.id] || 40) * (p.id === 1 ? 5.1 : 5.6) * (.97 + rnd() * .06));
          put("power", "supply", d, { plant: p.id, kwh: meter[p.id] }, "09:10");
        }
        if (!isToday && made[p.id]) { // последняя неделя: сырья уходит больше — это «потеря», которую видно на главной
          const k = 2.55 * (i > nDays - 7 && p.id === 1 ? 1.13 : 1) * (.98 + rnd() * .04), g = made[p.id] * k / 1000;
          put("use", "tech", d, { plant: p.id, mat: { "Гранулы полистирола": +(g * .94).toFixed(2), "Антипирен": +(g * .03).toFixed(2), "Тальк": +(g * .02).toFixed(2), "Краситель": +(g * .01).toFixed(2) } }, "18:20");
        }
      }
      const n = +d.slice(8);
      if (n % 5 === 2 && !isToday) {
        const tr = ["фура", "вагон", "контейнер"][Math.floor(i / 5) % 3], tons = 21 + Math.round(rnd() * 20) / 10, price = 1.28 + Math.round(rnd() * 12) / 100;
        put("raw", "raw", d, { plant: n % 3 ? 1 : 2, material: "Гранулы полистирола", transport: tr, tons, price, amount: Math.round(tons * 1000 * price), customs: n === 22 ? null : vary(48e6), exp: Object.fromEntries((EXP[tr] ?? EXP.rail).map((x, j) => [x, j % 2 ? 0 : vary(9e5)])) }, "15:40");
      }
      if (n % 8 === 5) put("down", "tech", d, { plant: 1, line: n % 16 === 5 ? 1 : 2, hours: 2 + Math.round(rnd() * 8) / 2, reason: ["Поломка", "Нет газа", "Плановый ремонт"][i % 3], note: "" }, "16:05");
      if (n % 9 === 6) put("repair", "supply", d, { plant: 1, line: 1, descr: ["Замена подшипника экструдера", "Ремонт пилы резки", "Замена ТЭНа"][i % 3], cost: vary(68e5) }, "17:15");
      if (n % 9 === 1) { put("gas", "supply", d, { plant: 1, tons: 17.5 + Math.round(rnd() * 20) / 10, amount: vary(118e6) }, "11:30"); put("util", "acc", d, { kind: "газ", place: "Наноплекс", amount: vary(118e6) }, "14:10"); }
      if (n === 5) { put("util", "acc", d, { kind: "охрана", place: "Общее", amount: 18e6 }, "10:20"); put("cout", "acc", d, { category: "Налоги", who: "Налоговая", amount: vary(64e6) }, "10:40"); }
      if (n === 10) { put("util", "acc", d, { kind: "свет", place: "Общее", amount: vary(150e6) }, "12:00"); put("util", "acc", d, { kind: "связь", place: "Общее", amount: 12e5 }, "12:05"); put("septic", "supply", d, { plant: 1, amount: 6e5 }, "13:00"); }
      if (n === 16) put("cout", "acc", d, { category: "Транспорт", who: "Перевозчик", amount: vary(9e6) }, "10:15");
      if (n === 1) put("unexp", "acc", d, { amount: vary(7e6), note: "Срочная доставка запчасти" }, "09:00");
      if (n % 6 === 4 && !isToday) put("pay", "owner", d, { currency: n % 12 === 4 ? "USD" : "UZS", amount: n % 12 === 4 ? vary(74000) : vary(90e7), note: n % 12 === 4 ? "Наличные" : "Перечисление" }, "16:50");
    }
    put("price", "owner", start, { price: 7.4 }, "09:00");
    for (const m of [start, m0(today)]) { put("plan", "owner", m, { month: m, plant: 1, packs: 34000 }, "09:00"); put("plan", "owner", m, { month: m, plant: 2, packs: 12500 }, "09:00"); }
    db.entries.push({ id: db.next++, flow: "ship", by: "ship", at: `${y}T16:42`, v: { date: y, plant: 1, qty: { "Nanoplex-5": 3400 }, transport: "фура", truck: "01K777BA" }, status: "wait", log: [] });
    db.entries.push({ id: db.next++, flow: "req", by: "worker", at: `${y}T13:20`, v: { date: today, who: 6, kind: "Аванс", amount: 800000, note: "" }, status: "wait", log: [] });
    put("issue", "worker", y, { who: 5, plant: 1, line: 1, kind: "Поломка", descr: "Экструдер шумит, греется подшипник", stop: "нет", state: "новая" }, "17:40");
    put("issue", "director", addDays(today, -3), { plant: 2, line: 3, kind: "Качество", descr: "Плита 5 см с волной по краю", stop: "нет", state: "готово", doneAt: `${addDays(today, -3)}T15:10` }, "11:05");
    put("news", "director", y, { place: "Все", text: "Завтра в 08:15 короткий инструктаж по безопасности у входа в цех." }, "18:00");
    db.entries = db.entries.filter((e) => e.at <= tashkentNow()); // записей «из будущего» не бывает
    // чтобы остаток нигде не уходил в минус
    for (const p of PLANTS) { const st = stockMap(p.id, null); for (const x of productsOf(p.id)) if (st[x.id] < 40) db.opening[`${p.id}|${x.id}`] += 90 - st[x.id] + Math.round(rnd() * 220); }
    store.set();
  }

  const ok = (flow) => db.entries.filter((e) => e.flow === flow && e.status === "ok");
  const sumQ = (q) => Object.values(q ?? {}).reduce((a, x) => a + (+x || 0), 0);
  function stockMap(plant, except) {
    const m = {}; for (const p of productsOf(plant)) m[p.id] = db.opening[`${plant}|${p.id}`] ?? 0;
    for (const e of ok("prod")) if (+e.v.plant === +plant) for (const k in e.v.qty) m[k] += +e.v.qty[k] || 0;
    for (const e of ok("ship")) if (+e.v.plant === +plant && e.id !== except) for (const k in e.v.qty) m[k] -= +e.v.qty[k] || 0;
    return m;
  }
  const viewPlants = (role) => PLANTS.filter((p) => !ROLES[role].plant || ROLES[role].plant === p.id);
  function matrix(plant, m) {
    const items = productsOf(plant), brands = [...new Set(items.map((p) => p.brand))], sizes = [...new Set(items.map((p) => p.t))];
    const cells = sizes.map((t) => brands.map((b) => items.some((p) => p.brand === b && p.t === t) ? m[`${b}-${t}`] ?? 0 : null));
    return { brands, sizes, cells, total: cells.flat().reduce((a, x) => a + (x ?? 0), 0) };
  }
  const inMonth = (e, date) => e.v.date >= m0(date) && e.v.date <= date;
  const acc = (list) => { const m = {}; for (const e of list) for (const k in e.v.qty) m[k] = (m[k] ?? 0) + (+e.v.qty[k] || 0); return m; };
  const planOf = (plant, date) => ok("plan").filter((e) => +e.v.plant === plant && e.v.month === m0(date)).at(-1)?.v.packs ?? null;
  const passed = (date) => Math.round(+date.slice(8) * 100 / dim(date));
  const daysSince = (d) => Math.round((Date.parse(TODAY()) - Date.parse(d)) / 864e5) + 1;
  const stopped = (plant) => db.lines.filter((l) => l.plant === plant && l.stopped).map((l) => ({ name: l.name, since: l.since, days: daysSince(l.since) }));
  function series(plantIds, date, n = 14) {
    return Array.from({ length: n }, (_, i) => {
      const d = addDays(date, i - n + 1), r = { d, day: 0, night: 0 };
      for (const e of ok("prod")) if (e.v.date === d && plantIds.includes(+e.v.plant)) r[e.v.shift === "день" ? "day" : "night"] += sumQ(e.v.qty);
      return r;
    });
  }

  function dealer(date) {
    const prices = ok("price").sort((a, b) => a.v.date < b.v.date ? -1 : 1), priceOn = (d) => prices.filter((p) => p.v.date <= d).at(-1)?.v.price ?? null;
    const s = { dayPacks: 0, day: 0, monthPacks: 0, month: 0, unpriced: 0, brands: [] }, by = {};
    let accrued = 0;
    for (const e of ok("ship")) if (e.v.date <= date) {
      const n = sumQ(e.v.qty), p = priceOn(e.v.date); if (p == null) { s.unpriced += n; continue; }
      accrued += n * p;
      if (inMonth(e, date)) { s.monthPacks += n; s.month += n * p; for (const k in e.v.qty) { const b = by[k.split("-")[0]] ??= { packs: 0, sum: 0 }; b.packs += +e.v.qty[k]; b.sum += e.v.qty[k] * p; } }
      if (e.v.date === date) { s.dayPacks += n; s.day += n * p; }
    }
    s.brands = Object.entries(by).map(([name, x]) => ({ name, ...x })).sort((a, b) => b.sum - a.sum);
    let paid = 0, monthPaid = 0; const payments = [];
    for (const e of [...ok("pay"), ...ok("cin").filter((x) => x.v.category === "Дилер").map((x) => ({ ...x, v: { ...x.v, currency: "UZS", note: x.v.who } }))]) if (e.v.date <= date) {
      const u = e.v.currency === "USD" ? +e.v.amount : e.v.amount / RATE; paid += u;
      if (inMonth(e, date)) { monthPaid += u; payments.push({ date: e.v.date, amount: +e.v.amount, currency: e.v.currency, usd: u, note: e.v.note }); }
    }
    payments.sort((a, b) => a.date < b.date ? 1 : -1);
    return { price: priceOn(date), sales: s, dealer: { accrued, paid, monthPaid, debt: accrued - paid, payments } };
  }
  function book(date) {
    const kinds = ["приход", "расход", ...UTIL, "ассенизатор", "непредвиденные"], tot = Object.fromEntries(kinds.map((k) => [k, 0])), rows = [];
    const add = (e, kind, category) => { if (!inMonth(e, date)) return; tot[kind] += +e.v.amount; rows.push({ date: e.v.date, kind, category, who: e.v.who, amount: +e.v.amount, note: e.v.note }); };
    ok("cin").forEach((e) => e.v.category !== "Дилер" && add(e, "приход", e.v.category)); ok("cout").forEach((e) => add(e, "расход", e.v.category));
    ok("util").forEach((e) => add(e, e.v.kind, e.v.place)); ok("septic").forEach((e) => add(e, "ассенизатор", PLANTS[e.v.plant - 1].name)); ok("unexp").forEach((e) => add(e, "непредвиденные"));
    rows.sort((a, b) => a.date < b.date ? 1 : -1);
    return { tot, rows };
  }
  function fin(date) {
    const d = dealer(date), b = book(date), raw = ok("raw").filter((e) => inMonth(e, date)), S = (l, f) => l.reduce((a, x) => a + (+f(x) || 0), 0);
    const stock = PLANTS.map((p) => { const packs = matrix(p.id, stockMap(p.id)).total; return { plant: p.name, packs, usd: packs * d.price }; });
    const costs = {
      salaries: payroll([1, 2], date).total / RATE,
      raw: S(raw, (e) => e.v.amount), customs: S(raw, (e) => e.v.customs) / RATE, rawExp: S(raw, (e) => sumQ(e.v.exp)) / RATE,
      repairs: S(ok("repair").filter((e) => inMonth(e, date)), (e) => e.v.cost) / RATE, expense: b.tot["расход"] / RATE,
      utilities: [...UTIL, "ассенизатор"].reduce((a, k) => a + b.tot[k], 0) / RATE, unexpected: b.tot["непредвиденные"] / RATE,
    };
    const costTotal = Object.values(costs).reduce((a, x) => a + x, 0), produced = S(ok("prod").filter((e) => inMonth(e, date)), (e) => sumQ(e.v.qty));
    return { ...d, rate: RATE, stock, stockUsd: S(stock, (x) => x.usd), costs, costTotal, otherIncome: b.tot["приход"] / RATE, result: d.sales.month - costTotal, produced, perPack: produced ? costTotal / produced : null };
  }
  // Расход на упаковку: последние 7 полных дней против 21 дня до них
  function unit(date) {
    const calc = (from, to) => {
      const inR = (e) => e.v.date >= from && e.v.date <= to;
      const packs = ok("prod").filter(inR).reduce((a, e) => a + sumQ(e.v.qty), 0) || null;
      const kg = ok("use").filter(inR).reduce((a, e) => a + sumQ(e.v.mat) * 1000, 0);
      let kwh = 0;
      for (const p of PLANTS) { const r = ok("power").filter((e) => +e.v.plant === p.id).sort((a, b) => a.v.date < b.v.date ? -1 : 1), a = r.filter((e) => e.v.date < from).at(-1), b = r.filter((e) => e.v.date <= to).at(-1); if (a && b) kwh += b.v.kwh - a.v.kwh; }
      return packs ? { kg: kg / packs, kwh: kwh / packs } : { kg: null, kwh: null };
    };
    const end = date === TODAY() ? addDays(date, -1) : date, now = calc(addDays(end, -6), end), was = calc(addDays(end, -27), addDays(end, -7));
    return ["kg", "kwh"].map((k) => ({ k, now: now[k], was: was[k], delta: now[k] && was[k] ? (now[k] / was[k] - 1) * 100 : null }));
  }

  // ---------- Табель: в жизни приход и уход даст терминал Face ID ----------
  const shiftOf = (w) => w.team < 2 ? "день" : "ночь";
  const planned = (w, d) => (Math.floor(Date.parse(d) / 864e5) % 4 < 2) === (w.team % 2 === 0);
  function att(w, d) {
    const h = (Math.imul(w.id * 7919 + Math.floor(Date.parse(d) / 864e5), 2654435761) >>> 8) % 1000, now = tashkentNow(), day = shiftOf(w) === "день";
    if (!planned(w, d)) return { s: "off" };
    const fixed = db.entries.some((e) => e.flow === "req" && e.status === "ok" && e.v.who === w.id && e.v.kind === "Не отметился" && e.v.date === d);
    const free = db.entries.some((e) => e.flow === "req" && e.status === "ok" && e.v.who === w.id && ["Отгул", "Отпуск"].includes(e.v.kind) && e.v.date === d);
    if (free) return { s: "free" };
    if (h < 35 && !fixed && d < TODAY()) return { s: "miss" };
    const late = h > 930 ? 14 + h % 25 : 0, half = h >= 35 && h < 75, p2 = (x) => String(x).padStart(2, "0"), base = day ? 8 : 20;
    const tin = late ? `${p2(base)}:${p2(late)}` : `${p2(base - 1)}:${40 + h % 19}`, outH = day ? (half ? 14 : 20) : (half ? 2 : 8), tout = `${p2(outH)}:${p2(h % 17)}`;
    const outD = !day && true ? addDays(d, 1) : d;
    if (now.slice(0, 16) < `${d}T${tin}`) return { s: "plan", late: now.slice(0, 16) > `${d}T${p2(base)}:00` };
    if (now.slice(0, 16) < `${outD}T${tout}`) return { s: "in", tin, isLate: !!late };
    return { s: half ? "half" : "full", tin, tout, isLate: !!late, unit: half ? .5 : 1, hours: half ? 6 : 12 };
  }
  function pay(w, date) { // за месяц до date включительно
    const r = { ...w, rate: CATS[w.cat], days: [], full: 0, half: 0, miss: 0, late: 0, hours: 0, advance: 0 };
    for (let d = m0(date); d <= date; d = addDays(d, 1)) { const a = att(w, d); r.days.push({ d, ...a }); if (a.unit === 1) r.full++; if (a.unit === .5) r.half++; if (a.s === "miss") r.miss++; if (a.isLate) r.late++; r.hours += a.hours ?? 0; }
    r.sum = (r.full + r.half / 2) * r.rate;
    r.advance = ok("req").filter((e) => e.v.who === w.id && e.v.kind === "Аванс" && inMonth(e, date)).reduce((a, e) => a + +e.v.amount, 0);
    return r;
  }
  function payroll(plants, date) { const rows = WORKERS.filter((w) => plants.includes(w.plant)).map((w) => pay(w, date)); return { rows, total: rows.reduce((a, r) => a + r.sum, 0) }; }
  function cabinet() {
    const w = WORKERS.find((x) => x.id === ME), t = TODAY(), last = addDays(m0(t), -1), sh = shiftOf(w), now = pay(w, t), was = pay(w, last);
    const norm = Math.round((planOf(w.plant, t) ?? 0) / dim(t) / 2), all = [...was.days, ...now.days].filter((x) => x.unit).slice(-5);
    const team = all.map((x) => ({ d: x.d, n: ok("prod").filter((e) => e.v.date === x.d && +e.v.plant === w.plant && e.v.shift === sh).reduce((a, e) => a + sumQ(e.v.qty), 0) })).filter((x) => x.n);
    const next = Array.from({ length: 5 }, (_, i) => addDays(t, i + 1)).find((d) => planned(w, d));
    return { w, shift: sh, now, was, norm, team, next, today: att(w, t), planned: (d) => planned(w, d),
      news: ok("news").filter((e) => e.v.place === "Все" || e.v.place === PLANTS[w.plant - 1].name).slice(-3).reverse() };
  }
  const issues = () => db.entries.filter((e) => e.flow === "issue" && e.status === "ok").sort((a, b) => (a.v.state === "готово") - (b.v.state === "готово") || (a.at < b.at ? 1 : -1));

  const REPORT = {
    tm: (role, date) => ({ ...payroll(viewPlants(role).map((p) => p.id), date), today: viewPlants(role).map((p) => { const l = WORKERS.filter((w) => w.plant === p.id).map((w) => ({ w, a: att(w, date) })); return { name: p.name, inn: l.filter((x) => x.a.s === "in"), was: l.filter((x) => x.a.unit), miss: l.filter((x) => x.a.s === "miss" || x.a.late) }; }) }),
    st: (role) => ({ plants: viewPlants(role).map((p) => ({ name: p.name, ...matrix(p.id, stockMap(p.id)) })) }),
    pr: (role, date) => ({
      passed: passed(date), series: series(viewPlants(role).map((p) => p.id), date),
      plants: viewPlants(role).map((p) => {
        const all = ok("prod").filter((e) => +e.v.plant === p.id && inMonth(e, date)), today = all.filter((e) => e.v.date === date);
        const D = acc(today.filter((e) => e.v.shift === "день")), N = acc(today.filter((e) => e.v.shift === "ночь")), M = acc(all);
        return { name: p.name, day: sumQ(D), night: sumQ(N), month: sumQ(M), plan: planOf(p.id, date), stopped: stopped(p.id),
          brands: [...new Set(productsOf(p.id).map((x) => x.brand))].map((b) => ({ name: b, rows: productsOf(p.id).filter((x) => x.brand === b).map((x) => ({ size: x.t, day: D[x.id] ?? 0, night: N[x.id] ?? 0, month: M[x.id] ?? 0 })) })) };
      }),
    }),
    sh: (role, date) => ({
      plants: viewPlants(role).map((p) => {
        const all = ok("ship").filter((e) => +e.v.plant === p.id && inMonth(e, date)), today = all.filter((e) => e.v.date === date);
        return { name: p.name, day: matrix(p.id, acc(today)), month: matrix(p.id, acc(all)), none: ok("noship").some((e) => e.v.date === date && +e.v.plant === p.id),
          trucks: today.map((e) => ({ transport: e.v.transport, truck: e.v.truck, time: e.at.slice(11, 16), items: Object.entries(e.v.qty).filter(([, n]) => +n).map(([k, n]) => ({ name: k.replace("-", " "), packs: +n })) })) };
      }),
    }),
    rw: (role, date) => ({ rows: ok("raw").filter((e) => e.v.date.slice(0, 7) === date.slice(0, 7) && e.v.date <= date).sort((a, b) => a.v.date < b.v.date ? 1 : -1).map((e) => ({ ...e.v, id: e.id, plant: PLANTS[e.v.plant - 1].name, exp: Object.entries(e.v.exp ?? {}).filter(([, x]) => +x) })) }),
    dn: (role, date) => {
      const line = (id) => { const l = db.lines.find((x) => x.id === +id); return l ? `${V(PLANTS[l.plant - 1].name)}, ${V(l.name)}` : V("Весь завод"); };
      const down = ok("down").filter((e) => inMonth(e, date)), by = {};
      down.forEach((e) => by[e.v.reason] = (by[e.v.reason] ?? 0) + +e.v.hours);
      return { hours: down.reduce((a, e) => a + +e.v.hours, 0), reasons: Object.entries(by).sort((a, b) => b[1] - a[1]), lines: db.lines.map((l) => ({ ...l, plant: PLANTS[l.plant - 1].name, days: l.stopped ? daysSince(l.since) : 0 })),
        down: down.map((e) => ({ ...e.v, line: line(e.v.line) })).reverse(), repairs: ok("repair").filter((e) => inMonth(e, date)).map((e) => ({ ...e.v, line: line(e.v.line) })).reverse() };
    },
    dl: (role, date) => dealer(date), bk: (role, date) => { const b = book(date); return { rate: RATE, totals: Object.entries(b.tot), rows: b.rows }; }, fn: (role, date) => fin(date),
  };

  // Что человек ещё не внёс
  function todo(role) {
    const t = TODAY(), y = addDays(t, -1), out = [], has = (flow, f) => db.entries.some((e) => e.flow === flow && e.status !== "off" && f(e.v)), ps = viewPlants(role);
    if (role === "director") for (const l of db.lines) if (!l.stopped) for (const [d, shift] of [[y, "ночь"], ...(+tashkentNow().slice(11, 13) >= 19 ? [[t, "день"]] : [])])
      out.push({ done: has("prod", (v) => +v.line === l.id && v.date === d && v.shift === shift), text: L(`Выпуск: ${V(PLANTS[l.plant - 1].name)}, ${V(l.name)}`, `Ishlab chiqarish: ${VAL[PLANTS[l.plant - 1].name]}, ${VAL[l.name]}`), sub: `${dm(d)}, ${V(shift)}`, flow: "prod", v: { date: d, plant: l.plant, line: l.id, shift } });
    if (role === "ship") for (const p of ps) out.push({ done: has("ship", (v) => +v.plant === p.id && v.date === t) || has("noship", (v) => +v.plant === p.id && v.date === t), text: L("Отгрузки за сегодня", "Bugungi joʻnatishlar"), sub: V(p.name), flow: "ship", v: { date: t, plant: p.id } });
    if (role === "tech") for (const p of ps) out.push({ done: has("use", (v) => +v.plant === p.id && v.date === t), text: L("Расход сырья за сегодня", "Bugungi xomashyo sarfi"), sub: V(p.name), flow: "use", v: { date: t, plant: p.id } });
    if (role === "supply") for (const p of ps) out.push({ done: has("power", (v) => +v.plant === p.id && v.date === t), text: L("Показание счётчика за сегодня", "Bugungi hisoblagich koʻrsatkichi"), sub: V(p.name), flow: "power", v: { date: t, plant: p.id } });
    if (role === "raw") for (const e of ok("raw").filter((x) => x.v.customs == null)) out.push({ done: false, text: L("Внести сумму растаможки", "Bojxona summasini kiriting"), sub: `${V(e.v.material)}, ${num(e.v.tons)} ${L("т", "t")}, ${dm(e.v.date)}`, flow: "raw", edit: e.id });
    return out;
  }
  function attention(role, date) {
    const out = [], own = role === "owner", dir = role === "director";
    const w = db.entries.filter((e) => e.status === "wait").length;
    if ((own || dir) && w) out.push({ lvl: "warn", icon: "check", text: L(`Ждёт одобрения: ${w}`, `Tasdiq kutmoqda: ${w}`), sub: L("Заявки рабочих и необычные цифры", "Ishchilar arizalari va gʻayrioddiy raqamlar"), go: "approve" });
    const iss = issues().filter((e) => e.v.state !== "готово"); if ((own || dir || role === "tech") && iss.length) out.push({ lvl: iss.some((e) => e.v.stop === "да") ? "bad" : "warn", icon: "wrench", text: L(`Открытых неполадок: ${iss.length}`, `Ochiq nosozliklar: ${iss.length}`), sub: iss[0].v.descr, go: "issues" });
    if (own || dir || role === "tech") for (const l of db.lines) if (l.stopped) out.push({ lvl: "bad", icon: "stop", text: L(`${V(l.name)} стоит ${daysSince(l.since)} дн.`, `${VAL[l.name]} ${daysSince(l.since)} kundan beri toʻxtagan`), sub: `${V(PLANTS[l.plant - 1].name)}, ${L("с", "sana")} ${dm(l.since)}`, go: "reports-dn" });
    if (own || dir) {
      for (const p of PLANTS) { const plan = planOf(p.id, date), done = ok("prod").filter((e) => +e.v.plant === p.id && inMonth(e, date)).reduce((a, e) => a + sumQ(e.v.qty), 0); if (plan) { const pct = Math.round(done * 100 / plan), gap = passed(date) - pct; if (gap > 3) out.push({ lvl: "warn", icon: "target", text: L(`${V(p.name)} отстаёт от плана`, `${VAL[p.name]} rejadan orqada`), sub: L(`Сделано ${pct}%, прошло ${passed(date)}% месяца`, `Bajarildi ${pct}%, oyning ${passed(date)}% oʻtdi`), go: "reports-pr" }); } }
      const kg = unit(date)[0]; if (kg.delta > 5) out.push({ lvl: "warn", icon: "flask", text: L(`Сырья на упаковку больше на ${num(kg.delta, 0)}%`, `Bir upakovkaga xomashyo ${num(kg.delta, 0)}% koʻp`), sub: L(`${num(kg.now)} кг против ${num(kg.was)} кг`, `${num(kg.now)} kg, avval ${num(kg.was)} kg`), go: "home-unit" });
      const miss = todo("director").filter((x) => !x.done).length; if (own && miss) out.push({ lvl: "warn", icon: "clock", text: L(`Не внесён выпуск: ${miss}`, `Kiritilmagan ishlab chiqarish: ${miss}`), sub: todo("director").filter((x) => !x.done).map((x) => x.text.split(": ")[1] + ", " + x.sub).join("; "), go: "reports-pr" });
    }
    return out;
  }
  function home(role, date) {
    const r = ROLES[role], ps = viewPlants(role), h = { todo: todo(role), attention: attention(role, date) };
    if (r.tabs.includes("pr")) {
      const p = REPORT.pr(role, date); h.series = p.series; h.passed = p.passed; h.plants = p.plants;
      h.day = p.plants.reduce((a, x) => a + x.day, 0); h.night = p.plants.reduce((a, x) => a + x.night, 0); h.month = p.plants.reduce((a, x) => a + x.month, 0); h.plan = p.plants.reduce((a, x) => a + (x.plan ?? 0), 0); h.unit = unit(date);
    }
    if (r.tabs.includes("st")) h.stock = ps.reduce((a, p) => a + matrix(p.id, stockMap(p.id)).total, 0);
    if (r.tabs.includes("sh")) h.ship = REPORT.sh(role, date).plants.reduce((a, p) => ({ day: a.day + p.day.total, cars: a.cars + p.trucks.length, month: a.month + p.month.total }), { day: 0, cars: 0, month: 0 });
    if (r.tabs.includes("dl")) h.dealer = dealer(date);
    if (r.tabs.includes("fn")) h.fin = fin(date);
    if (r.tabs.includes("bk")) h.book = book(date).tot;
    if (r.tabs.includes("rw")) h.raw = REPORT.rw(role, date).rows.reduce((a, x) => ({ n: a.n + 1, tons: a.tons + +x.tons }), { n: 0, tons: 0 });
    return h;
  }

  // Проверка «похоже на ошибку» — те же пороги, что в боте
  function check(flow, v, editId) {
    const w = [];
    if (flow === "prod") for (const k in v.qty) if (+v.qty[k] > 1500) w.push(L(`${k.replace("-", " ")} см: ${num(v.qty[k])} уп. за смену, обычно до 1\u00a0500. Нет ли лишнего нуля?`, `${k.replace("-", " ")} sm: smenada ${num(v.qty[k])} up., odatda 1\u00a0500 gacha. Ortiqcha nol yoʻqmi?`));
    if (flow === "ship") {
      const n = sumQ(v.qty), st = stockMap(v.plant, editId); if (n > 3000) w.push(L(`${num(n)} уп. в одной машине, обычно до 3\u00a0000. Нет ли лишнего нуля?`, `Bitta mashinada ${num(n)} up., odatda 3\u00a0000 gacha. Ortiqcha nol yoʻqmi?`));
      for (const k in v.qty) if (+v.qty[k] > (st[k] ?? 0)) w.push(L(`${k.replace("-", " ")} см: на складе по учёту только ${num(st[k] ?? 0)} уп.`, `${k.replace("-", " ")} sm: hisob boʻyicha omborda faqat ${num(st[k] ?? 0)} up.`));
    }
    if (flow === "raw") { const c = v.tons * 1000 * v.price; if (+v.amount && Math.abs(c - v.amount) / v.amount > .03) w.push(L(`${num(v.tons)} т × ${num(v.price)} $/кг = ${usd(c)}, а в счёте ${usd(+v.amount)}`, `${num(v.tons)} t × ${num(v.price)} $/kg = ${usd(c)}, hisobda esa ${usd(+v.amount)}`)); }
    if (flow === "gas" && v.tons > 40) w.push(L("Больше 40 т за один привоз", "Bir martada 40 t dan koʻp"));
    if (flow === "use") for (const k in v.mat) if (+v.mat[k] > 30) w.push(L(`${k}: ${num(v.mat[k])} т, обычно до 30 т`, `${VAL[k]}: ${num(v.mat[k])} t, odatda 30 t gacha`));
    if (flow === "power" && v.kwh != null) { const p = prevMeter(v); if (p && v.kwh < p.v.kwh) w.push(L(`Показание меньше прошлого (${num(p.v.kwh)})`, `Koʻrsatkich oldingisidan kam (${num(p.v.kwh)})`)); }
    return w;
  }
  const prevMeter = (v) => ok("power").filter((e) => +e.v.plant === +v.plant && e.v.date < v.date).sort((a, b) => a.v.date < b.v.date ? -1 : 1).at(-1);
  // Одна запись на день/смену: повторный ввод открывает старую для исправления
  const UNIQ = { prod: ["date", "line", "shift"], use: ["date", "plant"], power: ["date", "plant"], plan: ["month", "plant"], price: ["date"], noship: ["date", "plant"] };
  const existing = (flow, v) => UNIQ[flow] && db.entries.find((e) => e.flow === flow && e.status !== "off" && UNIQ[flow].every((k) => v[k] != null && String(e.v[k]) === String(v[k])));

  function save(role, flow, v, editId, confirmed) {
    const warn = check(flow, v, editId);
    if (warn.length && !confirmed) return { status: "warn", warn };
    const now = tashkentNow().slice(0, 16), status = flow === "req" || warn.length && role !== "owner" ? "wait" : "ok";
    if (role === "worker") v.who = ME;
    if (flow === "issue") v.state ??= "новая";
    if (flow === "lines") { const l = db.lines.find((x) => x.id === +v.line); l.stopped = v.state === "стоит"; l.since = l.stopped ? v.date : null; }
    let e = db.entries.find((x) => x.id === editId) ?? existing(flow, v);
    if (e) { e.log.push({ at: now, by: role, was: e.v, status: e.status }); e.v = v; e.status = status; }
    else { e = { id: db.next++, flow, by: role, at: now, v, status, log: [] }; db.entries.push(e); }
    store.set();
    return { status, id: e.id };
  }

  const saved = store.get();
  if (saved?.day === TODAY() && saved.entries) db = saved; else seed();
  return {
    cabinet, issues, worker: (id) => WORKERS.find((w) => w.id === id),
    issueState(role, id, state) { const e = db.entries.find((x) => x.id === id), at = tashkentNow().slice(0, 16); e.log.push({ at, by: role, was: e.v, status: e.status }); e.v = { ...e.v, state, ...(state === "готово" ? { doneAt: at } : {}) }; store.set(); },
    home, report: (role, tab, date) => { if (!ROLES[role].tabs.includes(tab)) throw new Error("no access"); return REPORT[tab](role, date); },
    check, save, existing, prevMeter, todo,
    lines: (plant) => db.lines.filter((l) => l.plant === +plant), line: (id) => db.lines.find((l) => l.id === +id),
    stock: (plant, except) => stockMap(plant, except), price: () => dealer(TODAY()).price,
    trucks: () => [...new Set(ok("ship").slice(-12).map((e) => e.v.truck))].slice(-4).reverse(),
    entry: (id) => db.entries.find((e) => e.id === id),
    // свои записи; владелец видит всё, директор — всё, что можно видеть в его отчётах
    entries: (role) => db.entries.filter((e) => role === "owner" || e.by === role && (role !== "worker" || e.v.who === ME) && (!ROLES[role].plant || !e.v.plant || +e.v.plant === ROLES[role].plant)).sort((a, b) => a.at < b.at ? 1 : a.at > b.at ? -1 : b.id - a.id),
    pending: () => db.entries.filter((e) => e.status === "wait"),
    setStatus(role, id, status) { const e = db.entries.find((x) => x.id === id); e.log.push({ at: tashkentNow().slice(0, 16), by: role, was: e.v, status: e.status }); e.status = status; store.set(); },
    reset() { seed(); },
  };
})();
