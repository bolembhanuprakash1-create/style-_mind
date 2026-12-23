const view = document.getElementById("view");
const bar = document.getElementById("bar");

// Escape every value before putting it into the page.
const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(message) {
  const t = document.getElementById("toast");
  t.textContent = message;
  t.className = "show";
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.className = ""), 3000);
}

// Calls to the backend server.
async function api(path, data) {
  const res = await fetch("/api/" + path, { method: data ? "POST" : "GET",
    headers: { "Content-Type": "application/json", Authorization: localStorage.getItem("token") || "" },
    body: data ? JSON.stringify(data) : undefined });
  const text = await res.text();
  let out = {};
  try { out = text ? JSON.parse(text) : {}; }
  catch { throw new Error(res.ok ? "Invalid server response" : `Request failed (${res.status})`); }
  if (res.status === 401) showAuth("login");
  if (!res.ok) throw new Error(out.error);
  if (out.token) localStorage.setItem("token", out.token);
  // Keep photos that the browser loaded for products without one.
  const addPhotos = x => { if (!x || typeof x !== "object") return;
    const p = x.price && PRODUCTS.find(p => p.id === x.id);
    if (p && p.img) Object.assign(x, { img: p.img, page: p.page, credit: p.credit });
    Object.values(x).forEach(addPhotos); };
  addPhotos(out);
  return out;
}

// Outlines for the garments that are not shirt-shaped.
function outline(p) {
  const wide = p.style === "baggy" || p.style === "wide leg" || p.style === "cargo";
  const legs = bottom => wide
    ? `M65 15 H135 L170 ${bottom} H110 L100 70 L90 ${bottom} H30 Z`
    : `M68 15 H132 L140 ${bottom} H112 L100 65 L88 ${bottom} H60 Z`;
  return {
    pants: legs(170), jeans: legs(170), shorts: legs(105),
    skirt: p.style === "maxi" ? "M75 20 H125 L160 170 H40 Z" : "M72 40 H128 L162 135 H38 Z",
    dress: `M78 12 Q100 35 122 12 L135 25 L122 75 L${p.style === "bodycon" ? "130 150 H70" : "165 170 H35"} L78 75 L65 25 Z`,
    kurta: "M75 15 Q100 35 125 15 L170 40 L182 115 L160 118 L140 65 L148 170 H52 L60 65 L40 118 L18 115 L30 40 Z",
    "men kurta": "M75 15 Q100 35 125 15 L170 40 L182 115 L160 118 L140 65 L142 170 H58 L60 65 L40 118 L18 115 L30 40 Z",
    sherwani: "M80 12 H120 L170 40 L182 125 L160 128 L140 65 L150 175 H50 L60 65 L40 128 L18 125 L30 40 Z",
    saree: "M70 15 L110 20 L135 70 L160 170 H40 L70 75 L60 40 Z M110 20 L160 35 L175 130 L135 70 Z",
    jacket: "M75 20 L100 60 L125 20 L168 40 L185 150 L155 155 L142 80 V160 H103 V60 H97 V160 H58 V80 L45 155 L15 150 L32 40 Z",
    top: "M75 30 Q100 60 125 30 L160 48 L150 80 L135 72 L142 125 H58 L65 72 L50 80 L40 48 Z"
  }[p.category];
}

