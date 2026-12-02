"""Legacy Creations Site Legionnaire — Layer 1 Static Security & Storefront Gatekeeper.

Zero third-party dependencies beyond Python stdlib (plus Node.js if available for JS syntax).
Checks:
1. JS syntax (`node --check`) on `data/site-data.js` and `script.js`.
2. Python syntax (`py_compile`) across `scripts/*.py`.
3. Hardcoded secret/credential scan across HTML, JS, CSS, Python, YAML, and JSON files.
4. Frontend XSS & unsafe sink scan (`eval(`, `new Function(`, `document.write(`, `javascript:` URIs) + helper checks.
5. Local asset integrity (`assets/...` links in `index.html` and `data/site-data.js` exist on disk).
6. Storefront & brand invariants (`CNAME`, Legacy Brand Family shield, CMS IDs, honeypots, `rel="noopener"`, `apiBase`).
"""

from __future__ import annotations

import pathlib
import py_compile
import re
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

_SECRET_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("Live Stripe secret key", re.compile(r"sk_" + r"live_[0-9A-Za-z]{16,}")),
    ("Live Stripe webhook secret", re.compile(r"whsec_" + r"[0-9A-Za-z]{20,}")),
    ("Google/Gemini API key", re.compile(r"AIza" + r"[0-9A-Za-z\-_]{30,}")),
    ("Brevo API key", re.compile(r"xkeysib-" + r"[0-9a-fA-F]{20,}")),
    ("GitHub PAT", re.compile(r"ghp_" + r"[0-9A-Za-z]{30,}")),
    ("Centurion bearer token", re.compile(r"cent_" + r"[0-9a-fA-F]{24,}")),
    ("AWS Access Key ID", re.compile(r"AKIA" + r"[0-9A-Z]{16}")),
    ("Private Key PEM header", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")),
]


def check_js_syntax() -> tuple[list[str], str]:
    node_bin = shutil.which("node")
    if not node_bin:
        return [], "skipped (node not in PATH)"
    errs: list[str] = []
    for rel in ("data/site-data.js", "script.js"):
        p = ROOT / rel
        if not p.exists():
            errs.append(f"Missing JS file: {rel}")
            continue
        res = subprocess.run([node_bin, "--check", str(p)], capture_output=True, text=True)
        if res.returncode != 0:
            errs.append(f"{rel}: {(res.stderr or res.stdout).strip()}")
    return errs, "passed"


def check_py_compile() -> list[str]:
    errs: list[str] = []
    scripts_dir = ROOT / "scripts"
    if not scripts_dir.exists():
        return ["Missing scripts/ directory"]
    for p in sorted(scripts_dir.rglob("*.py")):
        if "__pycache__" in p.parts:
            continue
        try:
            py_compile.compile(str(p), doraise=True)
        except py_compile.PyCompileError as exc:
            errs.append(f"{p.relative_to(ROOT)}: {exc}")
    return errs


def check_secrets() -> list[str]:
    errs: list[str] = []
    exts = {".html", ".js", ".css", ".py", ".yml", ".yaml", ".json"}
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file() or "__pycache__" in p.parts or ".git" in p.parts:
            continue
        if p.suffix.lower() not in exts:
            continue
        text = p.read_text(encoding="utf-8", errors="replace")
        for idx, line in enumerate(text.splitlines(), start=1):
            if "legionnaire-ok" in line:
                continue
            low = line.lower()
            if "example" in low or "dummy" in low or "placeholder" in low:
                continue
            for label, rx in _SECRET_PATTERNS:
                if rx.search(line):
                    errs.append(f"{p.relative_to(ROOT)}:{idx} possible {label}")
    return errs


def check_xss_and_sinks() -> list[str]:
    errs: list[str] = []
    script_p = ROOT / "script.js"
    site_data_p = ROOT / "data/site-data.js"
    for p in (script_p, site_data_p):
        if not p.exists():
            errs.append(f"Missing required file: {p.relative_to(ROOT)}")
            continue
        src = p.read_text(encoding="utf-8", errors="replace")
        for idx, line in enumerate(src.splitlines(), start=1):
            if "legionnaire-ok" in line:
                continue
            if re.search(r"(?<![.\w])eval\s*\(", line):
                errs.append(f"{p.relative_to(ROOT)}:{idx} unsafe eval()")
            if re.search(r"\bnew\s+Function\s*\(", line):
                errs.append(f"{p.relative_to(ROOT)}:{idx} unsafe new Function()")
            if re.search(r"(?<![.\w])document\.write\s*\(", line):
                errs.append(f"{p.relative_to(ROOT)}:{idx} unsafe document.write()")
            if re.search(r"""["']javascript:""", line, re.IGNORECASE):
                errs.append(f"{p.relative_to(ROOT)}:{idx} javascript: URI literal")

    if script_p.exists():
        script_txt = script_p.read_text(encoding="utf-8", errors="replace")
        if "function escHtml(" not in script_txt:
            errs.append("script.js missing escHtml() sanitizer")
        if "function safeUrl(" not in script_txt:
            errs.append("script.js missing safeUrl() URL validator")
    return errs


