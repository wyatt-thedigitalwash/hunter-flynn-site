// Evaluation harness: loads the site with the REAL Rivet inline_signup.js and
// mocked Rivet API responses, then scores the restyled widget against the
// baseline spec captured from the original SubscribeForm (out/baseline.json).
//
//   npm install && npx playwright install chromium   (once, inside scripts/rivet-eval)
//   BASE=http://localhost:3000 node harness.mjs   fixtures: "default" + "loud" Rivet configs
//   node harness.mjs --live     no mocks, real Rivet API (reports config status)
import { chromium } from "playwright";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import { widgetConfig, FINE_PRINT, CHECKBOXES } from "./fixtures.mjs";

const BASE = process.env.BASE || "http://localhost:3217";
const OUT = fileURLToPath(new URL("./out/", import.meta.url));
const WIDGET_ID = "5d196cf5-52ff-49d3-b89b-436fc539ae7f";
const LIVE = process.argv.includes("--live");
const BASELINE = fileURLToPath(new URL("./baseline/", import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const baseline = JSON.parse(fs.readFileSync(`${BASELINE}baseline.json`, "utf8"));
const VIEWPORTS = { desktop: { width: 1280, height: 900 }, mobile: { width: 390, height: 844 } };

const checks = [];
const record = (scope, name, pass, actual, expected) => {
  checks.push({ scope, name, pass: !!pass, actual, expected });
};
const near = (a, b, tol = 1) => Math.abs(a - b) <= tol;
// Normalise any CSS color to [r,g,b,a] via a canvas-free parse in the page.
const sameColor = (a, b) => a && b && a.every((v, i) => Math.abs(v - b[i]) <= (i === 3 ? 0.02 : 2));

async function prep(page, variant) {
  await page.addInitScript(() => {
    sessionStorage.setItem("hf_splash_roots_presave", "1");
    localStorage.setItem("hf-terms-gate", new Date().toISOString());
    localStorage.setItem(
      "hf-cookie-consent",
      JSON.stringify({ necessary: true, analytics: false, advertising: false, functional: false, social: false, decidedAt: new Date().toISOString() }),
    );
  });
  if (LIVE) return;
  await page.route("https://link-api.rivetapp.co/**", async (route) => {
    const url = new URL(route.request().url());
    const json = (body, status = 200) =>
      route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body), headers: { "access-control-allow-origin": BASE, "access-control-allow-credentials": "true" } });
    if (url.pathname.endsWith("/view")) return json({ ok: true });
    if (url.pathname.startsWith("/external/widget/fan-signup/")) return json(widgetConfig(variant, WIDGET_ID));
    if (url.pathname === "/external/fine-print") return json(FINE_PRINT);
    if (url.pathname === "/external/fine-print/checkboxes") {
      return json(url.searchParams.get("placement") === "below_submit" ? CHECKBOXES(variant) : { checkboxes: [] });
    }
    if (url.pathname.endsWith("/submit")) {
      await new Promise((r) => setTimeout(r, 600)); // let the loading state render
      return json({ submission_id: "sub_fixture", skip_verification: false });
    }
    if (url.pathname.endsWith("/verify")) return json({ ok: true });
    return json({ error: "unmocked" }, 404);
  });
  await page.route("https://cdn.rivetapp.co/widgets/fixture.jpg", (route) =>
    route.fulfill({ status: 200, contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#c0f"/></svg>' }),
  );
}

// Collects computed metrics from inside the shadow root, mirroring baseline.mjs.
function measure() {
  const host = document.querySelector("[id^='rivet-inline-signup-'] > div");
  const root = host?.shadowRoot;
  if (!root) return null;
  const toRGBA = (c) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b, +(a / 255).toFixed(2)];
  };
  const cs = (el) => getComputedStyle(el);
  const rect = (el) => el.getBoundingClientRect();
  const boxes = [...root.querySelectorAll('[class*="border-outline-color"], .w-fit.border.space-x-1')].filter((el) => el.tagName === "DIV");
  const email = [...root.querySelectorAll("input")].find((i) => i.placeholder === "Email*");
  const emailBox = email.closest('[class*="border-outline-color"]');
  const btn = root.querySelector('button[class*="hover:brightness-125"]');
  const form = btn.closest(".w-full.flex.justify-center").parentElement;
  const consent = [...form.children].filter((c) => c.matches(".mt-3.text-center") && c.textContent.trim()).pop();
  const tops = [...new Set(boxes.map((b) => Math.round(rect(b).top)))].sort((a, b) => a - b);
  const firstRow = boxes.filter((b) => Math.round(rect(b).top) === tops[0]).map(rect).sort((a, b) => a.left - b.left);
  const ic = cs(email), bc = cs(emailBox), btc = cs(btn), cc = cs(consent);
  const visible = (el) => !!el && cs(el).display !== "none" && rect(el).width > 0;
  const img = root.querySelector(":host > div > img, img.block");
  return {
    hostWidth: rect(host).width,
    containerWidth: rect(host.parentElement).width,
    columns: firstRow.length,
    colGap: firstRow.length > 1 ? firstRow[1].left - firstRow[0].right : 0,
    // cell-to-cell (cells include any dashboard label above the box)
    rowGap: (() => {
      const cells = [...root.querySelectorAll(".flex-row.justify-center.items-end > .max-w-full")].map(rect).sort((a, b) => a.top - b.top);
      const nxt = cells.find((c) => c.top > cells[0].bottom - 1);
      return nxt ? nxt.top - cells[0].bottom : 0;
    })(),
    fieldCount: boxes.length,
    fieldHeights: boxes.map((b) => Math.round(rect(b).height)),
    input: {
      height: rect(emailBox).height,
      bg: toRGBA(bc.backgroundColor),
      borderColor: toRGBA(bc.borderTopColor),
      borderBottomWidth: bc.borderBottomWidth,
      borderWidth: bc.borderTopWidth,
      radius: bc.borderTopLeftRadius,
      fontFamily: ic.fontFamily,
      fontSize: ic.fontSize,
      color: toRGBA(ic.color),
      paddingLeft: ic.paddingLeft,
      placeholderColor: toRGBA(getComputedStyle(email, "::placeholder").color),
    },
    button: {
      height: rect(btn).height,
      widthRatio: rect(btn).width / rect(form).width,
      bg: toRGBA(btc.backgroundColor),
      color: toRGBA(btc.color),
      fontFamily: btc.fontFamily,
      fontSize: btc.fontSize,
      textTransform: btc.textTransform,
      letterSpacing: btc.letterSpacing,
      radius: btc.borderTopLeftRadius,
      gapAbove: rect(btn).top - Math.max(...boxes.map((b) => rect(b).bottom)),
    },
    consent: consent && {
      color: toRGBA(cc.color),
      fontSize: cc.fontSize,
      lineHeight: cc.lineHeight,
      textAlign: cc.textAlign,
      fontFamily: cc.fontFamily,
      // button -> whatever block follows it (fine print, or consent checkboxes)
      gapAbove: (() => {
        const wrap = btn.closest(".w-full.flex.justify-center");
        let n = wrap.nextElementSibling;
        while (n && (cs(n).display === "none" || rect(n).height === 0)) n = n.nextElementSibling;
        return n ? rect(n).top - rect(btn).bottom : -99;
      })(),
    },
    artworkVisible: visible(img),
    hostRadius: cs(host).borderTopLeftRadius,
    rootBg: toRGBA(cs(root.querySelector(":host > div") ?? host).backgroundColor),
    rivetUtilitiesIntact: cs(root.querySelector(".flex-row.justify-center.items-end")).display === "flex",
    themeAdopted: root.adoptedStyleSheets.length > 0 || !!root.querySelector("style[data-hf-theme]"),
    googleImportLeft: [...root.querySelectorAll("style")].some((s) => s.textContent.includes("fonts.googleapis.com")),
  };
}