// Studio-style rendering: backdrop, floor shadow, fabric shading and folds.
let pictureNo = 0;
// Fashion illustration for dresses: skin, hair, fitted bodice, flowing skirt and details.
function dressArt(p, id) {
  const c = HEX[p.color], st = p.style;
  const long = ["maxi", "party", "tiered"].includes(st), hem = long ? 172 : 144;
  const half = st === "bodycon" ? 19 : st === "party" ? 58 : long ? 48 : 42;
  const L = 100 - half, R = 100 + half;
  const skirt = st === "bodycon" ? `M84 76 Q76 98 ${L} ${hem} Q100 ${hem + 4} ${R} ${hem} Q124 98 116 76 Z`
    : `M86 74 Q72 104 ${L} ${hem} Q${L + half / 2} ${hem + 8} 100 ${hem} Q${R - half / 2} ${hem - 6} ${R} ${hem} Q128 104 114 74 Z`;
  const bodice = st === "off shoulder" ? "M76 46 Q100 56 124 46 L114 76 H86 Z"
    : st === "party" ? "M84 46 Q92 38 100 48 Q108 38 116 46 L114 76 H86 Z"
    : st === "wrap" ? "M82 36 L92 33 L100 58 L108 33 L118 36 L114 76 H86 Z"
    : "M83 36 L91 33 Q100 48 109 33 L117 36 L114 76 H86 Z";
  const fabric = `${skirt} ${bodice}`;
  let detail = `<path d="M94 82 Q88 ${hem - 40} ${100 - half * .55} ${hem} M106 82 Q114 ${hem - 36} ${100 + half * .55} ${hem} M100 84 V${hem - 8}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2.5"/>`;
  if (st === "floral") detail += [[92,52],[110,66],[84,96],[112,102],[98,122],[76,128],[124,130],[102,88]].map(([x, y]) =>
    `<g fill="#fff" opacity=".9"><circle cx="${x - 3}" cy="${y}" r="2.6"/><circle cx="${x + 3}" cy="${y}" r="2.6"/><circle cx="${x}" cy="${y - 3}" r="2.6"/><circle cx="${x}" cy="${y + 3}" r="2.6"/><circle cx="${x}" cy="${y}" r="2" fill="#f2c53d"/></g>`).join("");
  if (st === "tiered") detail += [108, 140].map(y => `<path d="M30 ${y} q12 8 23 0 t23 0 t23 0 t23 0 t23 0 t23 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>`).join("");
  if (st === "off shoulder") detail += `<path d="M72 45 Q86 62 100 52 Q114 62 128 45" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M74 49 Q88 63 100 56 Q112 63 126 49" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="2"/>`;
  if (st === "party") detail += [[94,56],[108,62],[90,92],[118,110],[80,130],[104,140],[128,152],[70,156],[96,112],[112,84]].map(([x, y]) =>
    `<path d="M${x} ${y - 4}l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#ffe9a8"/>`).join("");
  return `<svg viewBox="-6 -8 212 196" role="img" aria-label="${esc(p.name)}">
    <defs><linearGradient id="${id}b" x2="0" y2="1"><stop offset="0" stop-color="#f7f1ec"/><stop offset="1" stop-color="#ddd2c8"/></linearGradient>
    <linearGradient id="${id}g"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset=".38" stop-color="#fff" stop-opacity=".22"/><stop offset=".65" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".36"/></linearGradient>
    <clipPath id="${id}c"><path d="${skirt}"/><path d="${bodice}"/></clipPath></defs>
    <rect x="-6" y="-8" width="212" height="196" rx="10" fill="url(#${id}b)"/><ellipse cx="100" cy="180" rx="56" ry="5" fill="#0002"/>
    <path d="M86 12 Q84 -4 100 -3 Q117 -4 115 14 L119 34 L104 26 L84 34 Z" fill="#3a2620"/>
    <g stroke="#c98f70" stroke-width="6" fill="none" stroke-linecap="round"><path d="M82 40 Q70 66 66 96 M118 40 Q130 66 134 96"/><path d="M92 ${hem - 8} V177 M108 ${hem - 8} V177"/></g>
    <path d="M95 22 H105 V33 L119 40 L113 50 H87 L81 40 L95 33 Z" fill="#d9a184"/><ellipse cx="100" cy="14" rx="10" ry="13" fill="#d9a184"/>
    <path d="M90 12 Q92 0 101 1 Q111 2 110 13 Q102 4 90 12 Z" fill="#3a2620"/>
    <path d="${fabric}" fill="${c}" stroke="#0004"/><g clip-path="url(#${id}c)"><rect width="200" height="180" fill="url(#${id}g)"/></g>${st === "tiered" ? `<g clip-path="url(#${id}c)">${detail}</g>` : detail}
    <path d="M86 75 Q100 80 114 75" fill="none" stroke="${p.color === "black" ? "#d9b45a" : "#0007"}" stroke-width="4"/></svg>`;
}

