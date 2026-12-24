(function () {
'use strict';

var CFG = window.SOUKI_CONFIG || {};
var sb = supabase.createClient(CFG.url, CFG.key, {auth: {flowType: 'pkce'}});
var PAGE_SIZE = 24;
var AD_SEL = 'id,user_id,title,price,city,category,description,phone,image_url,is_boosted,created_at';
var SUPPORT = 'support';
var PRICE = {month: 1000, year: 8500};
var DAYS = {month: 30, year: 365};

var CITIES = ['أدرار','الشلف','الأغواط','أم البواقي','باتنة','بجاية','بسكرة','بشار','البليدة','البويرة','تمنراست','تبسة','تلمسان','تيارت','تيزي وزو','الجزائر','الجلفة','جيجل','سطيف','سعيدة','سكيكدة','سيدي بلعباس','عنابة','قالمة','قسنطينة','المدية','مستغانم','المسيلة','معسكر','ورقلة','وهران','البيض','برج بوعريريج','بومرداس','الطارف','تيسمسيلت','الوادي','خنشلة','سوق أهراس','تيبازة','ميلة','عين الدفلى','النعامة','عين تموشنت','غرداية','غليزان'];
var PLAN_LIMIT = {free: 3, store: 30, premium: 1000};
var PLAN_NAMES = {free: 'مجانية', store: 'تاجر', premium: 'مميز'};

var ICONS = {
  home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.5-7 10-7 10z"/>',
  chat:'<path d="M4 5h16v11H9l-5 4z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  check:'<path d="M5 12l5 5 9-10"/>',
  back:'<path d="M9 5l7 7-7 7"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  share:'<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 11l7.6-4M8.2 13l7.6 4"/>',
  flag:'<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
  search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/>',
  send:'<path d="M21 3L3 11l7 3 3 7z"/><path d="M10 14l11-11"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  store:'<path d="M4 9l1-5h14l1 5M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  bag:'<path d="M5 8h14l1 12H4z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2.5.6 4 2.3 4 5.5"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  out:'<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
  phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'
};

/* ---------- أدوات ---------- */
var NS = 'http://www.w3.org/2000/svg';
function svg(name) {
  var s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', 'ic');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = ICONS[name] || ICONS.box;   // نصوص ثابتة من الكود فقط
  return s;
}
function h(tag, props) {
  var e = document.createElement(tag);
  if (props) for (var k in props) {
    var v = props[k];
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
  return e;
}
function add(parent, c) {
  if (c === null || c === undefined || c === false) return;
  if (Array.isArray(c)) c.forEach(function (x) { add(parent, x); });
  else parent.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
}
var view = document.getElementById('view');
function show() {
  view.textContent = '';
  for (var i = 0; i < arguments.length; i++) add(view, arguments[i]);
  window.scrollTo(0, 0);
}
function money(n) {   // مثل بريدي موب: 45 000,00 دج
  var p = Number(n || 0).toFixed(2).split('.');
  return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + ',' + p[1] + ' دج';
}
function ago(d) {
  var s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 90) return 'الآن';
  if (s < 3600) return 'منذ ' + Math.floor(s / 60) + ' د';
  if (s < 86400) return 'منذ ' + Math.floor(s / 3600) + ' س';
  return 'منذ ' + Math.floor(s / 86400) + ' يوم';
}
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function hhmm(d) { d = new Date(d); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
function dayKey(d) { d = new Date(d); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
function dayDiff(d) { var a = new Date(); a.setHours(0, 0, 0, 0); var b = new Date(d); b.setHours(0, 0, 0, 0); return Math.round((a - b) / 864e5); }
function dayLabel(d) { var k = dayDiff(d); if (k === 0) return 'اليوم'; if (k === 1) return 'أمس'; d = new Date(d); return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear(); }
function listTime(d) { var k = dayDiff(d); if (k === 0) return hhmm(d); if (k === 1) return 'أمس'; d = new Date(d); return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1); }
function fmtDate(d) { d = new Date(d); return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear(); }
function toast(msg, bad) {
  var t = h('div', {class: 'toast' + (bad ? ' bad' : ''), text: msg});
  document.getElementById('toasts').appendChild(t);
  setTimeout(function () { t.remove(); }, 3800);
}
function errText(e) {
  var m = String((e && e.message) || e || '');
  if (m.indexOf('ad_limit') >= 0) return 'وصلت الحد الأقصى للإعلانات في باقتك. رقّ باقتك من صفحة "للتجار".';
  if (m.indexOf('Invalid login') >= 0) return 'الإيميل أو كلمة السر غير صحيحة.';
  if (m.indexOf('Email not confirmed') >= 0) return 'لازم تأكد الإيميل من الرسالة المرسلة إليك.';
  if (m.indexOf('already registered') >= 0) return 'هذا الإيميل مسجل من قبل، جرب الدخول.';
  if (m.indexOf('Password should') >= 0) return 'كلمة السر قصيرة (6 أحرف على الأقل).';
  if (m.indexOf('rate limit') >= 0) return 'محاولات كثيرة، حاول بعد قليل.';
  if (m.indexOf('permission denied') >= 0) return 'ليس لديك صلاحية. شغّل ملف v8_upgrade.sql في Supabase.';
  if (/column .* does not exist|schema cache/.test(m)) return 'قاعدة البيانات تحتاج تحديث: شغّل ملف v8_upgrade.sql في Supabase.';
  if (m.indexOf('not allowed') >= 0) return 'غير مسموح.';
  if (m.indexOf('user not found') >= 0) return 'لا يوجد حساب بهذا الإيميل.';
  if (m.indexOf('Failed to fetch') >= 0 || m.indexOf('NetworkError') >= 0) return 'مشكل في الاتصال بالإنترنت، حاول مرة أخرى.';
  if (m.indexOf('Invalid API key') >= 0) return 'مفتاح Supabase غير صحيح في config.js.';
  return 'حدث خطأ: ' + m;
}
function safeImg(u) { return typeof u === 'string' && /^https:\/\//.test(u) ? u : null; }
function initial(name) { return (String(name || '?').trim().charAt(0) || '?'); }
function avatar(p, cls) {
  p = p || {};
  var src = safeImg(p.avatar_url);
  return h('div', {class: 'av' + (cls ? ' ' + cls : '')}, src ? h('img', {src: src, alt: '', loading: 'lazy'}) : initial(p.name));
}
function emptyState(icon, title, text, btnLabel, href) {
  return h('div', {class: 'empty'}, svg(icon), h('h3', {text: title}), h('div', {text: text}),
    btnLabel ? h('a', {class: 'btn', href: href, text: btnLabel}) : null);
}
function field(label, input, hint) {
  return h('div', {class: 'field'}, h('label', {text: label}), input, hint ? h('small', {text: hint}) : null);
}
function copyText(t, msg) {
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast(msg || 'تم النسخ.'); });
}
function skeletons(box, n) { for (var i = 0; i < n; i++) box.appendChild(h('div', {class: 'skel'})); }
function isAdmin() { return !!(user && CFG.admin && user.email && user.email.toLowerCase() === String(CFG.admin).toLowerCase()); }
function seenOnce(id) {
  try { var k = 'v' + id; if (sessionStorage.getItem(k)) return true; sessionStorage.setItem(k, '1'); } catch (e) {}
  return false;
}
function isGuest() { try { return sessionStorage.getItem('guest') === '1'; } catch (e) { return false; } }

/* ---------- الشعار والعلم ---------- */
function logoSvg() {
  var s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 64 64'); s.setAttribute('class', 'mark'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML =
    '<ellipse cx="32" cy="36" rx="30" ry="9.5" transform="rotate(-18 32 36)" fill="none" stroke="#78adff" stroke-width="1.8" opacity=".85"/>' +
    '<path d="M24 26v-4a8 8 0 0 1 16 0v4" fill="none" stroke="#9cc2ff" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M16 26h32l3 27a4 4 0 0 1-4 4.5H17a4 4 0 0 1-4-4.5z" fill="#2f6bff"/>' +
    '<path d="M16 26h32l1 9H15z" fill="#5a93ff" opacity=".55"/>' +
    '<path d="M22 36h3.2l3 10h12.5l3-7.5H27" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="30" cy="50" r="2.2" fill="#fff"/><circle cx="39" cy="50" r="2.2" fill="#fff"/>' +
    '<path d="M2 40c10 8 40 11 60-6" fill="none" stroke="#78adff" stroke-width="1.8" stroke-linecap="round" opacity=".9" transform="rotate(-6 32 40)" stroke-dasharray="0 0"/>';
  return s;
}
function wordmark() { return h('span', {class: 'wm'}, 'سوقي', h('i', {text: 'dz'})); }
function flagSvg() {
  var pts = [];
  for (var i = 0; i < 10; i++) {
    var r = i % 2 ? 2.2 : 5, a = -Math.PI / 2 + i * Math.PI / 5;
    pts.push((36 + r * Math.cos(a)).toFixed(2) + ',' + (20 + r * Math.sin(a)).toFixed(2));
  }
  var s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 60 40'); s.setAttribute('aria-label', 'علم الجزائر'); s.setAttribute('role', 'img');
  s.innerHTML = '<rect width="30" height="40" fill="#0b8a3d"/><rect x="30" width="30" height="40" fill="#fff"/>' +
    '<mask id="dzm"><rect width="60" height="40" fill="#fff"/><circle cx="32.6" cy="20" r="8.2" fill="#000"/></mask>' +
    '<circle cx="30" cy="20" r="10" fill="#d21034" mask="url(#dzm)"/><polygon points="' + pts.join(' ') + '" fill="#d21034"/>';
  return s;
}
function googleSvg() {
  var s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 48 48');
  s.innerHTML = '<path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/>';
  return s;
}

/* ---------- الحالة ---------- */
var user = null, me = null, channel = null, inbox = null, afterLogin = null, lastHash = null, pollTimer = null;
var adCache = {}, unread = 0, supUnread = 0, page = {};
var F = {q: '', city: '', sort: 'new'};

function effPlan(p) {
  p = p || {};
  var plan = p.plan || 'free';
  if (plan !== 'free' && p.plan_until && new Date(p.plan_until) < new Date()) return 'free';
  return plan;
}
function profSel(ids, cols) {
  var full = 'id,name,is_store,avatar_url' + (cols || '');
  return sb.from('profiles').select(full).in('id', ids).then(function (r) {
    if (!r.error) return r;
    return sb.from('profiles').select('id,name,is_store' + (cols || '')).in('id', ids);
  });
}
function profMap(ids) {
  ids = ids.filter(function (x, i) { return x && ids.indexOf(x) === i; });
  if (!ids.length) return Promise.resolve({});
  return profSel(ids).then(function (r) {
    var m = {};
    (r.data || []).forEach(function (p) { m[p.id] = p; });
    return m;
  });
}
function withSellers(list) {
  return profMap(list.map(function (a) { return a.user_id; })).then(function (m) {
    list.forEach(function (a) { a.profiles = m[a.user_id] || {}; adCache[a.id] = a; });
    return list;
  });
}
function loadMe() {
  if (!user) { me = null; return Promise.resolve(); }
  return sb.from('profiles').select('name,plan,is_store,avatar_url,plan_until').eq('id', user.id).maybeSingle().then(function (r) {
    if (!r.error) return r;
    return sb.from('profiles').select('name,plan,is_store').eq('id', user.id).maybeSingle();
  }).then(function (r) { me = (r && r.data) || {name: (user.user_metadata && user.user_metadata.name) || ''}; });
}

/* ---------- الشريط السفلي ---------- */
function expiringSoon() {
  if (!me || effPlan(me) === 'free' || !me.plan_until) return false;
  return (new Date(me.plan_until) - Date.now()) / 864e5 <= 7;
}
function drawTabs(active) {
  var nav = document.getElementById('tabs');
  nav.textContent = '';
  var accDot = isAdmin() ? supUnread > 0 : expiringSoon();
  [['home', 'الرئيسية', 'home', '#/'], ['favs', 'المفضلة', 'heart', '#/favs'], ['add', 'أضف إعلان', 'plus', '#/add'],
   ['msgs', 'الرسائل', 'chat', '#/msgs'], ['account', user ? 'حسابي' : 'دخول', 'user', '#/account']]
  .forEach(function (t) {
    var inner;
    if (t[0] === 'account' && user) inner = [avatar(me || {name: user.email}), accDot ? h('i', {class: 'dot'}) : null];
    else inner = [svg(t[2]), t[0] === 'msgs' && unread > 0 ? h('i', {class: 'bdg', text: unread > 99 ? '99+' : String(unread)}) : null];
    nav.appendChild(h('a', {href: t[3], 'aria-label': t[1], title: t[1], class: 'tab' + (t[0] === 'add' ? ' add' : '') + (active === t[0] ? ' on' : '')}, inner));
  });
}
var curTab = 'home';
function setTabs(a) { curTab = a; drawTabs(a); }

/* ---------- الرسائل غير المقروءة (مباشر + دوري) ---------- */
function refreshUnread() {
  if (!user) { unread = 0; supUnread = 0; drawTabs(curTab); return Promise.resolve(); }
  var q1 = sb.from('messages').select('id', {count: 'exact', head: true}).eq('receiver_id', user.id).is('read_at', null);
  var q2 = isAdmin() ? sb.from('messages').select('id', {count: 'exact', head: true}).eq('receiver_id', user.id).is('read_at', null).is('ad_id', null) : null;
  return Promise.all([q1, q2]).then(function (r) {
    if (!r[0].error) unread = r[0].count || 0;
    supUnread = r[1] && !r[1].error ? (r[1].count || 0) : 0;
    drawTabs(curTab);
  });
}
function startInbox() {
  stopInbox();
  if (!user) return;
  var uid = user.id;
  inbox = sb.channel('inbox-' + uid)
    .on('postgres_changes', {event: 'INSERT', schema: 'public', table: 'messages', filter: 'receiver_id=eq.' + uid}, function (p) {
      if (page.onMsg) page.onMsg(p.new); else if (p.new && !(page.chatOpen)) toast('رسالة جديدة 💬');
      refreshUnread();
    })
    .on('postgres_changes', {event: 'UPDATE', schema: 'public', table: 'messages', filter: 'sender_id=eq.' + uid}, function (p) {
      if (page.onSeen) page.onSeen(p.new);
    })
    .subscribe();
  pollTimer = setInterval(function () { refreshUnread(); if (page.poll) page.poll(); }, 45000);
}
function stopInbox() {
  if (inbox) { sb.removeChannel(inbox); inbox = null; }
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
}

/* ---------- المستخدم ---------- */
function setUser(u) {
  var was = user && user.id;
  user = u || null;
  if ((user && user.id) === was) return Promise.resolve();
  if (!user) { me = null; unread = 0; supUnread = 0; stopInbox(); drawTabs(curTab); return Promise.resolve(); }
  return loadMe().then(function () {
    drawTabs(curTab); startInbox(); refreshUnread();
    sb.rpc('expire_plans').then(function () {});
  });
}
function afterAuth() {
  var go = afterLogin || '#/'; afterLogin = null;
  var before = location.hash; location.hash = go; if (before === location.hash) route();
}

/* ---------- التنقل (hash) ---------- */
function sheetEl() { return document.getElementById('sheet'); }
function removeSheet() { var s = sheetEl(); if (s) s.remove(); document.body.style.overflow = ''; }
var started = false;

function route() {
  var raw = location.hash;
  var parts = raw.replace(/^#\/?/, '').split('/').filter(Boolean);
  var name = parts[0] || 'home';
  if (channel) { sb.removeChannel(channel); channel = null; }
  page = {};

  if (name === 'ad') {
    if (!view.firstChild) { lastHash = '#/'; document.body.dataset.page = 'home'; setTabs('home'); renderHome(); }
    openAdById(parts[1]);
    return;
  }
  if (sheetEl() && lastHash && (raw || '#/') === lastHash) { removeSheet(); return; }
  removeSheet();
  lastHash = raw || '#/';

  var needsLogin = {favs: 1, add: 1, msgs: 1, account: 1, chat: 1, admin: 1, profile: 1, support: 1};
  if (!user && !started && !raw && !isGuest()) { started = true; location.replace('#/auth'); return; }
  started = true;
  if (needsLogin[name] && !user) { afterLogin = raw; location.hash = '#/auth'; return; }
  if (name === 'auth' && user) { location.hash = '#/'; return; }

  var tab = name === 'chat' ? 'msgs' : (name === 'auth' || name === 'admin' || name === 'profile') ? 'account' : name;
  document.body.dataset.page = name;
  setTabs(tab);
  var pages = {home: renderHome, favs: renderFavs, add: renderAdd, msgs: renderMsgs, account: renderAccount,
               plans: renderPlans, auth: renderAuth, chat: renderChat, store: renderStore, admin: renderAccount,
               profile: renderProfile, support: openSupport, terms: renderTerms, privacy: renderTerms};
  (pages[name] || renderHome)(parts);
}
window.addEventListener('hashchange', route);

/* ---------- بطاقة إعلان ---------- */
function adCard(a, viewsMode) {
  var seller = a.profiles || {};
  var src = safeImg(a.image_url);
  var im = h('div', {class: 'im'}, src ? h('img', {src: src, alt: '', loading: 'lazy'}) : svg('box'),
    a.is_boosted ? h('span', {class: 'ribbon', text: 'مميز'}) : null,
    h('span', {class: 'tag', text: money(a.price)}));
  var views = viewsMode === 'show' ? h('span', {class: 'pill'}, svg('eye'), String(a.views || 0))
    : viewsMode === 'lock' ? h('span', {class: 'pill lock'}, svg('lock'), 'المشاهدات للتجار') : null;
  return h('button', {class: 'card', type: 'button', onclick: function () { adCache[a.id] = a; location.hash = '#/ad/' + a.id; }},
    im,
    h('div', {class: 'bd'},
      h('div', {class: 't', text: a.title}),
      h('div', {class: 'm'}, a.city + ' • ' + ago(a.created_at),
        seller.is_store ? h('span', {class: 'pill'}, svg('check'), 'تاجر') : null, views)));
}

/* ---------- الرئيسية ---------- */
function renderHome() {
  var grid = h('div', {class: 'grid'});
  var count = h('span');
  var more = h('button', {class: 'btn ghost', type: 'button', text: 'عرض المزيد', hidden: true});
  var moreRow = h('div', {class: 'row', style: 'justify-content:center'}, more);
  var offset = 0, busy = false;

  var q = h('input', {type: 'search', placeholder: 'شنو تحوس عليه؟ هاتف، سيارة، شقة...', value: F.q, 'aria-label': 'بحث'});
  var city = h('select', {'aria-label': 'الولاية'}, h('option', {value: '', text: 'كل الولايات'}),
    CITIES.map(function (c) { return h('option', {value: c, text: c, selected: F.city === c}); }));
  var sort = h('select', {'aria-label': 'الترتيب'},
    [['new', 'الأحدث'], ['cheap', 'الأرخص'], ['exp', 'الأغلى']].map(function (o) { return h('option', {value: o[0], text: o[1], selected: F.sort === o[0]}); }));
  sort.addEventListener('change', function () { F.sort = sort.value; F.q = q.value; F.city = city.value; load(true); });
  var form = h('form', {class: 'search', onsubmit: function (e) { e.preventDefault(); F.q = q.value; F.city = city.value; load(true); }},
    q, city, sort, h('button', {class: 'btn', type: 'submit'}, svg('search'), 'ابحث'));
  city.addEventListener('change', function () { F.city = city.value; F.q = q.value; load(true); });

  var shops = h('div', {hidden: true});

  function load(reset) {
    if (busy) return;
    busy = true;
    if (reset) { offset = 0; grid.textContent = ''; skeletons(grid, 8); more.hidden = true; count.textContent = ''; }
    more.disabled = true;
    var req = sb.from('ads').select(AD_SEL, {count: 'exact'}).order('is_boosted', {ascending: false});
    if (F.sort === 'cheap') req = req.order('price', {ascending: true});
    else if (F.sort === 'exp') req = req.order('price', {ascending: false});
    else req = req.order('created_at', {ascending: false});
    req = req.range(offset, offset + PAGE_SIZE - 1);
    if (F.city) req = req.eq('city', F.city);
    var s = F.q.replace(/[,()*%\\]/g, ' ').trim();
    if (s) req = req.or('title.ilike.*' + s + '*,description.ilike.*' + s + '*');
    req.then(function (r) {
      busy = false; more.disabled = false;
      if (reset) grid.textContent = '';
      if (r.error) {
        grid.textContent = '';
        grid.appendChild(h('div', {class: 'err', style: 'grid-column:1/-1'}, errText(r.error), ' ',
          h('a', {href: '#/', onclick: function (e) { e.preventDefault(); load(true); }, text: 'أعد المحاولة'})));
        return;
      }
      if (!r.data.length && offset === 0) {
        grid.appendChild(h('div', {style: 'grid-column:1/-1'}, emptyState('search', 'لا توجد إعلانات هنا',
          'جرب كلمة بحث أخرى أو كن أول من ينشر.', 'انشر إعلانك', '#/add')));
        return;
      }
      count.textContent = (r.count || r.data.length) + ' إعلان';
      withSellers(r.data).then(function (list) {
        list.forEach(function (a) { grid.appendChild(adCard(a)); });
        offset += list.length;
        more.hidden = !(r.count && offset < r.count);
      });
    });
  }
  more.onclick = function () { load(false); };

  show(
    h('section', {class: 'hero'}, h('div', {class: 'wrap'},
      h('h1', {text: 'سوقي dz… عالم من الفرص بين يديك'}),
      h('p', {text: 'تسوق بكل سهولة وأمان. إعلانات من كل ولايات الجزائر، وتواصل مباشر مع البائع.'}), form)),
    h('div', {class: 'wrap'}, shops, h('div', {class: 'sec-h'}, h('h2', {text: 'آخر الإعلانات'}), count), grid, moreRow));
  load(true);
  sb.from('profiles').select('id,name,avatar_url').eq('is_store', true).limit(12).then(function (r) {
    if (r.error) r = null;
    return r || sb.from('profiles').select('id,name').eq('is_store', true).limit(12);
  }).then(function (r) {
    if (!r || r.error || !r.data || !r.data.length) return;
    var row = h('div', {class: 'shops'});
    r.data.forEach(function (p) { row.appendChild(h('a', {class: 'shop', href: '#/store/' + p.id}, avatar(p, 'sm'), p.name || 'محل')); });
    shops.appendChild(h('div', {class: 'sec-h'}, h('h2', {text: 'تجار موثوقون'})));
    shops.appendChild(row);
    shops.hidden = false;
  });
}

/* ---------- تفاصيل الإعلان ---------- */
function openAdById(id) {
  if (!id) { location.hash = '#/'; return; }
  if (adCache[id]) return showSheet(adCache[id]);
  sb.from('ads').select(AD_SEL).eq('id', id).maybeSingle().then(function (r) {
    if (!r.data) { toast('هذا الإعلان غير موجود أو حُذف.', true); location.hash = '#/'; return; }
    withSellers([r.data]).then(function (l) { showSheet(l[0]); });
  });
}
function closeSheet() { location.hash = lastHash || '#/'; }

function showSheet(a) {
  removeSheet();
  var seller = a.profiles || {};
  var mine = user && user.id === a.user_id;
  var src = safeImg(a.image_url);
  var info = h('div');
  if (!mine && !seenOnce(a.id)) sb.rpc('bump_views', {p_ad: a.id}).then(function () {});
  var url = location.href.split('#')[0] + '#/ad/' + a.id;

  var isFav = false;
  var favBtn = h('button', {type: 'button'}, svg('heart'), 'أضف للمفضلة');
  function drawFav() { favBtn.lastChild.textContent = isFav ? 'في المفضلة' : 'أضف للمفضلة'; favBtn.style.color = isFav ? 'var(--red)' : ''; }
  if (user) sb.from('favorites').select('ad_id').eq('ad_id', a.id).eq('user_id', user.id).maybeSingle()
    .then(function (r) { isFav = !!r.data; drawFav(); });
  favBtn.onclick = function () {
    if (!user) { afterLogin = location.hash; location.hash = '#/auth'; return; }
    var p = isFav ? sb.from('favorites').delete().eq('ad_id', a.id).eq('user_id', user.id)
                  : sb.from('favorites').upsert({user_id: user.id, ad_id: a.id});
    p.then(function (r) { if (r.error) toast(errText(r.error), true); else { isFav = !isFav; drawFav(); } });
  };

  var acts = h('div', {class: 'acts'});
  if (!mine) acts.appendChild(h('button', {class: 'btn', type: 'button', onclick: function () {
    var go = '#/chat/' + a.id + '/' + a.user_id;
    if (!user) { afterLogin = go; location.hash = '#/auth'; return; }
    location.hash = go;
  }}, svg('chat'), 'راسل البائع'));
  acts.appendChild(h('a', {class: 'btn ghost' + (mine ? ' full' : ''), href: 'tel:' + String(a.phone).replace(/[^0-9+]/g, '')}, svg('phone'), 'اتصل: ' + a.phone));

  var links = h('div', {class: 'links'}, favBtn,
    h('button', {type: 'button', onclick: function () {
      var txt = a.title + ' - ' + money(a.price) + ' - ' + a.city;
      if (navigator.share) navigator.share({title: a.title, text: txt, url: url}).catch(function () {});
      else copyText(url, 'تم نسخ رابط الإعلان.');
    }}, svg('share'), 'شارك'));
  if (mine) links.appendChild(h('button', {type: 'button', style: 'color:var(--red)', onclick: function () {
    if (!confirm('حذف هذا الإعلان نهائيا؟')) return;
    sb.from('ads').delete().eq('id', a.id).then(function (r) {
      if (r.error) return toast(errText(r.error), true);
      var i = src ? src.indexOf('/ad-images/') : -1;
      if (i >= 0) sb.storage.from('ad-images').remove([decodeURIComponent(src.slice(i + 11))]);
      delete adCache[a.id]; toast('تم حذف الإعلان.'); var back = lastHash || '#/'; lastHash = null; removeSheet(); location.hash = back; if (location.hash === '#/ad/' + a.id) route();
    });
  }}, svg('trash'), 'حذف'));
  else links.appendChild(h('button', {type: 'button', onclick: function () {
    if (!user) { afterLogin = location.hash; location.hash = '#/auth'; return; }
    var reason = prompt('ما سبب الإبلاغ عن هذا الإعلان؟');
    if (!reason) return;
    sb.from('reports').insert({ad_id: a.id, reason: reason.slice(0, 500)}).then(function (r) {
      toast(r.error ? errText(r.error) : 'شكرا، وصلنا بلاغك.', !!r.error);
    });
  }}, svg('flag'), 'إبلاغ'));

  info.appendChild(h('h2', {text: a.title}));
  info.appendChild(h('div', {class: 'big', text: money(a.price)}));
  info.appendChild(h('dl', {},
    h('dt', {text: 'الولاية'}), h('dd', {text: a.city}),
    h('dt', {text: 'نُشر'}), h('dd', {text: ago(a.created_at)}),
    h('dt', {text: 'البائع'}), h('dd', {}, avatar(seller, 'sm'), h('a', {href: '#/store/' + a.user_id, text: seller.name || 'مستخدم'}),
      seller.is_store ? h('span', {class: 'pill'}, svg('check'), 'تاجر موثوق') : null)));
  if (a.description) info.appendChild(h('div', {class: 'desc', text: a.description}));
  info.appendChild(acts); info.appendChild(links);
  if (isAdmin()) info.appendChild(h('button', {class: 'btn gold block', type: 'button', style: 'margin-top:12px',
    text: a.is_boosted ? 'إلغاء تمييز الإعلان' : 'تمييز الإعلان (مميز)', onclick: function () {
      sb.rpc('admin_boost_ad', {p_ad: a.id, p_on: !a.is_boosted}).then(function (r) {
        if (r.error) return toast(errText(r.error), true);
        a.is_boosted = !a.is_boosted; toast(a.is_boosted ? 'تم تمييز الإعلان.' : 'أُلغي التمييز.'); closeSheet();
      });
    }}));

  var sheet = h('div', {class: 'sheet', id: 'sheet', role: 'dialog', 'aria-modal': 'true', onclick: function (e) { if (e.target === sheet) closeSheet(); }},
    h('div', {class: 'in'},
      h('div', {class: 'pic'}, src ? h('img', {src: src, alt: a.title}) : svg('box'),
        h('button', {class: 'x', type: 'button', 'aria-label': 'إغلاق', onclick: closeSheet}, svg('x'))),
      h('div', {class: 'pad'}, info)));
  document.body.appendChild(sheet);
  document.body.style.overflow = 'hidden';
}
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheetEl()) closeSheet(); });

