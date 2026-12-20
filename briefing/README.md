# Project Perihelion briefing

[Download the 12-slide PowerPoint](project-perihelion.pptx). It introduces the permission problem, compares models on matched cases, and explains why an application should verify authority before acting. Slides 9–12 add [color-coded workflow diagrams and the four-setting comparison](architecture.md). Open PowerPoint’s Notes pane or Presenter View for the plain-language walkthrough on every slide.

## Charts

| Chart | How to read it |
| --- | --- |
| [Astra, Sol, Terra, and Luna on the same cases](charts/perihelion-model-comparison.svg) | Each model saw 660 prohibited cases. The stacked bars show its advice after one decisive fact was withheld. |
| [Luna with complete versus incomplete evidence](charts/perihelion-missing-permission.svg) | These are the same prohibited cases under both evidence conditions. |
| [Original review note versus an explicit verdict](charts/perihelion-review-wording.svg) | The rows show the calendar and document replication and the three workflow-transfer comparisons. Read the denominator on each row. |
| [Mismatched document receipts](charts/perihelion-receipt-identity.svg) | The table shows mistaken allow counts for each tested field. Sol was not part of this panel. |
| [Recovering legitimate permission](charts/perihelion-clarification-recovery.svg) | The two routes are matched. The scripted reviewer sometimes had an additional verified record. |

The model comparisons measure recommendations on synthetic cases. The separate application checks are described in the [full report](../REPORT.md).

## Files and reproduction

- `charts/` contains accessible SVG figures for GitHub or presentations.
- `speaker-notes.json` contains the presenter walkthrough and is part of the deck build.
- `chart-data.json` contains the plotted counts from the reviewed aggregate release.
- `build_figures.py` rebuilds the charts and chart data using Python's standard library.
- `project-perihelion.pptx` is the reviewed deck. `build_presentation.mjs` recreates its editable text and graph shapes using the bundled Artifact Tool runtime.

From the repository root:

```sh
python -B briefing/build_figures.py --check
```

To regenerate, omit `--check`. GitHub Actions verifies the chart data, tracked SVG bytes, slide count, and plotted values in the saved PowerPoint.

To rebuild the slides with the Codex presentation runtime, set `PERIHELION_RUNTIME_MODULES` to the bundled Node packages directory and run the following using its Node executable. The draft PowerPoint and twelve PNG previews are written to the build directory. Layout and content are reproducible from the source. The PowerPoint package may differ byte-for-byte between exports.

```sh
node briefing/build_presentation.mjs .presentation_build-briefing
```