// Items with a photo show it. All others get a drawing in their own colour and style.
function picture(p) {
  if (!p.img) return drawing(p);
  const backup = p.credit ? ` onerror="this.onerror=null;this.closest('.card')?.querySelector('.credit')?.remove();this.src='data:image/svg+xml,${encodeURIComponent(drawing(p).replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"')).replace(/'/g, "%27")}'"` : "";
  return `<img class="photo" src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy"${backup}>`;
}
function watchArt(p) {
  const c = HEX[p.color], round = p.style === "analog" || p.style === "chronograph";
  const face = round ? `<circle cx="100" cy="86" r="40" fill="#fdfdfd" stroke="${c}" stroke-width="9"/>`
    : `<rect x="66" y="46" width="68" height="80" rx="18" fill="#161616" stroke="${c}" stroke-width="8"/>`;
  const inside = round ? `<path d="M100 86 V60 M100 86 L120 96" stroke="#222" stroke-width="4" stroke-linecap="round"/>
    <path d="M100 53 v6 M100 113 v6 M67 86 h6 M127 86 h6" stroke="#222" stroke-width="3"/>
    ${p.style === "chronograph" ? '<g fill="none" stroke="#777" stroke-width="2"><circle cx="84" cy="88" r="8"/><circle cx="100" cy="103" r="8"/></g>' : ""}`
    : `<text x="100" y="94" text-anchor="middle" font-size="22" fill="#fff">10:09</text>`;
  return `<svg viewBox="-6 -8 212 196" role="img" aria-label="${esc(p.name)}"><rect x="-6" y="-8" width="212" height="196" rx="10" fill="#e9e5de"/>
    <path d="M78 52 L82 2 H118 L122 52 Z M78 120 L82 172 H118 L122 120 Z" fill="${c}" stroke="#0004"/>${face}${inside}</svg>`;
}
function gadgetArt(p) {
  const c = HEX[p.color], k = 'stroke="#0005" stroke-width="2"';
  const art = {
    headphones: `<path d="M55 100 C55 15 145 15 145 100" fill="none" stroke="${c}" stroke-width="12"/><rect x="42" y="85" width="30" height="55" rx="12" fill="${c}" ${k}/><rect x="128" y="85" width="30" height="55" rx="12" fill="${c}" ${k}/>`,
    earbuds: `<circle cx="72" cy="70" r="20" fill="${c}" ${k}/><rect x="65" y="80" width="14" height="60" rx="7" fill="${c}" ${k}/><circle cx="128" cy="70" r="20" fill="${c}" ${k}/><rect x="121" y="80" width="14" height="60" rx="7" fill="${c}" ${k}/>`,
    speaker: `<rect x="60" y="25" width="80" height="140" rx="20" fill="${c}" ${k}/><circle cx="100" cy="65" r="16" fill="#222"/><circle cx="100" cy="122" r="28" fill="#222"/>`,
    smartphone: `<rect x="62" y="12" width="76" height="156" rx="14" fill="${c}" ${k}/><rect x="68" y="24" width="64" height="132" rx="4" fill="#cfe0f5"/>`,
    laptop: `<rect x="40" y="35" width="120" height="85" rx="8" fill="${c}" ${k}/><rect x="48" y="43" width="104" height="69" fill="#cfe0f5"/><path d="M25 125 H175 L188 148 H12 Z" fill="${c}" ${k}/>`,
    "power bank": `<rect x="65" y="25" width="70" height="140" rx="16" fill="${c}" ${k}/><path d="M108 65 L86 100 H100 L92 128 L116 90 H101 Z" fill="#f2c53d"/>`
  }[p.style];
  return `<svg viewBox="-6 -8 212 196" role="img" aria-label="${esc(p.name)}"><rect x="-6" y="-8" width="212" height="196" rx="10" fill="#e9e5de"/>${art}</svg>`;
}

