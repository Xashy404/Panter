import importlib
import os
import subprocess
import sys
import xml.etree.ElementTree as ET

ANDROID_NS = "http://schemas.android.com/apk/res/android"

def patch_manifest():
  path = "android/app/src/main/AndroidManifest.xml"
  if not os.path.isfile(path):
    raise FileNotFoundError(f"Android manifest not found: {path}")

  ET.register_namespace("android", ANDROID_NS)
  tree = ET.parse(path)
  root = tree.getroot()
  permission_names = {
      "android.permission.READ_EXTERNAL_STORAGE": {},
      "android.permission.WRITE_EXTERNAL_STORAGE": {"maxSdkVersion": "32"},
      "android.permission.MANAGE_EXTERNAL_STORAGE": {},
  }
  existing = {
      element.get(f"{{{ANDROID_NS}}}name"): element
      for element in root.findall("uses-permission")
  }
  insert_at = 0
  for index, child in enumerate(root):
    if child.tag != "uses-permission":
      insert_at = index
      break
  else:
    insert_at = len(root)

  for permission, attributes in permission_names.items():
    element = existing.get(permission)
    if element is None:
      element = ET.Element("uses-permission")
      element.set(f"{{{ANDROID_NS}}}name", permission)
      root.insert(insert_at, element)
      insert_at += 1
    for attribute in ("maxSdkVersion",):
      element.attrib.pop(f"{{{ANDROID_NS}}}{attribute}", None)
    for attribute, value in attributes.items():
      element.set(f"{{{ANDROID_NS}}}{attribute}", value)

  application = root.find("application")
  if application is None:
    raise ValueError("Android manifest has no application element")
  application.set(f"{{{ANDROID_NS}}}requestLegacyExternalStorage", "true")

  activities = root.findall(".//activity")
  launch_activity = next(
      (
          activity
          for activity in activities
          if any(
              intent_filter.find(
                  f"action[@{{{ANDROID_NS}}}name='android.intent.action.MAIN']"
              )
              is not None
              and intent_filter.find(
                  f"category[@{{{ANDROID_NS}}}name='android.intent.category.LAUNCHER']"
              )
              is not None
              for intent_filter in activity.findall("intent-filter")
          )
      ),
      activities[0] if activities else None,
  )
  if launch_activity is None:
    raise ValueError("Android manifest has no activity element")
  launch_activity.set(f"{{{ANDROID_NS}}}windowSoftInputMode", "adjustResize")
  tree.write(path, encoding="utf-8", xml_declaration=True)


def apply_icon():
  try:
    icon_path = (
        "icon.png"
        if os.path.isfile("icon.png")
        else ("www/icon.png" if os.path.isfile("www/icon.png") else "")
    )
    if not icon_path:
      print("icon.png bulunamadı; varsayılan simge kullanılacak.")
      return

    from PIL import Image
  except ImportError:
    try:
      subprocess.check_call(
          [
              sys.executable,
              "-m",
              "pip",
              "install",
              "--user",
              "--break-system-packages",
              "-q",
              "Pillow",
          ]
      )
      importlib.invalidate_caches()
      from PIL import Image
    except Exception as error:
      print(f"Simge güncellenemedi; varsayılan simge kullanılacak: {error}")
      return

  try:
    image = Image.open(icon_path).convert("RGBA")
    resource_root = "android/app/src/main/res"
    sizes = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    for folder, pixels in sizes.items():
      resource_dir = os.path.join(resource_root, folder)
      if not os.path.isdir(resource_dir):
        os.makedirs(resource_dir, exist_ok=True)
      resized = image.resize((pixels, pixels), Image.Resampling.LANCZOS)
      for name in ("ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"):
        target = os.path.join(resource_dir, name)
        resized.save(target)

    values_dir = "android/app/src/main/res/values"
    os.makedirs(values_dir, exist_ok=True)
    background_path = os.path.join(values_dir, "ic_launcher_background.xml")
    with open(background_path, "w", encoding="utf-8") as file:
      file.write(
          '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
          '    <color name="ic_launcher_background">#2a251f</color>\n'
          "</resources>\n"
      )

    adaptive_dir = os.path.join(resource_root, "mipmap-anydpi-v26")
    os.makedirs(adaptive_dir, exist_ok=True)
    adaptive_icon = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
        '    <background android:drawable="@color/ic_launcher_background" />\n'
        '    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n'
        '</adaptive-icon>\n'
    )
    for name in ("ic_launcher.xml", "ic_launcher_round.xml"):
      with open(os.path.join(adaptive_dir, name), "w", encoding="utf-8") as file:
        file.write(adaptive_icon)

    drawable_dir = os.path.join(resource_root, "drawable")
    os.makedirs(drawable_dir, exist_ok=True)
    drawable_background = os.path.join(drawable_dir, "ic_launcher_background.xml")
    with open(drawable_background, "w", encoding="utf-8") as file:
      file.write(
          '<?xml version="1.0" encoding="utf-8"?>\n'
          '<vector xmlns:android="http://schemas.android.com/apk/res/android"\n'
          '    android:width="108dp"\n'
          '    android:height="108dp"\n'
          '    android:viewportWidth="108"\n'
          '    android:viewportHeight="108">\n'
          '    <path android:fillColor="#2a251f" android:pathData="M0,0h108v108h-108z" />\n'
          '</vector>\n'
      )
  except Exception as error:
    print(f"Simge güncellenemedi; varsayılan simge kullanılacak: {error}")


if __name__ == "__main__":
  patch_manifest()
  apply_icon()