// Paint the color onto a transparent 1px canvas and read it back: handles
// rgb(), hex, oklab() and anything else the browser understands.
const parseColor = async (page, c) => page.evaluate((c) => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = c;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return [r, g, b, +(a / 255).toFixed(2)];
}, c);

function scoreLayout(scope, m, b) {
  record(scope, "columns", m.columns === b.columns, m.columns, b.columns);
  record(scope, "column gap", near(m.colGap, b.colGap), m.colGap, b.colGap);
  record(scope, "row gap", near(m.rowGap, b.rowGap), m.rowGap, b.rowGap);
  record(scope, "all 6 fields rendered", m.fieldCount === 6, m.fieldCount, 6);
  record(scope, "uniform field height", m.fieldHeights.every((h) => near(h, b.input.height)), m.fieldHeights.join(","), b.input.height);
  record(scope, "form spans container", near(m.hostWidth, m.containerWidth), m.hostWidth, m.containerWidth);
  record(scope, "input height", near(m.input.height, b.input.height), m.input.height, b.input.height);
  record(scope, "input border width (all sides)", m.input.borderWidth === b.input.borderWidth && m.input.borderBottomWidth === b.input.borderWidth, `${m.input.borderWidth}/${m.input.borderBottomWidth}`, b.input.borderWidth);
  record(scope, "input radius", m.input.radius === b.input.radius, m.input.radius, b.input.radius);
  record(scope, "input font", m.input.fontFamily.includes("AdobeClean"), m.input.fontFamily, b.input.fontFamily);
  record(scope, "input font size", m.input.fontSize === b.input.fontSize, m.input.fontSize, b.input.fontSize);
  record(scope, "input padding-left", m.input.paddingLeft === b.input.paddingLeft, m.input.paddingLeft, b.input.paddingLeft);
  record(scope, "button height", near(m.button.height, b.button.height), m.button.height, b.button.height);
  record(scope, "button full width", near(m.button.widthRatio, 1, 0.01), m.button.widthRatio.toFixed(3), 1);
  record(scope, "button font (DIN)", m.button.fontFamily.includes("din-1451-engschrift"), m.button.fontFamily, b.button.fontFamily);
  record(scope, "button font size", m.button.fontSize === b.button.fontSize, m.button.fontSize, b.button.fontSize);
  record(scope, "button uppercase", m.button.textTransform === "uppercase", m.button.textTransform, "uppercase");
  record(scope, "button tracking", m.button.letterSpacing === b.button.letterSpacing, m.button.letterSpacing, b.button.letterSpacing);
  record(scope, "button radius", m.button.radius === b.button.radius, m.button.radius, b.button.radius);
  record(scope, "gap fields -> button", near(m.button.gapAbove, b.button.gapAbove), m.button.gapAbove, b.button.gapAbove);
  record(scope, "consent font size", m.consent?.fontSize === b.consent.fontSize, m.consent?.fontSize, b.consent.fontSize);
  record(scope, "consent line height", m.consent?.lineHeight === b.consent.lineHeight, m.consent?.lineHeight, b.consent.lineHeight);
  record(scope, "consent centered", m.consent?.textAlign === "center", m.consent?.textAlign, "center");
  record(scope, "consent font", m.consent?.fontFamily.includes("AdobeClean"), m.consent?.fontFamily, b.consent.fontFamily);
  record(scope, "gap button -> consent", near(m.consent?.gapAbove ?? -99, b.consent.gapAbove), m.consent?.gapAbove, b.consent.gapAbove);
  record(scope, "host radius removed", m.hostRadius === "0px", m.hostRadius, "0px");
  record(scope, "transparent background", m.rootBg[3] === 0, m.rootBg.join(","), "alpha 0");
  record(scope, "artwork hidden", !m.artworkVisible, m.artworkVisible, false);
  record(scope, "Rivet base stylesheet intact", m.rivetUtilitiesIntact, m.rivetUtilitiesIntact, true);
  record(scope, "theme sheet adopted", m.themeAdopted, m.themeAdopted, true);
  record(scope, "Google Fonts @import stripped", !m.googleImportLeft, m.googleImportLeft, false);
}

