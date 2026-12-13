import os
import re
import subprocess
import sys


def patch_manifest():
  path = "android/app/src/main/AndroidManifest.xml"
  if not os.path.isfile(path):
    return
  with open(path, "r", encoding="utf-8") as f:
    xml = f.read()

  perms = (
      '\n    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />'
      '\n    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="32" />'
      '\n    <uses-permission android:name="android.permission.MANAGE_EXTERNAL_STORAGE" />\n'
  )
  if "WRITE_EXTERNAL_STORAGE" not in xml:
    xml = xml.replace("<application", perms + "    <application", 1)

  if 'android:requestLegacyExternalStorage="true"' not in xml:
    xml = xml.replace(
        "<application",
        '<application android:requestLegacyExternalStorage="true"',
        1,
    )

  if "android:windowSoftInputMode" in xml:
    xml = re.sub(
        r'android:windowSoftInputMode="[^"]*"',
        'android:windowSoftInputMode="adjustResize"',
        xml,
    )
  else:
    xml = xml.replace(
        "<activity", '<activity android:windowSoftInputMode="adjustResize"', 1
    )

  with open(path, "w", encoding="utf-8") as f:
    f.write(xml)


def apply_icon():
  icon_path = (
      "icon.png"
      if os.path.isfile("icon.png")
      else ("www/icon.png" if os.path.isfile("www/icon.png") else "")
  )
  if not icon_path:
    print("icon.png bulunamadi, varsayilan simgeyle devam ediliyor.")
    return

  try:
    from PIL import Image
  except ImportError:
    subprocess.check_call(
        [sys.executable, "-m", "pip", "install", "-q", "Pillow"]
    )
    from PIL import Image

  im = Image.open(icon_path).convert("RGBA")
  sizes = {
      "mipmap-mdpi": 48,
      "mipmap-hdpi": 72,
      "mipmap-xhdpi": 96,
      "mipmap-xxhdpi": 144,
      "mipmap-xxxhdpi": 192,
  }
  for folder, px in sizes.items():
    res_dir = os.path.join("android/app/src/main/res", folder)
    if os.path.isdir(res_dir):
      resized = im.resize((px, px), Image.LANCZOS)
      for name in (
          "ic_launcher.png",
          "ic_launcher_round.png",
          "ic_launcher_foreground.png",
      ):
        target = os.path.join(res_dir, name)
        if os.path.exists(target):
          resized.save(target)

  bg_path = "android/app/src/main/res/values/ic_launcher_background.xml"
  if os.path.exists(bg_path):
    with open(bg_path, "w", encoding="utf-8") as f:
      f.write(
          '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color'
          ' name="ic_launcher_background">#2a251f</color>\n</resources>\n'
      )


if __name__ == "__main__":
  patch_manifest()
  apply_icon()
