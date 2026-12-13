function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}

function normalizeLineEndings(value) {
  return value.replace(/\r\n?/g, "\n");
}

function titleFromContents(contents, fileName) {
  const firstLine = contents.split("\n", 1)[0].trim();
  const title = firstLine.startsWith("# ") ? firstLine.slice(2).trim() : firstLine;
  return title || fileName.replace(/\.(md|txt)$/i, "") || "Adsız not";
}

function bodyFromContents(contents) {
  const normalized = normalizeLineEndings(contents);
  const firstBreak = normalized.indexOf("\n");
  if (firstBreak < 0) {
    return "";
  }
  const remainder = normalized.slice(firstBreak + 1);
  return remainder.startsWith("\n") ? remainder.slice(1) : remainder;
}

function contentsFor(note) {
  const title = note.title.trim() || "Adsız not";
  const heading = note.format === "md" ? `# ${title}` : title;
  const body = note.body.replace(/\r\n?/g, "\n");
  return body ? `${heading}\n\n${body}` : `${heading}\n\n`;
}

function makeFileName(format) {
  const randomPart =
    globalThis.crypto?.randomUUID?.().replaceAll("-", "") ??
    `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${randomPart}.${format}`;
}

export class NotesStore {
  constructor({ filesystem, directory, encoding }) {
    this.filesystem = filesystem;
    this.directory = directory;
    this.encoding = encoding;
  }

  async ensureDirectory(directory) {
    try {
      await this.filesystem.mkdir({
        path: "Panter",
        directory,
        recursive: true,
      });
    } catch (mkdirError) {
      if (!/already exist|directory exists/i.test(messageOf(mkdirError))) {
        throw mkdirError;
      }
      try {
        await this.filesystem.readdir({ path: "Panter", directory });
      } catch {
        throw mkdirError;
      }
    }
  }

  async withDirectory(operation) {
    try {
      await this.ensureDirectory(this.directory.Documents);
      const value = await operation(this.directory.Documents);
      return {
        directory: this.directory.Documents,
        usedFallback: false,
        value,
      };
    } catch (primaryError) {
      try {
        await this.ensureDirectory(this.directory.Data);
        const value = await operation(this.directory.Data);
        return {
          directory: this.directory.Data,
          primaryError: messageOf(primaryError),
          usedFallback: true,
          value,
        };
      } catch (fallbackError) {
        throw new Error(
          `Documents/Panter: ${messageOf(primaryError)}. ` +
            `Uygulama içi Data/Panter: ${messageOf(fallbackError)}`,
        );
      }
    }
  }

  async listNotes() {
    return this.withDirectory(async (directory) => {
      const result = await this.filesystem.readdir({
        path: "Panter",
        directory,
      });
      const entries = result.files.filter(
        (entry) => entry.type !== "directory" && /\.(md|txt)$/i.test(entry.name),
      );
      const notes = [];
      for (const entry of entries) {
        const file = await this.filesystem.readFile({
          path: `Panter/${entry.name}`,
          directory,
          encoding: this.encoding,
        });
        if (typeof file.data !== "string") {
          throw new Error(`Not UTF-8 metin olarak okunamadı: ${entry.name}`);
        }
        const contents = normalizeLineEndings(file.data);
        notes.push({
          body: bodyFromContents(contents),
          fileName: entry.name,
          format: entry.name.split(".").at(-1).toLowerCase(),
          id: entry.name,
          title: titleFromContents(contents, entry.name),
        });
      }
      return notes.sort((a, b) => a.title.localeCompare(b.title, "tr"));
    });
  }

  async saveNote(note) {
    const format = note.format === "txt" ? "txt" : "md";
    const previousFileName = note.fileName ?? "";
    const baseName = (previousFileName || note.id || makeFileName(format)).replace(
      /\.(md|txt)$/i,
      "",
    );
    const fileName = `${baseName}.${format}`;
    const path = `Panter/${fileName}`;

    const result = await this.withDirectory(async (directory) => {
      await this.filesystem.writeFile({
        path,
        data: contentsFor({ ...note, format }),
        directory,
        encoding: this.encoding,
        recursive: true,
      });

      let cleanupError = "";
      if (previousFileName && previousFileName !== fileName) {
        try {
          await this.filesystem.deleteFile({
            path: `Panter/${previousFileName}`,
            directory,
          });
        } catch (error) {
          cleanupError = messageOf(error);
        }
      }

      return { cleanupError, fileName };
    });
    return {
      ...result.value,
      directory: result.directory,
      primaryError: result.primaryError ?? "",
      usedFallback: result.usedFallback,
    };
  }
}