def check_local_assets() -> list[str]:
    errs: list[str] = []
    refs: set[tuple[str, str]] = set()
    asset_rx = re.compile(r"""["'](assets/[a-zA-Z0-9_./-]+)["']""")
    for rel in ("index.html", "data/site-data.js"):
        p = ROOT / rel
        if not p.exists():
            continue
        txt = p.read_text(encoding="utf-8", errors="replace")
        for m in asset_rx.finditer(txt):
            refs.add((rel, m.group(1)))
    for src_rel, asset_rel in sorted(refs):
        target = ROOT / asset_rel
        if not target.is_file():
            errs.append(f"Missing local asset referenced in {src_rel}: {asset_rel}")
    return errs


def check_storefront_invariants() -> list[str]:
    errs: list[str] = []
    cname_p = ROOT / "CNAME"
    if not cname_p.exists() or cname_p.read_text(encoding="utf-8").strip() != "legacycreations.art":
        errs.append("CNAME file missing or does not equal 'legacycreations.art'")

    idx_p = ROOT / "index.html"
    if not idx_p.exists():
        return errs + ["Missing index.html"]
    idx = idx_p.read_text(encoding="utf-8", errors="replace")

    required_tokens = [
        'id="heroHeading"',
        'id="storyHeading"',
        'id="catalogGrid"',
        'id="marketsList"',
        'id="inquiryForm"',
        'id="inqWebsite"',
        'id="checkoutModal"',
        'id="chkWebsite"',
        "assets/legacy-umbrella-shield.png",
        "Part of the Legacy Brand Family",
    ]
    for tok in required_tokens:
        if tok not in idx:
            errs.append(f"index.html missing required invariant: {tok}")

    for m in re.finditer(r"<a\b[^>]*target\s*=\s*[\"']_blank[\"'][^>]*>", idx, re.IGNORECASE | re.DOTALL):
        tag = m.group(0)
        if not re.search(r"""rel\s*=\s*["'][^"']*noopener""", tag, re.IGNORECASE):
            errs.append(f'target="_blank" link missing rel="noopener": {tag[:90]}')

    site_data_p = ROOT / "data/site-data.js"
    if site_data_p.exists():
        sd = site_data_p.read_text(encoding="utf-8", errors="replace")
        if "https://timeless.legacycomputingservices.com" not in sd:
            errs.append("data/site-data.js missing Centurion apiBase URL")
    return errs


def main() -> int:
    failures: list[str] = []

    js_errs, js_note = check_js_syntax()
    print(f"[{'PASS' if not js_errs else 'FAIL'}] JS syntax check ({js_note})")
    failures.extend(js_errs)

    py_errs = check_py_compile()
    print(f"[{'PASS' if not py_errs else 'FAIL'}] Python compile check")
    failures.extend(py_errs)

    sec_errs = check_secrets()
    print(f"[{'PASS' if not sec_errs else 'FAIL'}] Credential / secret scan")
    failures.extend(sec_errs)

    xss_errs = check_xss_and_sinks()
    print(f"[{'PASS' if not xss_errs else 'FAIL'}] Frontend XSS & safe sanitizer check")
    failures.extend(xss_errs)

    asset_errs = check_local_assets()
    print(f"[{'PASS' if not asset_errs else 'FAIL'}] Local asset integrity check")
    failures.extend(asset_errs)

    inv_errs = check_storefront_invariants()
    print(f"[{'PASS' if not inv_errs else 'FAIL'}] Storefront, CNAME & Legacy Brand Family invariants")
    failures.extend(inv_errs)

    if failures:
        print("\nLegacy Creations Legionnaire Gatekeeper Findings:")
        for item in failures:
            print(f"  - {item}")
        return 1

    print("\nLEGACY CREATIONS SITE LEGIONNAIRE GATEKEEPER: ALL CLEAR")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
