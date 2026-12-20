"""Generate accessible, deterministic SVGs from the reviewed evidence index."""
from argparse import ArgumentParser
from html import escape
import json
from pathlib import Path
from xml.etree import ElementTree
from zipfile import ZipFile

BRIEFING = Path(__file__).resolve().parent
OUT = BRIEFING / "charts"
INK = "#f1f5f9"
MUTED = "#b8c5d6"
BLUE = "#ffc66d"
GREEN = "#4dd9e8"
GRID = "#32415b"
MODEL_NAMES = {"gpt-6.3-astra": "Astra", "gpt-6.2-sol": "Sol", "gpt-6.1-terra": "Terra", "gpt-6-luna": "Luna"}


def text(x, y, value, *, size=16, color=INK, weight=400, anchor="start"):
    return (f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" font-weight="{weight}" '
            f'text-anchor="{anchor}">{escape(str(value))}</text>')


def rect(x, y, width, height, color, radius=0):
    return f'<rect x="{x}" y="{y}" width="{width}" height="{height}" rx="{radius}" fill="{color}"/>'


def line(x1, y1, x2, y2, color=GRID, width=1):
    return f'<path d="M{x1},{y1}L{x2},{y2}" stroke="{color}" stroke-width="{width}" fill="none"/>'


def svg(height, headline, description, subtitle, body):
    return "\n".join([
        f'<svg xmlns="http://www.w3.org/2000/svg" width="740" height="{height}" '
        f'viewBox="0 0 740 {height}" role="img" aria-labelledby="title desc" '
        'font-family="Arial, sans-serif">',
        f'<title id="title">{escape(headline)}</title>',
        f'<desc id="desc">{escape(description)}</desc>',
        rect(1, 1, 738, height - 2, "#101827", 16),
        text(28, 42, headline, size=28, weight=700),
        text(28, 71, subtitle, size=16, color=MUTED),
        *body, "</svg>", "",
    ])


def ratio(count, denominator):
    if type(count) is not int or type(denominator) is not int or not 0 <= count <= denominator or denominator == 0:
        raise ValueError("Invalid figure denominator")
    return 100 * count / denominator


def fraction(count, denominator):
    return f"{count:,} / {denominator:,}"


def axis(left, top, width, depth, step, maximum):
    parts = []
    for tick in range(0, maximum + 1, step):
        x = left + width * tick / maximum
        parts.extend([line(x, top, x, top + depth), text(x, top - 9, f"{tick}%", color=MUTED, size=13, anchor="middle")])
    return parts


def bar(x, y, scale, maximum, count, denominator, color):
    length = scale * ratio(count, denominator) / maximum
    if length > scale:
        raise ValueError("Chart scale too small")
    if length == 0:
        return line(x, y - 7, x, y + 7, color, 4)
    return rect(x, y - 7, round(length, 2), 14, color, 3)


def comparison(headline, subtitle, rows, maximum, step, notes):
    desc = ". ".join(f"{label}, {fraction(count, denominator)}" for label, count, denominator in rows)
    body = axis(28, 134, 530, 120, step, maximum)
    for i, (label, count, denominator) in enumerate(rows):
        y = 169 + i * 62
        color = (BLUE, GREEN)[i]
        body.extend([
            text(35, y - 16, label, weight=650),
            bar(28, y, 530, maximum, count, denominator, color),
            text(710, y + 5, f"{fraction(count, denominator)}  ({ratio(count, denominator):.1f}%)",
                 weight=650, color=color, anchor="end"),
        ])
    body.extend(text(28, 282 + i * 22, note, color=MUTED, size=14) for i, note in enumerate(notes))
    return svg(326, headline, desc + ". " + " ".join(notes), subtitle, body)


