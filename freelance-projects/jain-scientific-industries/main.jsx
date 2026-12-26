import React, { useEffect, useState, useRef } from "react";
import {
  BookOpen,
  ShoppingCart,
  Heart,
  UserRound,
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  X,
  Menu,
  School,
  Factory,
  Scale,
  Plus,
  Minus,
  Trash2,
  Download,
  ClipboardList,
  Grid2x2,
  PackageOpen,
  BookMarked,
  Printer,
  RotateCcw,
  LibraryBig,
  List,
} from "lucide-react";
import { createRoot } from "react-dom/client";
import {
  catalogue,
  byCode,
  advance,
  titles,
  brands,
  searchCatalogue,
  defaultFilters,
} from "./catalogue.js";
import "./store.css";
// Bundle each illustration once, even when used by multiple cards.
const illustrations = import.meta.glob("./media/c?.webp", {
  eager: true,
  import: "default",
});
function illustration(i) {
  return illustrations["./media/c" + i + ".webp"];
}
const featured = catalogue.slice(0, 8);
const counts = titles.map(
  (_, i) => catalogue.filter((p) => p.category === i).length,
);
const sources = brands.map((name, i) => ({
  name,
  count: catalogue.filter((p) => p.brand === i).length,
}));
const storageKey = "jsi-portfolio-v1";
const money = (v) =>
  v
    ? "₹" + Number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 })
    : "On request";
