import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const source = readFileSync("panter.html", "utf8");
const packaged = readFileSync("www/index.html", "utf8");

function backend(html) {
  const start = html.indexOf("function capBackend() {");
  const end = html.indexOf("\nlet BE = null;", start);
  assert.notEqual(start, -1, "capBackend() must exist");
  assert.notEqual(end, -1, "capBackend() must end before the backend selector");
  return html.slice(start, end);
}

test("packaged HTML preserves the original UI outside capBackend()", () => {
  assert.equal(packaged.replace(backend(packaged), backend(source)), source);
});

test("Capacitor filesystem backend falls back from Documents to app Data", () => {
  const implementation = backend(packaged);
  assert.match(implementation, /operation\('DOCUMENTS'\)/);
  assert.match(implementation, /operation\('DATA'\)/);
  assert.match(implementation, /F\.mkdir\(\{ path, directory: target, recursive: true \}\)/);
  assert.match(implementation, /F\.readdir\(\{ path, directory: target \}\)/);
  assert.match(implementation, /encoding: 'utf8'/);
  assert.match(implementation, /Belgeler\/Panter/);
  assert.match(implementation, /Data\/Panter/);
});
