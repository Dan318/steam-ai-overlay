import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, basename } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
const read = (p) => readFileSync(p, "utf8");
const once = (text, re, label) => {
  const matches = [...text.matchAll(re)];
  assert.equal(matches.length, 1, label + " must be unique");
  return matches[0];
};
const lua = read("backend/main.lua");
const fields = Object.fromEntries(
  [...lua.matchAll(/(file|find|match|replace) = \[\[(.*?)\]\]/g)].map(
    ([, k, v]) => [k, v],
  ),
);
const normalized = (source) =>
  source
    .replace(/\s+/g, "")
    .replaceAll("(", "")
    .replaceAll(")", "")
    .replaceAll(",}", "}");
function inspect(source) {
  const s = normalized(source);
  const browser = once(
    s,
    /function([\w$]+)\w+\{let\{strName:\w+,appid:\w+,bUseSavedDimensions:\w+,refPopup:\w+,onClose:\w+,pinnedProps:/g,
    "single browser",
  );
  const pin = once(
    s,
    /function([\w$]+)\w+\{let[^;]{1,140}\.BWindowPinned\w+[^;]{1,100}\.GetPinnedWindowOpacity/g,
    "pin",
  );
  const toolbar = once(
    s,
    /var([\w$]+)=[\w$]+\w+=>\{let\{appid:(\w+)\}=\w+,[^;]{1,120}\{rTabs:\w+\}=[\w$]+[^;]{1,130};return0,([\w$]+)\.jsx/g,
    "toolbar",
  );
  assert.ok(
    s.slice(toolbar.index, toolbar.index + 1300).includes(".Settings"),
    "settings",
  );
  assert.ok(
    s.slice(pin.index, pin.index + 1800).includes("Overlay.SetWindowAlpha"),
    "opacity",
  );
  assert.ok(
    s.includes("OverlayPopupURL") && s.includes("overlay_toolbar_list_view"),
    "overlay markers",
  );
  return {
    browser: browser[1],
    pin: pin[1],
    toolbar: toolbar[1],
    appid: toolbar[2],
    jsx: toolbar[3],
  };
}
if (process.argv[2] === "tracking") {
  const source = read(process.argv[3]);
  const found = inspect(source);
  console.log(found);
  assert.deepEqual(found, {
    browser: "W4i",
    pin: "b6",
    toolbar: "e7i",
    appid: "t",
    jsx: "Y",
  });
  for (const marker of [
    "KbOXXb3oaVo-",
    "-FZZ36f15k8-",
    "shared-familygroup",
    "GetWishlistGamesInUserOrder",
    "BIncludeInFamilyGroupCollection",
  ])
    assert.ok(source.includes(marker), marker);
  assert.ok(
    normalized(source).includes(
      "0,Y.jsxa7i,{app:n,details:r,window:zZ.Settings",
    ),
    "toolbar insertion",
  );
} else {
  const dir = process.env.STEAMUI;
  assert.ok(dir, "Set STEAMUI to Steam/steamui");
  const chunks = readdirSync(dir).filter(
    (x) =>
      /^chunk~[a-f0-9]+\.js$/.test(x) &&
      read(join(dir, x)).includes("OverlayPopupURL"),
  );
  assert.equal(chunks.length, 1, "overlay bundle");
  const file = basename(chunks[0]),
    source = read(join(dir, file)),
    v = inspect(source);
  const css = read(join(dir, "css", file.replace(/js$/, "css")));
  for (const marker of ["KbOXXb3oaVo-", "-FZZ36f15k8-"])
    assert.ok(css.includes(marker), "review toolbar CSS");
  const start = source.indexOf("var " + v.toolbar + "=");
  assert.ok(start >= 0);
  const part = source.slice(start, start + 1600);
  const anchor = once(
    part,
    /\(0,\w+\.jsx\)\(\w+,\{app:\w+,details:\w+,window:\w+\.Settings/g,
    "settings anchor",
  );
  const exact = part.slice(0, anchor.index + anchor[0].length);
  assert.ok(
    exact.includes(".Browser?") &&
      exact.includes(".Screenshots?") &&
      !exact.includes("]]"),
  );
  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const prefix = anchor[0].split("{")[0];
  const replace = fields.replace
    .replaceAll("W4i", v.browser)
    .replaceAll("b6", v.pin)
    .replace("appid:t", "appid:" + v.appid)
    .replaceAll("Y.jsx", v.jsx + ".jsx")
    .replace("(0," + v.jsx + ".jsx)(a7i,", prefix);
  const target = {
    file: escape(file) + "$",
    find: escape(exact),
    match: escape(prefix),
    replace,
  };
  const check = (f) => {
    assert.match(file, new RegExp(f.file));
    const region = once(source, new RegExp(f.find, "g"), "scope")[0];
    once(region, new RegExp(f.match, "g"), "insertion");
    const output = source.replace(region, () =>
      region.replace(new RegExp(f.match), () =>
        f.replace.replaceAll(
          "#{{self}}",
          "window.PLUGIN_LIST['org.overlaychat.poc']",
        ),
      ),
    );
    const result = spawnSync(
      process.execPath,
      ["--input-type=module", "--check"],
      { input: output },
    );
    assert.equal(result.status, 0, "patched syntax");
  };
  check(target);
  const sha = createHash("sha256").update(source).digest("hex");
  console.log(file, sha, v);
  if (process.argv[2] === "candidate") {
    const candidate = lua.replace(
      /(file|find|match|replace) = \[\[(.*?)\]\]/g,
      (_, k) => k + " = [[" + target[k] + "]]",
    );
    writeFileSync("candidate.lua", candidate);
  } else {
    check(fields);
    assert.equal(
      sha,
      "3478474b3bea5268fa431b36c25e0413620f718a33a7a20bf860484fa3dcf737",
      "new bundle, review candidate",
    );
  }
}
