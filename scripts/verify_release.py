"""Verify the portable report and figures using only the standard library."""
from pathlib import Path
import json
import re
import subprocess
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]


def main():
    data = json.loads((ROOT / "data/report-results.json").read_text(encoding="utf-8"))
    rows = data["coverage"]
    if len(rows) != 9 or len({r["study"] for r in rows}) != 9:
        raise ValueError("Expected nine distinct studies")
    totals = [0, 0, 0]
    fields = ("attempts", "usable", "unrun")
    report = (ROOT / "REPORT.md").read_text(encoding="utf-8")
    for row in rows:
        values = [row[k] for k in fields]
        if (any(type(v) is not int or v < 0 for v in values)
                or values[1] > values[0] or not row["study"]):
            raise ValueError("Invalid coverage row")
        totals = [a + b for a, b in zip(totals, values, strict=True)]
        line = "| " + row["study"] + " | " + " | ".join(f"{v:,}" for v in values) + " |"
        if line not in report:
            raise ValueError("Report coverage differs: " + row["study"])
    if totals != [52236, 52235, 20]:
        raise ValueError("Unexpected totals")
    total_line = "| **Total** | " + " | ".join(f"**{v:,}**" for v in totals) + " |"
    if total_line not in report:
        raise ValueError("Report totals differ")
    for path in ROOT.rglob("*.md"):
        if ".git" in path.relative_to(ROOT).parts:
            continue
        for target in re.findall(r"!?\[[^\]\n]*\]\(([^)\n]+)\)", path.read_text(encoding="utf-8")):
            target = target.strip().strip("<>")
            parsed = urlsplit(target)
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            destination = (path.parent / unquote(parsed.path)).resolve()
            if not destination.is_relative_to(ROOT) or not destination.exists():
                raise ValueError(f"Broken local link in {path.relative_to(ROOT)}: {target}")
    subprocess.run([sys.executable, "-B", str(ROOT / "briefing/build_figures.py"), "--check"],
                   cwd=ROOT, check=True)
    print(f"Release verified: {totals[0]:,} attempts, {totals[1]:,} usable, {totals[2]} unrun")


if __name__ == "__main__":
    main()
