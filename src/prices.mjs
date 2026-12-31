// Services and prices, one page per language. The same page prints as the PDF (node prices-pdf.mjs).
// The agent on Instagram quotes these numbers too: change them here and in dm-agent/clients/qiyas/knowledge/_work.md together.
export const EDIT = [[25, 40, 60], [80, 120, 180]], AIAD = [140, 240, 380], PACK = [420, 480];
export const AGENT = [[350, 60], [600, 90]], PAGE_MONTH = 350, ML = 300;

const T = {
  ar: {
    title: 'خدمات قيس قاسم وأسعارها', desc: 'أسعار المونتاج وإعلانات الـ AI والوكيل الذكي وإدارة الصفحات. قيس قاسم، qiyas.ai', other: 'English', otherHref: '../en/prices/', home: '../',
    h1: 'خدماتي وأسعاري', sub: 'كل رقم هون هو نفسه للكل. اختار اللي بيناسب شغلك، وإذا محتار احكيلي شو عندك وأنا بدلّك.', pdf: 'نزّلها PDF', ask: 'احكي معي على Instagram', wa: 'واتساب',
    for: 'للفيديو الواحد بالدولار', upto: (n) => `لحد ${n} ثانية`,
    e: { h: 'المونتاج', p: 'إنت بتبعت التصوير، وأنا برجّعلك فيديو جاهز للنشر.', rows: [['بسيط', 'قص السكوت، كلام عالشاشة، وموسيقى'], ['احترافي', 'موشن جرافيك، كلام على توقيت الصوت، مؤثرات، وألوان هويتك']], pack: `باقة 4 ريلات احترافية لحد 60 ثانية: ${PACK[0]} دولار بدل ${PACK[1]}` },
    w: { h: 'من شغلي', tap: 'اضغط على أي صورة بتشوف الفيديو كامل.', edit: [['emy-laser', 'Emy Laser', 'تدريب ليزر وتجميل'], ['affinity', 'Affinity Clinics', 'عيادة أسنان'], ['triple-noon', 'Triple Noon', 'شحن وتوصيل'], ['tersus-egypt', 'Tersus', 'عناية بالبشرة']], ai: [['film-watermelon', 'سوار البطيخة', 'مجوهرات'], ['famoso-burst', 'Famoso', 'مطعم'], ['famoso-steam', 'Famoso', 'مطعم'], ['film-eight-beats', 'السوار، نسخة أسرع', 'مجوهرات']] },
    a: { h: 'إعلان AI كامل', p: 'بدون كاميرا ولا ممثلين. من الفكرة للمشاهد والصوت، ومنتجك هو البطل.', row: ['إعلان مولّد', 'سيناريو، مشاهد، حركة، وصوت'] },
    g: { h: 'وكيل ذكي لشغلك', p: 'بيرد على زبائنك 24 ساعة بلهجتهم، بياخذ الطلب، وبيحجز الموعد. مش قائمة أزرار.', build: 'للبناء، مرة وحدة', month: 'بالشهر للمتابعة',
      plans: [['وكيل ردود', ['بيجاوب من معلومات شغلك', 'بياخذ الطلبات وبيرقّمها', 'بيبعتلك إشعار لما يحتاجك', 'بترد بدله وبتوقفه من تلفونك']], ['وكيل كامل', ['كل اللي بوكيل الردود', 'بيحجز المواعيد بدون تعارض', 'كل طلب وحجز بينزل بـ Google Sheets', 'لوحة تحكم على تلفونك وتقويم Google']]],
      note: 'فروع كثير أو ربط مع نظام عندك؟ السعر بينحسب بعد مكالمة قصيرة، والمكالمة ببلاش.',
      ex: 'كيف بيحكي مع مريض بعيادة أسنان', exNote: 'مثال توضيحي', chat: [['c', 'عندي موعد خلع وخايف كثير من الإبرة'], ['a', 'سلامتك، كثير ناس عندها نفس الخوف. احكي للدكتور من أول الزيارة وبيشرحلك كل خطوة قبل ما يعملها. بتحب أحجزلك وقت؟'], ['c', 'اه الخميس 5'], ['a', 'الخميس الساعة 5 محجوز. فاضي 4:30 أو 5:30، أي واحد بيناسبك؟']],
      fits: [['عيادة', 'أسئلة الخدمات والدوام، والحجز حتى لو مسكّرين. ما بيشخّص وما بيوصف دواء.'], ['مطعم', 'المنيو والتوصيل، وبياخذ الطلب والحجز.'], ['متجر', 'المقاسات والتوفر والتوصيل، وكل طلب بجدول واحد.']],
      how: 'شو بيصير بكل رسالة', layers: [['بيفحصها', 'سبام أو حدا بيحاول يلعب عليه؟ بيوقف هون.'], ['بيفهمها', 'لهجة، أغلاط كتابة، أو إنجليزي.'], ['بيدوّر بمعلوماتك', 'الجواب من شغلك إنت.'], ['بيفحص رده', 'سعر أو وعد مش موجود عندك ما بيطلع.'], ['بيرد أو بيسألك', 'والحجز والطلب بينزلوا بالشيت.']] },
    c: { h: 'ليش مش أداة جاهزة؟', p: 'إذا كل اللي بدك إياه كلمة بالتعليقات بتبعت رابط، أداة زي ManyChat بتكفيك وأرخص. الوكيل للي زبونه بيسأل وبيحكي وبيحجز.', head: ['', 'أداة جاهزة', 'وكيل من عندي'], rows: [['مين بيركّبه وبيتابعه', 'إنت', 'أنا'], ['الردود', 'مسارات بتبنيها، ومع AI بالخطط المدفوعة', 'محادثة من معلومات شغلك'], ['سعر أو وعد غلط', 'بيرجع لإعداداتك', 'كل رد بينفحص قبل ما يطلع'], ['السعر', 'أرخص بالشهر', 'بناء ومتابعة']] },
    m: { h: 'كمان بعمل', items: [['إدارة صفحة', `من ${PAGE_MONTH} دولار بالشهر`, 'خطة محتوى ونشر وتحليل أرقام. بتزيد حسب عدد الفيديوهات.'], ['تعلم آلة وتحليل بيانات', `من ${ML} دولار للمشروع الصغير`, 'حسب البيانات والمطلوب.']] },
    s: { h: 'كيف بنبدأ', steps: ['بتحكيلي شو شغلك وشو بدك', 'مكالمة قصيرة ببلاش، أو بتبعت التفاصيل كتابة', 'بأكدلك السعر وموعد التسليم وطريقة الدفع قبل ما أبلّش'] },
    foot: 'قيس قاسم، علم بيانات وذكاء اصطناعي. بشتغل مع كل مناطق فلسطين والأردن والخليج.', date: 'الأسعار من 31/12/2026', cur: '100 دولار حوالي 71 دينار أردني.',
  },
  en: {
    title: 'Qais Qasem: services and prices', desc: 'Prices for video editing, AI ads, smart reply agents and page management. Qais Qasem, qiyas.ai', other: 'العربية', otherHref: '../../prices/', home: '../',
    h1: 'Services and prices', sub: 'Everyone gets the same numbers. Pick what fits your business, or tell me what you do and I will point you to the right one.', pdf: 'Download PDF', ask: 'Message me on Instagram', wa: 'WhatsApp',
    for: 'per video, in US dollars', upto: (n) => `up to ${n} s`,
    e: { h: 'Video editing', p: 'You send the footage, I send back a video ready to post.', rows: [['Simple', 'Silences cut, text on screen, music'], ['Professional', 'Motion graphics, text timed to the voice, effects, your brand colours']], pack: `4 professional reels up to 60 s: $${PACK[0]} instead of $${PACK[1]}` },
    w: { h: 'From my work', tap: 'Tap a picture to watch the full video.', edit: [['emy-laser', 'Emy Laser', 'Laser and beauty training'], ['affinity', 'Affinity Clinics', 'Dental clinic'], ['triple-noon', 'Triple Noon', 'Shipping and delivery'], ['tersus-egypt', 'Tersus', 'Skincare']], ai: [['film-watermelon', 'The watermelon bracelet', 'Jewellery'], ['famoso-burst', 'Famoso', 'Restaurant'], ['famoso-steam', 'Famoso', 'Restaurant'], ['film-eight-beats', 'The bracelet, cut faster', 'Jewellery']] },
    a: { h: 'A full AI ad', p: 'No camera and no actors. From the idea to the shots and the sound, with your product as the lead.', row: ['Generated ad', 'Script, shots, motion and sound'] },
    g: { h: 'A smart agent for your business', p: 'It answers your customers day and night in the way they talk, takes the order and books the time. No button menus.', build: 'to build, once', month: 'a month to look after',
      plans: [['Reply agent', ['Answers from your business details', 'Takes and numbers orders', 'Alerts you when it needs you', 'You step in or stop it from your phone']], ['Full agent', ['Everything in the reply agent', 'Books times with no clashes', 'Every order and booking lands in Google Sheets', 'A control page on your phone and Google Calendar']]],
      note: 'Several branches, or a system to connect? The price comes after a short call, and the call is free.',
      ex: 'How it talks to a dental patient', exNote: 'An example', chat: [['c', 'I have an extraction and I am scared of the needle'], ['a', 'You are not the only one, many people feel that. Tell the dentist at the start and they will explain each step first. Shall I book you a time?'], ['c', 'Yes, Thursday at 5'], ['a', 'Thursday at 5 is taken. 4:30 or 5:30 is free, which suits you?']],
      fits: [['Clinic', 'Services, hours and bookings, even when you are closed. It never diagnoses or prescribes.'], ['Restaurant', 'Menu and delivery, and it takes orders and tables.'], ['Shop', 'Sizes, stock and delivery, with every order in one sheet.']],
      how: 'What happens to every message', layers: [['Checked', 'Spam, or somebody trying to trick it? It stops here.'], ['Understood', 'Dialect, typos or English.'], ['Looked up', 'The answer comes from your business.'], ['Answer checked', 'A price or promise you never gave does not go out.'], ['Sent, or you are asked', 'Bookings and orders land in the sheet.']] },
    c: { h: 'Why not a ready-made tool?', p: 'If all you need is a keyword that sends a link, a tool like ManyChat is enough and cheaper. The agent is for customers who ask, talk and book.', head: ['', 'Ready-made tool', 'My agent'], rows: [['Who sets it up and looks after it', 'You', 'Me'], ['Replies', 'Flows you build, with AI on paid plans', 'A talk, from your business details'], ['A wrong price or promise', 'Depends on your setup', 'Every reply is checked first'], ['Price', 'Cheaper per month', 'Build, then care']] },
    m: { h: 'I also do', items: [['Page management', `from $${PAGE_MONTH} a month`, 'Content plan, posting and numbers. It grows with the number of videos.'], ['Machine learning and data analysis', `from $${ML} for a small project`, 'Depends on the data and the goal.']] },
    s: { h: 'How we start', steps: ['Tell me what you do and what you need', 'A short free call, or send the details in writing', 'I confirm the price, the delivery date and how to pay before I begin'] },
    foot: 'Qais Qasem, data science and AI. I work with clients across Palestine, Jordan and the Gulf.', date: 'Prices as of 31 Dec 2026', cur: '$100 is about 71 Jordanian dinars.',
  },
};

