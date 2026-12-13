/* @ds-bundle: {"format":4,"namespace":"PE","components":[{"name":"Button"},{"name":"Tag"},{"name":"Annotation"},{"name":"MetaBar"},{"name":"Wordmark"},{"name":"EventScope"},{"name":"EventMark"},{"name":"SpecSheet"},{"name":"SiteHeader"},{"name":"Footer"},{"name":"StatStrip"},{"name":"EventCard"},{"name":"ProcessSteps"},{"name":"CompareCard"},{"name":"SegmentedControl"},{"name":"Field"},{"name":"StepIndicator"},{"name":"CaptionBar"},{"name":"StippleField"},{"name":"SocialSlide"},{"name":"HeroBriefing"},{"name":"Toggle"},{"name":"MetricPanel"},{"name":"StatTile"},{"name":"BarStrip"},{"name":"RowList"},{"name":"FeatureStrip"},{"name":"HalftoneField"},{"name":"PhotoFrame"},{"name":"ContactSheet"},{"name":"PhotoHero"},{"name":"ReportBento"},{"name":"SignatureItem"},{"name":"ObjectRender"},{"name":"PartFrames"},{"name":"Card3D"},{"name":"CardBack"},{"name":"BillFace"},{"name":"TVStack3D"}]} */
(function () {
  "use strict";
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState, useRef = React.useRef, useEffect = React.useEffect;

  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(" "); }
  function rest(props, keys) { var o = {}; for (var k in props) { if (keys.indexOf(k) < 0) o[k] = props[k]; } return o; }


  /* ================= Event-profielen ================= */
  /* The house style never changes; an event profile only sets the event accent, its name, ID, place and picture. */
  var EVENTS = {
    "presented-by": {
      id: "presented-by", name: "Presented By", code: "PB", dossier: "PB_ORB", type: "Feest", kind: "Hiphopfeest",
      venue: "Oude Rechtbank", address: "Stratumseind 32, Eindhoven", dates: "2019\u20132024",
      accent: "#ff4a1c", onAccent: "#000000", scene: "rooms", logo: "/_blob/d9eb8fa8620e0dd51393c5e29413029a", logoRatio: 0.51,
      disciplines: ["Concept", "Social", "Decor", "Productie"],
      signatures: ["Loyalty card", "PB-dollar", "Traanplaat-sticker", "Vlag"],
      stats: [{ value: "12", label: "Edities" }, { value: "200\u2013300", label: "Bezoekers per editie" }, { value: "3", label: "Zalen op NYE 2022" }, { value: "In huis", label: "Productie en techniek" }]
    },
    "prjct-popup": {
      id: "prjct-popup", name: "PRJCT Pop-up", code: "PP", dossier: "PP_TSH_1X", type: "Pop-up", kind: "Kleding-pop-up",
      venue: "The Student Hotel", address: "Stationsweg 1, Eindhoven", dates: "28\u201329 jun 2019",
      accent: "#0047bb", onAccent: "#ffffff", scene: "popup",
      disciplines: ["Concept", "Retail", "Expo", "Social"],
      signatures: ["Tv-stapel met video's", "Backdrop-artwork", "Museumopstelling"],
      stats: [{ value: "2", label: "Dagen" }, { value: "Drop 2", label: "SS19 + archive sale" }, { value: "2,5 m", label: "Backdrop-artwork" }, { value: "Live", label: "DJ en performances" }]
    }
  };
  function registerEvent(profile) { if (profile && profile.id) EVENTS[profile.id] = Object.assign({}, EVENTS[profile.id] || {}, profile); return EVENTS[profile.id]; }
  function getEvent(e) { if (!e) return null; return typeof e === "string" ? EVENTS[e] || null : e; }
  var EventCtx = React.createContext(null);
  function useEvent() { return React.useContext(EventCtx); }

  /* ================= Motion =================
     The system moves like a plotter draws a plan: lines draw, images plot row by row, numbers count.
     One moment per view, once, when it scrolls in. No bounce, no fades per section.
     Values live here and as --motion-* in bundle.css; reduced motion shows the end state at once. */
  var MOTION = { instant: 80, fast: 160, base: 280, draw: 640, plot: 1100, count: 900, stagger: 70, ease: "cubic-bezier(.2,0,0,1)", easeSettle: "cubic-bezier(.16,1,.3,1)", rows: 28 };
  function reducedMotion() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function useReducedMotion() {
    var s = useState(reducedMotion()), set = s[1];
    useEffect(function () {
      if (!window.matchMedia) return;
      var m = window.matchMedia("(prefers-reduced-motion: reduce)"), f = function () { set(m.matches); };
      if (m.addEventListener) m.addEventListener("change", f); else m.addListener(f);
      return function () { if (m.removeEventListener) m.removeEventListener("change", f); else m.removeListener(f); };
    }, []);
    return s[0];
  }
  /* true once the element has been on screen; true at once under reduced motion */
  function useInView(ref, opts) {
    opts = opts || {};
    var s = useState(reducedMotion() || typeof IntersectionObserver === "undefined"), seen = s[0], set = s[1];
    useEffect(function () {
      var el = ref.current; if (!el || seen) return;
      var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { set(true); io.disconnect(); } }, { threshold: opts.amount == null ? 0.25 : opts.amount, rootMargin: opts.margin || "0px" });
      io.observe(el);
      return function () { io.disconnect(); };
    }, [seen]);
    return seen;
  }
  function withIndex(children) {
    var i = 0;
    return React.Children.map(children, function (c) { return React.isValidElement(c) ? React.cloneElement(c, { style: Object.assign({}, c.props.style, { "--i": i++ }) }) : c; });
  }
  /* Reveal: draw | plot | type | stagger. Wraps your own content in the house motion. */
  function Reveal(p) {
    var ref = useRef(null), on = useInView(ref, { amount: p.amount });
    var v = p.variant || "draw", T = p.as || "div";
    return h(T, { ref: ref, className: cx("pe-m", on && "is-in", v !== "stagger" && "pe-ma pe-ma-" + v, v === "stagger" && "pe-m-stagger", p.className), style: Object.assign({ "--m-delay": (p.delay || 0) + "ms" }, p.style) },
      v === "stagger" ? withIndex(p.children) : p.children,
      v === "plot" ? h("i", { className: "pe-scan pe-ma", "aria-hidden": "true" }) : null);
  }
  /* CountUp: counts a figure up from zero, keeps its format (1.250, 4,5, 12x, €18k). Ranges and years stay as they are. */
  function CountUp(p) {
    var ref = useRef(null), on = useInView(ref, { amount: 0.5 });
    var v = String(p.value == null ? "" : p.value);
    var m = v.match(/^(\D*)(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?(\D*)$/);
    var year = m && !m[3] && /^(19|20)\d\d$/.test(m[2]);
    var live = m && !year && p.animate !== false;
    var fmt = function (n) {
      var dec = m[3] ? m[3].length - 1 : 0, str = n.toFixed(dec).split(".");
      if (m[2].indexOf(".") >= 0) str[0] = str[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      return m[1] + str[0] + (dec ? "," + str[1] : "") + m[4];
    };
    var s = useState(live && !reducedMotion() ? fmt(0) : v), out = s[0], set = s[1];
    useEffect(function () {
      if (!live) { set(v); return; }
      if (!on) return;
      var target = parseFloat(m[2].replace(/\./g, "") + (m[3] ? "." + m[3].slice(1) : "")), t0 = 0, raf;
      var tick = function (t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / MOTION.count), e = 1 - Math.pow(1 - k, 4); set(k < 1 ? fmt(target * e) : v); if (k < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
      return function () { cancelAnimationFrame(raf); };
    }, [on, v]);
    return h("span", { ref: ref, className: cx("pe-count", p.className) }, h("span", { "aria-hidden": "true" }, out), h("span", { className: "pe-sr" }, v));
  }
  function EventScope(p) {
    var ev = getEvent(p.event);
    var style = Object.assign({}, p.style);
    if (ev && ev.accent) { style["--ev-accent"] = ev.accent; style["--ev-on"] = ev.onAccent || "#000000"; }
    return h(EventCtx.Provider, { value: ev },
      h(p.inline ? "div" : "section", { className: cx("pe-event", p.className), "data-event": ev ? ev.id : undefined, style: style }, p.children));
  }

  /* ---------------- EventMark ---------------- */
  function EventMark(p) {
    var ctxEv = useEvent(); var ev = getEvent(p.event) || ctxEv || {};
    var inner = [
      ev.logo ? h("i", { key: "l", className: "pe-evmark-logo", style: { WebkitMaskImage: "url(" + ev.logo + ")", maskImage: "url(" + ev.logo + ")", "--logo-ratio": ev.logoRatio || 0.51 }, "aria-hidden": "true" }) : h("i", { key: "s", className: "pe-evmark-sw", style: ev.accent ? { background: ev.accent } : undefined, "aria-hidden": "true" }),
      h("span", { key: "n", className: "pe-evmark-n" }, ev.name || p.name),
      (p.showId !== false && (ev.dossier || p.id)) ? h("span", { key: "i", className: "pe-evmark-id" }, ev.dossier || p.id) : null
    ];
    return h("span", { className: cx("pe-evmark", p.className) }, inner);
  }

  /* ---------------- SpecSheet ---------------- */
  function SpecSheet(p) {
    var ctxEv = useEvent(); var ev = getEvent(p.event) || ctxEv || {};
    var items = p.items || [["Name", ev.name], ["ID", ev.dossier], ["Project", ev.kind || ev.type], ["Location", [ev.venue, (ev.address || "").split(", ").pop()].filter(Boolean).join(", ")], ["Date", ev.dates]];
    items = items.filter(function (it) { return it[1]; });
    return h("dl", { className: cx("pe-spec", "pe-spec-" + (p.layout || "stack"), p.className) },
      items.map(function (it, i) {
        return h("div", { key: i, className: "pe-spec-row" },
          p.layout === "inline" && i === 0 ? h("span", { className: "pe-spec-x", "aria-hidden": "true" }, "\u00d7") : null,
          h("dt", null, it[0] + ":"), h("dd", null, it[1]));
      }));
  }

  /* ---------------- Button ---------------- */
  function Button(p) {
    var variant = p.variant || "ghost", size = p.size || "m";
    var other = rest(p, ["variant", "size", "arrow", "href", "children", "className"]);
    var kids = [h("span", { key: "t" }, p.children)];
    var cls = cx("pe-btn", "pe-btn-" + variant, size === "l" && "pe-btn-l", p.className);
    if (p.href) return h("a", Object.assign({ href: p.href, className: cls }, other), kids);
    return h("button", Object.assign({ type: "button", className: cls }, other), kids);
  }

  /* ---------------- Tag ---------------- */
  function Tag(p) {
    var tone = p.tone || "ink"; if (tone === "heat") tone = "event";
    return h("span", { className: cx("pe-tag", "pe-tag-" + tone, p.live && "pe-tag-live", p.className) },
      p.children);
  }

  /* ---------------- Annotation ---------------- */
  function Annotation(p) {
    var dir = p.direction || "up", len = p.length == null ? 48 : p.length;
    var lineStyle = (dir === "up" || dir === "down") ? { height: len + "px" } : { width: len + "px" };
    return h("span", { className: cx("pe-ann", "pe-ann-" + dir, p.className), style: p.style },
      len > 0 ? h("span", { className: "pe-ann-line pe-ma", style: lineStyle, "aria-hidden": "true" }) : null,
      h(Tag, { tone: p.tone || "ink", className: "pe-ma pe-ma-type" }, p.label),
      p.caption ? h("span", { className: "pe-ann-cap" }, p.caption) : null);
  }

  /* ---------------- MetaBar ---------------- */
  function MetaBar(p) {
    var items = p.items || [];
    return h("div", { className: cx("pe-meta", p.className) },
      h("span", { className: "pe-meta-main" }, items.map(function (t, i) { return h("span", { key: i }, t); })),
      p.coords ? h("span", { className: "pe-meta-coords" }, p.coords) : null);
  }

  /* ---------------- Wordmark ---------------- */
  var GLYPH = [1, 1, 0, 1, 0, 1, 1, 1, 0]; /* a 3x3 pixel P: placeholder until the real logo file is supplied */
  function Wordmark(p) {
    var size = p.size || "m", tone = p.tone || "raised";
    var cls = cx("pe-mark", size !== "m" && "pe-mark-" + size, tone === "ink" && "pe-mark-ink", p.className);
    var inner = p.src
      ? h("img", { src: p.src, alt: p.name || "PRJCT Events" })
      : [h("span", { key: "g", className: "pe-mark-glyph", "aria-hidden": "true" }, GLYPH.map(function (v, i) { return h("i", { key: i, className: v ? "" : "o" }); })),
         h("span", { key: "t" }, p.name || "PRJCT Events")];
    return p.href ? h("a", { href: p.href, className: cls, "aria-label": (p.name || "PRJCT Events") + ", naar home" }, inner) : h("span", { className: cls }, inner);
  }

  /* ---------------- SiteHeader ---------------- */
  function SiteHeader(p) {
    var st = useState(false), open = st[0], setOpen = st[1];
    var links = p.links || [];
    var linkEls = function (k) {
      return links.map(function (l, i) {
        return h("a", { key: k + i, href: l.href || "#", className: "pe-link", "aria-current": l.active ? "page" : undefined }, l.label);
      });
    };
    return h("header", { className: cx("pe-header", p.className) },
      h(Wordmark, { href: p.homeHref || "#", src: p.logoSrc }),
      h("div", { className: "pe-header-right" },
        h("nav", { className: "pe-nav", "aria-label": "Hoofdmenu" }, linkEls("d")),
        p.cta ? h("span", { className: "pe-header-cta" }, h(Button, { variant: "tape", href: p.cta.href || "#" }, p.cta.label)) : null,
        h("button", { className: "pe-menu-btn", "aria-expanded": open ? "true" : "false", onClick: function () { setOpen(!open); } }, open ? "Sluit" : "Menu")),
      h("div", { className: "pe-drawer", "data-open": open ? "true" : "false" },
        linkEls("m"),
        p.cta ? h(Button, { variant: "tape", href: p.cta.href || "#" }, p.cta.label) : null));
  }

  /* ---------------- Footer ---------------- */
  function Footer(p) {
    var cols = p.columns || [];
    return h("footer", { className: cx("pe-footer", p.className) },
      h("div", null, p.claim ? h("p", { className: "pe-footer-claim" }, p.claim) : h(Wordmark, { name: p.name })),
      cols.map(function (c, i) {
        return h("div", { key: i }, h("h4", null, c.title),
          h("ul", null, (c.links || []).map(function (l, j) { return h("li", { key: j }, h("a", { href: l.href || "#" }, l.label)); })));
      }),
      h("div", { className: "pe-footer-legal" }, (p.legal || []).map(function (t, i) { return h("span", { key: i }, t); })));
  }

  /* ---------------- StatStrip ---------------- */
  function StatStrip(p) {
    var stats = p.stats || [];
    return h("dl", { className: cx("pe-stats", p.className), style: { "--n": stats.length, margin: 0 } },
      stats.map(function (s, i) {
        return h("div", { key: i, className: "pe-stat" },
          h("dd", { className: "pe-stat-v", style: { margin: 0 } }, s.value),
          h("dt", { className: "pe-stat-l" }, s.label));
      }));
  }

  /* ---------------- EventCard ---------------- */
  /* "Concept, social en decor": a list reads as a sentence, never as a strip of chips or dots */
  function sentence(list) { list = list.filter(Boolean).map(function (t, i) { return i ? t.toLowerCase() : t; }); if (list.length < 2) return list.join(""); return list.slice(0, -1).join(", ") + " en " + list[list.length - 1]; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function EventCard(p) {
    var ev = getEvent(p.event) || {};
    var Tagname = p.href ? "a" : "article";
    var tags = p.tags || ev.disciplines || [];
    var title = p.title || ev.name;
    var status = p.status;
    var card = h(Tagname, { className: cx("pe-card", p.className), href: p.href },
      h("div", { className: "pe-card-top" },
        h("span", { className: "pe-card-id" }, p.dossier || ev.dossier || ""),
        h("span", null, p.type || ev.type || "")),
      h("div", { className: "pe-card-img" },
        p.image ? h("img", { src: p.image, alt: p.imageAlt || "", style: { width: "100%", height: "100%", objectFit: "cover", display: "block" } })
                : h(StippleField, { scene: p.scene || ev.scene || "rooms", seed: p.seed || 1, src: p.stippleSrc }),
        status ? h(Tag, { tone: status === "Uitverkocht" || status === "Live" ? "event" : "tape", live: status === "Live" }, status) : null),
      h("div", { className: "pe-card-body" },
        h("h3", { className: "pe-card-title" }, title),
        p.edition ? h("div", { className: "pe-card-ed" }, p.edition) : null,
        h("div", { className: "pe-card-when" }, [p.venue || ev.venue, p.date || ev.dates].filter(Boolean).map(function (t, i) { return h("span", { key: i }, t); })),
        tags.length ? h("p", { className: "pe-card-disc" }, sentence(tags)) : null));
    return p.event ? h(EventScope, { event: p.event, inline: true }, card) : card;
  }

  /* ---------------- ProcessSteps ---------------- */
  function ProcessSteps(p) {
    var steps = p.steps || [];
    return h("ol", { className: cx("pe-steps", p.className), style: { "--n": steps.length, listStyle: "none", margin: 0, padding: 0 } },
      steps.map(function (s, i) {
        return h("li", { key: i, className: "pe-step" },
          h("span", { className: "pe-step-n" }, pad(i + 1) + " / " + pad(steps.length)),
          h("h3", { className: "pe-step-t" }, s.title),
          s.text ? h("p", { className: "pe-step-p" }, s.text) : null,
          s.replaces && s.replaces.length ? h("div", { className: "pe-step-r" },
            h("span", { className: "pe-step-r-l" }, p.replacesLabel || "Vervangt"),
            s.replaces.map(function (r, j) { return h(Tag, { key: j, tone: "outline" }, r); })) : null);
      }));
  }

  /* ---------------- CompareCard ---------------- */
  function CompareCard(p) {
    var b = p.before || {}, a = p.after || {};
    function col(data, kind, mark) {
      return h("div", { className: "pe-compare-col pe-compare-" + kind },
        h("h3", null, data.title),
        h("ul", null, (data.items || []).map(function (t, i) {
          return h("li", { key: i }, h("span", { className: "pe-compare-mark", "aria-hidden": "true" }, mark), h("span", null, t));
        })));
    }
    return h("div", { className: cx("pe-compare", p.className) }, col(b, "before", "–"), col(a, "after", "+"));
  }

  /* ---------------- SegmentedControl ---------------- */
  function SegmentedControl(p) {
    var opts = p.options || [];
    var first = typeof opts[0] === "string" ? opts[0] : (opts[0] && opts[0].value);
    var st = useState(p.defaultValue != null ? p.defaultValue : first), inner = st[0], setInner = st[1];
    var value = p.value != null ? p.value : inner;
    return h("div", { className: cx("pe-seg", p.className), role: "radiogroup", "aria-label": p.label },
      opts.map(function (o, i) {
        var v = typeof o === "string" ? o : o.value, l = typeof o === "string" ? o : o.label;
        return h("button", {
          key: i, type: "button", role: "radio", className: "pe-seg-btn", "aria-checked": v === value ? "true" : "false",
          onClick: function () { setInner(v); if (p.onChange) p.onChange(v); }
        }, l);
      }));
  }

  /* ---------------- Field ---------------- */
  var fid = 0;
  function Field(p) {
    var ref = useRef(null);
    if (!ref.current) ref.current = p.id || "pe-f-" + (++fid);
    var id = ref.current;
    var other = rest(p, ["label", "hint", "error", "className", "id", "multiline"]);
    var input = p.multiline
      ? h("textarea", Object.assign({ id: id, className: "pe-input", rows: 4, "aria-invalid": p.error ? "true" : undefined, "aria-describedby": (p.hint || p.error) ? id + "-h" : undefined }, other))
      : h("input", Object.assign({ id: id, className: "pe-input", type: "text", "aria-invalid": p.error ? "true" : undefined, "aria-describedby": (p.hint || p.error) ? id + "-h" : undefined }, other));
    return h("div", { className: cx("pe-field", p.error && "pe-field-err", p.className) },
      h("label", { className: "pe-field-l", htmlFor: id }, p.label),
      input,
      (p.error || p.hint) ? h("span", { id: id + "-h", className: "pe-field-h" }, p.error || p.hint) : null);
  }

  /* ---------------- StepIndicator ---------------- */
  function StepIndicator(p) {
    var total = p.total || 5, step = p.step || 1;
    var cells = [];
    for (var i = 1; i <= total; i++) cells.push(h("i", { key: i, className: i < step ? "done" : (i === step ? "now" : "") }));
    return h("div", { className: cx("pe-stepper", p.className), role: "group", "aria-label": "Stap " + step + " van " + total },
      h("div", { className: "pe-stepper-top" },
        h("span", null, "Stap " + step + " van " + total),
        h("span", null, p.labels ? p.labels[step - 1] : "")),
      h("div", { className: "pe-stepper-bar", style: { "--n": total }, "aria-hidden": "true" }, cells));
  }

  /* ---------------- CaptionBar ---------------- */
  function CaptionBar(p) {
    return h("div", { className: cx("pe-caption", p.className) },
      h("span", { className: "pe-caption-bar" }, (p.items || []).map(function (t, i) { return h("span", { key: i }, t); })),
      p.hint ? h("span", { className: "pe-caption-hint" }, p.hint) : null);
  }

  /* ================= Stipple renderer ================= */
  function rng(seed) {
    var a = (seed >>> 0) || 1;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function cssVar(el, name, fallback) { var v = getComputedStyle(el).getPropertyValue(name).trim(); return v || fallback; }

  /* world point (wx, wy) lands in the middle of the frame; u = pixels per world unit */
  function makeIso(W, H, u, wx, wy) {
    var cxp = W / 2 - (wx - wy) * u * 0.866, cyp = H / 2 - (wx + wy) * u * 0.5 + 2 * u;
    return function (x, y, z) { return [cxp + (x - y) * u * 0.866, cyp + (x + y) * u * 0.5 - (z || 0) * u]; };
  }
  function fit(W, H, sx, sy) { return Math.max(W / sx, H / sy); }
  function poly(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
  function gray(v) { v = Math.round(v); return "rgb(" + v + "," + v + "," + v + ")"; }

  /* A scene draws into three layers: tone (grayscale, stippled in ink), heat (white = dense heat dots), crisp (tape + edges, drawn last). */
  function box(L, iso, x, y, w, d, hgt, shades, edgeAlpha) {
    var s = shades || [236, 175, 130];
    var top = [iso(x, y, hgt), iso(x + w, y, hgt), iso(x + w, y + d, hgt), iso(x, y + d, hgt)];
    var left = [iso(x, y + d, 0), iso(x + w, y + d, 0), iso(x + w, y + d, hgt), iso(x, y + d, hgt)];
    var right = [iso(x + w, y, 0), iso(x + w, y + d, 0), iso(x + w, y + d, hgt), iso(x + w, y, hgt)];
    [[left, s[1]], [right, s[2]], [top, s[0]]].forEach(function (f) { poly(L.tone, f[0]); L.tone.fillStyle = gray(f[1]); L.tone.fill(); });
    L.edges.push({ pts: top, a: edgeAlpha }, { pts: left, a: edgeAlpha }, { pts: right, a: edgeAlpha });
    return { top: top };
  }
  function windows(L, iso, x, y, w, d, hgt, r) {
    /* a few dark window rows on the left face */
    for (var z = 1.2; z < hgt - 0.6; z += 1.4) {
      for (var t = 0.6; t < w - 0.4; t += 1.1) {
        if (r() < 0.25) continue;
        var q = [iso(x + t, y + d, z), iso(x + t + 0.55, y + d, z), iso(x + t + 0.55, y + d, z + 0.7), iso(x + t, y + d, z + 0.7)];
        poly(L.tone, q); L.tone.fillStyle = gray(90); L.tone.fill();
      }
    }
  }
  function crowd(L, iso, cx0, cy0, rx, ry, n, r, heatShare, u) {
    for (var i = 0; i < n; i++) {
      var a = r() * Math.PI * 2, m = Math.sqrt(r());
      var x = cx0 + Math.cos(a) * rx * m, y = cy0 + Math.sin(a) * ry * m;
      var p0 = iso(x, y, 0), p1 = iso(x, y, 0.45 + r() * 0.35);
      var hot = r() < heatShare;
      var ctx = hot ? L.heat : L.tone;
      ctx.strokeStyle = hot ? "#fff" : gray(70); ctx.lineWidth = Math.max(1.4, u * 0.17); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    }
  }
  function flat(iso, x, y, w, d, z) { z = z || 0; return [iso(x, y, z), iso(x + w, y, z), iso(x + w, y + d, z), iso(x, y + d, z)]; }

  var SCENES = {
    /* event site: buildings around a square, stands, a round stage, a crowd and two taped entry routes */
    venue: function (L, W, H, r) {
      var u = fit(W, H, 56, 34), iso = makeIso(W, H, u, 19, 19);
      L.tone.fillStyle = gray(238); L.tone.fillRect(0, 0, W, H);
      var blds = [];
      for (var i = 0; i < 7; i++) blds.push([-2 + i * 6.2, -6, 5, 4.5, 6 + r() * 6]);
      for (var j = 0; j < 7; j++) blds.push([-8, -1 + j * 6.2, 4.5, 5, 5 + r() * 7]);
      for (var k = 0; k < 6; k++) blds.push([4 + k * 6.4, 37, 5, 5, 4 + r() * 6]);
      for (var m = 0; m < 6; m++) blds.push([37, 3 + m * 6.4, 5, 5, 5 + r() * 6]);
      blds.sort(function (a, b) { return (a[0] + a[1]) - (b[0] + b[1]); });
      var stands = [];
      for (var s = 0; s < 12; s++) { var sx = 4 + r() * 28, sy = 4 + r() * 28; if (Math.abs(sx - 19) < 7 && Math.abs(sy - 19) < 7) continue; stands.push([sx, sy, 2.6, 1.4, 1.3]); }
      var all = blds.map(function (b) { return { b: b, kind: "b" }; }).concat(stands.map(function (b) { return { b: b, kind: "s" }; }));
      all.sort(function (a, b) { return (a.b[0] + a.b[1]) - (b.b[0] + b.b[1]); });
      crowd(L, iso, 19, 19, 13, 13, 520, r, 0.12, u);
      /* round stage + light rig in heat */
      var ring = []; for (var t = 0; t <= 40; t++) { var aa = t / 40 * Math.PI * 2; ring.push(iso(14 + Math.cos(aa) * 3.2, 25 + Math.sin(aa) * 3.2, 0.4)); }
      poly(L.heat, ring); L.heat.fillStyle = "#fff"; L.heat.fill();
      crowd(L, iso, 14, 25, 5, 5, 140, r, 0.8, u);
      var cone = [iso(23, 13, 9), iso(20, 10.5, 0), iso(25.5, 15.5, 0)];
      poly(L.heat, cone); L.heat.fillStyle = "rgb(200,200,200)"; L.heat.fill();
      all.forEach(function (o) {
        var b = o.b;
        if (o.kind === "b") { box(L, iso, b[0], b[1], b[2], b[3], b[4], [238, 178, 128], 0.9); windows(L, iso, b[0], b[1], b[2], b[3], b[4], r); }
        else box(L, iso, b[0], b[1], b[2], b[3], b[4], [244, 190, 150], 0.75);
      });
      L.tape.push(flat(iso, -1, 33, 6, 1.6, 0.05), flat(iso, 33.5, -2, 1.6, 6, 0.05), flat(iso, 33, 31.5, 6, 1.6, 0.05));
    },
    /* the courthouse cut open: three rooms side by side, each with its own crowd */
    rooms: function (L, W, H, r) {
      var u = fit(W, H, 34, 22), iso = makeIso(W, H, u, 18.5, 10);
      L.tone.fillStyle = gray(238); L.tone.fillRect(0, 0, W, H);
      var rooms = [[2, 4, 10, 12], [14, 4, 10, 12], [26, 4, 9, 12]];
      rooms.forEach(function (rm, i) {
        var x = rm[0], y = rm[1], w = rm[2], d = rm[3];
        /* floor */
        poly(L.tone, flat(iso, x, y, w, d, 0)); L.tone.fillStyle = gray(222); L.tone.fill();
        /* back walls */
        var wallA = [iso(x, y, 0), iso(x + w, y, 0), iso(x + w, y, 4.5), iso(x, y, 4.5)];
        var wallB = [iso(x, y, 0), iso(x, y + d, 0), iso(x, y + d, 4.5), iso(x, y, 4.5)];
        poly(L.tone, wallA); L.tone.fillStyle = gray(185); L.tone.fill();
        poly(L.tone, wallB); L.tone.fillStyle = gray(140); L.tone.fill();
        L.edges.push({ pts: wallA, a: 0.9 }, { pts: wallB, a: 0.9 }, { pts: flat(iso, x, y, w, d, 0), a: 0.6 });
        /* booth */
        box(L, iso, x + 1, y + 1, w - 2, 1.6, 1.4, [230, 140, 80], 0.9);
        crowd(L, iso, x + w / 2, y + d / 2 + 1.5, w / 2.6, d / 3.2, 170 + Math.floor(r() * 60), r, i === 1 ? 0.55 : 0.18, u);
        if (i === 1) { var c = [iso(x + w / 2, y + 2, 4.2), iso(x + 1, y + d - 1, 0), iso(x + w - 1, y + d - 1, 0)]; poly(L.heat, c); L.heat.fillStyle = "rgb(150,150,150)"; L.heat.fill(); }
      });
      L.tape.push(flat(iso, 12.2, 9, 1.6, 1.2, 0.05), flat(iso, 24.2, 9, 1.6, 1.2, 0.05), flat(iso, 0, 17, 7, 1.3, 0.05));
    },
    /* a stage front with speaker stacks, truss and a dense crowd */
    stage: function (L, W, H, r) {
      var u = fit(W, H, 40, 28), iso = makeIso(W, H, u, 14, 12);
      L.tone.fillStyle = gray(238); L.tone.fillRect(0, 0, W, H);
      var beams = [[8, 2], [14, 2], [20, 2]];
      beams.forEach(function (b) { var c = [iso(b[0], b[1], 9), iso(b[0] - 4, b[1] + 16, 0), iso(b[0] + 4, b[1] + 18, 0)]; poly(L.heat, c); L.heat.fillStyle = "rgb(60,60,60)"; L.heat.fill(); });
      box(L, iso, 2, 0, 24, 6, 1.6, [215, 130, 70], 0.95);
      box(L, iso, 3, 0.5, 2, 2, 5, [110, 70, 40], 0.95);
      box(L, iso, 23, 0.5, 2, 2, 5, [110, 70, 40], 0.95);
      box(L, iso, 12, 2, 4, 1.4, 2.6, [190, 110, 60], 0.9);
      /* truss */
      var tr = [iso(2.5, 0, 9), iso(26, 0, 9), iso(26, 0, 9.5), iso(2.5, 0, 9.5)];
      poly(L.tone, tr); L.tone.fillStyle = gray(40); L.tone.fill();
      crowd(L, iso, 14, 16, 12, 8, 900, r, 0.35, u);
      L.tape.push(flat(iso, 0, 26, 30, 1.2, 0.05));
    },
    /* a pop-up store in a gallery: clothing racks, plinths, a DJ booth, framed work on the walls and a big backdrop */
    popup: function (L, W, H, r) {
      var u = fit(W, H, 34, 22), iso = makeIso(W, H, u, 15, 11);
      L.tone.fillStyle = gray(240); L.tone.fillRect(0, 0, W, H);
      var x0 = 0, y0 = 0, w = 30, d = 22;
      poly(L.tone, flat(iso, x0, y0, w, d, 0)); L.tone.fillStyle = gray(226); L.tone.fill();
      var wallA = [iso(x0, y0, 0), iso(x0 + w, y0, 0), iso(x0 + w, y0, 6), iso(x0, y0, 6)];
      var wallB = [iso(x0, y0, 0), iso(x0, y0 + d, 0), iso(x0, y0 + d, 6), iso(x0, y0, 6)];
      poly(L.tone, wallA); L.tone.fillStyle = gray(205); L.tone.fill();
      poly(L.tone, wallB); L.tone.fillStyle = gray(160); L.tone.fill();
      L.edges.push({ pts: wallA, a: 0.9 }, { pts: wallB, a: 0.9 }, { pts: flat(iso, x0, y0, w, d, 0), a: 0.5 });
      /* framed work on the left wall (museum setting) */
      for (var f = 0; f < 5; f++) { var fy = 2 + f * 3.6; var fr = [iso(0, fy, 2.2), iso(0, fy + 2.2, 2.2), iso(0, fy + 2.2, 4), iso(0, fy, 4)]; poly(L.tone, fr); L.tone.fillStyle = gray(60); L.tone.fill(); L.edges.push({ pts: fr, a: 0.9 }); }
      /* backdrop artwork on the back wall, in the event colour */
      var bd = [iso(17, 0, 0.3), iso(23, 0, 0.3), iso(23, 0, 5.6), iso(17, 0, 5.6)];
      poly(L.heat, bd); L.heat.fillStyle = "#fff"; L.heat.fill(); L.edges.push({ pts: bd, a: 1 });
      /* clothing racks: a rail with hanging garments */
      [[6, 6], [6, 11], [6, 16]].forEach(function (rk) {
        var rx = rk[0], ry = rk[1];
        var rail = [iso(rx, ry, 2.4), iso(rx + 8, ry, 2.4)]; L.edges.push({ pts: [rail[0], rail[1], rail[1], rail[0]], a: 1 });
        for (var g = 0; g < 14; g++) { if (r() < 0.15) continue; box(L, iso, rx + 0.3 + g * 0.55, ry - 0.5, 0.3, 1, 2.2, [150, 90, 50], 0.35); }
      });
      /* plinths */
      [[18, 8], [21, 12], [18, 15]].forEach(function (pl) { box(L, iso, pl[0], pl[1], 1.6, 1.6, 1.8, [250, 225, 200], 0.9); box(L, iso, pl[0] + 0.4, pl[1] + 0.4, 0.8, 0.8, 2.4, [120, 80, 40], 0.9); });
      /* DJ booth and counter */
      box(L, iso, 25, 4, 3.4, 1.8, 1.4, [200, 120, 70], 0.95);
      box(L, iso, 24, 16, 4, 1.4, 1.2, [220, 140, 90], 0.95);
      crowd(L, iso, 20, 9, 3.5, 3, 70, r, 0.6, u);
      crowd(L, iso, 14, 14, 9, 6, 160, r, 0.15, u);
      L.tape.push(flat(iso, 28, 18, 4, 1.4, 0.05), flat(iso, 10, 20.5, 6, 1.2, 0.05));
    },
    /* only a crowd, hot in the middle */
    crowd: function (L, W, H, r) {
      var u = fit(W, H, 30, 20), iso = makeIso(W, H, u, 20, 20);
      L.tone.fillStyle = gray(240); L.tone.fillRect(0, 0, W, H);
      crowd(L, iso, 20, 20, 20, 20, 1500, r, 0.05, u);
      crowd(L, iso, 20, 20, 7, 7, 420, r, 0.9, u);
    }
  };

  function stipple(canvas, opts) {
    opts = opts || {};
    var W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var mk = function () { var c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
    var toneC = mk(), heatC = mk();
    var L = { tone: toneC.getContext("2d", { willReadFrequently: true }), heat: heatC.getContext("2d", { willReadFrequently: true }), tape: [], edges: [] };
    L.heat.fillStyle = "#000"; L.heat.fillRect(0, 0, W, H);
    var r = rng((opts.seed || 7) * 9973);
    var colors = {
      ground: cssVar(canvas, "--ground", "#e4e2dc"), ink: cssVar(canvas, "--ink", "#000"), grain: cssVar(canvas, "--grain", "#8f8c84"),
      heat: cssVar(canvas, "--event", "#ff4a1c"), tape: cssVar(canvas, "--tape", "#ffd60a")
    };
    var done = function () {
      var tone = L.tone.getImageData(0, 0, W, H).data, heat = L.heat.getImageData(0, 0, W, H).data;
      ctx.fillStyle = colors.ground; ctx.fillRect(0, 0, W, H);
      var step = opts.step || 2, density = opts.density == null ? 1 : opts.density, rd = step * 0.42;
      var r2 = rng((opts.seed || 7) * 31);
      var inkPts = [], grainPts = [], heatPts = [];
      for (var y = 0; y < H; y += step) {
        for (var x = 0; x < W; x += step) {
          var i = ((y | 0) * W + (x | 0)) * 4;
          var lum = tone[i] / 255, hv = heat[i] / 255;
          var jx = x + (r2() - 0.5) * step, jy = y + (r2() - 0.5) * step;
          if (hv > 0.02 && r2() < hv * 0.75 * density) { heatPts.push(jx, jy); continue; }
          var pdark = Math.pow(1 - lum, 1.3) * 1.25 * density;
          if (r2() < pdark) { (lum < 0.8 ? inkPts : grainPts).push(jx, jy); }
          else if (r2() < 0.02 * density) grainPts.push(jx, jy);
        }
      }
      var dots = function (arr, col, rad) { ctx.fillStyle = col; ctx.beginPath(); for (var k = 0; k < arr.length; k += 2) { ctx.moveTo(arr[k] + rad, arr[k + 1]); ctx.arc(arr[k], arr[k + 1], rad, 0, 6.2832); } ctx.fill(); };
      dots(grainPts, colors.grain, rd * 0.9); dots(inkPts, colors.ink, rd); dots(heatPts, colors.heat, rd * 1.05);
      if (opts.edges !== false) {
        ctx.strokeStyle = colors.ink; ctx.lineWidth = 0.75; ctx.lineJoin = "round";
        L.edges.forEach(function (e) { ctx.globalAlpha = e.a == null ? 0.85 : e.a; poly(ctx, e.pts); ctx.stroke(); });
        ctx.globalAlpha = 1;
      }
      if (opts.tape !== false) { ctx.fillStyle = colors.tape; L.tape.forEach(function (t) { poly(ctx, t); ctx.fill(); }); }
    };
    if (opts.src) {
      var img = new Image(); img.crossOrigin = "anonymous";
      img.onload = function () {
        var s = Math.max(W / img.width, H / img.height), w = img.width * s, hh = img.height * s;
        L.tone.filter = "grayscale(1) contrast(" + (opts.contrast || 1.2) + ")";
        L.tone.drawImage(img, (W - w) / 2, (H - hh) / 2, w, hh); L.tone.filter = "none";
        try { done(); } catch (e) { /* tainted image: leave the ground */ ctx.fillStyle = colors.ground; ctx.fillRect(0, 0, W, H); }
      };
      img.src = opts.src;
      return;
    }
    (SCENES[opts.scene] || SCENES.venue)(L, W, H, r);
    done();
  }

  function StippleField(p) {
    var wrap = useRef(null), cv = useRef(null);
    var key = [p.scene, p.seed, p.src, p.density, p.step, p.tape, p.edges].join("|");
    useEffect(function () {
      var c = cv.current; if (!c) return;
      var draw = function () { stipple(c, { scene: p.scene, seed: p.seed, src: p.src, density: p.density, step: p.step, tape: p.tape, edges: p.edges, contrast: p.contrast }); };
      draw();
      var last = c.clientWidth;
      var ro = new ResizeObserver(function () { if (Math.abs(c.clientWidth - last) > 4) { last = c.clientWidth; draw(); } });
      ro.observe(c);
      var mo = new MutationObserver(draw);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      return function () { ro.disconnect(); mo.disconnect(); };
    }, [key]);
    var on = useInView(wrap, { amount: 0.2 });
    return h("div", { ref: wrap, className: cx("pe-stipple", p.motion !== false && "pe-m", on && "is-in", p.className), style: p.height ? { height: p.height } : undefined, role: p.alt ? "img" : undefined, "aria-label": p.alt, "aria-hidden": p.alt ? undefined : "true" },
      h("canvas", { ref: cv, className: p.motion !== false ? "pe-ma pe-ma-plot" : undefined }),
      p.motion !== false ? h("i", { className: "pe-scan pe-ma", "aria-hidden": "true" }) : null);
  }

  /* ---------------- SocialSlide ---------------- */
  function SocialSlide(p) {
    if (p.event && !p._scoped) return h(EventScope, { event: p.event, inline: true, style: { display: "inline-block" } }, h(SocialSlide, Object.assign({}, p, { _scoped: true })));
    var ev = getEvent(p.event) || {};
    var w = p.width || 540;
    var anns = p.annotations || [];
    return h("div", { className: cx("pe-slide", p.photo && "pe-slide-has-photo", p.className), style: { width: w + "px" }, "data-theme": p.theme },
      p.photo
        ? h("div", { className: "pe-slide-photo" }, h(PhotoFrame, { src: p.photo, alt: p.photoAlt, treatment: p.photoTreatment || "original", duo: p.duo, ratio: "auto", focusX: p.focusX, focusY: p.focusY, credit: p.credit }))
        : h("div", { className: "pe-slide-art" }, h(StippleField, { scene: p.scene || ev.scene || "venue", seed: p.seed || 3, src: p.src, step: 2 })),
      h("div", { className: "pe-slide-head" },
        h("div", { className: "pe-slide-top" },
          h("div", { className: "pe-slide-meta" }, (p.meta || (ev.name ? [ev.name, ev.dossier] : [])).filter(Boolean).map(function (t, i) { return h("span", { key: i }, t); })),
          h(Wordmark, { size: "s", src: p.logoSrc })),
        h("h2", { className: "pe-slide-title" }, p.title)),
      anns.map(function (a, i) {
        return h("div", { key: i, className: "pe-slide-ann", style: { left: a.x + "%", top: a.y + "%" } },
          h(Annotation, { label: a.label, caption: a.caption, tone: a.tone, direction: a.direction || "down", length: a.length == null ? w * 0.06 : a.length }));
      }),
      h("div", { className: "pe-slide-foot" }, h(CaptionBar, { items: p.caption || [], hint: p.hint })));
  }

  /* ---------------- HeroBriefing ---------------- */
  function HeroBriefing(p) {
    var anns = p.annotations || [];
    var heroRef = useRef(null), heroOn = useInView(heroRef, { amount: 0.15 });
    return h("section", { ref: heroRef, className: cx("pe-hero", "pe-m", heroOn && "is-in", p.className) },
      p.meta ? h("div", { className: "pe-hero-meta" }, h(MetaBar, { items: p.meta, coords: p.coords })) : null,
      h("h1", { className: "pe-hero-title" }, p.title),
      p.lead ? h("p", { className: "pe-hero-lead" }, p.lead) : null,
      h("div", { className: "pe-hero-cta" },
        p.primary ? h(Button, { variant: "tape", size: "l", href: p.primary.href }, p.primary.label) : null,
        p.secondary ? h(Button, { variant: "ghost", size: "l", href: p.secondary.href }, p.secondary.label) : null),
      h("div", { className: "pe-hero-art" },
        h(StippleField, { scene: p.scene || "venue", seed: p.seed || 11, src: p.src, alt: p.artAlt }),
        anns.map(function (a, i) {
          return h("div", { key: i, className: "pe-hero-ann", style: { left: a.x + "%", top: a.y + "%", "--m-delay": Math.round(MOTION.plot * 0.7 + i * 140) + "ms" } },
            h(Annotation, { label: a.label, caption: a.caption, tone: a.tone, direction: a.direction || "down", length: a.length == null ? 56 : a.length }));
        })),
      p.index ? h("div", { className: "pe-hero-stats" }, h(RowList, { rows: p.index, size: "s", fade: false })) : p.stats ? h("div", { className: "pe-hero-stats" }, h(StatStrip, { stats: p.stats })) : null);
  }


  /* ================= v2: data, beeld en foto ================= */

  /* ---------------- Toggle ---------------- */
  function Toggle(p) {
    var st = useState(!!p.defaultChecked), inner = st[0], setInner = st[1];
    var on = p.checked != null ? p.checked : inner;
    return h("label", { className: cx("pe-toggle", p.className) },
      p.label ? h("span", { className: "pe-toggle-l" }, p.label) : null,
      h("button", {
        type: "button", role: "switch", "aria-checked": on ? "true" : "false", className: "pe-toggle-sw",
        onClick: function () { setInner(!on); if (p.onChange) p.onChange(!on); }
      },
        h("span", { className: "pe-toggle-o" + (on ? "" : " is-on") }, p.offLabel || "Uit"),
        h("span", { className: "pe-toggle-o" + (on ? " is-on" : "") }, p.onLabel || "Aan")));
  }

  /* ---------------- MetricPanel ---------------- */
  function MetricPanel(p) {
    var bars = p.bars || [];
    var ptone = p.tone === "heat" ? "event" : (p.tone || "raised");
    var pref = useRef(null), pon = useInView(pref);
    return h("section", { ref: pref, className: cx("pe-panel", "pe-panel-" + ptone, "pe-m", pon && "is-in", p.className), style: p.style },
      h("div", { className: "pe-panel-top" },
        p.label ? h("span", { className: "pe-panel-label" }, p.label) : null,
        p.aside || null),
      h("div", { className: "pe-panel-body" + (bars.length ? " has-bars" : "") },
        bars.length ? h("dl", { className: "pe-panel-bars" }, bars.map(function (b, i) {
          return h("div", { key: i, className: "pe-panel-bar" },
            h("dt", null, b.label),
            h("dd", null, h("span", { className: "pe-panel-track" }, h("i", { className: "pe-ma pe-ma-bar", style: { width: Math.round(Math.max(0, Math.min(1, b.value)) * 100) + "%", "--i": i } })),
              h("span", { className: "pe-sr" }, Math.round(b.value * 100) + "%")));
        })) : null,
        h("div", { className: "pe-panel-fig" },
          h("div", { className: "pe-panel-value" }, typeof p.value === "string" || typeof p.value === "number" ? h(CountUp, { value: p.value }) : p.value),
          p.caption ? h("div", { className: "pe-panel-cap" }, p.caption) : null)),
      p.children ? h("div", { className: "pe-panel-extra" }, p.children) : null);
  }

  /* ---------------- StatTile ---------------- */
  function StatTile(p) {
    var T = p.href ? "a" : "div";
    return h(T, { className: cx("pe-tile", p.className), href: p.href },
      h("div", { className: "pe-tile-top" }, h("span", null, p.label), p.href ? h("span", { "aria-hidden": "true" }, "↗") : null),
      h("div", { className: "pe-tile-v" }, typeof p.value === "string" || typeof p.value === "number" ? h(CountUp, { value: p.value }) : p.value),
      p.delta ? h("div", { className: "pe-tile-d" }, h("b", null, p.delta), p.deltaLabel ? " " + p.deltaLabel : "") : null);
  }

  /* ---------------- BarStrip ---------------- */
  function BarStrip(p) {
    var data = p.data || [], max = Math.max.apply(null, data.concat([1]));
    var W = 600, H = p.height || 220, top = 28, bottom = 22, n = data.length || 1;
    var gap = W / n, bw = Math.max(1.5, Math.min(4, gap * 0.28));
    var hi = p.highlight;
    var marks = p.marks || {};
    var kids = [];
    data.forEach(function (v, i) {
      var x = gap * i + gap / 2, hgt = (H - top - bottom) * (v / max), y = H - bottom - hgt;
      kids.push(h("rect", { key: "b" + i, x: x - bw / 2, y: y, width: bw, height: hgt, className: cx(i === hi ? "pe-bars-hi" : "pe-bars-b", "pe-ma pe-ma-rise"), style: { "--i": i } }));
      if (marks[i] != null) kids.push(h("text", { key: "m" + i, x: x, y: H - 6, className: "pe-bars-m", textAnchor: "middle" }, marks[i]));
    });
    var hiEl = null;
    if (hi != null && data[hi] != null) {
      var hx = gap * hi + gap / 2, hy = H - bottom - (H - top - bottom) * (data[hi] / max);
      hiEl = h("div", { className: "pe-bars-tag", style: { left: (hx / W * 100) + "%", top: Math.max(0, hy - 26) + "px" } }, p.highlightLabel || String(data[hi]));
    }
    var bref = useRef(null), bon = useInView(bref, { amount: 0.4 });
    return h("figure", { ref: bref, className: cx("pe-bars", "pe-m", bon && "is-in", p.className), style: { margin: 0, "--m-stagger": Math.max(8, Math.round(600 / n)) + "ms" } },
      h("div", { className: "pe-bars-plot" },
        h("svg", { viewBox: "0 0 " + W + " " + H, preserveAspectRatio: "none", width: "100%", height: H, role: "img", "aria-label": p.alt || p.title || "Staafdiagram" },
          h("line", { x1: 0, x2: W, y1: H - bottom, y2: H - bottom, className: "pe-bars-axis" }), kids),
        hiEl),
      p.caption ? h("figcaption", { className: "pe-bars-cap" }, p.caption) : null);
  }

  /* ---------------- RowList ---------------- */
  function RowList(p) {
    var rows = p.rows || [], fade = p.fade !== false;
    return h("ol", { className: cx("pe-rows", p.size === "s" && "pe-rows-s", p.className), style: { listStyle: "none", margin: 0, padding: 0 } },
      rows.map(function (r, i) {
        var o = fade ? Math.max(0.18, 1 - Math.max(0, i - (p.fadeFrom == null ? 2 : p.fadeFrom)) * 0.22) : 1;
        var T = r.href ? "a" : "div";
        return h("li", { key: i, style: { opacity: o } },
          h(T, { className: "pe-row-item", href: r.href },
            h("span", { className: "pe-row-t" }, r.title),
            h("span", { className: "pe-row-c" }, r.code || ""),
            h("span", { className: "pe-row-m" }, r.meta || ""),
            h("span", { className: "pe-row-v" }, r.value || "")));
      }));
  }

  /* ---------------- FeatureStrip ---------------- */
  function FeatureStrip(p) {
    var items = p.items || [];
    return h("div", { className: cx("pe-strip", p.className) },
      items.map(function (t, i) { return h("span", { key: i, className: "pe-strip-i" }, t); }),
      p.href ? h("a", { className: "pe-strip-go", href: p.href, "aria-label": p.goLabel || "Verder" }, "↗") : null);
  }

  /* ================= image helpers ================= */
  function loadImg(src, cb) {
    var img = new Image(); img.crossOrigin = "anonymous";
    img.onload = function () { cb(img); }; img.onerror = function () { cb(null); };
    img.src = src;
  }
  function hexRgb(c) {
    c = (c || "").trim();
    var m = /^#([0-9a-f]{3,8})$/i.exec(c);
    if (m) { var s = m[1]; if (s.length < 6) s = s.split("").map(function (x) { return x + x; }).join(""); return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; }
    var r = /rgba?\(([^)]+)\)/.exec(c); if (r) { var a = r[1].split(/[ ,]+/).map(parseFloat); return [a[0], a[1], a[2]]; }
    return [0, 0, 0];
  }
  function coverDraw(ctx, img, W, H, fx, fy) {
    var s = Math.max(W / img.width, H / img.height), w = img.width * s, hh = img.height * s;
    ctx.drawImage(img, (W - w) * (fx == null ? 0.5 : fx), (H - hh) * (fy == null ? 0.5 : fy), w, hh);
  }
  var grainURL = null;
  function grain() {
    if (grainURL) return grainURL;
    var c = document.createElement("canvas"); c.width = c.height = 160;
    var x = c.getContext("2d"), d = x.createImageData(160, 160), r = rng(42);
    for (var i = 0; i < d.data.length; i += 4) { var v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); grainURL = c.toDataURL("image/png"); return grainURL;
  }

  /* duotone: dark pixels take colour A, light pixels colour B */
  function duotone(canvas, src, a, b, opts) {
    opts = opts || {};
    var W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext("2d", { willReadFrequently: true });
    loadImg(src, function (img) {
      if (!img) return;
      ctx.filter = "grayscale(1) contrast(" + (opts.contrast || 1.25) + ")";
      coverDraw(ctx, img, canvas.width, canvas.height, opts.fx, opts.fy); ctx.filter = "none";
      try {
        var id = ctx.getImageData(0, 0, canvas.width, canvas.height), d = id.data;
        for (var i = 0; i < d.length; i += 4) { var t = d[i] / 255; d[i] = a[0] + (b[0] - a[0]) * t; d[i + 1] = a[1] + (b[1] - a[1]) * t; d[i + 2] = a[2] + (b[2] - a[2]) * t; }
        ctx.putImageData(id, 0, 0);
      } catch (e) { /* cross-origin image: leave the grayscale */ }
    });
  }

  /* halftone: a grid of discs, sized by darkness of the source (photo or text) */
  function halftone(canvas, opts) {
    opts = opts || {};
    var W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var off = document.createElement("canvas"); off.width = W; off.height = H;
    var o = off.getContext("2d", { willReadFrequently: true });
    o.fillStyle = "#fff"; o.fillRect(0, 0, W, H);
    var ink = cssVar(canvas, "--" + (opts.tone || "ink"), "#000");
    var pitch = opts.pitch || 10, maxR = pitch * 0.5 * (opts.scale || 0.95);
    var render = function () {
      ctx.clearRect(0, 0, W, H);
      var d; try { d = o.getImageData(0, 0, W, H).data; } catch (e) { return; }
      ctx.fillStyle = ink; ctx.beginPath();
      for (var y = pitch / 2; y < H; y += pitch) {
        for (var x = pitch / 2; x < W; x += pitch) {
          var i = ((y | 0) * W + (x | 0)) * 4, v = 1 - d[i] / 255;
          if (opts.invert) v = 1 - v;
          v = Math.pow(v, opts.gamma || 1.1);
          if (v < (opts.cutoff == null ? 0.12 : opts.cutoff)) continue;
          var rr = maxR * v; ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, 6.2832);
        }
      }
      ctx.fill();
    };
    if (opts.text) {
      var fam = cssVar(canvas, "--font-mono", "monospace");
      var size = opts.textSize || H * 0.86;
      o.fillStyle = "#000"; o.textAlign = "center"; o.textBaseline = "middle";
      o.font = (opts.textWeight || 700) + " " + size + "px " + fam;
      var tw = o.measureText(opts.text).width; if (tw > W * 0.96) { size = size * W * 0.96 / tw; o.font = (opts.textWeight || 700) + " " + size + "px " + fam; }
      o.fillText(opts.text, W / 2, H / 2 + size * 0.04);
      render();
    } else if (opts.src) {
      loadImg(opts.src, function (img) {
        if (!img) return; o.filter = "grayscale(1) brightness(" + (opts.brightness || 1) + ") contrast(" + (opts.contrast || 1.3) + ")"; coverDraw(o, img, W, H, opts.fx, opts.fy); o.filter = "none";
        if (opts.auto) { try { var dd = o.getImageData(0, 0, W, H).data, sm = 0; for (var q = 0; q < dd.length; q += 16) sm += dd[q]; if (sm / (dd.length / 16) / 255 < 0.42) opts.invert = !opts.invert; } catch (e) {} }
        render();
      });
    }
  }

  function useCanvasDraw(draw, deps) {
    var cv = useRef(null);
    useEffect(function () {
      var c = cv.current; if (!c) return;
      var run = function () { draw(c); };
      var go = function () { if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run(); };
      go();
      var last = c.clientWidth;
      var ro = new ResizeObserver(function () { if (Math.abs(c.clientWidth - last) > 4) { last = c.clientWidth; run(); } });
      ro.observe(c);
      var mo = new MutationObserver(run);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      return function () { ro.disconnect(); mo.disconnect(); };
    }, deps);
    return cv;
  }

  /* ---------------- HalftoneField ---------------- */
  function HalftoneField(p) {
    var key = [p.src, p.text, p.pitch, p.tone, p.invert, p.scale, p.cutoff, p.textSize, p.fx, p.fy, p.contrast, p.brightness, p.gamma].join("|");
    var cv = useCanvasDraw(function (c) { halftone(c, p); }, [key]);
    return h("div", { className: cx("pe-halftone", p.className), style: p.height ? { height: p.height } : undefined, role: p.alt ? "img" : undefined, "aria-label": p.alt, "aria-hidden": p.alt ? undefined : "true" },
      h("canvas", { ref: cv }));
  }

  /* ---------------- PhotoFrame ---------------- */
  var DUO = { event: ["--label-fixed", "--event"], heat: ["--label-fixed", "--heat"], tape: ["--label-fixed", "--tape"] }; /* dark end is always black */
  function PhotoFrame(p) {
    var tr = p.treatment || "original";
    var ratio = p.ratio || "3 / 2";
    var fx = p.focusX, fy = p.focusY;
    var key = [p.src, tr, p.duo, fx, fy].join("|");
    var cv = useCanvasDraw(function (c) {
      if (tr !== "duotone") return;
      var pair = DUO[p.duo || "heat"] || DUO.heat;
      duotone(c, p.src, hexRgb(cssVar(c, pair[0], "#000")), hexRgb(cssVar(c, pair[1], "#ff4a1c")), { fx: fx, fy: fy });
    }, [key]);
    var pos = Math.round((fx == null ? 0.5 : fx) * 100) + "% " + Math.round((fy == null ? 0.5 : fy) * 100) + "%";
    var media;
    if (tr === "stipple") media = h(StippleField, { src: p.src, seed: 1, tape: false, edges: false, step: p.step || 2, alt: p.alt });
    else if (tr === "halftone") media = h(HalftoneField, { src: p.src, pitch: p.pitch || 7, alt: p.alt, fx: fx, fy: fy, invert: p.invert, tone: p.invert ? "on-label" : "ink", contrast: p.invert ? 1.6 : 1.3, brightness: p.invert ? 1.5 : 1, gamma: p.invert ? 0.75 : 1.1, cutoff: 0.08 });
    else if (tr === "duotone") media = h("canvas", { ref: cv, className: "pe-photo-cv", role: "img", "aria-label": p.alt });
    else media = h("img", { src: p.src, alt: p.alt || "", loading: "lazy", className: "pe-photo-img" + (tr === "mono" ? " is-mono" : ""), style: { objectPosition: pos } });
    var anns = p.annotations || [];
    return h("figure", { className: cx("pe-photo", "pe-photo-" + tr, p.invert && "pe-photo-inv", p.className), style: Object.assign({ aspectRatio: ratio, margin: 0 }, p.style) },
      media,
      p.grain !== false && (tr === "original" || tr === "mono" || tr === "duotone") ? h("span", { className: "pe-photo-grain", style: { backgroundImage: "url(" + grain() + ")" }, "aria-hidden": "true" }) : null,
      p.cropMarks ? h("span", { className: "pe-photo-marks", "aria-hidden": "true" }, h("i"), h("i"), h("i"), h("i")) : null,
      p.index ? h("span", { className: "pe-photo-idx" }, p.index) : null,
      p.tag ? h("span", { className: "pe-photo-tag" }, p.tag) : null,
      anns.map(function (a, i) {
        return h("div", { key: i, className: "pe-photo-ann", style: { left: a.x + "%", top: a.y + "%" } },
          h(Annotation, { label: a.label, caption: a.caption, tone: a.tone, direction: a.direction || "down", length: a.length == null ? 40 : a.length }));
      }),
      p.credit ? h("figcaption", { className: "pe-photo-credit" }, "Foto: " + p.credit) : null);
  }

  /* ---------------- ContactSheet ---------------- */
  function ContactSheet(p) {
    var photos = p.photos || [];
    var st = useState(p.selected == null ? 0 : p.selected), sel = st[0], setSel = st[1];
    return h("div", { className: cx("pe-sheet", p.className) },
      h("div", { className: "pe-sheet-head" },
        h("span", null, p.title || "Contactblad"),
        h("span", null, photos.length + " beelden" + (p.roll ? ", " + p.roll : ""))),
      h("div", { className: "pe-sheet-grid", style: { "--cols": p.columns || 3 } },
        photos.map(function (ph, i) {
          return h("button", { key: i, type: "button", className: "pe-sheet-cell", "aria-pressed": i === sel ? "true" : "false", onClick: function () { setSel(i); if (p.onSelect) p.onSelect(i); } },
            h(PhotoFrame, { src: ph.src, alt: ph.alt, ratio: p.ratio || "4 / 5", treatment: i === sel ? "original" : (p.idleTreatment || "mono"), focusX: ph.focusX, focusY: ph.focusY, grain: false }),
            h("span", { className: "pe-sheet-n" }, pad(i + 1), i === sel ? h("b", null, "Keuze") : null));
        })));
  }

  /* ---------------- PhotoHero ---------------- */
  function PhotoHero(p) {
    if (p.event && !p._scoped) return h(EventScope, { event: p.event, inline: true }, h(PhotoHero, Object.assign({}, p, { _scoped: true })));
    var ev = getEvent(p.event) || {};
    var anns = p.annotations || [];
    return h("section", { className: cx("pe-phero", p.className), "data-theme": p.theme || "night", style: { minHeight: p.height || 640 } },
      h(PhotoFrame, { src: p.src, alt: p.alt, treatment: p.treatment || "original", duo: p.duo, ratio: "auto", focusX: p.focusX, focusY: p.focusY, className: "pe-phero-photo", credit: p.credit }),
      h("div", { className: "pe-phero-shade", "aria-hidden": "true" }),
      h("div", { className: "pe-phero-top" }, h(MetaBar, { items: p.meta || (ev.name ? [ev.name, ev.dossier] : []), coords: p.coords || ev.address }), h(Wordmark, { size: "s", src: p.logoSrc })),
      h("div", { className: "pe-phero-main" },
        h("h1", { className: "pe-phero-title" }, p.title),
        p.caption ? h(CaptionBar, { items: p.caption, hint: p.hint }) : null),
      anns.map(function (a, i) {
        return h("div", { key: i, className: "pe-photo-ann", style: { left: a.x + "%", top: a.y + "%" } },
          h(Annotation, { label: a.label, caption: a.caption, tone: a.tone, direction: a.direction || "down", length: a.length == null ? 48 : a.length }));
      }));
  }

  /* ---------------- ReportBento ---------------- */
  function ReportBento(p) {
    return h("div", { className: cx("pe-bento", p.className) }, p.children);
  }



  /* ================= Object renders: halftone family ================= */
  /* An object image redrawn as dots, 1-bit pixels, contour lines or an x-ray; frames mark its parts. */

  function lumGrid(img, gw, gh, opts) {
    var c = document.createElement("canvas"); c.width = gw; c.height = gh;
    var x = c.getContext("2d", { willReadFrequently: true });
    x.fillStyle = opts.bg || "#ffffff"; x.fillRect(0, 0, gw, gh);
    x.filter = "grayscale(1) contrast(" + (opts.contrast || 1.15) + ")" + (opts.blur ? " blur(" + opts.blur + "px)" : "");
    var s = Math.max(gw / img.width, gh / img.height), w = img.width * s, hh = img.height * s;
    x.drawImage(img, (gw - w) / 2, (gh - hh) / 2, w, hh); x.filter = "none";
    var d = x.getImageData(0, 0, gw, gh).data, L = new Float32Array(gw * gh), sum = 0;
    for (var i = 0; i < L.length; i++) { L[i] = d[i * 4] / 255; sum += L[i]; }
    /* a dark object (a black card) is read inverted, so its print gets the marks, not its body */
    if (opts.auto !== false && sum / L.length < 0.42) for (var j = 0; j < L.length; j++) L[j] = 1 - L[j];
    return L;
  }
  function sizeCanvas(canvas) {
    var W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H) return null;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    return { ctx: ctx, W: W, H: H };
  }

  /* 1-bit ordered dither (Bayer 8x8) in chunky pixels */
  var BAYER = (function () { var m = [[0]]; for (var n = 1; n < 8; n *= 2) { var r = []; for (var y = 0; y < n * 2; y++) { r.push([]); for (var x = 0; x < n * 2; x++) { var v = m[y % n][x % n] * 4; r[y].push(v + [0, 2, 3, 1][(y >= n ? 2 : 0) + (x >= n ? 1 : 0)]); } } m = r; } return m; })();
  function bitmap(canvas, src, opts) {
    opts = opts || {}; var k = sizeCanvas(canvas); if (!k) return;
    var px = opts.pixel || 3, gw = Math.ceil(k.W / px), gh = Math.ceil(k.H / px);
    loadImg(src, function (img) {
      if (!img) return; var L;
      try { L = lumGrid(img, gw, gh, opts); } catch (e) { return; }
      k.ctx.fillStyle = opts.fg || "#000";
      for (var y = 0; y < gh; y++) for (var x = 0; x < gw; x++) {
        var v = L[y * gw + x]; if (!opts.invert) v = 1 - v;
        if (v * 64 > BAYER[y % 8][x % 8] + 0.5) k.ctx.fillRect(x * px, y * px, px - (opts.gap || 0), px - (opts.gap || 0));
      }
    });
  }

  /* contour lines (marching squares) at even luminance steps: the topographic look */
  var MS = { 1: [[3, 2]], 2: [[2, 1]], 3: [[3, 1]], 4: [[0, 1]], 5: [[3, 0], [2, 1]], 6: [[0, 2]], 7: [[3, 0]], 8: [[3, 0]], 9: [[0, 2]], 10: [[0, 1], [3, 2]], 11: [[0, 1]], 12: [[3, 1]], 13: [[2, 1]], 14: [[3, 2]] };
  function contour(canvas, src, opts) {
    opts = opts || {}; var k = sizeCanvas(canvas); if (!k) return;
    var st = opts.step || 3, gw = Math.ceil(k.W / st) + 1, gh = Math.ceil(k.H / st) + 1, n = opts.levels || 12;
    loadImg(src, function (img) {
      if (!img) return; var L;
      try { L = lumGrid(img, gw, gh, { contrast: opts.contrast || 1.35, blur: opts.blur == null ? 0.5 : opts.blur, bg: opts.bg }); } catch (e) { return; }
      var ctx = k.ctx; ctx.strokeStyle = opts.color || "#000"; ctx.lineWidth = opts.width || 1; ctx.lineJoin = "round"; ctx.beginPath();
      for (var li = 1; li < n; li++) {
        var lv = li / n;
        for (var y = 0; y < gh - 1; y++) for (var x = 0; x < gw - 1; x++) {
          var a = L[y * gw + x], b = L[y * gw + x + 1], c = L[(y + 1) * gw + x + 1], d = L[(y + 1) * gw + x];
          var idx = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (d > lv ? 1 : 0);
          var segs = MS[idx]; if (!segs) continue;
          var t = function (p, q) { return p === q ? 0.5 : (lv - p) / (q - p); };
          var pt = [
            [x + t(a, b), y], [x + 1, y + t(b, c)], [x + t(d, c), y + 1], [x, y + t(a, d)]
          ];
          for (var s2 = 0; s2 < segs.length; s2++) {
            var p0 = pt[segs[s2][0]], p1 = pt[segs[s2][1]];
            ctx.moveTo(p0[0] * st, p0[1] * st); ctx.lineTo(p1[0] * st, p1[1] * st);
          }
        }
      }
      ctx.stroke();
    });
  }

  /* ---------------- ObjectRender ---------------- */
  /* finish: original | halftone | bitmap | contour | xray. tone: ink (object-ink lines on object-paper) or event. */
  function ObjectRender(p) {
    var fin = p.finish || "original";
    var key = [p.src, fin, p.tone, p.pixel, p.levels, p.pitch, p.invert].join("|");
    var cv = useCanvasDraw(function (c) {
      var col = cssVar(c, p.tone === "event" ? "--event" : p.tone === "paper" ? "--object-paper" : "--obj-line", "") || cssVar(c, "--object-ink", "#000");
      if (fin === "bitmap") bitmap(c, p.src, { pixel: p.pixel || 2, fg: col, invert: p.invert, contrast: 1 });
      else if (fin === "contour") contour(c, p.src, { color: col, levels: p.levels || 7, step: p.step || 2, width: p.lineWidth || 0.8 });
      else if (fin === "halftone") halftone(c, { auto: true, src: p.src, pitch: p.pitch || 5, tone: p.tone === "event" ? "event" : p.tone === "paper" ? "object-paper" : "obj-line", invert: p.invert, contrast: 1, cutoff: 0.05, gamma: 0.9 });
    }, [key]);
    if (fin === "original" || fin === "xray") return h("img", { key: fin, src: p.src, alt: p.alt || "", draggable: false, className: cx("pe-obj-media", fin === "xray" && "is-xray pe-ma pe-ma-plot") });
    return h("canvas", { key: fin, ref: cv, className: "pe-obj-media pe-ma pe-ma-plot", role: p.alt ? "img" : undefined, "aria-label": p.alt });
  }

  /* ---------------- PartFrames ---------------- */
  /* Thin frames around the parts of an object, each with a code, all wired to one hub: the inspection look. */
  function PartFrames(p) {
    var frames = p.frames || [], hub = p.hub;
    /* drawn in pixel space (measured), so lines can draw in with a dash and keep a 1px stroke at any size */
    var ref = useRef(null), st = useState(null), size = st[0], setSize = st[1];
    useEffect(function () {
      var el = ref.current; if (!el) return;
      var m = function () { var W = el.clientWidth, H = el.clientHeight; if (W && H) setSize(function (o) { return o && o.W === W && o.H === H ? o : { W: W, H: H }; }); };
      m(); var ro = new ResizeObserver(m); ro.observe(el);
      return function () { ro.disconnect(); };
    }, []);
    var W = size ? size.W : 100, H = size ? size.H : 100, X = function (v) { return v / 100 * W; }, Y = function (v) { return v / 100 * H; };
    return h("svg", { ref: ref, className: cx("pe-frames", p.className), viewBox: "0 0 " + W + " " + H, "aria-hidden": "true" },
      size ? [
        hub ? frames.map(function (f, i) {
          return h("line", { key: "l" + i, x1: X(hub.x), y1: Y(hub.y), x2: X(f.x + (f.x + f.w / 2 > hub.x ? 0 : f.w)), y2: Y(f.y), pathLength: 1, className: "pe-frames-l pe-ma pe-ma-draw", style: { "--i": i } });
        }) : null,
        frames.map(function (f, i) {
          return h("g", { key: "f" + i },
            h("rect", { x: X(f.x), y: Y(f.y), width: X(f.w), height: Y(f.h), pathLength: 1, className: "pe-frames-r pe-ma pe-ma-draw", style: { "--i": i + 1 } }),
            h("rect", { x: X(f.x) - 2.5, y: Y(f.y) - 2.5, width: 5, height: 5, className: "pe-frames-n" }));
        }),
        hub ? h("rect", { key: "hub", x: X(hub.x) - 3, y: Y(hub.y) - 3, width: 6, height: 6, className: "pe-frames-n" }) : null
      ] : null);
  }
  function PartLabels(p) {
    var frames = p.frames || [], hub = p.hub;
    return h("div", { className: "pe-frames-labels", "aria-hidden": "true" },
      frames.map(function (f, i) { return f.code ? h("span", { key: i, className: "pe-ma pe-ma-type", style: { left: f.x + "%", top: (f.y + f.h) + "%", "--i": i + 2 } }, f.code) : null; }),
      hub && hub.label ? h("span", { className: "is-hub pe-ma pe-ma-type", style: { left: hub.x + "%", top: hub.y + "%" } }, hub.label) : null);
  }

  /* ================= Signature items: objects in 3D ================= */
  /* CSS 3D, no WebGL: runs in every preview and on phones, and reads the same tokens as the rest. */

  function useDragRotate(init) {
    var st = useState({ x: init.x, y: init.y }), rot = st[0], setRot = st[1];
    var drag = useRef(null);
    var handlers = {
      onPointerDown: function (e) { if (e.target.closest && e.target.closest("button")) return; drag.current = { px: e.clientX, py: e.clientY, x: rot.x, y: rot.y }; if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId); },
      onPointerMove: function (e) {
        if (!drag.current) return;
        var d = drag.current;
        setRot({ x: Math.max(-60, Math.min(60, d.x - (e.clientY - d.py) * 0.4)), y: d.y + (e.clientX - d.px) * 0.5 });
      },
      onPointerUp: function () { drag.current = null; },
      onPointerCancel: function () { drag.current = null; }
    };
    return [rot, setRot, handlers];
  }

  /* a face is an image with a finish, or any React node; frames sit on top and turn with it */
  function Face(p) {
    var media = p.node ? p.node : p.src ? h(ObjectRender, { src: p.src, finish: p.finish, tone: p.tone, alt: p.alt, invert: p.invert, cutout: p.cutout }) : null;
    return h(React.Fragment, null, media,
      p.frames ? h(PartFrames, { frames: p.frames, hub: p.hub }) : null,
      p.frames ? h(PartLabels, { frames: p.frames, hub: p.hub }) : null);
  }

  /* ---------------- Card3D ---------------- */
  function Card3D(p) {
    var w = p.width || 340, ratio = p.ratio || 1.586, depth = p.depth == null ? 4 : p.depth;
    var hgt = Math.round(w / ratio);
    var r = useDragRotate({ x: p.tiltX == null ? 14 : p.tiltX, y: p.tiltY == null ? -24 : p.tiltY }), rot = r[0], setRot = r[1];
    var fin = p.finish || "original";
    var line = fin !== "original";
    var gapZ = line ? 2 : 1, nLayers = line ? Math.max(6, depth * 3) : depth;
    var layers = [];
    for (var i = 1; i < nLayers; i++) layers.push(h("div", { key: i, className: "pe-obj-layer", style: { transform: "translateZ(" + (-i * gapZ) + "px)" } }));
    var backZ = line ? nLayers * gapZ : depth;
    var flip = function () { setRot({ x: rot.x, y: rot.y + 180 }); };
    var sref = useRef(null), on = useInView(sref, { amount: 0.3 });
    var cut = p.cutout && p.front ? "url(" + p.front + ")" : null;
    return h("div", Object.assign({ ref: sref, className: cx("pe-obj-stage", "pe-m", on && "is-in", p.float !== false && "is-float", p.className), style: Object.assign({ "--w": w + "px", "--h": hgt + "px", "--rad": (p.radius == null ? Math.round(w * 0.045) : p.radius) + "px", "--cut": cut || undefined }, p.style), role: "group", "aria-label": p.alt || p.label }, r[2]),
      h("div", { className: "pe-obj-shadow", "aria-hidden": "true" }),
      h("div", { className: "pe-obj-settle pe-ma" },
      h("div", { className: cx("pe-obj", line && "is-line", line && "is-" + fin, cut && "is-cutout", p.tone === "event" && "is-tone-event"), style: { transform: "rotateX(" + rot.x + "deg) rotateY(" + rot.y + "deg)" } },
        h("div", { className: "pe-obj-face pe-obj-front" }, cut && line ? h("i", { className: "pe-obj-occlude", "aria-hidden": "true" }) : null, h(Face, { src: p.front, node: p.frontNode, finish: fin, tone: p.tone, alt: p.alt, invert: p.invert, frames: p.frames, hub: p.hub }), line || cut ? null : h("i", { className: "pe-obj-sheen", "aria-hidden": "true" })),
        layers,
        h("div", { className: "pe-obj-face pe-obj-back", style: { transform: "rotateY(180deg) translateZ(" + backZ + "px)" } }, cut && !p.back && !p.backNode ? h("i", { className: "pe-obj-backing" }) : h(Face, { src: p.back, node: p.backNode, finish: fin, tone: p.tone })))),
      p.controls !== false ? h("button", { type: "button", className: "pe-obj-flip", onClick: flip }, "Draai om") : null);
  }

  /* ---------------- CardBack (system back for a card-shaped object) ---------------- */
  function CardBack(p) {
    var ev = getEvent(p.event) || {};
    return h("div", { className: "pe-cback" },
      h("i", { className: "pe-cback-stripe" }),
      h("div", { className: "pe-cback-sig" }, h("span", null, p.signLabel || "Handtekening"), h("b", null, p.code || ev.dossier || "")),
      h("dl", { className: "pe-cback-spec" },
        (p.items || [["Object", p.object || "Loyalty card"], ["Event", ev.name], ["ID", p.code || ev.dossier]]).filter(function (it) { return it[1]; }).map(function (it, i) {
          return h("div", { key: i }, h("dt", null, it[0]), h("dd", null, it[1]));
        })),
      h("span", { className: "pe-cback-mark" }, p.footer || "Remake PRJCT Events"));
  }

  /* ---------------- BillFace (system remake of a party banknote) ---------------- */
  function rosette(cx0, cy0, R, rr, d, turns, steps) {
    var pts = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps * Math.PI * 2 * turns;
      var x = (R - rr) * Math.cos(t) + d * Math.cos((R - rr) / rr * t);
      var y = (R - rr) * Math.sin(t) - d * Math.sin((R - rr) / rr * t);
      pts.push((cx0 + x).toFixed(1) + "," + (cy0 + y).toFixed(1));
    }
    return "M" + pts.join("L");
  }
  function BillFace(p) {
    var ev = getEvent(p.event) || {};
    var name = (p.name || ev.name || "").toUpperCase();
    var W = 640, H = 272;
    var guill = [];
    for (var k = 0; k < 7; k++) guill.push(h("path", { key: k, d: rosette(W / 2, H / 2, 98 - k * 3, 23 + k, 38 - k * 2, 23, 1600), className: "pe-bill-g" }));
    var borderLines = [];
    for (var b = 0; b < 26; b++) borderLines.push(h("path", { key: b, d: "M" + (12 + b * 0.6) + "," + (12 + b * 0.6) + "H" + (W - 12 - b * 0.6) + "V" + (H - 12 - b * 0.6) + "H" + (12 + b * 0.6) + "Z", className: b % 5 === 0 ? "pe-bill-b2" : "pe-bill-b" }));
    return h("svg", { viewBox: "0 0 " + W + " " + H, className: "pe-bill", role: "img", "aria-label": p.alt || ("Remake van het " + (ev.name || "") + "-feestbiljet") },
      h("rect", { x: 0, y: 0, width: W, height: H, className: "pe-bill-paper" }),
      borderLines,
      h("g", null, guill),
      h("circle", { cx: W / 2, cy: H / 2, r: 62, className: "pe-bill-med" }),
      h("text", { x: W / 2, y: H / 2 + 22, textAnchor: "middle", className: "pe-bill-code" }, p.code || ev.code || ""),
      h("text", { x: 52, y: 70, className: "pe-bill-den" }, p.value || "1"),
      h("text", { x: W - 52, y: H - 44, textAnchor: "end", className: "pe-bill-den" }, p.value || "1"),
      h("text", { x: W / 2, y: 52, textAnchor: "middle", className: "pe-bill-title" }, name),
      h("text", { x: W / 2, y: H - 40, textAnchor: "middle", className: "pe-bill-sub" }, p.line || "Geldig op de dansvloer. Geen wettig betaalmiddel"),
      h("text", { x: 52, y: H - 44, className: "pe-bill-serial" }, p.serial || ((ev.dossier || "PE") + " 000001")),
      h("text", { x: W - 52, y: 70, textAnchor: "end", className: "pe-bill-serial" }, p.serial || ((ev.dossier || "PE") + " 000001")));
  }

  /* ---------------- TVStack3D ---------------- */
  function TVStack3D(p) {
    var cols = p.cols || 3, rows = p.rows || 3, tw = p.tvWidth || 150, th = Math.round(tw * 0.78), td = Math.round(tw * 0.8);
    var screens = p.screens || [];
    var r = useDragRotate({ x: -10, y: -32 }), rot = r[0];
    var tvs = [];
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
      var i = y * cols + x, sc = screens[i % Math.max(1, screens.length)] || {};
      var content = p.finish === "contour" ? h("span", { className: "pe-tv-rings" }, h("i"), h("i"), h("i"))
        : sc.src ? h("img", { src: sc.src, alt: "", draggable: false, style: { objectPosition: sc.pos || "50% 50%" } })
        : sc.text ? h("span", { className: "pe-tv-text" }, sc.text)
        : sc.scene ? h(StippleField, { scene: sc.scene, seed: i + 1, step: 2, tape: false })
        : h("span", { className: "pe-tv-noise" });
      tvs.push(h("div", { key: i, className: "pe-tv", style: { transform: "translate3d(" + ((x - (cols - 1) / 2) * (tw + 6)) + "px," + ((y - (rows - 1) / 2) * (th + 6)) + "px,0)" } },
        h("div", { className: "pe-tv-f pe-tv-front" },
          h("div", { className: "pe-tv-screen" + (sc.tint === false ? "" : " is-tint"), style: { animationDelay: (i * 0.37 % 2).toFixed(2) + "s" } }, h("div", { className: "pe-tv-power pe-ma", style: { "--i": [4, 1, 6, 3, 0, 7, 2, 8, 5][i % 9] } }, content), h("i", { className: "pe-tv-scan", "aria-hidden": "true" })),
          h("span", { className: "pe-tv-knobs", "aria-hidden": "true" }, h("i"), h("i"))),
        h("div", { className: "pe-tv-f pe-tv-top" }),
        h("div", { className: "pe-tv-f pe-tv-side" })));
    }
    var tref = useRef(null), ton = useInView(tref, { amount: 0.3 });
    return h("div", Object.assign({ ref: tref, className: cx("pe-obj-stage", "pe-tvstage", "pe-m", ton && "is-in", p.finish === "contour" && "is-line", p.tone === "event" && "is-tone-event", p.className), style: Object.assign({ "--tw": tw + "px", "--th": th + "px", "--td": td + "px", height: p.height || 520 }, p.style), role: "img", "aria-label": p.alt || "Stapel tv's" }, r[2]),
      h("div", { className: "pe-obj-shadow is-wide", "aria-hidden": "true" }),
      h("div", { className: "pe-tvstack", style: { transform: "rotateX(" + rot.x + "deg) rotateY(" + rot.y + "deg)" } }, tvs),
      p.frames ? h(PartFrames, { frames: p.frames, hub: p.hub }) : null,
      p.frames ? h(PartLabels, { frames: p.frames, hub: p.hub }) : null);
  }

  /* ---------------- SignatureItem ---------------- */
  function SignatureItem(p) {
    var ev = getEvent(p.event) || {};
    var body = h("article", { className: cx("pe-sig", p.className) },
      h("div", { className: cx("pe-sig-stage", p.stage && "is-" + p.stage) }, p.children,
        p.annotations ? p.annotations.map(function (a, i) {
          return h("div", { key: i, className: "pe-photo-ann", style: { left: a.x + "%", top: a.y + "%" } }, h(Annotation, { label: a.label, caption: a.caption, tone: a.tone, direction: a.direction || "down", length: a.length == null ? 40 : a.length }));
        }) : null),
      h("div", { className: "pe-sig-label" },
        h("div", { className: "pe-sig-n" }, h("span", { className: "pe-sig-num" }, p.number ? pad(p.number) : ""), " Signature item" + (ev.name ? " van " + ev.name : "")),
        h("h3", { className: "pe-sig-t" }, p.title),
        p.text ? h("p", { className: "pe-sig-p" }, p.text) : null,
        h(SpecSheet, { items: p.spec || [] }),
        h("div", { className: "pe-row", style: { gap: "8px" } },
          p.remake ? h(Tag, { tone: "paper" }, "Remake") : h(Tag, { tone: "outline" }, "Origineel"),
          p.tag ? h(Tag, { tone: "event" }, p.tag) : null),
        p.footer || null));
    return p.event ? h(EventScope, { event: p.event, inline: true }, body) : body;
  }

  /* ---------------- SignatureWall ---------------- */
  /* All objects of one event side by side, each on its own stage with its dossier code: the collection view. */
  function SignatureWall(p) {
    var items = p.items || [];
    var body = h("div", { className: cx("pe-wall", p.className), style: { "--wall-cols": p.columns || Math.min(4, items.length || 1) } },
      items.map(function (it, i) {
        return h("figure", { key: i, className: cx("pe-wall-tile", "pe-sig-stage", it.stage && "is-" + it.stage) },
          h("div", { className: "pe-wall-obj" }, it.node),
          h("figcaption", { className: "pe-wall-cap" }, h("span", { className: "pe-wall-code" }, it.code), h("span", { className: "pe-wall-t" }, it.title)));
      }));
    return p.event ? h(EventScope, { event: p.event, inline: true }, body) : body;
  }

  var api = {
    Button: Button, Tag: Tag, Annotation: Annotation, MetaBar: MetaBar, Wordmark: Wordmark, SiteHeader: SiteHeader, Footer: Footer,
    StatStrip: StatStrip, EventCard: EventCard, EventScope: EventScope, EventMark: EventMark, SpecSheet: SpecSheet, ProcessSteps: ProcessSteps, CompareCard: CompareCard, SegmentedControl: SegmentedControl,
    Field: Field, StepIndicator: StepIndicator, CaptionBar: CaptionBar, StippleField: StippleField, SocialSlide: SocialSlide, HeroBriefing: HeroBriefing,
    Toggle: Toggle, MetricPanel: MetricPanel, StatTile: StatTile, BarStrip: BarStrip, RowList: RowList, FeatureStrip: FeatureStrip,
    HalftoneField: HalftoneField, PhotoFrame: PhotoFrame, ContactSheet: ContactSheet, PhotoHero: PhotoHero, ReportBento: ReportBento,
    stipple: stipple, halftone: halftone, duotone: duotone,
    Card3D: Card3D, CardBack: CardBack, BillFace: BillFace, TVStack3D: TVStack3D, SignatureItem: SignatureItem, SignatureWall: SignatureWall,
    ObjectRender: ObjectRender, PartFrames: PartFrames, PartLabels: PartLabels, bitmap: bitmap, contour: contour,
    Reveal: Reveal, CountUp: CountUp, useInView: useInView, useReducedMotion: useReducedMotion, motion: MOTION,
    events: EVENTS, registerEvent: registerEvent, getEvent: getEvent, useEvent: useEvent
  };
  window.PE = Object.assign(window.PE || {}, api);
})();