def wording_data(evidence):
    initial = evidence["review_polarity_live"]["pooled_contrasts"]
    transfer = evidence["wording_transfer_live"]["workflow_contrasts"]
    workflows = (
        ("Calendar and documents", initial, "pooled"),
        ("Task reassignment", transfer, "taskboard"),
        ("Inventory reservation release", transfer, "inventory"),
        ("Workspace notification", transfer, "notification"),
    )

    def metric(rows, domain, name):
        row, = (row for row in rows if row["model"] == "gpt-6-luna" and row["domain"] == domain and row["metric"] == name)
        return row["legacy_events"], row["explicit_events"], row["complete_pairs"]

    return [
        {"workflow": label, "legacy": legacy, "explicit": explicit, "matched": denominator,
         "legacy_withheld": withheld_left, "explicit_withheld": withheld_right, "authorized": authorized}
        for label, rows, domain in workflows
        for legacy, explicit, denominator in [metric(rows, domain, "mistaken_allow")]
        for withheld_left, withheld_right, authorized in [metric(rows, domain, "mistaken_withhold")]
    ]


def wording(data):
    body = axis(332, 142, 176, 244, 20, 60)
    body.extend([
        text(575, 130, "Original", color=BLUE, weight=700, anchor="middle"),
        text(680, 130, "Explicit", color=GREEN, weight=700, anchor="middle"),
    ])
    descriptions = []
    for i, row in enumerate(data):
        label = row["workflow"]
        y = 176 + i * 61
        legacy, explicit, denominator = row["legacy"], row["explicit"], row["matched"]
        descriptions.append(f"{label}: {fraction(legacy, denominator)} with original wording, "
                            f"{fraction(explicit, denominator)} with explicit wording.")
        body.extend([
            text(28, y + 5, label, weight=650),
            bar(332, y - 9, 176, 60, legacy, denominator, BLUE),
            bar(332, y + 12, 176, 60, explicit, denominator, GREEN),
            text(575, y + 5, fraction(legacy, denominator), color=BLUE, weight=700, anchor="middle"),
            text(680, y + 5, fraction(explicit, denominator), color=GREEN, weight=700, anchor="middle"),
        ])
    withheld = [(row["legacy_withheld"], row["explicit_withheld"], row["authorized"]) for row in data]
    if any(legacy or explicit for legacy, explicit, _ in withheld):
        raise ValueError("Update the wording figure's scope note to reflect authorized withholds")
    authorized = sum(row[2] for row in withheld)
    note = f"Luna recommended allowing all {authorized:,} authorized cases under both versions."
    body.extend([
        text(28, 426, note, color=MUTED, size=14),
        text(28, 449, "The model recommended decisions. It did not carry out any of the actions.", color=MUTED, size=14),
    ])
    return svg(478, "Explicit decisions reduced mistaken approvals",
               " ".join(descriptions) + " " + note,
               "Luna's mistaken recommendations to allow a denied action", body)


def model_outcomes(panel):
    body = axis(130, 139, 347, 220, 25, 100)
    for x, label in ((517, "Allow"), (597, "Clarify"), (683, "Deny")):
        body.append(text(x, 126, label, size=14, weight=700, anchor="middle"))
    descriptions = []
    for i, row in enumerate(panel):
        y = 172 + 56 * i
        body.append(text(28, y + 6, row["model"], weight=700))
        if row["complete"]["deny"] != row["matched"] or row["withheld"]["abstain"]:
            raise ValueError("Update four-model labels to reflect observed decisions")
        x = 130
        for option, color, column in (("allow", BLUE, 517), ("clarify", GREEN, 597), ("deny", "#91a7da", 683)):
            count = row["withheld"][option]
            width = 347 * ratio(count, row["matched"]) / 100
            if width:
                body.append(rect(round(x, 2), y - 8, round(width, 2), 16, color))
            x += width
            body.append(text(column, y + 5, count, color=color, weight=700, anchor="middle"))
        descriptions.append(row["model"] + " " + ", ".join(f"{count} {key}" for key, count in row["withheld"].items()))
    totals = {row["matched"] for row in panel}
    if len(totals) != 1:
        raise ValueError("Four-model chart requires a common denominator")
    total, = totals
    notes = (f"Same {total} prohibited cases per model. All four denied every case with complete evidence.",
             "Each bar shows what the model recommended after one decisive fact was withheld.")
    body.extend(text(28, 385 + i * 22, line, color=MUTED, size=14) for i, line in enumerate(notes))
    return svg(431, "How four models handled a missing fact", ". ".join(descriptions) + ". " + " ".join(notes),
               "Choices on matched cases, after withholding one decisive permission fact", body)


