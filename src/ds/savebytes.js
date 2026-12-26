/* @ds-bundle: {"format":4,"namespace":"SaveBytes","components":[{"name":"Icon"},{"name":"Mark"},{"name":"ThemeStudio"},{"name":"Button"},{"name":"TextButton"},{"name":"Chip"},{"name":"ChipGroup"},{"name":"Segmented"},{"name":"Field"},{"name":"PickList"},{"name":"WrittenLine"},{"name":"MedicineLine"},{"name":"StatusBadge"},{"name":"PatientHeader"},{"name":"Suggestion"},{"name":"ExamRow"},{"name":"NumPad"},{"name":"Flowsheet"},{"name":"TrendSpark"},{"name":"BandChart"},{"name":"BodyMap"},{"name":"TokenBoard"},{"name":"SignBar"},{"name":"QueueRow"},{"name":"EmptyState"},{"name":"Skeleton"},{"name":"SkeletonList"},{"name":"SkeletonLine"},{"name":"SkeletonBlock"},{"name":"NavRail"},{"name":"CommandMenu"},{"name":"Toast"},{"name":"Letterhead"},{"name":"ConsultScreen"},{"name":"FrontDesk"},{"name":"PatientRecord"},{"name":"SiteHeader"},{"name":"AnnouncementBar"},{"name":"Hero"},{"name":"ConvergeHero"},{"name":"SignalHero"},{"name":"ProductHero"},{"name":"ChapterHeading"},{"name":"ProductCard"},{"name":"PictureCard"},{"name":"CardGrid"},{"name":"SpecGrid"},{"name":"QuotePair"},{"name":"ClosingBlock"},{"name":"LaunchPage"},{"name":"NewsList"},{"name":"NewsEntry"},{"name":"FeatureRow"},{"name":"SiteFooter"},{"name":"AppCard"},{"name":"AppTabBar"},{"name":"WebsiteHome"},{"name":"PatientAppHome"}]} */
/* SaveBytes Design System: one foundation, two flavours (clinic, consumer). Classic script; needs window.React and window.ReactDOM 18. */
/* Made into a module for the Next.js site: React is imported, and the components come back as an object
   instead of window.SaveBytes. Everything else is the design bundle, unchanged. */
