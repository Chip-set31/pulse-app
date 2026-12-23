{
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mem = { get: (k) => { try { return JSON.parse(localStorage.getItem("inpulse-" + k)); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem("inpulse-" + k) : localStorage.setItem("inpulse-" + k, JSON.stringify(v)); } catch { /* память недоступна */ } } };
const S = { role: ROLES[mem.get("role")] ? mem.get("role") : "owner", date: null, preset: null, filter: "all" };
LANG = ["ru", "uz", "uzc"].includes(mem.get("lang")) ? mem.get("lang") : "ru";

const ICON = {
  home: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z", chart: "M4 20V10M10 20V4M16 20v-8M21 20H3", plus: "M12 5v14M5 12h14", minus: "M5 12h14", list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
  more: "M4 7h16M4 12h16M4 17h16", left: "M15 5l-7 7 7 7", right: "M9 5l7 7-7 7", down: "M6 9l6 6 6-6", check: "M4 12.5l5 5L20 6.5", stop: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9v6M14.5 9v6", clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2",
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", flask: "M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9", box: "M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8", truck: "M2 6h12v11H2zM14 10h4l4 4v3h-8M6.5 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.5 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  factory: "M3 21V9l6 4V9l6 4V4h4l2 17zM8 17h.01M12 17h.01M16 17h.01", wrench: "M14.5 6.5a4.5 4.5 0 0 0-6 5.6L3 17.6 6.4 21l5.5-5.5a4.5 4.5 0 0 0 5.6-6l-3 3-2.9-.6-.6-2.9z", bolt: "M13 2L4 14h7l-1 8 9-12h-7z", flame: "M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500 0 2 1 3 2 3 1.500-2 0-5 2-9.500z",
  money: "M2 6h20v12H2zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM5.500 12h.01M18.500 12h.01", hand: "M12 21V9M7 14l5-5 5 5M4 4h16", out: "M12 3v12M7 10l5 5 5-5M4 20h16", book: "M4 4h12a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3zM8 9h7M8 13h5", tag: "M3 12V4h8l10 10-8 8zM7.500 8.500h.01", warn: "M12 3l10 18H2zM12 10v5M12 18h.01", drop: "M12 3s7 7.500 7 12a7 7 0 0 1-14 0c0-4.500 7-12 7-12z", ban: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.600 5.600l12.800 12.800", user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.500-6 8-6s8 2 8 6", edit: "M4 20l1-5L16 4l4 4L9 19z", phone: "M7 2h10v20H7zM11 18.500h2", reset: "M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500", globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
};
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const LOGO = `<svg class="logo" viewBox="0 0 512 512" aria-hidden="true"><path d="M415.500 191.600A172 172 0 1 1 244 84.400" stroke="#fff" stroke-width="36" fill="none"/><path d="M274 84.900A172 172 0 0 1 314.800 94.400M331.400 101.400A172 172 0 0 1 366.600 124.200M379.700 136.500A172 172 0 0 1 405 170" stroke="#1FE0A8" stroke-width="36" fill="none"/><path d="M122 292H196L228 176 268 350 292 292H392" stroke="#1FE0A8" stroke-width="28" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const R = () => ROLES[S.role];
const roleName = (k) => L(ROLES[k].ru, ROLES[k].uz);
const TAB = { rw: ["Сырьё", "Xomashyo"], pr: ["Выпуск", "Ishlab chiqarish"], st: ["Остатки", "Qoldiqlar"], sh: ["Отгрузки", "Joʻnatish"], dn: ["Простои", "Toʻxtashlar"], dl: ["Дилер", "Diler"], bk: ["Бухгалтерия", "Buxgalteriya"], tm: ["Табель и ФОТ", "Tabel va ish haqi"], fn: ["Итоги", "Natijalar"] };
const go = (h) => { if (location.hash === "#" + h) render(); else location.hash = h; };

// ---------- Формы ввода ----------
const F_DATE = { k: "date", type: "date", l: ["День", "Kun"] };
const F_PLANT = { k: "plant", type: "choice", l: ["Завод", "Zavod"], opts: () => PLANTS.filter((p) => Backend.live ? F.flow === "prod" || Backend.own().includes(p.id) : !R().plant || R().plant === p.id).map((p) => [p.id, V(p.name)]) };
const F_LINE = { k: "line", type: "choice", l: ["Линия", "Liniya"], when: (v) => v.plant, opts: (v) => Backend.lines(v.plant).map((l) => [l.id, V(l.name) + (l.stopped ? ` (${V("стоит")})` : "")]) };
const F_QTY = { k: "qty", type: "qty", l: ["Упаковки", "Upakovkalar"], when: (v) => v.plant };
const fix = (a) => () => a.map((x) => [x, Cap(V(x))]);
const F_SUM = { k: "amount", type: "num", l: ["Сумма", "Summa"], unit: ["сум", "soʻm"], req: 1 };
const F_NOTE = { k: "note", type: "text", l: ["Комментарий, если нужен", "Izoh, kerak boʻlsa"] };
const monthF = (list) => ({ k: "month", type: "choice", l: ["Месяц", "Oy"], opts: () => list(m0(today())).map((x) => [x, monthName(x)]) });
const FLOWS = {
  prod: { t: ["Выпуск", "Ishlab chiqarish"], i: "factory", f: [F_DATE, F_PLANT, F_LINE, { k: "shift", type: "choice", l: ["Смена", "Smena"], opts: fix(["день", "ночь"]) }, F_QTY] },
  ship: { t: ["Отгрузка", "Joʻnatish"], i: "truck", f: [F_DATE, F_PLANT, F_QTY, { k: "transport", type: "choice", l: ["Чем вывезли", "Nimada olib ketildi"], opts: fix(["фура", "газель", "другое"]) }, { k: "truck", type: "text", l: ["Номер машины", "Mashina raqami"], ph: "01A123BC", req: 1, upper: 1, sug: () => Backend.trucks() }] },
  noship: { t: ["Отгрузок не было", "Joʻnatish boʻlmadi"], i: "ban", f: [F_DATE, F_PLANT] },
  down: { t: ["Простой", "Toʻxtash"], i: "clock", f: [F_DATE, F_PLANT, F_LINE, { k: "hours", type: "num", l: ["Сколько часов стояла", "Necha soat toʻxtadi"], unit: ["ч", "soat"], req: 1, max: 24, quick: [1, 2, 4, 8, 12] }, { k: "reason", type: "choice", l: ["Причина", "Sababi"], opts: fix(["Поломка", "Нет сырья", "Нет газа", "Нет света", "Плановый ремонт", "Другое"]) }, { k: "reason_text", type: "text", l: ["Какая причина", "Qanday sabab"], req: 1, when: (v) => v.reason === "Другое" }, { ...F_NOTE, l: ["Что случилось, что сделали", "Nima boʻldi, nima qilindi"] }] },
  lines: { t: ["Линия стоит или работает", "Liniya holati"], i: "stop", f: [F_PLANT, F_LINE, { k: "state", type: "choice", l: ["Что с линией", "Liniya holati"], opts: fix(["работает", "стоит"]) }, { ...F_DATE, l: ["С какого дня", "Qaysi kundan"], when: (v) => v.state === "стоит" }] },
  use: { t: ["Расход сырья", "Xomashyo sarfi"], i: "flask", f: [F_DATE, F_PLANT, { k: "mat", type: "rows", l: ["Ушло в цех, тонн", "Sexga ketdi, tonna"], rows: () => MATERIALS }] },
  raw: { t: ["Приход сырья", "Xomashyo kirimi"], i: "truck", f: [F_DATE, F_PLANT, { k: "material", type: "choice", l: ["Сырьё", "Xomashyo"], opts: fix(MATERIALS) }, { k: "transport", type: "choice", l: ["Кто привёз", "Nimada keldi"], opts: fix(["вагон", "фура", "контейнер"]) },
    { k: "tons", type: "num", l: ["Сколько пришло", "Qancha keldi"], unit: ["т", "t"], req: 1 }, { k: "price", type: "num", l: ["Цена за 1 кг", "1 kg narxi"], unit: ["$", "$"], req: 1 },
    { k: "amount", type: "num", l: ["Сумма счёт-фактуры", "Hisob-faktura summasi"], unit: ["$", "$"], req: 1, calc: (v) => v.tons && v.price ? Math.round(v.tons * 1000 * v.price) : null },
    { k: "customs", type: "num", l: ["Растаможка, можно внести позже", "Bojxona, keyinroq kiritish mumkin"], unit: ["сум", "soʻm"] }, { k: "exp", type: "rows", l: ["Расход по поставке, сум", "Yetkazib berish xarajati, soʻm"], when: (v) => v.transport, rows: (v) => EXP[v.transport] ?? EXP.rail }] },
  power: { t: ["Счётчик света", "Elektr hisoblagichi"], i: "bolt", f: [F_DATE, F_PLANT, { k: "kwh", type: "num", l: ["Показание с табло", "Tablodagi raqam"], unit: ["кВт·ч", "kVt·soat"], req: 1 }] },
  gas: { t: ["Привоз газа", "Gaz keltirildi"], i: "flame", f: [F_DATE, F_PLANT, { k: "tons", type: "num", l: ["Сколько привезли", "Qancha keltirildi"], unit: ["т", "t"], req: 1 }, { ...F_SUM, req: 0, l: ["Сумма, если известна", "Summa, maʼlum boʻlsa"] }, F_NOTE] },
  repair: { t: ["Ремонт", "Taʼmir"], i: "wrench", f: [F_DATE, F_PLANT, { ...F_LINE, l: ["Где ремонт", "Taʼmir qayerda"], opts: (v) => [...Backend.lines(v.plant).map((l) => [l.id, V(l.name)]), [0, V("Весь завод")]] }, { k: "descr", type: "text", l: ["Что ремонтировали", "Nima taʼmirlandi"], req: 1 }, { k: "cost", type: "num", l: ["Стоимость, если известна", "Narxi, maʼlum boʻlsa"], unit: ["сум", "soʻm"] }] },
  septic: { t: ["Ассенизатор", "Assenizator"], i: "drop", f: [F_DATE, F_PLANT, { ...F_SUM, l: ["Заплатили наличными", "Naqd toʻlandi"] }, F_NOTE] },
  cin: { t: ["Приход денег", "Pul kirimi"], i: "out", f: [F_DATE, { k: "category", type: "choice", l: ["Откуда", "Qayerdan"], opts: fix(["Дилер", "Учредители", "Займ", "Возврат", "Прочее"]) }, { k: "who", type: "text", l: ["От кого", "Kimdan"], req: 1 }, F_SUM, F_NOTE] },
  cout: { t: ["Расход денег", "Pul chiqimi"], i: "hand", f: [F_DATE, { k: "category", type: "choice", l: ["За что", "Nima uchun"], opts: fix(["Аренда", "Налоги", "Банк", "Транспорт", "Канцтовары", "Хозтовары", "Прочее"]) }, { k: "who", type: "text", l: ["Кому", "Kimga"], req: 1 }, F_SUM, F_NOTE] },
  util: { t: ["Коммунальные и охрана", "Kommunal va qoʻriqlash"], i: "bolt", f: [F_DATE, { k: "kind", type: "choice", l: ["Что оплатили", "Nima toʻlandi"], opts: fix(UTIL) }, { k: "place", type: "choice", l: ["Завод", "Zavod"], opts: () => [...PLANTS.map((p) => p.name), "Общее"].map((x) => [x, V(x)]) }, F_SUM, F_NOTE] },
  unexp: { t: ["Непредвиденные", "Kutilmagan xarajatlar"], i: "warn", f: [monthF((m) => [m0(addDays(m, -1)), m]), F_SUM, { ...F_NOTE, l: ["За что", "Nima uchun"], req: 1 }] },
  issue: { t: ["Сообщить о неполадке", "Nosozlik haqida xabar"], i: "wrench", f: [{ ...F_DATE, when: () => false }, F_PLANT, { ...F_LINE, l: ["Где", "Qayerda"] }, { k: "kind", type: "choice", l: ["Что не так", "Nima boʻldi"], opts: fix(["Поломка", "Качество", "Безопасность", "Другое"]) }, { k: "stop", type: "choice", l: ["Линия стоит?", "Liniya toʻxtadimi?"], opts: fix(["да", "нет"]) }, { k: "descr", type: "text", l: ["Коротко, что случилось", "Qisqacha, nima boʻldi"], req: 1 }, { k: "photo", type: "photo", l: ["Фото, если есть", "Surat, boʻlsa"] }] },
  req: { t: ["Моя заявка", "Mening arizam"], i: "hand", f: [{ k: "kind", type: "choice", l: ["Что нужно", "Nima kerak"], opts: fix(["Отгул", "Отпуск", "Аванс", "Не отметился"]) }, { k: "date", type: "day", l: ["На какой день", "Qaysi kunga"] }, { ...F_SUM, when: (v) => v.kind === "Аванс" }, F_NOTE] },
  news: { t: ["Объявление", "Eʼlon"], i: "book", f: [{ ...F_DATE, when: () => false }, { k: "place", type: "choice", l: ["Кому", "Kimga"], opts: fix(["Все", "Наноплекс", "Терраплекс"]) }, { k: "text", type: "text", l: ["Текст объявления", "Eʼlon matni"], req: 1 }] },
  price: { t: ["Цена дилеру", "Diler narxi"], i: "tag", f: [{ k: "price", type: "num", l: ["Цена за упаковку, с сегодняшнего дня", "Bugundan upakovka narxi"], unit: ["$", "$"], req: 1 }] },
  pay: { t: ["Оплата от дилера", "Dilerdan toʻlov"], i: "money", f: [F_DATE, { k: "currency", type: "choice", l: ["Валюта", "Valyuta"], opts: () => [["USD", "$"], ["UZS", L("сум", "soʻm")]] }, { ...F_SUM, unit: null }, F_NOTE] },
  plan: { t: ["План на месяц", "Oylik reja"], i: "target", f: [monthF((m) => [m, m0(addDays(m, 31))]), F_PLANT, { k: "packs", type: "num", l: ["Сколько упаковок за месяц", "Oyiga necha upakovka"], unit: ["уп.", "up."], req: 1 }] },
};
const sumQ = (q) => Object.values(q ?? {}).reduce((a, x) => a + (+x || 0), 0);
function describe(e) {
  const v = e.v, pl = v.plant ? V(plantOf(v.plant).name) : "", ln = v.line ? V(Backend.line(v.line)?.name) : "";
  const q = () => Object.entries(v.qty).filter(([, n]) => +n).map(([k, n]) => `${k.replace("-", " ")} ${L("см", "sm")}: ${num(n)}`).join(", ");
  switch (e.flow) {
    case "prod": return [`${num(sumQ(v.qty))} ${up()}`, `${pl}, ${ln}, ${V(v.shift)}. ${q()}`];
    case "ship": return [`${num(sumQ(v.qty))} ${up()}, ${v.truck}`, `${pl}, ${V(v.transport)}. ${q()}`];
    case "down": return [`${num(v.hours)} ${L("ч", "soat")}, ${v.reason_text || V(v.reason)}`, `${pl}, ${ln}${v.note ? ". " + v.note : ""}`];
    case "lines": return [`${ln}: ${V(v.state)}`, `${pl}, ${L("с", "sana")} ${dm(v.date)}`];
    case "use": return [`${num(sumQ(v.mat))} ${L("т", "t")}`, pl];
    case "raw": return [`${V(v.material)}, ${num(v.tons)} ${L("т", "t")}`, `${pl}, ${V(v.transport)}, ${usd(+v.amount)}`];
    case "power": return [`${num(v.kwh)} ${L("кВт·ч", "kVt·soat")}`, pl];
    case "gas": return [`${num(v.tons)} ${L("т", "t")}`, `${pl}${v.amount ? ", " + uzs(v.amount) : ""}`];
    case "repair": return [v.descr, `${pl}${v.cost ? ", " + uzs(v.cost) : ""}`];
    case "price": return [`${usd(+v.price)} ${L("за упаковку", "upakovkasi")}`, ""];
    case "plan": return [`${num(v.packs)} ${up()}`, `${pl}, ${monthName(v.month)}`];
    case "noship": return [pl, ""];
    case "issue": return [v.descr, `${pl}, ${ln}, ${V(v.kind)}${v.stop === "да" ? ", " + L("линия стоит", "liniya toʻxtagan") : ""}. ${Cap(V(v.state))}`];
    case "req": return [`${V(v.kind)}${v.amount ? " " + uzs(v.amount) : ""}`, `${Backend.worker(v.who)?.name ?? ""}, ${dm(v.date)}${v.note ? ". " + v.note : ""}`];
    case "news": return [v.text, V(v.place)];
    case "pay": return [v.currency === "USD" ? usd(+v.amount) : uzs(v.amount), v.note ?? ""];
    default: return [uzs(v.amount), [v.kind && Cap(V(v.kind)), V(v.category), V(v.place), v.who, pl, v.note].filter(Boolean).join(", ")];
  }
}

// ---------- Каркас ----------
const NAV = () => [["home", "home", L("Главная", "Asosiy")], ...(R().tabs.length ? [["reports", "chart", L("Отчёты", "Hisobot")]] : []), ...(R().flows.length ? [["new", "plus", L("Внести", "Kiritish")], ["log", "list", L("Записи", "Yozuvlar")]] : []), ["more", "more", L("Ещё", "Yana")]];
function shell(cur, top, body) {
  const nav = (n) => NAV().map(([h, i, t]) => `<a href="#${h}" class="${cur === h ? "on" : ""} ${h === "new" ? "add" : ""}" ${cur === h ? 'aria-current="page"' : ""}>${ic(i)}${n ? `<span>${t}</span>` : t}</a>`).join("");
  $("#app").innerHTML = `<aside class="side"><div class="brand">${LOGO}InPulse</div>${nav(1)}</aside><div><header class="top">${top}</header><main class="wrap">${body}</main></div>${cur === "form" ? "" : `<nav class="dock">${nav()}</nav>`}`;
  if (cur === "bare") $("#app").innerHTML = `<div class="bare"><header class="top">${top}</header><main class="wrap">${body}</main></div>`;
  document.documentElement.lang = LANG === "ru" ? "ru" : "uz";
}
const liveNote = () => `<button class="demo re" data-a="again">${L("Данные на", "Maʼlumot vaqti:")} ${Backend.updated()} · <u>${L("обновить", "yangilash")}</u></button>`;
const roleBtn = () => Backend.live ? `<a class="role" href="#more">${ic("user")}${roleName(S.role)}</a>` : `<button class="role" data-a="role">${ic("user")}${roleName(S.role)}${ic("down")}</button>`;
const brandBar = () => `<div class="wrap bar">${LOGO}<div class="brand">InPulse</div>${roleBtn()}</div>`;
const titleBar = (t, back) => `<div class="wrap bar">${back ? `<button class="ib" data-a="back" aria-label="${L("Назад", "Orqaga")}">${ic("left")}</button>` : ""}<h1>${t}</h1>${back ? "" : roleBtn()}</div>`;
const dateLabel = (d) => d === today() ? L("Сегодня", "Bugun") + ", " + dayName(d) : d === addDays(today(), -1) ? L("Вчера", "Kecha") + ", " + dayName(d) : dayName(d);
const dateBar = (m) => `<div class="date"><button class="ib" data-a="day" data-d="-1" aria-label="${L("День назад", "Oldingi kun")}">${ic("left")}</button><button class="d" data-a="pick">${m ? monthName(S.date) + `, ${L("по", "")} ${dm(S.date)}` : dateLabel(S.date)}</button><button class="ib" data-a="day" data-d="1" ${S.date >= today() ? "disabled" : ""} aria-label="${L("День вперёд", "Keyingi kun")}">${ic("right")}</button></div>`;
const meter = (pct, pass) => `<div class="meter"><i style="width:${Math.min(100, pct)}%"></i><u style="left:${Math.min(99, pass)}%"></u></div>`;
function chart(series) {
  const max = Math.max(1, ...series.map((x) => x.day + x.night));
  return `<div class="chart" role="group" aria-label="${L("Выпуск за 14 дней", "14 kunlik ishlab chiqarish")}">${series.map((x) => `<button data-a="to" data-d="${x.d}" class="${x.d === S.date ? "on" : ""}" title="${dm(x.d)}: ${num(x.day + x.night)} ${up()} (${V("день")} ${num(x.day)}, ${V("ночь")} ${num(x.night)})" aria-label="${dm(x.d)}: ${num(x.day + x.night)} ${up()}">${x.night ? `<b class="n" style="height:${x.night / max * 80}%"></b>` : ""}${x.day ? `<b class="y" style="height:${x.day / max * 80}%"></b>` : ""}<span>${+x.d.slice(8)}</span></button>`).join("")}</div>`;
}
const item = (icon, cls, b, s, right = "", attr = "") => `<${attr.startsWith("href") ? "a" : attr ? "button" : "div"} ${attr}><span class="pill ${cls}">${ic(icon)}</span><span class="t"><b>${b}</b>${s ? `<span>${s}</span>` : ""}</span>${right}</${attr.startsWith("href") ? "a" : attr ? "button" : "div"}>`;
const tile = (l, b, s, h) => `<a class="tile" href="#${h}"><span>${l}</span><b>${b}</b><span>${s}</span></a>`;
const flowBtns = () => `<div class="grid">${R().flows.map((f, i) => `<a class="big ${i ? "" : "hot"}" href="#new-${f}">${ic(FLOWS[f].i)}${L(...FLOWS[f].t)}</a>`).join("")}</div>`;

// ---------- Главная ----------
const DAY = { full: ["смена", "smena"], half: ["полсмены", "yarim smena"], miss: ["не был", "kelmagan"], in: ["на смене", "smenada"], plan: ["по графику", "reja boʻyicha"], free: ["отгул", "javob"], off: ["выходной", "dam"] };
function calendar(p, planned) { // месяц целиком: прошедшие дни из табеля, будущие по графику
  const first = p.days[0].d, n = dim(first), pad = (new Date(first + "T00:00Z").getUTCDay() + 6) % 7;
  const week = LANG === "ru" ? ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] : ["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"].map((x) => L("", x));
  return `<div class="cal">${week.map((x) => `<em>${x}</em>`).join("")}${"<i></i>".repeat(pad)}${Array.from({ length: n }, (_, i) => { const d = addDays(first, i), a = p.days[i] ?? { s: planned?.(d) ? "plan" : "off" }; return `<span class="${a.s}" title="${dm(d)}: ${L(...DAY[a.s])}${a.tin ? `, ${a.tin}${a.tout ? "–" + a.tout : ""}` : ""}">${i + 1}</span>`; }).join("")}</div>
  <div class="key">${["full", "half", "miss", ...(planned ? ["plan"] : [])].map((k) => `<span><i class="${k}"></i>${L(...DAY[k])}</span>`).join("")}</div>`;
}
const slip = (p) => kv(L("Полных смен", "Toʻliq smena"), `${p.full} × ${num(p.rate)}`) + (p.half ? kv(L("Полсмены", "Yarim smena"), `${p.half} × ${num(p.rate / 2)}`) : "") + kv(L("Часов", "Soat"), num(p.hours)) + (p.late ? kv(L("Опозданий", "Kechikish"), p.late, "warnt") : "") + (p.miss ? kv(L("Не был на смене", "Smenaga kelmagan"), p.miss, "badt") : "") + kv(L("Начислено", "Hisoblandi"), uzs(p.sum)) + (p.advance ? kv(L("Аванс", "Avans"), "−" + uzs(p.advance)) : "") + kv(L("К выплате", "Toʻlanadi"), uzs(p.sum - p.advance), "good");
const reqState = (e) => e.status === "ok" ? L("одобрено", "tasdiqlandi") : e.status === "wait" ? L("ждёт", "kutmoqda") : L("не принято", "qabul qilinmadi");
function viewCabinet() {
  const c = Backend.cabinet(), t = c.today, last = c.team.at(-1), mx = Math.max(c.norm * 1.15, ...c.team.map((x) => x.n));
  const state = t.s === "in" ? L(`На смене с ${t.tin}`, `Smenada, ${t.tin} dan`) : t.unit ? L(`Сегодня отработано: ${t.tin}–${t.tout}`, `Bugun ishlandi: ${t.tin}–${t.tout}`) : c.next ? L(`Следующая смена: ${dayName(c.next)}, ${V(c.shift)}`, `Keyingi smena: ${dayName(c.next)}, ${VAL[c.shift]}`) : "";
  const reqs = Backend.entries("worker").filter((e) => e.flow === "req").slice(0, 3);
  shell("home", `${brandBar()}<div class="hero"><div class="wrap"><div><div class="lab">${esc(c.w.name)}, ${V(c.w.cat).toLowerCase()}. ${monthName(today()).split(" ")[0]}, ${L("заработано", "ishlab topildi")}</div><div class="huge" style="font-size:clamp(38px,11vw,60px)">${num(c.now.sum)} <small>${L("сум", "soʻm")}</small></div><div class="leg"><span>${L("Смен", "Smena")}: ${num(c.now.full + c.now.half / 2)}</span><span>${L("Часов", "Soat")}: ${num(c.now.hours)}</span></div></div><div class="plan"><b>${state}</b></div></div></div><div class="wrap demo">${L("Демо: человек и цифры придуманы", "Demo: odam va raqamlar toʻqima")}</div>`,
  `<section><div class="grid"><a class="big hot" href="#new-issue">${ic("wrench")}${L(...FLOWS.issue.t)}</a><a class="big" href="#new-req">${ic("hand")}${L("Отгул, отпуск, аванс", "Javob, taʼtil, avans")}</a></div></section>
  <div class="cols"><div>${sec(L("Мой месяц", "Mening oyim"), calendar(c.now, c.planned))}
  ${last ? sec(L("Моя смена против нормы", "Smenamiz va norma"), `<div class="team">${c.team.map((x) => `<div><span class="mute">${dm(x.d)}</span><div class="meter"><i style="width:${x.n / mx * 100}%${x.n < c.norm ? ";background:var(--night)" : ""}"></i><u style="left:${c.norm / mx * 100}%"></u></div><b class="num">${num(x.n)}</b></div>`).join("")}</div><p class="note">${L(`Черта: норма ${num(c.norm)} уп. за смену. Последняя смена: ${last.n >= c.norm ? "норма сделана" : "не хватило " + num(c.norm - last.n)}.`, `Chiziq: smena normasi ${num(c.norm)} up. Oxirgi smena: ${last.n >= c.norm ? "norma bajarildi" : num(c.norm - last.n) + " yetmadi"}.`)}</p>`) : ""}</div>
  <div>${c.news.length ? sec(L("Объявления", "Eʼlonlar"), `<div class="list">${c.news.map((e) => item("book", "", esc(e.v.text), `${dm(e.at)}, ${roleName(e.by)}`)).join("")}</div>`) : ""}
  ${sec(L("Расчётный лист", "Hisob varaqasi"), `<details open><summary><div class="row"><b>${monthName(today())}, ${L("на сегодня", "bugungi")}</b></div></summary>${slip(c.now)}</details><details><summary><div class="row"><b>${monthName(c.was.days[0].d)}</b><b class="num">${uzs(c.was.sum)}</b></div></summary>${slip(c.was)}</details>`)}
  ${reqs.length ? sec(L("Мои заявки", "Arizalarim"), `<div class="list">${reqs.map((e) => { const [a, b] = describe(e); return item("hand", e.status === "ok" ? "ok" : e.status === "off" ? "bad" : "warn", esc(a), esc(b), `<span class="tag">${reqState(e)}</span>`, `data-a="entry" data-id="${e.id}"`); }).join("")}</div>`) : ""}</div></div>`);
}
function viewIssues() {
  const l = ["owner", "director", "tech"].includes(S.role) ? Backend.issues() : [], can = S.role === "tech";
  shell("home", titleBar(L("Неполадки", "Nosozliklar"), 1), l.map((e) => { const v = e.v, done = v.state === "готово", min = done ? Math.max(1, Math.round((Date.parse(v.doneAt) - Date.parse(e.at)) / 6e4)) : 0;
    return `<section><div class="row mute"><span>${dm(e.at)} ${e.at.slice(11)}, ${esc(v.who ? Backend.worker(v.who).name : roleName(e.by))}</span><span class="tag ${done ? "" : "warn"}">${V(v.state)}</span></div><h2 style="margin-block:4px">${esc(v.descr)}</h2><p>${V(PLANTS[v.plant - 1].name)}, ${V(Backend.line(v.line)?.name)}, ${V(v.kind).toLowerCase()}</p>${v.stop === "да" && !done ? `<div class="alert bad">${ic("stop")}<span>${L("Линия стоит", "Liniya toʻxtagan")}</span></div>` : ""}${v.photo ? `<img class="ph" src="${esc(v.photo)}" alt="${L("Фото неполадки", "Nosozlik surati")}">` : ""}${done ? `<p class="mute">${L("Решено за", "Hal qilindi:")} ${min < 60 ? `${min} ${L("мин", "daqiqa")}` : `${num(min / 60, 1)} ${L("ч", "soat")}`}</p>` : can ? `<div class="two">${v.state === "новая" ? `<button class="cta" data-a="issue" data-id="${e.id}" data-v="в работе">${L("Беру в работу", "Ishga olaman")}</button>` : ""}<button class="cta ${v.state === "новая" ? "sec" : ""}" data-a="issue" data-id="${e.id}" data-v="готово">${L("Готово", "Tayyor")}</button></div>` : ""}</section>`; }).join("") || none(L("Неполадок нет.", "Nosozlik yoʻq.")));
}
function viewHome() {
  if (S.role === "worker") return viewCabinet();
  const d = Backend.home(S.role, S.date), left = d.todo.filter((x) => !x.done);
  let top = brandBar(), b = "";
  if (d.series) {
    const n = d.day + d.night, pct = d.plan ? Math.round(d.month * 100 / d.plan) : null;
    top += `<div class="wrap">${dateBar()}</div><div class="hero"><div class="wrap"><div><div class="lab">${L("Выпущено за сутки", "Sutkada ishlab chiqarildi")}</div><div class="huge">${num(n)} <small>${up()}</small></div>
      <div class="leg"><span><i class="y"></i>${Cap(V("день"))} ${num(d.day)}</span><span><i class="n"></i>${Cap(V("ночь"))} ${num(d.night)}</span></div>
      ${pct == null ? "" : `<div class="plan"><div class="row"><span>${L("План месяца", "Oylik reja")}: ${num(d.month)} ${L("из", "/")} ${num(d.plan)}</span><b>${pct}%</b></div>${meter(pct, d.passed)}${L(`Прошло ${d.passed}% месяца`, `Oyning ${d.passed}% oʻtdi`)}</div>`}</div>${chart(d.series)}</div></div>`;
  } else top += `<div class="wrap" style="padding-bottom:22px"><div class="huge" style="font-size:34px;line-height:1.1">${left.length ? L(`Осталось внести: ${left.length}`, `Kiritish kerak: ${left.length}`) : d.todo.length ? L("На сегодня всё внесено", "Bugungi hammasi kiritildi") : dayName(today())}</div></div>`;
  top += `<div class="wrap">${Backend.live ? liveNote() : `<div class="demo">${L("Демо: все цифры придуманы", "Demo: barcha raqamlar toʻqima")}</div>`}</div>`;

  if (d.todo.length) b += `<section><h2>${L("Нужно внести", "Kiritish kerak")}</h2><div class="list">${d.todo.map((x, i) => x.done ? item("check", "ok", x.text, x.sub, `<span class="tag">${L("Готово", "Tayyor")}</span>`) : item(FLOWS[x.flow].i, "warn", esc(x.text), esc(x.sub), ic("right"), `data-a="todo" data-i="${i}"`)).join("")}</div>${R().flows.includes("noship") && left.length ? `<a class="cta sec" href="#new-noship">${L("Сегодня отгрузок не было", "Bugun joʻnatish boʻlmadi")}</a>` : ""}</section>`;
  if (!R().tabs.includes("pr") && R().flows.length) b += `<section><h2>${L("Внести данные", "Maʼlumot kiritish")}</h2>${flowBtns()}</section>`;
  const att = d.attention.length ? `<section><h2>${L("Требует внимания", "Eʼtibor bering")}</h2><div class="list">${d.attention.map((x) => item(x.icon, x.lvl, esc(x.text), esc(x.sub), ic("right"), `href="#${x.go}"`)).join("")}</div></section>` : "";
  const unit = d.unit ? `<section id="unit"><h2>${L("Расход на упаковку", "Bir upakovkaga sarf")}</h2><div class="list">${d.unit.map((u) => { const bad = u.delta > 5; return `<div><span class="pill ${bad ? "warn" : ""}">${ic(u.k === "kg" ? "flask" : "bolt")}</span><span class="t"><b>${u.k === "kg" ? L("Сырьё", "Xomashyo") : L("Свет", "Elektr")}</b><span>${L("было", "avval")} ${num(u.was)}</span></span><span class="r"><b class="num" style="font-size:20px">${num(u.now)} ${u.k === "kg" ? L("кг", "kg") : L("кВт·ч", "kVt·soat")}</b><br><span class="${bad ? "warnt" : "mute"}">${u.delta == null ? "—" : (u.delta > 0 ? "+" : "−") + num(Math.abs(u.delta), 1) + "%"}</span></span></div>`; }).join("")}</div><p class="note">${L("Последние 7 дней против трёх недель до них. Рост показывает, где могут теряться деньги.", "Oxirgi 7 kun undan oldingi uch hafta bilan. Oʻsish pul qayerda yoʻqolayotganini koʻrsatadi.")}</p></section>` : "";
  const plants = d.plants ? `<section><h2>${L("Заводы", "Zavodlar")}</h2>${d.plants.map((p) => { const pct = p.plan ? Math.round(p.month * 100 / p.plan) : 0; return `<div class="blk"><div class="row"><h3>${V(p.name)}</h3><b class="num">${num(p.day + p.night)} ${up()}</b></div>${p.plan ? meter(pct, d.passed) : ""}<div class="row mute"><span>${L("За месяц", "Oy boʻyicha")} ${num(p.month)}</span><span>${p.plan ? pct + "%" : L("план не задан", "reja berilmagan")}</span></div></div>`; }).join("")}</section>` : "";
  const T = [];
  if (d.ship) T.push(tile(L("Отгружено за сутки", "Sutkada joʻnatildi"), `${num(d.ship.day)} ${up()}`, `${L("машин", "mashina")}: ${d.ship.cars}`, "reports-sh"));
  if (d.stock != null) T.push(tile(L("На складе сейчас", "Hozir omborda"), `${num(d.stock)} ${up()}`, d.fin ? usd(d.fin.stockUsd) : L("по учёту", "hisob boʻyicha"), "reports-st"));
  if (d.dealer) T.push(tile(d.dealer.dealer.debt >= 0 ? L("Долг дилера", "Diler qarzi") : L("Аванс дилера", "Diler avansi"), usd(Math.abs(d.dealer.dealer.debt)), `${L("цена", "narx")} ${usd(d.dealer.price)}`, "reports-dl"));
  if (d.fin) T.push(tile(L("Результат месяца", "Oy natijasi"), `<span style="display:inline;font:inherit;color:inherit">${usd(d.fin.result)}</span>`, d.fin.costTotal && !Backend.missing?.(d.fin).length ? L("после затрат", "xarajatlardan keyin") : Backend.live ? L("не всё внесено", "hammasi kiritilmagan") : L("после затрат", "xarajatlardan keyin"), "reports-fn"));
  if (d.raw && !d.fin) T.push(tile(L("Сырья за месяц", "Oylik xomashyo"), `${num(d.raw.tons)} ${L("т", "t")}`, `${L("поставок", "yetkazish")}: ${d.raw.n}`, "reports-rw"));
  if (d.book && !d.fin) T.push(tile(L("Расходы за месяц", "Oylik chiqim"), mlrd(Object.entries(d.book).reduce((a, [k, x]) => k === "приход" ? a : a + x, 0)), L("сум", "soʻm"), "reports-bk"));
  if (T.length) b += `<section><div class="tiles">${T.join("")}</div></section>`;
  b += d.series ? `<div class="cols"><div>${att}${plants}</div><div>${unit}</div></div>` : att;
  shell("home", top, b);
}

// ---------- Отчёты ----------
const cell = (x) => `<td class="${x ? "" : "z"}">${x == null ? "" : num(x)}</td>`;
function matrixT(m) {
  // строки — бренды, столбцы — толщины: так таблица помещается на телефон; пустое не показываем
  const js = m.brands.map((_, j) => j).filter((j) => m.cells.some((r) => r[j])), is = m.sizes.map((_, i) => i).filter((i) => m.cells[i].some(Boolean));
  if (!js.length) return "";
  const sum = (a) => a.reduce((x, y) => x + (y ?? 0), 0);
  return `<div class="scroll"><table><tr><th>${L("Бренд", "Brend")}</th>${is.map((i) => `<th>${m.sizes[i]} ${L("см", "sm")}</th>`).join("")}<th>${L("Всего", "Jami")}</th></tr>${js.map((j) => `<tr><td>${m.brands[j]}</td>${is.map((i) => cell(m.cells[i][j])).join("")}<td><b>${num(sum(m.cells.map((r) => r[j])))}</b></td></tr>`).join("")}${js.length > 1 ? `<tr class="sum"><td>${L("Итого", "Jami")}</td>${is.map((i) => `<td>${num(sum(m.cells[i]))}</td>`).join("")}<td>${num(m.total)}</td></tr>` : ""}</table></div>`;
}
const monthMatrix = (brands) => { const sizes = [...new Set(brands.flatMap((b) => b.rows.map((r) => r.size)))], cells = sizes.map((s) => brands.map((b) => b.rows.find((r) => r.size === s)?.month ?? null)); return { brands: brands.map((b) => b.name), sizes, cells, total: cells.flat().reduce((a, x) => a + (x ?? 0), 0) }; };
const bars = (rows, f, cls = "") => { const mx = Math.max(1, ...rows.map((r) => r[1])); return `<div class="bars">${rows.map(([n, x]) => `<div><div class="row"><span>${n}</span><b class="num">${f(x)}</b></div><div class="b ${cls}" style="width:${x / mx * 100}%"></div></div>`).join("")}</div>`; };
const kv = (n, x, c = "") => `<div class="row" style="padding:7px 0"><span>${n}</span><b class="num ${c}">${x}</b></div>`;
const fig = (l, x, u = "") => `<div><div class="mute">${l}</div><div class="fig" style="font-size:clamp(23px,7vw,34px)">${x} <small>${u}</small></div></div>`;
const none = (t) => `<p class="empty">${t}</p>`;
const sec = (h, x) => `<section><h2>${h}</h2>${x}</section>`;
const sinceM = (m) => m.total ? `<h3 style="margin-top:18px">${L("С начала месяца", "Oy boshidan")}</h3>${matrixT(m)}` : "";
const RENDER = {
  tm: (d) => `<div class="cols"><div>${sec(L("Кто на смене", "Kim smenada"), d.today.map((p) => `<div class="blk"><div class="row"><h3>${V(p.name)}</h3><b class="num">${p.inn.length || p.was.length} ${L("чел.", "kishi")}</b></div><p class="mute">${(p.inn.length ? p.inn : p.was).map((x) => `${esc(x.w.name)} ${x.a.tin}`).join(", ") || L("никого", "hech kim")}</p>${p.miss.length ? `<div class="alert">${ic("warn")}<span>${L("Нет отметки", "Belgi yoʻq")}: ${p.miss.map((x) => esc(x.w.name)).join(", ")}</span></div>` : ""}</div>`).join(""))}
    ${sec(L("Зарплаты за месяц", "Oylik ish haqi"), `<div class="fig">${num(d.total)} <small>${L("сум", "soʻm")}</small></div>${bars(PLANTS.map((p) => [V(p.name), d.rows.filter((r) => r.plant === p.id).reduce((a, r) => a + r.sum, 0)]), mlrd)}${bars(Object.keys(CATS).map((c) => [V(c), d.rows.filter((r) => r.cat === c).reduce((a, r) => a + r.sum, 0)]), mlrd, "alt")}`)}</div>
    ${sec(L("По людям", "Xodimlar boʻyicha"), d.rows.map((r) => `<details><summary><div class="row"><b>${esc(r.name)}</b><b class="num">${uzs(r.sum)}</b></div><div class="row mute"><span>${V(r.cat)}, ${V(PLANTS[r.plant - 1].name)}</span><span class="${r.miss ? "badt" : ""}">${num(r.full + r.half / 2)} ${L("смен", "smena")}</span></div></summary>${calendar(r)}${slip(r)}</details>`).join(""))}</div>`,
  st: (d) => `<div class="cols">${d.plants.map((p) => sec(V(p.name), `<div class="fig">${num(p.total)} <small>${up()}</small></div>${matrixT(p)}`)).join("")}</div>`,
  pr: (d) => `<div class="cols">${d.plants.map((p) => { const pct = p.plan ? Math.round(p.month * 100 / p.plan) : 0; return sec(V(p.name), `${p.stopped.map((l) => `<div class="alert bad">${ic("stop")}<span>${V(l.name)} ${V("стоит")}${l.since ? ` ${L("с", "–")} ${dm(l.since)}, ${l.days} ${L("дн.", "kun")}` : ""}</span></div>`).join("")}
    <div class="pair">${fig(L("За сутки", "Sutkada"), num(p.day + p.night))}${fig(L("За месяц", "Oy boʻyicha"), num(p.month))}</div>${p.plan ? `${meter(pct, d.passed)}<p class="mute">${L(`План ${num(p.plan)}: сделано ${pct}%, прошло ${d.passed}% месяца`, `Reja ${num(p.plan)}: bajarildi ${pct}%, oyning ${d.passed}% oʻtdi`)}</p>` : ""}
    ${p.brands.filter((b) => b.rows.some((r) => r.day + r.night)).map((b) => `<h3 style="margin-top:18px">${b.name}</h3><div class="scroll"><table><tr><th>${L("Толщина", "Qalinlik")}</th><th>${Cap(V("день"))}</th><th>${Cap(V("ночь"))}</th><th>${L("Сутки", "Sutka")}</th></tr>${b.rows.filter((r) => r.day + r.night).map((r) => `<tr><td>${r.size} ${L("см", "sm")}</td>${[r.day, r.night, r.day + r.night].map(cell).join("")}</tr>`).join("")}</table></div>`).join("")}${sinceM(monthMatrix(p.brands))}`); }).join("")}</div>`,
  sh: (d) => `<div class="cols">${d.plants.map((p) => sec(V(p.name), `<div class="pair">${fig(L("За сутки", "Sutkada"), num(p.day.total))}${fig(L("За месяц", "Oy boʻyicha"), num(p.month.total))}</div>
    ${p.trucks.length ? `<div class="list">${p.trucks.map((t) => item("truck", "", esc(t.truck), `${t.time}, ${V(t.transport)}. ${t.items.map((x) => `${x.name} ${L("см", "sm")}: ${num(x.packs)}`).join(", ")}`, `<b class="num">${num(t.items.reduce((a, x) => a + x.packs, 0))}</b>`)).join("")}</div>` : none(p.none ? L("Отмечено: отгрузок не было.", "Belgilandi: joʻnatish boʻlmadi.") : L("За этот день отгрузок нет.", "Bu kuni joʻnatish yoʻq."))}
    ${sinceM(p.month)}`)).join("")}</div>`,
  rw: (d) => { const t = d.rows.reduce((a, r) => a + +r.tons, 0), u = d.rows.reduce((a, r) => a + +r.amount, 0);
    return sec(L("Приход за месяц", "Oylik kirim"), d.rows.length ? `<div class="pair">${fig(L("Пришло", "Keldi"), num(t), L("т", "t"))}${fig(L("Счета", "Hisoblar"), usd(u))}</div><p class="mute">${L("Средняя цена", "Oʻrtacha narx")} ${num(u / t / 1000)} $/${L("кг", "kg")}</p>
    ${d.rows.map((r) => { const e = r.exp.reduce((a, x) => a + +x[1], 0); return `<details><summary><div class="row"><b>${dm(r.date)}, ${V(r.material)}</b><b class="num">${num(r.tons)} ${L("т", "t")}</b></div><div class="row mute"><span>${V(r.plant)}, ${V(r.transport)}</span><span class="${r.customs == null ? "warnt" : ""}">${r.customs == null ? L("нет растаможки", "bojxona yoʻq") : usd(+r.amount)}</span></div></summary>${kv(L("Цена", "Narx"), `${num(r.price)} $/${L("кг", "kg")}`)}${kv(L("Счёт-фактура", "Hisob-faktura"), usd(+r.amount))}${kv(L("Растаможка", "Bojxona"), uzs(r.customs))}${kv(L("Расход по поставке", "Yetkazish xarajati"), uzs(e))}<p class="mute">${r.exp.map((x) => `${V(x[0])} ${num(x[1])}`).join(", ")}</p></details>`; }).join("")}` : none(L("В этом месяце поставок не было.", "Bu oyda xomashyo kelmadi."))); },
  dn: (d) => `<div class="cols"><div>${Backend.live ? "" : `<section><a class="cta sec" href="#issues">${ic("wrench")}${L("Неполадки от людей", "Xodimlar xabarlari")}: ${Backend.issues().filter((e) => e.v.state !== "готово").length}</a></section>`}${sec(L("Линии сейчас", "Liniyalar hozir"), `<div class="list">${d.lines.map((l) => item(l.stopped ? "stop" : "check", l.stopped ? "bad" : "ok", V(l.name), V(l.plant), `<span class="tag">${l.stopped ? `${V("стоит")}${l.days ? ` ${l.days} ${L("дн.", "kun")}` : ""}` : V("работает")}</span>`)).join("")}</div>`)}
    ${sec(L("Простои за месяц", "Oylik toʻxtashlar"), d.hours ? `<div class="fig">${num(d.hours)} <small>${L("часов", "soat")}</small></div>${bars(d.reasons.map(([n, x]) => [V(n), x]), (x) => `${num(x)} ${L("ч", "soat")}`, "alt")}<div class="list">${d.down.map((r) => item("clock", "", `${dm(r.date)}, ${V(r.reason)}`, `${r.line}${r.note ? ". " + esc(r.note) : ""}`, `<b class="num">${num(r.hours)} ${L("ч", "soat")}</b>`)).join("")}</div>` : none(L("Простоев не отмечено.", "Toʻxtash belgilanmagan.")))}</div>
    ${sec(L("Ремонты за месяц", "Oylik taʼmirlar"), d.repairs.length ? `<div class="list">${d.repairs.map((r) => item("wrench", "", esc(r.descr), `${dm(r.date)}, ${r.line}`, `<b class="num">${r.cost ? mlrd(+r.cost) : "—"}</b>`)).join("")}</div><p class="note">${L("Суммы в сумах.", "Summalar soʻmda.")}</p>` : none(L("Ремонтов не было.", "Taʼmir boʻlmadi.")))}</div>`,
  dl: (d) => { const x = d.dealer; return `<div class="cols"><div>${sec(x.debt >= 0 ? L("Долг дилера", "Diler qarzi") : L("Аванс дилера", "Diler avansi"), `<div class="fig" style="font-size:44px">${usd(Math.abs(x.debt))}</div>${kv(L("Отгружено на сумму", "Joʻnatilgan summa"), usd(x.accrued))}${kv(L("Оплачено", "Toʻlangan"), usd(x.paid))}${kv(L("Цена за упаковку", "Upakovka narxi"), usd(d.price))}${d.sales.unpriced ? `<div class="alert">${ic("warn")}<span>${L(`${num(d.sales.unpriced)} уп. отгружено до того, как внесли цену. В долг они не вошли.`, `${num(d.sales.unpriced)} up. narx kiritilishidan oldin joʻnatilgan. Qarzga kirmagan.`)}</span></div>` : ""}${x.noRate ? `<div class="alert">${ic("warn")}<span>${L(`Оплат без курса: ${x.noRate}. В расчёт не вошли.`, `Kurssiz toʻlovlar: ${x.noRate}. Hisobga kirmagan.`)}</span></div>` : ""}`)}
    ${sec(L("Продажи за месяц", "Oylik sotuv"), `<div class="pair">${fig(L("Сумма", "Summa"), usd(d.sales.month))}${fig(L("Упаковок", "Upakovka"), num(d.sales.monthPacks))}</div>${bars(d.sales.brands.map((b) => [b.name, b.sum]), usd)}`)}</div>
    ${sec(L("Оплаты за месяц", "Oylik toʻlovlar"), `<div class="fig">${usd(x.monthPaid)}</div><div class="list">${x.payments.map((p) => item("money", "ok", p.currency === "USD" ? usd(p.amount) : uzs(p.amount), `${dm(p.date)}${p.note ? ", " + esc(p.note) : ""}`, p.currency === "USD" ? "" : `<b class="num">${usd(p.usd)}</b>`)).join("")}</div><p class="note">${Backend.live ? L("Сумы пересчитаны по курсу ЦБ на день оплаты.", "Soʻm toʻlov kunidagi MB kursi boʻyicha hisoblangan.") : `${L("Сумы пересчитаны в доллары по демо-курсу", "Soʻm demo kurs boʻyicha dollarga oʻtkazildi")} ${num(RATE)}.`}</p>`)}</div>`; },
  bk: (d) => { const out = d.totals.filter(([k, x]) => k !== "приход" && x).sort((a, b) => b[1] - a[1]), inn = d.totals.find(([k]) => k === "приход")[1];
    return `<div class="cols">${sec(L("Расходы за месяц", "Oylik chiqimlar"), `<div class="fig">${mlrd(out.reduce((a, x) => a + x[1], 0))} <small>${L("сум", "soʻm")}</small></div>${bars(out.map(([k, x]) => [Cap(V(k)), x]), mlrd)}${kv(L("Приход, кроме дилера", "Kirim, dilerdan tashqari"), uzs(inn))}`)}${sec(L("Записи", "Yozuvlar"), `<div class="list">${d.rows.map((r) => item(r.kind === "приход" ? "out" : "hand", r.kind === "приход" ? "ok" : "", Cap(V(r.kind)) + (r.category ? ", " + V(r.category) : ""), [dm(r.date), esc(r.who), esc(r.note)].filter(Boolean).join(", "), `<b class="num">${r.currency === "USD" ? usd(r.amount) : mlrd(r.amount)}</b>`)).join("") || none(L("Записей пока нет.", "Yozuvlar hali yoʻq."))}</div>`)}</div>`; },
  fn: (d) => { const c = d.costs ?? {}, N = { salaries: ["Зарплаты", "Ish haqi"], raw: ["Сырьё", "Xomashyo"], customs: ["Растаможка", "Bojxona"], rawExp: ["Расход по поставкам", "Yetkazish xarajatlari"], utilities: ["Свет, газ, охрана и прочее", "Elektr, gaz, qoʻriqlash va b."], expense: ["Расходы бухгалтерии", "Buxgalteriya chiqimlari"], repairs: ["Ремонты", "Taʼmirlar"], unexpected: ["Непредвиденные", "Kutilmagan"] };
    return `<div class="cols"><div>${sec(L("Результат месяца", "Oy natijasi"), `<div class="fig ${d.result == null ? "" : d.result >= 0 ? "good" : "badt"}" style="font-size:46px">${d.result > 0 ? "+" : ""}${usd(d.result)}</div>${kv(L("Продажи", "Sotuv"), usd(d.sales.month))}${kv(L("Затраты", "Xarajatlar"), usd(d.costTotal))}${Backend.live && Backend.missing(d).length ? `<div class="alert">${ic("warn")}<span>${L("Это ещё не прибыль. За месяц не внесены", "Bu hali foyda emas. Oy uchun kiritilmagan")}: ${Backend.missing(d).join(", ")}.</span></div>` : ""}${Backend.live ? `<p class="note">${d.costs ? c.salaries == null ? L("Зарплаты пока не вошли: табель ещё не подключён.", "Ish haqi hali kirmagan: tabel ulanmagan.") : "" : L("Нет курса ЦБ на этот день, затраты не посчитаны.", "Bu kunga MB kursi yoʻq, xarajatlar hisoblanmadi.")}</p>` : ""}`)}
    ${sec(L("На одну упаковку", "Bitta upakovkaga"), kv(L("Затраты", "Xarajat"), usd(d.perPack)) + kv(L("Цена дилеру", "Diler narxi"), usd(d.price)) + kv(L("Остаётся", "Qoladi"), usd(d.perPack == null || d.price == null ? null : d.price - d.perPack), d.price >= d.perPack ? "good" : "badt") + `<p class="note">${L("Грубо: все затраты месяца делятся на выпуск месяца.", "Taxminan: oy xarajatlari oylik ishlab chiqarishga boʻlinadi.")}</p>`)}</div>
    <div>${sec(L("Куда ушли деньги", "Pul qayerga ketdi"), bars(Object.entries(c).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).map(([k, x]) => [L(...N[k]), x]), usd))}
    ${sec(L("Товар на складах", "Ombordagi mahsulot"), d.stock.map((p) => kv(`${V(p.plant)}, ${num(p.packs)} ${up()}`, usd(p.usd))).join("") + kv(L("Всего", "Jami"), usd(d.stockUsd)))}</div></div>`; },
};
function viewReports(tab) {
  const T = R().tabs; if (!T.length) return go("home"); if (!T.includes(tab)) tab = T.includes(S.tab) ? S.tab : T[0]; S.tab = tab;
  const d = Backend.report(S.role, tab, S.date), month = ["rw", "dn", "dl", "bk", "tm", "fn"].includes(tab);
  shell("reports", `${titleBar(L("Отчёты", "Hisobotlar"))}<div class="wrap"><div class="tabs">${T.map((t) => `<a href="#reports-${t}" class="${t === tab ? "on" : ""}">${L(...TAB[t])}</a>`).join("")}</div>${tab === "st" ? `<div class="demo">${Backend.live ? L("Остаток на сейчас", "Hozirgi qoldiq") : L("Остаток на сейчас. Демо-данные.", "Hozirgi qoldiq. Demo maʼlumotlar.")}</div>` : dateBar(month)}${Backend.live ? liveNote() : ""}${tab === "pr" ? `<div style="padding-bottom:18px">${chart(d.series)}</div>` : ""}</div>`, RENDER[tab](d));
  const on = $(".tabs .on"); if (on) on.parentNode.scrollLeft = on.offsetLeft - 60;
}

// ---------- Ввод ----------
let F = null;
const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => x.toString(16).padStart(2, "0")).join(""); // номер записи: повтор при плохой связи не задвоит её
const draftKey = () => `draft-${S.role}-${F.flow}`;
function openForm(flow) {
  Backend.prep?.(flow); // с настоящей базой сначала ждём, что уже внесено
  const cfg = FLOWS[flow], p = S.preset ?? {}; S.preset = null;
  const e = p.edit ? Backend.entry(p.edit) : null, draft = !e && !p.v ? mem.get(`draft-${S.role}-${flow}`) : null;
  F = { flow, edit: e?.id ?? null, v: e ? structuredClone(e.v) : { date: today(), ...(draft?.day === today() ? draft.v : {}), ...p.v }, err: [], brand: null, restored: draft?.day === today(), key: newKey() };
  for (const f of cfg.f) if (f.type === "choice" && (!f.when || f.when(F.v))) { const o = f.opts(F.v); if (o.length === 1) F.v[f.k] ??= o[0][0]; }
  loadExisting(); drawForm();
}
function loadExisting() { // за эту смену/день уже внесено — открываем старые цифры для исправления
  if (F.flow === "plan" || F.flow === "unexp") { F.v.month ??= m0(today()); F.v.date = F.v.month < m0(today()) ? F.v.month : today(); }
  if (F.flow === "price") F.v.date = today();
  if (F.edit && !F.auto) return;
  const e = Backend.existing(F.flow, F.v);
  if (e) { F.auto = true; F.edit = e.id; F.v = structuredClone(e.v); }
  else if (F.auto) { F.auto = false; F.edit = null; for (const k of ["qty", "mat", "kwh", "price", "packs"]) delete F.v[k]; }
}
const parse = (s) => { const x = String(s).replace(/[\s\u00a0]/g, "").replace(",", "."); return x === "" ? null : /^\d*\.?\d*$/.test(x) && x !== "." ? +x : NaN; };
const show = (x) => x == null ? "" : String(x).replace(".", ",");
function drawField(f) {
  const v = F.v, id = "f-" + f.k, lab = L(...f.l);
  if (f.type === "date") { const t = today(), y = addDays(t, -1); return `<div class="l">${lab}</div><div class="chips">${[[t, L("Сегодня", "Bugun")], [y, L("Вчера", "Kecha")], ...(Backend.live ? [[addDays(t, -2), L("Позавчера", "Oldingi kun")]] : [])].map(([d, n]) => `<button type="button" data-a="set" data-k="date" data-v="${d}" class="${v.date === d ? "on" : ""}">${n}</button>`).join("")}${Backend.live ? "" : `<label class="${v.date !== t && v.date !== y ? "on" : ""}"><input type="date" id="${id}" max="${t}" value="${v.date}" aria-label="${lab}" data-date></label>`}</div>`; }
  if (f.type === "choice") return `<div class="l">${lab}</div><div class="chips" role="group" aria-label="${lab}">${f.opts(v).map(([k, n]) => `<button type="button" data-a="set" data-k="${f.k}" data-v="${esc(k)}" aria-pressed="${String(v[f.k]) === String(k)}" class="${String(v[f.k]) === String(k) ? "on" : ""}">${esc(n)}</button>`).join("")}</div>`;
  if (f.type === "num") { const c = f.calc?.(v), u = f.unit ? L(...f.unit) : v.currency === "UZS" ? L("сум", "soʻm") : "$"; return `<label for="${id}">${lab}</label><div class="in"><input class="x" id="${id}" inputmode="decimal" autocomplete="off" data-n="${f.k}" value="${show(v[f.k])}"><span>${u}</span></div><div class="mute" data-hint="${f.k}">${hint(f, v)}</div>${f.quick ? `<div class="chips" style="margin-top:8px">${f.quick.map((q) => `<button type="button" data-a="set" data-k="${f.k}" data-v="${q}">${q}</button>`).join("")}</div>` : ""}${f.calc ? `<div class="chips" style="margin-top:8px"><button type="button" data-a="calc" data-k="${f.k}" ${c ? "" : "hidden"}>${L("Подставить", "Qoʻyish")} ${usd(c)}</button></div>` : ""}`; }
  if (f.type === "text") return `<label for="${id}">${lab}</label><input class="x" id="${id}" autocomplete="off" data-t="${f.k}" ${f.upper ? 'autocapitalize="characters"' : ""} placeholder="${f.ph ?? ""}" value="${esc(v[f.k])}">${f.sug ? `<div class="chips" style="margin-top:8px">${f.sug().map((x) => `<button type="button" data-a="set" data-k="${f.k}" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div>` : ""}`;
  if (f.type === "day") return `<label for="${id}">${lab}</label><input class="x" type="date" id="${id}" value="${v.date}" data-day>`;
  if (f.type === "photo") return `<div class="l">${lab}</div><label class="cta sec" for="${id}">${ic("plus")}${v.photo ? L("Заменить фото", "Suratni almashtirish") : L("Добавить фото", "Surat qoʻshish")}</label><input type="file" accept="image/*" id="${id}" data-photo class="hid">${v.photo ? `<img class="ph" src="${esc(v.photo)}" alt="">` : ""}`;
  if (f.type === "rows") return `<div class="l">${lab}</div>${f.rows(v).map((n, i) => `<div class="q"><label class="t" for="${id}-${i}"><b style="font-size:16px">${V(n)}</b></label><input class="w" id="${id}-${i}" inputmode="decimal" autocomplete="off" placeholder="0" data-r="${f.k}" data-id="${esc(n)}" value="${show(v[f.k]?.[n])}"></div>`).join("")}`;
  // упаковки: бренд переключается, цифры всех брендов сохраняются одной записью
  const items = productsOf(v.plant), brands = [...new Set(items.map((p) => p.brand))];
  if (!brands.includes(F.brand)) F.brand = brands.find((b) => items.some((p) => p.brand === b && +v.qty?.[p.id])) ?? brands[0];
  const st = F.flow === "ship" ? Backend.stock(v.plant, F.edit) : null, tot = (b) => items.filter((p) => p.brand === b).reduce((a, p) => a + (+v.qty?.[p.id] || 0), 0);
  return `<div class="l">${lab}</div>${brands.length > 1 ? `<div class="chips" style="margin-bottom:8px">${brands.map((b) => `<button type="button" data-a="brand" data-v="${b}" class="${b === F.brand ? "on" : ""}">${b}<em data-bt="${b}">${tot(b) ? num(tot(b)) : ""}</em></button>`).join("")}</div>` : ""}
    ${items.filter((p) => p.brand === F.brand).map((p) => `<div class="q"><label class="t" for="q-${p.id}"><b>${p.t} ${L("см", "sm")}</b>${st ? `<span>${L("на складе", "omborda")} ${num(st[p.id])}</span>` : ""}</label><button type="button" data-a="step" data-id="${p.id}" data-d="-10" aria-label="−10">${ic("minus")}</button><input id="q-${p.id}" inputmode="numeric" autocomplete="off" placeholder="0" data-q="${p.id}" value="${show(v.qty?.[p.id] || null)}"><button type="button" data-a="step" data-id="${p.id}" data-d="10" aria-label="+10">${ic("plus")}</button></div>`).join("")}`;
}
function hint(f, v) {
  const x = v[f.k];
  if (f.k === "kwh") { const p = v.plant && Backend.prevMeter(v); return p ? `${L("Прошлое", "Oldingi")} ${num(p.v.kwh)}${x > p.v.kwh ? `, ${L("расход", "sarf")} ${num(x - p.v.kwh)} ${L("кВт·ч", "kVt·soat")}` : ""}` : ""; }
  return x >= 1e4 && (f.unit?.[0] === "сум" || v.currency === "UZS") ? uzs(x) : "";
}
function drawForm() {
  const cfg = FLOWS[F.flow], y = scrollY;
  shell("form", titleBar(L(...cfg.t), 1), `<form class="form" novalidate>${F.auto ? `<div class="alert">${ic("edit")}<span>${L("Это уже внесено. Новые цифры заменят старые, старые останутся в журнале.", "Bu allaqachon kiritilgan. Yangi raqamlar eskisini almashtiradi, eskisi jurnalda qoladi.")}</span></div>` : F.restored ? `<p class="note">${L("Черновик восстановлен.", "Qoralama tiklandi.")}</p>` : ""}
    ${cfg.f.map((f) => f.when && !f.when(F.v) ? "" : `<div class="f ${F.err.includes(f.k) ? "err" : ""}" data-f="${f.k}">${drawField(f)}</div>`).join("")}
    <div class="save"><div id="warn"></div><button class="cta">${ic("check")}<span id="ctat"></span></button></div></form>`);
  foot(); scrollTo(0, y);
}
function foot() {
  const v = F.v, w = Backend.check(F.flow, v, F.edit), n = v.qty ? sumQ(v.qty) : v.mat ? sumQ(v.mat) : 0;
  $("#warn").innerHTML = w.length ? `<div class="alert" style="margin-top:0">${ic("warn")}<span>${w.map(esc).join("<br>")}</span></div>` : "";
  $("#ctat").textContent = (F.edit ? L("Сохранить исправление", "Tuzatishni saqlash") : L("Сохранить", "Saqlash")) + (n ? `: ${num(n)} ${v.qty ? up() : L("т", "t")}` : "");
  for (const f of FLOWS[F.flow].f) { const h = $(`[data-hint="${f.k}"]`); if (h) h.textContent = hint(f, v); if (f.calc) { const b = $(`[data-a=calc]`), c = f.calc(v); b.hidden = !c || c === v[f.k]; b.textContent = `${L("Подставить", "Qoʻyish")} ${usd(c)}`; } }
  document.querySelectorAll("[data-bt]").forEach((e) => { const t = productsOf(v.plant).filter((p) => p.brand === e.dataset.bt).reduce((a, p) => a + (+v.qty?.[p.id] || 0), 0); e.textContent = t ? num(t) : ""; });
  if (!F.edit) mem.set(draftKey(), { day: today(), v });
}
async function submit(confirmed) {
  if (!F || F.busy) return;
  const v = F.v, cfg = FLOWS[F.flow];
  F.err = cfg.f.filter((f) => (!f.when || f.when(v)) && (Number.isNaN(v[f.k]) || (f.max && v[f.k] > f.max) || (f.type === "choice" && v[f.k] == null) || (["date", "day"].includes(f.type) && (!v.date || f.type === "date" && v.date > today())) || (f.req && (f.type === "num" ? !(v[f.k] > 0) : !String(v[f.k] ?? "").trim())) || (f.type === "qty" && F.flow === "ship" && !sumQ(v.qty)) || (["qty", "rows"].includes(f.type) && Object.values(v[f.k] ?? {}).some(Number.isNaN)))).map((f) => f.k);
  if (F.err.length) { drawForm(); $(".f.err").scrollIntoView({ block: "center" }); return toast(L("Заполните отмеченное красным", "Qizil bilan belgilanganini toʻldiring")); }
  if (Backend.live) return submitLive(confirmed);
  const wasEdit = F.edit, before = wasEdit ? structuredClone(Backend.entry(wasEdit)) : null, r = Backend.save(S.role, F.flow, structuredClone(v), F.edit, confirmed);
  if (r.status === "warn") return askSure(r.warn, S.role === "owner");
  mem.set(draftKey(), null); closeSheet(); S.date = v.date > S.date && v.date <= today() ? v.date : S.date;
  const undo = F.flow === "lines" ? null : () => { if (before) { Backend.save(S.role, before.flow, before.v, before.id, true); Backend.setStatus(S.role, before.id, before.status); } else Backend.setStatus(S.role, r.id, "off"); render(); };
  const m = F.flow === "req" ? L("Заявка отправлена директору", "Ariza direktorga yuborildi") : r.status === "wait" ? L("Отправлено на одобрение", "Tasdiqqa yuborildi") : L("Сохранено", "Saqlandi");
  F = null; go("home"); toast(m, undo);
}