const css = `
.pr{--t:92px}
.pr h1{font-size:clamp(2.7rem,1.3rem + 6vw,5.6rem);font-weight:900;line-height:1.14;letter-spacing:-.01em}
.pr h2{font-size:clamp(1.9rem,1.2rem + 2.6vw,3.3rem)}
.bar{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-block:18px}
.bar a{font-weight:600;text-underline-offset:5px;padding:10px 4px}
.bar img{width:44px;height:44px;border-radius:50%}
.bar .me{display:flex;gap:12px;align-items:center;text-decoration:none}
.top{background:#F2CF55;color:#14213D}
.top .wrap{padding-bottom:0}
.top .in{padding-block:clamp(26px,5vw,64px) clamp(40px,6vw,76px);display:grid;gap:20px;justify-items:start}
.top p{font-size:clamp(1.1rem,1rem + .5vw,1.35rem);max-width:34em}
.go{display:flex;flex-wrap:wrap;gap:12px;margin-top:8px}
.b{display:inline-flex;align-items:center;min-height:52px;padding:0 24px;border-radius:12px;font-weight:700;text-decoration:none;background:#14213D;color:#FFFDF6;transition:transform .16s cubic-bezier(.23,1,.32,1)}
.b:active{transform:scale(.97)}
.b.two{background:transparent;color:inherit;box-shadow:inset 0 0 0 2px currentColor}
.ticks{height:26px;background:repeating-linear-gradient(to right,#14213D 0 2px,transparent 2px 14px) 0 100%/100% 12px no-repeat,repeating-linear-gradient(to right,#14213D 0 2px,transparent 2px 70px) 0 100%/100% 26px no-repeat}
.pr section{padding-block:clamp(52px,7vw,104px)}
.hd{display:grid;gap:12px;margin-bottom:34px;max-width:44em}
.hd p{color:var(--ink-2)}
/* the price ruler: the longer the video, the further along the mark */
.rl{display:grid;grid-template-columns:minmax(180px,1.1fr) repeat(3,1fr);border-top:3px solid var(--ink)}
.rl+.rl{margin-top:34px}
.rl .what{padding:22px 0;padding-inline-end:22px}
.rl .what b{display:block;font-size:1.4rem;font-weight:800}
.rl .what span{color:var(--ink-2);font-size:1rem}
.st{position:relative;padding:30px 0 12px;padding-inline-start:16px;border-inline-start:3px solid var(--ink);background:repeating-linear-gradient(to right,var(--ink) 0 1.5px,transparent 1.5px 10%) 0 0/100% 11px no-repeat}
.st b{display:block;font-size:clamp(2rem,1.2rem + 2.4vw,3.2rem);font-weight:900;line-height:1.1;font-variant-numeric:tabular-nums;direction:ltr;text-align:start}
[dir=rtl] .st b{text-align:right}
.st span{color:var(--ink-2)}
.pack{display:inline-block;margin-top:30px;background:#FFE14A;color:#14213D;font-weight:700;padding:12px 20px;border-radius:4px;box-decoration-break:clone}
.wk{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:18px}
.wkh{margin-top:44px;display:flex;flex-wrap:wrap;gap:4px 16px;align-items:baseline}.wkh span{color:var(--ink-2)}
.wk a{text-decoration:none;display:block}.wk img{display:block;width:100%;height:auto;aspect-ratio:9/16;object-fit:cover;border-radius:14px;margin-bottom:10px}
.wk b{display:block;font-weight:800;line-height:1.35}.wk span{color:var(--ink-2);font-size:.96rem}
.navy{background:#14213D;color:#F6F1E4}
.navy .hd p,.navy .soft{color:#BCC3D6}
.pl{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.pn{background:#1E2C4E;border-radius:16px;padding:clamp(22px,3vw,38px)}
.pn.best{background:#F2CF55;color:#14213D}
.pn h3{margin-bottom:12px}
.pn .m{display:flex;flex-wrap:wrap;gap:4px 26px;margin-bottom:18px}
.pn .m span{display:flex;align-items:baseline;gap:10px}
.pn .m{flex-direction:column}
.pn .m b{font-size:clamp(2.2rem,1.4rem + 2vw,3.2rem);font-weight:900;line-height:1.1;margin-inline-end:8px;direction:ltr;unicode-bidi:isolate}
.pn li{padding:9px 0;padding-inline-start:30px;position:relative}
.pn li::before{content:"";position:absolute;inset-inline-start:2px;top:1.15em;width:14px;height:7px;border:solid currentColor;border-width:0 0 3px 3px;rotate:-45deg}
.nt{margin-top:22px}
.ex{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,72px);margin-top:clamp(40px,5vw,72px);align-items:start}
.ex h3{margin-bottom:18px}
.ph{background:#F6F1E4;color:#14213D;border-radius:18px;padding:18px;display:grid;gap:10px}
.ph p{max-width:84%;padding:11px 16px;border-radius:16px;line-height:1.6;font-size:1.02rem}
.ph .c{background:#fff;justify-self:start}.ph .a{background:#F2CF55;justify-self:end}
.ph small{color:#4A5470}
.ft dt{font-weight:800;font-size:1.2rem}.ft dd{color:#BCC3D6;margin-bottom:16px}
.ly{display:grid;grid-template-columns:repeat(5,1fr);gap:0;counter-reset:l;margin-top:20px}
.ly li{counter-increment:l;border-top:3px solid #F2CF55;padding:18px 0;padding-inline-end:20px;position:relative}
.ly li::before{content:counter(l);display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#F2CF55;color:#14213D;font-weight:900;margin-top:-38px;margin-bottom:10px}
.ly b{display:block;font-size:1.12rem}.ly span{color:#BCC3D6;font-size:.98rem}
.lyh{margin-top:clamp(44px,5vw,72px);margin-bottom:44px}
.cm{width:100%;border-collapse:collapse}
.cm th,.cm td{text-align:start;padding:16px 14px;border-bottom:1px solid var(--rule);vertical-align:top}
.cm thead th{font-size:1.15rem;font-weight:800;border-bottom:3px solid var(--ink)}
.cm th:first-child{padding-inline-start:0;font-weight:600}
.cm td:last-child,.cm thead th:last-child{background:#FFF0AE;color:#14213D}
.two{display:grid;grid-template-columns:1fr 1fr;gap:clamp(30px,5vw,80px)}
.also{display:grid;grid-template-columns:1fr 1fr;gap:0 clamp(30px,5vw,80px);margin-top:18px}.also li{padding:18px 0;border-top:3px solid var(--ink)}
.also b{display:block;font-size:1.2rem;font-weight:800}.also em{font-style:normal;font-weight:700;color:var(--red-text);display:block}
.sp li{counter-increment:s;display:flex;gap:16px;padding:14px 0;font-size:1.1rem}
.sp{counter-reset:s}.sp li::before{content:counter(s);font-weight:900;font-size:1.9rem;line-height:1.2;min-width:1.1em}
.end{background:#F2CF55;color:#14213D}
.end .wrap{display:grid;gap:16px;justify-items:start}
@media (max-width:860px){.wk{grid-template-columns:1fr 1fr}.also{grid-template-columns:1fr}.pl,.ex,.two{grid-template-columns:1fr}.ly{grid-template-columns:1fr}.ly li{border-top:0;border-inline-start:3px solid #F2CF55;padding:0 0 24px;padding-inline-start:34px}.ly li::before{position:absolute;inset-inline-start:-20px;top:0;margin:0}
 .rl{grid-template-columns:repeat(3,1fr)}.rl .what{grid-column:1/-1;padding-inline-end:0}.st{padding-inline-start:9px}.st span{font-size:.92rem}
 .cm th,.cm td{padding:12px 8px;font-size:.96rem}}
@page{size:A4;margin:0}
@media print{html{font-size:10.5px}body{background:#F6F1E4!important;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-size:12.4px}.noprint{display:none!important}
 .pr h1{font-size:58px}.pr h2{font-size:31px}.pr h3{font-size:19px}.top p{font-size:15px}
 .pr section{padding-block:30px}.wrap{padding-inline:46px}.hd{margin-bottom:20px;gap:6px}.rl,.pn,.ex,.ly,.cm tr,.two>div,.hd{break-inside:avoid}
 .navy{break-before:page;min-height:296mm;padding-block:36px 0!important}.cmp{break-before:page;padding-top:50px!important}
 .wk{grid-template-columns:repeat(4,1fr);gap:12px;margin-top:10px}.wk img{margin-bottom:6px}.wke .wk img{aspect-ratio:3/4}.wkh{margin-top:22px}.also{grid-template-columns:1fr 1fr}.wkb{break-inside:avoid}.ads{break-before:page;padding-top:50px!important}
 .rl{grid-template-columns:minmax(150px,1.1fr) repeat(3,1fr)}.rl .what{grid-column:auto;padding:18px 0;padding-inline-end:16px}.rl+.rl{margin-top:16px}.st{padding-top:22px;padding-inline-start:14px}.st b{font-size:33px}
 .pl,.ex,.two{grid-template-columns:1fr 1fr}.pn{padding:22px}.pn .m b{font-size:33px}.pn li{padding-block:3px}.ex{margin-top:22px}.ex h3{margin-bottom:10px}.ph{padding:12px;gap:7px}.ph p{padding:8px 13px}.lyh{margin:22px 0 34px}.nt{margin-top:14px}
 .ly{grid-template-columns:repeat(5,1fr)}.ly li{border-inline-start:0;border-top:3px solid #F2CF55;padding:18px 0 0;padding-inline-end:12px}.ly li::before{position:static;margin-top:-38px;margin-bottom:8px}
 .top .in{padding-block:4px 26px;gap:12px}.pack{margin-top:18px}.cm th,.cm td{padding:14px 10px}.two{margin-top:10px}.end{break-inside:avoid;margin-top:40px}}
`;

