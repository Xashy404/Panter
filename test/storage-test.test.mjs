import assert from "node:assert/strict";
import test from "node:test";
import { verifyStorageWrite } from "../src/storage-test.mjs";

const request = {
  path: "Panter/panter-storage-test.txt",
  contents: "Panter storage test\nsecond line",
  encoding: "utf8",
  primaryDirectory: "DOCUMENTS",
  fallbackDirectory: "DATA",
};

test("writes and reads the test file from Documents/Panter", async () => {
  const calls = [];
  const filesystem = {
    async writeFile(options) {
      calls.push(["write", options]);
    },
    async readFile(options) {
      calls.push(["read", options]);
      return { data: request.contents.replace(/\n/g, "\r\n") };
    },
  };

  const result = await verifyStorageWrite(filesystem, request);

  assert.equal(result.directoryUsed, "DOCUMENTS");
  assert.equal(result.usedFallback, false);
  assert.deepEqual(calls.map(([operation, options]) => [operation, options.directory]), [
    ["write", "DOCUMENTS"],
    ["read", "DOCUMENTS"],
  ]);
  assert.equal(calls[0][1].path, "Panter/panter-storage-test.txt");
  assert.equal(calls[0][1].encoding, "utf8");
  assert.equal(calls[0][1].recursive, true);
  assert.equal(calls[1][1].encoding, "utf8");
});

test("falls back to app data if the public Documents directory is denied", async () => {
  const calls = [];
  const filesystem = {
    async writeFile(options) {
      calls.push(["write", options.directory]);
      if (options.directory === "DOCUMENTS") {
        throw new Error("permission denied");
      }
      assert.equal(options.encoding, "utf8");
    },
    async readFile(options) {
      calls.push(["read", options.directory]);
      assert.equal(options.encoding, "utf8");
      return { data: request.contents };
    },
  };

  const result = await verifyStorageWrite(filesystem, request);

  assert.equal(result.directoryUsed, "DATA");
  assert.equal(result.primaryError, "permission denied");
  assert.equal(result.usedFallback, true);
  assert.deepEqual(calls, [
    ["write", "DOCUMENTS"],
    ["write", "DATA"],
    ["read", "DATA"],
  ]);
});

test("rejects non-string read data and reports the primary verification error on fallback", async () => {
  const filesystem = {
    async writeFile({ directory }) {
      if (directory === "DOCUMENTS") {
        return;
      }
    },
    async readFile({ directory }) {
      return { data: directory === "DOCUMENTS" ? { encoded: true } : request.contents };
    },
  };

  const result = await verifyStorageWrite(filesystem, request);

  assert.equal(result.directoryUsed, "DATA");
  assert.equal(result.primaryError, "Dosya UTF-8 metin olarak okunamadı.");
});

test("reports both errors if Documents and app data writes fail", async () => {
  const filesystem = {
    async writeFile({ directory }) {
      throw new Error(directory === "DOCUMENTS" ? "permission denied" : "disk full");
    },
    async readFile() {
      throw new Error("unexpected read");
    },
  };

  await assert.rejects(
    verifyStorageWrite(filesystem, request),
    /Documents\/Panter hatası: permission denied\. Uygulama içi yedek depolama hatası: disk full/,
  );
});