// Photos for items that have none, from Openverse (openly licensed). One request per kind, then saved in the browser.
let photosStarted = false;
async function loadPhotos() {
  if (photosStarted) return;
  photosStarted = true;
  const groups = {};
  PRODUCTS.filter(p => !p.img && ["dress", "electronics"].includes(p.category)).forEach(p => {
    const q = p.category === "dress" ? `${p.color} dress` : p.style;
    (groups[q] = groups[q] || []).push(p);
  });
  let cache = {}, failed = false;
  try { cache = JSON.parse(localStorage.getItem("stylemind-web")) || {}; } catch {}
  for (const [q, items] of Object.entries(groups)) {
    try {
      if (!cache[q]) {
        const res = await fetch("https://api.openverse.org/v1/images/?" + new URLSearchParams({ q, page_size: 20, license_type: "commercial", category: "photograph" }));
        if (!res.ok) throw new Error(res.status);
        cache[q] = (await res.json()).results.map(r => ({ img: r.thumbnail || r.url, page: r.foreign_landing_url,
          credit: `${r.creator || "unknown"} · CC ${String(r.license).toUpperCase()}` }));
        try { localStorage.setItem("stylemind-web", JSON.stringify(cache)); } catch {}
      }
      items.forEach((p, i) => cache[q][i] && Object.assign(p, cache[q][i]));
    } catch { failed = true; }
  }
  // Redraw only the browsing pages, so a half-typed address is never wiped.
  if (!/^#(cart|orders)/.test(location.hash)) { const y = scrollY; await (location.hash.startsWith("#product/") ? product(location.hash.slice(9)) : location.hash.startsWith("#search/") || location.hash === "#wishlist" ? null : home()); scrollTo(0, y); }
  if (failed) toast("Some photos could not load, so drawings are shown");
}

function drawing(p) {
  const id = "p" + ++pictureNo;
  if (p.category === "dress") return dressArt(p, id);
  if (p.category === "watch") return watchArt(p);
  if (p.category === "electronics") return gadgetArt(p);
  const inner = flat(p).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/stroke="#777"/g, 'stroke="#0004"');
  const bottom = ["pants", "jeans", "shorts", "skirt"].includes(p.category);
  const folds = bottom ? "M80 48 Q84 75 76 100 M120 48 Q114 72 124 98 M88 30 Q100 36 112 30"
    : "M74 92 Q92 104 90 132 M128 86 Q108 108 116 146 M72 150 Q94 140 104 158";
  return `<svg viewBox="-6 -8 212 196" role="img" aria-label="${esc(p.name)}">
    <defs><linearGradient id="${id}g"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".35" stop-color="#fff" stop-opacity=".16"/>
      <stop offset=".65" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
    <clipPath id="${id}c">${(inner.match(/<path d="[^"]+"/g) || []).map(x => x + "/>").join("")}</clipPath></defs>
    <rect x="-6" y="-8" width="212" height="196" rx="10" fill="#e9e5de"/><ellipse cx="100" cy="176" rx="62" ry="6" fill="#0002"/>
    ${inner}<g clip-path="url(#${id}c)"><rect width="200" height="180" fill="url(#${id}g)"/>
    <path d="${folds}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="3" stroke-linecap="round"/></g></svg>`;
}
function flat(p) {
  const fill = HEX[p.color] || "#999";
  const shape = outline(p);
  if (shape) return `<svg viewBox="0 0 200 180" role="img" aria-label="${esc(p.name)}">
    <path d="${shape}" fill="${fill}" stroke="#777" stroke-width="2"/></svg>`;
  const long = p.style === "full sleeve" || p.category === "hoodie";
  const sleeves = long ? "L48 154 L20 150" : "L45 98 L20 75";
  const right = long ? "L180 150 L152 154 L142 80" : "L180 75 L155 98 L142 80";
  const neck = p.style === "v neck" ? "L100 62" : "Q100 52";
  const extra = p.style === "polo" || p.category === "shirt"
    ? '<path d="M75 28 L100 45 L125 28 M100 45 L100 90" fill="none" stroke="#888" stroke-width="3"/>'
    : p.style === "printed" ? '<circle cx="100" cy="100" r="22" fill="#fff" stroke="#e8632b" stroke-width="8"/>' : "";
  const hood = p.category === "hoodie" ? `<path d="M70 32 Q100 -12 130 32" fill="${fill}" stroke="#777"/>` : "";
  return `<svg viewBox="0 0 200 180" role="img" aria-label="${esc(p.name)}">${hood}
    <path d="M75 28 ${neck} 125 28 L165 45 ${right} L142 80 L142 168 L58 168 L58 80 ${sleeves} L35 45 Z" fill="${fill}" stroke="#777" stroke-width="2"/>${extra}</svg>`;
}

const money = n => "₹" + n.toLocaleString("en-IN");
const price = p => `<span class="price">${money(p.price)}</span> <s class="muted">${money(p.mrp)}</s> <span class="off">${p.off}% off</span>`;
const card = p => `<a class="card" href="#product/${p.id}">${picture(p)}<div class="brand">${esc(p.brand)}</div>
  <div class="muted">${esc(p.name)}</div>${p.credit ? `<div class="muted credit" style="font-size:11px">Photo: ${esc(p.credit)}</div>` : ""}<div>${price(p)}</div><div><span class="rate">${p.rating} ★</span>
  <span class="muted">${p.price >= 499 ? "Free delivery" : "₹40 delivery"}</span></div></a>`;
const grid = list => `<div class="grid">${list.map(card).join("")}</div>`;
const fee = items => items.reduce((n, i) => n + i.price * i.qty, 0) >= 499 ? 0 : 40;
const arrival = () => new Date(Date.now() + 5 * 864e5).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