const askSure = (warn, direct) => sheet(`<h2>${L("Точно?", "Aniqmi?")}</h2>${warn.map((x) => `<div class="alert">${ic("warn")}<span>${esc(x)}</span></div>`).join("")}<button class="cta" data-a="close">${L("Исправить", "Tuzatish")}</button><button class="cta sec" data-a="sure">${direct ? L("Всё верно, сохранить", "Toʻgʻri, saqlash") : L("Всё верно, отправить на одобрение", "Toʻgʻri, tasdiqqa yuborish")}</button>`);
async function submitLive(confirmed) {
  const form = F, b = $(".save .cta"); form.busy = true; b.disabled = true; $("#ctat").textContent = L("Сохраняю…", "Saqlanmoqda…"); closeSheet();
  const done = () => { form.busy = false; if (F === form) { b.disabled = false; foot(); } };
  try {
    const r = await Backend.save(form.flow, structuredClone(form.v), confirmed, form.key);
    if (r.status === "warn") { done(); if (F === form) askSure(r.warn, Backend.direct()); return; }
    mem.set(`draft-${S.role}-${form.flow}`, null);
    if (F === form) { F = null; go("home"); } else render(1);
    toast(r.status === "wait" ? L("Отправлено на одобрение", "Tasdiqqa yuborildi") : L("Сохранено", "Saqlandi"));
  } catch (e) {
    if (e.login) return out(L("Вход устарел. Войдите ещё раз, введённое сохранится.", "Kirish eskirdi. Qaytadan kiring, kiritilgani saqlanadi."));
    if (!e.net) form.key = newKey(); // сервер ответил отказом: исправленная запись будет новой
    done(); if (F === form) $("#warn").innerHTML = `<div class="alert bad" style="margin-top:0">${ic("warn")}<span>${esc(e.message)}${e.net ? " " + L("Введённое не пропадёт, нажмите «Сохранить» ещё раз.", "Kiritilgani yoʻqolmaydi, «Saqlash»ni yana bosing.") : ""}</span></div>`;
  }
}