import * as React from 'react';
function makeSaveBytes() {
  "use strict";
  // React is imported here instead of read from window.React.
  var h = React.createElement;
  var useState = React.useState, useEffect = React.useEffect, useRef = React.useRef, useMemo = React.useMemo, Fragment = React.Fragment;

  function cx() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) { var a = arguments[i]; if (a) out.push(a); }
    return out.join(" ");
  }
  function omit(o, keys) { var r = {}; for (var k in o) { if (keys.indexOf(k) < 0) r[k] = o[k]; } return r; }

  /* ---------- Colour maths (OKLCH) ---------- */
  function hexToRgb(hex) {
    var s = String(hex).replace("#", "");
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    return [parseInt(s.slice(0, 2), 16) / 255, parseInt(s.slice(2, 4), 16) / 255, parseInt(s.slice(4, 6), 16) / 255];
  }
  function toLin(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function fromLin(c) { return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }
  function rgbToHex(rgb) {
    return "#" + rgb.map(function (c) { var v = Math.round(Math.min(1, Math.max(0, c)) * 255); return (v < 16 ? "0" : "") + v.toString(16); }).join("");
  }
  function hexToOklch(hex) {
    var c = hexToRgb(hex).map(toLin);
    var l = 0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2];
    var m = 0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2];
    var s = 0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2];
    l = Math.cbrt(l); m = Math.cbrt(m); s = Math.cbrt(s);
    var L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720033 * s;
    var A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    var B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    var C = Math.sqrt(A * A + B * B); var H = Math.atan2(B, A) * 180 / Math.PI; if (H < 0) H += 360;
    return { l: L, c: C, h: H };
  }
  function oklchToRgbRaw(L, C, H) {
    var a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
    var l = L + 0.3963377774 * a + 0.2158037573 * b;
    var m = L - 0.1055613458 * a - 0.0638541728 * b;
    var s = L - 0.0894841775 * a - 1.2914855480 * b;
    l = l * l * l; m = m * m * m; s = s * s * s;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  }
  function oklchToHex(L, C, H) {
    /* Keep the hue and lightness; lower chroma until the colour fits sRGB. */
    var c = C, rgb;
    for (var i = 0; i < 40; i++) {
      rgb = oklchToRgbRaw(L, c, H);
      if (rgb.every(function (v) { return v >= -0.0005 && v <= 1.0005; })) break;
      c *= 0.92;
    }
    return rgbToHex(rgb.map(fromLin));
  }
  function luminance(hex) { var c = hexToRgb(hex).map(toLin); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function contrastRatio(a, b) {
    var la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  /* Move lightness until the pair reaches the target ratio. dir -1 darkens, +1 lightens. */
  function fitL(L, C, H, against, target, dir) {
    var l = L, hex = oklchToHex(l, C, H);
    for (var i = 0; i < 80 && contrastRatio(hex, against) < target; i++) { l = Math.max(0, Math.min(1, l + dir * 0.01)); hex = oklchToHex(l, C, H); }
    return hex;
  }

  /* ---------- Theme generator ---------- */
  /* Three inputs, like Linear's: base (the neutral tint), accent (the brand), contrast (0 to 100).
     Returns CSS variables for the three themes. Status colours are never generated: they stay fixed. */
  function createTheme(opts) {
    opts = opts || {};
    var acc = hexToOklch(opts.accent || "#2f5bff");
    var base = hexToOklch(opts.base || "#0b1b33");
    var k = Math.max(0, Math.min(100, opts.contrast == null ? 30 : opts.contrast)) / 100;
    var H = acc.h, C = Math.min(acc.c, 0.2), bh = base.h, bc = Math.min(base.c, 0.04);
    function theme(mode) {
      var dark = mode === "dark", hc = mode === "contrast";
      var surface = dark ? oklchToHex(0.235, bc * 1.1, bh) : "#ffffff";
      var text = dark ? oklchToHex(0.97, bc * 0.2, bh) : oklchToHex(hc ? 0.12 : 0.21 - k * 0.06, bc, bh);
      var textTarget = hc ? 7 : 4.5;
      var brand = dark ? fitL(0.74, C * 0.8, H, surface, 4.5, 1) : fitL(hc ? 0.42 : 0.56 - k * 0.06, C, H, "#ffffff", hc ? 7 : 4.5, -1);
      var onBrand = dark ? oklchToHex(0.21, bc, bh) : "#ffffff";
      var bl = hexToOklch(brand).l;
      var v = {
        "color-surface": surface,
        "color-surface-subtle": dark ? oklchToHex(0.27, bc, bh) : (hc ? "#ffffff" : oklchToHex(0.982 - k * 0.01, bc * 0.3, bh)),
        "color-surface-sunken": dark ? oklchToHex(0.19, bc, bh) : oklchToHex(0.96 - k * 0.02, bc * 0.4, bh),
        "color-line": dark ? oklchToHex(0.34 + k * 0.05, bc, bh) : (hc ? oklchToHex(0.5, bc, bh) : oklchToHex(0.92 - k * 0.06, bc * 0.5, bh)),
        "color-line-strong": dark ? oklchToHex(0.45 + k * 0.05, bc, bh) : oklchToHex(hc ? 0.38 : 0.84 - k * 0.08, bc * 0.6, bh),
        "color-text": text,
        "color-text-secondary": fitL(dark ? 0.88 : 0.4, bc, bh, surface, textTarget, dark ? 1 : -1),
        "color-text-muted": fitL(dark ? 0.78 : 0.5, bc, bh, surface, textTarget, dark ? 1 : -1),
        "color-brand": brand,
        "color-brand-hover": oklchToHex(bl + (dark ? 0.05 : -0.06), C, H),
        "color-brand-pressed": oklchToHex(bl + (dark ? 0.1 : -0.12), C, H),
        "color-brand-soft": dark ? oklchToHex(0.31, C * 0.35, H) : oklchToHex(0.965, C * 0.12, H),
        "color-on-brand": onBrand,
        "color-link": dark ? fitL(0.8, C * 0.7, H, surface, 4.5, 1) : fitL(0.48, C, H, "#ffffff", hc ? 7 : 4.5, -1),
        "color-focus-ring": dark ? oklchToHex(0.78, C * 0.7, H) : (hc ? text : brand),
        "color-info": dark ? fitL(0.8, C * 0.7, H, surface, 4.5, 1) : fitL(0.48, C, H, "#ffffff", hc ? 7 : 4.5, -1),
        "color-series-1": brand
      };
      v["color-brand-ink"] = dark ? fitL(0.88, C * 0.5, H, v["color-brand-soft"], 4.5, 1) : fitL(0.42, C, H, v["color-brand-soft"], hc ? 7 : 4.5, -1);
      v["color-info-soft"] = v["color-brand-soft"];
      if (contrastRatio(onBrand, brand) < (hc ? 7 : 4.5)) v["color-on-brand"] = dark ? "#000000" : "#ffffff";
      return v;
    }
    return { light: theme("light"), dark: theme("dark"), contrast: theme("contrast") };
  }

  function varsToCss(sel, vars) {
    var lines = [];
    for (var k in vars) lines.push("  --" + k + ": " + vars[k] + ";");
    return sel + " {\n" + lines.join("\n") + "\n}";
  }

  /* A clinic's own colour, scoped so Night OPD and High contrast still work. Only the brand family changes;
     neutrals and status colours stay as the system sets them. */
  function clinicTheme(accent, o) {
    o = o || {};
    var id = String(o.id || "clinic").replace(/[^a-zA-Z0-9_-]/g, "");
    var all = createTheme({ accent: accent, base: "#0b1b33", contrast: o.contrast });
    function brandOnly(v) {
      var r = {};
      ["color-brand", "color-brand-hover", "color-brand-pressed", "color-brand-soft", "color-brand-ink", "color-on-brand", "color-link", "color-focus-ring", "color-info", "color-info-soft", "color-series-1"].forEach(function (k) { r[k] = v[k]; });
      return r;
    }
    var vars = { light: brandOnly(all.light), dark: brandOnly(all.dark), contrast: brandOnly(all.contrast) };
    var s = '[data-clinic="' + id + '"]';
    var css = [
      varsToCss(s + ', [data-theme="light"] ' + s + ", " + s + '[data-theme="light"]', vars.light),
      varsToCss('[data-theme="dark"] ' + s + ", " + s + '[data-theme="dark"]', vars.dark),
      varsToCss('[data-theme="contrast"] ' + s + ", " + s + '[data-theme="contrast"]', vars.contrast)
    ].join("\n");
    return {
      id: id, vars: vars, css: css,
      apply: function (scope) {
        if (typeof document === "undefined") return;
        var elId = "sb-clinic-" + id, el = document.getElementById(elId);
        if (!el) { el = document.createElement("style"); el.id = elId; document.head.appendChild(el); }
        el.textContent = css;
        if (scope && scope.setAttribute) scope.setAttribute("data-clinic", id);
      }
    };
  }

  /* Display size: one number scales every control. Paper is never scaled. */
  var DISPLAY_SIZES = [{ id: "compact", label: "Compact", scale: 0.875 }, { id: "standard", label: "Standard", scale: 1 }, { id: "large", label: "Large", scale: 1.125 }, { id: "xlarge", label: "Extra large", scale: 1.25 }];
  /* Takes a size id ("compact" | "standard" | "large" | "xlarge") and sets data-size, which sets --ui-scale.
     Unknown values fall back to Standard. Call before first paint with the stored choice (key sb-size). */
  function setUiScale(size, scope) {
    var el = scope || (typeof document !== "undefined" ? document.documentElement : null);
    var known = DISPLAY_SIZES.filter(function (d) { return d.id === size; })[0];
    if (el) el.setAttribute("data-size", known ? known.id : "standard");
  }

  /* Mantine 7 and 8: one theme object built from the same tokens. Colour values stay CSS variables,
     so Night OPD, High contrast and a clinic's own colour keep working inside Mantine. */
  var BLUE = ["#eef2ff", "#dce4ff", "#b9c8ff", "#93aaff", "#6e8cff", "#4e72ff", "#2f5bff", "#2448e0", "#1b37b8", "#142a8c"];
  var NAVY = ["#f5f7fa", "#eef1f5", "#e3e7ee", "#c5ccd8", "#8a94a6", "#6b7588", "#5a6478", "#3d4a5c", "#1f2d44", "#0b1b33"];
  function toMantineTheme(o) {
    o = o || {};
    var consumer = o.flavour === "consumer";
    return {
      primaryColor: "brand",
      primaryShade: { light: 6, dark: 4 },
      colors: { brand: BLUE.slice(), navy: NAVY.slice() },
      white: "#ffffff",
      black: "#0b1b33",
      fontFamily: '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
      fontFamilyMonospace: '"IBM Plex Mono", ui-monospace, "SF Mono", Menlo, monospace',
      headings: { fontFamily: '"IBM Plex Sans", system-ui, sans-serif', fontWeight: "600", sizes: { h1: { fontSize: "32px", lineHeight: "40px" }, h2: { fontSize: "24px", lineHeight: "32px" }, h3: { fontSize: "18px", lineHeight: "26px" }, h4: { fontSize: "15px", lineHeight: "22px" } } },
      radius: { xs: "4px", sm: "6px", md: "10px", lg: "16px", xl: "16px" },
      defaultRadius: consumer ? "md" : "sm",
      spacing: consumer ? { xs: "8px", sm: "12px", md: "24px", lg: "32px", xl: "48px" } : { xs: "4px", sm: "8px", md: "12px", lg: "16px", xl: "24px" },
      fontSizes: { xs: "12px", sm: "13px", md: consumer ? "16px" : "14px", lg: "16px", xl: "18px" },
      lineHeights: { xs: "1.33", sm: "1.38", md: consumer ? "1.62" : "1.43", lg: "1.6", xl: "1.55" },
      focusRing: "auto",
      cursorType: "pointer",
      autoContrast: true,
      respectReducedMotion: true,
      other: { flavour: consumer ? "consumer" : "clinic", tokens: "Read colours as CSS variables from tokens.css; set --ui-scale for display size.", tapMin: consumer ? 48 : 44 },
      components: {
        Button: { defaultProps: { radius: consumer ? "md" : "sm", size: consumer ? "md" : "sm" }, styles: { root: { fontWeight: 500 } } },
        TextInput: { defaultProps: { radius: consumer ? "md" : "sm" }, styles: { input: { borderColor: "var(--color-border-control)", background: "var(--color-surface)", color: "var(--color-text)" }, label: { fontWeight: 500, fontSize: "13px", color: "var(--color-text-secondary)" } } },
        Chip: { defaultProps: { radius: "9999px", size: "sm", variant: "outline" } },
        Badge: { defaultProps: { radius: "9999px", variant: "light" }, styles: { root: { textTransform: "none", fontWeight: 500, letterSpacing: 0 } } },
        Paper: { defaultProps: { radius: consumer ? "lg" : "md", withBorder: true, shadow: "none" } },
        Modal: { defaultProps: { radius: "lg", overlayProps: { backgroundOpacity: 1, color: "var(--color-overlay)" } } },
        /* Single choice: Radio.Group of Radio.Card, each with Radio.Indicator before the label. Never SegmentedControl, the grey tray. */
        RadioCard: { defaultProps: { radius: consumer ? "md" : "sm", withBorder: true }, styles: { card: { borderColor: "var(--color-border-control)", background: "var(--color-surface)" } } },
        Tooltip: { defaultProps: { openDelay: 300 } },
        /* Ctrl K: use @mantine/spotlight with these defaults; always pair it with a visible search button. */
        Spotlight: { defaultProps: { shortcut: ["mod + K"], radius: "lg", nothingFound: "Nothing matches. Try a name, UHID or phone number.", highlightQuery: true, scrollable: true, maxHeight: 360 } }
      }
    };
  }
  /* Pair with MantineProvider's cssVariablesResolver so Mantine's own surfaces follow the tokens. */
  function mantineCssVariablesResolver() {
    var v = { "--mantine-color-body": "var(--color-surface)", "--mantine-color-text": "var(--color-text)", "--mantine-color-dimmed": "var(--color-text-muted)", "--mantine-color-default-border": "var(--color-line-strong)", "--mantine-color-anchor": "var(--color-link)", "--mantine-color-error": "var(--color-danger)", "--mantine-color-placeholder": "var(--color-text-muted)" };
    return { variables: {}, light: v, dark: v };
  }

  /* ---------- Icons: Lucide (ISC licence, lucide.dev), copied into this bundle so nothing loads from a CDN ---------- */
  var ICONS = {"replay":[["path",{"d":"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{"d":"M3 3v5h5"}]],"message":[["path",{"d":"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}]],"circle":[["circle",{"cx":"12","cy":"12","r":"10"}]],"check":[["path",{"d":"M20 6 9 17l-5-5"}]],"x":[["path",{"d":"M18 6 6 18"}],["path",{"d":"m6 6 12 12"}]],"plus":[["path",{"d":"M5 12h14"}],["path",{"d":"M12 5v14"}]],"minus":[["path",{"d":"M5 12h14"}]],"triangle":[["path",{"d":"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],["path",{"d":"M12 9v4"}],["path",{"d":"M12 17h.01"}]],"octagon":[["path",{"d":"m15 9-6 6"}],["path",{"d":"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z"}],["path",{"d":"m9 9 6 6"}]],"info":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 16v-4"}],["path",{"d":"M12 8h.01"}]],"up":[["path",{"d":"m5 12 7-7 7 7"}],["path",{"d":"M12 19V5"}]],"down":[["path",{"d":"M12 5v14"}],["path",{"d":"m19 12-7 7-7-7"}]],"search":[["path",{"d":"m21 21-4.34-4.34"}],["circle",{"cx":"11","cy":"11","r":"8"}]],"home":[["path",{"d":"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{"d":"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]],"users":[["path",{"d":"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["path",{"d":"M16 3.128a4 4 0 0 1 0 7.744"}],["path",{"d":"M22 21v-2a4 4 0 0 0-3-3.87"}],["circle",{"cx":"9","cy":"7","r":"4"}]],"calendar":[["path",{"d":"M8 2v3"}],["path",{"d":"M16 2v3"}],["rect",{"x":"3","y":"3","width":"18","height":"18","rx":"2"}],["path",{"d":"M3 9h18"}],["path",{"d":"m9 15 2 2 4-4"}]],"note":[["path",{"d":"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{"d":"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{"d":"M10 9H8"}],["path",{"d":"M16 13H8"}],["path",{"d":"M16 17H8"}]],"pill":[["path",{"d":"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7"}],["path",{"d":"m8.5 8.5 7 7"}]],"settings":[["path",{"d":"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{"cx":"12","cy":"12","r":"3"}]],"chevronRight":[["path",{"d":"m9 18 6-6-6-6"}]],"chevronDown":[["path",{"d":"m6 9 6 6 6-6"}]],"chevronLeft":[["path",{"d":"m15 18-6-6 6-6"}]],"clock":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 6v6l4 2"}]],"receipt":[["path",{"d":"M12 17V7"}],["path",{"d":"M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8"}],["path",{"d":"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z"}]],"mic":[["path",{"d":"M12 19v3"}],["path",{"d":"M19 10v2a7 7 0 0 1-14 0v-2"}],["rect",{"x":"9","y":"2","width":"6","height":"13","rx":"3"}]],"edit":[["path",{"d":"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}],["path",{"d":"m15 5 4 4"}]],"printer":[["path",{"d":"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}],["path",{"d":"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"}],["rect",{"x":"6","y":"14","width":"12","height":"8","rx":"1"}]],"stethoscope":[["path",{"d":"M11 2v2"}],["path",{"d":"M5 2v2"}],["path",{"d":"M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"}],["path",{"d":"M8 15a6 6 0 0 0 12 0v-3"}],["circle",{"cx":"20","cy":"10","r":"2"}]],"heart":[["path",{"d":"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"}],["path",{"d":"M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"}]],"activity":[["path",{"d":"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"}]],"user":[["path",{"d":"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"}],["circle",{"cx":"12","cy":"7","r":"4"}]],"menu":[["path",{"d":"M4 5h16"}],["path",{"d":"M4 12h16"}],["path",{"d":"M4 19h16"}]],"sun":[["circle",{"cx":"12","cy":"12","r":"4"}],["path",{"d":"M12 2v2"}],["path",{"d":"M12 20v2"}],["path",{"d":"m4.93 4.93 1.41 1.41"}],["path",{"d":"m17.66 17.66 1.41 1.41"}],["path",{"d":"M2 12h2"}],["path",{"d":"M20 12h2"}],["path",{"d":"m6.34 17.66-1.41 1.41"}],["path",{"d":"m19.07 4.93-1.41 1.41"}]],"moon":[["path",{"d":"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"}]],"contrast":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 18a6 6 0 0 0 0-12z"}]],"globe":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"}],["path",{"d":"M2 12h20"}]],"phone":[["path",{"d":"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"}]],"lock":[["rect",{"width":"18","height":"11","x":"3","y":"11","rx":"2","ry":"2"}],["path",{"d":"M7 11V7a5 5 0 0 1 10 0v4"}]],"shield":[["path",{"d":"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{"d":"m9 12 2 2 4-4"}]],"more":[["circle",{"cx":"12","cy":"12","r":"1"}],["circle",{"cx":"19","cy":"12","r":"1"}],["circle",{"cx":"5","cy":"12","r":"1"}]],"undo":[["path",{"d":"M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"}],["path",{"d":"m12 9 6 6"}],["path",{"d":"m18 9-6 6"}]],"keyboard":[["path",{"d":"M10 8h.01"}],["path",{"d":"M12 12h.01"}],["path",{"d":"M14 8h.01"}],["path",{"d":"M16 12h.01"}],["path",{"d":"M18 8h.01"}],["path",{"d":"M6 8h.01"}],["path",{"d":"M7 16h10"}],["path",{"d":"M8 12h.01"}],["rect",{"width":"20","height":"16","x":"2","y":"4","rx":"2"}]],"flask":[["path",{"d":"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"}],["path",{"d":"M6.453 15h11.094"}],["path",{"d":"M8.5 2h7"}]],"body":[["path",{"d":"M12 8v6"}],["path",{"d":"m16 21-.59-1.27A32.6 32.6 0 0 0 12 14a32.6 32.6 0 0 0-3.41 5.73L8 21"}],["path",{"d":"M5 6s3.5 2 7 2 7-2 7-2"}],["circle",{"cx":"12","cy":"4","r":"1","fill":"currentColor"}]],"file":[["path",{"d":"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{"d":"M14 2v5a1 1 0 0 0 1 1h5"}]],"arrowRight":[["path",{"d":"M5 12h14"}],["path",{"d":"m12 5 7 7-7 7"}]],"door":[["path",{"d":"M10 21H2"}],["path",{"d":"M10 3H7a2 2 0 0 0-2 2v16"}],["path",{"d":"M14 12h.01"}],["path",{"d":"M19 21V5a2 2 0 0 0-1.675-1.974l-6.163-1.013A1 1 0 0 0 10 3v18a1 1 0 0 0 1.124.992z"}],["path",{"d":"M22 21h-3"}]],"rupee":[["path",{"d":"m14 20-8-8h4c5.333 0 5.333-8 0-8"}],["path",{"d":"M6 4h12"}],["path",{"d":"M6 8h12"}]],"wand":[["path",{"d":"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"}],["path",{"d":"m14 7 3 3"}],["path",{"d":"M5 6v4"}],["path",{"d":"M19 14v4"}],["path",{"d":"M10 2v2"}],["path",{"d":"M7 8H3"}],["path",{"d":"M21 16h-4"}],["path",{"d":"M11 3H9"}]],"bell":[["path",{"d":"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{"d":"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"}]],"logout":[["path",{"d":"m16 17 5-5-5-5"}],["path",{"d":"M21 12H9"}],["path",{"d":"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"}]],"clipboard":[["rect",{"width":"8","height":"4","x":"8","y":"2","rx":"1","ry":"1"}],["path",{"d":"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{"d":"m9 14 2 2 4-4"}]],"userPlus":[["path",{"d":"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{"cx":"9","cy":"7","r":"4"}],["line",{"x1":"19","x2":"19","y1":"8","y2":"14"}],["line",{"x1":"22","x2":"16","y1":"11","y2":"11"}]],"layout":[["rect",{"width":"7","height":"9","x":"3","y":"3","rx":"1"}],["rect",{"width":"7","height":"5","x":"14","y":"3","rx":"1"}],["rect",{"width":"7","height":"9","x":"14","y":"12","rx":"1"}],["rect",{"width":"7","height":"5","x":"3","y":"16","rx":"1"}]],"mail":[["path",{"d":"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"}],["rect",{"x":"2","y":"4","width":"20","height":"16","rx":"2"}]],"form":[["path",{"d":"M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z"}],["path",{"d":"M14.487 7.858A1 1 0 0 1 14 7V2"}],["path",{"d":"M20 19.645V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l2.516 2.516"}],["path",{"d":"M8 18h1"}]],"share":[["circle",{"cx":"18","cy":"5","r":"3"}],["circle",{"cx":"6","cy":"12","r":"3"}],["circle",{"cx":"18","cy":"19","r":"3"}],["line",{"x1":"8.59","x2":"15.42","y1":"13.51","y2":"17.49"}],["line",{"x1":"15.41","x2":"8.59","y1":"6.51","y2":"10.49"}]],"link":[["path",{"d":"m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13"}],["path",{"d":"m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11"}],["path",{"d":"m9 15 6-6"}]],"copy":[["rect",{"width":"14","height":"14","x":"8","y":"8","rx":"2","ry":"2"}],["path",{"d":"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]],"layers":[["path",{"d":"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{"d":"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{"d":"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]],"briefcase":[["path",{"d":"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"}],["rect",{"width":"20","height":"14","x":"2","y":"6","rx":"2"}]],"wallet":[["path",{"d":"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"}],["path",{"d":"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"}]],"megaphone":[["path",{"d":"M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"}],["path",{"d":"M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14"}],["path",{"d":"M8 6v8"}]],"newspaper":[["path",{"d":"M15 18h-5"}],["path",{"d":"M18 14h-8"}],["path",{"d":"M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2"}],["rect",{"width":"8","height":"4","x":"10","y":"6","rx":"1"}]],"inbox":[["polyline",{"points":"22 12 16 12 14 15 10 15 8 12 2 12"}],["path",{"d":"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11"}]],"listChecks":[["path",{"d":"M13 5h8"}],["path",{"d":"M13 12h8"}],["path",{"d":"M13 19h8"}],["path",{"d":"m3 17 2 2 4-4"}],["path",{"d":"m3 7 2 2 4-4"}]],"calculator":[["rect",{"width":"16","height":"20","x":"4","y":"2","rx":"2"}],["line",{"x1":"8","x2":"16","y1":"6","y2":"6"}],["line",{"x1":"16","x2":"16","y1":"14","y2":"18"}],["path",{"d":"M16 10h.01"}],["path",{"d":"M12 10h.01"}],["path",{"d":"M8 10h.01"}],["path",{"d":"M12 14h.01"}],["path",{"d":"M8 14h.01"}],["path",{"d":"M12 18h.01"}],["path",{"d":"M8 18h.01"}]],"folder":[["path",{"d":"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]],"sparkles":[["path",{"d":"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"}],["path",{"d":"M20 2v4"}],["path",{"d":"M22 4h-4"}],["circle",{"cx":"4","cy":"20","r":"2"}]],"rocket":[["path",{"d":"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"}],["path",{"d":"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09"}],["path",{"d":"M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z"}],["path",{"d":"M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05"}]],"arrowLeft":[["path",{"d":"m12 19-7-7 7-7"}],["path",{"d":"M19 12H5"}]],"quote":[["path",{"d":"M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"}],["path",{"d":"M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"}]],"externalLink":[["path",{"d":"M15 3h6v6"}],["path",{"d":"M10 14 21 3"}],["path",{"d":"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"}]]};
  function Icon(p) {
    var name = p.name, size = p.size || 20, label = p.label;
    var nodes = ICONS[name] || ICONS.info;
    return h("svg", { className: cx("sb-icon", p.className), width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: p.strokeWidth || 1.75, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label || undefined, "aria-hidden": label ? undefined : "true", focusable: "false", style: p.style },
      nodes.map(function (n, i) { return h(n[0], Object.assign({ key: i }, n[1])); }));
  }
  Icon.names = Object.keys(ICONS);

  /* ---------- Clinic primitives ---------- */
  function Button(p) {
    var variant = p.variant || "secondary";
    var rest = omit(p, ["variant", "size", "icon", "iconRight", "children", "className", "type"]);
    return h("button", Object.assign({ type: p.type || "button", className: cx("sb-btn", "sb-btn--" + variant, p.size && "sb-btn--" + p.size, p.className) }, rest),
      p.icon ? h(Icon, { name: p.icon, size: p.size === "sm" ? 16 : 20 }) : null,
      p.children,
      p.iconRight ? h(Icon, { name: p.iconRight, size: 16 }) : null);
  }
  /* ---------- Loading skeletons: bones that sit in the real component's own text and box classes ---------- */
  var NB = "\u00a0";
  /* A text bone takes the line height of the text it stands in for, so the row keeps its real height. */
  function Bone(w, cls) { return h("span", { className: cx("sb-bone", cls), style: { "--bone-w": w }, "aria-hidden": "true" }, NB); }
  /* A box bone keeps the real box's class (button, badge, avatar, choice), so it keeps the real size and corner. */
  function BoneBox(cls, w, style, key) { return h("span", { key: key, className: cx(cls, "sb-skel-fill"), style: Object.assign({ width: w }, style || {}), "aria-hidden": "true" }, NB); }
  function BoneIcon(size, round) { return h("span", { className: cx("sb-skel-fill sb-skel-icon", round && "sb-skel-round"), style: { width: size, height: size }, "aria-hidden": "true" }); }
  function pickW(i, list) { return list[(i || 0) % list.length]; }
  function SkeletonLine(p) { return Bone(p.width || "60%", p.className); }
  function SkeletonBlock(p) { return h("span", { className: cx("sb-skel-fill sb-skel-block", p.round && "sb-skel-round", p.className), style: { width: p.width || "100%", height: p.height || 48, borderRadius: p.radius ? "var(--radius-" + p.radius + ")" : undefined }, "aria-hidden": "true" }); }
  function TextButton(p) {
    var rest = omit(p, ["icon", "children", "className"]);
    return h("button", Object.assign({ type: "button", className: cx("sb-textbtn", p.className) }, rest),
      p.icon ? h(Icon, { name: p.icon, size: 16 }) : null, p.children);
  }
  function Chip(p) {
    var rest = omit(p, ["selected", "onToggle", "icon", "children", "className", "role"]);
    return h("button", Object.assign({ type: "button", className: cx("sb-chip", p.className), "aria-pressed": p.selected ? "true" : "false", onClick: function () { if (p.onToggle) p.onToggle(!p.selected); } }, rest),
      p.selected ? h(Icon, { name: "check", size: 16 }) : (p.icon ? h(Icon, { name: p.icon, size: 16 }) : null),
      p.children);
  }
  function norm(o) { return typeof o === "string" ? { value: o, label: o } : o; }
  function ChipGroup(p) {
    var opts = (p.options || []).map(norm);
    var max = p.max || 7;
    var multiple = p.multiple !== false;
    var value = p.value == null ? (multiple ? [] : null) : p.value;
    var st = useState(false), open = st[0], setOpen = st[1];
    var shown = open ? opts : opts.slice(0, max);
    var isOn = function (v) { return multiple ? value.indexOf(v) >= 0 : value === v; };
    function toggle(v) {
      if (!p.onChange) return;
      if (multiple) p.onChange(isOn(v) ? value.filter(function (x) { return x !== v; }) : value.concat([v]));
      else p.onChange(isOn(v) ? null : v);
    }
    return h("div", { className: "sb-chips", role: "group", "aria-label": p.label },
      shown.map(function (o) { return h(Chip, { key: o.value, selected: isOn(o.value), onToggle: function () { toggle(o.value); } }, o.label); }),
      !open && opts.length > max ? h(TextButton, { onClick: function () { setOpen(true); } }, (p.moreLabel || "More") + " (" + (opts.length - max) + ")") : null,
      p.onOther ? h(TextButton, { icon: "plus", onClick: p.onOther }, p.otherLabel || "Something else") : null);
  }
  /* Segmented: a row of separate outlined buttons, each a native radio with a dot before its label. */
  var segSeq = 0;
  function Segmented(p) {
    var opts = (p.options || []).map(norm);
    var idRef = useRef(null); if (!idRef.current) idRef.current = p.name || "sb-seg" + (++segSeq);
    return h("div", { className: cx("sb-seg", p.className), role: "radiogroup", "aria-label": p.label },
      opts.map(function (o) {
        var on = p.value === o.value;
        return h("label", { key: o.value, className: cx("sb-seg__opt", "sb-seg__opt--" + (o.tone || "brand"), on && "is-on") },
          h("input", { type: "radio", name: idRef.current, value: o.value, checked: on, disabled: o.disabled, onChange: function () { if (p.onChange) p.onChange(o.value); } }),
          h("span", { className: "sb-seg__dot", "aria-hidden": "true" }),
          h("span", { className: "sb-seg__label" }, o.label));
      }));
  }
  var fieldSeq = 0;
  function Field(p) {
    var idRef = useRef(null); if (!idRef.current) idRef.current = p.id || "sb-f" + (++fieldSeq);
    var id = idRef.current;
    var input = h(p.multiline ? "textarea" : "input", {
      id: id, value: p.value, defaultValue: p.defaultValue, placeholder: p.placeholder, inputMode: p.inputMode, lang: p.lang, rows: p.multiline ? 3 : undefined, type: p.multiline ? undefined : (p.type || "text"),
      "aria-invalid": p.error ? "true" : undefined, "aria-describedby": (p.help || p.error) ? id + "-h" : undefined,
      onChange: function (e) { if (p.onChange) p.onChange(e.target.value); }, autoFocus: p.autoFocus
    });
    return h("div", { className: cx("sb-field", p.error && "sb-field--error", p.size === "lg" && "sb-field--lg", p.className) },
      p.label ? h("label", { htmlFor: id, className: "sb-label" }, p.label) : null,
      h("div", { className: "sb-field__control" }, p.icon ? h(Icon, { name: p.icon, size: 18, className: "sb-muted" }) : null, input, p.unit ? h("span", { className: "sb-field__unit" }, p.unit) : null),
      (p.error || p.help) ? h("div", { id: id + "-h", className: "sb-field__help" }, p.error || p.help) : null);
  }
  function PickList(p) {
    var opts = (p.options || []).map(norm);
    return h("div", { className: cx("sb-pick", p.layout === "tiles" && "sb-pick--tiles"), role: "radiogroup", "aria-label": p.label },
      opts.map(function (o) {
        var on = p.value === o.value;
        return h("button", { key: o.value, type: "button", role: "radio", "aria-checked": on ? "true" : "false", className: "sb-pick__row", onClick: function () { if (p.onChange) p.onChange(o.value); } },
          p.layout === "tiles" ? null : h(Icon, { name: on ? "check" : (o.icon || "chevronRight"), size: 18, style: { opacity: on || o.icon ? 1 : 0 } }),
          h("span", null, o.label),
          o.meta ? h("span", { className: "sb-pick__meta" }, o.meta) : null);
      }));
  }
  function WrittenLine(p) {
    var s = useState(false), editing = s[0], setEditing = s[1];
    var d = useState(p.text || ""), draft = d[0], setDraft = d[1];
    var f = useState(false), saved = f[0], setSaved = f[1];
    useEffect(function () { if (!saved) return; var t = setTimeout(function () { setSaved(false); }, 950); return function () { clearTimeout(t); }; }, [saved]);
    if (editing) {
      return h("div", { className: "sb-line" },
        h("div", { className: "sb-line__edit" },
          h(Field, { value: draft, onChange: setDraft, multiline: true, label: p.label, autoFocus: true, lang: p.lang }),
          h("div", { style: { display: "flex", gap: 8 } },
            h(Button, { variant: "primary", size: "sm", onClick: function () { setEditing(false); setSaved(true); if (p.onSave) p.onSave(draft); } }, "Save"),
            h(Button, { variant: "quiet", size: "sm", onClick: function () { setDraft(p.text || ""); setEditing(false); } }, "Cancel"))));
    }
    var empty = !p.text;
    return h("div", { className: cx("sb-line", saved && "sb-line--saved"), role: "button", tabIndex: 0, "aria-label": (p.label ? p.label + ": " : "") + (p.text || p.placeholder || "") + ". Edit",
      onClick: function () { setDraft(p.text || ""); setEditing(true); },
      onKeyDown: function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setDraft(p.text || ""); setEditing(true); } } },
      h("span", { className: cx("sb-line__text", empty && "sb-muted"), lang: p.lang }, p.text || p.placeholder || "Add a line"),
      h("span", { className: "sb-line__hint" }, p.hint || "Tap to edit"));
  }
  var PARTS = [["dose", "Dose"], ["frequency", "How often"], ["timing", "When"], ["duration", "For how long"]];
  function MedicineLine(p) {
    if (p.skeleton) {
      var i = p.skeletonIndex || 0;
      return h("div", { className: "sb-med", "aria-hidden": "true" },
        h("div", { className: "sb-med__top" }, h("span", { className: "sb-med__name" }, Bone(pickW(i, ["9em", "12em", "7.5em"]))), h("span", { className: "sb-mono sb-sec" }, Bone("3.5em")), h("span", { className: "sb-cap" }, Bone("3em"))),
        h("div", { className: "sb-med__parts" }, PARTS.map(function (k, j) { return h("span", { key: k[0], className: "sb-med__part" }, Bone(pickW(i + j, ["4.5em", "6em", "5em", "3.5em"]))); })));
    }
    var parts = p.parts || {};
    return h("div", { className: "sb-med" },
      h("div", { className: "sb-med__top" },
        h("span", { className: "sb-med__name" }, p.name),
        p.strength ? h("span", { className: "sb-mono sb-sec" }, p.strength) : null,
        p.form ? h("span", { className: "sb-cap" }, p.form) : null,
        h("span", { style: { marginLeft: "auto" } }, p.onEdit ? h(TextButton, { icon: "edit", onClick: p.onEdit }, "Edit") : null)),
      h("div", { className: "sb-med__parts" },
        PARTS.map(function (k) {
          var v = parts[k[0]];
          return h("span", { key: k[0], className: cx("sb-med__part", !v && "sb-med__part--unset") }, v ? v : k[1] + " not set");
        })),
      p.stop ? h("div", { className: "sb-block sb-block--stop", role: "alert" }, h(Icon, { name: "octagon", size: 20 }), h("div", null, h("strong", null, "Stop. "), p.stop)) : null,
      p.caution ? h("div", { className: "sb-block sb-block--caution" }, h(Icon, { name: "triangle", size: 20 }), h("div", null, h("strong", null, "Check. "), p.caution)) : null);
  }
  var STATUS = {
    waiting: ["neutral", "clock", "Waiting"],
    "checked-in": ["neutral", "door", "Checked in"],
    "in-consult": ["info", "stethoscope", "In consult"],
    billing: ["neutral", "receipt", "At billing"],
    done: ["success", "check", "Done"],
    signed: ["success", "check", "Signed"],
    paid: ["success", "check", "Paid"],
    cancelled: ["neutral", "x", "Cancelled"],
    "no-show": ["neutral", "minus", "Did not come"],
    "needs-action": ["warning", "triangle", "Needs action"],
    allergy: ["danger", "octagon", "Allergy"],
    critical: ["danger", "octagon", "Critical"]
  };
  function StatusBadge(p) {
    var s = STATUS[p.status] || ["neutral", "info", p.status];
    var tone = p.tone || s[0];
    return h("span", { className: "sb-badge sb-badge--" + tone }, h(Icon, { name: p.icon || s[1], size: 14 }), p.children || p.label || s[2]);
  }

  /* ---------- Clinic patterns ---------- */
  function Flag(p) {
    if (!p.flag) return null;
    var map = { high: ["up", "high"], low: ["down", "low"], critical: ["octagon", "critical"] };
    var m = map[p.flag]; if (!m) return null;
    return h("span", { className: "sb-flag sb-flag--" + p.flag }, h(Icon, { name: m[0], size: 14 }), m[1]);
  }
  /* PatientHeader: the patient card, kept from the clinic's own patient page.
     A rounded card: initial avatar, name, age and sex, a mono row of identifiers, the allergy pill,
     outlined actions on the right, and the record's tabs under a divider inside the same card. */
  function initialsOf(name) {
    var w = String(name || "").replace(/^(Dr|Mr|Mrs|Ms|Baby)\.?\s+/i, "").trim().split(/\s+/);
    return (w[0] ? w[0][0] : "").toUpperCase();
  }
  function PatientHeader(p) {
    if (p.skeleton) {
      var nTabs = p.tabs ? p.tabs.length : (p.skeletonTabs == null ? 5 : p.skeletonTabs);
      var nAct = p.skeletonActions == null ? 2 : p.skeletonActions;
      return h("header", { className: cx("sb-phead", p.compact && "sb-phead--compact"), "aria-hidden": "true" },
        h("div", { className: "sb-phead__top" },
          h("span", { className: "sb-avatar sb-phead__avatar sb-skel-fill" }, NB),
          h("div", { className: "sb-phead__who" },
            h("div", { className: "sb-phead__l1" }, h("span", { className: "sb-phead__name" }, Bone("9.5em")), h("span", { className: "sb-phead__meta" }, Bone("5.5em")), BoneBox("sb-badge", "6.5em")),
            h("div", { className: "sb-phead__ids" }, h("span", { className: "sb-phead__id" }, Bone("9em")), h("span", { className: "sb-phead__id" }, Bone("7.5em")))),
          h("div", { className: "sb-phead__allergy" }, h("span", { className: "sb-allergy" }, Bone("11em"))),
          nAct ? h("div", { className: "sb-phead__actions" }, Array.apply(null, Array(nAct)).map(function (_, k) { return BoneBox("sb-btn sb-btn--secondary sb-btn--sm", pickW(k, ["7em", "5.5em", "6em"]), null, k); })) : null),
        p.skeletonVitals ? h("div", { className: "sb-phead__vitals" }, h("span", { className: "sb-phead__idk" }, Bone("3em")), [0, 1, 2, 3].map(function (k) { return h("span", { key: k, className: "sb-vital" }, Bone(pickW(k, ["6em", "5em", "4.5em"]))); })) : null,
        nTabs ? h("div", { className: "sb-phead__tabs" }, h("div", { className: "sb-tabs" }, Array.apply(null, Array(nTabs)).map(function (_, k) { return h("span", { key: k, className: "sb-tab" }, Bone(pickW(k, ["4.5em", "6em", "5em", "7em", "4em"]))); }))) : null);
    }
    var state = p.allergyState || "unrecorded";
    var allergy = state === "known"
      ? h("span", { className: "sb-allergy sb-allergy--known" }, h(Icon, { name: "octagon", size: 16 }), "Allergy: " + (p.allergies || []).join(", "))
      : state === "none"
        ? h("span", { className: "sb-allergy sb-allergy--none" }, h(Icon, { name: "check", size: 16 }), "No known allergies" + (p.allergyCheckedBy ? " · checked by " + p.allergyCheckedBy : ""))
        : h("span", { className: "sb-allergy sb-allergy--unrecorded" }, h(Icon, { name: "triangle", size: 16 }), "Allergies not recorded");
    var ids = p.ids || [
      p.mrn ? { k: "MRN", v: p.mrn } : null,
      p.uhid ? { k: "UHID", v: p.uhid } : null,
      p.born ? { k: "Born", v: p.born } : null,
      p.mobile ? { k: "Mobile", v: p.mobile } : null].filter(Boolean);
    var tabs = p.tabs || [];
    return h("header", { className: cx("sb-phead", p.compact && "sb-phead--compact"), "aria-label": "Patient" },
      h("div", { className: "sb-phead__top" },
        h("span", { className: "sb-avatar sb-phead__avatar", "aria-hidden": "true" }, p.initial || initialsOf(p.name)),
        h("div", { className: "sb-phead__who" },
          h("div", { className: "sb-phead__l1" },
            h("h2", { className: "sb-phead__name" }, p.name),
            h("span", { className: "sb-phead__meta" }, [p.age, p.sex].filter(Boolean).join(" · ")),
            p.stage ? h(StatusBadge, { status: p.stage }) : null),
          ids.length ? h("div", { className: "sb-phead__ids" }, ids.map(function (x) {
            return h("span", { key: x.k, className: "sb-phead__id" }, h("span", { className: "sb-phead__idk" }, x.k), " ", h("span", { className: "sb-phead__idv" }, x.v));
          })) : null),
        h("div", { className: "sb-phead__allergy" }, allergy),
        p.actions ? h("div", { className: "sb-phead__actions" }, p.actions) : null),
      p.vitals && p.vitals.length ? h("div", { className: "sb-phead__vitals" },
        h("span", { className: "sb-phead__idk" }, p.vitalsLabel || "Today"),
        h("div", { className: "sb-vitals", "aria-label": "Today's vitals" },
          p.vitals.map(function (v) {
            return h("span", { key: v.k, className: "sb-vital" }, h("span", { className: "sb-vital__k" }, v.k), h("span", { className: "sb-vital__v" }, v.v), v.unit ? h("span", { className: "sb-vital__k" }, v.unit) : null, h(Flag, { flag: v.flag }));
          }))) : null,
      tabs.length ? h("div", { className: "sb-phead__tabs" },
        h("nav", { className: "sb-tabs", "aria-label": "Patient record" }, tabs.map(function (t) {
          var on = t.id === p.currentTab;
          return h("button", { key: t.id, type: "button", className: "sb-tab", "aria-current": on ? "page" : undefined, onClick: function () { if (p.onTab) p.onTab(t.id); } },
            t.label, t.count != null ? h("span", { className: "sb-tab__count" }, t.count) : null);
        })),
        p.tabsAside ? h("div", { className: "sb-phead__aside" }, p.tabsAside) : null) : null);
  }
  function Suggestion(p) {
    var kind = p.kind || "single";
    return h("div", { className: "sb-suggest", role: "group", "aria-label": kind === "scribe" ? "Draft from the visit, not yet checked" : "Suggestion, not yet checked" },
      h("div", { className: "sb-suggest__head" }, h(Icon, { name: kind === "scribe" ? "mic" : "wand", size: 16 }), p.source || (kind === "scribe" ? "Draft from the visit, not yet checked" : "Suggested, not yet checked")),
      h("div", { className: "sb-suggest__body" }, p.children),
      h("div", { className: "sb-suggest__actions" },
        h(Button, { variant: "secondary", size: "sm", icon: "check", onClick: p.onKeep }, "Keep"),
        h(Button, { variant: "quiet", size: "sm", icon: "edit", onClick: p.onEdit }, "Edit"),
        h(Button, { variant: "quiet", size: "sm", icon: "x", onClick: p.onDismiss }, "Dismiss")));
  }
  function ExamRow(p) {
    if (p.skeleton) {
      return h("div", { className: "sb-exam", "aria-hidden": "true" },
        h("span", { className: "sb-exam__name" }, Bone(pickW(p.skeletonIndex, ["5em", "7em", "6em", "4.5em"]))),
        h("div", { className: "sb-seg" }, ["8.5em", "5.5em", "6.5em"].map(function (w, k) { return BoneBox("sb-seg__opt", w, null, k); })));
    }
    var st = p.state || "not";
    return h("div", { className: "sb-exam" },
      h("span", { className: "sb-exam__name" }, p.name),
      h(Segmented, { label: p.name, value: st, onChange: p.onChange, options: [{ value: "not", label: "Not examined", tone: "neutral" }, { value: "normal", label: "Normal", tone: "brand" }, { value: "abnormal", label: "Abnormal", tone: "warning" }] }),
      st === "abnormal" ? h("div", { className: "sb-exam__note" }, h(WrittenLine, { text: p.note, placeholder: "Describe what you found", onSave: p.onNote })) : null,
      st === "normal" && p.normalText ? h("div", { className: "sb-exam__note sb-sec" }, p.normalText) : null);
  }
  function NumPad(p) {
    var v = p.value || "";
    function press(k) {
      if (!p.onChange) return;
      if (k === "del") p.onChange(v.slice(0, -1));
      else if (k === "." && (v.indexOf(".") >= 0 || p.decimal === false)) return;
      else if (v.length < (p.maxLength || 6)) p.onChange(v + k);
    }
    var num = parseFloat(v), out = p.range && !isNaN(num) && (num < p.range[0] || num > p.range[1]);
    var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", p.decimal === false ? "" : ".", "0", "del"];
    return h("div", { className: "sb-numpad" },
      h("div", { className: "sb-numpad__read" },
        h("span", { className: "sb-label" }, p.label),
        h("span", null, h("span", { className: "sb-numpad__value", "aria-live": "polite" }, v || "–"), p.unit ? h("span", { className: "sb-cap" }, " " + p.unit) : null)),
      out ? h("div", { className: "sb-block sb-block--caution" }, h(Icon, { name: "triangle", size: 18 }), "Outside the usual range (" + p.range[0] + " to " + p.range[1] + "). Check the reading.") : null,
      h("div", { className: "sb-numpad__keys" },
        keys.map(function (k, i) {
          if (!k) return h("span", { key: i });
          return h("button", { key: k, type: "button", "aria-label": k === "del" ? "Delete" : k, onClick: function () { press(k); } }, k === "del" ? h(Icon, { name: "undo", size: 20 }) : k);
        })));
  }
  function Flowsheet(p) {
    if (p.skeleton) return h(FlowsheetSkeleton, p);
    return h("div", { className: "sb-flowwrap" },
      h("table", { className: "sb-flow" },
        p.caption ? h("caption", { className: "sb-sr" }, p.caption) : null,
        h("thead", null, h("tr", null, h("th", { scope: "col" }, p.firstHead || "Test"), (p.columns || []).map(function (c) { return h("th", { key: c, scope: "col" }, c); }))),
        h("tbody", null, (p.rows || []).map(function (r) {
          return h("tr", { key: r.label },
            h("th", { scope: "row", style: { fontWeight: 500 } }, r.label, r.unit ? h("span", { className: "sb-cap" }, " " + r.unit) : null),
            r.values.map(function (c, i) {
              var cell = typeof c === "object" && c ? c : { v: c };
              return h("td", { key: i, className: "sb-mono" }, cell.v == null ? h("span", { className: "sb-muted" }, "–") : cell.v, cell.flag ? h("span", { style: { marginLeft: 6 } }, h(Flag, { flag: cell.flag })) : null);
            }));
        }))));
  }
  function scale(v, a, b, A, B) { return A + (v - a) * (B - A) / ((b - a) || 1); }
  function TrendSpark(p) {
    var vals = p.values || [], w = p.width || 96, hgt = p.height || 28;
    var lo = Math.min.apply(null, vals.concat(p.range ? [p.range[0]] : [])), hi = Math.max.apply(null, vals.concat(p.range ? [p.range[1]] : []));
    var pts = vals.map(function (v, i) { return [scale(i, 0, vals.length - 1, 2, w - 2), scale(v, lo, hi, hgt - 3, 3)]; });
    var last = vals[vals.length - 1];
    var flag = p.range ? (last > p.range[1] ? "high" : last < p.range[0] ? "low" : null) : null;
    return h("span", { className: "sb-spark" },
      p.label ? h("span", { className: "sb-label" }, p.label) : null,
      h("svg", { width: w, height: hgt, viewBox: "0 0 " + w + " " + hgt, role: "img", "aria-label": (p.label || "Trend") + ": " + vals.join(", ") + (p.unit ? " " + p.unit : "") },
        p.range ? h("rect", { x: 0, width: w, y: scale(p.range[1], lo, hi, hgt - 3, 3), height: Math.abs(scale(p.range[0], lo, hi, hgt - 3, 3) - scale(p.range[1], lo, hi, hgt - 3, 3)), fill: "var(--color-band)" }) : null,
        h("polyline", { points: pts.map(function (q) { return q.join(","); }).join(" "), fill: "none", stroke: "var(--color-series-1)", strokeWidth: 1.75, strokeLinejoin: "round", strokeLinecap: "round" }),
        pts.length ? h("circle", { cx: pts[pts.length - 1][0], cy: pts[pts.length - 1][1], r: 2.5, fill: "var(--color-series-1)" }) : null),
      h("span", { className: "sb-mono" }, last, p.unit ? h("span", { className: "sb-cap" }, " " + p.unit) : null),
      h(Flag, { flag: flag }));
  }
  function BandChart(p) {
    var W = p.width || 560, H = p.height || 240, m = { l: 40, r: 12, t: 12, b: 28 };
    var pts = p.points || [], xs = pts.map(function (q) { return q.x; }), ys = pts.map(function (q) { return q.y; });
    var bands = p.bands || [];
    bands.forEach(function (b) { ys.push(b.lo, b.hi); });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), rawLo = Math.min.apply(null, ys), rawHi = Math.max.apply(null, ys);
    /* Round numbers on the axis: a 1, 2 or 5 step, never a tick at 4.8. */
    var span = (rawHi - rawLo) / 4 || 1, mag = Math.pow(10, Math.floor(Math.log(span) / Math.LN10)), unit = span / mag;
    var step = (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 5 ? 5 : 10) * mag;
    var y0 = Math.floor(rawLo / step) * step, y1 = Math.ceil(rawHi / step) * step;
    var X = function (v) { return scale(v, x0, x1, m.l, W - m.r); }, Y = function (v) { return scale(v, y0, y1, H - m.b, m.t); };
    var ticks = []; for (var t0 = y0; t0 <= y1 + step / 2; t0 += step) ticks.push(Math.round(t0 * 1000) / 1000);
    return h("svg", { className: "sb-chart", viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": p.label || "Chart" },
      ticks.map(function (t) { return h("g", { key: t }, h("line", { x1: m.l, x2: W - m.r, y1: Y(t), y2: Y(t), stroke: "var(--color-grid)", strokeWidth: 1 }), h("text", { x: m.l - 6, y: Y(t) + 4, textAnchor: "end" }, Math.round(t * 10) / 10)); }),
      bands.map(function (b, i) { return h("rect", { key: i, x: m.l, width: W - m.l - m.r, y: Y(b.hi), height: Y(b.lo) - Y(b.hi), fill: i === 0 ? "var(--color-band-outer)" : "var(--color-band)" }); }),
      h("polyline", { points: pts.map(function (q) { return X(q.x) + "," + Y(q.y); }).join(" "), fill: "none", stroke: "var(--color-series-1)", strokeWidth: 2, strokeLinejoin: "round" }),
      pts.map(function (q, i) { return h("circle", { key: i, cx: X(q.x), cy: Y(q.y), r: 3.5, fill: "var(--color-surface)", stroke: "var(--color-series-1)", strokeWidth: 2 }); }),
      pts.map(function (q, i) { return h("text", { key: "x" + i, x: X(q.x), y: H - 8, textAnchor: "middle" }, q.label || q.x); }),
      p.yLabel ? h("text", { x: m.l, y: m.t - 2 }, p.yLabel) : null);
  }
  var BODY = [
    ["head", "Head", "ellipse", { cx: 60, cy: 22, rx: 15, ry: 17 }],
    ["chest", "Chest", "rect", { x: 38, y: 44, width: 44, height: 36, rx: 8 }],
    ["abdomen", "Abdomen", "rect", { x: 40, y: 82, width: 40, height: 34, rx: 8 }],
    ["right-arm", "Right arm", "rect", { x: 18, y: 46, width: 16, height: 70, rx: 8 }],
    ["left-arm", "Left arm", "rect", { x: 86, y: 46, width: 16, height: 70, rx: 8 }],
    ["right-leg", "Right leg", "rect", { x: 40, y: 120, width: 18, height: 82, rx: 9 }],
    ["left-leg", "Left leg", "rect", { x: 62, y: 120, width: 18, height: 82, rx: 9 }]
  ];
  function BodyMap(p) {
    var value = p.value || [];
    function toggle(id) { if (p.onChange) p.onChange(value.indexOf(id) >= 0 ? value.filter(function (x) { return x !== id; }) : value.concat([id])); }
    return h("div", { className: "sb-body" },
      h("svg", { viewBox: "0 0 120 206", role: "group", "aria-label": p.label || "Where it hurts. Front view." },
        BODY.map(function (b) {
          var on = value.indexOf(b[0]) >= 0;
          return h(b[2], Object.assign({ key: b[0], className: "sb-body__part", role: "button", tabIndex: 0, "aria-pressed": on ? "true" : "false", "aria-label": b[1],
            onClick: function () { toggle(b[0]); }, onKeyDown: function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(b[0]); } } }, b[3]), h("title", null, b[1]));
        })),
      h("div", { style: { display: "grid", gap: 8 } },
        h("span", { className: "sb-label" }, "Marked"),
        value.length ? h("div", { className: "sb-chips" }, value.map(function (id) { var b = BODY.filter(function (x) { return x[0] === id; })[0]; return h(Chip, { key: id, selected: true, onToggle: function () { toggle(id); } }, b ? b[1] : id); })) : h("span", { className: "sb-muted" }, "Tap the figure or the list")));
  }
  function TokenBoard(p) {
    return h("div", { className: "sb-board", role: "status", "aria-live": "polite" },
      h("div", { className: "sb-board__now" },
        h("span", { style: { font: "500 15px/22px var(--font-sans)", opacity: .85 } }, "Now seeing"),
        h("span", { className: "sb-board__token" }, p.now),
        p.room ? h("span", { style: { marginLeft: "auto", font: "400 15px/22px var(--font-sans)" } }, p.room) : null),
      p.next && p.next.length ? h("div", { style: { display: "grid", gap: 4 } },
        h("span", { style: { font: "500 13px/18px var(--font-sans)", opacity: .8 } }, "Next"),
        h("div", { className: "sb-board__list" }, p.next.map(function (t) { return h("span", { key: t }, t); }))) : null);
  }
  function SignBar(p) {
    var checks = p.checks || [];
    var todo = checks.filter(function (c) { return !c.ok; }).length;
    return h("div", { className: "sb-cq", style: { position: "sticky", bottom: 0, zIndex: 6 } },
      h("div", { className: "sb-signbar" },
        h("div", { className: "sb-signbar__checks", "aria-label": "Before you sign" },
          checks.map(function (c) { return h("span", { key: c.label, className: cx("sb-check", c.ok ? "sb-check--ok" : "sb-check--todo") }, h(Icon, { name: c.ok ? "check" : "circle", size: 16 }), c.label); })),
        h("span", { className: "sb-signbar__count" }, h(Icon, { name: todo ? "circle" : "check", size: 16 }), todo ? todo + " to check" : "All checked"),
        h("div", { className: "sb-signbar__actions" },
          p.onNext ? h(Button, { variant: "quiet", className: "sb-signbar__next", iconRight: "arrowRight", onClick: p.onNext }, p.nextLabel || "Next patient") : null,
          h(Button, { variant: "primary", size: "lg", icon: "printer", onClick: p.onSign }, p.primaryLabel || "Sign and print"))));
  }
  function QueueRow(p) {
    if (p.skeleton) {
      var i = p.skeletonIndex || 0;
      return h("div", { className: "sb-qrow", "aria-hidden": "true" },
        h("span", { className: "sb-qrow__token" }, Bone("2.6em")),
        h("div", null, h("div", { className: "sb-qrow__name" }, Bone(pickW(i, ["9em", "11em", "7.5em", "10em"]))), h("div", { className: "sb-qrow__meta" }, Bone(pickW(i, ["13em", "10em", "15em", "11em"])))),
        h("div", { className: "sb-qrow__end" }, BoneBox("sb-badge", pickW(i, ["6.5em", "5.5em", "7em"]))));
    }
    return h("div", { className: "sb-qrow" },
      h("span", { className: "sb-qrow__token" }, p.token),
      h("div", null,
        h("div", { className: "sb-qrow__name" }, p.name),
        h("div", { className: "sb-qrow__meta" }, p.meta)),
      h("div", { className: "sb-qrow__end" }, p.status ? h(StatusBadge, { status: p.status }) : null, p.action || null));
  }
  function EmptyState(p) {
    return h("div", { className: "sb-empty" },
      h(Icon, { name: p.icon || "info", size: 24 }),
      h("div", { className: "sb-empty__title" }, p.title),
      p.children ? h("div", null, p.children) : null,
      p.action || null);
  }
  /* ---------- Loading: Skeleton region, fit-to-height lists ---------- */
  /* Count how many rows of the real height fit the visible height. Measures the rows themselves, so it follows
     --ui-scale, the display size and the flavour, and recounts on resize. */
  function useFitCount(ref, selector, fit, min) {
    var s = useState(Math.max(2, min || 1)), n = s[0], setN = s[1];
    useEffect(function () {
      var box = ref.current; if (!box || typeof window === "undefined") return;
      var raf = 0;
      function calc() {
        raf = 0;
        var rows = box.querySelectorAll(selector); if (!rows.length) return;
        var b = box.getBoundingClientRect(), r0 = rows[0].getBoundingClientRect();
        var rh = rows.length > 1 ? rows[1].getBoundingClientRect().height : r0.height;
        var gap = rows.length > 1 ? Math.max(0, rows[1].getBoundingClientRect().top - r0.bottom) : 0;
        var vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        var H = fit === "viewport" ? vh - b.top : box.clientHeight;
        var avail = H - (r0.top - b.top);
        if (!(rh > 0) || !(avail > 0)) return;
        var c = Math.max(min || 1, 1 + Math.ceil(Math.max(0, avail - r0.height) / (rh + gap)));
        setN(function (o) { return o === c ? o : c; });
      }
      function q() { if (!raf) raf = (window.requestAnimationFrame || setTimeout)(calc); }
      calc();
      var ro = window.ResizeObserver ? new ResizeObserver(q) : null;
      if (ro) { ro.observe(box); var f = box.querySelector(selector); if (f) ro.observe(f); }
      var mo = window.MutationObserver ? new MutationObserver(q) : null;
      if (mo) mo.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ["data-size", "data-flavour", "data-theme"] });
      window.addEventListener("resize", q);
      return function () { if (ro) ro.disconnect(); if (mo) mo.disconnect(); window.removeEventListener("resize", q); };
    }, [selector, fit]);
    return n;
  }
  var SKELETON_ROWS = {
    queue: function (i) { return h(QueueRow, { skeleton: true, skeletonIndex: i }); },
    exam: function (i) { return h(ExamRow, { skeleton: true, skeletonIndex: i }); },
    medicine: function (i) { return h(MedicineLine, { skeleton: true, skeletonIndex: i }); },
    appCard: function (i) { return h(AppCard, { skeleton: true, skeletonIndex: i }); }
  };
  function SkeletonList(p) {
    var ref = useRef(null);
    var n = useFitCount(ref, ":scope > *", p.fit || "container", p.min);
    var row = typeof p.row === "function" ? p.row : SKELETON_ROWS[p.of || "queue"];
    return h("div", { ref: ref, className: cx("sb-skellist", p.className), style: Object.assign({ gap: p.gap }, p.style || {}), "aria-hidden": "true" },
      Array.apply(null, Array(n)).map(function (_, i) { return h(React.Fragment, { key: i }, row(i)); }));
  }
  function FlowsheetSkeleton(p) {
    var ref = useRef(null);
    var n = useFitCount(ref, "tbody tr", p.fit || "container", p.min);
    var cols = p.columns ? p.columns.length : (p.skeletonColumns || 4);
    return h("div", { ref: ref, className: "sb-flowwrap sb-flowwrap--skel", "aria-hidden": "true" },
      h("table", { className: "sb-flow" },
        h("thead", null, h("tr", null, h("th", null, p.firstHead || Bone("3em")), Array.apply(null, Array(cols)).map(function (_, k) { return h("th", { key: k }, p.columns ? p.columns[k] : Bone("3.5em")); }))),
        h("tbody", null, Array.apply(null, Array(n)).map(function (_, i) {
          return h("tr", { key: i }, h("th", null, Bone(pickW(i, ["7em", "5em", "8.5em", "6em"]))), Array.apply(null, Array(cols)).map(function (_, k) { return h("td", { key: k, className: "sb-mono" }, Bone(pickW(i + k, ["2.5em", "3em", "2em"]))); }));
        }))));
  }
  /* The loading region: aria-busy while loading, one polite "Loading" for the whole region, nothing drawn for the
     first 300ms (the space is kept), then the skeleton until the data arrives. */
  function Skeleton(p) {
    var delay = p.delay == null ? 300 : p.delay;
    var s = useState(delay === 0), shown = s[0], setShown = s[1];
    useEffect(function () {
      if (!p.loading) { setShown(delay === 0); return; }
      if (delay === 0) { setShown(true); return; }
      var t = setTimeout(function () { setShown(true); }, delay);
      return function () { clearTimeout(t); };
    }, [p.loading, delay]);
    var Tag = p.as || "div";
    return h(Tag, { className: cx("sb-skelregion", p.loading && "is-loading", p.loading && shown && "is-shown", p.className), style: p.style, "aria-busy": p.loading ? "true" : "false" },
      h("span", { className: "sb-sr", role: "status" }, p.loading && shown ? (p.label || "Loading") : ""),
      p.loading ? p.placeholder : p.children);
  }
  function inWebViewShell() {
    if (typeof window === "undefined") return false;
    if (window.SaveBytesShell === true) return true;
    var ua = (window.navigator && window.navigator.userAgent) || "";
    return /; wv\)|SaveBytesShell/.test(ua);
  }
  /* NavRail: flat rail pinned to the left edge on a laptop or tablet; a floating frosted dock on a phone.
     Collapsed, the rail shows icons with a hover tooltip; expanded, it shows names (for touch, where there is no hover). */
  function NavRail(p) {
    if (p.inShell === true || (p.inShell == null && p.hideInWebView && inWebViewShell())) return null;
    var layout = p.layout || "rail";
    var expanded = layout === "rail" && !!p.expanded;
    var items = p.items || [];
    if (p.skeleton) {
      var n = p.items ? p.items.length : (p.skeletonCount || (layout === "rail" ? 6 : 4));
      var sk = Array.apply(null, Array(n)).map(function (_, k) {
        return h("span", { key: k, className: cx("sb-navitem", "sb-navitem--" + layout) },
          BoneIcon(layout === "rail" ? 20 : 22),
          layout === "rail" && !expanded ? null : h("span", { className: "sb-navitem__label" }, Bone(pickW(k, ["3.5em", "4.5em", "4em", "5em"]))));
      });
      if (layout === "dock") return h("div", { className: cx("sb-dock", p.glass !== false && "sb-glass"), "aria-hidden": "true" }, sk);
      if (layout === "tabs") return h("div", { className: cx("sb-tabbar", p.glass !== false && "sb-glass"), "aria-hidden": "true" }, sk);
      return h("div", { className: cx("sb-rail", expanded && "sb-rail--expanded"), "aria-hidden": "true" },
        p.brand ? h("div", { className: "sb-rail__brand" }, p.brand) : null,
        h("div", { className: "sb-rail__list" }, sk), h("div", { className: "sb-rail__end" }, p.end || null));
    }
    var list = items.map(function (it) {
      var cur = it.id === p.current;
      return h("button", { key: it.id, type: "button", className: cx("sb-navitem", "sb-navitem--" + layout), "data-tip": layout === "rail" && !expanded ? it.label : undefined, "aria-label": layout === "rail" && !expanded ? it.label : undefined, "aria-current": cur ? "page" : undefined, onClick: function () { if (p.onSelect) p.onSelect(it.id); } },
        layout !== "rail" && cur ? h("span", { className: "sb-tabbar__ind", "aria-hidden": "true" }) : null,
        h(Icon, { name: it.icon, size: layout === "rail" ? 20 : 22 }),
        h("span", { className: "sb-navitem__label" }, it.label));
    });
    if (layout === "dock") return h("nav", { className: cx("sb-dock", p.glass !== false && "sb-glass"), "aria-label": p.label || "Main" }, list);
    if (layout === "tabs") return h("nav", { className: cx("sb-tabbar", p.glass !== false && "sb-glass"), "aria-label": p.label || "Main" }, list);
    return h("nav", { className: cx("sb-rail", expanded && "sb-rail--expanded"), "aria-label": p.label || "Main" },
      p.brand ? h("div", { className: "sb-rail__brand" }, p.brand) : null,
      h("div", { className: "sb-rail__list" }, list),
      h("div", { className: "sb-rail__end" },
        p.end || null,
        p.onToggleExpand ? h("button", { type: "button", className: "sb-navitem sb-navitem--rail sb-rail__toggle", "aria-expanded": expanded ? "true" : "false", "data-tip": expanded ? undefined : "Show names", "aria-label": expanded ? undefined : "Show names", onClick: p.onToggleExpand },
          h(Icon, { name: expanded ? "chevronLeft" : "chevronRight", size: 20 }), h("span", { className: "sb-navitem__label" }, "Hide names")) : null));
  }
  /* The clinic's logo and name; a tap opens the clinic switcher. Sits at the top of the rail. */
  function ClinicSwitcher(p) {
    var c = p.clinic || {};
    return h("button", { type: "button", className: cx("sb-switcher", p.compact && "sb-switcher--compact"), onClick: p.onClick, "aria-label": p.compact ? (c.name || "Clinic") + ". Switch clinic" : undefined, "aria-haspopup": "menu" },
      c.logo ? h("img", { className: "sb-switcher__logo sb-switcher__img", src: c.logo, alt: "" }) : h("span", { className: "sb-switcher__logo", style: { background: c.color || "var(--color-brand)" }, "aria-hidden": "true" }, (c.name || "C").slice(0, 1)),
      h("span", { className: "sb-switcher__name" }, c.name || "Clinic"),
      h(Icon, { name: "chevronDown", size: 16, className: "sb-switcher__chev" }));
  }
  function initials(n) { return String(n || "").replace(/^Dr\.?\s+/i, "").split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase(); }
  /* Profile menu: who is signed in (role under the name, in small grey text), their own pages, Display and accessibility
     as a link into Settings, switch user and sign out. Theme and display size live in Settings, not here. */
  function ProfileMenu(p) {
    var st = useState(!!p.defaultOpen), open = st[0], setOpen = st[1];
    var u = p.user || {};
    var ref = useRef(null);
    useEffect(function () {
      if (!open || p.inline) return;
      function onDoc(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
      function onKey(e) { if (e.key === "Escape") setOpen(false); }
      document.addEventListener("mousedown", onDoc); document.addEventListener("keydown", onKey);
      return function () { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
    }, [open, p.inline]);
    var items = [
      [["profile", "user", "My profile"], ["schedule", "clock", "My schedule"]],
      [["display", "contrast", "Display and accessibility"]],
      [["switch", "users", "Switch user"], ["signout", "logout", "Sign out"]]
    ];
    function pick(id) { setOpen(false); if (p.onSelect) p.onSelect(id); }
    var menu = h("div", { className: "sb-menu", role: "menu", "aria-label": "Profile" },
      h("div", { className: "sb-menu__who" }, h("span", { className: "sb-avatar", "aria-hidden": "true" }, initials(u.name)),
        h("span", null, h("span", { className: "sb-menu__name" }, u.name), h("span", { className: "sb-menu__role" }, u.role))),
      items.map(function (grp, gi) {
        return h("div", { key: gi, className: "sb-menu__group", role: "group" }, grp.map(function (it) {
          return h("button", { key: it[0], type: "button", role: "menuitem", className: "sb-menu__item", onClick: function () { pick(it[0]); } },
            h(Icon, { name: it[1], size: 18 }), h("span", null, it[2]), it[0] === "display" ? h("span", { className: "sb-menu__hint" }, "In Settings") : null);
        }));
      }));
    return h("div", { className: "sb-menuwrap", ref: ref },
      h("button", { type: "button", className: "sb-avatarbtn", "aria-haspopup": "menu", "aria-expanded": open ? "true" : "false", "aria-label": "Profile: " + (u.name || ""), onClick: function () { setOpen(!open); } }, h("span", { className: "sb-avatar" }, initials(u.name))),
      open ? menu : null);
  }
  function IconButton(p) {
    return h("button", { type: "button", className: "sb-iconbtn", "aria-label": p.label, "data-tip": p.label, onClick: p.onClick },
      h(Icon, { name: p.icon, size: 20 }), p.badge ? h("span", { className: "sb-iconbtn__badge" }, p.badge) : null);
  }
  /* AppShell: the one frame for every product screen. Navigation is flat and the content floats.
     Laptop and tablet: flat rail pinned to the left at full height, flat top bar, content in one raised panel.
     Phone (under 640px wide): the rail becomes a floating frosted dock above the safe area; the panel goes full width. */
  function AppShell(p) {
    var ex = useState(!!p.defaultExpanded), expanded = ex[0], setExpanded = ex[1];
    var cmd = useState(false), cmdOpen = cmd[0], setCmdOpen = cmd[1];
    useCommandShortcut(function () { setCmdOpen(true); });
    var nav = p.nav || DEFAULT_NAV;
    var consumer = p.flavour === "consumer";
    return h("div", { className: cx("sb-root sb-frame", expanded && "sb-frame--expanded", p.className), "data-flavour": consumer ? "consumer" : "clinic", style: { height: p.height || "100%" } },
      h(NavRail, { items: nav, current: p.current, onSelect: p.onNavigate, inShell: p.inShell, expanded: expanded, onToggleExpand: function () { setExpanded(!expanded); },
        brand: h(ClinicSwitcher, { clinic: p.clinic, compact: !expanded, onClick: p.onSwitchClinic }) }),
      h("div", { className: "sb-frame__main" },
        h("div", { className: "sb-topbar" },
          h("div", { className: "sb-topbar__clinic" }, h(ClinicSwitcher, { clinic: p.clinic, onClick: p.onSwitchClinic })),
          p.topLeft || null,
          h("div", { className: "sb-topbar__end" },
            h(CommandTrigger, { label: p.searchLabel || "Search patients", onClick: function () { setCmdOpen(true); } }),
            p.topActions || null,
            h(IconButton, { icon: "bell", label: "Notifications", badge: p.notifications }),
            h(ProfileMenu, { user: p.user, onSelect: p.onProfile, defaultOpen: p.profileOpen }))),
        h("main", { className: cx("sb-panel", p.ground && "sb-panel--ground") }, p.children)),
      p.inShell === true ? null : h(NavRail, { layout: "dock", items: nav.slice(0, 5), current: p.current, onSelect: p.onNavigate }),
      h(CommandMenu, { open: cmdOpen, onClose: function () { setCmdOpen(false); }, items: p.commands || DEFAULT_COMMANDS }));
  }
  var DEFAULT_NAV = [{ id: "today", label: "Today", icon: "home" }, { id: "appointments", label: "Appointments", icon: "calendar" }, { id: "patients", label: "Patients", icon: "users" }, { id: "billing", label: "Billing", icon: "rupee" }, { id: "reports", label: "Reports", icon: "clipboard" }];
  var DEFAULT_COMMANDS = [{ group: "Patients", label: "Gauri Sane · +91 98232 20003", icon: "user" }, { group: "Patients", label: "Hridaan Mane · SB-24-00412", icon: "user" }, { group: "Actions", label: "Book appointment", icon: "calendar" }, { group: "Actions", label: "New patient", icon: "userPlus" }, { group: "Actions", label: "Open Settings", icon: "settings" }];
  function useCommandShortcut(onOpen) {
    useEffect(function () {
      function k(e) { if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); onOpen(); } }
      window.addEventListener("keydown", k); return function () { window.removeEventListener("keydown", k); };
    }, [onOpen]);
  }
  function CommandTrigger(p) {
    return h("button", { type: "button", className: "sb-cmdtrigger", onClick: p.onClick, "aria-label": "Search and commands" },
      h(Icon, { name: "search", size: 18 }), h("span", null, p.label || "Find a patient or action"), h("kbd", null, "Ctrl K"));
  }
  function CommandMenu(p) {
    var q = useState(""), query = q[0], setQuery = q[1];
    var a = useState(0), active = a[0], setActive = a[1];
    var items = (p.items || []).filter(function (it) { return !query || (it.label + " " + (it.group || "")).toLowerCase().indexOf(query.toLowerCase()) >= 0; });
    if (!p.open) return null;
    var groups = []; items.forEach(function (it) { var g = it.group || ""; if (groups.indexOf(g) < 0) groups.push(g); });
    function run(it) { if (it && p.onRun) p.onRun(it); if (p.onClose) p.onClose(); }
    function key(e) {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(Math.min(items.length - 1, active + 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(Math.max(0, active - 1)); }
      else if (e.key === "Enter") { e.preventDefault(); run(items[active]); }
      else if (e.key === "Escape") { if (p.onClose) p.onClose(); }
    }
    var idx = -1;
    var panel = h("div", { className: "sb-cmd", role: "dialog", "aria-label": "Search and commands", onClick: function (e) { e.stopPropagation(); } },
      h("div", { className: "sb-cmd__input" }, h(Icon, { name: "search", size: 20, className: "sb-muted" }),
        h("input", { autoFocus: !p.inline, value: query, placeholder: p.placeholder || "Search patients, medicines, actions", onChange: function (e) { setQuery(e.target.value); setActive(0); }, onKeyDown: key, role: "combobox", "aria-expanded": "true", "aria-controls": "sb-cmd-list" }),
        h("kbd", { className: "sb-kbd" }, "Esc")),
      h("div", { className: "sb-cmd__list", id: "sb-cmd-list", role: "listbox" },
        items.length ? groups.map(function (g) {
          return h(Fragment, { key: g }, g ? h("div", { className: "sb-cmd__group" }, g) : null,
            items.filter(function (it) { return (it.group || "") === g; }).map(function (it) {
              idx++; var me = idx;
              return h("button", { key: it.label, type: "button", role: "option", className: "sb-cmd__item", "aria-selected": me === active ? "true" : "false", onMouseEnter: function () { setActive(me); }, onClick: function () { run(it); } },
                h(Icon, { name: it.icon || "chevronRight", size: 18, className: "sb-muted" }), h("span", null, it.label), it.hint ? h("span", { className: "sb-kbd" }, it.hint) : null);
            }));
        }) : h("div", { style: { padding: 16 }, className: "sb-muted" }, "Nothing matches. Try a name, UHID or phone number.")));
    if (p.inline) return h("div", { className: "sb-cmd--inline" }, panel);
    return h("div", { className: "sb-scrim", onClick: p.onClose }, panel);
  }
  CommandMenu.Trigger = CommandTrigger;
  CommandMenu.useShortcut = useCommandShortcut;
  function Toast(p) {
    return h("div", { className: "sb-toast", role: "status" }, h(Icon, { name: p.icon || "check", size: 18 }), h("span", null, p.children),
      p.actionLabel ? h(TextButton, { onClick: p.onAction }, p.actionLabel) : null);
  }
  /* Paper. One letterhead for every printed document; only the type label and the body change. */
  var DOCUMENT_KINDS = {
    "prescription": { label: "Prescription", right: "doctor", patient: "strip", sign: true, mark: "Rx" },
    "treatment-summary": { label: "Treatment summary", right: "doctor", patient: "strip", sign: true },
    "receipt": { label: "Receipt", right: "number", patient: "payer", sign: false, numberLabel: "Receipt no." },
    "bill": { label: "Bill", right: "number", patient: "payer", sign: false, numberLabel: "Bill no." },
    "credit-note": { label: "Credit note", right: "number", patient: "payer", sign: false, numberLabel: "Credit note no." },
    "handwritten": { label: "Written by hand", right: "doctor", patient: "strip", sign: false, band: true },
    "consent": { label: "Consent form", right: "doctor", patient: "strip", sign: true },
    "vaccination-record": { label: "Vaccination record", right: "doctor", patient: "strip", sign: true },
    "certificate": { label: "Medical certificate", right: "doctor", patient: "strip", sign: true }
  };
  var KIND_ALIAS = { rx: "prescription", report: "treatment-summary", summary: "treatment-summary" };
  function paperRule(hex) {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex || "")) return "#2448e0";
    try { return clinicTheme(hex, { id: "paper" }).vars.light["color-brand"]; } catch (e) { return hex; }
  }
  function Letterhead(p) {
    /* Any document plugs in: a known kind, or any other with its own title and layout. */
    var kindId = KIND_ALIAS[p.kind] || p.kind || "prescription";
    var known = DOCUMENT_KINDS[kindId];
    var k = Object.assign({ label: p.title || "Document", right: "doctor", patient: "strip", sign: true }, known || {}, p.layout || {});
    if (p.title) k.label = p.title;
    var c = p.clinic || {}, pt = p.patient || {};
    var size = p.size === "A5" ? "a5" : "a4";
    var rule = paperRule(c.color);
    var ids = [pt.mrn ? ["MRN", pt.mrn] : null, pt.uhid ? ["UHID", pt.uhid] : null, pt.born ? ["Born", pt.born] : null, pt.mobile ? ["Mobile", pt.mobile] : null].filter(Boolean);
    var idRow = h("span", { className: "sb-paper__ids" }, ids.map(function (x) { return h("span", { key: x[0] }, h("span", { className: "sb-paper__muted" }, x[0]), " ", h("span", { className: "sb-paper__mono" }, x[1])); }));
    var regs = (c.registrations || []).slice(0, 3);
    var right = k.right === "number"
      ? h("div", { className: "sb-paper__right" },
          h("div", { className: "sb-paper__doc" }, k.label),
          p.number ? h("div", { className: "sb-paper__mono" }, (k.numberLabel || "No.") + " " + p.number) : null,
          p.date ? h("div", { className: "sb-paper__muted" }, p.date) : null)
      : h("div", { className: "sb-paper__right" },
          p.doctor ? h("div", { className: "sb-paper__writer" }, p.doctor) : null,
          p.qualification ? h("div", { className: "sb-paper__muted" }, p.qualification) : null,
          p.registration ? h("div", { className: "sb-paper__muted" }, p.registration) : null);
    var lines = p.children || (p.lines || []).map(function (l, i) { return h("div", { key: i, className: "sb-paper__line" }, l); });
    return h("article", { className: cx("sb-paper", "sb-paper--" + size, k.band && "sb-paper--band", p.greyscale && "sb-paper--grey"), style: { "--clinic-rule": rule }, "data-theme": "light", "aria-label": k.label },
      h("div", { className: cx("sb-paper__mast", !c.logo && "sb-paper__mast--nologo") },
        c.logo ? h("div", { className: "sb-paper__logo" }, h("img", { src: c.logo, alt: c.name ? c.name + " logo" : "Clinic logo" })) : null,
        h("div", { className: "sb-paper__clinicblock" },
          h("div", { className: "sb-paper__clinic" }, k.patient === "payer" && c.legalName ? c.legalName : c.name),
          c.tagline && !k.band ? h("div", { className: "sb-paper__muted" }, c.tagline) : null,
          c.address ? h("div", { className: "sb-paper__muted" }, c.address) : null,
          c.phone ? h("div", { className: "sb-paper__muted" }, "Phone " + c.phone) : null,
          k.patient === "payer" && c.gstin ? h("div", { className: "sb-paper__muted" }, "GSTIN " + c.gstin) : null,
          k.band ? null : regs.map(function (r, i) { return h("div", { key: i, className: "sb-paper__muted" }, r); })),
        right),
      k.right === "number" ? null : h("div", { className: "sb-paper__title" }, h("span", null, k.label), p.duplicate ? h("span", { className: "sb-paper__dup" }, "Duplicate copy") : null),
      k.right === "number" && p.duplicate ? h("div", { className: "sb-paper__title" }, h("span", null), h("span", { className: "sb-paper__dup" }, "Duplicate copy")) : null,
      k.patient === "strip" && pt.name ? h("div", { className: "sb-paper__strip" },
        h("div", { className: "sb-paper__who" }, h("div", null, h("strong", null, pt.name), " ", h("span", { className: "sb-paper__muted" }, [pt.age, pt.sex].filter(Boolean).join(" · "))), ids.length ? idRow : null),
        h("div", { className: "sb-paper__when" }, p.date ? h("div", null, p.date) : null, p.visit ? h("div", { className: "sb-paper__muted" }, p.visit) : null)) : null,
      k.patient === "payer" && pt.name ? h("div", { className: "sb-paper__payer" }, h("span", { className: "sb-paper__muted" }, kindId === "receipt" ? "Received from" : "Billed to"), " ", h("strong", null, pt.name), ids.length ? h("span", null, "  ", idRow) : null) : null,
      k.mark ? h("div", { className: "sb-paper__rx", "aria-hidden": "true" }, k.mark) : null,
      h("div", { className: "sb-paper__body" }, lines),
      k.sign && p.signature !== false ? h("div", { className: "sb-paper__sign" },
        h("div", { className: "sb-paper__signline" }), h("div", { style: { fontWeight: 600 } }, p.doctor || "Doctor"),
        p.registration ? h("div", { className: "sb-paper__muted" }, p.registration) : null) : null,
      h("div", { className: "sb-paper__foot" }, h("span", null, c.footer || p.footer || ""), h("span", null, "Page " + (p.page || 1) + " of " + (p.pages || 1))));
  }

  /* ---------- Foundation: ThemeStudio ---------- */
  function ThemeStudio(p) {
    var a = useState(p.accent || "#0e7c66"), accent = a[0], setAccent = a[1];
    var t = useState("light"), theme = t[0], setTheme = t[1];
    var s = useState("standard"), size = s[0], setSize = s[1];
    var valid = /^#[0-9a-fA-F]{6}$/.test(accent);
    var ct = useMemo(function () { return valid ? clinicTheme(accent, { id: "studio" }) : null; }, [accent, valid]);
    var ref = useRef(null);
    useEffect(function () { if (ct && ref.current) ct.apply(ref.current); }, [ct]);
    var grounds = { light: "#ffffff", dark: "#0f1f36", contrast: "#ffffff" };
    var v = ct ? ct.vars[theme] : null;
    function ratio(fg, bg, need) {
      var r = contrastRatio(fg, bg);
      return h("span", { className: cx("sb-mono", r >= need ? "sb-ratio--pass" : "sb-ratio--fail") }, r.toFixed(1) + ":1 ", h(Icon, { name: r >= need ? "check" : "x", size: 14, label: r >= need ? "passes" : "fails" }));
    }
    var need = theme === "contrast" ? 7 : 4.5;
    return h("div", { className: "sb-root sb-studio" },
      h("div", { style: { display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-end" } },
        h("div", { className: "sb-field" }, h("label", { className: "sb-label", htmlFor: "sb-studio-c" }, "Clinic colour"),
          h("div", { style: { display: "flex", gap: 8, alignItems: "center" } },
            h("input", { id: "sb-studio-c", type: "color", value: valid ? accent : "#000000", onChange: function (e) { setAccent(e.target.value); }, style: { width: 44, height: 40, border: "1px solid var(--color-line-strong)", borderRadius: "var(--radius-sm)", padding: 2, background: "var(--color-surface)" } }),
            h(Field, { value: accent, onChange: setAccent, placeholder: "#0e7c66", className: "sb-mono" }))),
        h("div", { className: "sb-field" }, h("span", { className: "sb-label" }, "Theme"), h(Segmented, { label: "Theme", value: theme, onChange: setTheme, options: [{ value: "light", label: "Clinic day" }, { value: "dark", label: "Night OPD" }, { value: "contrast", label: "High contrast" }] })),
        h("div", { className: "sb-field" }, h("span", { className: "sb-label" }, "Display size"), h(Segmented, { label: "Display size", value: size, onChange: setSize, options: DISPLAY_SIZES.map(function (d) { return { value: d.id, label: d.label }; }) }))),
      !valid ? h("div", { className: "sb-block sb-block--caution" }, h(Icon, { name: "triangle", size: 18 }), "Enter a colour as # and six digits.") : null,
      v ? h("div", { className: "sb-swatches" },
        [["color-brand", "color-on-brand", "Primary"], ["color-brand-soft", "color-brand-ink", "Chosen"], ["color-link", null, "Link"]].map(function (x) {
          var bg = v[x[0]], fg = x[1] ? v[x[1]] : grounds[theme];
          return h("div", { key: x[0], className: "sb-swatch" },
            h("div", { className: "sb-swatch__chip", style: { background: x[1] ? bg : grounds[theme], color: x[1] ? fg : bg } }, x[2]),
            h("span", { className: "sb-cap" }, x[0].replace("color-", "")), ratio(x[1] ? fg : bg, x[1] ? bg : grounds[theme], need));
        })) : null,
      h("div", { ref: ref, "data-theme": theme, "data-size": size, style: { background: "var(--color-surface-subtle)", color: "var(--color-text)", padding: 16, borderRadius: "var(--radius-md)", border: "1px solid var(--color-line)", display: "grid", gap: 12 } },
        h("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" } },
          h(Button, { variant: "primary", icon: "printer" }, "Sign and print"),
          h(Button, { variant: "secondary" }, "Save draft"),
          h(Chip, { selected: true }, "Fever"), h(Chip, null, "Cough"),
          h("a", { href: "#", className: "sb-link", onClick: function (e) { e.preventDefault(); } }, "View last visit")),
        h("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" } }, h(StatusBadge, { status: "in-consult" }), h(StatusBadge, { status: "signed" }), h(StatusBadge, { status: "needs-action" }), h(StatusBadge, { status: "allergy" })),
        h("span", { className: "sb-cap" }, "Status colours stay fixed whatever the clinic colour.")));
  }

  /* ---------- Clinic screens ---------- */
  var DEMO_CLINIC = { name: "Sunrise Children's Clinic", color: "#0e7c66" };
  var DEMO_USER = { name: "Dr Priya Kulkarni", role: "Owner, doctor" };
  function ConsultScreen(p) {
    var c = useState(["Fever", "Body ache"]), complaints = c[0], setComplaints = c[1];
    var e = useState({ chest: "normal", abdomen: "not", throat: "abnormal" }), exam = e[0], setExam = e[1];
    var t = useState(false), toast = t[0], setToast = t[1];
    return h(AppShell, { clinic: p.clinic || DEMO_CLINIC, user: p.user || DEMO_USER, current: "appointments", notifications: 2, inShell: p.inShell, height: p.height, ground: true },
      h("div", { className: "sb-record__sticky" }, h(PatientHeader, { name: "Meera Iyer", age: "34 y", sex: "Female", mrn: "SB-000871", mobile: "+91 98200 41187", allergyState: p.allergyState || "unrecorded", stage: "in-consult", compact: p.compact,
        vitals: [{ k: "BP", v: "142/92", unit: "mmHg", flag: "high" }, { k: "Pulse", v: "96", unit: "/min" }, { k: "Temp", v: "100.8", unit: "°F", flag: "high" }, { k: "SpO2", v: "98", unit: "%" }, { k: "Wt", v: "61", unit: "kg" }] })),
      h("div", { className: "sb-consult" },
        h("div", { className: "sb-consult__grid" },
          h("div", { className: "sb-col" },
            h("section", { className: "sb-section" },
              h("h3", { className: "sb-h4" }, "Complaints"),
              h(ChipGroup, { label: "Complaints", value: complaints, onChange: setComplaints, options: ["Fever", "Cough", "Cold", "Body ache", "Headache", "Sore throat", "Loose motions", "Vomiting", "Burning urine", "Back pain"], onOther: function () {} }),
              h(WrittenLine, { label: "History", text: "Fever for 3 days, worse at night. Took paracetamol twice." })),
            h("section", { className: "sb-section" },
              h("h3", { className: "sb-h4" }, "Examination"),
              h("div", null,
                h(ExamRow, { name: "Throat", state: exam.throat, onChange: function (v) { setExam(Object.assign({}, exam, { throat: v })); }, note: "Tonsils enlarged, no pus" }),
                h(ExamRow, { name: "Chest", state: exam.chest, normalText: "Clear on both sides", onChange: function (v) { setExam(Object.assign({}, exam, { chest: v })); } }),
                h(ExamRow, { name: "Abdomen", state: exam.abdomen, onChange: function (v) { setExam(Object.assign({}, exam, { abdomen: v })); } })))),
          h("div", { className: "sb-col" },
            h("section", { className: "sb-section" },
              h("h3", { className: "sb-h4" }, "Diagnosis"),
              h(Suggestion, { kind: "single", source: "Suggested from the complaints, not yet checked" }, "Acute tonsillitis"),
              h(WrittenLine, { label: "Diagnosis", text: "", placeholder: "Write or pick a diagnosis" })),
            h("section", { className: "sb-section" },
              h("div", { className: "sb-section__head" }, h("h3", { className: "sb-h4" }, "Medicines"), h(TextButton, { icon: "plus" }, "Add medicine")),
              h("div", null,
                h(MedicineLine, { name: "Paracetamol", strength: "650 mg", form: "Tablet", parts: { dose: "1 tablet", frequency: "Three times a day", timing: "After food", duration: "3 days" }, onEdit: function () {} }),
                h(MedicineLine, { name: "Amoxicillin", strength: "500 mg", form: "Capsule", parts: { dose: "1 capsule", frequency: "Three times a day" }, caution: "Allergies are not recorded for this patient. Ask before you sign.", onEdit: function () {} })))))),
      toast ? h("div", { style: { position: "sticky", bottom: 84, display: "flex", justifyContent: "center", pointerEvents: "none" } }, h("div", { style: { pointerEvents: "auto" } }, h(Toast, { actionLabel: "Undo", onAction: function () { setToast(false); } }, "Signed and sent to print"))) : null,
      h(SignBar, { checks: [{ label: "Allergies asked", ok: p.allergyState === "known" || p.allergyState === "none" }, { label: "Diagnosis written", ok: false }, { label: "Doses complete", ok: false }, { label: "Vitals taken", ok: true }], onSign: function () { setToast(true); }, onNext: function () {} }));
  }
  /* The patient record: the clinic's own patient header, kept as it is, on the new frame. */
  var RECORD_TABS = [{ id: "summary", label: "Summary" }, { id: "visits", label: "Visits", count: 0 }, { id: "growth", label: "Growth" }, { id: "vaccinations", label: "Vaccinations" }, { id: "dental", label: "Dental chart" }, { id: "documents", label: "Documents", count: 0 }, { id: "timeline", label: "Timeline" }, { id: "team", label: "Care team" }];
  function PatientRecord(p) {
    var t = useState("summary"), tab = t[0], setTab = t[1];
    function card(title, body, action) {
      return h("section", { className: "sb-section" }, h("div", { className: "sb-section__head" }, h("h3", { className: "sb-h4" }, title)), body, action || null);
    }
    return h(AppShell, { clinic: p.clinic || DEMO_CLINIC, user: p.user || DEMO_USER, current: "patients", notifications: 2, inShell: p.inShell, height: p.height, ground: true },
      h("div", { className: "sb-record__sticky" }, h(PatientHeader, { name: "Mahika Agarwal", age: "9 y", sex: "Female", mrn: "SB-000148", born: "28 Jul 2017", mobile: "+91 98230 10026", allergyState: p.allergyState || "unrecorded",
        actions: [h(Button, { key: "b", size: "sm", icon: "calendar" }, "Book appointment"), h(Button, { key: "w", size: "sm", icon: "edit" }, "Write by hand"), h(Button, { key: "a", size: "sm", variant: "quiet", icon: "file" }, "Add paper visit")],
        tabs: RECORD_TABS, currentTab: tab, onTab: setTab, tabsAside: h(Button, { size: "sm", variant: "quiet", icon: "receipt" }, "Account statement") })),
      h("div", { className: "sb-record" },
        card("Latest vitals", h("p", { className: "sb-sec", style: { margin: 0 } }, "No vitals recorded yet. A nurse records them when the patient arrives.")),
        h("div", { className: "sb-record__grid" },
          h("div", { style: { display: "grid", gap: 12, alignContent: "start" } },
            card("Problems", h("p", { className: "sb-sec", style: { margin: 0 } }, "No problems recorded yet."), h("div", null, h(Button, { size: "sm", icon: "plus" }, "Add a problem"))),
            card("Allergies", h("div", null, h(StatusBadge, { status: "needs-action", label: "Allergies not recorded", icon: "triangle", tone: "warning" })),
              h("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" } }, h(Button, { size: "sm", icon: "plus" }, "Add allergy"), h(Button, { size: "sm", variant: "quiet" }, "Record no known allergies")))),
          card("Recent visits", h(EmptyState, { icon: "calendar", title: "No visits yet" }, "Visits appear here once the patient has been seen.")))));
  }
  /* The Today page, rebuilt on the new frame: one search (in the top bar), quiet doctor filter, one solid fill. */
  function FrontDesk(p) {
    var f = useState("all"), filter = f[0], setFilter = f[1];
    var rows = [
      { time: "09:15 am", name: "Gauri Sane", meta: "+91 98232 20003 · Second opinion on wheeze · Dr Asha Rao · Booked online", late: "13 h late", doc: "Dr Asha Rao" },
      { time: "10:00 am", name: "Hridaan Mane", meta: "3 y 5 m · Male · Cough and cold · Dr Asha Rao", late: "12 h late", doc: "Dr Asha Rao" },
      { time: "10:30 am", name: "Vedika Agarwal", meta: "9 y · Female · Follow-up · Dr Vikram Menon", late: "11 h late", doc: "Dr Vikram Menon" },
      { time: "11:00 am", name: "Prisha Agarwal", meta: "4 y 10 m · Female · Dental treatment · Dr Priya Kulkarni · Chair 1", late: "11 h late", doc: "Dr Priya Kulkarni" }
    ];
    var docs = ["Dr Ankit Singh", "Dr Asha Rao", "Dr Neha Gokhale", "Dr Priya Kulkarni", "Dr Sameer Bhat", "Dr Vikram Menon"];
    var shown = rows.filter(function (r) { return filter === "all" || r.doc === filter; });
    return h(AppShell, { clinic: p.clinic || DEMO_CLINIC, user: p.user || DEMO_USER, current: "today", notifications: 2, inShell: p.inShell, height: p.height, profileOpen: p.profileOpen, defaultExpanded: p.expanded },
      h("div", { className: "sb-page" },
        h("div", { className: "sb-page__head" },
          h("div", null, h("h1", { className: "sb-page__title" }, "Today"), h("div", { className: "sb-sec", style: { fontSize: 14 } }, "Thu 17 Dec · 5 to come, 0 done")),
          h(Button, { variant: "secondary", icon: "calendar" }, "Book appointment")),
        h(ChipGroup, { label: "Doctor", multiple: false, value: filter, onChange: function (v) { setFilter(v || "all"); }, max: 7, options: [{ value: "all", label: "All doctors" }].concat(docs.map(function (d) { return { value: d, label: d }; })) }),
        h("div", { className: "sb-setup" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" } }, h("strong", { style: { fontWeight: 500 } }, "Set up your clinic"), h("span", { className: "sb-progress", role: "progressbar", "aria-valuenow": 5, "aria-valuemin": 0, "aria-valuemax": 6, "aria-label": "Clinic setup" }, h("span", { style: { width: "83%" } })), h("span", { className: "sb-cap" }, "5 of 6 done")),
          h("div", { style: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" } }, h("span", { className: "sb-sec" }, "Next: add your logo. It leads the app and every prescription."), h("span", { style: { marginLeft: "auto", display: "flex", gap: 4 } }, h(TextButton, null, "Hide for today"), h(TextButton, { icon: "arrowRight" }, "Open branding")))),
        h("div", { className: "sb-today" },
          h("section", { style: { display: "grid", gap: 8, alignContent: "start" } },
            h("h2", { className: "sb-h4" }, "Still to arrive ", h("span", { className: "sb-count" }, shown.length)),
            h("div", { className: "sb-queue" }, shown.map(function (r, i) {
              return h("div", { key: r.name, className: "sb-qrow sb-qrow--time" },
                h("span", { className: "sb-qrow__token" }, r.time),
                h("div", null, h("div", { className: "sb-qrow__name" }, r.name), h("div", { className: "sb-qrow__meta" }, r.meta)),
                h("div", { className: "sb-qrow__end" }, h(StatusBadge, { status: "late", tone: "neutral", icon: "clock", label: r.late }), h(Button, { size: "sm", variant: i === 0 ? "primary" : "secondary" }, "Check in")));
            }))),
          h("section", { style: { display: "grid", gap: 8, alignContent: "start" } },
            h("h2", { className: "sb-h4" }, "In the clinic ", h("span", { className: "sb-count" }, 0)),
            h(EmptyState, { icon: "door", title: "Nobody is in the clinic right now" }, "Patients you check in appear here.")))));
  }
  /* ---------- Consumer flavour ---------- */
  function Logo(p) {
    var name = p.name || "SaveBytes Health", company = name === "SaveBytes";
    return h("a", { href: p.href || "/", className: "sb-sitelogo", style: { display: "inline-flex", alignItems: "center", gap: 8, font: "600 16px/1 var(--font-sans)", color: "var(--color-text)", textDecoration: "none" } },
      h("span", { "aria-hidden": "true", style: { width: 28, height: 28, borderRadius: "var(--radius-sm)", background: company ? "var(--color-brand)" : "var(--color-health)", color: "#fff", display: "grid", placeItems: "center" } }, h(Icon, { name: company ? "layers" : "heart", size: 16, strokeWidth: 2 })),
      name);
  }
  var CONVERGE_TILES = [
    { icon: "calendar", label: "Appointments" }, { icon: "pill", label: "Prescriptions" }, { icon: "flask", label: "Lab reports" },
    { icon: "rupee", label: "Payments" }, { icon: "message", label: "WhatsApp messages" }, { icon: "users", label: "Queue" },
    { icon: "receipt", label: "Receipts" }, { icon: "stethoscope", label: "Consults" }, { icon: "file", label: "Documents" },
    { icon: "clock", label: "Follow-ups" }, { icon: "phone", label: "Calls" }, { icon: "printer", label: "Letterheads" }
  ];
  function lowEndDevice() {
    if (typeof navigator === "undefined") return false;
    var c = navigator.connection || {};
    return !!c.saveData || (typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 2);
  }
  function ConvergeHero(p) {
    var lowState = useState(false), low = lowState[0], setLow = lowState[1];
    var runState = useState(0), run = runState[0], setRun = runState[1];
    useEffect(function () { setLow(lowEndDevice()); }, []);
    var lite = !!p.lite || low;
    var set = p.set || "clinic";
    var all = (p.tiles || CONVERGE_SETS[set] || CONVERGE_TILES).slice(0, 12);
    var tiles = lite ? all.slice(0, 8) : all;
    var n = tiles.length, inner = Math.min(n, lite ? 8 : 6);
    var waves = lite ? 1 : 3;
    var canReplay = p.replay !== false && !lite;
    var nodes = tiles.map(function (t, i) {
      var ring = i < inner ? 0 : 1;
      var k = ring ? i - inner : i, count = ring ? n - inner : inner;
      var a = (Math.PI * 2 * k) / count - Math.PI / 2 + (ring ? Math.PI / count : 0);
      var rx = ring ? 44 : 27, ry = ring ? 40 : 25;
      var x = Math.cos(a), y = Math.sin(a);
      return h("span", { key: t.label, className: cx("sb-converge__tile", i >= 8 && "sb-converge__tile--extra"), title: t.label,
        style: { left: (50 + x * rx) + "%", top: (50 + y * ry) + "%", "--dx": Math.round(x * 56) + "px", "--dy": Math.round(y * 56) + "px", "--i": ring ? i + 2 : i } },
        h(Icon, { name: t.icon, size: 20 }), h("span", { className: "sb-sr" }, t.label));
    });
    var rings = [];
    for (var w = 0; w < waves; w++) rings.push(h("span", { key: "r" + w, className: "sb-converge__ring", style: { "--w": w } }));
    return h("div", { className: cx("sb-converge", lite && "sb-converge--lite"), "data-flavour": "consumer" },
      h("div", { key: run, className: "sb-converge__stage", role: "img", "aria-label": p.label || CONVERGE_LABELS[set] || CONVERGE_LABELS.clinic },
        p.glow === false ? null : h("span", { className: "sb-converge__glow", "aria-hidden": "true" }),
        h("span", { className: "sb-converge__guide", "aria-hidden": "true", style: { "--g": 1 } }),
        lite ? null : h("span", { className: "sb-converge__guide", "aria-hidden": "true", style: { "--g": 2 } }),
        rings,
        nodes,
        h("span", { className: "sb-converge__core", style: { "--i": n } }, p.core || h(Mark, { size: 34, tone: set === "work" ? undefined : "health" }))),
      canReplay ? h(TextButton, { icon: "replay", className: "sb-converge__replay", onClick: function () { setRun(run + 1); } }, p.replayLabel || "Send another wave") : null);
  }
  /* ---------- Marketing website: multi-product pieces ---------- */
  var CONVERGE_SETS = {
    clinic: CONVERGE_TILES,
    work: [
      { icon: "calendar", label: "Calendar" }, { icon: "receipt", label: "Receipts" }, { icon: "message", label: "Messages" },
      { icon: "form", label: "Forms" }, { icon: "mail", label: "Email" }, { icon: "listChecks", label: "To-do lists" },
      { icon: "rupee", label: "Payments" }, { icon: "folder", label: "Files" }, { icon: "phone", label: "Calls" },
      { icon: "clock", label: "Reminders" }, { icon: "calculator", label: "Sums" }, { icon: "printer", label: "Printouts" }
    ]
  };
  var CONVERGE_LABELS = {
    clinic: "Appointments, prescriptions, lab reports, payments and WhatsApp messages coming together in SaveBytes Health",
    work: "Calendars, receipts, messages and forms from a working day coming together in SaveBytes"
  };
  var PRODUCT_STATUS = { pilot: ["info", "Pilot"], draft: ["neutral", "Draft"], soon: ["neutral", "Coming soon"], beta: ["info", "Beta"] };
  var SITE_PRODUCTS = [
    { title: "Care", items: [{ name: "SaveBytes Health", line: "Records, prescriptions and bills for small clinics", href: "/health", icon: "heart", mark: "health" }] },
    { title: "Money", items: [] },
    { title: "People", items: [] }
  ];
  function ProductStatus(p) {
    var s = PRODUCT_STATUS[p.status]; if (!s) return null;
    return h("span", { className: "sb-badge sb-badge--" + s[0] + " sb-pstatus" }, s[1]);
  }
  function AnnouncementBar(p) {
    return h("div", { className: "sb-announce", "data-flavour": "consumer" },
      h("a", { className: "sb-container sb-announce__in", href: p.href || "#" },
        h("span", { className: "sb-announce__tag" }, p.tag || "New"),
        h("span", { className: "sb-announce__text" }, p.children || p.text),
        h(Icon, { name: "arrowRight", size: 16, className: "sb-announce__arrow" })));
  }
  function ProductsPanel(p) {
    var groups = p.groups || SITE_PRODUCTS;
    return h("div", { className: cx("sb-ppanel", p.stacked && "sb-ppanel--stacked"), id: p.id },
      h("div", { className: "sb-ppanel__cols" }, groups.map(function (g) {
        return h("div", { key: g.title, className: "sb-ppanel__col" },
          h("h3", { className: "sb-ppanel__group" }, g.title),
          g.items.length ? g.items.map(function (it) {
            return h("a", { key: it.name, className: "sb-ppanel__item", href: it.href || "#" },
              h("span", { className: "sb-ppanel__icon", "aria-hidden": "true" }, it.mark ? h(Mark, { size: 18, tone: it.mark }) : h(Icon, { name: it.icon || "layers", size: 18 })),
              h("span", { className: "sb-ppanel__text" },
                h("span", { className: "sb-ppanel__name" }, it.name, h(ProductStatus, { status: it.status })),
                h("span", { className: "sb-ppanel__line" }, it.line)));
          }) : h("p", { className: "sb-ppanel__empty" }, g.empty || "Next product here"));
      })),
      p.latest ? h("a", { className: "sb-ppanel__latest", href: p.latest.href || "#" }, h("span", { className: "sb-announce__tag" }, "New"), h("span", null, p.latest.text), h(Icon, { name: "arrowRight", size: 16 })) : null);
  }
  var panelSeq = 0;
  function SiteHeader(p) {
    var o = useState(false), open = o[0], setOpen = o[1];
    var m = useState(false), menu = m[0], setMenu = m[1];
    var idRef = useRef(null); if (!idRef.current) idRef.current = "sb-pp" + (++panelSeq);
    var ref = useRef(null);
    var closeRef = useRef(null);
    function clearClose() { if (closeRef.current) { clearTimeout(closeRef.current); closeRef.current = null; } }
    function openDrop() { clearClose(); setOpen(true); }
    function scheduleClose() { clearClose(); closeRef.current = setTimeout(function () { setOpen(false); }, 120); }
    useEffect(function () { return clearClose; }, []);
    useEffect(function () {
      if (!open) return;
      function onKey(e) { if (e.key === "Escape") setOpen(false); }
      function onDown(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
      document.addEventListener("keydown", onKey); document.addEventListener("mousedown", onDown);
      return function () { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
    }, [open]);
    var links = p.links || [{ label: "Pricing", href: "/health/pricing" }, { label: "Writing", href: "/writing" }, { label: "About", href: "/about" }];
    var groups = p.products === false ? null : (p.products || SITE_PRODUCTS);
    var cta = h(Button, { variant: "primary", iconRight: p.ctaIcon }, p.cta || "Get in touch");
    return h("header", {
      ref: ref,
      className: cx("sb-siteheader sb-glass", open && "is-open"),
      "data-flavour": "consumer",
      onPointerEnter: function (e) { if (e.pointerType === "mouse") clearClose(); },
      onPointerLeave: function (e) { if (e.pointerType === "mouse" && open) scheduleClose(); }
    },
      h("div", { className: "sb-container sb-siteheader__in" },
        p.logo || h(Logo, { name: p.name || "SaveBytes" }),
        h("nav", { "aria-label": "Site", className: "sb-siteheader__nav" },
          groups ? h("button", {
            type: "button",
            className: "sb-siteheader__menu",
            "aria-expanded": open ? "true" : "false",
            "aria-controls": idRef.current,
            onPointerEnter: function (e) { if (e.pointerType === "mouse") openDrop(); },
            onClick: function () { clearClose(); setOpen(!open); }
          },
            p.productsLabel || "Products", h(Icon, { name: "chevronDown", size: 16, className: "sb-siteheader__chev" })) : null,
          links.map(function (l) {
            return h("a", {
              key: l.label,
              href: l.href || "#",
              onPointerEnter: function (e) { if (e.pointerType === "mouse" && open) setOpen(false); }
            }, l.label);
          })),
        h("div", { className: "sb-siteheader__end" },
          p.tools || null,
          p.signIn ? h(Button, { variant: "quiet" }, p.signIn) : null,
          h("span", { className: "sb-siteheader__cta" }, cta),
          h("button", { type: "button", className: "sb-iconbtn sb-siteheader__burger", "aria-label": menu ? "Close menu" : "Open menu", "aria-expanded": menu ? "true" : "false", onClick: function () { setMenu(!menu); } }, h(Icon, { name: menu ? "x" : "menu", size: 20 })))),
      groups && open ? h("div", { className: "sb-siteheader__drop" }, h("div", { className: "sb-container" }, h(ProductsPanel, { id: idRef.current, groups: groups, latest: p.latest }))) : null,
      menu ? h("div", { className: "sb-siteheader__sheet" },
        groups ? h(ProductsPanel, { stacked: true, groups: groups, latest: p.latest }) : null,
        h("div", { className: "sb-siteheader__sheetlinks" }, links.map(function (l) { return h("a", { key: l.label, href: l.href || "#" }, l.label, h(Icon, { name: "chevronRight", size: 16 })); })),
        h("div", { className: "sb-siteheader__sheetcta" }, cta)) : null);
  }
  function ChapterHeading(p) {
    var Tag = p.as || "h2";
    return h("div", { className: cx("sb-chapter", p.center && "sb-chapter--center"), "data-flavour": "consumer" },
      p.kicker ? h("span", { className: "sb-chapter__kicker" }, p.kicker) : null,
      h(Tag, { className: "sb-chapter__title" }, h("span", { className: "sb-chapter__strong" }, p.title), p.soft ? " " : null, p.soft ? h("span", { className: "sb-chapter__soft" }, p.soft) : null),
      p.children ? h("div", { className: "sb-chapter__body" }, p.children) : null);
  }
  function ProductCard(p) {
    var Tag = p.href && p.status !== "soon" ? "a" : "div";
    return h(Tag, { className: cx("sb-pcard", !p.name && "sb-pcard--empty"), href: Tag === "a" ? p.href : undefined, "data-flavour": "consumer" },
      h("span", { className: "sb-pcard__top" },
        h("span", { className: "sb-pcard__icon", "aria-hidden": "true" }, p.mark ? h(Mark, { size: 22, tone: p.mark }) : h(Icon, { name: p.icon || "layers", size: 20 })),
        p.group ? h("span", { className: "sb-pcard__group" }, p.group) : null,
        h(ProductStatus, { status: p.status })),
      h("span", { className: "sb-pcard__name" }, p.name || "Next product"),
      h("span", { className: "sb-pcard__line" }, p.line || "Room for the next product, added when it is ready."),
      Tag === "a" ? h("span", { className: "sb-pcard__go" }, p.action || "See " + p.name, h(Icon, { name: "arrowRight", size: 16 })) : null);
  }
  function SpecGrid(p) {
    return h("div", { className: "sb-spec", "data-flavour": "consumer" }, (p.items || []).slice(0, 8).map(function (it) {
      return h("div", { key: it.title, className: "sb-spec__tile" },
        it.icon ? h(Icon, { name: it.icon, size: 18, className: "sb-spec__icon" }) : null,
        h("h3", null, it.title), h("p", null, it.body));
    }));
  }
  function QuotePair(p) {
    var qs = (p.quotes || []).slice(0, 2);
    if (!qs.length) return null;
    return h("div", { className: "sb-quotes", "data-flavour": "consumer" }, qs.map(function (q, i) {
      return h("figure", { key: i, className: "sb-quote" },
        h("blockquote", null, q.quote),
        h("figcaption", null, h("span", { className: "sb-quote__name" }, q.name), h("span", { className: "sb-quote__role" }, [q.role, q.clinic].filter(Boolean).join(", ")),
          q.href ? h("a", { className: "sb-quote__more", href: q.href }, p.moreLabel || "Read their story", h(Icon, { name: "arrowRight", size: 14 })) : null));
    }));
  }
  /* The last block above the footer: one big line, a grey lead under it, and the WhatsApp action. It does not type or move:
     typing belongs to the heroes only. The old typed prop is ignored. */
  function ClosingBlock(p) {
    return h("section", { className: "sb-closing sb-closing--big", "data-flavour": "consumer" },
      h("div", { className: "sb-container sb-closing__in" },
        h("h2", null, h("span", { className: "sb-chapter__strong" }, p.title || "Ready to run on SaveBytes?"), p.soft === false ? null : h("span", { className: "sb-chapter__soft sb-closing__lead" }, " " + (p.soft || "Talk to the team on WhatsApp."))),
        h("div", { className: "sb-closing__cta" },
          h(Button, { variant: "primary", size: "lg", icon: "message" }, p.primary || "Message us on WhatsApp"),
          p.secondary === false ? null : h(Button, { variant: "secondary", size: "lg" }, p.secondary || "Get in touch"))));
  }
  function whatsappHref(text, url) { return "https://wa.me/?text=" + encodeURIComponent([text, url].filter(Boolean).join(" ")); }
  function ShareRow(p) {
    var c = useState(false), copied = c[0], setCopied = c[1];
    return h("div", { className: "sb-share" },
      h("a", { className: "sb-btn sb-btn--secondary sb-btn--sm", href: whatsappHref(p.text, p.url), target: "_blank", rel: "noopener" }, h(Icon, { name: "message", size: 16 }), "Share on WhatsApp"),
      h(TextButton, { icon: copied ? "check" : "link", onClick: function () { if (navigator.clipboard && p.url) navigator.clipboard.writeText(p.url).then(function () { setCopied(true); }); } }, copied ? "Link copied" : "Copy link"));
  }
  function LaunchPage(p) {
    return h("div", { className: "sb-root sb-site sb-stage sb-launch", "data-flavour": "consumer" },
      h("div", { className: "sb-container sb-launch__top" },
        h("a", { className: "sb-launch__back", href: p.hubHref || "/launches" }, h(Icon, { name: "arrowLeft", size: 16 }), p.hubLabel || "All launches"),
        h("span", { className: "sb-launch__meta" }, p.date ? h("time", { dateTime: p.date }, p.dateLabel || p.date) : null, h(ProductStatus, { status: p.status }))),
      h("main", { className: "sb-container sb-launch__main" },
        h("div", { className: "sb-launch__visual" }, p.visual || h(ConvergeHero, { set: p.set || "clinic", lite: p.lite })),
        h("div", { className: "sb-launch__copy" },
          p.product ? h("span", { className: "sb-chapter__kicker" }, p.product) : null,
          h("h1", { className: "sb-enter sb-enter-2" }, p.title),
          p.lead ? h("p", { className: "sb-hero__lead sb-enter sb-enter-3" }, p.lead) : null,
          h("div", { className: "sb-launch__cta sb-enter sb-enter-3" },
            h(Button, { variant: "primary", size: "lg", icon: p.actionIcon || "message" }, p.action || "Ask for early access on WhatsApp"),
            p.url ? h(ShareRow, { text: p.title, url: p.url }) : null))));
  }
  var NEWS_KINDS = [{ value: "all", label: "All" }, { value: "updates", label: "Product updates" }, { value: "launches", label: "Launches" }, { value: "essays", label: "Essays" }, { value: "stories", label: "Clinic stories" }];
  function NewsKind(p) { var k = NEWS_KINDS.filter(function (x) { return x.value === p.kind; })[0]; return k ? h("span", { className: "sb-news__kind" }, k.label) : null; }
  function NewsList(p) {
    var t = useState(p.initialKind || "all"), kind = t[0], setKind = t[1];
    var items = (p.items || []).filter(function (it) { return kind === "all" || it.kind === kind; });
    return h("section", { className: "sb-news", "data-flavour": "consumer" },
      p.title ? h(ChapterHeading, { title: p.title, soft: p.soft, as: "h1" }) : null,
      h(Segmented, { label: "Show", value: kind, onChange: setKind, options: (p.kinds || NEWS_KINDS) }),
      items.length ? h("ol", { className: "sb-news__list" }, items.map(function (it) {
        return h("li", { key: (it.date || "") + "|" + it.title + "|" + (it.href || "") },
          h("a", { className: "sb-news__item", href: it.href || "#" },
            h("span", { className: "sb-news__meta" }, h("time", { dateTime: it.date }, it.dateLabel || it.date), h(NewsKind, { kind: it.kind })),
            h("span", { className: "sb-news__title" }, it.title),
            it.summary ? h("span", { className: "sb-news__summary" }, it.summary) : null));
      })) : h(EmptyState, { icon: "newspaper", title: "Nothing here yet", body: "Entries of this kind will appear here as they are written." }));
  }
  function NewsEntry(p) {
    return h("article", { className: "sb-entry", "data-flavour": "consumer" },
      h("a", { className: "sb-launch__back", href: p.backHref || "/writing" }, h(Icon, { name: "arrowLeft", size: 16 }), p.backLabel || "Writing"),
      h("header", { className: "sb-entry__head" },
        h("span", { className: "sb-news__meta" }, h("time", { dateTime: p.date }, p.dateLabel || p.date), h(NewsKind, { kind: p.kind }), h(ProductStatus, { status: p.status })),
        h("h1", null, p.title),
        p.summary ? h("p", { className: "sb-hero__lead" }, p.summary) : null),
      p.media ? h("div", { className: "sb-entry__media" }, p.media) : null,
      p.children ? h("div", { className: "sb-entry__body" }, p.children) : null,
      (p.groups || []).map(function (g) {
        return h("section", { key: g.title, className: "sb-entry__group" }, h("h2", null, g.title), h("ul", null, g.items.map(function (x, i) { return h("li", { key: i }, x); })));
      }),
      p.url ? h("footer", { className: "sb-entry__foot" }, h(ShareRow, { text: p.title, url: p.url })) : null);
  }
  function Hero(p) {
    var center = p.align === "center";
    return h("section", { className: cx("sb-hero", center && "sb-hero--center"), "data-flavour": "consumer" },
      h("div", { className: "sb-container" },
        p.eyebrow ? h("span", { className: "sb-hero__eyebrow sb-enter" }, h(Icon, { name: p.eyebrowIcon || "shield", size: 16 }), p.eyebrow) : null,
        h("h1", { className: "sb-enter sb-enter-2" }, p.title),
        p.lead ? h("p", { className: "sb-hero__lead sb-enter sb-enter-3" }, p.lead) : null,
        h("div", { className: "sb-hero__cta sb-enter sb-enter-3" },
          h(Button, { variant: "primary", size: "lg", icon: p.primaryIcon || (p.primary ? undefined : "message") }, p.primary || "Message us on WhatsApp"),
          p.secondary ? h(Button, { variant: "secondary", size: "lg" }, p.secondary) : null,
          p.news ? h("a", { className: "sb-hero__news", href: p.news.href || "#" }, h("span", { className: "sb-announce__tag" }, p.news.tag || "New"), p.news.text, h(Icon, { name: "arrowRight", size: 14 })) : null),
        p.visual ? h("div", { className: "sb-hero__visual" }, p.visual) : null,
        p.shot ? h("div", { className: "sb-hero__shot sb-enter sb-enter-4" }, h("div", { "data-flavour": "clinic" }, p.shot)) : null));
  }
  function FeatureRow(p) {
    return h("section", { "data-flavour": "consumer" },
      h("div", { className: "sb-container sb-features" },
        (p.items || []).map(function (it) {
          return h("div", { key: it.title, className: "sb-feature" },
            h(Icon, { name: it.icon || "check", size: 24, className: "sb-feature__icon" }),
            h("h3", null, it.title), h("p", null, it.body));
        })));
  }
  var SITE_FOOTER = [
    { title: "Products", links: [{ label: "SaveBytes Health", href: "/health" }, { label: "Health pricing", href: "/health/pricing" }, { label: "Health updates", href: "/health/updates" }, { label: "All products", href: "/products" }] },
    { title: "Company", links: [{ label: "About", href: "/about" }, { label: "Launches", href: "/launches" }, { label: "Contact", href: "/contact" }] },
    { title: "Resources", links: [{ label: "Writing", href: "/writing" }, { label: "Changelog", href: "/changelog" }] },
    { title: "Social", links: [{ label: "WhatsApp", href: "#" }, { label: "LinkedIn", href: "#" }, { label: "Instagram", href: "#" }, { label: "X", href: "#" }] },
    { title: "Legal", links: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }, { label: "Data security", href: "/security" }] }
  ];
  function SiteFooter(p) {
    var cols = p.columns || SITE_FOOTER;
    if (p.band) return h(FooterBand, p);
    return h("footer", { className: "sb-sitefooter", "data-flavour": "consumer", style: { "--cols": cols.length } },
      h("div", { className: "sb-container sb-sitefooter__grid" },
        h("div", { className: "sb-sitefooter__brand" }, h(Logo, { name: p.name || "SaveBytes" }), h("span", null, p.tagline || "Take the waste out of the working day. Made in Navi Mumbai.")),
        cols.map(function (c) { return h("div", { key: c.title }, h("h4", null, c.title), c.links.map(function (l) { var x = typeof l === "string" ? { label: l, href: "#" } : l; return h("a", { key: x.label, href: x.href || "#" }, x.label); })); })));
  }
  function AppCard(p) {
    if (p.skeleton) {
      var i = p.skeletonIndex || 0;
      return h("div", { className: cx("sb-appcard sb-skel-card", p.hero && "sb-appcard--hero"), "data-flavour": "consumer", "aria-hidden": "true" },
        BoneIcon(24),
        h("span", { className: "sb-appcard__title" }, Bone(pickW(i, ["11em", "7em", "9em"]))),
        h("span", { className: "sb-appcard__meta" }, Bone(pickW(i, ["13em", "8em", "10em"]))));
    }
    return h("button", { type: "button", className: cx("sb-appcard", p.hero && "sb-appcard--hero"), "data-flavour": "consumer", onClick: p.onClick },
      p.icon ? h(Icon, { name: p.icon, size: 24 }) : null,
      h("span", { className: "sb-appcard__title" }, p.title),
      p.meta ? h("span", { className: "sb-appcard__meta" }, p.meta) : null,
      p.children || null);
  }
  function AppTabBar(p) {
    var items = p.items || [{ id: "home", label: "Home", icon: "home" }, { id: "visits", label: "Visits", icon: "calendar" }, { id: "records", label: "Records", icon: "file" }, { id: "me", label: "Me", icon: "user" }];
    return h("div", { "data-flavour": "consumer", className: "sb-dockwrap" }, h(NavRail, { layout: p.layout || "dock", items: items, current: p.current || "home", onSelect: p.onSelect, label: "App" }));
  }
  function WebsiteHome(p) {
    return h("div", { className: "sb-root sb-site sb-stage", "data-flavour": "consumer", "data-theme": "light" },
      h(SiteHeader, { latest: { text: "SaveBytes Health is in pilot with founding clinics", href: "/launches" } }),
      h(Hero, { eyebrow: "Built for clinics with two to five doctors", title: "Every consult, written in half the taps.", lead: "SaveBytes Health keeps the patient's facts in one line, puts the next step within reach and prints a clean prescription on your own letterhead.", secondary: "See how it works",
        visual: h(ConvergeHero, null),
        shot: h("div", { style: { height: 520, overflow: "hidden", pointerEvents: "none" }, "aria-hidden": "true" }, h(FrontDesk, { height: 520 })) }),
      h(FeatureRow, { items: [
        { icon: "users", title: "One queue for the whole clinic", body: "The front desk, the doctors and billing see the same list, so nobody shouts down the corridor." },
        { icon: "pill", title: "Prescriptions that read clearly", body: "Every dose, timing and duration is spelt out, in English or Hindi, on your own letterhead." },
        { icon: "lock", title: "Records that stay yours", body: "Data is stored on FHIR, the open health record standard, so you can take it with you." }] }),
      h(ClosingBlock, { title: "Give your clinic its afternoons back.", soft: "Start with a message on WhatsApp." }),
      h(SiteFooter, null));
  }
  function PatientAppHome(p) {
    var t = useState("home"), tab = t[0], setTab = t[1];
    return h("div", { className: "sb-root", "data-flavour": "consumer" },
      h("div", { className: "sb-phone" },
        h("div", { className: "sb-phone__body" },
          h("div", { className: "sb-enter" }, h("div", { className: "sb-cap" }, "Good morning"), h("div", { style: { font: "600 28px/34px var(--font-sans)", letterSpacing: "-0.015em" } }, "Meera")),
          h("div", { className: "sb-enter sb-enter-2" }, h(AppCard, { hero: true, icon: "calendar", title: "Dr Rao, tomorrow at 10:30", meta: "Sharma Family Clinic · Token A-08" })),
          h("div", { className: "sb-enter sb-enter-3", style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 } },
            h(AppCard, { icon: "pill", title: "Medicines", meta: "2 to take today" }),
            h(AppCard, { icon: "file", title: "Reports", meta: "1 new" })),
          h("div", { className: "sb-enter sb-enter-4" }, h(AppCard, { icon: "note", title: "Last prescription", meta: "12 Dec · Acute tonsillitis" }))),
        h(AppTabBar, { current: tab, onSelect: setTab })));
  }

  /* ---------- Marketing pieces brought over from savebytes.in (18 Dec 2026) ---------- */
  function prefersStill() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function msToken(name, fallback) {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
    return isFinite(v) && v > 0 ? v : fallback;
  }
  /* The SaveBytes mark (the same drawing as mark.svg), in currentColor. */
  var markSeq = 0;
  function Mark(p) {
    var idState = useState(function () { markSeq += 1; return "sbm" + markSeq; }), id = idState[0];
    var size = p.size || 28;
    var health = p.tone === "health";
    return h("svg", { viewBox: "-1 -1 50 50", width: size, height: size, "aria-hidden": p.label ? undefined : "true", role: p.label ? "img" : undefined, "aria-label": p.label, focusable: "false", className: cx("sb-mark", p.className), style: { display: "block", flex: "none" } },
      h("defs", null,
        h("clipPath", { id: id + "c" }, h("rect", { width: 48, height: 48, rx: 16 })),
        h("mask", { id: id + "m", maskUnits: "userSpaceOnUse", x: -8, y: -8, width: 64, height: 64 },
          h("rect", { x: -8, y: -8, width: 64, height: 64, fill: "white" }),
          h("path", { d: "M34 -8C34 24 14 24 14 56", fill: "none", stroke: "black", strokeWidth: 5 }))),
      h("g", { clipPath: "url(#" + id + "c)", mask: "url(#" + id + "m)", fill: health ? undefined : "currentColor" },
        h("path", { d: "M-8 -8H34C34 24 14 24 14 56H-8Z", fill: health ? "var(--color-brand, #2F5BFF)" : undefined }),
        h("path", { d: "M56 -8H34C34 24 14 24 14 56H56Z", fill: health ? "var(--color-health, #0E7C66)" : undefined })));
  }
  function MarkLogo(p) {
    var name = p.name || "SaveBytes";
    var health = p.tone === "health" || name === "SaveBytes Health";
    return h("a", { href: p.href || (health ? "/health" : "/"), className: "sb-marklogo", "aria-label": name + " home" },
      h(Mark, { size: 18, tone: health ? "health" : undefined }),
      health ? h("span", null, "SaveBytes ", h("span", { style: { color: "var(--color-health, #0E7C66)" } }, "Health")) : h("span", null, name));
  }

  /* Signal field: 8 tiles on an inner ring, 10 fainter ones further out, then 10 bare icons fading into the page. */
  var SIGNAL_FIELD = (function () {
    var all = [], k, a;
    for (k = 0; k < 8; k++) { a = (-90 + 22.5 + k * 45) * Math.PI / 180; all.push({ x: Math.round(250 * Math.cos(a)), y: Math.round(160 * Math.sin(a)), tier: "inner" }); }
    for (k = 0; k < 10; k++) { a = (18 + k * 36) * Math.PI / 180; all.push({ x: Math.round(420 * Math.cos(a)), y: Math.round(205 * Math.sin(a)), tier: "outer" }); }
    [[-520, -195], [520, -195], [-610, -80], [610, -80], [-610, 80], [610, 80], [-520, 195], [520, 195], [-560, 0], [560, 0]].forEach(function (q) { all.push({ x: q[0], y: q[1], tier: "glyph" }); });
    return all.map(function (n) { n.dist = Math.round(Math.sqrt(n.x * n.x + n.y * n.y)); return n; });
  })();
  var SIGNAL_OPACITY = { inner: 1, outer: 0.55, glyph: 0.3 };
  var SIGNAL_SETS = {
    work: ["calendar", "receipt", "message", "form", "mail", "listChecks", "rupee", "folder",
      "phone", "clock", "calculator", "printer", "briefcase", "wallet", "inbox", "clipboard", "note", "bell",
      "share", "link", "newspaper", "megaphone", "users", "globe", "layout", "edit", "file", "copy"],
    clinic: ["calendar", "pill", "flask", "rupee", "message", "users", "receipt", "stethoscope",
      "file", "clock", "phone", "printer", "activity", "body", "clipboard", "note", "bell", "userPlus",
      "heart", "door", "shield", "inbox", "form", "wallet", "mic", "mail", "listChecks", "folder"]
  };
  var SIGNAL_LABELS = {
    work: "Calendars, receipts, messages and forms from a working day gathering around SaveBytes",
    clinic: "Appointments, prescriptions, lab reports, payments and WhatsApp messages gathering around SaveBytes Health"
  };
  /* The water is real: the 2D wave equation on a small grid behind the field, drawn as a lit surface (bright on the
     side of a ripple that faces the light, dark on the other). The tiles are solid and float: the ripple bends round them
     and bounces back, and each tile rocks, and lights up on the side the water meets it. One ripple at a time: a drop
     falls at the logo every WAVE_EVERY ms, once the last ripple has gone. A tile rises when pointed at. Returns { pulse, stop }. */
  var WAVE_EVERY = 7000, WAVE_CELL = 2.5, WAVE_SPEED = 125, WAVE_COURANT = 0.6;
  function startWaves(canvas, field) {
    var ctx = canvas.getContext("2d"), small = document.createElement("canvas"), sctx = small.getContext("2d"), sharp = 1;
    if (!ctx || !sctx) return { pulse: function () {}, stop: function () {} };
    var dt = WAVE_COURANT * WAVE_CELL / WAVE_SPEED, C2 = WAVE_COURANT * WAVE_COURANT;
    var W = 0, H = 0, now, before, next, open, wall, keep, lift, tiles = [], img, light = [0, 0, 0], shade = [0, 0, 0], gain = 1;
    var t = 0, drops = [], sinceLast = 0, wait = 900, acc = 0, last = 0, raf = 0, seen = true, dead = false;
    var hero = field.closest(".sb-sighero") || field, over = null;

    function rgb(colour) {
      var one = document.createElement("canvas"); one.width = one.height = 1;
      var o = one.getContext("2d"); o.fillStyle = colour; o.fillRect(0, 0, 1, 1);
      return o.getImageData(0, 0, 1, 1).data;
    }
    function readInk() {
      var cs = getComputedStyle(canvas);
      gain = parseFloat(cs.getPropertyValue("--wave-gain")) || 1;
      light = rgb(cs.color); shade = rgb(cs.borderTopColor);
    }
    function build() {
      var w = Math.round(canvas.clientWidth / WAVE_CELL), hh = Math.round(canvas.clientHeight / WAVE_CELL);
      if (w < 8 || hh < 8) { W = 0; return; }
      W = w; H = hh; small.width = W; small.height = H;
      sharp = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.round(W * WAVE_CELL * sharp); canvas.height = Math.round(H * WAVE_CELL * sharp);
      var N = W * H, x, y, i;
      now = new Float32Array(N); before = new Float32Array(N); next = new Float32Array(N);
      open = new Float32Array(N).fill(1); wall = new Float32Array(N); keep = new Float32Array(N); lift = new Float32Array(N);
      img = sctx.createImageData(W, H); drops = []; over = null;
      var cx0 = W / 2, cy0 = H / 2, fw = field.clientWidth, fh = field.clientHeight;
      /* Solid, rounded tiles, a little smaller than drawn; draw() then cuts out their exact shape, so edges stay crisp */
      tiles = [];
      field.querySelectorAll(".sb-signal__node--inner, .sb-signal__node--outer").forEach(function (el) {
        var size = el.offsetWidth; if (!size) return;
        var tx = cx0 + (el.offsetLeft - fw / 2) / WAVE_CELL, ty = cy0 + (el.offsetTop - fh / 2) / WAVE_CELL;
        var half = size / 2 / WAVE_CELL - 1.6, r = Math.min(half, 16 / WAVE_CELL), edge = [];
        for (var yy = Math.floor(ty - half - 3); yy <= ty + half + 3; yy++) for (var xx = Math.floor(tx - half - 3); xx <= tx + half + 3; xx++) {
          if (xx < 1 || yy < 1 || xx >= W - 1 || yy >= H - 1) continue;
          var qx = Math.max(Math.abs(xx + 0.5 - tx) - half + r, 0), qy = Math.max(Math.abs(yy + 0.5 - ty) - half + r, 0);
          var d = Math.sqrt(qx * qx + qy * qy) - r;
          if (d <= 0) open[yy * W + xx] = 0;
          else if (d < 1.6) edge.push([yy * W + xx, (xx + 0.5 - tx) / half, (yy + 0.5 - ty) / half]);
        }
        tiles.push({ el: el, edge: edge, cx: tx * WAVE_CELL, cy: ty * WAVE_CELL, size: size, r: parseFloat(getComputedStyle(el.firstChild).borderRadius) || 0,
          e: 0, gx: 0, gy: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, still: true });
      });
      var sponge = 26;
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
        i = y * W + x;
        var m = Math.min(x, y, W - 1 - x, H - 1 - y), q = m < sponge ? 1 - m / sponge : 0;
        keep[i] = 1 - 0.0075 - 0.12 * q * q;
        if (x && y && x < W - 1 && y < H - 1) {
          /* A wall gives a cell its own height back: that is the bounce */
          wall[i] = (4 - open[i - 1] - open[i + 1] - open[i - W] - open[i + W]) * 2 / 3 +
            (4 - open[i - W - 1] - open[i - W + 1] - open[i + W - 1] - open[i + W + 1]) / 6;
          /* and a tile soaks up part of each hit, so the water is calm again before the next drop */
          if (wall[i]) keep[i] *= 0.86;
        } else open[i] = 0;
        /* A ripple flattens as it spreads; it is drawn a little stronger further out, so it can be followed to the edge */
        lift[i] = 1 + Math.sqrt((x + 0.5 - cx0) * (x + 0.5 - cx0) + (y + 0.5 - cy0) * (y + 0.5 - cy0)) * WAVE_CELL / 130;
      }
      readInk();
    }
    /* A drop: the water dips and rises once, sending out a single ripple */
    function spot(px, py, wide) {
      var cells = [], cx = px / WAVE_CELL, cy = py / WAVE_CELL, k = Math.ceil(wide * 3);
      for (var y = Math.floor(cy) - k; y <= cy + k; y++) for (var x = Math.floor(cx) - k; x <= cx + k; x++) {
        if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue;
        cells.push([y * W + x, Math.exp(-((x + 0.5 - cx) * (x + 0.5 - cx) + (y + 0.5 - cy) * (y + 0.5 - cy)) / (2 * wide * wide))]);
      }
      return cells;
    }
    function drop(cells, size) { drops.push({ cells: cells, size: size, from: t }); }
    function step() {
      var i, k, j, y, end;
      for (k = drops.length - 1; k >= 0; k--) {
        var o = drops[k], a = t - o.from;
        if (a > 0.5) { drops.splice(k, 1); continue; }
        var q = (a - 0.25) / 0.062, f = -o.size * q * Math.exp(-q * q / 2);
        for (j = 0; j < o.cells.length; j++) { now[o.cells[j][0]] += f * o.cells[j][1]; before[o.cells[j][0]] += f * o.cells[j][1]; }
      }
      for (y = 1; y < H - 1; y++) for (i = y * W + 1, end = i + W - 2; i < end; i++) {
        var u = now[i];
        var lap = (now[i - 1] + now[i + 1] + now[i - W] + now[i + W]) * 2 / 3 +
          (now[i - W - 1] + now[i - W + 1] + now[i + W - 1] + now[i + W + 1]) / 6 - (10 / 3 - wall[i]) * u;
        next[i] = open[i] * keep[i] * (u + (u - before[i]) + C2 * lap);
      }
      var old = before; before = now; now = next; next = old; t += dt;
    }
    function surface(f) {
      var d = img.data, y, i, end, j;
      for (y = 1; y < H - 1; y++) for (i = y * W + 1, end = i + W - 2, j = i * 4; i < end; i++, j += 4) {
        if (!open[i]) { d[j + 3] = 0; continue; }
        var u = before[i] + (now[i] - before[i]) * f;
        /* the slope towards a light above and to the left */
        var s = (open[i + 1] ? now[i + 1] : u) - (open[i - 1] ? now[i - 1] : u), v = (open[i + W] ? now[i + W] : u) - (open[i - W] ? now[i - W] : u);
        var a = (0.5 * u + 0.42 * s + 0.62 * v) * lift[i] * gain;
        if (a > 0) { a = a * a / (a + 0.16); d[j] = light[0]; d[j + 1] = light[1]; d[j + 2] = light[2]; }
        else { a = a * a / (0.2 - a); d[j] = shade[0]; d[j + 1] = shade[1]; d[j + 2] = shade[2]; }
        d[j + 3] = a > 0.92 ? 235 : a * 255;
      }
      sctx.putImageData(img, 0, 0);
      ctx.setTransform(sharp, 0, 0, sharp, 0, 0); ctx.globalCompositeOperation = "copy";
      ctx.imageSmoothingQuality = "high"; ctx.drawImage(small, 0, 0, W * WAVE_CELL, H * WAVE_CELL);
      ctx.globalCompositeOperation = "destination-out"; ctx.beginPath();
      tiles.forEach(function (o) {
        var z = o.size * (1 + o.z) - 1, a = o.cx + o.x - z / 2, b = o.cy + o.y - z / 2;
        if (ctx.roundRect) ctx.roundRect(a, b, z, z, o.r); else ctx.rect(a, b, z, z);
      });
      ctx.fill();
    }
    function float(sec) {
      tiles.forEach(function (o) {
        var sum = 0, x = 0, y = 0, top = 0, k, v;
        for (k = 0; k < o.edge.length; k++) { v = now[o.edge[k][0]]; x += v * o.edge[k][1]; y += v * o.edge[k][2]; v = Math.abs(v); sum += v; if (v > top) top = v; }
        var n = o.edge.length || 1, hit = Math.min(1, top * 3.6), mine = o === over;
        if (mine) hit = Math.max(hit, 0.75);
        o.e += (hit - o.e) * Math.min(1, sec * (hit > o.e ? 9 : 1.6));
        if (sum > 0.02 * n) { var g = Math.min(1, sec * 5); o.gx += (Math.max(-1, Math.min(1, x / sum * 2)) - o.gx) * g; o.gy += (Math.max(-1, Math.min(1, y / sum * 2)) - o.gy) * g; }
        /* A float on a spring: higher water on one side pushes the tile to the other, and lifts it */
        o.vx += (-x / n * 2600 - o.x * 70 - o.vx * 7) * sec; o.vy += (-y / n * 2600 - o.y * 70 - o.vy * 7) * sec;
        o.vz += ((mine ? 0.07 : 0) * 90 + sum / n * 16 - o.z * 90 - o.vz * 9) * sec;
        o.x += o.vx * sec; o.y += o.vy * sec; o.z += o.vz * sec;
        o.x = Math.max(-6, Math.min(6, o.x)); o.y = Math.max(-6, Math.min(6, o.y)); o.z = Math.max(-0.05, Math.min(0.12, o.z));
        var still = o.e < 0.01 && Math.abs(o.x) + Math.abs(o.y) < 0.05 && Math.abs(o.z) < 0.002;
        if (still && o.still) return;
        o.still = still;
        var st = o.el.style;
        st.setProperty("--e", still ? "0" : o.e.toFixed(3));
        st.setProperty("--gx", (50 + o.gx * 50).toFixed(1) + "%"); st.setProperty("--gy", (50 + o.gy * 50).toFixed(1) + "%");
        st.transform = still ? "" : "perspective(420px) translate(" + o.x.toFixed(2) + "px," + o.y.toFixed(2) + "px) rotateX(" + (-o.y * 3).toFixed(2) + "deg) rotateY(" + (o.x * 3).toFixed(2) + "deg) scale(" + (1 + o.z).toFixed(4) + ")";
      });
    }
    function pulse() { if (W && (!t || sinceLast > 2500 || wait < WAVE_EVERY)) { drop(spot(W * WAVE_CELL / 2, H * WAVE_CELL / 2, 2.6), 1.2); sinceLast = 0; wait = WAVE_EVERY; } }
    function point(e) {
      if (!W || e.pointerType !== "mouse") return;
      var box = canvas.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top; over = null;
      tiles.forEach(function (o) { if (Math.abs(x - o.cx) < o.size / 2 && Math.abs(y - o.cy) < o.size / 2) over = o; });
    }
    function leave() { over = null; }
    function frame(ms) {
      raf = 0; if (dead || !seen) return;
      var gone = last ? Math.min(ms - last, 50) : 16; last = ms;
      if (W) {
        sinceLast += gone; if (sinceLast >= wait) pulse();
        acc += gone / 1000;
        while (acc >= dt) { step(); acc -= dt; }
        float(gone / 1000); surface(acc / dt);
      }
      raf = requestAnimationFrame(frame);
    }
    function run() { if (!raf && seen && !dead) { last = 0; raf = requestAnimationFrame(frame); } }
    var sizes = window.ResizeObserver ? new ResizeObserver(build) : null;
    if (sizes) { sizes.observe(canvas); sizes.observe(field); }
    var sight = window.IntersectionObserver ? new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; run(); }) : null;
    if (sight) sight.observe(field);
    var themes = new MutationObserver(readInk);
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    hero.addEventListener("pointermove", point); hero.addEventListener("pointerleave", leave);
    build(); run();
    return { pulse: pulse, stop: function () {
      dead = true; if (raf) cancelAnimationFrame(raf);
      if (sizes) sizes.disconnect(); if (sight) sight.disconnect(); themes.disconnect();
      hero.removeEventListener("pointermove", point); hero.removeEventListener("pointerleave", leave);
      tiles.forEach(function (o) { o.el.style.removeProperty("--e"); o.el.style.transform = ""; });
    } };
  }
  function SignalField(p) {
    var lowState = useState(false), low = lowState[0], setLow = lowState[1];
    var canvas = useRef(null), field = useRef(null), waves = useRef(null);
    useEffect(function () { setLow(lowEndDevice()); }, []);
    var lite = !!p.lite || low;
    useEffect(function () {
      if (lite || lowEndDevice() || !window.matchMedia) return;
      var still = window.matchMedia("(prefers-reduced-motion: reduce)");
      function set() {
        if (waves.current) { waves.current.stop(); waves.current = null; }
        if (!still.matches && canvas.current && field.current) waves.current = startWaves(canvas.current, field.current);
      }
      set();
      if (still.addEventListener) still.addEventListener("change", set);
      return function () {
        if (still.removeEventListener) still.removeEventListener("change", set);
        if (waves.current) { waves.current.stop(); waves.current = null; }
      };
    }, [lite]);
    var set = p.set === "clinic" ? "clinic" : "work";
    var icons = p.icons || SIGNAL_SETS[set];
    var rings = [[220, 0.9, 100], [380, 0.55, 180], [560, 0.3, 260]];
    return h("div", { className: "sb-signal-wrap" },
      /* The waves sit outside the field's soft mask, with their own fade, so they can spread past the tiles. */
      lite ? null : h("canvas", { ref: canvas, className: "sb-signal__waves", "data-set": set, "aria-hidden": "true" }),
      h("div", { ref: field, className: cx("sb-signal", lite && "sb-signal--lite"), "data-set": set, role: "group", "aria-label": p.label || SIGNAL_LABELS[set] },
        h("span", { className: "sb-signal__halo", "aria-hidden": "true" }),
        rings.map(function (r, i) { return h("span", { key: "r" + i, className: "sb-signal__ring", "aria-hidden": "true", style: { "--r": r[0], "--o": r[1], "--d": r[2] + "ms" } }); }),
        SIGNAL_FIELD.map(function (n, i) {
          var len = n.dist || 1;
          return h("span", { key: i, className: "sb-signal__node sb-signal__node--" + n.tier, "aria-hidden": "true",
            style: { "--x": n.x, "--y": n.y, "--nx": (n.x / len).toFixed(2), "--ny": (n.y / len).toFixed(2), "--o": SIGNAL_OPACITY[n.tier],
              "--d": (200 + Math.round(n.dist * 0.85)) + "ms" } },
            h("span", { className: "sb-signal__tile" }, h(Icon, { name: icons[i % icons.length], size: 24, strokeWidth: 1.5 })));
        }),
        h("button", { type: "button", className: "sb-signal__core", "aria-label": p.coreLabel || "Send another wave", onClick: function () { if (waves.current) waves.current.pulse(); } },
          p.core || (set === "clinic" ? h(Mark, { size: 56, tone: "health" }) : h(Mark, { size: 56 })))));
  }
  /* Hero typing: only the last word or two of a hero headline type themselves, once. With reduced motion,
     Data Saver or a cheap phone the whole line is simply there. typed: false for none, or the ending to type. */
  function typedEnding(text, typedProp, defWords) {
    return typedProp === false ? "" : (typeof typedProp === "string" && typedProp && text.slice(-typedProp.length) === typedProp ? typedProp : text.split(" ").slice(-defWords).join(" "));
  }
  function useTypedEnd(text, typedProp, defWords, wait) {
    var typed = typedEnding(text, typedProp, defWords);
    var chars = Array.from(typed);
    var nState = useState(chars.length), n = nState[0], setN = nState[1];
    var animState = useState(false), anim = animState[0], setAnim = animState[1];
    React.useLayoutEffect(function () {
      if (!chars.length || prefersStill() || lowEndDevice()) { setAnim(false); setN(chars.length); return; }
      setAnim(true); setN(0);
      var step = msToken("--duration-stagger", 40) * 2, timer = 0, i = 0;
      var tick = function () { i += 1; setN(i); if (i < chars.length) timer = setTimeout(tick, step); };
      timer = setTimeout(tick, wait);
      return function () { clearTimeout(timer); };
    }, [text, typed]);
    return { lead: text.slice(0, text.length - typed.length), chars: chars, n: n, anim: anim, done: n >= chars.length };
  }
  function typedChars(t) {
    return t.chars.map(function (c, i) { return h("span", { key: "t" + i, className: cx("sb-type__ch", t.anim && i >= t.n && "is-off", t.anim && t.n > 0 && i === t.n - 1 && "has-caret") }, c); });
  }
  /* The home page hero: the field, then the headline word by word, the lead, the two buttons and a news pill. */
  function SignalHero(p) {
    var title = String(p.title || "Take the waste out of the working day.");
    var words = title.split(" ");
    var start = 350, step = 60, after = start + words.length * step;
    var leadWords = title.slice(0, title.length - typedEnding(title, p.typed, 2).length).trim();
    leadWords = leadWords ? leadWords.split(" ") : [];
    var t = useTypedEnd(title, p.typed, 2, start + leadWords.length * step + 250);
    return h("section", { className: "sb-hero sb-sighero", "data-flavour": "consumer" },
      h("div", { className: "sb-container" },
        h(SignalField, { set: p.set || "work", core: p.core, icons: p.icons, label: p.fieldLabel, lite: p.lite }),
        h("h1", { className: cx("sb-sighero__title", t.chars.length && "sb-typed", t.done && "is-done") },
          leadWords.map(function (w, i) { return [i ? " " : null, h("span", { key: i, className: "sb-sighero__w", style: { "--d": (start + i * step) + "ms" } }, w)]; }),
          t.chars.length ? [leadWords.length ? " " : null, h("span", { key: "typed", className: "sb-sighero__w sb-sighero__w--typed" }, typedChars(t))] : null),
        p.lead ? h("p", { className: "sb-hero__lead sb-rise-in", style: { "--d": (after + 80) + "ms" } }, p.lead) : null,
        h("div", { className: "sb-hero__cta sb-rise-in", style: { "--d": (after + 180) + "ms" } },
          h(Button, { variant: "primary", size: "lg", icon: p.primary ? p.primaryIcon : "message" }, p.primary || "Message us on WhatsApp"),
          p.secondary ? h(Button, { variant: "secondary", size: "lg" }, p.secondary) : null),
        p.news ? h("a", { className: "sb-hero__news sb-sighero__news sb-rise-in", href: p.news.href || "#", style: { "--d": (after + 260) + "ms" } },
          h("span", { className: "sb-announce__tag" }, p.news.tag || "New"), p.news.text, h(Icon, { name: "arrowRight", size: 14 })) : null));
  }

  /* The product page hero: the product's name low on the left over a large, tilted, softened view of the product.
     It rises into place once. On low-end phones and with reduced motion it simply sits there, unblurred. */
  function ProductHero(p) {
    var lowState = useState(false), low = lowState[0], setLow = lowState[1];
    useEffect(function () { setLow(lowEndDevice()); }, []);
    var lite = !!p.lite || low;
    var name = p.name || "SaveBytes Health";
    var t = useTypedEnd(name, p.typed, 1, 600);
    return h("section", { className: cx("sb-prodhero", p.scene && "sb-prodhero--scene", lite && "sb-prodhero--lite"), "data-flavour": "consumer" },
      p.scene ? h("div", { className: "sb-prodhero__stage", "aria-hidden": "true", inert: "" }, p.scene) : null,
      p.screen ? h("div", { className: "sb-prodhero__stage", "aria-hidden": "true", inert: "" },
        h("div", { className: "sb-prodhero__screen", style: p.screenHeight ? { height: p.screenHeight } : undefined }, h("div", { "data-flavour": "clinic" }, p.screen))) : null,
      h("div", { className: "sb-container sb-prodhero__copy" },
        p.news ? h("a", { className: "sb-hero__news sb-prodhero__news sb-rise-in", href: p.news.href || "#", style: { "--d": "120ms" } },
          h("span", { className: "sb-announce__tag" }, p.news.tag || "New"), p.news.text, h(Icon, { name: "arrowRight", size: 14 })) : null,
        h("h1", { className: cx("sb-prodhero__name sb-rise-in", t.chars.length && "sb-typed", t.done && "is-done"), style: { "--d": "200ms", display: p.mark ? "inline-flex" : undefined, alignItems: p.mark ? "center" : undefined, gap: p.mark ? "0.28em" : undefined, flexWrap: p.mark ? "wrap" : undefined } },
          p.mark ? h(Mark, { size: "0.78em", tone: p.mark }) : null,
          p.mark === "health" && !t.chars.length && /\sHealth$/.test(name) ? h("span", null, name.slice(0, -6), h("span", { style: { color: "var(--color-health, #0E7C66)" } }, "Health")) : t.lead,
          p.mark === "health" ? h("span", { style: { color: "var(--color-health, #0E7C66)" } }, typedChars(t)) : typedChars(t)),
        p.line ? h("p", { className: "sb-prodhero__line sb-rise-in", style: { "--d": "300ms" } }, p.line) : null,
        p.scene ? null : h("div", { className: "sb-prodhero__cta sb-rise-in", style: { "--d": "400ms" } },
          h(Button, { variant: "primary", icon: p.primary ? p.primaryIcon : "message" }, p.primary || "Message us on WhatsApp"),
          p.secondary ? h(Button, { variant: "secondary" }, p.secondary) : null)));
  }

  /* A card with a picture of the product on top and a few words under it. Parts of the picture marked
     sb-piccard__float rise in once when the card scrolls into view. */
  var PICTURE_STATUS = { pilot: "Pilot", draft: "Draft", beta: "Beta", soon: "Coming soon" };
  function PictureCard(p) {
    var ref = React.useRef(null);
    var modeState = useState(""), mode = modeState[0], setMode = modeState[1];
    useEffect(function () {
      var el = ref.current;
      if (!el || prefersStill() || lowEndDevice() || !("IntersectionObserver" in window)) return;
      setMode("is-anim");
      var io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { setMode("is-anim is-in"); io.disconnect(); } }, { threshold: 0.35 });
      io.observe(el);
      return function () { io.disconnect(); };
    }, []);
    var Tag = p.headingLevel === 2 ? "h2" : "h3";
    return h("article", { className: cx("sb-piccard", mode, p.className), ref: ref, "data-flavour": "consumer" },
      h("div", { className: "sb-piccard__art", "aria-hidden": "true", inert: "" }, h("div", { "data-flavour": "clinic", className: "sb-piccard__frame" }, p.art)),
      h("div", { className: "sb-piccard__body" },
        h("div", { className: "sb-piccard__head" }, h(Tag, null, p.title),
          p.status ? h("span", { className: "sb-piccard__status sb-piccard__status--" + p.status }, p.statusLabel || PICTURE_STATUS[p.status] || p.status) : null),
        p.body ? h("p", null, p.body) : null));
  }
  /* Cards in balanced rows: 5 make 3 + 2, 7 make 4 + 3, up to 4 across. */
  function CardGrid(p) {
    return h("div", { className: cx("sb-cardgrid", p.className), role: p.role }, p.children);
  }

  /* ClosingBlock with typed: the whole line is laid out from the start, so nothing moves while it types;
     untyped letters are only transparent. The caret blinks a few times when the line is done, then fades.
     With reduced motion, Data Saver or a low-memory phone the line is simply there, with no caret. */
  /* SiteFooter band: the website's dark footer, with the mark, the big wordmark rising in, and a base line. */
  function FooterBand(p) {
    var cols = p.columns || SITE_FOOTER;
    var shownState = useState(false), shown = shownState[0], setShown = shownState[1];
    var wordRef = React.useRef(null);
    useEffect(function () {
      var el = wordRef.current, io = null;
      if (el && "IntersectionObserver" in window) {
        io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { setShown(true); io.disconnect(); } }, { threshold: 0.25 });
        io.observe(el);
      } else setShown(true);
      return function () { if (io) io.disconnect(); };
    }, []);
    var word = p.wordmark === false ? null : (typeof p.wordmark === "string" ? p.wordmark : (p.name || "SaveBytes"));
    return h("footer", { className: "sb-sitefooter sb-sitefooter--band", "data-theme": "dark", "data-flavour": "consumer", style: { "--cols": cols.length } },
      h("div", { className: "sb-container" },
        h("div", { className: "sb-sitefooter__grid" },
          h("div", { className: "sb-sitefooter__brand" }, h(MarkLogo, { name: p.name || "SaveBytes" }), h("p", null, p.tagline || "SaveBytes builds fast, focused software. Made in Navi Mumbai, Maharashtra.")),
          cols.map(function (c) { return h("div", { key: c.title, className: "sb-sitefooter__col" }, h("h4", null, c.title), c.links.map(function (l) { var x = typeof l === "string" ? { label: l, href: "#" } : l; return h("a", { key: x.label, href: x.href || "#" }, x.label); })); })),
        h("div", { className: "sb-sitefooter__base" },
          h("span", null, p.base || "\u00a9 2026 SaveBytes. All rights reserved."),
          p.note ? h("span", { className: "sb-sitefooter__note" }, p.note) : null),
        word ? h("div", { className: cx("sb-sitefooter__word", shown && "is-in"), ref: wordRef, "aria-hidden": "true" }, h("span", null, word)) : null));
  }

  var api = {
    Icon: Icon, ThemeStudio: ThemeStudio,
    AppShell: AppShell, ProfileMenu: ProfileMenu, ClinicSwitcher: ClinicSwitcher,
    Button: Button, TextButton: TextButton, Chip: Chip, ChipGroup: ChipGroup, Segmented: Segmented, Field: Field, PickList: PickList,
    WrittenLine: WrittenLine, MedicineLine: MedicineLine, StatusBadge: StatusBadge, PatientHeader: PatientHeader, Suggestion: Suggestion,
    ExamRow: ExamRow, NumPad: NumPad, Flowsheet: Flowsheet, TrendSpark: TrendSpark, BandChart: BandChart, BodyMap: BodyMap, TokenBoard: TokenBoard,
    SignBar: SignBar, QueueRow: QueueRow, EmptyState: EmptyState, NavRail: NavRail, CommandMenu: CommandMenu, Toast: Toast, Letterhead: Letterhead,
    Skeleton: Skeleton, SkeletonList: SkeletonList, SkeletonLine: SkeletonLine, SkeletonBlock: SkeletonBlock,
    ConsultScreen: ConsultScreen, FrontDesk: FrontDesk, PatientRecord: PatientRecord, DOCUMENT_KINDS: DOCUMENT_KINDS,
    SiteHeader: SiteHeader, Hero: Hero, ConvergeHero: ConvergeHero, CONVERGE_TILES: CONVERGE_TILES, CONVERGE_SETS: CONVERGE_SETS,
    AnnouncementBar: AnnouncementBar, ChapterHeading: ChapterHeading, ProductCard: ProductCard, SpecGrid: SpecGrid, QuotePair: QuotePair, ClosingBlock: ClosingBlock, LaunchPage: LaunchPage, NewsList: NewsList, NewsEntry: NewsEntry, SITE_PRODUCTS: SITE_PRODUCTS, SITE_FOOTER: SITE_FOOTER, NEWS_KINDS: NEWS_KINDS, FeatureRow: FeatureRow, SiteFooter: SiteFooter, AppCard: AppCard, AppTabBar: AppTabBar, WebsiteHome: WebsiteHome, PatientAppHome: PatientAppHome,
    Mark: Mark, MarkLogo: MarkLogo, SignalField: SignalField, SignalHero: SignalHero, SIGNAL_SETS: SIGNAL_SETS, ProductHero: ProductHero, PictureCard: PictureCard, CardGrid: CardGrid,
    createTheme: createTheme, clinicTheme: clinicTheme, contrastRatio: contrastRatio, toMantineTheme: toMantineTheme, mantineCssVariablesResolver: mantineCssVariablesResolver,
    setUiScale: setUiScale, DISPLAY_SIZES: DISPLAY_SIZES, oklchToHex: oklchToHex, hexToOklch: hexToOklch
  };
  return api;
}
const SaveBytes = makeSaveBytes();
export default SaveBytes;