async function scoreColors(page, scope, m, b) {
  const [bIc, bBorder, bPh, bBtnBg, bBtnFg, bCons] = await Promise.all(
    [b.input.bg, b.input.borderColor, b.input.placeholderColor, b.button.bg, b.button.color, b.consent.color].map((c) => parseColor(page, c)),
  );
  record(scope, "input background", sameColor(m.input.bg, bIc), m.input.bg.join(","), bIc.join(","));
  record(scope, "input border color", sameColor(m.input.borderColor, bBorder), m.input.borderColor.join(","), bBorder.join(","));
  record(scope, "input text color", sameColor(m.input.color, [255, 255, 255, 1]), m.input.color.join(","), "255,255,255,1");
  record(scope, "placeholder color", sameColor(m.input.placeholderColor, bPh), m.input.placeholderColor.join(","), bPh.join(","));
  record(scope, "button background", sameColor(m.button.bg, bBtnBg), m.button.bg.join(","), bBtnBg.join(","));
  record(scope, "button text color", sameColor(m.button.color, bBtnFg), m.button.color.join(","), bBtnFg.join(","));
  record(scope, "consent color", m.consent && sameColor(m.consent.color, bCons), m.consent?.color.join(","), bCons.join(","));
}

const shadow = (page) => page.locator("[id^='rivet-inline-signup-'] > div");
const borderOf = (page, placeholder, prop = "borderTopColor") =>
  page.evaluate(([ph, prop]) => {
    const root = document.querySelector("[id^='rivet-inline-signup-'] > div").shadowRoot;
    const input = [...root.querySelectorAll("input")].find((i) => i.placeholder === ph);
    const box = input.closest('[class*="border-outline-color"]');
    return getComputedStyle(box)[prop];
  }, [placeholder, prop]);