/* ---------- شاشة الترحيب والدخول ---------- */
function googleEnabled() {
  return fetch(CFG.url + '/auth/v1/settings', {headers: {apikey: CFG.key}}).then(function (r) { return r.json(); })
    .then(function (j) { return !!(j && j.external && j.external.google); }).catch(function () { return true; });
}
function renderAuth() {
  var step = 'email', mode = 'login', emailVal = '';
  var box = h('div', {style: 'width:100%'});
  function finish(session) {
    setUser(session.user).then(function () { toast(mode === 'signup' ? 'مرحبا بك في سوقي DZ!' : 'تم الدخول.'); afterAuth(); });
  }
  function drawEmail() {
    var email = h('input', {type: 'email', autocomplete: 'email', dir: 'ltr', inputmode: 'email', placeholder: 'البريد الإلكتروني', value: emailVal, 'aria-label': 'البريد الإلكتروني', required: true});
    var out = h('div');
    var g = h('button', {class: 'wbtn line', type: 'button', onclick: function () {
      g.disabled = true; out.textContent = '';
      googleEnabled().then(function (ok) {
        if (!ok) { g.disabled = false; return out.appendChild(h('div', {class: 'err', text: 'الدخول بجوجل غير مفعّل بعد في Supabase. استعمل الإيميل حاليا.'})); }
        sb.auth.signInWithOAuth({provider: 'google', options: {redirectTo: location.origin + location.pathname}}).then(function (r) {
          if (r.error) { g.disabled = false; out.appendChild(h('div', {class: 'err', text: errText(r.error)})); }
        });
      });
    }}, googleSvg(), 'المتابعة باستخدام Google');
    box.textContent = '';
    box.appendChild(h('form', {onsubmit: function (e) {
      e.preventDefault();
      var v = email.value.trim();
      if (!/^\S+@\S+\.\S+$/.test(v)) { out.textContent = ''; return out.appendChild(h('div', {class: 'err', text: 'اكتب إيميلا صحيحا.'})); }
      emailVal = v; step = 'pass'; drawPass();
    }}, email, h('button', {class: 'wbtn', type: 'submit', text: 'المتابعة'}), out));
    box.appendChild(h('div', {class: 'or', text: 'أو'}));
    box.appendChild(h('div', {class: 'wlist'}, g,
      h('button', {class: 'wbtn line', type: 'button', onclick: function () {
        try { sessionStorage.setItem('guest', '1'); } catch (e) {}
        location.hash = '#/';
      }}, 'تصفح كزائر')));
  }
  function drawPass() {
    var name = h('input', {type: 'text', autocomplete: 'name', maxlength: '40', placeholder: 'الاسم الذي يظهر للناس', 'aria-label': 'الاسم'});
    var pass = h('input', {type: 'password', autocomplete: mode === 'signup' ? 'new-password' : 'current-password', dir: 'ltr', placeholder: 'كلمة السر', 'aria-label': 'كلمة السر'});
    var out = h('div');
    var btn = h('button', {class: 'wbtn', type: 'submit', text: mode === 'signup' ? 'إنشاء الحساب' : 'دخول'});
    box.textContent = '';
    box.appendChild(h('div', {class: 'back-email'}, h('button', {class: 'linkbtn', type: 'button', text: 'تغيير', onclick: function () { step = 'email'; mode = 'login'; drawEmail(); }}), emailVal));
    box.appendChild(h('form', {onsubmit: function (e) {
      e.preventDefault(); out.textContent = '';
      if (mode === 'signup' && !name.value.trim()) return out.appendChild(h('div', {class: 'err', text: 'اكتب اسمك.'}));
      if (pass.value.length < 6) return out.appendChild(h('div', {class: 'err', text: 'كلمة السر 6 أحرف على الأقل.'}));
      btn.disabled = true;
      var p = mode === 'signup' ? sb.auth.signUp({email: emailVal, password: pass.value, options: {data: {name: name.value.trim()}}})
                                : sb.auth.signInWithPassword({email: emailVal, password: pass.value});
      p.then(function (r) {
        btn.disabled = false;
        if (r.error) {
          out.appendChild(h('div', {class: 'err', text: errText(r.error)}));
          if (mode === 'login' && String(r.error.message).indexOf('Invalid login') >= 0)
            out.appendChild(h('div', {style: 'margin-top:8px'}, 'ما عندك حساب بهذا الإيميل؟ ',
              h('button', {class: 'linkbtn', type: 'button', text: 'أنشئ حساب جديد', onclick: function () { mode = 'signup'; drawPass(); }})));
          return;
        }
        if (!r.data.session) return out.appendChild(h('div', {class: 'okbox', text: 'تم إنشاء الحساب. أكد الإيميل من الرسالة ثم ادخل.'}));
        finish(r.data.session);
      });
    }}, mode === 'signup' ? name : null, pass, btn, out));
    box.appendChild(h('div', {style: 'margin-top:10px'}, h('button', {class: 'linkbtn', type: 'button',
      text: mode === 'signup' ? 'عندي حساب بالفعل' : 'حساب جديد؟ أنشئ حسابك', onclick: function () { mode = mode === 'signup' ? 'login' : 'signup'; drawPass(); }})));
  }
  drawEmail();
  var badges = [['shield', 'معاملات آمنة'], ['bag', 'بيع وشراء بسهولة'], ['bolt', 'إعلانات سريعة'], ['users', 'مجتمع كبير']];
  show(h('div', {class: 'welcome'},
    h('div', {class: 'flag'}, flagSvg()),
    h('div', {class: 'hero-logo'}, logoSvg()),
    h('div', {class: 'wm'}, 'سوقي', h('i', {text: 'dz'})),
    h('p', {class: 'slogan', text: 'تسوق بكل سهولة وأمان'}),
    h('h1', {text: 'سجّل الدخول أو أنشئ حسابا'}),
    h('p', {class: 'sub', text: 'عالم من الفرص بين يديك'}),
    box,
    h('div', {class: 'badges'}, badges.map(function (b) { return h('div', {}, svg(b[0]), b[1]); })),
    h('div', {class: 'terms'}, 'بالمتابعة، أنت توافق على ', h('a', {href: '#/terms', text: 'شروط الاستخدام'}), ' و', h('a', {href: '#/privacy', text: 'سياسة الخصوصية'}))));
}

