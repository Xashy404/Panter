import assert from "node:assert/strict";
import test from "node:test";
import { NotesStore } from "../src/notes-store.mjs";

function createFilesystem({
  failDirectory = "",
  failWriteDirectory = "",
  existingDirectory = "",
} = {}) {
  const files = new Map();
  const calls = [];
  return {
    calls,
    files,
    async mkdir({ path, directory }) {
      calls.push(["mkdir", directory, path]);
      if (directory === failDirectory) {
        throw new Error(`${directory} unavailable`);
      }
      if (directory === existingDirectory) {
        throw new Error("Current directory does already exist.");
      }
    },
    async writeFile({ path, data, directory, encoding }) {
      calls.push(["writeFile", directory, path, encoding]);
      if (directory === failDirectory || directory === failWriteDirectory) {
        throw new Error(`${directory} unavailable`);
      }
      files.set(`${directory}/${path}`, data);
    },
    async readFile({ path, directory, encoding }) {
      calls.push(["readFile", directory, path, encoding]);
      const data = files.get(`${directory}/${path}`);
      if (data === undefined) {
        throw new Error("File not found");
      }
      return { data };
    },
    async readdir({ path, directory }) {
      calls.push(["readdir", directory, path]);
      const prefix = `${directory}/${path}/`;
      return {
        files: [...files.keys()]
          .filter((key) => key.startsWith(prefix))
          .map((key) => ({ name: key.slice(prefix.length), type: "file" })),
      };
    },
    async deleteFile({ path, directory }) {
      files.delete(`${directory}/${path}`);
    },
  };
}

function createStore(filesystem) {
  return new NotesStore({
    filesystem,
    directory: { Documents: "DOCUMENTS", Data: "DATA" },
    encoding: "utf8",
  });
}

test("creates Panter in Documents, saves UTF-8 markdown, and lists it", async () => {
  const filesystem = createFilesystem();
  const store = createStore(filesystem);
  const saved = await store.saveNote({
    id: "note-1",
    title: "İlk not",
    body: "Merhaba\ndünya",
    format: "md",
  });

  assert.equal(saved.directory, "DOCUMENTS");
  assert.equal(saved.fileName, "note-1.md");
  assert.equal(
    filesystem.files.get("DOCUMENTS/Panter/note-1.md"),
    "# İlk not\n\nMerhaba\ndünya",
  );
  assert.ok(filesystem.calls.some((call) => call[0] === "mkdir" && call[1] === "DOCUMENTS" && call[2] === "Panter"));
  assert.ok(filesystem.calls.some((call) => call[0] === "writeFile" && call[3] === "utf8"));

  const result = await store.listNotes();
  assert.equal(result.directory, "DOCUMENTS");
  assert.deepEqual(result.value, [
    {
      body: "Merhaba\ndünya",
      fileName: "note-1.md",
      format: "md",
      id: "note-1.md",
      title: "İlk not",
    },
  ]);
  assert.ok(filesystem.calls.some((call) => call[0] === "readFile" && call[3] === "utf8"));
});

test("silently uses Data when Documents is unavailable and returns the fallback location", async () => {
  const filesystem = createFilesystem({ failDirectory: "DOCUMENTS" });
  const store = createStore(filesystem);
  const saved = await store.saveNote({
    id: "note-2",
    title: "Yedek",
    body: "İçerik",
    format: "txt",
  });

  assert.equal(saved.directory, "DATA");
  assert.equal(saved.usedFallback, true);
  assert.match(saved.primaryError, /DOCUMENTS unavailable/);
  assert.equal(filesystem.files.get("DATA/Panter/note-2.txt"), "Yedek\n\nİçerik");

  const listed = await store.listNotes();
  assert.equal(listed.directory, "DATA");
  assert.equal(listed.value[0].format, "txt");
  assert.equal(listed.value[0].body, "İçerik");
});

test("falls back to Data when a Documents write is rejected", async () => {
  const filesystem = createFilesystem({ failWriteDirectory: "DOCUMENTS" });
  const store = createStore(filesystem);
  const saved = await store.saveNote({
    id: "note-write-fallback",
    title: "İzin kısıtı",
    body: "Yedek dizin",
    format: "md",
  });

  assert.equal(saved.directory, "DATA");
  assert.equal(saved.usedFallback, true);
  assert.match(saved.primaryError, /DOCUMENTS unavailable/);
  assert.equal(
    filesystem.files.get("DATA/Panter/note-write-fallback.md"),
    "# İzin kısıtı\n\nYedek dizin",
  );
});

test("continues using an existing Panter directory if mkdir reports that it exists", async () => {
  const filesystem = createFilesystem({ existingDirectory: "DOCUMENTS" });
  const store = createStore(filesystem);
  const saved = await store.saveNote({
    id: "note-existing",
    title: "Klasör",
    body: "Zaten var",
    format: "md",
  });

  assert.equal(saved.directory, "DOCUMENTS");
  assert.equal(saved.usedFallback, false);
  assert.equal(
    filesystem.files.get("DOCUMENTS/Panter/note-existing.md"),
    "# Klasör\n\nZaten var",
  );
});

test("switches note format without leaving the previous extension behind", async () => {
  const filesystem = createFilesystem();
  const store = createStore(filesystem);
  const first = await store.saveNote({
    id: "note-3",
    title: "Biçim",
    body: "Metin",
    format: "md",
  });
  await store.saveNote({
    id: "note-3",
    fileName: first.fileName,
    title: "Biçim",
    body: "Metin",
    format: "txt",
  });

  assert.equal(filesystem.files.has("DOCUMENTS/Panter/note-3.md"), false);
  assert.equal(filesystem.files.get("DOCUMENTS/Panter/note-3.txt"), "Biçim\n\nMetin");
});
