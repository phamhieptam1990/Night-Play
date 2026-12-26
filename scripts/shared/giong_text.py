"""Chia câu/đoạn và chuẩn hoá chữ đọc cho gen-giong-ke.py. Chuẩn hoá số/đơn vị dùng lại scripts/vutru/voice-norm.js (forSpeech) qua node."""
import json, os, re, subprocess

NORM = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "vutru", "voice-norm.js"))
ABBR = re.compile(r"(?:^|\s)(?:[A-ZĐ]|Mr|Mrs|Ms|Dr|St|Mt|Capt|No)\.$")  # "J. Bruce": không phải hết câu
JS = ("const {forSpeech}=require(process.argv[1]);const d=JSON.parse(require('fs').readFileSync(0,'utf8'));"
      "process.stdout.write(JSON.stringify(d.items.map(c=>c.map(p=>p.map(s=>forSpeech(s,d.lang))))))")

def sentences(text):
    out = []
    for s in re.split(r"(?<=[.!?…])\s+", text.strip()):
        head = s.lstrip("\"'“‘")[:1]
        if out and (ABBR.search(out[-1]) or not (head.isupper() or head.isdigit())): out[-1] += " " + s
        elif s: out.append(s)
    return out

def group(s):  # gom 2–3 câu một đoạn: 4 -> 2+2, 5 -> 3+2, 7 -> 3+2+2
    n = (len(s) + 2) // 3; out, i = [], 0
    for k in range(n, 0, -1):
        size = -(-(len(s) - i) // k); out.append(s[i:i + size]); i += size
    return out

def paragraphs(text, fixed=False):  # fixed: đoạn đã chia sẵn (dòng trống) thì giữ nguyên; không thì đoạn dài chia nhỏ
    blocks = re.split(r"\n\s*\n", text.strip())
    return [sentences(b) for b in blocks] if fixed else [g for b in blocks for g in group(sentences(b))]

def spoken(clips, lang):
    """clips = [[[câu]]] -> cùng cấu trúc, đã chuẩn hoá cho máy đọc."""
    if lang == "vi":  # "B52" -> "B 52" để số đọc tách khỏi chữ
        clips = [[[re.sub(r"(?<=[A-Za-zĐđ])(?=\d)", " ", s) for s in p] for p in c] for c in clips]
    r = subprocess.run(["node", "-e", JS, NORM], input=json.dumps({"lang": lang, "items": clips}), capture_output=True, text=True, check=True)
    return json.loads(r.stdout)
