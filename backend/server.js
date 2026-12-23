const http = require("http"), fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const root = path.join(__dirname, "..");
const { PRODUCTS, CATS, COLORS, PAYMENTS, canCancel, canReturn } = vm.runInNewContext(
  fs.readFileSync(path.join(root, "shared/catalog.js"), "utf8") + ";({ PRODUCTS, CATS, COLORS, PAYMENTS, canCancel, canReturn })");

// On serverless platforms (read-only app directory), write to ephemeral /tmp storage.
const DB = process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
  ? "/tmp/stylemind-data.json"
  : path.join(__dirname, "data.json");
const loadDb = () => {
  try {
    const parsed = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, "utf8")) : {};
    return { users: parsed.users || {}, sessions: parsed.sessions || {}, pendings: parsed.pendings || {} };
  } catch {
    return { users: {}, sessions: {}, pendings: {} };
  }
};
const db = loadDb();
const save = () => fs.writeFileSync(DB, JSON.stringify(db));
const pendings = db.pendings;

function parse(text) {
  const t = text.toLowerCase().replace(/-/g, " ").replace(/t ?shirt/g, "tshirt").replace("gray", "grey")
    .replace("vneck", "v neck").replace("aline", "a line");
  const found = {}, max = t.match(/(?:under|below|less than|within)\s*(?:rs\.?|₹)?\s*(\d+)/);
  if (max) found.max_price = +max[1];
  const has = w => new RegExp(`\\b(${w})\\b`).test(t);
  const color = COLORS.find(has); if (color) found.color = color;
  for (const [key, i] of [["style", 0], ["fabric", 1]]) {
    const hit = Object.values(CATS).flatMap(c => c[i]).find(has); if (hit) found[key] = hit;
  }
  const cat = Object.keys(CATS).find(k => has(CATS[k][3])); if (cat) found.category = cat;
  return found;
}

function recommend(u) {
  const taste = {};
  let total = 0;
  u.events.slice(-100).reverse().forEach((e, age) => {
    const w = e.w / (1 + age * 0.05);
    for (const k of ["category", "color", "style", "fabric"]) if (e.f[k]) {
      taste[k + e.f[k]] = (taste[k + e.f[k]] || 0) + w; total += w;
    }
  });
  const weight = { category: 1, color: 1.5, style: 1.3, fabric: 0.5 };
  const score = p => Object.entries(weight).reduce((n, [k, m]) => n + (taste[k + p[k]] || 0) * m, 0);
  return { personal: total > 0, picks: [...PRODUCTS].sort((a, b) => score(b) - score(a) || b.rating - a.rating).slice(0, 8) };
}