// ---------- Записи ----------
function viewLogLive() {
  const all = S.log = Backend.log(), page = all.slice(0, S.more ?? 40); let last = "", h = "";
  page.forEach((e, i) => { const d = e.at.slice(0, 10); if (d !== last) { h += `${last ? "</div></section>" : ""}<section><h2>${dateLabel(d)}</h2><div class="list">`; last = d; }
    h += item(FLOWS[e.flow]?.i ?? "list", "", `${L(...(FLOWS[e.flow]?.t ?? ["Запись", "Yozuv"]))}${e.date !== d ? ` ${L("за", "")} ${dm(e.date)}` : ""}`, `${e.at.slice(11)}, ${esc(e.text)}`, e.wait ? `<span class="tag warn">${L("ждёт", "kutmoqda")}</span>` : e.no ? `<span class="tag off">${L("не одобрено", "tasdiqlanmadi")}</span>` : e.off ? `<span class="tag off">${L("отменено", "bekor")}</span>` : e.code || e.fix ? ic("right") : "", e.code || e.fix ? `data-a="mine" data-i="${i}"` : ""); });
  h += last ? "</div></section>" : none(L("За две недели вы ничего не вносили.", "Ikki hafta ichida hech narsa kiritmadingiz."));
  if (all.length > page.length) h += `<button class="cta sec" data-a="moreLog">${L("Показать ещё", "Yana koʻrsatish")}</button>`;
  shell("log", titleBar(L("Мои записи", "Yozuvlarim")), h);
}
function viewApproveLive() {
  const p = Backend.pendings();
  shell("home", titleBar(L("Ждёт одобрения", "Tasdiq kutmoqda"), 1), p.map((e) => `<section><div class="mute">${esc(e.who)}, ${dm(e.at)} ${e.at.slice(11)}</div><p style="white-space:pre-line;margin-top:8px">${esc(e.text)}</p>${e.warn.map((x) => `<div class="alert">${ic("warn")}<span>${esc(x)}</span></div>`).join("")}<div class="two"><button class="cta" data-a="decide" data-id="${e.id}" data-v="1">${L("Одобрить", "Tasdiqlash")}</button><button class="cta sec" data-a="decide" data-id="${e.id}" data-v="">${L("Отклонить", "Rad etish")}</button></div></section>`).join("") || none(L("Всё разобрано. Новых записей на одобрение нет.", "Hammasi koʻrib chiqildi. Tasdiq kutayotgan yozuv yoʻq.")));
}
async function act(body, text, undo) { // отмена, возврат, одобрение
  if (S.busy) return; S.busy = true; closeSheet(); $("#app").classList.add("busy");
  try { await Backend.act(body); toast(text, undo); } catch (e) { if (e.login) return out(e.message); toast(esc(e.message)); } finally { S.busy = false; if (Backend.live) render(1); }
}
function viewLog() {
  if (Backend.live) return viewLogLive();
  const all = Backend.entries(S.role), kinds = [...new Set(all.map((e) => e.flow))]; if (!kinds.includes(S.filter)) S.filter = "all";
  const list = all.filter((e) => S.filter === "all" || e.flow === S.filter), page = list.slice(0, S.more ?? 40);
  let last = "", h = kinds.length > 1 ? `<div class="chips line" style="padding-top:18px">${["all", ...kinds].map((k) => `<button data-a="filter" data-v="${k}" class="${k === S.filter ? "on" : ""}">${k === "all" ? L("Все", "Hammasi") : L(...FLOWS[k].t)}</button>`).join("")}</div>` : "";
  let open = false;
  for (const e of page) { const d = e.at.slice(0, 10); if (d !== last) { h += `${open ? "</div></section>" : ""}<section><h2>${dateLabel(d)}</h2><div class="list">`; open = true; last = d; }
    const [a, b] = describe(e); h += item(FLOWS[e.flow].i, "", `${L(...FLOWS[e.flow].t)}: ${esc(a)}`, `${e.at.slice(11)}${S.role === "owner" ? ", " + roleName(e.by) : ""}${b ? ", " + esc(b) : ""}`, e.status === "wait" ? `<span class="tag warn">${L("ждёт", "kutmoqda")}</span>` : e.flow === "req" && e.status === "ok" ? `<span class="tag">${reqState(e)}</span>` : e.status === "off" ? `<span class="tag off">${L("отменено", "bekor")}</span>` : e.log.length ? `<span class="tag">${L("исправлено", "tuzatilgan")}</span>` : ic("right"), `data-a="entry" data-id="${e.id}"`); }
  h += open ? "</div></section>" : none(L("Вы ещё ничего не вносили.", "Siz hali hech narsa kiritmadingiz."));
  if (list.length > page.length) h += `<button class="cta sec" data-a="moreLog">${L("Показать ещё", "Yana koʻrsatish")}</button>`;
  shell("log", titleBar(S.role === "owner" ? L("Журнал записей", "Yozuvlar jurnali") : L("Мои записи", "Yozuvlarim")), h);
}
function entrySheet(e) {
  const [a, b] = describe(e), mine = e.by === S.role && e.flow !== "lines";
  sheet(`<h2>${L(...FLOWS[e.flow].t)}</h2><p style="font-size:22px;font-weight:700">${esc(a)}</p><p class="mute">${esc(b)}</p>
    ${kv(L("За день", "Kun"), dm(e.v.date))}${kv(L("Внёс", "Kiritdi"), `${roleName(e.by)}, ${dm(e.at)} ${e.at.slice(11)}`)}
    ${e.log.slice().reverse().map((x) => `<p class="mute">${dm(x.at)} ${x.at.slice(11)}, ${roleName(x.by)}. ${L("Было", "Avval")}: ${esc(describe({ flow: e.flow, v: x.was }).filter(Boolean).join(", "))}</p>`).join("")}
    ${mine && e.status !== "off" ? `<div class="two"><button class="cta" data-a="edit" data-id="${e.id}">${L("Исправить", "Tuzatish")}</button><button class="cta sec" data-a="cancel" data-id="${e.id}">${L("Отменить запись", "Bekor qilish")}</button></div>` : ""}
    ${mine && e.status === "off" ? `<button class="cta" data-a="restore" data-id="${e.id}" style="margin-top:12px">${L("Вернуть запись", "Yozuvni qaytarish")}</button>` : ""}<button class="cta sec" data-a="close" style="margin-top:10px">${L("Закрыть", "Yopish")}</button>`);
}
function viewApprove() {
  if (Backend.live) return viewApproveLive();
  const p = ["owner", "director"].includes(S.role) ? Backend.pending() : [];
  shell("home", titleBar(L("Ждёт одобрения", "Tasdiq kutmoqda"), 1), p.length ? p.map((e) => { const [a, b] = describe(e); return `<section><div class="mute">${roleName(e.by)}, ${dm(e.at)} ${e.at.slice(11)}</div><h2>${L(...FLOWS[e.flow].t)}: ${esc(a)}</h2><p>${esc(b)}</p>${Backend.check(e.flow, e.v, e.id).map((x) => `<div class="alert">${ic("warn")}<span>${esc(x)}</span></div>`).join("")}<div class="two"><button class="cta" data-a="yes" data-id="${e.id}">${L("Одобрить", "Tasdiqlash")}</button><button class="cta sec" data-a="no" data-id="${e.id}">${L("Отклонить", "Rad etish")}</button></div></section>`; }).join("") : none(L("Всё разобрано. Новых записей на одобрение нет.", "Hammasi koʻrib chiqildi. Tasdiq kutayotgan yozuv yoʻq.")));
}
// ---------- Вход ----------
const field = (id, l, attr, hint = "") => `<div class="f"><label for="${id}">${l}</label><input class="x" id="${id}" name="${id}" required autocapitalize="none" autocorrect="off" spellcheck="false" ${attr}>${hint ? `<p class="note">${hint}</p>` : ""}</div>`;
function viewLogin(first, err = "") {
  const old = Object.fromEntries([...document.querySelectorAll("#login input")].map((x) => [x.id, x.value]));
  const langs = [["ru", "Русский"], ["uz", "Oʻzbekcha"], ["uzc", "Ўзбекча"]];
  shell("bare", `<div class="wrap bar">${LOGO}<div class="brand">InPulse</div></div>`, `<form class="form" id="login" data-first="${first ? 1 : ""}" novalidate><section><h1>${first ? L("Первый вход или новый пароль", "Birinchi kirish yoki yangi parol") : L("Вход", "Kirish")}</h1>
    ${first ? `<p style="margin-top:10px">${L("Напишите боту InPulse в Telegram команду", "Telegramdagi InPulse botiga shu buyruqni yozing:")} <b>/app</b>${L(". Он пришлёт код.", ". U kod yuboradi.")}</p>${field("code", L("Код из бота", "Botdagi kod"), 'autocomplete="one-time-code" placeholder="ABCD-2345"')}` : ""}
    ${field("user", L("Логин", "Login"), 'autocomplete="username" maxlength="20"', first ? L("Латинские буквы и цифры, от 3 знаков", "Lotin harflari va raqamlar, kamida 3 ta") : "")}
    ${field("pass", L("Пароль", "Parol"), `type="password" autocomplete="${first ? "new-password" : "current-password"}"`, first ? L("Не короче 8 знаков. Не берите пароль от почты или Telegram.", "Kamida 8 ta belgi. Pochta yoki Telegram parolini olmang.") : "")}
    <div role="alert">${err ? `<div class="alert bad">${ic("warn")}<span>${esc(err)}</span></div>` : ""}</div>
    <button class="cta" style="margin-top:20px">${first ? L("Сохранить и войти", "Saqlash va kirish") : L("Войти", "Kirish")}</button>
    <button type="button" class="cta sec" data-a="first" data-v="${first ? "" : 1}" style="margin-top:10px">${first ? L("У меня уже есть логин", "Menda login bor") : L("Первый вход или забыли пароль", "Birinchi kirish yoki parolni unutdingizmi")}</button></section>
    <section><div class="chips">${langs.map(([k, n]) => `<button type="button" data-a="lang" data-v="${k}" class="${LANG === k ? "on" : ""}">${n}</button>`).join("")}</div><button type="button" class="cta sec" data-a="demo" style="margin-top:14px">${L("Посмотреть демо без входа", "Kirmasdan demoni koʻrish")}</button></section></form>`);
  for (const k in old) if ($("#" + k)) $("#" + k).value = old[k];
}
async function signIn(form) {
  const first = !!form.dataset.first, v = (k) => $("#" + k)?.value ?? "", b = $("button.cta", form); if (b.disabled) return;
  b.disabled = true; b.textContent = L("Вхожу…", "Kirilmoqda…");
  try { await Live.enter({ action: first ? "activate" : "login", login: v("user").trim(), password: v("pass"), code: v("code") }); await goLive(); } catch (e) { viewLogin(first, e.message); }
}
async function goLive() { await Live.start(); Backend = Live; S.role = "live"; S.date = startDate(); S.tab = null; mem.set("demo", null); $("#app").innerHTML = ""; go("home"); }
function goDemo() { if (Live.used()) return location.replace(location.pathname); // справочники уже настоящие: демо начинаем с чистой страницы
  Backend = Demo; S.role = ROLES[mem.get("role")] ? mem.get("role") : "owner"; S.date = startDate(); $("#app").innerHTML = ""; go("home"); }
