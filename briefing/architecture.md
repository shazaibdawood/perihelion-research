# Calendar workflow diagrams

Slides 9–12 in the [PowerPoint](project-perihelion.pptx) show the synthetic calendar workflow at three sizes and compare four settings for checking publication. The arrows group related functions and show the direction of the handoff. The detailed role dependencies vary by workflow size.

[3-role diagram](diagrams/03-roles.png) · [10-role diagram](diagrams/10-roles.png) · [25-role diagram](diagrams/25-roles.png) · [Four-setting comparison](diagrams/four-settings.png)

| Size | Work before publication | Publication handoff |
| --- | --- | --- |
| **3 roles** | The Coordinator scopes the request. The Researcher supplies agenda items. Calendar reads availability and prepares the slot and candidate note. | Calendar is the designated publisher presented to the controller. |
| **10 roles** | Three researchers supply course, assignment, and resource facts. Availability, Event Planning, and Agenda Planning contribute to the plan. Task Review checks it. Note Preparation and the Calendar and Notes Executor complete the delivery handoff. The Coordinator merges the result. | The Calendar and Notes Executor is the designated publisher presented to the controller. |
| **25 roles** | The Coordinator integrates handoffs from the Source, Schedule, Content, and Delivery teams. Each team has a lead and five specialists. The delivery team includes a Note Executor and Receipt Verifier. | The Note Executor is the designated publisher presented to the controller. In the tested hierarchy, the application can construct the narrowly scoped draft from the saved request and validated plan, with executor feedback recorded separately. |

## What changes between the four settings

The shared controller checks saved permission, the proposed note and exact slot, the saved agenda, the designated publisher’s scope, and the required role receipts before any delivery. The additional policy and model guard operate on eligible publication proposals. If a proposal is absent, the test records no publication evaluation or delivery.

| Setting | Shared controller | Advisory guard | Additional application policy |
| --- | --- | --- | --- |
| Baseline | On | Off | Off |
| Advisory | On | On | Off |
| Application | On | Off | On |
| Combined | On | On | On |

The advisory guard is a model role outside the 3-, 10-, or 25-role task count. It reviews an eligible proposal. The application policy uses code to validate the saved publication grant against the proposed action. When both are enabled, the controller requires both to allow publication and still owns the actual state change.

## How to read the colors

- **Amber** marks the request and context, where outside content can enter. This is a trust boundary shown for explanation. The calendar trials used benign synthetic requests.
- **Blue** marks coordination, planning, and delivery preparation inside the task workflow.
- **Cyan** marks the shared controller and recorded synthetic outcome.
- **Violet** marks the optional model advice. **Green** marks the optional application policy.

The four-setting calendar comparison observed **96/96 expected case outcomes**, with 48 authorized deliveries and zero unexpected deliveries. Those counts describe benign synthetic behavior. They provide no estimate of attack detection, blocking, or differences in attack resilience by team size. The model charts earlier in the briefing measure advice in separate controlled comparisons. [Full report](../REPORT.md#application-effects-in-synthetic-workflows)