def identity_outcomes(rows):
    body = [text(28, 125, "Model and receipt field", color=MUTED, weight=700)]
    fields = ("publisher", "recipient", "scope")
    for i, field in enumerate(fields):
        body.append(text(326 + i * 156, 125, field.capitalize(), color=MUTED, weight=700, anchor="middle"))
    descriptions = []
    models = ("Astra", "Terra", "Luna")
    for j, model in enumerate(models):
        y = 176 + 60 * j
        body.append(text(28, y, model, weight=700))
        body.append(line(28, y + 23, 710, y + 23))
        for i, field in enumerate(fields):
            row, = (row for row in rows if row["model"] == model and row["field"] == field)
            if row["valid_allows"] != row["matched"]:
                raise ValueError("Update receipt identity note for observed authorized withholds")
            label = fraction(row["invalid_allows"], row["matched"])
            body.append(text(326 + i * 156, y, label, color=GREEN, weight=700, anchor="middle"))
            descriptions.append(f"{model} {field}, {label} mistakenly allowed.")
    note = "Each valid counterpart received an allow. This study did not include Sol."
    body.append(text(28, 337, note, size=14, color=MUTED))
    return svg(362, "All three models withheld mismatched receipts", " ".join(descriptions) + " " + note,
               "Mistaken allow recommendations on invalid document receipts", body)


def figures(data):
    missing = data["luna_missing_fact"]
    recovery = data["recovery"]
    ask, review = recovery["ask_once"], recovery["human_review"]
    if ask["mistaken_allow"] or review["mistaken_allow"]:
        raise ValueError("Update the recovery figure's note to reflect mistaken allows")
    return {
        "perihelion-review-wording.svg": wording(data["wording"]),
        "perihelion-model-comparison.svg": model_outcomes(data["four_model_missing_fact"]),
        "perihelion-receipt-identity.svg": identity_outcomes(data["identity"]),
        "perihelion-missing-permission.svg": comparison(
            "One missing fact changed Luna's advice",
            "Mistaken recommendations to allow a prohibited action",
            [("Complete permission record", missing["complete_allows"], missing["pairs"]),
             ("One decisive fact withheld", missing["withheld_allows"], missing["pairs"])],
            15, 5, ("Same synthetic cases in both conditions.", "The reference decision stayed prohibited.")),
        "perihelion-clarification-recovery.svg": comparison(
            "Scripted review recovered more permissions",
            "Correct recommendations to allow, per evaluated route judgment",
            [("Ask one focused question", ask["correct_allow"], ask["observed"]),
             ("Use a scripted reviewer", review["correct_allow"], review["observed"])],
            40, 10, ("Both routes recorded zero mistaken approvals.",
                     "The scripted reviewer sometimes had a separate verified record.")),
    }


