// Языки: ru, uz (латиница), uzc (узбекский кириллицей, получается автоматически из латиницы).
// Та же логика, что в боте и Mini App.
let LANG = "ru";
const CYR = { a: "а", b: "б", c: "с", d: "д", e: "е", f: "ф", g: "г", h: "ҳ", i: "и", j: "ж", k: "к", l: "л", m: "м", n: "н", o: "о", p: "п", q: "қ", r: "р", s: "с", t: "т", u: "у", v: "в", w: "в", x: "х", y: "й", z: "з" };
const KEEP = new Set(["nanoplex", "terraplex", "protecto", "neo", "inpulse", "telegram", "id", "usd", "uzs"]);
function cyrWord(w) {
  if (/[0-9]/.test(w) || KEEP.has(w.toLowerCase())) return w;
  let out = "";
  for (let i = 0; i < w.length; i++) {
    const c = w[i], lo = c.toLowerCase(), n = (w[i + 1] ?? "").toLowerCase(), n2 = w[i + 2] ?? "";
    let r;
    if ((lo === "o" || lo === "g") && n === "ʻ") { r = lo === "o" ? "ў" : "ғ"; i++; }
    else if (lo === "s" && n === "h") { r = "ш"; i++; }
    else if (lo === "c" && n === "h") { r = "ч"; i++; }
    else if (lo === "y" && n !== "" && "oaue".includes(n) && n2 !== "ʻ") { r = { o: "ё", a: "я", u: "ю", e: "е" }[n]; i++; }
    else if (lo === "e") r = i === 0 ? "э" : "е";
    else if (c === "ʼ") r = "ъ";
    else r = CYR[lo] ?? c;
    out += c !== lo ? r.toUpperCase() : r;
  }
  return out;
}
const cyr = (s) => s.split(/(<[^>]*>|&[a-z#0-9]+;)/).map((p, k) => k % 2 ? p : p.replace(/[A-Za-z0-9ʻʼ]+/g, cyrWord)).join("");
const L = (ru, uz) => LANG === "ru" ? ru : LANG === "uzc" ? cyr(uz) : uz;

// Значения, которые в базе хранятся по-русски, а показываются на языке человека
const VAL = {
  "день": "kunduz", "ночь": "tun", "фура": "fura", "газель": "gazel", "другое": "boshqa", "вагон": "vagon", "контейнер": "konteyner",
  "Наноплекс": "Nanoplex", "Терраплекс": "Terraplex", "Новый цех": "Yangi sex", "Старый цех": "Eski sex", "Линия": "Liniya",
  "Гранулы полистирола": "Polistirol granulasi", "Антипирен": "Antipiren", "Тальк": "Talk", "Краситель": "Boʻyoq",
  "Поломка": "Buzilish", "Нет сырья": "Xomashyo yoʻq", "Нет газа": "Gaz yoʻq", "Нет света": "Elektr yoʻq", "Плановый ремонт": "Rejali taʼmir", "Другое": "Boshqa",
  "свет": "elektr", "газ": "gaz", "вода": "suv", "связь": "aloqa", "охрана": "qoʻriqlash", "вывоз мусора": "chiqindi", "ассенизатор": "assenizator",
  "приход": "kirim", "расход": "chiqim", "непредвиденные": "kutilmagan", "Дилер": "Diler", "Учредители": "Taʼsischilar", "Займ": "Qarz", "Возврат": "Qaytarish", "Прочее": "Boshqa",
  "Аренда": "Ijara", "Налоги": "Soliqlar", "Банк": "Bank", "Транспорт": "Transport", "Канцтовары": "Kanstovar", "Хозтовары": "Xoʻjalik mollari", "Общее": "Umumiy", "Весь завод": "Butun zavod",
  "Оплата декларанта": "Deklarant haqi", "Склад": "Ombor", "Таможенник": "Bojxonachi", "Весы": "Tarozi", "Непредвиденные": "Kutilmagan", "Станция": "Stansiya", "Логистика": "Logistika", "Разгрузка": "Tushirish", "Досмотр": "Koʻrik",
  "Отгул": "Javob kuni", "Отпуск": "Taʼtil", "Аванс": "Avans", "Не отметился": "Belgilanmagan", "Качество": "Sifat", "Безопасность": "Xavfsizlik", "да": "ha", "нет": "yoʻq",
  "новая": "yangi", "в работе": "ishda", "готово": "tayyor", "Все": "Hamma", "Оператор": "Operator", "Помощник": "Yordamchi", "Упаковщик": "Qadoqlovchi", "Грузчик": "Yuk tashuvchi",
  "работает": "ishlayapti", "стоит": "toʻxtagan",
};
const V = (x) => x == null ? "" : LANG === "ru" ? String(x) : LANG === "uzc" ? cyr(VAL[x] ?? String(x)) : VAL[x] ?? String(x);
const Cap = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;
const MON_RU = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
const MON_RUG = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const MON_UZ = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];
const monthName = (iso) => L(MON_RU[+iso.slice(5, 7) - 1], MON_UZ[+iso.slice(5, 7) - 1]) + " " + iso.slice(0, 4);
const dayName = (iso) => L(`${+iso.slice(8)} ${MON_RUG[+iso.slice(5, 7) - 1]}`, `${+iso.slice(8)}-${MON_UZ[+iso.slice(5, 7) - 1].toLowerCase()}`);
const dm = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;
const num = (x, d = 2) => x == null ? "—" : Number(x).toLocaleString("ru-RU", { maximumFractionDigits: d });
const usd = (x) => x == null ? "—" : `${x < 0 ? "−" : ""}${num(Math.abs(x), Math.abs(x) < 100 ? 2 : 0)} $`;
const uzs = (x) => x == null ? "—" : `${num(Math.round(x))} ${L("сум", "soʻm")}`;
const up = () => L("уп.", "up.");
const mlrd = (x) => x >= 1e9 ? `${num(x / 1e9)} ${L("млрд", "mlrd")}` : x >= 1e6 ? `${num(x / 1e6)} ${L("млн", "mln")}` : num(x);
