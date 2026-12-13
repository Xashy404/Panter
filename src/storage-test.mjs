function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}

async function writeAndRead(filesystem, directory, path, contents) {
  await filesystem.writeFile({
    path,
    data: contents,
    directory,
    recursive: true,
  });
  const saved = await filesystem.readFile({ path, directory });
  if (saved.data !== contents) {
    throw new Error("Yazılan dosyanın içeriği doğrulanamadı.");
  }
}

export async function verifyStorageWrite(
  filesystem,
  { path, contents, primaryDirectory, fallbackDirectory },
) {
  try {
    await writeAndRead(filesystem, primaryDirectory, path, contents);
    return { usedFallback: false };
  } catch (primaryError) {
    try {
      await writeAndRead(filesystem, fallbackDirectory, path, contents);
      return { usedFallback: true };
    } catch (fallbackError) {
      throw new Error(
        `Documents/Panter hatası: ${messageOf(primaryError)}. ` +
          `Uygulama içi yedek depolama hatası: ${messageOf(fallbackError)}`,
      );
    }
  }
}
