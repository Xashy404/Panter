function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}

function normalizeLineEndings(value) {
  return value.replace(/\r\n?/g, "\n");
}

async function writeAndRead(filesystem, directory, path, contents, encoding) {
  await filesystem.writeFile({
    path,
    data: contents,
    directory,
    encoding,
    recursive: true,
  });
  const saved = await filesystem.readFile({
    path,
    directory,
    encoding,
  });
  if (typeof saved.data !== "string") {
    throw new Error("Dosya UTF-8 metin olarak okunamadı.");
  }
  if (normalizeLineEndings(saved.data) !== normalizeLineEndings(contents)) {
    throw new Error("Yazılan dosyanın içeriği doğrulanamadı.");
  }
}

export async function verifyStorageWrite(
  filesystem,
  { path, contents, encoding, primaryDirectory, fallbackDirectory },
) {
  try {
    await writeAndRead(filesystem, primaryDirectory, path, contents, encoding);
    return { directoryUsed: primaryDirectory, usedFallback: false };
  } catch (primaryError) {
    try {
      await writeAndRead(filesystem, fallbackDirectory, path, contents, encoding);
      return {
        directoryUsed: fallbackDirectory,
        primaryError: messageOf(primaryError),
        usedFallback: true,
      };
    } catch (fallbackError) {
      throw new Error(
        `Documents/Panter hatası: ${messageOf(primaryError)}. ` +
          `Uygulama içi yedek depolama hatası: ${messageOf(fallbackError)}`,
      );
    }
  }
}