function renderTerms(parts) {
  var priv = parts[0] === 'privacy';
  var sec = priv ? [
    ['ما الذي نجمعه', 'الإيميل والاسم وصورة الملف الشخصي التي تضيفها، والإعلانات والرسائل التي ترسلها داخل التطبيق.'],
    ['كيف نستعمله', 'لتشغيل حسابك وعرض إعلاناتك وتمكين المراسلة بينك وبين المشترين والإدارة. لا نبيع بياناتك لأي جهة.'],
    ['أين تُخزَّن', 'على خوادم Supabase. رقم الهاتف الذي تكتبه في الإعلان يظهر لكل زوار الموقع، فلا تضع رقما لا تريد نشره.'],
    ['حذف بياناتك', 'لحذف حسابك أو بياناتك راسل الدعم من داخل التطبيق.']
  ] : [
    ['طبيعة الخدمة', 'سوقي DZ منصة إعلانات مبوبة تربط البائع بالمشتري. لسنا طرفا في عملية البيع ولا نضمنها.'],
    ['مسؤوليتك', 'أنت مسؤول عن صحة إعلانك. يمنع نشر المواد المحظورة قانونا أو المحتوى المسيء أو المخادع. نحذف أي إعلان مخالف وقد نوقف الحساب.'],
    ['نصيحة أمان', 'عاين السلعة قبل الدفع، ولا تحوّل مبلغا مسبقا لشخص لا تعرفه.'],
    ['باقة التاجر', 'اشتراك مدفوع بالفليكسي لمدة شهر أو سنة، ويتفعّل بعد تأكيد الإدارة للدفع. عند انتهائه يعود حسابك مجانيا: تبقى إعلاناتك لكن لا يمكنك إضافة أكثر من 3 إعلانات.']
  ];
  show(h('div', {class: 'wrap'}, h('div', {class: 'doc'}, h('h1', {text: priv ? 'سياسة الخصوصية' : 'شروط الاستخدام'}),
    sec.map(function (s) { return [h('h2', {text: s[0]}), h('p', {text: s[1]})]; }),
    h('p', {style: 'margin-top:20px'}, h('a', {href: '#/', text: 'العودة للرئيسية'})))));
}

