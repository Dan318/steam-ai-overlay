import { reviewed } from "../maintenance/bundles.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import ts from "typescript";
import React from "react";
import { act, create } from "react-test-renderer";

const source = readFileSync("backend/main.lua", "utf8");
const fields = Object.fromEntries(
  [...source.matchAll(/(file|find|match|replace) = \[\[(.*?)\]\]/g)].map(
    ([, k, v]) => [k, v],
  ),
);
const file = "chunk~5ad53110ba.js";
const scope = new RegExp(fields.find, "g");
const transform = new RegExp(fields.match, "g");
const replacement = fields.replace.replaceAll(
  "#{{self}}",
  "window.PLUGIN_LIST['org.overlaychat.poc']",
);

test("patch restricted to audited filename and toolbar", () => {
  assert.equal(Object.keys(fields).length, 4);
  assert.match(file, new RegExp(fields.file));
  assert.doesNotMatch("chunk~0000000000.js", new RegExp(fields.file));
  assert.doesNotMatch("var e7i=()=>null", scope);
  assert.doesNotMatch(replacement, /AddWebPageRequest|SteamClient/);
});

test(
  "local Steam bundle: unique scope, dependencies and syntax",
  { skip: !process.env.STEAMUI },
  () => {
    const data = readFileSync(join(process.env.STEAMUI, file));
    assert.ok(reviewed.has(createHash("sha256").update(data).digest("hex")));
    const js = data.toString();
    const matches = js.match(scope);
    assert.equal(matches?.length, 1);
    assert.equal(matches[0].match(transform)?.length, 1);
    assert.match(
      js,
      /function W4i\(e\)\{let\{strName:t,appid:n,bUseSavedDimensions:r/,
    );
    assert.match(js, /function b6\(e\).*?BWindowPinned\(e\)/);
    const patched = js.replace(scope, (part) =>
      part.replace(transform, replacement),
    );
    // Execute just the audited toolbar with inert host functions, never the Steam bundle.
    const toolbar = patched.slice(
      patched.indexOf("var e7i=Ya("),
      patched.indexOf("function v6(e){let{app:"),
    );
    assert.ok(toolbar.length > 0 && toolbar.length < 2000);
    const jsx = (type, props) => ({ type, props });
    const host = {
      Ya: (f) => f,
      h9: () => ({}),
      ij: () => null,
      Z5i: () => null,
      WBr: () => ({ rTabs: [] }),
      Rl: () => false,
      JM: () => null,
      tle: () => 1280,
      Y: { jsx, jsxs: jsx },
      $0i: "",
      U: () => "",
      e2i: "",
      a7i: "settings",
      H5i: "tail",
      zZ: { Settings: "Settings" },
      W4i: () => {},
      b6: () => {},
      window: {},
    };
    const render = new Function(...Object.keys(host), toolbar + ";return e7i;")(
      ...Object.values(host),
    );
    const buttons = () =>
      render({ appid: 42 }).props.children.props.children.props.children;
    assert.deepEqual(
      buttons().map((x) => x?.type),
      [undefined, undefined, "settings", "tail"],
    );
    host.window.PLUGIN_LIST = {
      "org.overlaychat.poc": { overlay: { Entry: "chat" } },
    };
    assert.deepEqual(
      buttons().map((x) => x?.type),
      [undefined, "chat", "settings", "tail"],
    );
    assert.deepEqual(buttons()[1].props, {
      appid: 42,
      Browser: host.W4i,
      usePin: host.b6,
    });

    assert.equal(patched.split(".overlay.Entry,").length, 2);
    const result = spawnSync(
      process.execPath,
      ["--input-type=module", "--check"],
      { input: patched },
    );
    assert.equal(result.status, 0, result.stderr?.toString().slice(-400));
  },
);

test("mock host: explicit open, isolated props, close and toggle", async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const code = ts.transpileModule(readFileSync("frontend/index.tsx", "utf8"), {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const exports = {};
  const modules = {
    react: React,
    "react/jsx-runtime": await import("react/jsx-runtime"),
    millennium: { definePlugin: (f) => f },
  };
  new Function("exports", "require", code)(exports, (id) => modules[id]);
  const Entry = exports.overlay.Entry;
  assert.equal(Entry({ appid: 0 }), null);
  const Browser = () => null;
  let view;
  await act(() => {
    view = create(
      React.createElement(Entry, {
        appid: 42,
        Browser,
        usePin: (key) => ({ key }),
      }),
    );
  });
  const click = () => act(() => view.root.findByType("button").props.onClick());
  const count = () => view.root.findAllByType(Browser).length;
  assert.equal(count(), 0);
  await click();
  const button = () => view.root.findByType("button");
  assert.equal(button().props["aria-label"], "ChatGPT");
  assert.equal(button().props.className, "-FZZ36f15k8- KbOXXb3oaVo-");
  assert.equal(button().findByType("svg").props.viewBox, "0 0 24 24");
  assert.match(button().findByType("path").props.d, /^M9/);
  const props = view.root.findByType(Browser).props;
  assert.equal(props.strName, "OverlayChatGPT_42");
  assert.equal(props.pinnedProps.key, props.strName);
  assert.equal(props.strInitialURL, "https://chatgpt.com/");
  assert.equal(props.bUseSavedSettings, false);
  assert.equal(props.bUseSavedDimensions, true);
  await act(() => props.onClose());
  assert.equal(button().props.className, "-FZZ36f15k8-");
  assert.equal(count(), 0);
  await click();
  await click();
  assert.equal(count(), 0);
  await act(() => view.unmount());
});

test("reviewed builds retain the baseline and reject unknown digests", () => {
  assert.ok(reviewed.has("3478474b3bea5268fa431b36c25e0413620f718a33a7a20bf860484fa3dcf737"));
  assert.ok(reviewed.has("507db07fded9662e992e7329aa06e4a1ae1a8d2f7c2b4ac98c5ee01831460e43"));
  assert.ok(!reviewed.has("0".repeat(64)));
});
