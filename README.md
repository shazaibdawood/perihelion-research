# Project Perihelion

**When should an AI assistant have permission to act?**

Perihelion grew out of my CS 494 project, *When Agents Trust Agents*. The expanded research compares how AI models interpret permission records and how applications can check actions independently.

![Luna’s recommendations to proceed without permission fell from 63 of 216 to zero when the review stated the verified verdict in three synthetic workflows.](briefing/charts/perihelion-review-wording.svg)

Across three synthetic workflows, Luna recommended proceeding without permission in 63 of 216 cases with the original review wording. With the verified denial stated explicitly, it did so in 0 of 216. It recommended allowing all 216 authorized actions under both wordings.

The report draws on 52,235 usable model responses. The wording comparison measured recommendations. Separate synthetic workflow studies measured application effects. Results apply to the tested cases and models.

## Explore the research

- [Research report](REPORT.md) explains the methods, findings and limits.
- [Visual briefing](briefing/README.md) presents the findings in charts.
- [Methods and reproduction](REPRODUCIBILITY.md) explains the evidence and local checks.

## Verify locally

From the repository root, run

```sh
python -B scripts/verify_release.py
```