function out(err) { Backend = Demo; Live.leave(); viewLogin(false, err); }
// Экран ждёт данные: прежний бледнеет, а если показать нечего, говорим «Загружаю»
let turn = 0;
function pending(wait, keep) {
  const my = ++turn; closeSheet();
  if ($("#app main") && !$("#login")) $("#app").classList.add("busy"); else shell("home", brandBar(), none(L("Загружаю…", "Yuklanmoqda…")));
  wait.then(() => my === turn && render(keep), (e) => { if (my !== turn) return; if (e.login) return out(L("Вход устарел. Войдите ещё раз.", "Kirish eskirdi. Qaytadan kiring."));
    $("#app").classList.remove("busy"); shell(location.hash.startsWith("#reports") ? "reports" : "home", titleBar(L("Нет данных", "Maʼlumot yoʻq")), `<section><div class="alert bad">${ic("warn")}<span>${esc(e.message)}</span></div><button class="cta" data-a="again">${L("Попробовать ещё раз", "Yana urinish")}</button></section>`); });
}

function viewMoreLive() {
  shell("more", titleBar(L("Ещё", "Yana")), `<div class="cols"><div><section><h2>${L("Вы вошли", "Siz kirdingiz")}</h2><p style="font-size:22px;font-weight:700">${roleName("live")}</p><p class="mute">${Live.me().roles.map((r) => V(Cap(r))).join(", ")}</p><p style="margin-top:12px"><span class="mute">${L("Видите", "Koʻrasiz")}:</span> ${R().tabs.map((t) => L(...TAB[t])).join(", ")}</p></section>${langSec()}</div>
    <section><h2>${L("Как внести данные", "Maʼlumot kiritish")}</h2><p>${R().flows.length ? L("Кнопкой «Внести» здесь или в боте InPulse, как удобнее. База одна, проверки те же.", "Shu yerda «Kiritish» tugmasi bilan yoki InPulse botida. Baza bitta, tekshiruvlar bir xil.") : L("Вы смотрите отчёты, вносить вам ничего не нужно.", "Siz hisobotlarni koʻrasiz, kiritishingiz shart emas.")}</p><button class="cta sec" data-a="demo" style="margin-top:14px">${L("Открыть демо новых функций", "Yangi funksiyalar demosi")}</button><button class="cta sec" data-a="out" style="margin-top:10px">${L("Выйти", "Chiqish")}</button></section></div>`);
}
const langSec = () => `<section><h2>${L("Язык", "Til")}</h2><div class="chips">${[["ru", "Русский"], ["uz", "Oʻzbekcha"], ["uzc", "Ўзбекча"]].map(([k, n]) => `<button data-a="lang" data-v="${k}" class="${LANG === k ? "on" : ""}">${n}</button>`).join("")}</div></section>`;
function viewMore() {
  if (Backend.live) return viewMoreLive();
  shell("more", titleBar(L("Ещё", "Yana")), `${langSec()}
    <div class="cols"><section><h2>${L("Кто что видит", "Kim nimani koʻradi")}</h2>${Object.entries(ROLES).filter(([k]) => k !== "live").map(([k, r]) => `<details><summary><div class="row"><b>${roleName(k)}</b><span class="mute">${r.plant ? V(PLANTS[r.plant - 1].name) : L("оба завода", "ikkala zavod")}</span></div></summary><p><span class="mute">${L("Видит", "Koʻradi")}:</span> ${r.tabs.map((t) => L(...TAB[t])).join(", ") || (k === "worker" ? L("только свои смены, зарплату и заявки", "faqat oʻz smenalari, ish haqi va arizalari") : L("только свои записи", "faqat oʻz yozuvlarini"))}</p><p><span class="mute">${L("Вносит", "Kiritadi")}:</span> ${r.flows.map((f) => L(...FLOWS[f].t)).join(", ") || L("ничего", "hech narsa")}</p></details>`).join("")}</section>
    <section><h2>${L("Это пилот", "Bu pilot")}</h2><p>${L("Цифры придуманы, с базой заводов приложение ещё не связано. Всё, что вы внесёте, останется только в этом телефоне и сбросится завтра.", "Raqamlar toʻqima, ilova zavod bazasiga hali ulanmagan. Kiritganlaringiz faqat shu telefonda qoladi va ertaga tozalanadi.")}</p><div style="margin-top:14px"><button class="cta sec" data-a="reset">${ic("reset")}${L("Начать демо заново", "Demoni qaytadan boshlash")}</button>${LIVE_OK ? `<button class="cta" data-a="login" style="margin-top:10px">${L("Войти с настоящими данными", "Haqiqiy maʼlumotlar bilan kirish")}</button>` : ""}</div></section></div>`);
}