function api(path, data, token) {
  const [name, query] = path.split("?");
  const q = new URLSearchParams(query);
  if (name === "request-otp") {
    data = data || {};
    if (!/^[6-9]\d{9}$/.test(data.mobile)) throw new Error("Enter a valid 10-digit mobile number");
    const exists = db.users[data.mobile];
    if (data.purpose === "signup" && exists) throw new Error("This number is already registered. Please log in.");
    if (data.purpose === "signup" && (data.name || "").trim().length < 2) throw new Error("Enter your name");
    if (data.purpose === "login" && !exists) throw new Error("No account found. Please sign up.");
    const pending = pendings[data.mobile] = { ...data, code: String(Math.floor(100000 + Math.random() * 900000)), tries: 0, until: Date.now() + 300000 };
    save();
    return { demo_otp: pending.code };
  }
  if (name === "verify-otp") {
    const pending = pendings[data.mobile];
    if (!pending || Date.now() > pending.until || pending.tries >= 5) throw new Error("OTP expired. Request a new one.");
    const right = data.otp === pending.code;
    if (!right) { pending.tries++; throw new Error("Wrong OTP"); }
    if (pending.purpose === "signup") db.users[pending.mobile] = { name: pending.name.trim(), events: [], cart: [], orders: [] };
    const t = crypto.randomUUID();
    db.sessions[t] = pending.mobile; delete pendings[data.mobile]; save(); return { token: t };
  }
  if (name === "logout") { delete db.sessions[token]; save(); return {}; }
  const u = db.users[db.sessions[token]];
  if (!u) { throw Object.assign(new Error("Please log in first"), { status: 401 }); }
  const find = id => PRODUCTS.find(p => p.id === +id);
  const log = (w, f) => { u.events = [...u.events, { w, f }].slice(-100); save(); };
  const cartView = () => {
    const items = u.cart.map(i => ({ ...find(i.id), size: i.size, qty: i.qty }));
    const total = items.reduce((n, i) => n + i.price * i.qty, 0);
    const discount = u.orders.every(o => o.status === "Cancelled") ? Math.round(total * 0.3) : 0;
    return { items, total, discount };
  };
  if (name === "me") return { name: u.name };
  if (name === "home") {
    const r = recommend(u), cat = q.get("category");
    return { all: PRODUCTS, recommended: r.picks, personal: r.personal, categories: [...new Set(PRODUCTS.map(p => p.category))],
      products: PRODUCTS.filter(p => !cat || p.category === cat).sort((a, b) => b.rating - a.rating) };
  }
  if (name === "search") {
    const want = parse(q.get("q") || ""), asked = ["color", "style", "fabric"].filter(k => want[k]);
    if (!Object.keys(want).length) return { products: [], understood: want };
    log(1, want);
    const score = p => (p.color === want.color) * 4 + (p.style === want.style) * 3 + (p.fabric === want.fabric);
    const list = PRODUCTS.filter(p => (!want.category || p.category === want.category) &&
      (!want.max_price || p.price <= want.max_price) && (!asked.length || score(p) > 0));
    return { understood: want, products: list.sort((a, b) => score(b) - score(a) || b.rating - a.rating).slice(0, 24) };
  }
  if (name === "product") {
    const p = find(q.get("id"));
    if (!p) throw new Error("Product not found");
    log(1, p);
    const near = x => (x.color === p.color) * 2 + (x.style === p.style) * 2;
    return { product: p, similar: PRODUCTS.filter(x => x.id !== p.id && x.category === p.category)
      .sort((a, b) => near(b) - near(a) || b.rating - a.rating).slice(0, 4) };
  }
  if (name === "like") {
    u.likes = u.likes || [];
    const on = !u.likes.includes(data.id);
    u.likes = on ? [...u.likes, data.id] : u.likes.filter(x => x !== data.id);
    on ? log(3, find(data.id)) : save();
    return { on };
  }
  if (name === "wishlist") return { products: (u.likes || []).map(find) };
  if (name === "cart") {
    if (data) {
      if (!find(data.id) || !Number.isInteger(data.qty) || data.qty < 0 || data.qty > 10) throw new Error("Invalid cart item");
      u.cart = u.cart.filter(i => !(i.id === data.id && i.size === data.size));
      if (data.qty) { u.cart.push({ id: data.id, size: data.size, qty: data.qty }); log(4, find(data.id)); }
      save();
    }
    return cartView();
  }
  if (name === "order") {
    const address = ((data && data.address) || "").trim(), c = cartView();
    if (address.length < 10) throw new Error("Enter your full delivery address");
    if (!c.items.length) throw new Error("Your cart is empty");
    if (!PAYMENTS.includes(data.payment)) throw new Error("Choose a payment method");
    const byCard = data.payment.endsWith("card");
    if (byCard && !/^\d{16}$/.test(data.card)) throw new Error("Enter any 16-digit made-up card number");
    const order = { id: u.orders.length + 1, total: c.total, created: Date.now() / 1000, address, items: c.items, discount: c.discount, payment: byCard ? `${data.payment} ending ${data.card.slice(-4)}` : data.payment };
    u.orders.unshift(order); c.items.forEach(i => log(5, i)); u.cart = []; save();
    return { order_id: order.id };
  }
  if (name === "cancel" || name === "return" || name === "deliver") {
    const o = u.orders.find(x => x.id === data.id);
    if (!o) throw new Error("Order not found");
    if (name === "cancel" && canCancel(o)) o.status = "Cancelled";
    else if (name === "deliver" && !o.status && !o.delivered) o.delivered = Date.now() / 1000;
    else if (name === "return" && canReturn(o)) { o.status = "Return requested"; o.reason = data.reason; }
    else throw new Error("This is no longer possible for this order");
    save(); return {};
  }
  return { orders: u.orders };
}


const FILES = { "/": "frontend/index.html", "/style.css": "frontend/style.css", "/app.js": "frontend/app.js", "/catalog.js": "shared/catalog.js" };
const TYPES = { html: "text/html", css: "text/css", js: "text/javascript" };

function handler(req, res) {
  const url = req.url;
  if (!url.startsWith("/api/")) {
    const file = FILES[url.split("?")[0]];
    if (!file) return res.writeHead(404).end("Not found");
    res.writeHead(200, { "Content-Type": TYPES[file.split(".").pop()] + "; charset=utf-8" });
    return res.end(fs.readFileSync(path.join(root, file)));
  }
  const respond = data => {
    let status = 200, out;
    try {
      out = api(url.slice(5), data, req.headers.authorization);
    } catch (e) { status = e.status || 400; out = { error: e.message }; }
    res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(out));
  };
  if (req.body !== undefined) {
    let data;
    try {
      const body = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : req.body;
      data = req.method === "POST"
        ? (typeof body === "string" ? JSON.parse(body || "{}") : body)
        : undefined;
    } catch (e) {
      return res.writeHead(400, { "Content-Type": "application/json" }).end(JSON.stringify({ error: e.message }));
    }
    return respond(data);
  }
  let raw = "";
  req.on("data", c => { raw += c; if (raw.length > 1e5) req.destroy(); });
  req.on("end", () => {
    let data;
    try {
      data = req.method === "POST" ? JSON.parse(raw || "{}") : undefined;
    } catch (e) {
      return res.writeHead(400, { "Content-Type": "application/json" }).end(JSON.stringify({ error: e.message }));
    }
    respond(data);
  });
}

if (require.main === module) {
  http.createServer(handler).listen(process.env.PORT || 3000, () => console.log("Open http://localhost:" + (process.env.PORT || 3000)));
}

module.exports = handler;

