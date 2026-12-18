function divInt(a, b) { return ~~(a / b); }
function modInt(a, b) { return a - ~~(a / b) * b; }

function jalCal(jy) {
  const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  const bl = breaks.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = breaks[0];
  if (jy < jp || jy >= breaks[bl - 1]) throw new Error("Invalid Jalaali year " + jy);
  let jm = breaks[0];
  let jump = 0;
  for (let i = 1; i < bl; i += 1) {
    jm = breaks[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + divInt(jump, 33) * 8 + divInt(modInt(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ = leapJ + divInt(n, 33) * 8 + divInt(modInt(n, 33) + 3, 4);
  if (modInt(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const leapG = divInt(gy, 4) - divInt((divInt(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + divInt(jump + 4, 33) * 33;
  let leap = modInt(modInt(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}

function g2d(gy, gm, gd) {
  let d = divInt((gy + divInt(gm - 8, 6) + 100100) * 1461, 4) + divInt(153 * modInt(gm + 9, 12) + 2, 5) + gd - 34840408;
  d = d - divInt(divInt(gy + 100100 + divInt(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn) {
  let j = 4 * jdn + 139361631;
  j = j + divInt(divInt(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = divInt(modInt(j, 1461), 4) * 5 + 308;
  const gd = divInt(modInt(i, 153), 5) + 1;
  const gm = modInt(divInt(i, 153), 12) + 1;
  const gy = divInt(j, 1461) - 100100 + divInt(8 - gm, 6);
  return { gy, gm, gd };
}

function j2d(jy, jm, jd) {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - divInt(jm, 7) * (jm - 7) + jd - 1;
}

function d2j(jdn) {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;
  let jm;
  let jd;
  if (k >= 0) {
    if (k <= 185) {
      jm = 1 + divInt(k, 31);
      jd = modInt(k, 31) + 1;
      return { jy, jm, jd };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  jm = 7 + divInt(k, 30);
  jd = modInt(k, 30) + 1;
  return { jy, jm, jd };
}

function gregorianToJalali(gy, gm, gd) { return d2j(g2d(gy, gm, gd)); }
function jalaliToGregorian(jy, jm, jd) { return d2g(j2d(jy, jm, jd)); }
function jMonthLength(jy, jm) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return jalCal(jy).leap === 0 ? 30 : 29;
}

const JMONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const PORTS = [
  { fa: "بندرعباس", en: "Bandar Abbas", countryFa: "ایران", countryEn: "Iran" },
  { fa: "کیش", en: "Kish", countryFa: "ایران", countryEn: "Iran" },
  { fa: "قشم", en: "Qeshm", countryFa: "ایران", countryEn: "Iran" },
  { fa: "چابهار", en: "Chabahar", countryFa: "ایران", countryEn: "Iran" },
  { fa: "بوشهر", en: "Bushehr", countryFa: "ایران", countryEn: "Iran" },
  { fa: "دبی", en: "Dubai", countryFa: "امارات", countryEn: "UAE" },
  { fa: "ابوظبی", en: "Abu Dhabi", countryFa: "امارات", countryEn: "UAE" },
  { fa: "شارجه", en: "Sharjah", countryFa: "امارات", countryEn: "UAE" },
  { fa: "دوحه", en: "Doha", countryFa: "قطر", countryEn: "Qatar" },
  { fa: "منامه", en: "Manama", countryFa: "بحرین", countryEn: "Bahrain" },
  { fa: "مسقط", en: "Muscat", countryFa: "عمان", countryEn: "Oman" },
  { fa: "کویت", en: "Kuwait City", countryFa: "کویت", countryEn: "Kuwait" }
];

const ROUTES = [
  { id: "abb-dxb", from: "بندرعباس", to: "دبی", type: "round", nights: 4, ship: "سی‌استار", shipEn: "Sea Star", price: 18500000, every: 7, offset: 5, title: "کروز خلیج فارس", titleEn: "Persian Gulf cruise", image: "dubai" },
  { id: "kih-dxb", from: "کیش", to: "دبی", type: "round", nights: 3, ship: "مروارید", shipEn: "Morvarid", price: 14200000, every: 6, offset: 3, title: "کیش تا دبی", titleEn: "Kish to Dubai", image: "beach" },
  { id: "abb-mct", from: "بندرعباس", to: "مسقط", type: "round", nights: 5, ship: "دریاسلام", shipEn: "Daryasalam", price: 21400000, every: 9, offset: 4, title: "مسقط و سواحل عمان", titleEn: "Muscat and the Omani coast", image: "ship" },
  { id: "buz-doh", from: "بوشهر", to: "دوحه", type: "round", nights: 4, ship: "سی‌استار", shipEn: "Sea Star", price: 16800000, every: 8, offset: 6, title: "بوشهر به دوحه", titleEn: "Bushehr to Doha", image: "beach" },
  { id: "dxb-doh", from: "دبی", to: "دوحه", type: "round", nights: 5, ship: "خلیج‌نورد", shipEn: "Khalij Navard", price: 23900000, every: 11, offset: 8, title: "دبی و دوحه", titleEn: "Dubai and Doha", image: "dubai" },
  { id: "kih-mct", from: "کیش", to: "مسقط", type: "round", nights: 4, ship: "مروارید", shipEn: "Morvarid", price: 17600000, every: 7, offset: 9, title: "کیش تا مسقط", titleEn: "Kish to Muscat", image: "beach" },
  { id: "zbr-mct", from: "چابهار", to: "مسقط", type: "oneway", nights: 2, ship: "نسیم", shipEn: "Nasim", price: 9800000, every: 10, offset: 4, title: "چابهار به مسقط", titleEn: "Chabahar to Muscat", image: "ship" },
  { id: "abb-dxb-ow", from: "بندرعباس", to: "دبی", type: "oneway", nights: 2, ship: "نسیم", shipEn: "Nasim", price: 11200000, every: 8, offset: 7, title: "یک‌طرفه به دبی", titleEn: "One-way to Dubai", image: "dubai" },
  { id: "qsm-mct", from: "قشم", to: "مسقط", type: "round", nights: 4, ship: "دریاسلام", shipEn: "Daryasalam", price: 19800000, every: 10, offset: 6, title: "قشم به مسقط", titleEn: "Qeshm to Muscat", image: "ship" },
  { id: "kih-doh-ow", from: "کیش", to: "دوحه", type: "oneway", nights: 3, ship: "نسیم", shipEn: "Nasim", price: 12900000, every: 9, offset: 5, title: "کیش به دوحه", titleEn: "Kish to Doha", image: "beach" }
];

const I18N = {
  fa: {
    title: "SeaTrip | سفری رویایی با کشتی",
    skip: "رفتن به جستجو",
    navLabel: "ناوبری",
    navHome: "خانه",
    navRoutes: "مسیرها",
    navOffers: "پیشنهادهای ویژه",
    navAbout: "درباره ما",
    navContact: "تماس با ما",
    menu: "منو",
    account: "حساب کاربری",
    heroAlt: "کشتی کروز در غروب",
    hero1: "سفری رویایی",
    hero2: "با کشتی",
    heroSub: "دریا را کشف کنید. آرامش را تجربه کنید.",
    tripType: "نوع سفر",
    round: "رفت و برگشت",
    oneway: "یک‌طرفه",
    from: "مبدأ",
    to: "مقصد",
    date: "تاریخ",
    return: "تاریخ برگشت",
    pax: "مسافران",
    fromPh: "مثلاً: بندرعباس",
    toPh: "مثلاً: دبی",
    datePh: "انتخاب تاریخ",
    search: "جستجو",
    swap: "جابه‌جایی مبدأ و مقصد",
    adults: "بزرگسال",
    adultsHint: "۱۲ سال به بالا",
    children: "کودک",
    childrenHint: "۲ تا ۱۲ سال",
    infants: "نوزاد",
    infantsHint: "زیر ۲ سال",
    paxNote: "کودک ۷۰٪ قیمت بزرگسال است و نوزاد هزینه‌ای ندارد.",
    paxOne: "مسافر",
    resultsTitle: "سفرهای پیدا شده",
    relaxedTitle: "نزدیک‌ترین حرکت‌ها",
    routesTitle: "مسیرهای محبوب",
    routesLead: "چند مسیر پرتقاضا. با انتخاب هر کارت، مبدأ و مقصد در جستجو پر می‌شود.",
    offersTitle: "پیشنهادهای ویژه",
    offersLead: "تخفیف روی همین کابین داخلی، تا وقتی ظرفیت حرکت تمام نشده.",
    viewTrip: "انتخاب این مسیر",
    whyTitle: "رزرو، بدون ابهام",
    why1t: "کابین مشخص",
    why1d: "داخلی، پنجره‌دار یا بالکن را قبل از ثبت انتخاب می‌کنید و قیمت همان لحظه عوض می‌شود.",
    why2t: "تاریخ واقعی حرکت",
    why2d: "جستجو نزدیک‌ترین حرکت بعد از تاریخ شما را نشان می‌دهد، نه یک قیمت مبهم.",
    why3t: "شماره پیگیری فوری",
    why3d: "بعد از ثبت، کد رزرو را می‌بینید و در حساب همین مرورگر نگه داشته می‌شود.",
    aboutTitle: "درباره SeaTrip",
    aboutLead: "سفر دریایی از بندرهای جنوب، با برنامه حرکت و قیمت هر نفر.",
    aboutBody: "SeaTrip مسیرهای کروز خلیج فارس را یکجا نشان می‌دهد: از بندرعباس، کیش، بوشهر و چابهار به دبی، مسقط و دوحه. نوع سفر، تاریخ، تعداد مسافر و کابین را انتخاب می‌کنید و جمع مبلغ را قبل از ثبت می‌بینید.",
    aboutAlt: "کشتی در غروب",
    stat1: "۸", stat1l: "مسیر فعال",
    stat2: "۴", stat2l: "کشتی",
    stat3: "۳", stat3l: "نوع کابین",
    stat4: "۲", stat4l: "زبان",
    contactTitle: "تماس با ما",
    contactLead: "پیام شما در همین مرورگر ذخیره می‌شود.",
    addressLabel: "دفتر",
    address: "تهران، خیابان ولیعصر، برج دریایی، طبقه ۱۲",
    phoneLabel: "تلفن",
    emailLabel: "ایمیل",
    cName: "نام",
    cNamePh: "نام و نام خانوادگی",
    cPhone: "موبایل",
    cPhonePh: "۰۹۱۲۳۴۵۶۷۸۹",
    cEmail: "ایمیل",
    cEmailPh: "you@email.com",
    cMsg: "پیام",
    cMsgPh: "سؤال یا درخواست شما",
    cSend: "ارسال پیام",
    cThanks: "پیام شما ثبت شد",
    cThanksBody: "متن پیام روی همین دستگاه ماند. از اینجا برای کسی ارسال نشده است.",
    cAgain: "نوشتن پیام دیگر",
    footerBlurb: "جستجوی سفر دریایی در خلیج فارس.",
    footerLinks: "دسترسی",
    footerContact: "ارتباط",
    rights: "© ۲۰۲۶ SeaTrip",
    photoCredit: "عکس دبی و ساحل از Unsplash.",
    saveProfile: "ذخیره",
    logout: "خروج",
    myBookings: "رزروهای این دستگاه",
    noBookings: "هنوز رزروی روی این دستگاه نیست.",
    bookTitle: "ثبت رزرو",
    cabin: "کابین",
    cabinIn: "داخلی",
    cabinWindow: "پنجره‌دار · ۱٫۲۵ برابر",
    cabinBalcony: "بالکن · ۱٫۵۵ برابر",
    confirmBook: "ثبت رزرو",
    booked: "رزرو ثبت شد",
    bookedNote: "این شماره روی همین مرورگر ذخیره شده و پرداختی انجام نشده است.",
    close: "بستن",
    perPerson: "هر نفر از",
    totalFor: "مجموع",
    book: "رزرو",
    nights: "شب",
    ship: "کشتی",
    departs: "حرکت",
    returns: "بازگشت",
    noPort: "بندی با این نام نیست.",
    errPorts: "مبدأ و مقصد را از فهرست انتخاب کنید.",
    errSame: "مبدأ و مقصد نمی‌تواند یکی باشد.",
    errDepart: "تاریخ حرکت را انتخاب کنید.",
    errReturn: "تاریخ برگشت را انتخاب کنید.",
    errOrder: "تاریخ برگشت باید بعد از تاریخ حرکت باشد.",
    errLate: "این تاریخ بعد از آخرین حرکتِ ثبت‌شده است.",
    found: "سفر پیدا شد",
    relaxedNote: "در بازه انتخابی سفری نیست. این‌ها نزدیک‌ترین حرکت‌های بعد از تاریخ شما هستند.",
    empty: "برای این مبدأ، مقصد و نوع سفر حرکتی در برنامه نیست.",
    switchType: "نوع دیگر این مسیر را ببینید",
    prevMonth: "ماه قبل",
    nextMonth: "ماه بعد",
    needName: "نام را وارد کنید.",
    needPhone: "شماره موبایل را با ۰۹ و ۱۱ رقم وارد کنید.",
    needEmail: "ایمیل معتبر نیست.",
    needMsg: "متن پیام را بنویسید.",
    r1name: "بندرعباس به دبی", r1meta: "۴ شب · کشتی سی‌استار",
    r2name: "کیش به دبی", r2meta: "۳ شب · کشتی مروارید",
    r3name: "بندرعباس به مسقط", r3meta: "۵ شب · کشتی دریاسلام",
    r4name: "بوشهر به دوحه", r4meta: "۴ شب · کشتی سی‌استار",
    o1name: "دبی و دوحه", o1meta: "۵ شب · حرکت از دبی",
    o2name: "کیش تا مسقط", o2meta: "۴ شب · کشتی مروارید",
    o3name: "چابهار به مسقط", o3meta: "۲ شب · یک‌طرفه · کشتی نسیم",
    off15: "۱۵٪ تخفیف", off10: "۱۰٪ تخفیف", off20: "۲۰٪ تخفیف",
    week: "ش,ی,د,س,چ,پ,ج",
    codeLabel: "شماره پیگیری"
  },
  en: {
    title: "SeaTrip | A dream journey by ship",
    skip: "Skip to search",
    navLabel: "Navigation",
    navHome: "Home",
    navRoutes: "Routes",
    navOffers: "Special offers",
    navAbout: "About",
    navContact: "Contact",
    menu: "Menu",
    account: "Account",
    heroAlt: "Cruise ship at sunset",
    hero1: "A dream journey",
    hero2: "by ship",
    heroSub: "Discover the sea. Feel the calm.",
    tripType: "Trip type",
    round: "Round trip",
    oneway: "One way",
    from: "From",
    to: "To",
    date: "Date",
    return: "Return date",
    pax: "Passengers",
    fromPh: "e.g. Bandar Abbas",
    toPh: "e.g. Dubai",
    datePh: "Select date",
    search: "Search",
    swap: "Swap origin and destination",
    adults: "Adults",
    adultsHint: "Age 12 and older",
    children: "Children",
    childrenHint: "Ages 2 to 12",
    infants: "Infants",
    infantsHint: "Under 2",
    paxNote: "Children pay 70% of the adult fare. Infants travel free.",
    paxOne: "passenger",
    paxMany: "passengers",
    resultsTitle: "Sailings found",
    relaxedTitle: "Closest sailings",
    routesTitle: "Popular routes",
    routesLead: "A few busy routes. Choosing a card fills the search.",
    offersTitle: "Special offers",
    offersLead: "Discount on the inside cabin, while the sailing still has space.",
    viewTrip: "Use this route",
    whyTitle: "A booking you can read",
    why1t: "A real cabin",
    why1d: "Pick inside, window, or balcony before you confirm. The total updates immediately.",
    why2t: "A real departure",
    why2d: "Search shows the next sailing after your date, not a vague fare.",
    why3t: "A reference right away",
    why3d: "You get a booking code, stored in this browser.",
    aboutTitle: "About SeaTrip",
    aboutLead: "Gulf cruises from southern ports, with dates and a per-person fare.",
    aboutBody: "SeaTrip lists Persian Gulf cruises in one place: from Bandar Abbas, Kish, Bushehr, and Chabahar to Dubai, Muscat, and Doha. Choose the trip type, dates, passengers, and cabin, and see the total before you save a booking.",
    aboutAlt: "Ship at sunset",
    stat1: "8", stat1l: "routes",
    stat2: "4", stat2l: "ships",
    stat3: "3", stat3l: "cabin types",
    stat4: "2", stat4l: "languages",
    contactTitle: "Contact",
    contactLead: "Your message stays in this browser.",
    addressLabel: "Office",
    address: "Valiasr St., Darya Tower, floor 12, Tehran",
    phoneLabel: "Phone",
    emailLabel: "Email",
    cName: "Name",
    cNamePh: "Full name",
    cPhone: "Mobile",
    cPhonePh: "09123456789",
    cEmail: "Email",
    cEmailPh: "you@email.com",
    cMsg: "Message",
    cMsgPh: "Your question",
    cSend: "Send message",
    cThanks: "Message saved",
    cThanksBody: "It stays on this device. Nothing was sent from here.",
    cAgain: "Write another",
    footerBlurb: "Search Gulf cruises.",
    footerLinks: "Explore",
    footerContact: "Contact",
    rights: "© 2026 SeaTrip",
    photoCredit: "Dubai and beach photos from Unsplash.",
    saveProfile: "Save",
    logout: "Log out",
    myBookings: "Bookings on this device",
    noBookings: "No bookings stored on this device yet.",
    bookTitle: "Save booking",
    cabin: "Cabin",
    cabinIn: "Inside",
    cabinWindow: "Window · 1.25×",
    cabinBalcony: "Balcony · 1.55×",
    confirmBook: "Save booking",
    booked: "Booking saved",
    bookedNote: "This code is stored in this browser. No payment was taken.",
    close: "Close",
    perPerson: "From, per person",
    totalFor: "Total",
    book: "Book",
    nights: "nights",
    ship: "Ship",
    departs: "Departs",
    returns: "Returns",
    noPort: "No matching port.",
    errPorts: "Choose origin and destination from the list.",
    errSame: "Origin and destination must differ.",
    errDepart: "Choose a departure date.",
    errReturn: "Choose a return date.",
    errOrder: "The return date must be after departure.",
    errLate: "That date is after the last published sailing.",
    found: "sailings found",
    relaxedNote: "Nothing fits that window. These are the next departures after your date.",
    empty: "No sailing is scheduled for this route and trip type.",
    switchType: "See the other trip type",
    prevMonth: "Previous month",
    nextMonth: "Next month",
    needName: "Enter a name.",
    needPhone: "Enter an 11-digit mobile number starting with 09.",
    needEmail: "That email does not look valid.",
    needMsg: "Write a message.",
    r1name: "Bandar Abbas to Dubai", r1meta: "4 nights · Sea Star",
    r2name: "Kish to Dubai", r2meta: "3 nights · Morvarid",
    r3name: "Bandar Abbas to Muscat", r3meta: "5 nights · Daryasalam",
    r4name: "Bushehr to Doha", r4meta: "4 nights · Sea Star",
    o1name: "Dubai and Doha", o1meta: "5 nights · departs Dubai",
    o2name: "Kish to Muscat", o2meta: "4 nights · Morvarid",
    o3name: "Chabahar to Muscat", o3meta: "2 nights · one way · Nasim",
    off15: "15% off", off10: "10% off", off20: "20% off",
    week: "Mo,Tu,We,Th,Fr,Sa,Su",
    codeLabel: "Reference"
  }
};

const CABIN_RATE = { in: 1, window: 1.25, balcony: 1.55 };

let state;
let sailings = [];
let cursor = { jy: 1404, jm: 1, gy: 2026, gm: 1 };
let suggestIndex = 0;
let activeSailing = null;
let lastSearch = null;

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.fa[key] || key;
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function faNum(value) {
  return String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
}
function toEnDigits(s) {
  return String(s)
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}
function digitsOnly(s) { return toEnDigits(s).replace(/\D/g, ""); }
function money(n) {
  const formatted = new Intl.NumberFormat("en-US").format(Math.round(n));
  if (state.lang === "en") return formatted + " Toman";
  return faNum(formatted).replace(/,/g, "٬") + " تومان";
}
function num(n) { return state.lang === "fa" ? faNum(n) : String(n); }
function todayG() {
  const d = new Date();
  return { gy: d.getFullYear(), gm: d.getMonth() + 1, gd: d.getDate() };
}
function pack(g) { return g.gy * 10000 + g.gm * 100 + g.gd; }
function addDays(g, days) {
  const d = new Date(g.gy, g.gm - 1, g.gd);
  d.setDate(d.getDate() + days);
  return { gy: d.getFullYear(), gm: d.getMonth() + 1, gd: d.getDate() };
}
function formatDate(g) {
  if (!g) return "";
  if (state.lang === "en") {
    return new Date(g.gy, g.gm - 1, g.gd).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  const j = gregorianToJalali(g.gy, g.gm, g.gd);
  return faNum(j.jd) + " " + JMONTHS[j.jm - 1] + " " + faNum(j.jy);
}
function portByFa(name) { return PORTS.find((p) => p.fa === name) || null; }
function portName(name) {
  const p = portByFa(name);
  if (!p) return "";
  return state.lang === "fa" ? p.fa : p.en;
}
function matchPort(q) {
  const raw = q.trim();
  const s = raw.toLowerCase();
  if (!s) return null;
  return PORTS.find((p) => p.fa === raw || p.en.toLowerCase() === s) || null;
}
function filterPorts(q) {
  const raw = q.trim();
  const s = raw.toLowerCase();
  if (!s) return PORTS;
  return PORTS.filter((p) => p.fa.includes(raw) || p.en.toLowerCase().includes(s) || p.countryFa.includes(raw) || p.countryEn.toLowerCase().includes(s));
}
function loadJSON(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v == null ? fallback : v;
  } catch (err) {
    return fallback;
  }
}
function quote(price) {
  const cabin = activeSailing ? (document.querySelector('#book-form input[name="cabin"]:checked') || {}).value || "in" : "in";
  const rate = CABIN_RATE[cabin] || 1;
  const base = price * rate;
  const adults = base * state.pax.adult;
  const children = base * 0.7 * state.pax.child;
  return { total: adults + children, each: base, cabin };
}
function paxCount() { return state.pax.adult + state.pax.child + state.pax.infant; }
function paxLabel() {
  const n = paxCount();
  if (state.lang === "fa") return num(n) + " " + t("paxOne");
  return n + " " + (n === 1 ? t("paxOne") : t("paxMany"));
}

function buildSailings() {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const out = [];
  ROUTES.forEach((route) => {
    for (let i = 0; i < 16; i += 1) {
      const d = new Date(today);
      d.setDate(today.getDate() + route.offset + i * route.every);
      out.push({
        routeId: route.id,
        from: route.from,
        to: route.to,
        type: route.type,
        nights: route.nights,
        ship: route.ship,
        shipEn: route.shipEn,
        price: route.price,
        title: route.title,
        titleEn: route.titleEn,
        image: route.image,
        id: route.id + "-" + i,
        depart: { gy: d.getFullYear(), gm: d.getMonth() + 1, gd: d.getDate() }
      });
    }
  });
  sailings = out;
}

function applyI18n() {
  document.documentElement.lang = state.lang === "fa" ? "fa" : "en";
  document.documentElement.dir = state.lang === "fa" ? "rtl" : "ltr";
  document.title = t("title");
  document.getElementById("lang-code").textContent = state.lang === "fa" ? "FA" : "EN";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  document.querySelectorAll("#lang-menu [data-lang]").forEach((btn) => {
    btn.setAttribute("aria-selected", btn.dataset.lang === state.lang ? "true" : "false");
  });
  applyMoney();
  syncForm();
  syncAccountBtn();
  if (lastSearch) renderResults(lastSearch);
  if (!document.getElementById("depart-pop").hidden) renderCalendar("depart");
  if (!document.getElementById("return-pop").hidden) renderCalendar("return");
  if (!document.getElementById("from-pop").hidden) renderPorts("from");
  if (!document.getElementById("to-pop").hidden) renderPorts("to");
  renderPax();
  renderBookings();
  if (activeSailing && document.getElementById("book-dialog").open) fillBooking();
}

function applyMoney() {
  document.querySelectorAll("[data-amount]").forEach((el) => {
    const base = Number(el.dataset.amount);
    const off = Number(el.dataset.off || 0);
    const value = off ? Math.round(base * (100 - off) / 100) : base;
    el.textContent = money(value);
  });
}

function syncForm() {
  const form = document.getElementById("search-form");
  form.dataset.trip = state.trip;
  document.getElementById("trip-round").setAttribute("aria-pressed", state.trip === "round" ? "true" : "false");
  document.getElementById("trip-one").setAttribute("aria-pressed", state.trip === "oneway" ? "true" : "false");
  const fromInput = document.getElementById("from-input");
  const toInput = document.getElementById("to-input");
  if (document.activeElement !== fromInput) fromInput.value = state.from ? portName(state.from) : "";
  if (document.activeElement !== toInput) toInput.value = state.to ? portName(state.to) : "";
  const departText = document.getElementById("depart-text");
  const returnText = document.getElementById("return-text");
  departText.textContent = state.depart ? formatDate(state.depart) : t("datePh");
  returnText.textContent = state.ret ? formatDate(state.ret) : t("datePh");
  document.getElementById("depart-btn").classList.toggle("is-empty", !state.depart);
  document.getElementById("return-btn").classList.toggle("is-empty", !state.ret);
  document.getElementById("pax-text").textContent = paxLabel();
}

function syncHeader() {
  const open = document.getElementById("site-nav").classList.contains("is-open");
  document.getElementById("header").classList.toggle("is-solid", open || window.scrollY > 24);
}
function spyNav() {
  const links = [...document.querySelectorAll("#site-nav a")];
  let current = "home";
  links.forEach((a) => {
    const id = a.getAttribute("href").slice(1);
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= 120) current = id;
  });
  links.forEach((a) => {
    if (a.getAttribute("href") === "#" + current) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function closePopovers() {
  ["from-pop", "to-pop", "depart-pop", "return-pop", "pax-pop", "lang-menu"].forEach((id) => {
    document.getElementById(id).hidden = true;
  });
  ["from-input", "to-input", "depart-btn", "return-btn", "pax-btn", "lang-btn"].forEach((id) => {
    document.getElementById(id).setAttribute("aria-expanded", "false");
  });
}
function openPopover(name) {
  closePopovers();
  const map = { from: ["from-pop", "from-input"], to: ["to-pop", "to-input"], depart: ["depart-pop", "depart-btn"], return: ["return-pop", "return-btn"], pax: ["pax-pop", "pax-btn"], lang: ["lang-menu", "lang-btn"] };
  const [pop, btn] = map[name];
  document.getElementById(pop).hidden = false;
  document.getElementById(btn).setAttribute("aria-expanded", "true");
  if (name === "from" || name === "to") {
    suggestIndex = 0;
    renderPorts(name);
  }
  if (name === "depart" || name === "return") {
    focusMonth(name);
    renderCalendar(name);
  }
}

function renderPorts(which) {
  const input = document.getElementById(which === "from" ? "from-input" : "to-input");
  const list = document.getElementById(which === "from" ? "from-pop" : "to-pop");
  const items = filterPorts(input.value).slice(0, 8);
  if (!items.length) {
    list.innerHTML = '<div class="empty-opt">' + esc(t("noPort")) + "</div>";
    return;
  }
  if (suggestIndex >= items.length) suggestIndex = 0;
  list.innerHTML = items.map((p, i) => {
    const name = state.lang === "fa" ? p.fa : p.en;
    const country = state.lang === "fa" ? p.countryFa : p.countryEn;
    return '<button type="button" class="port-opt" role="option" data-fa="' + esc(p.fa) + '" aria-selected="' + (i === suggestIndex ? "true" : "false") + '"><span>' + esc(name) + '</span><small>' + esc(country) + "</small></button>";
  }).join("");
}
function selectPort(which, fa) {
  state[which] = fa;
  closePopovers();
  syncForm();
  const next = which === "from" ? document.getElementById("to-input") : document.getElementById("depart-btn");
  next.focus();
}
function commitPort(which) {
  const input = document.getElementById(which === "from" ? "from-input" : "to-input");
  const match = matchPort(input.value);
  if (match) state[which] = match.fa;
  else if (!input.value.trim()) state[which] = null;
  else if (!(state[which] && portName(state[which]) === input.value.trim())) state[which] = null;
  if (document.activeElement !== input) input.value = state[which] ? portName(state[which]) : "";
}

function focusMonth(which) {
  const selected = which === "return" ? state.ret : state.depart;
  const base = selected || todayG();
  if (state.lang === "fa") {
    const j = gregorianToJalali(base.gy, base.gm, base.gd);
    cursor.jy = j.jy;
    cursor.jm = j.jm;
  } else {
    cursor.gy = base.gy;
    cursor.gm = base.gm;
  }
}
function monthIndexFa(jy, jm) { return jy * 12 + jm; }
function shiftMonth(delta) {
  const today = todayG();
  const jToday = gregorianToJalali(today.gy, today.gm, today.gd);
  if (state.lang === "fa") {
    let m = cursor.jm + delta;
    let y = cursor.jy;
    if (m < 1) { m = 12; y -= 1; }
    if (m > 12) { m = 1; y += 1; }
    const min = monthIndexFa(jToday.jy, jToday.jm);
    const max = min + 14;
    const next = monthIndexFa(y, m);
    if (next < min || next > max) return;
    cursor.jy = y;
    cursor.jm = m;
  } else {
    const d = new Date(cursor.gy, cursor.gm - 1 + delta, 1);
    const min = today.gy * 12 + today.gm;
    const next = d.getFullYear() * 12 + (d.getMonth() + 1);
    if (next < min || next > min + 14) return;
    cursor.gy = d.getFullYear();
    cursor.gm = d.getMonth() + 1;
  }
}
function renderCalendar(which) {
  const pop = document.getElementById(which === "return" ? "return-pop" : "depart-pop");
  const today = todayG();
  const minPack = which === "return" && state.depart ? pack(addDays(state.depart, 1)) : pack(today);
  const departPack = state.depart ? pack(state.depart) : null;
  const retPack = state.ret ? pack(state.ret) : null;
  let title = "";
  let cells = "";
  const weeks = t("week").split(",");
  if (state.lang === "fa") {
    title = JMONTHS[cursor.jm - 1] + " " + faNum(cursor.jy);
    const g1 = jalaliToGregorian(cursor.jy, cursor.jm, 1);
    const jsDay = new Date(g1.gy, g1.gm - 1, g1.gd).getDay();
    const lead = (jsDay + 1) % 7;
    const len = jMonthLength(cursor.jy, cursor.jm);
    for (let i = 0; i < lead; i += 1) cells += '<span class="cal-empty"></span>';
    for (let day = 1; day <= len; day += 1) {
      const g = jalaliToGregorian(cursor.jy, cursor.jm, day);
      cells += dayButton(g, num(day), minPack, departPack, retPack);
    }
  } else {
    title = new Date(cursor.gy, cursor.gm - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    const first = new Date(cursor.gy, cursor.gm - 1, 1);
    const lead = (first.getDay() + 6) % 7;
    const len = new Date(cursor.gy, cursor.gm, 0).getDate();
    for (let i = 0; i < lead; i += 1) cells += '<span class="cal-empty"></span>';
    for (let day = 1; day <= len; day += 1) {
      cells += dayButton({ gy: cursor.gy, gm: cursor.gm, gd: day }, String(day), minPack, departPack, retPack);
    }
  }
  pop.innerHTML = '<div class="cal"><div class="cal-head"><button type="button" data-cal="prev" aria-label="' + esc(t("prevMonth")) + '">‹</button><strong>' + esc(title) + '</strong><button type="button" data-cal="next" aria-label="' + esc(t("nextMonth")) + '">›</button></div><div class="cal-grid">' + weeks.map((w) => '<span class="cal-dow">' + esc(w) + "</span>").join("") + cells + "</div></div>";
}
function dayButton(g, label, minPack, departPack, retPack) {
  const n = pack(g);
  const disabled = n < minPack;
  const selected = n === departPack || n === retPack;
  const inRange = departPack && retPack && n > departPack && n < retPack;
  const isToday = n === pack(todayG());
  const cls = [selected ? "is-selected" : "", inRange ? "is-range" : "", isToday ? "is-today" : ""].filter(Boolean).join(" ");
  return '<button type="button" class="' + cls + '" data-gy="' + g.gy + '" data-gm="' + g.gm + '" data-gd="' + g.gd + '"' + (disabled ? " disabled" : "") + ">" + esc(label) + "</button>";
}

function renderPax() {
  document.querySelectorAll("#pax-pop .step").forEach((row) => {
    const key = row.dataset.key;
    const value = state.pax[key];
    row.querySelector("[data-count]").textContent = num(value);
    const dec = row.querySelector('[data-op="dec"]');
    const inc = row.querySelector('[data-op="inc"]');
    const total = paxCount();
    dec.disabled = key === "adult" ? value <= 1 : value <= 0;
    inc.disabled = total >= 9 || (key === "infant" && value >= state.pax.adult) || value >= (key === "adult" ? 6 : 4);
  });
}
function changePax(key, op) {
  const next = state.pax[key] + (op === "inc" ? 1 : -1);
  if (key === "adult" && next < 1) return;
  if (next < 0) return;
  if (op === "inc" && paxCount() >= 9) return;
  if (key === "infant" && op === "inc" && next > state.pax.adult) return;
  state.pax[key] = next;
  if (key === "adult" && state.pax.infant > state.pax.adult) state.pax.infant = state.pax.adult;
  renderPax();
  syncForm();
}

function showError(id, message) {
  const el = document.getElementById(id);
  if (!message) { el.hidden = true; el.textContent = ""; return; }
  el.hidden = false;
  el.textContent = message;
  el.focus();
}

function doSearch() {
  commitPort("from");
  commitPort("to");
  syncForm();
  if (!state.from || !state.to) return showError("form-error", t("errPorts"));
  if (state.from === state.to) return showError("form-error", t("errSame"));
  if (!state.depart) return showError("form-error", t("errDepart"));
  if (state.trip === "round" && !state.ret) return showError("form-error", t("errReturn"));
  if (state.trip === "round" && pack(state.ret) <= pack(state.depart)) return showError("form-error", t("errOrder"));
  showError("form-error", "");

  const pool = sailings.filter((s) => s.type === state.trip && s.from === state.from && s.to === state.to && pack(s.depart) >= pack(todayG()));
  const departN = pack(state.depart);
  const horizon = pack(addDays(state.depart, 21));
  const windowed = pool.filter((s) => {
    const n = pack(s.depart);
    if (n < departN || n > horizon) return false;
    if (state.trip === "round" && pack(addDays(s.depart, s.nights)) > pack(state.ret)) return false;
    return true;
  }).sort((a, b) => pack(a.depart) - pack(b.depart));

  let result;
  if (windowed.length) result = { items: windowed, relaxed: false };
  else {
    const next = pool.filter((s) => pack(s.depart) >= departN).sort((a, b) => pack(a.depart) - pack(b.depart)).slice(0, 4);
    const opposite = sailings.some((s) => s.from === state.from && s.to === state.to && s.type !== state.trip && pack(s.depart) >= pack(todayG()));
    result = { items: next, relaxed: true, opposite: pool.length === 0 && opposite, tooLate: pool.length > 0 && next.length === 0 };
  }
  lastSearch = result;
  renderResults(result);
  document.getElementById("results").hidden = false;
  document.getElementById("results").scrollIntoView({ behavior: "smooth", block: "start" });
  document.getElementById("live").textContent = result.items.length + " " + t("found");
}

function renderResults(result) {
  const title = document.getElementById("results-title");
  const lead = document.getElementById("results-lead");
  const list = document.getElementById("results-list");
  title.textContent = result.relaxed ? t("relaxedTitle") : t("resultsTitle");
  if (!result.items.length) {
    lead.textContent = "";
    const extra = result.opposite ? '<p><button type="button" class="text-btn" id="switch-type">' + esc(t("switchType")) + "</button></p>" : "";
    const msg = result.tooLate ? t("errLate") : t("empty");
    list.innerHTML = '<div class="empty-state"><p>' + esc(msg) + "</p>" + extra + "</div>";
    const switchBtn = document.getElementById("switch-type");
    if (switchBtn) switchBtn.addEventListener("click", () => {
      state.trip = state.trip === "round" ? "oneway" : "round";
      if (state.trip === "oneway") state.ret = null;
      syncForm();
      doSearch();
    });
    return;
  }
  lead.textContent = (result.relaxed ? t("relaxedNote") + " " : "") + num(result.items.length) + " " + t("found");
  list.innerHTML = result.items.map((s) => sailingCard(s)).join("");
  list.querySelectorAll("[data-book]").forEach((btn) => {
    btn.addEventListener("click", () => openBooking(btn.dataset.book));
  });
}
function sailingCard(s) {
  const back = addDays(s.depart, s.nights);
  const q = quoteFor(s.price, "in");
  const from = portName(s.from);
  const to = portName(s.to);
  const ship = state.lang === "fa" ? s.ship : s.shipEn;
  const name = state.lang === "fa" ? s.title : s.titleEn;
  const kind = s.type === "round" ? t("round") : t("oneway");
  const toWord = state.lang === "fa" ? "به" : "to";
  return '<article class="sailing"><div class="sailing-photo route-photo ' + s.image + '"></div><div class="sailing-main"><p class="sailing-kicker">' + esc(kind) + "</p><h3><span>" + esc(from) + '</span><span class="sr"> ' + esc(toWord) + ' </span><span class="arrow" aria-hidden="true">→</span><span>' + esc(to) + "</span></h3><p class=\"sailing-title\">" + esc(name) + '</p><ul class="sailing-meta"><li>' + esc(t("ship")) + " " + esc(ship) + "</li><li>" + num(s.nights) + " " + esc(t("nights")) + "</li><li>" + esc(t("departs")) + " " + esc(formatDate(s.depart)) + "</li><li>" + esc(t("returns")) + " " + esc(formatDate(back)) + '</li></ul></div><div class="sailing-side"><span class="from-label">' + esc(t("perPerson")) + "</span><strong>" + esc(money(s.price)) + '</strong><span class="sum">' + esc(t("totalFor")) + " " + esc(paxLabel()) + ": " + esc(money(q.total)) + '</span><button type="button" class="search-submit" data-book="' + esc(s.id) + '">' + esc(t("book")) + "</button></div></article>";
}
function quoteFor(price, cabin) {
  const base = price * (CABIN_RATE[cabin] || 1);
  return { each: base, total: base * state.pax.adult + base * 0.7 * state.pax.child };
}

function openBooking(id) {
  activeSailing = sailings.find((s) => s.id === id) || null;
  if (!activeSailing) return;
  const dialog = document.getElementById("book-dialog");
  document.getElementById("book-form").hidden = false;
  document.getElementById("book-success").hidden = true;
  document.querySelector('#book-form input[name="cabin"][value="in"]').checked = true;
  const name = document.querySelector('#book-form input[name="name"]');
  const phone = document.querySelector('#book-form input[name="phone"]');
  name.value = state.user ? state.user.name : "";
  phone.value = state.user ? state.user.phone : "";
  showError("book-error", "");
  fillBooking();
  dialog.showModal();
}
function fillBooking() {
  if (!activeSailing) return;
  const s = activeSailing;
  const cabin = (document.querySelector('#book-form input[name="cabin"]:checked') || {}).value || "in";
  const q = quoteFor(s.price, cabin);
  const ship = state.lang === "fa" ? s.ship : s.shipEn;
  document.getElementById("book-summary").innerHTML = "<strong>" + esc(portName(s.from)) + " → " + esc(portName(s.to)) + "</strong><span>" + esc(ship) + " · " + num(s.nights) + " " + esc(t("nights")) + "</span><div>" + esc(formatDate(s.depart)) + (state.trip === "round" || s.type === "round" ? " – " + esc(formatDate(addDays(s.depart, s.nights))) : "") + "</div><div>" + esc(paxLabel()) + "</div>";
  document.getElementById("book-total").textContent = t("totalFor") + ": " + money(q.total);
}
function submitBooking(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.name.value.trim();
  const phone = digitsOnly(form.phone.value);
  if (name.length < 2) return showError("book-error", t("needName"));
  if (!/^09\d{9}$/.test(phone)) return showError("book-error", t("needPhone"));
  showError("book-error", "");
  const cabin = form.cabin.value;
  const q = quoteFor(activeSailing.price, cabin);
  const code = "ST-" + String(Math.floor(100000 + Math.random() * 900000));
  const booking = {
    code,
    from: activeSailing.from,
    to: activeSailing.to,
    depart: activeSailing.depart,
    nights: activeSailing.nights,
    ship: activeSailing.ship,
    shipEn: activeSailing.shipEn,
    cabin,
    total: Math.round(q.total),
    name,
    phone,
    created: new Date().toISOString()
  };
  state.bookings.unshift(booking);
  state.bookings = state.bookings.slice(0, 20);
  state.user = { name, phone };
  localStorage.setItem("seatrip-bookings", JSON.stringify(state.bookings));
  localStorage.setItem("seatrip-user", JSON.stringify(state.user));
  syncAccountBtn();
  renderBookings();
  document.getElementById("book-code").textContent = t("codeLabel") + ": " + code;
  document.getElementById("book-form").hidden = true;
  document.getElementById("book-success").hidden = false;
}

function syncAccountBtn() {
  const btn = document.getElementById("account-btn");
  if (state.user) {
    btn.innerHTML = '<span class="avatar">' + esc(state.user.name.trim().charAt(0) || "•") + "</span>";
    btn.setAttribute("aria-label", state.user.name);
  } else {
    btn.innerHTML = '<svg class="icon"><use href="#i-user"/></svg>';
    btn.setAttribute("aria-label", t("account"));
  }
  const logout = document.getElementById("logout-btn");
  logout.hidden = !state.user;
  const form = document.getElementById("account-form");
  if (state.user) {
    form.name.value = state.user.name;
    form.phone.value = state.lang === "fa" ? faNum(state.user.phone) : state.user.phone;
  }
}
function renderBookings() {
  const box = document.getElementById("booking-list");
  if (!state.bookings.length) {
    box.innerHTML = '<p class="muted">' + esc(t("noBookings")) + "</p>";
    return;
  }
  const cabinName = { in: t("cabinIn"), window: t("cabinWindow"), balcony: t("cabinBalcony") };
  box.innerHTML = state.bookings.map((b) => {
    const ship = state.lang === "fa" ? b.ship : b.shipEn;
    return '<div class="booking-item"><b>' + esc(b.code) + "</b><span>" + esc(portName(b.from)) + " → " + esc(portName(b.to)) + " · " + esc(formatDate(b.depart)) + "</span><span class=\"muted\">" + esc(ship) + " · " + esc(cabinName[b.cabin] || "") + " · " + esc(money(b.total)) + "</span></div>";
  }).join("");
}
function openAccount() {
  showError("account-error", "");
  syncAccountBtn();
  renderBookings();
  document.getElementById("account-dialog").showModal();
}
function submitAccount(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.name.value.trim();
  const phone = digitsOnly(form.phone.value);
  if (name.length < 2) return showError("account-error", t("needName"));
  if (!/^09\d{9}$/.test(phone)) return showError("account-error", t("needPhone"));
  showError("account-error", "");
  state.user = { name, phone };
  localStorage.setItem("seatrip-user", JSON.stringify(state.user));
  syncAccountBtn();
  document.getElementById("account-dialog").close();
}

function submitContact(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.name.value.trim();
  const phone = digitsOnly(form.phone.value);
  const email = form.email.value.trim();
  const message = form.message.value.trim();
  if (name.length < 2) return showError("contact-error", t("needName"));
  if (!/^09\d{9}$/.test(phone)) return showError("contact-error", t("needPhone"));
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showError("contact-error", t("needEmail"));
  if (message.length < 3) return showError("contact-error", t("needMsg"));
  showError("contact-error", "");
  const saved = loadJSON("seatrip-messages", []);
  saved.unshift({ name, phone, email, message, at: new Date().toISOString() });
  localStorage.setItem("seatrip-messages", JSON.stringify(saved.slice(0, 20)));
  document.getElementById("contact-fields").hidden = true;
  document.getElementById("contact-success").hidden = false;
}

function fillRoute(from, to, type) {
  state.from = from;
  state.to = to;
  state.trip = type || "round";
  if (state.trip === "oneway") state.ret = null;
  closePopovers();
  syncForm();
  document.getElementById("home").scrollIntoView({ behavior: "smooth" });
  window.setTimeout(() => document.getElementById("depart-btn").focus(), 350);
}

function init() {
  const savedLang = localStorage.getItem("seatrip-lang");
  state = {
    lang: savedLang === "en" ? "en" : "fa",
    trip: "round",
    from: null,
    to: null,
    depart: null,
    ret: null,
    pax: { adult: 1, child: 0, infant: 0 },
    user: loadJSON("seatrip-user", null),
    bookings: loadJSON("seatrip-bookings", [])
  };
  buildSailings();
  applyI18n();
  spyNav();
  syncHeader();

  document.getElementById("search-form").addEventListener("submit", (e) => { e.preventDefault(); doSearch(); });
  document.getElementById("trip-round").addEventListener("click", () => { state.trip = "round"; syncForm(); });
  document.getElementById("trip-one").addEventListener("click", () => { state.trip = "oneway"; state.ret = null; syncForm(); closePopovers(); });
  document.getElementById("swap-btn").addEventListener("click", () => {
    const a = state.from; state.from = state.to; state.to = a;
    syncForm();
    document.getElementById("swap-btn").classList.add("is-spin");
    window.setTimeout(() => document.getElementById("swap-btn").classList.remove("is-spin"), 300);
  });

  ["from", "to"].forEach((which) => {
    const input = document.getElementById(which === "from" ? "from-input" : "to-input");
    input.addEventListener("focus", () => openPopover(which));
    input.addEventListener("input", () => {
      state[which] = matchPort(input.value) ? matchPort(input.value).fa : null;
      suggestIndex = 0;
      if (document.getElementById(which === "from" ? "from-pop" : "to-pop").hidden) openPopover(which);
      else renderPorts(which);
    });
    input.addEventListener("blur", () => {
      window.setTimeout(() => {
        commitPort(which);
        syncForm();
      }, 120);
    });
    input.addEventListener("keydown", (e) => onPortKey(e, which));
    document.getElementById(which === "from" ? "from-pop" : "to-pop").addEventListener("mousedown", (e) => e.preventDefault());
    document.getElementById(which === "from" ? "from-pop" : "to-pop").addEventListener("click", (e) => {
      const opt = e.target.closest(".port-opt");
      if (opt) selectPort(which, opt.dataset.fa);
    });
  });

  document.getElementById("depart-btn").addEventListener("click", () => openPopover("depart"));
  document.getElementById("return-btn").addEventListener("click", () => { if (state.trip === "round") openPopover("return"); });
  document.getElementById("pax-btn").addEventListener("click", () => openPopover("pax"));
  document.getElementById("lang-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    if (document.getElementById("lang-menu").hidden) openPopover("lang");
    else closePopovers();
  });
  document.getElementById("lang-menu").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lang]");
    if (!btn) return;
    state.lang = btn.dataset.lang;
    localStorage.setItem("seatrip-lang", state.lang);
    closePopovers();
    applyI18n();
  });

  ["depart", "return"].forEach((which) => {
    const pop = document.getElementById(which === "depart" ? "depart-pop" : "return-pop");
    pop.addEventListener("mousedown", (e) => e.preventDefault());
    pop.addEventListener("click", (e) => onCalendarClick(e, which));
  });
  document.getElementById("pax-pop").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-op]");
    if (!btn || btn.disabled) return;
    changePax(btn.closest(".step").dataset.key, btn.dataset.op);
  });

  document.addEventListener("click", (e) => {
    if (e.target.closest(".field") || e.target.closest(".popover") || e.target.closest(".lang") || e.target.closest(".trip-toggle")) return;
    closePopovers();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closePopovers();
      document.getElementById("site-nav").classList.remove("is-open");
      document.getElementById("nav-toggle").setAttribute("aria-expanded", "false");
      syncHeader();
    }
  });

  document.getElementById("nav-toggle").addEventListener("click", () => {
    const nav = document.getElementById("site-nav");
    const open = nav.classList.toggle("is-open");
    document.getElementById("nav-toggle").setAttribute("aria-expanded", open ? "true" : "false");
    syncHeader();
  });
  document.getElementById("site-nav").addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      document.getElementById("site-nav").classList.remove("is-open");
      document.getElementById("nav-toggle").setAttribute("aria-expanded", "false");
      syncHeader();
    }
  });

  document.querySelectorAll("[data-from]").forEach((el) => {
    el.addEventListener("click", () => fillRoute(el.dataset.from, el.dataset.to, el.dataset.type));
  });

  document.getElementById("account-btn").addEventListener("click", openAccount);
  document.getElementById("account-form").addEventListener("submit", submitAccount);
  document.getElementById("logout-btn").addEventListener("click", () => {
    state.user = null;
    localStorage.removeItem("seatrip-user");
    document.getElementById("account-form").reset();
    syncAccountBtn();
  });
  document.getElementById("book-form").addEventListener("submit", submitBooking);
  document.getElementById("book-form").addEventListener("change", fillBooking);
  document.getElementById("book-done").addEventListener("click", () => document.getElementById("book-dialog").close());
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => btn.closest("dialog").close());
  });
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  });

  document.getElementById("contact-form").addEventListener("submit", submitContact);
  document.getElementById("contact-again").addEventListener("click", () => {
    document.getElementById("contact-form").reset();
    document.getElementById("contact-success").hidden = true;
    document.getElementById("contact-fields").hidden = false;
  });

  window.addEventListener("scroll", () => { syncHeader(); spyNav(); }, { passive: true });
}

function onPortKey(e, which) {
  const list = document.getElementById(which === "from" ? "from-pop" : "to-pop");
  const opts = [...list.querySelectorAll(".port-opt")];
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    if (list.hidden) openPopover(which);
    if (!opts.length) return;
    suggestIndex += e.key === "ArrowDown" ? 1 : -1;
    if (suggestIndex < 0) suggestIndex = opts.length - 1;
    if (suggestIndex >= opts.length) suggestIndex = 0;
    renderPorts(which);
  } else if (e.key === "Enter" && !list.hidden && opts[suggestIndex]) {
    e.preventDefault();
    selectPort(which, opts[suggestIndex].dataset.fa);
  } else if (e.key === "Escape") {
    closePopovers();
  }
}
function onCalendarClick(e, which) {
  if (e.target.closest("[data-cal='prev']")) { shiftMonth(-1); renderCalendar(which); return; }
  if (e.target.closest("[data-cal='next']")) { shiftMonth(1); renderCalendar(which); return; }
  const day = e.target.closest("[data-gy]");
  if (!day || day.disabled) return;
  const g = { gy: +day.dataset.gy, gm: +day.dataset.gm, gd: +day.dataset.gd };
  if (which === "depart") {
    state.depart = g;
    if (state.ret && pack(state.ret) <= pack(g)) state.ret = null;
  } else state.ret = g;
  syncForm();
  closePopovers();
}

if (typeof document !== "undefined") init();