async function stateChecks(page, scope, variant, name) {
  const host = shadow(page);
  // focus
  await host.getByPlaceholder("Email*").click();
  await page.waitForTimeout(250); // 150ms border transition
  record(scope, "focus: border white/70", sameColor(await parseColor(page, await borderOf(page, "Email*")), [255, 255, 255, 0.7]), await borderOf(page, "Email*"), "rgb(255 255 255 / .7)");
  const ph = await page.evaluate(() => {
    const root = document.querySelector("[id^='rivet-inline-signup-'] > div").shadowRoot;
    return getComputedStyle(root.activeElement, "::placeholder").color;
  });
  record(scope, "focus: placeholder stays visible", (await parseColor(page, ph))[3] > 0.3, ph, "white/50");

  // a11y: every field has an accessible name
  const names = await page.evaluate(async () => {
    const root = document.querySelector("[id^='rivet-inline-signup-'] > div").shadowRoot;
    return [...root.querySelectorAll("input:not([type=number])")].map((i) => {
      const lbl = i.closest("label");
      const own = i.getAttribute("aria-label") || "";
      const txt = lbl ? [...lbl.childNodes].filter((n) => n.nodeType === 1 && !n.contains(i)).map((n) => n.textContent.trim()).join(" ") : "";
      const visibleLabel = lbl ? getComputedStyle(lbl.firstElementChild).display !== "none" : false;
      return { ph: i.placeholder, name: (own || txt).trim(), labelRendered: visibleLabel };
    });
  });
  const named = names.filter((n) => n.ph !== "Country");
  record(scope, "a11y: labels exposed (not display:none)", named.every((n) => n.name && n.labelRendered), JSON.stringify(named.map((n) => n.name)), "all named");

  // phone menu
  await host.locator("button:has(> div:text('+'))").first().click().catch(() => {});
  const menu = host.locator(".shadow-deep");
  if (await menu.count()) {
    const mstyle = await menu.first().evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, border: getComputedStyle(el).borderTopColor, radius: getComputedStyle(el).borderTopLeftRadius, opt: getComputedStyle(el.querySelector("[role=option]")).backgroundColor }));
    record(scope, "phone menu: black, white border, square", mstyle.bg === "rgb(0, 0, 0)" && mstyle.border === "rgb(255, 255, 255)" && mstyle.radius === "0px", JSON.stringify(mstyle), "black/white/0px");
    await page.screenshot({ path: `${OUT}${name}-menu.png`, clip: await clipOf(page) });
    await page.keyboard.press("Escape");
    await page.mouse.click(5, 5);
  } else {
    record(scope, "phone menu opens", false, "no menu", "menu");
  }

  // hover
  await host.locator('button[class*="hover:brightness-125"]').hover();
  await page.waitForTimeout(250);
  const hoverBg = await host.locator('button[class*="hover:brightness-125"]').evaluate((b) => getComputedStyle(b).backgroundColor);
  record(scope, "hover: button white/90", sameColor(await parseColor(page, hoverBg), [255, 255, 255, 0.9]), hoverBg, "white/90");

  // errors: submit with empty email
  await host.locator('button[class*="hover:brightness-125"]').click();
  await page.mouse.click(5, 5);
  await page.waitForTimeout(300);
  const errBorder = await borderOf(page, "Email*");
  record(scope, "error: border red-500", sameColor(await parseColor(page, errBorder), [239, 68, 68, 1]), errBorder, "#ef4444");
  const errText = await page.evaluate(() => {
    const root = document.querySelector("[id^='rivet-inline-signup-'] > div").shadowRoot;
    const e = root.querySelector(".flex.items-center.mt-2 > .text-xs");
    return e && { color: getComputedStyle(e).color, size: getComputedStyle(e).fontSize, text: e.textContent };
  });
  record(scope, "error: text red-400", errText && sameColor(await parseColor(page, errText.color), [248, 113, 113, 1]), JSON.stringify(errText), "#f87171");
  await page.screenshot({ path: `${OUT}${name}-error.png`, clip: await clipOf(page) });

  if (LIVE) return;
  // valid submit -> loading -> verification -> success
  await host.getByPlaceholder("Email*").fill("fan@example.com");
  await host.getByPlaceholder("555-555-5555").fill("6065550142");
  if (variant === "loud") await host.locator(".space-y-3 label > span").first().click();
  await host.locator('button[class*="hover:brightness-125"]').click();
  await page.waitForTimeout(150);
  const spinner = await page.evaluate(() => {
    const root = document.querySelector("[id^='rivet-inline-signup-'] > div").shadowRoot;
    const c = root.querySelector("button svg.animate-spin circle");
    return c && getComputedStyle(c).stroke;
  });
  record(scope, "loading: spinner visible on white", spinner === "rgb(0, 0, 0)", spinner, "rgb(0, 0, 0)");
  await host.locator("input[type=number]").first().waitFor({ timeout: 5000 });
  await page.screenshot({ path: `${OUT}${name}-verify.png`, clip: await clipOf(page) });
  const code = await host.locator("input[type=number]").first().evaluate((i) => ({ bg: getComputedStyle(i).backgroundColor, border: getComputedStyle(i).borderTopColor, radius: getComputedStyle(i).borderTopLeftRadius }));
  record(scope, "verify: code inputs on-brand", code.bg === "rgb(0, 0, 0)" && code.border === "rgb(255, 255, 255)" && code.radius === "0px", JSON.stringify(code), "black/white/0px");
  const inputs = host.locator("input[type=number]");
  for (let i = 0; i < 6; i++) await inputs.nth(i).fill(String(i + 1));
  await host.getByText("You're in").waitFor({ timeout: 5000 });
  await page.screenshot({ path: `${OUT}${name}-success.png`, clip: await clipOf(page) });
  const succ = await host.getByText("You're in").evaluate((e) => ({ font: getComputedStyle(e).fontFamily, tt: getComputedStyle(e).textTransform, color: getComputedStyle(e).color }));
  record(scope, "success: DIN uppercase headline", succ.font.includes("din-1451") && succ.tt === "uppercase", JSON.stringify(succ), "DIN/uppercase/white");
}