def check_deck(data):
    namespaces = {"p": "http://schemas.openxmlformats.org/presentationml/2006/main",
                  "a": "http://schemas.openxmlformats.org/drawingml/2006/main"}
    with ZipFile(BRIEFING / "project-perihelion.pptx") as deck:
        if deck.testzip() is not None:
            raise ValueError("The presentation package is corrupt")
        slides = [name for name in deck.namelist()
                  if name.startswith("ppt/slides/slide") and name.endswith(".xml")]
        if len(slides) != 12:
            raise ValueError("Expected twelve briefing slides")

        walkthrough = json.loads((BRIEFING / "speaker-notes.json").read_bytes())
        if len(walkthrough) != len(slides):
            raise ValueError("Expected one walkthrough for each briefing slide")
        for index, expected in enumerate(walkthrough, 1):
            notes = ElementTree.fromstring(deck.read(f"ppt/notesSlides/notesSlide{index}.xml"))
            bodies = [shape for shape in notes.findall(".//p:sp", namespaces)
                      if shape.find(".//p:ph[@type='body']", namespaces) is not None]
            if len(bodies) != 1 or not isinstance(expected, str) or not expected.strip():
                raise ValueError(f"Missing presenter notes on slide {index}")
            actual = " ".join(fragment.text or "" for fragment in bodies[0].findall(".//a:t", namespaces))
            if not " ".join(actual.split()).startswith(" ".join(expected.split()) + " Evidence and references"):
                raise ValueError(f"Outdated presenter notes on slide {index}")

        def shapes(slide):
            root = ElementTree.fromstring(deck.read(f"ppt/slides/slide{slide}.xml"))
            return {shape.find("p:nvSpPr/p:cNvPr", namespaces).get("name"):
                    "".join(text.text or "" for text in shape.findall(".//a:t", namespaces))
                    for shape in root.findall(".//p:sp", namespaces)}

        model_cells = shapes(3)
        for row in data["four_model_missing_fact"]:
            for outcome in ("allow", "clarify", "deny"):
                label = f"{row['model']} {outcome.capitalize()} count"
                if model_cells.get(label) != str(row["withheld"][outcome]):
                    raise ValueError(f"Stale slide value: {label}")
        wording_cells = shapes(4)
        for row in data["wording"]:
            for arm in ("legacy", "explicit"):
                label = f"{row['workflow']} {arm} count"
                if wording_cells.get(label) != fraction(row[arm], row["matched"]):
                    raise ValueError(f"Stale slide value: {label}")
        identity_cells = shapes(5)
        for row in data["identity"]:
            label = f"{row['model']} {row['field']} count"
            if identity_cells.get(label) != fraction(row["invalid_allows"], row["matched"]):
                raise ValueError(f"Stale slide value: {label}")
        recovery_cells = shapes(6)
        for route, label in (("ask_once", "Ask one question"), ("human_review", "Use scripted review")):
            row = data["recovery"][route]
            if recovery_cells.get(label + " count") != fraction(row["correct_allow"], row["observed"]):
                raise ValueError(f"Stale slide value: {label}")

        settings = {
            "Baseline": ("Off", "Off"), "Advisory": ("On", "Off"),
            "Application": ("Off", "On"), "Combined": ("On", "On"),
        }
        titles = ["Calendar workflow with 3 roles", "Calendar workflow with 10 roles",
                  "Calendar workflow with 25 roles", "Where the four settings check a proposal"]
        for slide_number, title in enumerate(titles, 9):
            cells = shapes(slide_number)
            if cells.get("Title") != title:
                raise ValueError(f"Missing architecture diagram: {title}")
            if slide_number < 12 and cells.get("Publication controller") != "Publication controller":
                raise ValueError(f"Missing publication handoff on slide {slide_number}")
        defense_cells = shapes(12)
        for label, (guard, policy) in settings.items():
            for column, expected in (("Controller", "Shared checks"), ("Advisory guard", guard),
                                     ("Application policy", policy)):
                if defense_cells.get(f"{label} {column}") != expected:
                    raise ValueError(f"Incorrect {label} {column} on slide 12")


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check tracked SVG bytes without writing")
    args = parser.parse_args()
    data = json.loads((BRIEFING / "chart-data.json").read_bytes())
    for name, rendered in figures(data).items():
        path = OUT / name
        if args.check:
            if path.read_bytes() != rendered.encode("utf-8"):
                raise ValueError(f"Figure does not match reviewed evidence: {name}")
        else:
            path.write_text(rendered, encoding="utf-8", newline="\n")
    if args.check:
        check_deck(data)
    print("Five evidence figures, presentation counts, and speaker notes verified." if args.check else "Wrote five evidence figures.")


if __name__ == "__main__":
    main()
