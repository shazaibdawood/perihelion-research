# Reproduce the published results

## From a clean checkout

Use Python 3.11 or later. No package installation, network connection, API key, or private data is needed.

```sh
python -B scripts/verify_release.py
```

The verifier recomputes the report denominators from the published aggregate table, checks internal links, regenerates figures in memory, and checks the plotted values, four-setting diagram labels, and twelve speaker-note entries in the checked-in PowerPoint. GitHub Actions runs the same command.

To write regenerated figures:

```sh
python -B briefing/build_figures.py
```

The editable PowerPoint is in [briefing/](briefing/README.md). Its optional authoring script uses the bundled Artifact Tool runtime. Standard verification does not require that authoring runtime.

## Scope of reproduction

The input is the project's reviewed aggregate results. The snapshot reproduces the published counts, charts, and presentation values from those aggregates. It does not rerun live model experiments or independently reconstruct case-level statistics from private records. The original case banks, execution journals, and account records remain private. The [data guide](data/README.md) identifies the evidence sources and the unit of each comparison.

## Cite this snapshot

Cite Project Perihelion, Shazaib Dawood, research snapshot, and the public GitHub commit that you verified. The report recognizes CS 494 as the project's starting point. This release consists of the expanded Perihelion work and reviewed aggregate findings.
