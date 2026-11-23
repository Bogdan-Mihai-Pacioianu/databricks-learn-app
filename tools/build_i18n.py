# Construiește dicționarul englez al interfeței (1.56.0):
#   content/i18n/en-ui.json  →  app/assets/i18n-en164.js
# și verifică acoperirea: fiecare text învelit în __t("…") din cod și fiecare text static din index.html
# trebuie să aibă traducere.  python3 tools/build_i18n.py app/assets
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
assets = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "app", "assets")
en = json.load(open(os.path.join(ROOT, "content", "i18n", "en-ui.json"), encoding="utf-8"))
bad = [k for k, v in en.items() if not isinstance(v, str) or not v.strip() or re.search("[ăâîșțĂÂÎȘȚşţ]", v)]
if bad:
    sys.exit("traduceri goale sau cu diacritice românești: %d (de ex. %r)" % (len(bad), bad[:3]))
js = "/* Generat de tools/build_i18n.py din content/i18n/en-ui.json. Nu edita manual. */\nwindow.I18N_EN164 = " + json.dumps(en, ensure_ascii=False, separators=(",", ":"), sort_keys=True) + ";\n"
open(os.path.join(assets, "i18n-en164.js"), "w", encoding="utf-8").write(js)
# acoperire
tmp = os.path.join(assets, ".i18n-keys.json")
subprocess.run(["node", os.path.join(ROOT, "tools", "i18n_codemod.js"), "--list", tmp], check=True, capture_output=True)
keys = set(json.load(open(tmp, encoding="utf-8"))); os.remove(tmp)
missing = sorted(k for k in keys if k not in en)
print("i18n-en164.js: %d traduceri · texte din cod fără traducere: %d" % (len(en), len(missing)))
for k in missing[:20]: print("  lipsește:", k[:90])
sys.exit(1 if missing else 0)
