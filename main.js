"use strict";
const $ = (q) => document.querySelector(q),
  modal = $("dialog"),
  fee = 80,
  email = "natoreecommerce@gmail.com";
const paths = {
  menu: "M2 5H22M2 12H22M2 19H22",
  home: "M3 10L12 2L21 10V22H15V15H9V22H3Z",
  search: "M20 20L16 16M18 10.5a7.5 7.5 0 1 1-15 0a7.5 7.5 0 1 1 15 0",
  heart: "M12 21L3 12C-2 5 7 0 12 6C17 0 26 5 21 12Z",
  account: "M4 21C4 12 20 12 20 21M16 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0",
  bag: "M4 7H20L22 21H2ZM8 10V6a4 4 0 0 1 8 0V10",
  cart: "M1 3H4L7 16H19L22 7H6M10 20a1 1 0 1 1-2 0a1 1 0 1 1 2 0M19 20a1 1 0 1 1-2 0a1 1 0 1 1 2 0",
  grid: "M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z",
  tee: "M8 3L2 6L1 11L6 13V22H18V13L23 11L22 6L16 3Q12 9 8 3ZM6 10V13M18 10V13",
  baby: "M4 9C6 1 18 1 20 9Q24 10 21 14L20 14C18 23 6 23 4 14Q0 12 4 9ZM10 4Q9 9 14 7M9 11v1M15 11v1M10 15Q12 17 14 15",
  dress:
    "M8 2L7 7L10 10Q6 14 4 21Q12 23 20 21Q18 14 14 10L17 7L16 2Q12 7 8 2ZM10 10H14",
  sweater:
    "M9 2L5 4L1 18L5 19L7 12V22H17V12L19 19L23 18L19 4L15 2Q12 7 9 2ZM7 19H17",
  close: "M5 5L19 19M19 5L5 19",
  arrow: "M3 12H21M15 6L21 12L15 18",
};
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  paths[k] +
  '"/></svg>';
document
  .querySelectorAll("[data-icon]")
  .forEach((b) => (b.innerHTML = icon(b.dataset.icon)));
const money = (v) => "৳" + v.toLocaleString("en-US"),
  product = (id) => products.find((p) => p.id === id),
  pic = (n) => "assets/" + n + ".webp",
  photo = (p) =>
    '<img loading="lazy" src="' + pic(p.photo) + '" alt="' + p.name + '">',
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("kh-" + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(k, v) {
  try {
    localStorage.setItem("kh-" + k, JSON.stringify(v));
  } catch {}
}
let cart = read("bag", []),
  wish = read("wish", []),
  historyList = read("orders", []),
  category = "All Products",
  query = "",
  slide = 0,
  qty = 1,
  size = "",
  current,
  pending = false,
  orderRef = "";
const featured = [
  "bd-1",
  "ts-1",
  "wd-2",
  "wd-4",
  "bd-2",
  "ts-3",
  "bd-3",
  "bd-4",
];
const tabs = [
  "All Products",
  "Baby Dress",
  "T-Shirt",
  "Sweater",
  "Women Dress",
  "3 Piece",
  "Kurti",
];
const slides = [
  ["Kidswear &", "Casual Tees", 6, 10, "all"],
  ["Little", "Favourites", 7, 5, "Baby Dress"],
  ["Graphic", "T-Shirts", 12, 13, "T-Shirt"],
];
function hero() {
  const [a, b, x, y, action] = slides[slide];
  $("#hero").innerHTML =
    `<div class="art s${slide}"><img src="${pic(x)}" alt=""><div><img src="${pic(y)}" alt=""></div></div>
 <div class="copy"><small>Khadiza Collection</small><h1>${a}<br><span>${b}</span></h1><p>Comfort　 |　 Style　 |　 Everyday Wear</p><button class="solid" data-do="${action}">Shop Now ${icon("arrow")}</button></div>
 <button class="prev" data-do="prev" aria-label="Previous collection">‹</button><button class="next" data-do="next" aria-label="Next collection">›</button><div class="dots">${slides.map((_, i) => `<button data-slide="${i}" aria-label="Slide ${i + 1}" class="${slide === i ? "active" : ""}"></button>`).join("")}</div>`;
}
let touch;
$("#hero").ontouchstart = (e) => (touch = e.touches[0].clientX);
$("#hero").ontouchend = (e) => {
  let dx = e.changedTouches[0].clientX - touch;
  if (Math.abs(dx) > 50) {
    slide = (slide + (dx > 0 ? 2 : 1)) % 3;
    hero();
  }
};
$("#dock").innerHTML = ["Home", "Shop", "Cart", "Wish", "Account"]
  .map(
    (v, i) =>
      `<button data-do="${v.toLowerCase()}">${icon(["home", "grid", "cart", "heart", "account"][i])}${i === 3 ? "Wishlist" : v}</button>`,
  )
  .join("");
function sync() {
  save("bag", cart);
  save("wish", wish);
  document.querySelectorAll(".tools button,#dock button").forEach((b) => {
    const a = b.dataset.do,
      n =
        a === "cart"
          ? cart.reduce((v, t) => v + t.qty, 0)
          : a === "wish"
            ? wish.length
            : 0;
    b.querySelector("sup")?.remove();
    if (n) b.insertAdjacentHTML("beforeend", "<sup>" + n + "</sup>");
  });
  document
    .querySelectorAll("[data-like]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", wish.includes(b.dataset.like)),
    );
}
const price = (p) =>
  `<strong>${money(p.price)}</strong> <del>${money(p.old)}</del>`;
