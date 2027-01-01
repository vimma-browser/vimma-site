// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import assert from "node:assert/strict";
import { test } from "node:test";

import type { Section } from "./bindings-types.js";
import { keysTables } from "./keys-html.js";

const SECTIONS: Section[] = [
  {
    title: "Tabs",
    rows: [
      { action: "New tab", name: "tab_new", bindings: [{ keys: "ctrl+b c", chords: ["ctrl+b", "c"] }] },
      { action: "Scroll down", name: "scroll_down", bindings: [{ keys: "j", chords: ["j"], mode: "pdf" }] },
    ],
  },
];

test("the keys page's rows carry their text once: the filter reads the cells, not a copy", () => {
  const html = keysTables(SECTIONS);
  assert.doesNotMatch(html, /data-search/);
  // the filter finds its rows under the sections it hides and shows
  assert.equal(html.match(/<section class="keys-section" data-keys-section /g)?.length, 1);
  assert.equal(html.match(/<tr>/g)?.length, 3);
});
