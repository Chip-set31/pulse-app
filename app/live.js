// Настоящий сервер: функция Bot в Supabase, адрес .../Bot/api. Те же отчёты, что в Telegram.
// Отдаёт экранам те же данные, что demo.js. Пока только просмотр: вносят данные через бота.
// Экраны рисуются сразу; если данных ещё нет, get() бросает Promise, и render() ждёт его.
const LIVE_API = (location.hostname === "127.0.0.1" && localStorage.getItem("inpulse-api")) || "https://gearrzjedqxomnxtyoqd.supabase.co/functions/v1/Bot/api";
const LIVE_OK = location.hostname.endsWith(".github.io") || location.hostname === "127.0.0.1"; // в просмотре вне сайта сеть закрыта: там только демо

const Live = (() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const KEY = "inpulse-session", FRESH = 60e3;
  let cache = new Map(), me = null, refreshing = null;
  const tokens = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const keep = (t) => { try { t ? localStorage.setItem(KEY, JSON.stringify(t)) : localStorage.removeItem(KEY); } catch { /* память недоступна */ } };
  const fail = (text, login) => Object.assign(new Error(text), { login });

  async function post(body, token) {
    let r, j;
    try {
      r = await fetch(LIVE_API, { method: "POST", headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) }, body: JSON.stringify({ lang: LANG, ...body }), signal: AbortSignal.timeout(25e3) });
      j = await r.json();
    } catch { throw fail(L("Нет связи с сервером. Проверьте интернет.", "Server bilan aloqa yoʻq. Internetni tekshiring.")); }
    if (!r.ok) throw fail(j.error ?? L("Ошибка сервера", "Server xatosi"), r.status === 401 && j.login);
    return j;
  }
  // Пропуск живёт час. Обновляем один раз на все запросы; другая вкладка могла уже обновить его
  const refresh = (old) => refreshing ??= (async () => {
    const t = tokens(); if (!t) throw fail("", true);
    if (t.access === old) keep(await post({ action: "refresh", refresh: t.refresh }));
  })().finally(() => refreshing = null);
  async function call(body) {
    const t = tokens(); if (!t) throw fail("", true);
    try { return await post(body, t.access); } catch (e) { if (!e.login) throw e; await refresh(t.access); return post(body, tokens()?.access); }
  }
  function get(tab, date) {
    const k = `${tab}|${date}|${LANG}`, c = cache.get(k);
    if (c?.data && Date.now() - c.at < FRESH) return c.data;
    if (c?.wait) throw c.wait;
    const box = {}, wait = call({ tab, date }).then((data) => { box.data = data; box.at = Date.now(); box.wait = null; }, (e) => { if (cache.get(k) === box) cache.delete(k); throw e; });
    box.wait = wait; cache.set(k, box); throw wait;
  }

  const cm = (x) => parseFloat(x); // «3 см» → 3
  const place = (r) => [r.plant, r.line].filter(Boolean).map(V).map(esc).join(", ");
  const FIT = {
    st: (d) => d, dl: (d) => ({ ...d, dealer: { ...d.dealer, payments: (d.dealer.payments ?? []).slice().reverse() } }), fn: (d) => d,
    pr: (d) => ({ ...d, plants: d.plants.map((p) => ({ ...p, brands: p.brands.map((b) => ({ ...b, rows: b.rows.map((r) => ({ ...r, size: cm(r.size) })) })) })) }),
    sh: (d) => ({ plants: d.plants.map((p) => { // бот хранит каждый размер отдельной строкой: собираем по машинам
      const by = new Map();
      p.trucks.forEach((t, i) => { const k = t.truck ? `${t.truck}|${t.transport}` : i, m = by.get(k) ?? { truck: t.truck || L("Номер не указан", "Raqam yozilmagan"), transport: t.transport, time: t.time, items: [] }; m.items.push({ name: `${t.brand} ${cm(t.size)}`, packs: t.packs }); by.set(k, m); });
      return { ...p, trucks: [...by.values()] };
    }) }),
    rw: (d) => ({ rows: d.rows.map((r) => ({ ...r, exp: r.exp.map((x) => [x.name, x.sum]) })).reverse() }),
    dn: (d) => ({ ...d, reasons: d.reasons.map(([n, x]) => [esc(V(n)), x]), down: d.down.map((r) => ({ ...r, reason: esc(V(r.reason)), line: place(r) })), repairs: d.repairs.map((r) => ({ ...r, line: place(r) })) }),
    bk: (d) => ({ ...d, totals: d.totals.map((t) => [t.kind, t.uzs + (t.usd && d.rate ? t.usd * d.rate : 0)]), rows: (d.rows ?? []).slice().reverse() }),
  };

  function attention(h, date) {
    const out = [];
    for (const l of h.dn?.lines ?? []) if (l.stopped) out.push({ lvl: "bad", icon: "stop", text: L(`${V(l.name)} стоит${l.days ? ` ${l.days} дн.` : ""}`, `${V(l.name)} toʻxtagan${l.days ? ` (${l.days} kun)` : ""}`), sub: V(l.plant) + (l.since ? `, ${L("с", "sana")} ${dm(l.since)}` : ""), go: "reports-dn" });
    if (h.miss?.length) out.push({ lvl: "warn", icon: "clock", text: L(`Не внесён выпуск за ${dm(date)}`, `${dm(date)} ishlab chiqarish kiritilmagan`), sub: h.miss.map((m) => `${V(m.plant)}, ${V(m.line)}: ${m.shifts.map(V).join(", ")}`).join("; "), go: "reports-pr" });
    for (const p of h.pr?.plants ?? []) if (p.plan) { const pct = Math.round(p.month * 100 / p.plan); if (h.pr.passed - pct > 3) out.push({ lvl: "warn", icon: "target", text: L(`${V(p.name)}: план отстаёт`, `${V(p.name)}: reja orqada`), sub: L(`Сделано ${pct}%, прошло ${h.pr.passed}% месяца`, `Bajarildi ${pct}%, oyning ${h.pr.passed}% oʻtdi`), go: "reports-pr" }); }
    const kg = h.unit?.[0]; if (kg?.delta > 5) out.push({ lvl: "warn", icon: "flask", text: L(`Сырья на упаковку больше на ${num(kg.delta, 0)}%`, `Bir upakovkaga xomashyo ${num(kg.delta, 0)}% koʻp`), sub: L(`${num(kg.now)} кг против ${num(kg.was)} кг`, `${num(kg.now)} kg, avval ${num(kg.was)} kg`), go: "home-unit" });
    const u = (h.fn ?? h.dl)?.sales.unpriced; if (u && h.fn) out.push({ lvl: "warn", icon: "tag", text: L(`Отгружено без цены: ${num(u)} уп.`, `Narxsiz joʻnatilgan: ${num(u)} up.`), sub: L("В долг дилера не вошли", "Diler qarziga kirmagan"), go: "reports-dl" });
    if (h.wait) out.push({ lvl: "warn", icon: "check", text: L(`Ждёт вашего одобрения: ${h.wait}`, `Tasdigʻingizni kutmoqda: ${h.wait}`), sub: L("Ответьте на сообщение бота в Telegram", "Telegramda bot xabariga javob bering"), go: "home" });
    return out;
  }
  function home(role, date) {
    const x = get("home", date), h = { todo: [], attention: attention(x, date) };
    if (x.pr) { const p = FIT.pr(x.pr), sum = (k) => p.plants.reduce((a, y) => a + (y[k] ?? 0), 0); Object.assign(h, { series: x.series, passed: p.passed, plants: p.plants, day: sum("day"), night: sum("night"), month: sum("month"), plan: sum("plan"), unit: x.unit.some((u) => u.now != null) ? x.unit.filter((u) => u.now != null) : null }); }
    if (x.st) h.stock = x.st.plants.reduce((a, p) => a + p.total, 0);
    if (x.sh) h.ship = FIT.sh(x.sh).plants.reduce((a, p) => ({ day: a.day + p.day.total, cars: a.cars + p.trucks.length, month: a.month + p.month.total }), { day: 0, cars: 0, month: 0 });
    if (x.dl ?? x.fn) h.dealer = x.dl ?? x.fn;
    if (x.fn) h.fin = x.fn;
    if (x.bk) h.book = Object.fromEntries(x.bk.totals.map((t) => [t.kind, t.uzs]));
    if (x.rw) h.raw = x.rw.rows.reduce((a, r) => ({ n: a.n + 1, tons: a.tons + r.tons }), { n: 0, tons: 0 });
    return h;
  }
  return {
    live: true, home, active: () => !!tokens(), me: () => me,
    async start() { me = await call({ tab: "me" }); ROLES.live = { ru: esc(me.name), uz: esc(me.name), tabs: me.tabs, flows: [] }; return me; },
    report(role, tab, date) { if (tab === "pr") { const x = get("home", date); return { ...FIT.pr(x.pr), series: x.series }; } return FIT[tab](get(tab, date)); },
    async enter(body) { keep(await post(body)); cache.clear(); },
    async leave() { const t = tokens(); keep(null); cache.clear(); me = null; if (t) await post({ action: "logout", access: t.access }).catch(() => {}); },
    refresh() { cache.clear(); },
    updated: () => { const t = [...cache.values()].map((c) => c.at ?? 0); return t.length ? new Date(Math.max(...t) + 5 * 36e5).toISOString().slice(11, 16) : ""; },
    entries: () => [], pending: () => [], issues: () => [],
  };
})();
let Backend = Demo;