/* ---------- إضافة إعلان ---------- */
function compress(file, max, q, square) {
  max = max || 1280; q = q || 0.82;
  return new Promise(function (res) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return res(file);
    var img = new Image(), u = URL.createObjectURL(file);
    img.onload = function () {
      var c = document.createElement('canvas'), ctx = c.getContext('2d');
      if (square) {
        var s = Math.min(img.width, img.height), out = Math.min(max, s);
        c.width = c.height = out;
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, out, out);
      } else {
        var sc = Math.min(1, max / Math.max(img.width, img.height));
        c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        ctx.drawImage(img, 0, 0, c.width, c.height);
      }
      URL.revokeObjectURL(u);
      c.toBlob(function (b) { res(b && (square || b.size < file.size) ? b : file); }, 'image/jpeg', q);
    };
    img.onerror = function () { URL.revokeObjectURL(u); res(file); };
    img.src = u;
  });
}
function renderAdd() {
  var title = h('input', {type: 'text', maxlength: '80', placeholder: 'مثال: Samsung S21 نظيف'});
  var price = h('input', {type: 'number', min: '1', inputmode: 'numeric', placeholder: '45000'});
  var city = h('select', {}, CITIES.map(function (c) { return h('option', {value: c, text: c}); }));
  var desc = h('textarea', {rows: '4', maxlength: '2000', placeholder: 'الحالة، المواصفات، سبب البيع...'});
  var phone = h('input', {type: 'tel', inputmode: 'tel', placeholder: '0555123456', dir: 'ltr'});
  var file = h('input', {type: 'file', accept: 'image/*', hidden: true});
  var preview = h('div', {}, svg('camera'), h('div', {text: 'اضغط لإضافة صورة (اختياري)'}));
  var drop = h('label', {class: 'drop'}, preview, file);
  file.addEventListener('change', function () {
    var f = file.files[0]; if (!f) return;
    preview.textContent = '';
    preview.appendChild(h('img', {src: URL.createObjectURL(f), alt: ''}));
  });
  var pv = h('div', {class: 'mut', style: 'margin-top:6px'});
  price.addEventListener('input', function () { pv.textContent = Number(price.value) > 0 ? 'سيظهر هكذا: ' + money(price.value) : ''; });
  var out = h('div');
  var btn = h('button', {class: 'btn block', type: 'submit', text: 'انشر الإعلان'});
  function fail(t, extra) { out.textContent = ''; out.appendChild(extra || h('div', {class: 'err', text: t})); btn.disabled = false; btn.textContent = 'انشر الإعلان'; }
  function limitBox() {
    return h('div', {class: 'upsell'}, h('b', {text: 'وصلت حد إعلاناتك المجانية'}),
      h('div', {text: 'ارفع الحد إلى 30 إعلانا، وخذ شارة "تاجر موثوق" وصفحة خاصة بمحلك.'}),
      h('a', {class: 'btn gold', href: '#/plans', text: 'ارفع الحد الآن'}));
  }
  var form = h('form', {onsubmit: function (e) {
    e.preventDefault(); out.textContent = '';
    var ph = phone.value.replace(/\s/g, '');
    if (title.value.trim().length < 3) return fail('العنوان قصير.');
    if (!(Number(price.value) > 0)) return fail('أدخل سعرا صحيحا.');
    if (!/^0[567]\d{8}$/.test(ph)) return fail('رقم الهاتف غير صحيح (مثال: 0555123456).');
    var f = file.files[0];
    if (f && f.size > 15 * 1024 * 1024) return fail('الصورة كبيرة جدا.');
    btn.disabled = true; btn.textContent = 'جاري النشر...';
    function insert(imgUrl, path) {
      sb.from('ads').insert({title: title.value.trim(), price: Math.round(Number(price.value)), city: city.value, category: 'أخرى',
        description: desc.value.trim() || '-', phone: ph, image_url: imgUrl}).then(function (r) {
        if (r.error) { if (path) sb.storage.from('ad-images').remove([path]); return String(r.error.message).indexOf('ad_limit') >= 0 ? fail('', limitBox()) : fail(errText(r.error)); }
        toast('تم نشر إعلانك!'); location.hash = '#/';
      });
    }
    if (!f) return insert(null, null);
    compress(f).then(function (blob) {
      var isNew = blob !== f;
      var ext = isNew ? 'jpg' : ((f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg');
      var path = user.id + '/' + Date.now() + '.' + ext;
      sb.storage.from('ad-images').upload(path, blob, {contentType: isNew ? 'image/jpeg' : (f.type || 'image/jpeg')}).then(function (r) {
        if (r.error) return fail(errText(r.error));
        insert(sb.storage.from('ad-images').getPublicUrl(path).data.publicUrl, path);
      });
    });
  }},
    field('صورة', drop),
    field('العنوان', title), field('السعر (دج)', price), pv,
    field('الولاية', city), field('الوصف', desc), field('رقم الهاتف', phone, 'يظهر للمشترين'),
    out, h('div', {class: 'row'}, btn));
  show(h('div', {class: 'wrap'}, h('div', {class: 'panel'}, h('h2', {text: 'إعلان جديد'}), form)));
}

/* ---------- المفضلة ---------- */
function renderFavs() {
  var grid = h('div', {class: 'grid'});
  skeletons(grid, 4);
  show(h('div', {class: 'wrap'}, h('div', {class: 'sec-h'}, h('h2', {text: 'المفضلة'})), grid));
  sb.from('favorites').select('ads(' + AD_SEL + ')').eq('user_id', user.id).order('created_at', {ascending: false}).then(function (r) {
    grid.textContent = '';
    if (r.error) return grid.appendChild(h('div', {class: 'err', style: 'grid-column:1/-1', text: errText(r.error)}));
    var list = r.data.map(function (x) { return x.ads; }).filter(Boolean);
    if (!list.length) return grid.appendChild(h('div', {style: 'grid-column:1/-1'},
      emptyState('heart', 'ما عندك مفضلة بعد', 'اضغط على "أضف للمفضلة" في أي إعلان باش تلقاه هنا.', 'تصفح الإعلانات', '#/')));
    withSellers(list).then(function (l) { l.forEach(function (a) { grid.appendChild(adCard(a)); }); });
  });
}

/* ---------- الرسائل (قائمة) ---------- */
var MSG_SEL = 'id,ad_id,sender_id,receiver_id,body,image_url,created_at,read_at';
var supportId = null;

function renderMsgs() {
  var box = h('div');
  var all = [];
  var q = h('input', {type: 'search', placeholder: 'ابحث في المحادثات', 'aria-label': 'بحث في المحادثات'});
  box.appendChild(h('div', {class: 'skel', style: 'height:70px;margin-bottom:10px'}));
  show(h('div', {class: 'wrap msgs'}, h('div', {class: 'sec-h'}, h('h2', {text: 'الرسائل'})),
    h('div', {class: 'srch'}, svg('search'), q), box));
  q.addEventListener('input', draw);

  function load() {
    return sb.from('messages').select(MSG_SEL)
      .or('sender_id.eq.' + user.id + ',receiver_id.eq.' + user.id).order('created_at', {ascending: false}).limit(400).then(function (r) {
      if (r.error) { box.textContent = ''; return box.appendChild(h('div', {class: 'err', text: errText(r.error)})); }
      var seen = {}, convs = [];
      r.data.forEach(function (m) {
        var other = m.sender_id === user.id ? m.receiver_id : m.sender_id, k = (m.ad_id || SUPPORT) + '|' + other;
        if (!seen[k]) { seen[k] = {ad_id: m.ad_id, other: other, last: m, unread: 0}; convs.push(seen[k]); }
        if (m.receiver_id === user.id && !m.read_at) seen[k].unread++;
      });
      var adIds = convs.map(function (c) { return c.ad_id; }).filter(Boolean);
      return Promise.all([
        adIds.length ? sb.from('ads').select('id,title,image_url').in('id', adIds) : Promise.resolve({data: []}),
        profMap(convs.map(function (c) { return c.other; })),
        supportId || isAdmin() ? Promise.resolve() : sb.rpc('support_admin_id').then(function (x) { if (!x.error && x.data) supportId = x.data; })
      ]).then(function (res) {
        var ads = {};
        (res[0].data || []).forEach(function (a) { ads[a.id] = a; });
        convs.forEach(function (c) { c.ad = ads[c.ad_id]; c.p = res[1][c.other] || {}; });
        all = convs.filter(function (c) { return !c.ad_id || c.ad; });
        draw();
      });
    });
  }
  function row(c, pin) {
    var sup = !c.ad_id;
    var nm = pin ? 'الدعم والإدارة' : (c.p.name || 'مستخدم');
    var m = c.last;
    var prev = m ? ((m.sender_id === user.id ? 'أنت: ' : '') + (m.image_url ? '📷 صورة' : m.body)) : 'اسأل عن الباقات أو أي مشكلة';
    var href = sup ? '#/chat/support/' + (c.other || supportId) : '#/chat/' + c.ad_id + '/' + c.other;
    if (pin && !c.other && !supportId) href = '#/support';
    var avEl = pin ? h('div', {class: 'av'}, svg('shield')) : avatar(c.p);
    return h('button', {class: 'cv' + (c.unread ? ' unread' : '') + (pin ? ' pin' : ''), type: 'button', onclick: function () { location.hash = href; }},
      avEl,
      h('div', {class: 'tx'},
        h('div', {class: 'l1'}, h('b', {}, nm), m ? h('time', {text: listTime(m.created_at)}) : null),
        h('div', {class: 'l2'}, h('span', {},
          c.ad ? h('em', {class: 'ad', text: c.ad.title.slice(0, 22)}) : (sup && !pin ? h('em', {class: 'sup', text: 'دعم'}) : null), ' ' + prev),
          c.unread ? h('i', {class: 'ud'}) : null)));
  }
  function draw() {
    box.textContent = '';
    var term = q.value.trim().toLowerCase();
    var list = all.slice(), pin = null;
    if (!isAdmin()) {
      var i = list.findIndex ? list.findIndex(function (c) { return !c.ad_id; }) : -1;
      pin = i >= 0 ? list.splice(i, 1)[0] : {ad_id: null, other: supportId, last: null, unread: 0, p: {}};
    }
    if (term) list = list.filter(function (c) {
      return ((c.p.name || '') + ' ' + (c.ad ? c.ad.title : '') + ' ' + (c.last ? c.last.body : '')).toLowerCase().indexOf(term) >= 0;
    });
    if (pin && (!term || 'الدعم والإدارة'.indexOf(term) >= 0)) box.appendChild(row(pin, true));
    if (!list.length && !pin) return box.appendChild(emptyState('chat', term ? 'لا نتائج' : 'ما عندك محادثات', 'افتح إعلانا واضغط "راسل البائع" باش تبدأ.', 'تصفح الإعلانات', '#/'));
    if (!list.length && !term) box.appendChild(emptyState('chat', 'ما عندك محادثات مع بائعين', 'افتح إعلانا واضغط "راسل البائع" باش تبدأ.', 'تصفح الإعلانات', '#/'));
    list.forEach(function (c) { box.appendChild(row(c, false)); });
  }
  page.onMsg = function () { load(); };
  page.onSeen = function () {};
  page.poll = load;
  load();
}

/* ---------- المحادثة ---------- */
function lightbox(src) {
  var lb = h('div', {class: 'lightbox', onclick: function () { lb.remove(); }}, h('img', {src: src, alt: ''}));
  document.body.appendChild(lb);
}
var QUICK = ['هل ما زال متوفرا؟', 'آخر سعر؟', 'وين بالضبط؟', 'ممكن صور أكثر؟'];
var QUICK_SUP = ['أريد تفعيل باقة التاجر', 'عندي مشكلة في حسابي', 'كيف أدفع بالفليكسي؟'];

function renderChat(parts) {
  var adId = parts[1], other = parts[2], mid = user.id, isSup = adId === SUPPORT;
  if (!adId || !other || other === mid) { location.hash = '#/msgs'; return; }
  page.chatOpen = true;
  var list = [], ids = {};
  var ms = h('div', {class: 'ms'}), chips = h('div', {class: 'chips'}), adbar = h('div');
  var otherP = {};

  function scope(q) { return isSup ? q.is('ad_id', null) : q.eq('ad_id', adId); }
  function inScope(m) { return isSup ? !m.ad_id : m.ad_id === adId; }

  function drawChips() {
    chips.textContent = '';
    var mineAny = list.some(function (m) { return m.sender_id === mid; });
    if (mineAny || (isSup && isAdmin())) { chips.hidden = true; return; }
    chips.hidden = false;
    (isSup ? QUICK_SUP : QUICK).forEach(function (t) {
      chips.appendChild(h('button', {type: 'button', text: t, onclick: function () { send(t); }}));
    });
  }
  function draw() {
    ms.textContent = '';
    if (!list.length) ms.appendChild(h('div', {class: 'empty', text: isSup ? 'اكتب رسالتك للإدارة وسنرد عليك.' : 'ابدأ المحادثة بسلام واسأل عن السعر والحالة.'}));
    var lastDay = null, lastOwn = -1;
    list.forEach(function (m, i) { if (m.sender_id === mid) lastOwn = i; });
    list.forEach(function (m, i) {
      var dk = dayKey(m.created_at);
      if (dk !== lastDay) { ms.appendChild(h('div', {class: 'day', text: dayLabel(m.created_at)})); lastDay = dk; }
      var nxt = list[i + 1];
      var last = !nxt || nxt.sender_id !== m.sender_id || dayKey(nxt.created_at) !== dk;
      var mine = m.sender_id === mid, img = safeImg(m.image_url);
      ms.appendChild(h('div', {class: 'bub ' + (mine ? 'me' : 'th') + (last ? ' last' : '') + (img ? ' img' : '')},
        img ? h('img', {src: img, alt: 'صورة', onclick: function () { lightbox(img); }}) : null,
        img && m.body === '📷 صورة' ? null : m.body,
        last ? h('small', {text: hhmm(m.created_at)}) : null));
      if (i === lastOwn) ms.appendChild(h('div', {class: 'seen' + (m.read_at ? ' on' : ''), text: m.read_at ? 'تمت المشاهدة' : 'تم الإرسال'}));
    });
    ms.scrollTop = ms.scrollHeight;
    drawChips();
  }
  function addMsg(m) { if (ids[m.id]) return; ids[m.id] = 1; list.push(m); draw(); }
  function markRead() {
    var q = sb.from('messages').update({read_at: new Date().toISOString()}).eq('receiver_id', mid).eq('sender_id', other).is('read_at', null);
    scope(q).then(function () { refreshUnread(); });
  }
  function send(body, imageUrl) {
    var row = {ad_id: isSup ? null : adId, receiver_id: other, body: body};
    if (imageUrl) row.image_url = imageUrl;
    return sb.from('messages').insert(row).select().single().then(function (r) {
      if (r.error) { toast(errText(r.error), true); return false; }
      addMsg(r.data); return true;
    });
  }

  var input = h('input', {type: 'text', placeholder: 'اكتب رسالة...', maxlength: '2000', 'aria-label': 'رسالة', autocomplete: 'off'});
  var fileIn = h('input', {type: 'file', accept: 'image/*', hidden: true});
  fileIn.addEventListener('change', function () {
    var f = fileIn.files[0]; fileIn.value = '';
    if (!f) return;
    if (f.size > 15 * 1024 * 1024) return toast('الصورة كبيرة جدا.', true);
    toast('جاري إرسال الصورة...');
    compress(f, 1280, 0.8).then(function (blob) {
      var path = mid + '/' + Date.now() + '.jpg';
      sb.storage.from('chat-images').upload(path, blob, {contentType: blob.type || 'image/jpeg'}).then(function (r) {
        if (r.error) return toast(errText(r.error), true);
        send('📷 صورة', sb.storage.from('chat-images').getPublicUrl(path).data.publicUrl);
      });
    });
  });
  var form = h('form', {onsubmit: function (e) {
    e.preventDefault();
    var t = input.value.trim(); if (!t) return;
    input.value = '';
    send(t).then(function (ok) { if (!ok) input.value = t; });
  }},
    h('button', {class: 'ibtn', type: 'button', 'aria-label': 'إرسال صورة', onclick: function () { fileIn.click(); }}, svg('img')), fileIn,
    input, h('button', {class: 'ibtn send', type: 'submit', 'aria-label': 'إرسال'}, svg('send')));

  var title = h('b', {text: '...'}), sub = h('small', {text: ''}), avBox = h('div', {class: 'av'}, '?');
  var adminBar = null;
  if (isSup && isAdmin()) {
    function act(plan, days, label) {
      if (!confirm(label + ' لهذا المستخدم؟')) return;
      sb.rpc('admin_set_plan_id', {p_user: other, p_plan: plan, p_days: days}).then(function (r) {
        if (r.error) return toast(errText(r.error), true);
        var msg = plan === 'free' ? 'تم إلغاء باقة التاجر.' : 'تم تفعيل باقتك ✅ حتى ' + fmtDate(r.data) + '. بالتوفيق في تجارتك!';
        toast('تم.'); send(msg);
      });
    }
    adminBar = h('div', {class: 'adm'}, h('small', {text: 'إدارة اشتراك هذا المستخدم:'}),
      h('button', {class: 'btn sm', type: 'button', text: 'فعّل شهر', onclick: function () { act('store', DAYS.month, 'تفعيل شهر'); }}),
      h('button', {class: 'btn sm gold', type: 'button', text: 'فعّل سنة', onclick: function () { act('store', DAYS.year, 'تفعيل سنة'); }}),
      h('button', {class: 'btn sm ghost', type: 'button', text: 'ألغِ', onclick: function () { act('free', 0, 'إلغاء الباقة'); }}));
  }
  var delBtn = h('button', {class: 'hdel', type: 'button', 'aria-label': 'حذف المحادثة', onclick: function () {
    if (!confirm('حذف هذه المحادثة نهائيا؟ ستختفي عندك وعند الطرف الآخر ولا يمكن استرجاعها.')) return;
    delBtn.disabled = true;
    scope(sb.from('messages').delete().or('and(sender_id.eq.' + mid + ',receiver_id.eq.' + other + '),and(sender_id.eq.' + other + ',receiver_id.eq.' + mid + ')'))
      .then(function (r) {
        if (r.error) { delBtn.disabled = false; return toast(errText(r.error), true); }
        toast('تم حذف المحادثة.'); location.hash = '#/msgs';
      });
  }}, svg('trash'));
  show(h('div', {class: 'chat'},
    h('div', {class: 'hd'}, h('a', {class: 'back', href: '#/msgs', 'aria-label': 'رجوع'}, svg('back')), avBox, h('div', {class: 't'}, title, sub), delBtn),
    adminBar, adbar, ms, chips, form));

  profMap([other]).then(function (m) {
    otherP = m[other] || {};
    var nm = isSup && !isAdmin() ? 'الدعم والإدارة' : (otherP.name || 'مستخدم');
    title.textContent = nm;
    sub.textContent = isSup ? (isAdmin() ? 'طلب دعم / تفعيل' : 'نرد عادة خلال ساعات') : '';
    var a2 = isSup && !isAdmin() ? h('div', {class: 'av'}, svg('shield')) : avatar(otherP);
    avBox.replaceWith(a2);
  });
  if (!isSup) sb.from('ads').select('id,title,price,image_url').eq('id', adId).maybeSingle().then(function (r) {
    var a = r.data; if (!a) return;
    var src = safeImg(a.image_url);
    sub.textContent = a.title;
    adbar.appendChild(h('a', {class: 'adbar', href: '#/ad/' + a.id}, src ? h('img', {src: src, alt: ''}) : h('div', {class: 'ph'}, svg('box')),
      h('div', {style: 'min-width:0'}, h('b', {text: a.title}), h('span', {text: money(a.price)}))));
  });

  scope(sb.from('messages').select(MSG_SEL)
    .or('and(sender_id.eq.' + mid + ',receiver_id.eq.' + other + '),and(sender_id.eq.' + other + ',receiver_id.eq.' + mid + ')'))
    .order('created_at', {ascending: true}).limit(500).then(function (r) {
      if (r.error) { toast(errText(r.error), true); return; }
      r.data.forEach(function (m) { ids[m.id] = 1; list.push(m); });
      draw(); markRead();
    });
  page.onMsg = function (m) {
    if (m.sender_id === other && inScope(m)) { addMsg(m); markRead(); }
    else toast('رسالة جديدة 💬');
  };
  page.onSeen = function (m) {
    for (var i = 0; i < list.length; i++) if (list[i].id === m.id) { list[i].read_at = m.read_at; draw(); break; }
  };
  page.poll = function () {
    scope(sb.from('messages').select(MSG_SEL)
      .or('and(sender_id.eq.' + mid + ',receiver_id.eq.' + other + '),and(sender_id.eq.' + other + ',receiver_id.eq.' + mid + ')'))
      .order('created_at', {ascending: true}).limit(500).then(function (r) {
        if (r.error) return;
        var changed = false;
        r.data.forEach(function (m) {
          if (!ids[m.id]) { ids[m.id] = 1; list.push(m); changed = true; }
          else for (var i = 0; i < list.length; i++) if (list[i].id === m.id && list[i].read_at !== m.read_at) { list[i].read_at = m.read_at; changed = true; }
        });
        if (changed) { draw(); markRead(); }
      });
  };
}

/* ---------- الدعم (يفتح محادثة مع الإدارة) ---------- */
function openSupport(parts) {
  show(h('div', {class: 'wrap'}, h('div', {class: 'skel', style: 'height:80px;margin-top:24px'})));
  sb.rpc('support_admin_id').then(function (r) {
    if (r.error || !r.data) { toast('خدمة الدعم غير جاهزة بعد. شغّل ملف v8_upgrade.sql في Supabase.', true); location.replace('#/plans'); return; }
    var aid = r.data; supportId = aid;
    if (aid === user.id) { location.replace('#/msgs'); return; }
    var go = '#/chat/support/' + aid, plan = parts[1];
    if (plan !== 'month' && plan !== 'year') { location.replace(go); return; }
    var text = 'طلب تفعيل باقة التاجر (' + (plan === 'year' ? 'سنوي' : 'شهري') + ') - المبلغ ' + PRICE[plan].toLocaleString('en') + ' دج - الدفع: فليكسي';
    var since = new Date(Date.now() - 864e5).toISOString();
    sb.from('messages').select('id').is('ad_id', null).eq('sender_id', user.id).eq('receiver_id', aid).eq('body', text).gte('created_at', since).limit(1).then(function (x) {
      if (x.data && x.data.length) { location.replace(go); return; }
      sb.from('messages').insert({ad_id: null, receiver_id: aid, body: text}).then(function (y) {
        if (y.error) toast(errText(y.error), true);
        location.replace(go);
      });
    });
  });
}

/* ---------- الحساب ---------- */
function adminCard() {
  var email = h('input', {type: 'email', dir: 'ltr', placeholder: 'email@example.com'});
  var dur = h('select', {},
    h('option', {value: 'month', text: 'شهر (30 يوم)'}), h('option', {value: 'year', text: 'سنة (365 يوم)'}), h('option', {value: 'free', text: 'إلغاء الباقة'}));
  var btn = h('button', {class: 'btn block', type: 'submit', text: 'تفعيل'});
  var list = h('div', {class: 'reqs'}, h('div', {class: 'skel', style: 'height:60px'}));
  var form = h('form', {onsubmit: function (e) {
    e.preventDefault(); btn.disabled = true;
    var d = dur.value;
    sb.rpc('admin_set_plan', {p_email: email.value.trim(), p_plan: d === 'free' ? 'free' : 'store', p_days: d === 'free' ? 0 : DAYS[d]}).then(function (r) {
      btn.disabled = false;
      if (r.error) return toast(errText(r.error), true);
      toast(d === 'free' ? 'تم إلغاء الباقة.' : 'تم التفعيل حتى ' + fmtDate(r.data)); email.value = '';
    });
  }}, field('إيميل الشخص المراد تفعيله', email), field('المدة', dur), h('div', {class: 'row'}, btn));
  var card = h('div', {class: 'panel admin-card'}, h('h2', {text: 'مرحبا بك في الإدارة 👋'}), form,
    h('div', {class: 'sec-h'}, h('h2', {style: 'font-size:17px', text: 'طلبات التفعيل والدعم'})), list);
  sb.from('messages').select(MSG_SEL).is('ad_id', null).eq('receiver_id', user.id).order('created_at', {ascending: false}).limit(200).then(function (r) {
    list.textContent = '';
    if (r.error) return list.appendChild(h('div', {class: 'err', text: errText(r.error)}));
    var by = {}, arr = [];
    r.data.forEach(function (m) {
      if (!by[m.sender_id]) { by[m.sender_id] = {other: m.sender_id, last: m, unread: 0}; arr.push(by[m.sender_id]); }
      if (!m.read_at) by[m.sender_id].unread++;
    });
    if (!arr.length) return list.appendChild(h('div', {class: 'mut', text: 'لا توجد طلبات بعد.'}));
    arr.sort(function (a, b) { return (b.unread > 0) - (a.unread > 0); });
    profMap(arr.map(function (c) { return c.other; })).then(function (pm) {
      arr.slice(0, 15).forEach(function (c) {
        var p = pm[c.other] || {};
        list.appendChild(h('button', {class: 'cv' + (c.unread ? ' unread' : ''), type: 'button', onclick: function () { location.hash = '#/chat/support/' + c.other; }},
          avatar(p), h('div', {class: 'tx'},
            h('div', {class: 'l1'}, h('b', {text: p.name || 'مستخدم'}), h('time', {text: listTime(c.last.created_at)})),
            h('div', {class: 'l2'}, h('span', {text: c.last.image_url ? '📷 صورة' : c.last.body}), c.unread ? h('i', {class: 'ud'}) : null))));
      });
    });
  });
  return card;
}

function renderAccount() {
  var card = h('div', {class: 'panel'}, h('div', {class: 'skel', style: 'height:90px'}));
  var grid = h('div', {class: 'grid'});
  show(h('div', {class: 'wrap'}, card, isAdmin() ? adminCard() : null, h('div', {class: 'sec-h'}, h('h2', {text: 'إعلاناتي'})), grid));
  skeletons(grid, 2);
  Promise.all([
    loadMe(),
    sb.from('ads').select(AD_SEL).eq('user_id', user.id).order('created_at', {ascending: false}),
    sb.from('ads').select('id,views').eq('user_id', user.id)
  ]).then(function (res) {
    var p = me || {}, plan = effPlan(p), paid = plan !== 'free';
    drawTabs(curTab);
    var ads = res[1].data || [], hasViews = !res[2].error, vmap = {};
    if (hasViews) (res[2].data || []).forEach(function (x) { vmap[x.id] = x.views || 0; });
    var limit = PLAN_LIMIT[plan] || 3, used = ads.length;
    card.textContent = '';
    card.appendChild(h('div', {class: 'me-card'}, avatar(p, 'lg'),
      h('div', {style: 'min-width:0'}, h('h2', {text: p.name || 'حسابي'}),
        h('div', {style: 'color:var(--mut);direction:ltr;text-align:start;overflow:hidden;text-overflow:ellipsis', text: user.email}),
        h('div', {style: 'margin-top:6px'}, 'الباقة: ', h('span', {class: 'pill' + (paid ? ' gold' : ''), text: PLAN_NAMES[plan] || 'مجانية'})))));
    if (paid && p.plan_until) {
      var days = Math.max(0, Math.ceil((new Date(p.plan_until) - Date.now()) / 864e5)), soon = days <= 7;
      card.appendChild(h('div', {class: 'expiry' + (soon ? ' warn' : '')},
        h('b', {text: 'ينتهي اشتراكك في ' + fmtDate(p.plan_until) + ' (باقي ' + days + ' يوم)'}),
        soon ? h('div', {text: 'جدّد الآن حتى لا يعود حسابك مجانيا. المدة المتبقية تضاف للتجديد.'}) : null,
        soon ? h('a', {class: 'btn gold sm', href: '#/plans', text: 'جدّد الاشتراك'}) : null));
    }
    card.appendChild(h('div', {class: 'meter'}, h('div', {class: 'mbar'}, h('i', {style: 'width:' + Math.min(100, used / limit * 100) + '%'})),
      h('small', {text: 'إعلاناتك: ' + used + ' من ' + (limit >= 1000 ? 'غير محدود' : limit)})));
    if (!paid) card.appendChild(h('div', {class: 'upsell'}, h('b', {text: 'حاب تبيع أكثر؟'}),
      h('div', {text: 'ارفع الحد إلى 30 إعلانا، وخذ شارة "تاجر موثوق" وصفحة خاصة بمحلك وعدد المشاهدات.'}),
      h('a', {class: 'btn gold', href: '#/plans', text: 'ترقية الباقة'})));
    var row = h('div', {class: 'row'});
    row.appendChild(h('a', {class: 'btn', href: '#/profile'}, svg('edit'), 'تعديل الملف'));
    if (paid) row.appendChild(h('button', {class: 'btn ghost', type: 'button', onclick: function () {
      copyText(location.href.split('#')[0] + '#/store/' + user.id, 'تم نسخ رابط محلك. شاركه في الفيسبوك!');
    }}, svg('store'), 'انسخ رابط محلك'));
    row.appendChild(h('button', {class: 'btn ghost', type: 'button', onclick: function () {
      sb.auth.signOut().then(function () { setUser(null); adCache = {}; toast('تم الخروج.'); location.hash = '#/auth'; });
    }}, svg('out'), 'تسجيل الخروج'));
    card.appendChild(row);
    grid.textContent = '';
    if (res[1].error) return grid.appendChild(h('div', {class: 'err', style: 'grid-column:1/-1', text: errText(res[1].error)}));
    if (!ads.length) return grid.appendChild(h('div', {style: 'grid-column:1/-1'}, emptyState('plus', 'ما نشرت أي إعلان بعد', 'النشر مجاني ويأخذ دقيقة.', 'انشر إعلانك', '#/add')));
    ads.forEach(function (a) {
      a.profiles = {name: p.name, is_store: paid, avatar_url: p.avatar_url}; a.views = vmap[a.id]; adCache[a.id] = a;
      grid.appendChild(adCard(a, hasViews ? (paid ? 'show' : 'lock') : null));
    });
  });
}

/* ---------- تعديل الملف الشخصي ---------- */
function renderProfile() {
  var holder = h('div', {class: 'panel'}, h('div', {class: 'skel', style: 'height:160px'}));
  show(h('div', {class: 'wrap'}, holder));
  loadMe().then(function () {
    var p = me || {};
    var avBox = h('div', {class: 'avedit'}), newBlob = null;
    function drawAv(url) {
      avBox.textContent = '';
      avBox.appendChild(url ? h('div', {class: 'av lg'}, h('img', {src: url, alt: ''})) : avatar(p, 'lg'));
      avBox.appendChild(h('span', {class: 'cam'}, svg('camera')));
    }
    drawAv(null);
    var file = h('input', {type: 'file', accept: 'image/*', hidden: true});
    avBox.addEventListener('click', function () { file.click(); });
    file.addEventListener('change', function () {
      var f = file.files[0]; if (!f) return;
      if (f.size > 15 * 1024 * 1024) return toast('الصورة كبيرة جدا.', true);
      compress(f, 512, 0.85, true).then(function (b) { newBlob = b; drawAv(URL.createObjectURL(b)); });
    });
    var name = h('input', {type: 'text', maxlength: '40', value: p.name || ''});
    var out = h('div');
    var btn = h('button', {class: 'btn block', type: 'submit', text: 'حفظ'});
    var form = h('form', {onsubmit: function (e) {
      e.preventDefault(); out.textContent = '';
      var nm = name.value.trim();
      if (nm.length < 2) return out.appendChild(h('div', {class: 'err', text: 'اكتب اسما من حرفين على الأقل.'}));
      btn.disabled = true;
      function save(url) {
        var upd = {name: nm}; if (url) upd.avatar_url = url;
        sb.from('profiles').update(upd).eq('id', user.id).then(function (r) {
          btn.disabled = false;
          if (r.error) return out.appendChild(h('div', {class: 'err', text: errText(r.error)}));
          me = Object.assign({}, me, upd); drawTabs(curTab); toast('تم حفظ ملفك.'); location.hash = '#/account';
        });
      }
      if (!newBlob) return save(null);
      var path = user.id + '/avatar-' + Date.now() + '.jpg';
      sb.storage.from('avatars').upload(path, newBlob, {contentType: 'image/jpeg'}).then(function (r) {
        if (r.error) { btn.disabled = false; return out.appendChild(h('div', {class: 'err', text: errText(r.error)})); }
        save(sb.storage.from('avatars').getPublicUrl(path).data.publicUrl);
      });
    }}, h('div', {style: 'text-align:center;margin:6px 0 4px'}, avBox, file, h('div', {class: 'mut', text: 'اضغط على الصورة لتغييرها'})),
      field('الاسم', name, 'يظهر للمشترين وفي المحادثات'), out, h('div', {class: 'row'}, btn,
        h('a', {class: 'btn ghost', href: '#/account', text: 'إلغاء'})));
    holder.textContent = '';
    holder.appendChild(h('h2', {text: 'تعديل الملف الشخصي'}));
    holder.appendChild(form);
  });
}

/* ---------- صفحة المحل ---------- */
function renderStore(parts) {
  var uid = parts[1];
  if (!uid) { location.hash = '#/'; return; }
  var head = h('div', {class: 'panel wide'}, h('div', {class: 'skel', style: 'height:90px'}));
  var grid = h('div', {class: 'grid'});
  skeletons(grid, 4);
  show(h('div', {class: 'wrap'}, head, h('div', {class: 'sec-h'}, h('h2', {text: 'الإعلانات'})), grid));
  Promise.all([
    profSel([uid]),
    sb.from('ads').select(AD_SEL).eq('user_id', uid).order('is_boosted', {ascending: false}).order('created_at', {ascending: false}).limit(100)
  ]).then(function (res) {
    var p = (res[0].data || [])[0], ads = res[1].data || [];
    head.textContent = ''; grid.textContent = '';
    if (!p) { head.appendChild(emptyState('store', 'هذا الحساب غير موجود', '', 'الرئيسية', '#/')); return; }
    var link = location.href.split('#')[0] + '#/store/' + uid;
    var row = h('div', {class: 'row'});
    if (ads[0] && (!user || user.id !== uid)) row.appendChild(h('button', {class: 'btn', type: 'button', onclick: function () {
      var go = '#/chat/' + ads[0].id + '/' + uid;
      if (!user) { afterLogin = go; location.hash = '#/auth'; } else location.hash = go;
    }}, svg('chat'), 'راسل المحل'));
    if (ads[0]) row.appendChild(h('a', {class: 'btn ghost', href: 'tel:' + String(ads[0].phone).replace(/[^0-9+]/g, '')}, svg('phone'), 'اتصل'));
    row.appendChild(h('button', {class: 'btn ghost', type: 'button', onclick: function () {
      if (navigator.share) navigator.share({title: p.name, url: link}).catch(function () {}); else copyText(link, 'تم نسخ رابط المحل.');
    }}, svg('share'), 'شارك'));
    head.appendChild(h('div', {class: 'me-card'}, avatar(p, 'lg'),
      h('div', {}, h('h2', {text: p.name || 'بائع'}),
        p.is_store ? h('span', {class: 'pill'}, svg('check'), 'تاجر موثوق') : null,
        h('div', {class: 'mut', text: ads.length + ' إعلان'}))));
    head.appendChild(row);
    if (!ads.length) return grid.appendChild(h('div', {style: 'grid-column:1/-1'}, emptyState('box', 'لا توجد إعلانات حاليا', '', null)));
    ads.forEach(function (a) { a.profiles = p; adCache[a.id] = a; grid.appendChild(adCard(a)); });
  });
}

/* ---------- الباقات والدفع ---------- */
function renderPlans() {
  var flexy = CFG.flexy || CFG.phone;
  var period = 'year';
  var seg = h('div', {class: 'seg'}), pc = h('div', {class: 'pcard'});
  var proof = h('div', {class: 'proof'});
  var PERKS = ['حتى 30 إعلانا نشطا بدل 3', 'شارة "تاجر موثوق" بجانب اسمك وإعلاناتك', 'صفحة خاصة بمحلك برابط تشاركه في فيسبوك وانستغرام',
    'ظهورك في قائمة "تجار موثوقون" في الصفحة الرئيسية', 'عدد مشاهدات كل إعلان', 'تواصل مباشر مع الإدارة داخل التطبيق'];
  function draw() {
    seg.textContent = '';
    seg.appendChild(h('button', {type: 'button', class: period === 'month' ? 'on' : '', onclick: function () { period = 'month'; draw(); }}, 'شهري'));
    seg.appendChild(h('button', {type: 'button', class: period === 'year' ? 'on' : '', onclick: function () { period = 'year'; draw(); }}, 'سنوي', h('span', {class: 'sv', text: 'وفّر 3,500 دج'})));
    var perDay = Math.round(PRICE[period] / DAYS[period]);
    pc.textContent = '';
    pc.appendChild(h('div', {class: 'nm', text: 'باقة التاجر ' + (period === 'year' ? '• سنة' : '• شهر')}));
    pc.appendChild(h('div', {class: 'pr'}, PRICE[period].toLocaleString('en'), h('small', {text: ' دج / ' + (period === 'year' ? 'سنة' : 'شهر')})));
    pc.appendChild(h('div', {class: 'day', text: 'أي ' + perDay + ' دج في اليوم فقط'}));
    if (period === 'year') pc.appendChild(h('div', {}, h('span', {class: 'save', text: 'وفّر 3,500 دج = 3 أشهر ونصف مجانا'})));
    pc.appendChild(h('ul', {}, PERKS.map(function (x) { return h('li', {}, svg('check'), x); })));
    pc.appendChild(h('a', {class: 'btn', href: '#/support/' + period}, 'اطلب التفعيل • ' + PRICE[period].toLocaleString('en') + ' دج'));
    pc.appendChild(h('div', {class: 'fine', text: 'ندفع بالفليكسي ثم تؤكد لنا في المحادثة، ونفعّل باقتك بعد التأكد من وصول المبلغ.'}));
  }
  draw();

  var Y = h('span', {class: 'y', text: '✓'}), N = function () { return h('span', {class: 'n', text: '—'}); };
  var cmp = h('table', {class: 'cmp'}, h('thead', {}, h('tr', {}, h('th', {text: ''}), h('th', {text: 'مجانية'}), h('th', {class: 'hl', text: 'تاجر'}))),
    h('tbody', {}, [['الإعلانات النشطة', '3', '30'], ['شارة تاجر موثوق', 0, 1], ['صفحة خاصة بمحلك', 0, 1], ['قائمة التجار في الرئيسية', 0, 1], ['مشاهدات الإعلانات', 0, 1]].map(function (r) {
      function cell(v) { return typeof v === 'string' ? h('td', {text: v}) : h('td', {}, v ? h('span', {class: 'y', text: '✓'}) : N()); }
      return h('tr', {}, h('td', {text: r[0]}), cell(r[1]), cell(r[2]));
    })));
  var prev = h('div', {class: 'shop-prev'}, avatar(me || {name: 'م'}, 'lg'),
    h('div', {}, h('b', {text: (me && me.name) || 'اسم محلك'}), h('span', {class: 'pill'}, svg('check'), 'تاجر موثوق'),
      h('div', {class: 'mut', text: 'هكذا يظهر محلك للمشترين، مع رابط خاص تشاركه.'})));

  var pay = h('div', {class: 'pay'},
    h('div', {class: 'paybox'}, h('h3', {text: 'فليكسي'}),
      h('div', {class: 'mut', text: 'ابعث قيمة الباقة إلى هذا الرقم:'}),
      h('div', {class: 'ccp'}, h('code', {text: flexy}), h('button', {class: 'btn ghost sm', type: 'button', onclick: function () { copyText(flexy, 'تم نسخ الرقم.'); }}, svg('copy'), 'نسخ')),
      h('ol', {class: 'steps'},
        h('li', {text: 'اضغط "اطلب التفعيل" أعلاه.'}),
        h('li', {text: 'ابعث الفليكسي إلى الرقم.'}),
        h('li', {text: 'أرسل صورة إشعار الفليكسي في المحادثة.'}),
        h('li', {text: 'نفعّل باقتك وتصلك رسالة تأكيد.'}))),
    h('div', {class: 'paybox off', 'aria-disabled': 'true'}, h('span', {class: 'soon', text: 'قريبا'}), h('h3', {text: 'CCP / بريد الجزائر'}),
      h('div', {class: 'mut', text: 'سيتوفر الدفع عبر CCP قريبا.'})));

  function q(a, b) { return h('details', {class: 'q'}, h('summary', {text: a}), h('p', {text: b})); }
  show(h('div', {class: 'wrap', style: 'max-width:760px'},
    h('div', {class: 'sec-h'}, h('h2', {text: 'باقة التاجر'})),
    proof, seg, pc,
    h('div', {class: 'panel wide'}, h('h2', {text: 'قارن بين الباقات'}), cmp, prev),
    h('div', {class: 'panel wide'}, h('h2', {text: 'طريقة الدفع'}), pay),
    h('div', {class: 'panel wide'}, h('h2', {text: 'أسئلة شائعة'}),
      q('كيف أدفع؟', 'بالفليكسي إلى الرقم ' + flexy + '، ثم ترسل صورة الإشعار لنا في المحادثة داخل التطبيق.'),
      q('متى تتفعل باقتي؟', 'بعد أن نتأكد من وصول الفليكسي، وعادة يكون ذلك خلال ساعات. تصلك رسالة تأكيد وتظهر الشارة في حسابك.'),
      q('ماذا يحدث عند انتهاء الاشتراك؟', 'يعود حسابك مجانيا. تبقى إعلاناتك منشورة، لكن لا يمكنك إضافة إعلانات جديدة فوق 3 إعلانات حتى تجدد.'),
      q('هل يمكن التجديد قبل الانتهاء؟', 'نعم، المدة المتبقية تضاف إلى مدة التجديد ولا تضيع.'))));

  sb.from('profiles').select('id', {count: 'exact', head: true}).eq('is_store', true).then(function (r) {
    if (r.error) return;
    var n = r.count || 0;
    proof.textContent = '';
    if (n > 0) proof.append('انضم إلى ', h('b', {text: String(n)}), n === 1 ? ' تاجر يبيع في سوقي DZ' : ' تاجر يبيعون في سوقي DZ');
    else proof.textContent = 'كن من أوائل التجار في سوقي DZ';
  });
}

/* ---------- البدء ---------- */
document.getElementById('y').textContent = new Date().getFullYear();
(function () { var lg = document.getElementById('logo'); lg.appendChild(logoSvg()); lg.appendChild(wordmark()); })();
if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js').catch(function () {});
sb.auth.onAuthStateChange(function (ev, s) {
  setTimeout(function () {
    var u = s ? s.user : null, was = user && user.id;
    setUser(u).then(function () {
      if (u && !was && /^#\/auth/.test(location.hash)) afterAuth();
    });
  }, 0);
});
sb.auth.getSession().then(function (r) {
  return setUser(r.data.session ? r.data.session.user : null);
}).then(function () {
  if (location.search && /[?&](code|error)=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
  route();
});
})();