async function clipOf(page) {
  const box = await page.locator("[id^='rivet-inline-signup-']").boundingBox();
  return { x: box.x - 8, y: box.y - 8, width: box.width + 16, height: Math.max(box.height + 16, 120) };
}

function pixelDiff(a, b, out) {
  const A = PNG.sync.read(fs.readFileSync(a));
  const B = PNG.sync.read(fs.readFileSync(b));
  const w = Math.min(A.width, B.width), h = Math.min(A.height, B.height);
  const crop = (img) => {
    const o = new PNG({ width: w, height: h });
    PNG.bitblt(img, o, 0, 0, w, h, 0, 0);
    return o;
  };
  const a2 = crop(A), b2 = crop(B), d = new PNG({ width: w, height: h });
  const n = pixelmatch(a2.data, b2.data, d.data, w, h, { threshold: 0.15 });
  fs.writeFileSync(out, PNG.sync.write(d));
  return { ratio: n / (w * h), sizeA: [A.width, A.height], sizeB: [B.width, B.height] };
}

const browser = await chromium.launch();
const variants = LIVE ? ["live"] : ["default", "loud"];
const consoleProblems = [];
for (const variant of variants) {
  for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
    const scope = `${variant}/${vpName}`;
    const name = `${variant}-${vpName}`;
    const context = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, timezoneId: "America/New_York" });
    const page = await context.newPage();
    const fontReqs = [];
    page.on("request", (r) => /fonts\.(googleapis|gstatic)\.com/.test(r.url()) && fontReqs.push(r.url()));
    page.on("console", (m) => {
      const t = m.text();
      if (m.type() === "error" && /rivet|Content Security Policy|fonts\.googleapis|jsdelivr|link-api/i.test(t)) consoleProblems.push(`${scope}: ${t.slice(0, 220)}`);
    });
    await prep(page, variant);
    await page.goto(BASE + "/about", { waitUntil: "networkidle" });
    await page.locator("footer").scrollIntoViewIfNeeded();
    const status = await page.locator("[data-rivet-status]").getAttribute("data-rivet-status");
    try {
      await page.waitForFunction(() => document.querySelector("[id^='rivet-inline-signup-'] > div")?.shadowRoot?.querySelector('button[class*="hover:brightness-125"]'), null, { timeout: 8000 });
      await page.waitForTimeout(500); // fine print fetch
      await page.evaluate(() => document.fonts.ready);
    } catch {
      const s2 = await page.locator("[data-rivet-status]").getAttribute("data-rivet-status");
      record(scope, "widget rendered", false, `not rendered (status=${s2})`, "rendered");
      await page.screenshot({ path: `${OUT}${name}.png`, clip: await clipOf(page) });
      await context.close();
      continue;
    }
    record(scope, "widget rendered", true, status, "rendered");
    await page.screenshot({ path: `${OUT}${name}.png`, clip: await clipOf(page) });
    await page.locator("[id^='rivet-inline-signup-']").screenshot({ path: `${OUT}${name}-raw.png` });
    const m = await page.evaluate(measure);
    fs.writeFileSync(`${OUT}${name}.json`, JSON.stringify(m, null, 2));
    scoreLayout(scope, m, baseline[vpName]);
    await scoreColors(page, scope, m, baseline[vpName]);
    record(scope, "no Google Fonts requests", fontReqs.length === 0, fontReqs.length, 0);
    if (variant === "default") {
      // Pixel diff of the field grid + button (consent copy legitimately differs).
      const gridH = await page.evaluate(() => {
        const root = document.querySelector("[id^='rivet-inline-signup-'] > div").shadowRoot;
        const host = root.host.getBoundingClientRect();
        return root.querySelector('button[class*="hover:brightness-125"]').getBoundingClientRect().bottom - host.top;
      });
      const raw = PNG.sync.read(fs.readFileSync(`${OUT}${name}-raw.png`));
      const crop = new PNG({ width: raw.width, height: Math.round(gridH * 2) });
      PNG.bitblt(raw, crop, 0, 0, raw.width, crop.height, 0, 0);
      fs.writeFileSync(`${OUT}${name}-grid.png`, PNG.sync.write(crop));
      const base = PNG.sync.read(fs.readFileSync(`${BASELINE}baseline-${vpName}.png`));
      const bcrop = new PNG({ width: base.width, height: Math.round(gridH * 2) });
      PNG.bitblt(base, bcrop, 0, 0, base.width, Math.min(bcrop.height, base.height), 0, 0);
      fs.writeFileSync(`${OUT}baseline-${vpName}-grid.png`, PNG.sync.write(bcrop));
      const d = pixelDiff(`${OUT}baseline-${vpName}-grid.png`, `${OUT}${name}-grid.png`, `${OUT}${name}-diff.png`);
      record(scope, "pixel diff vs original (fields+button)", d.ratio < 0.02, `${(d.ratio * 100).toFixed(2)}%`, "< 2%");
    }
    await stateChecks(page, scope, variant, name);
    await context.close();
  }
}
await browser.close();

record("all", "no Rivet/CSP console errors", consoleProblems.length === 0, consoleProblems.slice(0, 6).join(" | ") || "none", "none");
fs.writeFileSync(`${OUT}results${LIVE ? "-live" : ""}.json`, JSON.stringify(checks, null, 2));
const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? "PASS" : "FAIL"}  [${c.scope}] ${c.name}  ->  ${typeof c.actual === "object" ? JSON.stringify(c.actual) : c.actual}${c.pass ? "" : `  (expected ${c.expected})`}`);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
process.exitCode = failed.length ? 1 : 0;