function showAuth(mode) {
  bar.hidden = true;
  const signup = mode === "signup";
  const shots = ["saree", "men kurta", "dress"].map(c => PRODUCTS.find(p => p.category === c && p.img)).filter(Boolean);
  view.innerHTML = `<div class="welcome"><section class="hero"><h2>Festive wear and everyday style, in one place</h2>
    <div class="collage">${shots.map(p => `<img src="${esc(p.img)}" alt="${esc(p.name)}">`).join("")}</div>
    <p>Sarees, kurtas, sherwanis, dresses and more.</p><p><b>New customers get 30% off their first order.</b></p></section><form class="box auth" id="auth">
    <h1>StyleMind</h1><div>${signup ? "Create your account" : "Log in to your account"}</div>
    ${signup ? '<input id="name" placeholder="Your name" autocomplete="name" required>' : ""}
    <input id="mobile" placeholder="10-digit mobile number" inputmode="numeric" maxlength="10" autocomplete="tel-national" required>
    <input id="otp" placeholder="6-digit OTP" inputmode="numeric" maxlength="6" autocomplete="one-time-code" hidden>
    <div class="muted" id="hint">Demo store. You can use a made-up 10-digit number starting with 6 to 9.</div>
    <button id="go">Send OTP</button>
    <button type="button" class="link" id="resend" style="color:#123c37" hidden>Resend OTP</button>
    <button type="button" class="link" id="swap" style="color:#123c37">${signup ? "Already have an account? Log in" : "New here? Sign up"}</button>
  </form></div>`;
  const $ = id => document.getElementById(id);
  let sent = false;
  async function sendOtp() {
    const r = await api("request-otp", { mobile: $("mobile").value, name: signup ? $("name").value : "", purpose: mode });
    sent = true;
    $("otp").hidden = $("resend").hidden = false;
    $("mobile").readOnly = true;
    $("go").textContent = "Verify OTP";
    $("hint").textContent = r.demo_otp ? "Demo only: no SMS is sent. Your OTP is " + r.demo_otp : "OTP sent to your phone";
  }
  $("swap").onclick = () => showAuth(signup ? "login" : "signup");
  $("resend").onclick = () => sendOtp().catch(e => toast(e.message));
  $("auth").onsubmit = async e => {
    e.preventDefault();
    try {
      if (!sent) return await sendOtp();
      await api("verify-otp", { mobile: $("mobile").value, otp: $("otp").value });
      if (signup) toast("Welcome! You get 30% off your first order.");
      location.hash = "#home";
      start();
    } catch (err) { toast(err.message); }
  };
}

const shop = { category: "", sort: "rating", color: "", max: 0, show: 24 };
async function home() {
  const d = await api("home?category=" + encodeURIComponent(shop.category));
  const list = d.products.filter(p => (!shop.color || p.color === shop.color) && (!shop.max || p.price <= shop.max));
  if (shop.sort !== "rating") list.sort((a, b) => shop.sort === "low" ? a.price - b.price : shop.sort === "high" ? b.price - a.price : b.off - a.off);
  const opt = (value, label, now) => `<option value="${value}" ${String(value) === String(now) ? "selected" : ""}>${label}</option>`;
  view.innerHTML = `<div class="cats">${d.categories.map(c => `<button class="cat" data-c="${c}">
      ${picture(d.all.find(p => p.category === c))}<span>${title(c)}</span></button>`).join("")}</div>
    <div class="banner"><div><h2>Year-end style sale</h2><p>Sample offers on every category. Free delivery above ₹499.</p></div></div>
    <h2>${d.personal ? "Recommended for you" : "Popular picks"}</h2>${grid(d.recommended)}
    <h2 id="all">${shop.category ? title(shop.category) : "All products"} <span class="muted">(${list.length})</span></h2>
    <div class="tabs">
      <select id="fc" aria-label="Category">${opt("", "All categories", shop.category)}${d.categories.map(c => opt(c, title(c), shop.category)).join("")}</select>
      <select id="fk" aria-label="Colour">${opt("", "All colours", shop.color)}${COLORS.map(c => opt(c, title(c), shop.color)).join("")}</select>
      <select id="fp" aria-label="Price">${opt(0, "Any price", shop.max)}${[499, 799, 1199].map(n => opt(n, "Under ₹" + n, shop.max)).join("")}</select>
      <select id="fs" aria-label="Sort">${opt("rating", "Top rated", shop.sort)}${opt("low", "Price: low to high", shop.sort)}${opt("high", "Price: high to low", shop.sort)}${opt("off", "Biggest discount", shop.sort)}</select>
    </div>${list.length ? grid(list.slice(0, shop.show)) : "<p>No items match these filters.</p>"}
    ${list.length > shop.show ? '<p style="text-align:center"><button id="more">Show more</button></p>' : ""}`;
  const redraw = change => { Object.assign(shop, change); home().then(() => document.getElementById("all").scrollIntoView()); };
  view.querySelectorAll("[data-c]").forEach(b => (b.onclick = () => redraw({ category: b.dataset.c, show: 24 })));
  for (const [id, key] of [["fc", "category"], ["fk", "color"], ["fp", "max"], ["fs", "sort"]])
    document.getElementById(id).onchange = e => redraw({ [key]: key === "max" ? +e.target.value : e.target.value, show: 24 });
  const more = document.getElementById("more");
  if (more) more.onclick = () => { const y = scrollY; shop.show += 24; home().then(() => scrollTo(0, y)); };
}