const works = (cls, t, list, up, site) => `<div class="wkb ${cls}"><div class="wkh"><h3>${t.w.h}</h3><span>${t.w.tap}</span></div><div class="wk">${list.map(([f, n, x]) => `<a href="${site}assets/video/${f}.mp4"><img src="${up}assets/img/pr-${f}.jpg" alt="" width="540" height="960"><b><bdi>${n}</bdi></b><span>${x}</span></a>`).join('')}</div></div>`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const usd = (n) => `$${n}`;
const stops = (t, row) => row.map((n, i) => `<div class="st"><b>${usd(n)}</b><span>${t.upto([30, 60, 90][i])}</span></div>`).join('');
const rule = (t, [name, what], row) => `<div class="rl"><div class="what"><b>${esc(name)}</b><span>${esc(what)}</span></div>${stops(t, row)}</div>`;

export function prices(L, build) {
  const t = T[L], rtl = L === 'ar', up = rtl ? '../' : '../../', url = build.site + (rtl ? 'prices/' : 'en/prices/');
  const pdf = `${rtl ? '' : '../../prices/'}qais-qasem-prices-${L}.pdf`, ig = 'https://ig.me/m/qiyas.ai';
  return `<!doctype html>
<html lang="${L}" dir="${rtl ? 'rtl' : 'ltr'}" data-theme="light">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${build.csp()}">
<title>${esc(t.title)}</title><meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="ar" href="${build.site}prices/"><link rel="alternate" hreflang="en" href="${build.site}en/prices/">
<meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.desc)}"><meta property="og:image" content="${build.site}assets/img/og.jpg"><meta property="og:url" content="${url}">
<link rel="icon" href="${up}assets/img/icon-32.png"><style>${build.base.replaceAll('url(fonts/', `url(${up}assets/fonts/`).replaceAll('url(img/', `url(${up}assets/img/`)}${css}</style></head>
<body class="pr">
<header class="top"><div class="wrap">
  <div class="bar"><a class="me" href="${t.home}"><img src="${up}assets/img/logo-160.webp" alt="" width="44" height="44"><span>qiyas.ai</span></a><a class="noprint" href="${t.otherHref}" lang="${rtl ? 'en' : 'ar'}">${t.other}</a></div>
  <div class="in"><h1>${esc(t.h1)}</h1><p>${esc(t.sub)}</p><div class="go noprint"><a class="b" href="${ig}">${esc(t.ask)}</a><a class="b two" href="${pdf}" download>${esc(t.pdf)}</a></div></div></div>
  <div class="ticks" aria-hidden="true"></div></header>
<main>
<section><div class="wrap"><div class="hd"><h2>${t.e.h}</h2><p>${esc(t.e.p)} <span>(${t.for})</span></p></div>
  ${t.e.rows.map((r, i) => rule(t, r, EDIT[i])).join('')}<p class="pack">${esc(t.e.pack)}</p>${works('wke', t, t.w.edit, up, build.site)}</div></section>
<section class="ads" style="padding-top:0"><div class="wrap"><div class="hd"><h2>${t.a.h}</h2><p>${esc(t.a.p)}</p></div>${rule(t, t.a.row, AIAD)}${works('', t, t.w.ai, up, build.site)}</div></section>
<section class="alsos" style="padding-top:0"><div class="wrap"><h2>${t.m.h}</h2><ul class="also">${t.m.items.map(([n, p, x]) => `<li><b>${n}</b><em>${p}</em>${esc(x)}</li>`).join('')}</ul></div></section>
<section class="navy"><div class="wrap"><div class="hd"><h2>${t.g.h}</h2><p>${esc(t.g.p)}</p></div>
  <div class="pl">${t.g.plans.map(([n, li], i) => `<div class="pn${i ? ' best' : ''}"><h3>${n}</h3><div class="m"><span><b>${usd(AGENT[i][0])}</b>${t.g.build}</span><span><b>${usd(AGENT[i][1])}</b>${t.g.month}</span></div><ul>${li.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
  <p class="nt soft">${esc(t.g.note)}</p>
  <div class="ex"><div><h3>${t.g.ex}</h3><div class="ph">${t.g.chat.map(([w, x]) => `<p class="${w}">${esc(x)}</p>`).join('')}<small>${t.g.exNote}</small></div></div>
    <dl class="ft">${t.g.fits.map(([n, x]) => `<dt>${n}</dt><dd>${esc(x)}</dd>`).join('')}</dl></div>
  <h3 class="lyh">${t.g.how}</h3><ol class="ly">${t.g.layers.map(([n, x]) => `<li><b>${n}</b><span>${esc(x)}</span></li>`).join('')}</ol></div></section>
<section class="cmp"><div class="wrap"><div class="hd"><h2>${t.c.h}</h2><p>${esc(t.c.p)}</p></div>
  <table class="cm"><thead><tr>${t.c.head.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${t.c.rows.map(([a, b, c]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}</tbody></table></div></section>
<section style="padding-top:0"><div class="wrap"><div><h2>${t.s.h}</h2><ol class="sp">${t.s.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div></div></section>
</main>
<footer class="end"><section style="padding-block:44px"><div class="wrap"><p style="font-weight:700">${esc(t.foot)}</p><p><bdi>Instagram: @qiyas.ai</bdi> · <bdi>qais-qasem.github.io</bdi></p><p class="fine" style="color:#38415C">${t.date}. ${t.cur}</p><a class="b noprint" href="${ig}">${esc(t.ask)}</a></div></section></footer>
</body></html>
`;
}