function render() {
  $("#categories").innerHTML = tabs
    .map(
      (v, i) =>
        `<button class="${category === v ? "active" : ""}" data-do="${v}">${icon(["tee", "baby", "tee", "sweater", "dress", "dress", "tee"][i])}${v}</button>`,
    )
    .join("");
  const all = category === tabs[0],
    list = featured
      .map(product)
      .concat(products.filter((p) => !featured.includes(p.id)))
      .filter(
        (p) =>
          (all || p.category === category) &&
          (p.name + " " + p.category)
            .toLowerCase()
            .includes(query.toLowerCase()),
      );
  $("#heading").textContent = query
    ? "Search results"
    : all
      ? "Featured Collection"
      : category;
  $("#results").innerHTML = query
    ? `<button data-do="all">${list.length} results for “${esc(query)}” ×</button>`
    : "";
  $("#grid").innerHTML = list
    .map(
      (p) =>
        `<article><button data-open="${p.id}" class="item"><div class="image">${photo(p)}</div><b>${p.name}</b>${price(p)}</button><span class="sale">−${Math.round(100 - (100 * p.price) / p.old)}%</span><button data-like="${p.id}" aria-label="Save ${p.name}">${icon("heart")}</button><button data-open="${p.id}" class="quick" aria-label="Choose size for ${p.name}">${icon("cart")}</button></article>`,
    )
    .join("");
  $("#more").innerHTML =
    all && !query ? "" : '<button data-do="all">View all products →</button>';
  sync();
}
function panel(title, body) {
  $("#panel").innerHTML =
    `<div class="row head"><h3>${title}</h3><button data-do="close" aria-label="Close">${icon("close")}</button></div>${body}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
const step = (n, i = "detail") =>
  `<div class="step"><button data-minus="${i}" aria-label="Decrease quantity">−</button><b>${n}</b><button data-plus="${i}" aria-label="Increase quantity">+</button></div>`;
function details(p) {
  current = p;
  size = "";
  qty = 1;
  panel(
    p.category,
    `<img class="large" src="${pic(p.photo)}" alt="${p.name}"><h3>${p.name}</h3>${price(p)}<p>${p.desc}</p><b>Choose size</b><div class="sizes">${["S", "M", "L", "XL"].map((s) => '<button data-size="' + s + '">' + s + "</button>").join("")}</div><div class="row">Quantity ${step(qty)}</div><p role="status"></p><button class="solid full" data-do="add">Add to cart</button><button class="full outline" data-do="buy">Buy now</button>`,
  );
}
const total = () => cart.reduce((n, t) => n + product(t.id).price * t.qty, 0);
function summary(edit) {
  return (
    cart
      .map((t, i) => {
        let p = product(t.id);
        return `<div class="line">${photo(p)}<div><b>${p.name}</b><p>Size ${t.size} · ${money(p.price)} × ${t.qty}</p>${edit ? step(t.qty, i) : ""}</div><div>${money(p.price * t.qty)}${edit ? '<button data-remove="' + i + '">Remove</button>' : ""}</div></div>`;
      })
      .join("") +
    `<p class="row">Subtotal <b>${money(total())}</b></p><p class="row">Delivery <b>${money(fee)}</b></p><div class="row">Total <strong>${money(total() + fee)}</strong></div>`
  );
}
const empty =
  '<button class="solid full" data-do="all">Browse products →</button>';
function bag() {
  sync();
  panel(
    "Shopping cart",
    cart.length
      ? summary(true) +
          '<button data-do="checkout" class="solid full">Checkout →</button><button data-do="close" class="full">Continue shopping</button>'
      : "<p>Your cart is empty.</p>" + empty,
  );
}
function matches(list, fav = false) {
  return (
    list
      .map(
        (p) =>
          `<div class="line"><button data-open="${p.id}">${photo(p)}</button><button data-open="${p.id}">${p.name}<br>${money(p.price)}</button>${fav ? '<button data-like="' + p.id + '">Remove</button>' : ""}</div>`,
      )
      .join("") || "<p>No products here yet.</p>" + empty
  );
}
const nameField =
  '<label>Full name<input name="Customer" autocomplete="name" maxlength="80" required></label>';
function checkout() {
  if (!cart.length) return bag();
  if (!orderRef) orderRef = "KH-" + Date.now().toString(36).toUpperCase();
  panel(
    "Checkout",
    summary(false) +
      `<p>Cash on delivery · Pay when your order arrives.</p><button data-do="cart"><u>Edit cart</u></button><form data-form="Order">${nameField}
 <label>Mobile number<input type="tel" name="Phone" required placeholder="01XXXXXXXXX" autocomplete="tel" maxlength="20"></label>
 <label>District<input name="District" autocomplete="address-level1" required maxlength="60"></label>
 <label>Area / Upazila<input name="Area" autocomplete="address-level2" maxlength="90" required></label>
 <label>Full delivery address<textarea name="Address" required maxlength="500" autocomplete="street-address" placeholder="House, road, village or landmark"></textarea></label>
 <label>Email (optional)<input type="email" autocomplete="email" name="email"></label>
 <label>Order notes (optional)<textarea name="Notes" maxlength="400"></textarea></label>
 <p role="status"></p><button class="solid full">Place order · ${money(total() + fee)}</button></form>`,
  );
}
const gallery = [7, 3, 8, 5, 2, 1, 4, 11, 0, 6, 10, 12, 13];
$("#photos").innerHTML = gallery
  .map(
    (n) =>
      `<button data-preview="${n}" aria-label="Enlarge image ${n + 1}"><img loading="lazy" src="${pic(n)}" alt=""></button>`,
  )
  .join("");
function preview(n) {
  let i = gallery.indexOf(n);
  panel(
    "Style Gallery",
    `<img class="large" src="${pic(n)}" alt="Gallery item ${i + 1}"><div class="row"><button data-preview="${gallery[(i + gallery.length - 1) % gallery.length]}">← Previous</button><button data-preview="${gallery[(i + 1) % gallery.length]}">Next →</button></div>` +
      matches(
        products.filter((p) => p.photo === n).length
          ? products.filter((p) => p.photo === n)
          : products.filter((p) => p.category === "T-Shirt"),
      ),
  );
}
function choose(v, q = "") {
  modal.close();
  query = q;
  category = v;
  render();
  $("#shop").scrollIntoView();
}
modal.oncancel = (e) => {
  if (pending) e.preventDefault();
};
modal.onclick = (e) => {
  if (e.target === modal && !pending) modal.close();
};
document.addEventListener("click", (e) => {
  if (e.target.closest("dialog a")) modal.close();
  const button = e.target.closest("button");
  if (!button || pending) return;
  const d = button.dataset,
    a = d.do;
  if (d.open) return details(product(d.open));
  if (d.like) {
    wish = wish.includes(d.like)
      ? wish.filter((id) => id !== d.like)
      : wish.concat(d.like);
    sync();
    if (modal.open) actions.wish();
    return;
  }
  if (d.preview) return preview(+d.preview);
  if (d.slide || a === "prev" || a === "next") {
    slide = d.slide ? +d.slide : (slide + (a === "prev" ? 2 : 1)) % 3;
    return hero();
  }
  if (d.size) {
    size = d.size;
    document
      .querySelectorAll("[data-size]")
      .forEach((b) => b.classList.toggle("active", b === button));
    $("#panel [role=status]").textContent = "";
    return;
  }
  if (d.remove) {
    cart.splice(+d.remove, 1);
    orderRef = "";
    return bag();
  }
  if (d.plus || d.minus) {
    let i = d.plus || d.minus,
      adjust = (n) => Math.min(99, Math.max(1, n + (d.plus ? 1 : -1)));
    if (i === "detail") {
      $(".step b").textContent = qty = adjust(qty);
      return;
    }
    cart[i].qty = adjust(cart[i].qty);
    orderRef = "";
    let scroll = modal.scrollTop;
    bag();
    modal.scrollTop = scroll;
    return;
  }
  if (a === "add" || a === "buy") {
    const line = cart.find((t) => t.id === current.id && t.size === size);
    if (!size || (line?.qty || 0) + qty > 99) {
      $("#panel [role=status]").textContent = !size
        ? "Select a size first."
        : "Maximum 99 per size.";
      return;
    }
    if (line) line.qty += qty;
    else cart.push({ id: current.id, size, qty });
    orderRef = "";
    sync();
    return a === "add" ? bag() : checkout();
  }
  if (tabs.includes(a)) return choose(a);
  const actionsLocal = actions[a];
  if (actionsLocal) actionsLocal();
});
const actions = {
  close: () => modal.close(),
  home: () => {
    modal.close();
    window.scrollTo(0, 0);
  },
  all: () => choose(tabs[0]),
  shop: () => choose(tabs[0]),
  featured: () => choose(tabs[0]),
  cart: bag,
  checkout,
  wish: () => panel("Wishlist", matches(wish.map(product), true)),
  account: () =>
    panel(
      "My orders",
      "<p>Orders submitted on this device</p>" +
        historyList
          .map(
            (h) =>
              '<div class="line">' +
              esc(h.ref) +
              " · " +
              esc(h.date) +
              " · " +
              money(+h.total) +
              "</div>",
          )
          .join("") +
        empty,
    ),
  menu: () =>
    panel(
      "Menu",
      '<div class="menu"><button data-do="home">Home</button>' +
        tabs
          .map((t) => '<button data-do="' + t + '">' + t + "</button>")
          .join("") +
        '<a href="#gallery">Gallery</a><a href="#about">About</a><button data-do="contact">Contact</button></div>',
    ),
  contact: () =>
    panel(
      "Contact us",
      `<p><a href="tel:+8801329037971">01329 037971</a><br><a href="mailto:${email}">${email}</a></p><form data-form="Contact">${nameField}<label>Email<input required name="email" type="email"></label><label>Message<textarea required maxlength="1500" name="Message"></textarea></label><button class="solid full">Send message</button><p role="status"></p></form>`,
    ),
  search: () => {
    panel(
      "Search products",
      '<form id="find"><input type="search" aria-label="Search products" placeholder="Try T-shirt or frock"><button class="solid full">See results</button></form><div id="hits"></div>',
    );
    const field = $("#find input");
    field.focus();
    field.oninput = () =>
      ($("#hits").innerHTML = matches(
        products.filter((p) =>
          (p.name + " " + p.category)
            .toLowerCase()
            .includes(field.value.trim().toLowerCase()),
        ),
      ));
    field.oninput();
  },
};
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  if (form.id === "find")
    return choose(tabs[0], form.querySelector("input").value.trim());
  if (pending) return;
  const type = form.dataset.form,
    isOrder = type === "Order",
    status = form.querySelector("[role=status]"),
    btn = form.querySelector("button");
  for (const el of form.querySelectorAll("input,textarea")) {
    el.value = el.value.trim();
    if (el.required && !el.value) {
      el.reportValidity();
      return;
    }
  }
  const body = Object.fromEntries(new FormData(form));
  if (isOrder) {
    body.Phone = body.Phone.replace(/[০-৯]/g, (c) =>
      "০১২৩৪৫৬৭৮৯".indexOf(c),
    ).replace(/[\s-]/g, "");
    if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(body.Phone)) {
      status.textContent = "Enter a valid Bangladesh mobile number.";
      form.elements.Phone.focus();
      return;
    }
    Object.assign(body, {
      Reference: orderRef,
      Payment: "Cash on delivery",
      Subtotal: money(total()),
      Delivery: money(fee),
      Total: money(total() + fee),
    });
    cart.forEach((t, i) => {
      const p = product(t.id);
      body["Item " + (i + 1)] =
        p.id +
        " | " +
        p.name +
        " | Size " +
        t.size +
        " | " +
        t.qty +
        " × " +
        money(p.price) +
        " = " +
        money(t.qty * p.price);
    });
  }
  Object.assign(body, {
    _subject: "Khadiza " + type + (isOrder ? " " + orderRef : ""),
    _template: "table",
    _captcha: "false",
  });
  pending = true;
  btn.disabled = true;
  status.textContent = "Sending…";
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch("https://formsubmit.co/ajax/" + email, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = await response.json();
    if (
      !response.ok ||
      String(data.success) !== "true" ||
      /activat|confirm your email/i.test(data.message || "")
    )
      throw Error();
    if (isOrder) {
      historyList.unshift({
        ref: orderRef,
        total: total() + fee,
        date: new Date().toLocaleDateString("en-GB"),
      });
      save("orders", historyList.slice(0, 30));
      cart = [];
      sync();
      panel(
        "Order successfully placed",
        `<p>Reference ${orderRef}</p><p>Pay ${money(historyList[0].total)} on delivery.</p>` +
          empty,
      );
      orderRef = "";
    } else {
      form.reset();
      status.textContent = "Request sent successfully.";
    }
  } catch {
    status.textContent = isOrder
      ? "Order failed. Please try again."
      : "Failed to send. Please try again.";
  } finally {
    clearTimeout(timer);
    pending = false;
    btn.disabled = false;
  }
});
hero();
render();
