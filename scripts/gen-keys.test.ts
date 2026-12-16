// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import assert from "node:assert/strict";
import { resolve } from "node:path";
import { test } from "node:test";

import type { BindingsFile } from "./bindings-types.js";
import { overlayKeys, readBindings } from "./gen-keys.js";

const ROOT = resolve(import.meta.dirname, "../..");

const FILE: BindingsFile = {
  commit: "abc1234",
  commitFull: "abc1234".padEnd(40, "0"),
  date: "2026-12-15",
  sections: [
    {
      title: "Tabs",
      rows: [
        { action: "New tab", name: "tab_new", bindings: [{ keys: "ctrl+b c", chords: ["ctrl+b", "c"] }] },
        {
          action: "Scroll down",
          name: "scroll_down",
          bindings: [
            { keys: "j", chords: ["j"] },
            { keys: "j", chords: ["j"], mode: "pdf" },
          ],
        },
        { action: "Reload the config", name: "config_reload", bindings: [] },
      ],
    },
  ],
};

test("the overlay's keys repeat no field name per row: a row is [action, name, keys], a key [chords, mode]", () => {
  assert.deepEqual(overlayKeys(FILE), {
    commit: "abc1234",
    sections: [
      [
        "Tabs",
        [
          ["New tab", "tab_new", [[["ctrl+b", "c"]]]],
          ["Scroll down", "scroll_down", [[["j"]], [["j"], "pdf"]]],
          ["Reload the config", "config_reload", []],
        ],
      ],
    ],
  });
});

test("the overlay's keys hold every row of the keys page, in order", () => {
  const file = readBindings(ROOT);
  const packed = overlayKeys(file);
  assert.equal(packed.sections.length, file.sections.length);
  file.sections.forEach((s, i) => {
    const [title, rows] = packed.sections[i] ?? ["", []];
    assert.equal(title, s.title);
    assert.deepEqual(
      rows.map(([action, name, keys]) => ({
        action,
        name,
        bindings: keys.map(([chords, mode]) => ({ chords, ...(mode ? { mode } : {}) })),
      })),
      s.rows.map((r) => ({
        action: r.action,
        name: r.name,
        bindings: r.bindings.map((b) => ({ chords: b.chords, ...(b.mode ? { mode: b.mode } : {}) })),
      })),
    );
  });
});