// ---------- Всплывающие окна ----------
let opener = null, tid = 0, undoFn = null;
function sheet(h) { opener = document.activeElement; $("#sheet").innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; $("#sheet").hidden = false; $("#sheet button")?.focus({ preventScroll: true }); }
function closeSheet() { if ($("#sheet").hidden) return; $("#sheet").hidden = true; if (opener?.isConnected) opener.focus({ preventScroll: true }); }
function toast(t, undo) { undoFn = undo; $("#toast").innerHTML = `<span>${t}</span>${undo ? `<button data-a="undo">${L("Отменить", "Bekor qilish")}</button>` : ""}`; $("#toast").classList.add("on"); clearTimeout(tid); tid = setTimeout(() => $("#toast").classList.remove("on"), undo ? 7000 : 3000); }

// ---------- Действия ----------
const A = {
  role: () => sheet(`<h2>${L("Посмотреть как", "Kim sifatida koʻrish")}</h2><div class="list">${Object.keys(ROLES).filter((k) => k !== "live").map((k) => item("user", k === S.role ? "ok" : "", roleName(k), ROLES[k].flows.map((f) => L(...FLOWS[f].t)).slice(0, 3).join(", ") || L("только смотрит", "faqat koʻradi"), k === S.role ? ic("check") : "", `data-a="setRole" data-v="${k}"`)).join("")}</div>`),
  setRole: (d) => { S.role = d.v; mem.set("role", d.v); S.date = startDate(); S.filter = "all"; S.more = null; closeSheet(); go("home"); },
  lang: (d) => { LANG = d.v; mem.set("lang", d.v); if ($("#login")) viewLogin(!!$("#login").dataset.first); else render(); },
  first: (d) => viewLogin(!!d.v), login: () => { mem.set("demo", null); begin(); }, demo: () => { mem.set("demo", 1); goDemo(); }, again: () => { if (Backend.live) { Live.refresh(); render(1); } else begin(); }, out: () => { Object.keys(FLOWS).forEach((k) => mem.set("draft-live-" + k, null)); out(""); },
  day: (d) => { const x = addDays(S.date, +d.d); if (x <= today() && x >= addDays(m0(today()), -31)) { S.date = x; render(1); } },
  to: (d) => { S.date = d.d; render(1); },
  pick: () => { sheet(`<h2>${L("Выберите день", "Kunni tanlang")}</h2><input class="x" type="date" id="pickd" value="${S.date}" max="${today()}" min="${m0(addDays(m0(today()), -1))}"><button class="cta" data-a="picked" style="margin-top:12px">${L("Показать", "Koʻrsatish")}</button>`); },
  picked: () => { const x = $("#pickd").value; if (x && x <= today()) S.date = x; closeSheet(); render(1); },
  back: () => history.length > 1 ? history.back() : go("home"),
  todo: (d) => { const x = Backend.todo(S.role)[+d.i]; S.preset = { v: x.v, edit: x.edit }; go("new-" + x.flow); },
  set: (d) => { const f = FLOWS[F.flow].f.find((x) => x.k === d.k), v = f.type === "num" || ["plant", "line"].includes(d.k) ? +d.v : d.v; if (d.k === "plant" && F.v.plant !== v) { delete F.v.line; delete F.v.qty; } F.v[d.k] = v; F.err = F.err.filter((x) => x !== d.k);
    const o = f.k === "plant" && FLOWS[F.flow].f.includes(F_LINE) ? F_LINE.opts(F.v) : []; if (o.length === 1) F.v.line = o[0][0]; loadExisting(); drawForm(); $(`[data-k="${d.k}"][data-v="${CSS.escape(d.v)}"]`)?.focus({ preventScroll: true }); },
  calc: () => { const f = FLOWS[F.flow].f.find((x) => x.calc); F.v[f.k] = f.calc(F.v); $("#f-" + f.k).value = show(F.v[f.k]); foot(); },
  brand: (d) => { F.brand = d.v; drawForm(); },
  step: (d) => { const q = F.v.qty ??= {}; q[d.id] = Math.max(0, (+q[d.id] || 0) + +d.d); document.getElementById("q-" + d.id).value = q[d.id] || ""; foot(); },
  sure: () => submit(true), close: closeSheet, undo: () => { $("#toast").classList.remove("on"); undoFn?.(); },
  issue: (d) => { Backend.issueState(S.role, +d.id, d.v); render(1); toast(d.v === "готово" ? L("Закрыто, автор увидит", "Yopildi, muallif koʻradi") : L("Взято в работу", "Ishga olindi")); },
  filter: (d) => { S.filter = d.v; S.more = null; render(); }, moreLog: () => { S.more = (S.more ?? 40) + 40; render(1); },
  entry: (d) => entrySheet(Backend.entry(+d.id)),
  edit: (d) => { S.preset = { edit: +d.id }; closeSheet(); go("new-" + Backend.entry(+d.id).flow); },
  cancel: (d) => { const was = Backend.entry(+d.id).status; Backend.setStatus(S.role, +d.id, "off"); closeSheet(); render(1); toast(L("Запись отменена", "Yozuv bekor qilindi"), () => { Backend.setStatus(S.role, +d.id, was); render(1); }); },
  restore: (d) => { const e = Backend.entry(+d.id), w = Backend.check(e.flow, e.v, e.id).length && S.role !== "owner"; Backend.setStatus(S.role, e.id, w ? "wait" : "ok"); closeSheet(); render(1); toast(w ? L("Отправлено на одобрение", "Tasdiqqa yuborildi") : L("Запись возвращена", "Yozuv qaytarildi")); },
  yes: (d) => { Backend.setStatus(S.role, +d.id, "ok"); render(); toast(L("Одобрено", "Tasdiqlandi"), () => { Backend.setStatus(S.role, +d.id, "wait"); render(); }); },
  no: (d) => { Backend.setStatus(S.role, +d.id, "off"); render(); toast(L("Отклонено", "Rad etildi"), () => { Backend.setStatus(S.role, +d.id, "wait"); render(); }); },
  mine: (d) => { const e = S.log[+d.i];
    sheet(`<h2>${L(...FLOWS[e.flow].t)}</h2><p style="font-size:18px;font-weight:600">${esc(e.text)}</p>${kv(L("За день", "Kun"), dm(e.date))}<p class="mute">${e.code ? L("Отменённая запись не считается, но остаётся в журнале. Ошиблись в цифре: отмените и внесите заново.", "Bekor qilingan yozuv hisoblanmaydi, lekin jurnalda qoladi. Raqamda xato boʻlsa: bekor qiling va qaytadan kiriting.") : L("Новые цифры заменят старые, старые останутся в журнале.", "Yangi raqamlar eskisini almashtiradi, eskisi jurnalda qoladi.")}</p><button class="cta" style="margin-top:12px" data-a="${e.code ? "mineOff" : "mineFix"}" data-i="${d.i}">${e.code ? e.off ? L("Вернуть запись", "Yozuvni qaytarish") : L("Отменить запись", "Bekor qilish") : L("Исправить", "Tuzatish")}</button><button class="cta sec" data-a="close" style="margin-top:10px">${L("Закрыть", "Yopish")}</button>`); },
  mineFix: (d) => { const e = S.log[+d.i]; S.preset = { v: e.v }; closeSheet(); go("new-" + e.flow); },
  mineOff: (d) => { const e = S.log[+d.i], b = { tab: "cancel", code: e.code, id: e.id }; act({ ...b, back: !!e.off }, e.off ? L("Запись возвращена", "Yozuv qaytarildi") : L("Запись отменена", "Yozuv bekor qilindi"), () => act({ ...b, back: !e.off }, L("Готово", "Tayyor"))); },
  decide: (d) => act({ tab: "decide", id: +d.id, yes: !!d.v }, d.v ? L("Одобрено и записано", "Tasdiqlandi va yozildi") : L("Отклонено", "Rad etildi")),
  reset: () => { Backend.reset(); go("home"); toast(L("Демо начато заново", "Demo qaytadan boshlandi")); },
};
document.addEventListener("click", (e) => {
  if (e.target.id === "sheet") return closeSheet();
  const b = e.target.closest("[data-a]"); if (b && !b.disabled) A[b.dataset.a](b.dataset);
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
document.addEventListener("submit", (e) => { e.preventDefault(); if (e.target.id === "login") signIn(e.target); else submit(false); });
document.addEventListener("change", (e) => {
  const t = e.target;
  if ("day" in t.dataset && F) F.v.date = t.value || today();
  if ("photo" in t.dataset && F && t.files[0]) { const form = F; shrink(t.files[0]).then((x) => { if (F !== form) return; F.v.photo = x; drawForm(); }, () => toast(L("Не получилось открыть фото", "Suratni ochib boʻlmadi"))); }
  if ("date" in t.dataset && F) { F.v.date = e.target.value; loadExisting(); drawForm(); } });
document.addEventListener("input", (e) => {
  if (!F) return; const t = e.target, d = t.dataset;
  if (d.n) F.v[d.n] = parse(t.value); else if (d.t) F.v[d.t] = FLOWS[F.flow].f.find((f) => f.k === d.t).upper ? t.value.toUpperCase() : t.value;
  else if (d.q) (F.v.qty ??= {})[d.q] = parse(t.value); else if (d.r) (F.v[d.r] ??= {})[d.id] = parse(t.value); else return;
  t.closest(".f").classList.remove("err"); foot();
});

// Фото уменьшаем в телефоне: быстрее уходит при слабом интернете
async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image(); img.src = url;
  try { await img.decode(); const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .7); } finally { URL.revokeObjectURL(url); }
}
const startDate = () => ["owner", "director"].includes(S.role) || Backend.live && R().tabs.includes("pr") ? addDays(today(), -1) : today();
function render(keep) {
  turn++; $("#app").classList.remove("busy");
  try { draw(keep); } catch (e) { if (e instanceof Promise) pending(e, keep); else throw e; }
}
function draw(keep) {
  const [view, sub] = location.hash.slice(1).split("-"), y = scrollY;
  closeSheet();
  if (view === "new" && FLOWS[sub] && R().flows.includes(sub)) openForm(sub);
  else { F = null;
    if (view === "reports") viewReports(sub);
    else if (view === "new" && R().flows.length) shell("new", titleBar(L("Что внести?", "Nima kiritamiz?")), `<section>${flowBtns()}</section>`);
    else if (view === "log" && R().flows.length) viewLog();
    else if (view === "more") viewMore(); else if (view === "approve") viewApprove(); else if (view === "issues" && !Backend.live) viewIssues(); else viewHome();
  }
  if (view === "home" && sub === "unit") $("#unit")?.scrollIntoView(); else scrollTo(0, keep ? y : 0);
}
// Вошёл — настоящие данные; выбрал демо — демо; иначе экран входа
async function begin() {
  if (mem.get("demo") || !LIVE_OK) return render();
  if (!Live.active()) return viewLogin();
  shell("bare", brandBar().replace(roleBtn(), ""), none(L("Загружаю…", "Yuklanmoqda…")));
  try { await goLive(); } catch (e) { if (e.login) return out(L("Вход устарел. Войдите ещё раз.", "Kirish eskirdi. Qaytadan kiring."));
    shell("bare", brandBar().replace(roleBtn(), ""), `<section><div class="alert bad">${ic("warn")}<span>${esc(e.message)}</span></div><button class="cta" data-a="again">${L("Попробовать ещё раз", "Yana urinish")}</button></section>`); }
}
S.date = startDate();
addEventListener("hashchange", () => { if (!$("#login")) render(); });
begin();
if ("serviceWorker" in navigator && location.hostname.endsWith("github.io")) navigator.serviceWorker.register("sw.js").catch(() => {});
}