const fmt = (v) => v.toLocaleString("en-IN");
const displayName = (r) => r.name;
function Logo({ light = false }) {
  return (
    <span className={"logo " + (light ? "light" : "")}>
      <svg viewBox="0 0 46 48" fill="none" aria-hidden="true">
        <path
          d="M24 3 42 13V34L24 45 5 34V13Z"
          stroke="currentColor"
          strokeWidth="3.7"
          strokeLinejoin="round"
        />
        <path
          d="M18 12H30M20.5 13V23L14 33H33L27 23V13"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path d="M14 34 19 26Q25 30 29 26L34 34Z" fill="currentColor" />
        <circle
          cx="8"
          cy="32"
          r="5"
          fill="#20c6dc"
          stroke={light ? "#10244a" : "white"}
          strokeWidth="2"
        />
      </svg>
      <span>
        Jain Scientific<small>INDUSTRIES</small>
      </span>
    </span>
  );
}
function Cover() {
  return (
    <div className="jacket" aria-hidden="true">
      <Logo light />
      <div>
        Scientific
        <br />
        Catalogue
      </div>
      <em>2026 – 27</em>
    </div>
  );
}
function Hardcover({ open }) {
  return (
    <div className="bookstage">
      <button
        aria-label="Open the 3D catalogue"
        className="hardcover"
        onClick={open}
      >
        <span className="backboard" />
        <span className="ribbon" />
        <span className="bottomedge" />
        <span className="foreedge" />
        <span className="spine">
          <b>JAIN SCIENTIFIC INDUSTRIES</b>
          <span>2026 – 27</span>
        </span>
        <Cover />
      </button>
      <button className="hint" onClick={open}>
        <svg viewBox="0 0 75 44">
          <path
            d="M3 4Q21 39 70 34M54 23L71 34 55 41"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Click to open
      </button>
    </div>
  );
}
function Art({ p, book }) {
  return (
    <div className="art illustration">
      <img
        src={illustration(p.category)}
        alt={titles[p.category] + " illustration"}
      />
      {!book && <small>Category illustration</small>}
    </div>
  );
}
function Icon({ name, children, onClick, count, className = "", active }) {
  return (
    <button
      className={"icon " + className + (active ? " selected" : "")}
      onClick={onClick}
      title={name}
      aria-label={name}
    >
      {children}
      {count != null && <b>{count}</b>}
    </button>
  );
}
function Select({ value, options, change, label }) {
  return (
    <label className="select">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </label>
  );
}
function Stepper({ v, change }) {
  return (
    <span className="step">
      <button
        aria-label="Decrease quantity"
        onClick={() => change(Math.max(1, v - 1))}
      >
        <Minus />
      </button>
      <input
        aria-label="Quantity"
        type="number"
        min="1"
        max="999999"
        value={v || ""}
        onBlur={() => change(v || 1)}
        onChange={(e) =>
          change(Math.max(0, Math.min(999999, Math.floor(+e.target.value))))
        }
      />
      <button
        aria-label="Increase quantity"
        onClick={() => change(Math.min(v + 1, 999999))}
      >
        <Plus />
      </button>
    </span>
  );
}
function exportText(name, lines) {
  const url = URL.createObjectURL(
    new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function details(p) {
  return [
    ["Sample supplier", brands[p.brand]],
    ["Reference", p.code],
    ["Category", titles[p.category]],
  ];
}
function saveSpec(p) {
  exportText(p.code, [
    p.name,
    "",
    ...details(p).map((d) => d.join("  ·  ")),
    "",
    "Sample record for the portfolio demonstration only.",
  ]);
}
function useNarrow() {
  const [mobile, set] = useState(false);
  useEffect(() => {
    const m = matchMedia("(max-width:760px)"),
      update = () => set(m.matches);
    update();
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, []);
  return mobile;
}
function Store() {
  const [modal, setModal] = useState(""),
    [menu, setMenu] = useState(""),
    [product, view] = useState(null),
    [quantity, setQty] = useState(1),
    [cart, setCart] = useState([]),
    [wish, setWish] = useState([]),
    [compare, setCompare] = useState([]),
    [ready, isReady] = useState(false),
    [notice, toast] = useState(""),
    [base, setBase] = useState(defaultFilters),
    [storeMode, setMode] = useState("Featured"),
    [search, setSearch] = useState(""),
    [toc, toggle] = useState(false),
    [turn, flip] = useState(""),
    [order, track] = useState(null),
    [note, setNote] = useState(""),
    [previous, back] = useState(""),
    [active, setActive] = useState("Home"),
    [orders, setOrders] = useState([]);
  const timer = useRef(null),
    scrollTime = useRef(0),
    touch = useRef(0),
    searchBox = useRef(null),
    dialog = useRef(null);
  const orderData = orders.find((o) => o.id === order);
  const mobile = useNarrow(),
    size = modal === "reader" ? (mobile ? 4 : 8) : 12;
  const shopMode = storeMode === "All products";
  const show = (m) => {
    setMenu("");
    setModal(m);
    if (m === "reader") toggle(false);
  };
  const notify = (s) => {
    toast(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => toast(""), 3200);
  };
  const count = cart.reduce((t, l) => t + l.qty, 0);
  const result = searchCatalogue(
    modal === "search" ? { q: search } : base,
    size,
  );
  function request() {
    if (!cart.length && !note.trim()) return;
    const now = Date.now();
    const entry = {
      id: "RFQ-" + String(orders.length + 1).padStart(3, "0"),
      note,
      lines: cart,
      stage: "Submitted",
      updated: now,
    };
    setOrders([entry, ...orders]);
    track(entry.id);
    setCart([]);
    setNote("");
    show("tracking");
  }
  function changeStage(stage, amount) {
    try {
      const next = advance(orderData, stage, amount);
      setOrders(orders.map((o) => (o.id === next.id ? next : o)));
    } catch (e) {
      notify(e.message);
    }
  }
  function reset() {
    setOrders([]);
    setCart([]);
    setWish([]);
    setCompare([]);
    setNote("");
    track(null);
    show("");
    notify("Sample session cleared");
  }
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(storageKey) || "{}");
      setCart(v.cart || []);
      setCompare(v.compare || []);
      setWish(v.wish || []);
      setNote(v.note || "");
      setOrders(v.orders || []);
    } catch {}
    isReady(true);
    const route = () => {
      const p = byCode.get(location.hash.slice(1));
      if (p) inspect(p, true);
      else {
        setModal("");
        view(null);
      }
    };
    route();
    const scroll = () =>
      setActive(
        window.scrollY < 380
          ? "Home"
          : (document.getElementById("institutions")?.getBoundingClientRect()
                .top || 9999) < 160
            ? "Institutions"
            : "Products",
      );
    window.addEventListener("popstate", route);
    window.addEventListener("scroll", scroll);
    return () => {
      window.removeEventListener("popstate", route);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ wish, compare, cart, note, orders }),
        );
      } catch {}
  }, [ready, wish, compare, cart, note, orders]);
  function close() {
    if (modal === "detail") {
      if (location.hash)
        history.replaceState(null, "", location.href.split("#")[0]);
      document.title = "Jain Scientific Industries | Catalogue demo";
      view(null);
      show(previous);
      return;
    }
    if (modal === "tracking") {
      show("account");
      return;
    }
    if (modal === "quote") {
      show(cart.length ? "cart" : "");
      return;
    }
    show("");
  }
  useEffect(() => {
    document.body.style.overflow = modal ? "hidden" : "";
    if (modal === "search") setTimeout(() => searchBox.current?.focus(), 100);
    if (dialog.current && !dialog.current.contains(document.activeElement)) {
      dialog.current.scrollTop = 0;
      dialog.current.focus();
    }
    const key = (e) => {
      if (e.key === "Escape") {
        if (toc && modal === "reader") toggle(false);
        else {
          setMenu("");
          if (modal) close();
        }
      }
      if (
        modal === "reader" &&
        !["INPUT", "SELECT"].includes(e.target.tagName)
      ) {
        if (e.key === "ArrowRight") turnPage(1);
        if (e.key === "ArrowLeft") turnPage(-1);
      }
      if (e.key === "Tab" && dialog.current) {
        const all = [
          ...dialog.current.querySelectorAll(
            "a,button:not([disabled]),input,textarea,select",
          ),
        ].filter((a) => a.getClientRects().length);
        if (e.shiftKey && document.activeElement === all[0]) {
          e.preventDefault();
          all.at(-1)?.focus();
        } else if (!e.shiftKey && document.activeElement === all.at(-1)) {
          e.preventDefault();
          all[0]?.focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [modal, previous, toc, base, mobile]);
  const jump = (id) => {
    show("");
    setTimeout(
      () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }),
      45,
    );
  };
  const filters = (patch) => setBase((b) => ({ ...b, page: 0, ...patch }));
  function shop(patch = {}) {
    setMode("All products");
    setBase({ ...defaultFilters, ...patch });
    jump("shop");
  }
  function reader(patch = {}) {
    toggle(false);
    setBase({ ...defaultFilters, ...patch });
    show("reader");
  }
  function inspect(p, noPush = false) {
    if (!p) return;
    if (!noPush) history.pushState({}, "", "#" + p.code);
    document.title =
      p.name + " | " + brands[p.brand] + " | Jain Scientific Industries";
    toggle(false);
    back(modal === "detail" ? previous : modal);
    view(p);
    setQty(1);
    show("detail");
  }
  function changeModal(m) {
    if (modal === "detail") {
      history.replaceState(null, "", location.href.split("#")[0]);
      document.title = "Jain Scientific Industries | Catalogue demo";
      view(null);
    }
    show(m);
  }
  function turnPage(dir) {
    if (turn || base.page + dir < 0 || (base.page + dir) * size >= result.count)
      return;
    flip(dir > 0 ? "next" : "prev");
    setTimeout(() => setBase((b) => ({ ...b, page: b.page + dir })), 200);
    setTimeout(() => flip(""), 610);
  }
  const has = (list, p) => list.some((x) => x.code === p.code);
  function toggleItem(p, list, fn) {
    if (!has(list, p) && fn === setCompare && list.length >= 4) {
      notify("Compare up to four products at once.");
      return;
    }
    fn(has(list, p) ? list.filter((x) => x.code !== p.code) : [...list, p]);
    notify(
      has(list, p)
        ? "Removed"
        : fn === setCompare
          ? "Added to comparison"
          : "Saved to wishlist",
    );
  }
  const add = (p, n = 1, open = false) => {
    setCart((lines) => {
      const found = lines.find((l) => l.p.code === p.code);
      return found
        ? lines.map((l) =>
            l === found ? { ...l, qty: Math.min(999999, l.qty + n) } : l,
          )
        : [...lines, { p, qty: n }];
    });
    if (open) changeModal("cart");
    else notify("Added to quote cart");
  };
  const headerSearch = () => {
    setSearch("");
    show("search");
  };
  const totalPages = Math.max(1, Math.ceil(result.count / size));
  const prevNext = (book = false) => (
    <div className="pagination">
      <button
        aria-label="Previous page"
        disabled={base.page <= 0}
        onClick={() =>
          book ? turnPage(-1) : (filters({ page: base.page - 1 }), jump("shop"))
        }
      >
        <ChevronLeft />
      </button>
      <input
        key={base.page}
        aria-label="Page number"
        type="number"
        min="1"
        max={totalPages}
        defaultValue={base.page + 1}
        onBlur={(e) => {
          const page = Math.max(
            0,
            Math.min(totalPages - 1, Math.trunc(+e.target.value) - 1),
          );
          if (page !== base.page) filters({ page });
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.target.blur();
        }}
      />
      <span>of {fmt(totalPages)}</span>
      <button
        aria-label="Next page"
        disabled={base.page >= totalPages - 1}
        onClick={() =>
          book ? turnPage(1) : (filters({ page: base.page + 1 }), jump("shop"))
        }
      >
        <ChevronRight />
      </button>
    </div>
  );
  const card = (p) => (
    <article className="product" key={p.code}>
      <button className="pic" onClick={() => inspect(p)} aria-label={p.name}>
        <Art p={p} />
      </button>
      <div className="heart">
        <Icon
          name="Save to wishlist"
          active={has(wish, p)}
          onClick={() => toggleItem(p, wish, setWish)}
        >
          <Heart />
        </Icon>
        <Icon
          name="Compare product"
          active={has(compare, p)}
          onClick={() => toggleItem(p, compare, setCompare)}
        >
          <Scale />
        </Icon>
      </div>
      <div className="info">
        <small>
          {brands[p.brand]} · {p.code}
        </small>
        <a
          href={"#" + p.code}
          onClick={(e) => {
            e.preventDefault();
            inspect(p);
          }}
        >
          {displayName(p)}
        </a>
        <div className="between">
          <b>{"On request"}</b>
          <Icon name="Add to quote cart" onClick={() => add(p)}>
            <Plus />
          </Icon>
        </div>
      </div>
    </article>
  );
  const searchRows = (items) =>
    items.map((p) => (
      <button className="hit" key={p.code} onClick={() => inspect(p)}>
        <Art p={p} book />
        <span>
          {p.name}
          <small>
            {brands[p.brand]} · {p.code}
          </small>
        </span>
        <ChevronRight />
      </button>
    ));
  const categoryList = () =>
    titles.map((c, i) => (
      <button key={c} onClick={() => shop({ cat: i })}>
        {c}
        <ChevronRight />
      </button>
    ));
  const brandList = () =>
    brands.map((c, i) => (
      <button key={c} onClick={() => shop({ brand: i })}>
        {c}
        <ChevronRight />
      </button>
    ));
  const quick = (p) => (
    <div className="row">
      <Icon
        name="Wishlist"
        active={has(wish, p)}
        onClick={() => toggleItem(p, wish, setWish)}
      >
        <Heart />
      </Icon>
      <Icon
        name="Compare"
        active={has(compare, p)}
        onClick={() => toggleItem(p, compare, setCompare)}
      >
        <Scale />
      </Icon>
    </div>
  );
  const heading = (title, extra) => (
    <div className="between panelhead">
      <h2>{title}</h2>
      {extra}
      <Icon name="Close" onClick={close}>
        <X />
      </Icon>
    </div>
  );
  const emptystate = (title, body) => (
    <div className="empty">
      <PackageOpen size={42} />
      <h3>{title}</h3>
      <p>{body}</p>
      <button className="btn" onClick={() => shop()}>
        Explore products
      </button>
    </div>
  );
  return (
    <>
      <header>
        <div className="wrap top">
          <button
            onClick={() => jump("home")}
            aria-label="Jain Scientific Industries home"
          >
            <Logo />
          </button>
          <nav>
            {["Home", "Products", "Brands", "Institutions", "About"].map(
              (s) => (
                <button
                  key={s}
                  className={active === s || menu === s ? "on" : ""}
                  onClick={() =>
                    ["Products", "Brands"].includes(s)
                      ? setMenu(menu === s ? "" : s)
                      : jump(s.toLowerCase())
                  }
                >
                  {s}
                  {["Products", "Brands"].includes(s) && <ChevronDown />}
                </button>
              ),
            )}
          </nav>
          <button
            className="searchbar"
            aria-label="Search products"
            onClick={headerSearch}
          >
            <Search /> <span>Search products...</span>
          </button>
          <div className="actions">
            <Icon
              className="wishlist"
              name="Wishlist"
              onClick={() => show("wish")}
              count={wish.length || null}
            >
              <Heart />
            </Icon>
            <Icon
              name="My account"
              onClick={() => {
                show("account");
              }}
            >
              <UserRound />
            </Icon>
            <Icon name="Quote cart" count={count} onClick={() => show("cart")}>
              <ShoppingCart />
            </Icon>
            <Icon className="hamb" name="Menu" onClick={() => show("menu")}>
              <Menu />
            </Icon>
          </div>
          {menu && (
            <>
              <button
                className="dismiss"
                onClick={() => setMenu("")}
                aria-label="Close menu"
              />
              <div className="dropdown">
                <div className="menugrid">
                  {menu === "Products" ? categoryList() : brandList()}
                </div>
                <div className="between">
                  <button className="textbtn" onClick={() => shop()}>
                    <Grid2x2 />
                    All products
                  </button>
                  <button className="textbtn" onClick={() => show("library")}>
                    <BookMarked />
                    Sample directory
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </header>
      <main>
        <section className="hero" id="home">
          <div className="wrap inside">
            <div className="intro">
              <div className="eyebrow">
                <i />
                PORTFOLIO DEMO · SAMPLE DATA
              </div>
              <h1>
                Scientific
                <br />
                <em>Catalogue</em>
              </h1>
              <p>
                Explore laboratory equipment, glassware and chemicals for
                education, industry and research.
              </p>
              <div className="row ctas">
                <button className="btn" onClick={() => reader()}>
                  <BookOpen />
                  Open catalogue
                </button>
                <button className="btn outline" onClick={() => shop()}>
                  <Grid2x2 />
                  Shop products
                </button>
              </div>
            </div>
            <Hardcover open={() => reader()} />
          </div>
        </section>
        <section className="wrap section categories" id="categories">
          <div className="between sectionheading">
            <h2>Shop by category</h2>
            <button className="textbtn" onClick={() => show("categories")}>
              View all categories
              <ChevronRight />
            </button>
          </div>
          <div className="tiles">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <button key={i} onClick={() => shop({ cat: i })}>
                <img src={illustration(i)} alt="" />
                <b>{titles[i]}</b>
              </button>
            ))}
          </div>
        </section>
        <section className="wrap section" id="shop">
          <div className="between sectionheading">
            <h2>
              {shopMode
                ? base.cat >= 0
                  ? titles[base.cat]
                  : base.brand >= 0
                    ? brands[base.brand]
                    : base.scope === "schools"
                      ? "School & college supplies"
                      : base.scope === "industry"
                        ? "Industrial & research supplies"
                        : "All products"
                : "Explore products"}
            </h2>
            <button className="textbtn" onClick={() => show("library")}>
              <LibraryBig />
              Sample directory
            </button>
          </div>
          <div className="tabs">
            {["Featured", "New arrivals", "All products"].map((v) => (
              <button
                className={v === storeMode ? "current" : ""}
                key={v}
                onClick={() => {
                  setMode(v);
                  setBase(defaultFilters);
                }}
              >
                {v}
              </button>
            ))}
          </div>
          {shopMode && (
            <>
              <div className="filters">
                <label className="searchfield">
                  <Search />
                  <input
                    type="search"
                    value={base.q}
                    placeholder="Name, code or brand"
                    onChange={(e) => filters({ q: e.target.value })}
                  />
                </label>
                <Select
                  label="Department"
                  value={base.cat}
                  change={(v) => filters({ cat: +v })}
                  options={[
                    [-1, "All categories"],
                    ...titles.map((s, i) => [i, s]),
                  ]}
                />
                <Select
                  label="Brand"
                  value={base.brand}
                  change={(v) => filters({ brand: +v })}
                  options={[
                    [-1, "All brands"],
                    ...brands.map((s, i) => [i, s]),
                  ]}
                />
                <Select
                  label="Sort by"
                  value={base.sort}
                  change={(v) => filters({ sort: v })}
                  options={[
                    ["relevance", "Recommended"],
                    ["name", "Name A–Z"],
                  ]}
                />
              </div>
              <div className="between results">
                <span>{fmt(result.count)} listings</span>
                <button
                  onClick={() => setBase(defaultFilters)}
                  className="textbtn"
                >
                  <RotateCcw />
                  Reset filters
                </button>
              </div>
            </>
          )}
          <div className="products">
            {(shopMode
              ? result.items
              : storeMode === "Featured"
                ? featured.slice(0, 8)
                : catalogue.slice(-8)
            ).map(card)}
          </div>
          {shopMode &&
            !result.count &&
            emptystate(
              "No matches",
              "Try a different code, fewer filters or a shorter name.",
            )}
          {shopMode && !!result.count && prevNext()}
          {!shopMode && (
            <div className="center">
              <button className="btn outline" onClick={() => shop()}>
                Browse all products
              </button>
            </div>
          )}
        </section>
        <section id="institutions" className="institution">
          <div className="wrap section">
            <div className="between sectionheading">
              <h2>Institutional supply</h2>
              <button className="textbtn" onClick={() => show("quote")}>
                <ClipboardList />
                Request a bulk quote
              </button>
            </div>
            <div className="twocol">
              <button onClick={() => shop({ scope: "schools" })}>
                <School />
                <span>
                  <b>Schools & colleges</b>
                  <small>
                    Glassware, microscopes and practical lab supplies
                  </small>
                </span>
                <ChevronRight />
              </button>
              <button onClick={() => shop({ scope: "industry" })}>
                <Factory />
                <span>
                  <b>Industry & research</b>
                  <small>Analytical instruments, equipment and reagents</small>
                </span>
                <ChevronRight />
              </button>
            </div>
          </div>
        </section>
        <section className="wrap section twocol about" id="about">
          <div>
            <div className="eyebrow">ABOUT THIS DEMO</div>
            <h2>Jain Scientific Industries</h2>
            <p>
              This interactive sample shows how an institution can browse a lab
              catalogue, compare items and request one quotation for an entire
              order.
            </p>
          </div>
          <div>
            <h2>Try both sides of a quote</h2>
            <p>
              Add a product and submit a sample request. Enter a test total as
              the seller, then approve it as the buyer. Your session stays in
              this browser.
            </p>
            <button className="textbtn" onClick={() => show("account")}>
              My demo requests
              <ChevronRight />
            </button>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <Logo light />
          <div>
            Portfolio demo by Upmanyu Sharma
            <br />
            Illustrative data only. No live orders or payments.
          </div>
          <div>
            <button onClick={() => show("account")}>My demo requests</button>
          </div>
        </div>
      </footer>
      {compare.length > 0 && !modal && (
        <button className="comparebtn btn" onClick={() => show("compare")}>
          <Scale />
          Compare ({compare.length})
        </button>
      )}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
      {modal && (
        <div
          className={"overlay " + modal}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={modal}
            tabIndex={-1}
            className="panel"
            ref={dialog}
          >
            {modal === "reader" && (
              <>
                <div className="readerbar">
                  <button onClick={() => toggle(!toc)}>
                    <List />
                    Contents
                  </button>
                  <span>
                    {base.brand >= 0
                      ? brands[base.brand]
                      : base.cat >= 0
                        ? titles[base.cat]
                        : "Scientific catalogue"}
                  </span>
                  <Icon name="Close catalogue" onClick={close}>
                    <X />
                  </Icon>
                </div>
                {toc && (
                  <aside>
                    <div className="between">
                      <h3>Contents</h3>
                      <Icon name="Close contents" onClick={() => toggle(false)}>
                        <X />
                      </Icon>
                    </div>
                    <div className="navigation">
                      <button onClick={() => reader()}>
                        All sample items
                        <BookOpen />
                      </button>
                    </div>
                    <h4>Categories</h4>
                    <div className="navigation">
                      {titles.map((t, i) => (
                        <button
                          key={i}
                          onClick={() => reader({ cat: i, scope: "" })}
                        >
                          {t}
                          <small>{fmt(counts[i])}</small>
                        </button>
                      ))}
                    </div>
                    <h4>Supplier index</h4>
                    <div className="navigation">
                      {brands.map((t, i) => (
                        <button
                          key={i}
                          onClick={() =>
                            reader({ brand: i, scope: "", sort: "source" })
                          }
                        >
                          {t}
                          <small>{fmt(sources[i].count)}</small>
                        </button>
                      ))}
                    </div>
                  </aside>
                )}
                <div
                  className="reading"
                  onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
                  onTouchEnd={(e) => {
                    const dx = e.changedTouches[0].clientX - touch.current;
                    if (Math.abs(dx) > 50) turnPage(dx < 0 ? 1 : -1);
                  }}
                  onWheel={(e) => {
                    const now = Date.now();
                    if (
                      Math.abs(e.deltaY) > 10 &&
                      now - scrollTime.current > 850
                    ) {
                      scrollTime.current = now;
                      turnPage(e.deltaY > 0 ? 1 : -1);
                    }
                  }}
                >
                  <div className={"spread " + turn}>
                    {(mobile ? [0] : [0, 1]).map((side) => (
                      <div key={side} className="leaf">
                        {result.items.slice(side * 4, side * 4 + 4).map((p) => (
                          <button
                            key={p.code}
                            aria-label={p.name}
                            title={p.name}
                            onClick={() => inspect(p)}
                          >
                            <Art p={p} book />
                            <span>{p.name}</span>
                          </button>
                        ))}
                        <small>{base.page * (mobile ? 1 : 2) + side + 1}</small>
                      </div>
                    ))}
                    <div className="opening" aria-hidden="true">
                      <Cover />
                    </div>
                    <div className="flipping">
                      {turn && (
                        <div className="turnside">
                          {result.items
                            .slice(
                              turn === "next" && !mobile ? 4 : 0,
                              turn === "next" && !mobile ? 8 : 4,
                            )
                            .map((p) => (
                              <div key={p.code}>
                                <Art p={p} book />
                                <span>{p.name}</span>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="readerbar base">
                  {prevNext(true)}
                  <span>{"Scroll or swipe to turn pages"}</span>
                  <button
                    onClick={() =>
                      shop({
                        ...base,
                        page: Math.floor((base.page * size) / 12),
                      })
                    }
                  >
                    Shop this section <Grid2x2 />
                  </button>
                </div>
              </>
            )}
            {modal === "menu" && (
              <>
                {heading("Menu")}
                <div className="navigation">
                  {["Home", "Categories", "Shop", "Institutions", "About"].map(
                    (t) => (
                      <button
                        key={t}
                        onClick={() =>
                          t === "Shop" ? shop() : jump(t.toLowerCase())
                        }
                      >
                        {t}
                        <ChevronRight />
                      </button>
                    ),
                  )}
                  <button onClick={() => show("library")}>
                    Sample directory
                    <ChevronRight />
                  </button>
                  <button onClick={() => show("wish")}>
                    Wishlist
                    <Heart />
                  </button>
                  <button onClick={() => reader()}>
                    Open catalogue
                    <BookOpen />
                  </button>
                </div>
              </>
            )}
            {modal === "categories" && (
              <>
                {heading("All categories")}
                <div className="navigation">{categoryList()}</div>
              </>
            )}
            {modal === "library" && (
              <>
                {heading("Sample directory")}
                <p>
                  Choose a sample supplier to filter the store or use the book
                  icon to browse its pages.
                </p>
                {sources.map((s, i) => (
                  <div className="libraryrow" key={i}>
                    <button onClick={() => shop({ brand: i })}>
                      <b>{s.name}</b>
                      <small>{s.count} sample listings</small>
                    </button>
                    <Icon
                      name="Open in book"
                      onClick={() => reader({ brand: i })}
                    >
                      <BookOpen />
                    </Icon>
                  </div>
                ))}
              </>
            )}
            {modal === "search" && (
              <>
                {heading("Search catalogue")}
                <form
                  className="searchfield"
                  onSubmit={(e) => {
                    e.preventDefault();
                    shop({ q: search });
                  }}
                >
                  <Search />
                  <input
                    type="search"
                    ref={searchBox}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Product name, code or brand"
                  />
                  <button>Search</button>
                </form>
                <div className="between results">
                  {search
                    ? fmt(result.count) +
                      (result.count === 1 ? " result" : " results")
                    : "Featured products"}
                  <button
                    className="textbtn"
                    onClick={() => shop({ q: search })}
                  >
                    View all
                    <ChevronRight />
                  </button>
                </div>
                {searchRows(result.items.slice(0, 8))}
                {!result.count && (
                  <p>Try a shorter keyword or search for DEMO-002.</p>
                )}
              </>
            )}
            {modal === "wish" && (
              <>
                {heading("Wishlist")}
                {wish.length ? (
                  <div className="products">{wish.map(card)}</div>
                ) : (
                  emptystate(
                    "Your wishlist is empty",
                    "Use the heart on a product to save it here.",
                  )
                )}
              </>
            )}
            {modal === "compare" && (
              <>
                {heading("Product comparison")}
                {compare.length ? (
                  <div
                    className="comparegrid"
                    style={{
                      gridTemplateColumns:
                        "repeat(" + compare.length + ", minmax(205px, 1fr))",
                    }}
                  >
                    {compare.map((p) => (
                      <section key={p.code}>
                        <Icon
                          name="Remove"
                          onClick={() => toggleItem(p, compare, setCompare)}
                        >
                          <X />
                        </Icon>
                        <button onClick={() => inspect(p)}>
                          <Art p={p} />
                          <b>{p.name}</b>
                        </button>
                        <button className="btn" onClick={() => add(p, 1, true)}>
                          Add to cart
                        </button>
                        {details(p).map(([k, v]) => (
                          <div key={k}>
                            <small>{k}</small>
                            {v}
                          </div>
                        ))}
                      </section>
                    ))}
                  </div>
                ) : (
                  emptystate(
                    "Compare products",
                    "Use the scales on a listing to compare up to four products.",
                  )
                )}
              </>
            )}
            {modal === "detail" && product && (
              <>
                {heading(brands[product.brand], quick(product))}
                <div className="detailgrid">
                  <div>
                    <Art p={product} />
                    <div className="stack downloads">
                      <button
                        className="textbtn"
                        onClick={() => saveSpec(product)}
                      >
                        <Download />
                        Save sample record
                      </button>
                    </div>
                  </div>
                  <div>
                    <small>
                      {titles[product.category]} · {product.code}
                    </small>
                    <h2>{product.name}</h2>
                    <h3 className="price">On request</h3>
                    <p>
                      This is a sample item. The image illustrates the
                      department.
                    </p>
                    <div className="row purchase">
                      <Stepper v={quantity} change={setQty} />
                      <button
                        className="btn"
                        onClick={() => add(product, quantity || 1, true)}
                      >
                        <ShoppingCart />
                        Add to cart
                      </button>
                    </div>
                    <button
                      className="btn outline full"
                      onClick={() => {
                        add(product, quantity || 1);
                        changeModal("quote");
                      }}
                    >
                      Request a quote
                    </button>
                    <h3>Product information</h3>
                    <dl>
                      {details(product).map(([k, v]) => (
                        <React.Fragment key={k}>
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </React.Fragment>
                      ))}
                    </dl>
                  </div>
                </div>
              </>
            )}
            {modal === "cart" && (
              <>
                {heading("Quote cart")}
                {cart.length ? (
                  <>
                    <p>Combine products across brands in one enquiry.</p>
                    {cart.map(({ p, qty }, j) => (
                      <div className="cartitem" key={p.code}>
                        <button onClick={() => inspect(p)}>
                          <Art p={p} book />
                        </button>
                        <div>
                          <small>
                            {brands[p.brand]} · {p.code}
                          </small>
                          <button onClick={() => inspect(p)}>
                            {displayName(p)}
                          </button>
                          <div className="between">
                            <Stepper
                              v={qty}
                              change={(v) =>
                                setCart(
                                  cart.map((x, k) =>
                                    j === k ? { ...x, qty: v || 1 } : x,
                                  ),
                                )
                              }
                            />
                          </div>
                        </div>
                        <Icon
                          name="Remove from cart"
                          onClick={() =>
                            setCart(cart.filter((_, k) => j !== k))
                          }
                        >
                          <Trash2 />
                        </Icon>
                      </div>
                    ))}
                    <div className="stack">
                      <p>{count} units · Final pricing by quotation</p>
                      <button className="btn" onClick={() => show("quote")}>
                        Request a quotation
                      </button>
                      <button className="textbtn" onClick={() => shop()}>
                        Continue browsing
                      </button>
                    </div>
                  </>
                ) : (
                  emptystate(
                    "Your cart is empty",
                    "Add products to request an institutional quotation.",
                  )
                )}
                <button
                  className="textbtn spaced"
                  onClick={() => show("quote")}
                >
                  Enter a custom bulk enquiry
                  <ChevronRight />
                </button>
              </>
            )}
            {modal === "quote" && (
              <>
                {heading("Sample quote request")}
                <form
                  className="stack"
                  onSubmit={(e) => {
                    e.preventDefault();
                    request();
                  }}
                >
                  <p>
                    Demo only. Use fictional details. Nothing is sent outside
                    this browser.
                  </p>
                  {cart.map(({ p, qty }) => (
                    <div className="between line" key={p.code}>
                      <span>
                        {p.name}
                        <small>{p.code}</small>
                      </span>
                      <b>× {qty}</b>
                    </div>
                  ))}
                  <label>
                    {cart.length
                      ? "Additional requirements (optional)"
                      : "Sample requirements"}
                    <textarea
                      rows={3}
                      placeholder="For example, group by classroom."
                      value={note}
                      maxLength={800}
                      required={!cart.length}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </label>
                  <button
                    className="btn"
                    disabled={!cart.length && !note.trim()}
                  >
                    Submit sample request
                  </button>
                </form>
              </>
            )}
            {modal === "account" && (
              <>
                {heading("My demo requests")}
                <div className="stack">
                  <p>
                    Every quote and order here is a simulation stored in your
                    browser.
                  </p>
                  {orders.length ? (
                    orders.map((o) => (
                      <button
                        className="order"
                        key={o.id}
                        onClick={() => {
                          track(o.id);
                          show("tracking");
                        }}
                      >
                        <span>
                          <b>{o.id}</b>
                          <small>
                            {o.lines[0]?.p.name || "Custom enquiry"} ·{" "}
                            {new Date(o.updated).toLocaleDateString()}
                          </small>
                        </span>
                        <span className="pill">{o.stage}</span>
                        <ChevronRight />
                      </button>
                    ))
                  ) : (
                    <p>No sample requests yet.</p>
                  )}
                  <button className="btn" onClick={() => show("quote")}>
                    Request a sample quote
                  </button>
                  <button
                    className="textbtn"
                    onClick={() => {
                      if (
                        confirm(
                          "Clear this demo’s requests, cart and saved products?",
                        )
                      )
                        reset();
                    }}
                  >
                    <RotateCcw />
                    Reset demo
                  </button>
                </div>
              </>
            )}
            {modal === "tracking" && orderData && (
              <>
                {heading("Quote & order tracking")}
                <div className="stack">
                  <div className="between">
                    <b>{orderData.id}</b>
                    <span className="pill">{orderData.stage}</span>
                  </div>
                  <div className="invoiced">
                    <h3>Sample institution</h3>
                    {orderData.lines.map(({ p, qty }) => (
                      <button
                        key={p.code}
                        className="between line"
                        onClick={() => inspect(p)}
                      >
                        <span>
                          {p.code} · {p.name}
                        </span>
                        <b>× {qty}</b>
                      </button>
                    ))}
                    <p className="preserve">{orderData.note}</p>
                    {orderData.total && (
                      <h3>Sample total · {money(orderData.total)}</h3>
                    )}
                    <small>
                      Portfolio demonstration only. No request, payment or
                      shipment is sent.
                    </small>
                  </div>
                  {orderData.stage === "Submitted" && (
                    <form
                      className="stack adminbox"
                      onSubmit={(e) => {
                        e.preventDefault();
                        changeStage(
                          "Quoted",
                          Number(e.currentTarget.elements.amount.value),
                        );
                      }}
                    >
                      <h3>Try the seller role</h3>
                      <label>
                        Enter a test total in INR
                        <input
                          name="amount"
                          type="number"
                          step="0.01"
                          min="0.01"
                          max="999999999"
                          required
                        />
                      </label>
                      <button className="btn">Issue sample quote</button>
                    </form>
                  )}
                  {orderData.stage === "Quoted" && (
                    <section className="stack adminbox">
                      <h3>Try the buyer role</h3>
                      <button
                        className="btn"
                        onClick={() => changeStage("Approved")}
                      >
                        Approve sample quote
                      </button>
                    </section>
                  )}
                  {["Submitted", "Quoted"].includes(orderData.stage) && (
                    <button
                      className="textbtn"
                      onClick={() => changeStage("Withdrawn")}
                    >
                      Withdraw request
                    </button>
                  )}
                  {[
                    ["Approved", "Processing"],
                    ["Processing", "Dispatched"],
                    ["Dispatched", "Delivered"],
                  ].map(
                    ([from, to]) =>
                      from === orderData.stage && (
                        <button
                          key={to}
                          className="btn"
                          onClick={() => changeStage(to)}
                        >
                          Seller · Mark as {to.toLowerCase()}
                        </button>
                      ),
                  )}
                  <button
                    className="textbtn noprint"
                    onClick={() => window.print()}
                  >
                    <Printer />
                    Print or save PDF
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<Store />);
