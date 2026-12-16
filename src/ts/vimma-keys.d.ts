// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

// assets/js/vimma-keys.js, which build.ts writes from data/bindings.json (scripts/gen-keys.ts,
// overlayKeys) and site.ts imports when the ? overlay first opens: the keys page's rows. Rows and
// keys are arrays, not objects, because the field names repeated on each of some 300 rows were
// about a third of the file.

/** Keys pressed one after the other, then the mode the binding is limited to, if any. */
export type OverlayKey = [chords: string[], mode?: string];
export type OverlayRow = [action: string, name: string, keys: OverlayKey[]];
export type OverlaySection = [title: string, rows: OverlayRow[]];

export interface OverlayKeys {
  /** The short commit of Vimma's docs/bindings.json. */
  commit: string;
  sections: OverlaySection[];
}

declare const keys: OverlayKeys;
export default keys;