async function results(q) {
  const d = await api("search?q=" + encodeURIComponent(q));
  const read = Object.entries(d.understood).map(([k, v]) => k.replace("_", " ") + ": " + v).join(", ");
  view.innerHTML = `<h2>Results for “${esc(q)}”</h2>
    <p class="muted">${read ? "Understood as " + esc(read) : "Try a colour, style, fabric or budget, such as “blue polo under 700”."}</p>
    ${d.products.length ? grid(d.products) : "<p>No matching items in the store.</p>"}
    <h2>More photos from the web</h2><p class="muted" id="webnote"></p><div class="grid" id="web"></div>
    <p style="text-align:center"><button id="webmore" hidden>Load more photos</button></p>`;
  const clean = q.replace(/(under|below|less than|within)\s*(rs\.?|₹)?\s*\d+/i, "").trim() || q;
  document.getElementById("web").dataset.q = clean;
  webPhotos(clean, [d.understood.color, d.understood.category].filter(Boolean).join(" "));
}

async function product(id) {
  const d = await api("product?id=" + encodeURIComponent(id));
  const p = d.product;
  const sizes = ["saree", "watch", "electronics"].includes(p.category) ? ["Free"] : ["S", "M", "L", "XL"];
  let size = sizes.length > 1 ? "M" : "Free";
  view.innerHTML = `<div class="box detail"><div>${picture(p)}
    </div><div>
    <div class="brand">${esc(p.brand)}</div><h2>${esc(p.name)}</h2><span class="rate">${p.rating} ★</span>
    <p class="big">${price(p)}</p><p><b>${p.category === "electronics" ? "Option" : "Select size"}</b></p>
    <div class="tabs">${sizes.map(x => `<button class="size ${x === size ? "on" : ""}" data-s="${x}">${x}</button>`).join("")}</div>
    <div class="tabs"><button id="add">Add to cart</button><button id="buy" class="dark">Buy now</button><button id="like" class="plain">♡ Wishlist</button></div>
    <p>Estimated delivery by <b>${arrival()}</b><br><span class="muted">Cash on delivery · 7-day returns (demo terms)</span></p>
    <table>${p.color ? `<tr><th>Colour</th><td>${title(p.color)}</td></tr>` : ""}<tr><th>Style</th><td>${title(p.style)}</td></tr></table>
    <p class="muted">Sample listing. ${p.credit ? `Reference photo by ${esc(p.credit)} via <a href="${esc(/^https?:/.test(p.page) ? p.page : "https://openverse.org")}" target="_blank" rel="noopener noreferrer">Openverse</a>. It may not match the item exactly.` : p.img ? "Photo from Unsplash." : "Picture is a drawing, not a photo."}</p></div></div>
    <h3>Similar items</h3>${grid(d.similar)}`;
  view.querySelectorAll("[data-s]").forEach(b => (b.onclick = () => {
    size = b.dataset.s;
    view.querySelectorAll("[data-s]").forEach(x => x.classList.toggle("on", x === b));
  }));
  const add = () => api("cart", { id: p.id, size, qty: 1 });
  document.getElementById("add").onclick = () => add().then(() => toast("Added to cart"));
  document.getElementById("buy").onclick = () => add().then(() => (location.hash = "#cart"));
  document.getElementById("like").onclick = () =>
    api("like", { id: p.id }).then(r => toast(r.on ? "Saved to wishlist" : "Removed from wishlist"));
}

async function wishlist() {
  const d = await api("wishlist");
  view.innerHTML = `<h2>Your wishlist</h2>${d.products.length ? grid(d.products) : "<p>Tap ♡ on a product to save it here.</p>"}`;
}

async function cart() {
  const c = await api("cart");
  if (!c.items.length) return (view.innerHTML = '<div class="box"><h2>Your cart is empty</h2><a href="#home">Continue shopping</a></div>');
  const saved = c.items.reduce((n, i) => n + (i.mrp - i.price) * i.qty, 0);
  view.innerHTML = `<div class="detail"><div class="box"><h2>Your cart</h2>${c.items.map((i, n) => `<div class="row">
      <div class="thumb">${picture(i)}</div><div style="flex:1;min-width:0"><b>${esc(i.brand)}</b><div>${esc(i.name)} (${esc(i.size)})</div>${price(i)}</div>
      <select data-n="${n}" aria-label="Quantity">${[...Array(11).keys()].map(q =>
        `<option value="${q}" ${q === i.qty ? "selected" : ""}>${q || "Remove"}</option>`).join("")}</select></div>`).join("")}</div>
    <form class="box" id="checkout"><h2>Delivery address</h2><p class="muted">Demo only, so use a made-up address.</p>
    <div class="fields"><input id="a1" placeholder="House no. and street" required minlength="5">
    <input id="a2" placeholder="City and state" required minlength="3">
    <input id="a3" placeholder="6-digit PIN code" required pattern="[1-9][0-9]{5}" maxlength="6" inputmode="numeric"></div>
    <h3>Price details</h3><p>Items: ${money(c.total)}<br>Delivery: ${fee(c.items) ? money(40) : "Free"}<br>
    ${c.discount ? `<span class="off">New customer 30% off: −${money(c.discount)}</span><br>` : ""}
    <b>Amount to pay: ${money(c.total - c.discount + fee(c.items))}</b><br><span class="off">You save ${money(saved)}</span></p>
    <button id="order">Continue to payment</button>
    <div id="payment" hidden><h3>Choose a payment method</h3><fieldset class="pay" aria-label="Payment method">
      ${PAYMENTS.map(m => `<label><input type="radio" name="pay" value="${m}"> ${m}</label>`).join("")}</fieldset>
      <div class="fields" id="cardbox" hidden><input id="card" placeholder="16-digit made-up card number" aria-label="Made-up card number" inputmode="numeric" maxlength="19" autocomplete="off">
      <div class="muted">Demo only: type any made-up 16 digits, not your real card number.</div></div>
      <p class="muted">Demo store: no money is taken.</p>
      <button type="button" id="confirm">Confirm order</button></div></form></div>`;
  view.querySelectorAll("[data-n]").forEach(s => (s.onchange = () => {
    const i = c.items[s.dataset.n];
    api("cart", { id: i.id, size: i.size, qty: Number(s.value) }).then(cart);
  }));
  document.getElementById("checkout").onsubmit = e => {
    e.preventDefault();
    document.getElementById("payment").hidden = false;
    document.getElementById("order").hidden = true;
    document.getElementById("payment").scrollIntoView({ behavior: "smooth" });
  };
  view.querySelectorAll("[name=pay]").forEach(r => (r.onchange = () => {
    document.getElementById("cardbox").hidden = !r.value.endsWith("card");
    document.getElementById("card").value = "";
  }));
  document.getElementById("confirm").onclick = () => {
    const form = document.getElementById("checkout");
    if (!form.reportValidity()) return;
    const v = id => document.getElementById(id).value.trim();
    const payment = view.querySelector("[name=pay]:checked")?.value;
    const card = v("card").replace(/\s/g, "");
    api("order", { address: `${v("a1")}, ${v("a2")} - ${v("a3")}`, payment, card })
      .then(r => { toast("Order #" + r.order_id + " confirmed"); location.hash = "#orders"; })
      .catch(err => toast(err.message));
  };
}


async function orders() {
  const d = await api("orders");
  view.innerHTML = `<h2>Your orders</h2>${d.orders.map(o => `<div class="box" style="margin-bottom:12px">
    <b>Order #${o.id}</b> · ${money(o.total - (o.discount || 0) + fee(o.items))} · ${new Date(o.created * 1000).toLocaleDateString("en-IN")}
    <div class="muted">Payment: ${esc(o.payment || "Cash on delivery")}</div>
    ${o.items.map(i => `<div class="row"><div class="thumb">${picture(i)}</div><div style="flex:1">${esc(i.name)} (${esc(i.size)}) × ${i.qty}</div></div>`).join("")}
    ${o.status ? `<p><b>${esc(o.status)}</b>${o.reason ? `: ${esc(o.reason)}` : ""}</p>`
      : `<ol class="track">${["Ordered", "Packed", "Shipped", "Delivered"].map((step, n) => `<li class="${n === 0 || o.delivered ? "done" : ""}">${step}</li>`).join("")}</ol>`}
    <div class="tabs">${canCancel(o) ? `<button class="plain" data-do="cancel" data-id="${o.id}">Cancel order</button>
      <button class="link" style="color:#123c37" data-do="deliver" data-id="${o.id}">Demo: mark as delivered</button>` : ""}
    ${canReturn(o) ? `<select id="why${o.id}" aria-label="Reason for return"><option>Wrong size</option><option>Damaged item</option><option>Not as shown</option><option>Changed my mind</option></select>
      <button class="plain" data-do="return" data-id="${o.id}">Return order</button>` : ""}</div>
    <div class="muted">${esc(o.address)} · Demo order, nothing will be shipped.</div></div>`).join("") || "<p>No orders yet.</p>"}`;
  view.querySelectorAll("[data-do]").forEach(btn => (btn.onclick = () => {
    const id = Number(btn.dataset.id), what = btn.dataset.do;
    // Ask with a second click before cancelling or returning.
    if (what !== "deliver" && !btn.dataset.sure) { btn.dataset.sure = 1; btn.textContent = what === "cancel" ? "Tap again to cancel" : "Tap again to return"; return; }
    api(what, { id, reason: document.getElementById("why" + id)?.value }).then(orders).catch(err => toast(err.message));
  }));
}

async function webPhotos(query, simpler, page = 1) {
  const area = document.getElementById("web");
  if (!area || area.dataset.q !== query) return;
  const note = document.getElementById("webnote"), more = document.getElementById("webmore");
  more.hidden = true;
  note.textContent = "Loading photos…";
  const get = async q => {
    const res = await fetch("https://api.openverse.org/v1/images/?" + new URLSearchParams({ q, page, page_size: 20, license_type: "commercial" }));
    if (!res.ok) throw new Error(res.status);
    return res.json();
  };
  try {
    let used = query, d = await get(used);
    if (page === 1 && !d.results.length && simpler && simpler !== query) d = await get((used = simpler));
    if (!area.isConnected || area.dataset.q !== query) return;
    area.insertAdjacentHTML("beforeend", d.results.map(r => {
      const link = /^https?:/.test(r.foreign_landing_url) ? r.foreign_landing_url : "https://openverse.org";
      return `<a class="card" href="${esc(link)}" target="_blank" rel="noopener noreferrer">
        <img class="photo" src="${esc(r.thumbnail || r.url)}" alt="${esc(r.title || query)}" loading="lazy" onerror="this.closest('a').remove()">
        <div class="muted">${esc(r.title || "Photo")}<br>by ${esc(r.creator || "unknown")} · CC ${esc(String(r.license).toUpperCase())} ${esc(r.license_version || "")}</div></a>`;
    }).join(""));
    note.textContent = area.children.length ? "Photos for ideas only. These are not items for sale." : "No web photos found. Try simpler words, such as “red dress”.";
    more.hidden = !(d.results.length && page < Math.min(d.page_count, 12));
    more.onclick = () => webPhotos(query, simpler, page + 1);
    if (used !== query) note.textContent += ` Showing photos for “${used}”.`;
  } catch {
    note.textContent = "Web photos could not load. Check your internet, or wait a while: the free service limits how often you can search.";
  }
}

function route() {
  if (bar.hidden) return;
  const [page, ...rest] = location.hash.slice(1).split("/");
  const arg = rest.join("/");
  const action = page === "product" ? product(arg) : page === "search" ? results(decodeURIComponent(arg))
    : page === "cart" ? cart() : page === "wishlist" ? wishlist() : page === "orders" ? orders() : home();
  action.then(() => scrollTo(0, 0)).catch(e => toast(e.message));
}

async function start() {
  try {
    const me = await api("me");
    bar.hidden = false;
    document.getElementById("who").textContent = "Hi, " + me.name;
    route();
    loadPhotos();
  } catch { showAuth("login"); }
}

document.getElementById("search").onsubmit = e => {
  e.preventDefault();
  const q = document.getElementById("q").value.trim();
  if (!q) return;
  const next = "#search/" + encodeURIComponent(q);
  location.hash === next ? route() : (location.hash = next);
};
document.getElementById("logout").onclick = async () => { await api("logout", {}); showAuth("login"); };
addEventListener("hashchange", route);
start();
