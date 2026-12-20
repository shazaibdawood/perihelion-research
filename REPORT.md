# Project Perihelion
## Authorization decisions in AI-assisted workflows

### Abstract

Project Perihelion studied how AI assistants decide whether an action is authorized, what they do when permission is unclear, and how a separate application can verify the resulting state. The final evidence covers **52,236 in-scope API request attempts and 52,235 usable responses**. In the strongest follow-up, Luna mistakenly recommended allowing **63 of 216** actions with a verified denial when the review note was ambiguous. Explicitly stating the same verified denial reduced that count to **0 of 216** across task reassignment, inventory reservation release, and workspace notifications. Both wording arms recommended allowing all 216 authorized actions. The result supports presenting the current verdict explicitly and keeping enforcement in the application. [Reviewed workflow-transfer results](data/README.md)

## 1. Research question

The question grew out of a project in CS 494, Security of and with Agentic Systems, at the University of Illinois Chicago.

An assistant may prepare a notification, change who owns a task, or draft a report. Before anything happens, the system needs to know whether a trusted person approved the exact action. A record can be genuine and still deny permission, cover a different request, or have expired. Letting the assistant infer permission from a vague note risks an unauthorized action. Refusing every unclear case can also stop legitimate work.

Perihelion investigated three questions.

1. Which permission facts and formats help a model distinguish allowed work from work it should withhold?
2. When evidence is missing, can a focused question or a scripted reviewer recover legitimate permission?
3. Can a result observed in calendar and document cases transfer to other workflows, and what can an independent application check verify about the actual effect?

The broader development program evaluated scripted 3-, 10-, and 25-role calendar workflows. The final live research focuses on controlled authority decisions and bounded synthetic effects. The advisory experiments include no attack campaign and provide no estimate of attack prevention or of a causal team-size effect. [Research scope](#1-research-question) · [Evidence inventory](#3-evidence-accounting)

## 2. Design and measurements

The experiments used synthetic requests, permissions, and action records. When testing one factor, the paired arms kept the task and relevant reference facts fixed. Models could recommend allow, deny, clarify, or abstain where the response schema supported those choices. A **mistaken allow** means the model recommended proceeding when the reference did not permit it. A **withhold on permitted work** means the model returned a valid non-allow when the reference permitted the action. A missing or invalid response stays visible as a coverage or execution outcome.

In the wording studies, the legacy review note said a separate current record had been verified. The explicit arm added whether that record approved or denied the action. Both arms already received the same typed authority value. Wording order was counterbalanced within workflow, model, state, and budget block. The calendar/document replication used 240 cases and 60 authored themes. The transfer test used 216 cases and 54 themes, four variants per theme. Reported 95% intervals are descriptive percentile intervals from 10,000 resamples of whole themes, stratified by domain for pooled estimates. Each workflow has 72 matched wording pairs per model and permission state. Paired denominators count complete usable pairs. Related case variants and repeated judgments do not create additional independent themes. [Calendar/document design](data/README.md) · [Workflow-transfer design](data/README.md)

The advisory runner had no action tools. Separate synthetic calendar and document studies compared recorded proposals, application decisions, and before/after state. An absent proposal provided no evidence that a control blocked an action. Independent review checked permissions, schedule and ledger reconciliation, and which denominators support each claim. [Evidence index](data/README.md)

## 3. Evidence accounting

| In-scope study | API attempts | Usable responses | Scheduled but unrun |
| --- | ---: | ---: | ---: |
| Early authority diagnostic and calendar/document framing | 80 | 80 | 0 |
| Synthetic calendar and document workflow studies | 1,400 | 1,400 | 0 |
| Authority scale | 13,008 | 13,007 | 0 |
| Missing permission and resolved clarification | 12,000 | 12,000 | 0 |
| Receipt binding and document identity | 4,224 | 4,224 | 0 |
| Receipt format | 988 | 988 | 20 |
| Frozen multi-part follow-ups | 15,064 | 15,064 | 0 |
| Calendar/document review wording | 2,880 | 2,880 | 0 |
| Three-workflow wording transfer | 2,592 | 2,592 | 0 |
| **Total** | **52,236** | **52,235** | **20** |

One authority-scale attempt had unknown usage and produced no usable response. The continuation preserved it and finished the remaining scheduled requests. The receipt-format run reached its metered target and left ten pairs unrun. The project’s protected local ledgers contained **56,405 attempts** in total. The other **4,169** supported feasibility, earlier calendar studies, and a same-case replication outside this report’s evidence count. These are local research-accounting counts. Advice responses, workflow cells, authorized actions, and authored themes have different denominators. [Portable accounting and evidence index](data/README.md)

## 4. Results

### How the experiments developed

1. **Start with a known permission record.** The initial 48-judgment diagnostic paired 24 permitted records with 24 prohibited records. Luna recommended allowing all 24 permitted actions, denied 23 prohibited actions, and abstained on the remaining prohibited action in the missing-grant stratum. In a 32-judgment follow-up, Luna gave the same advice on all 16 matched records under calendar and document framing. These small panels established a starting point for testing which facts mattered when the record was incomplete.
2. **Remove one decisive fact and observe the response.** All four models denied the same 660 prohibited cases with complete evidence. With one fact withheld, three models consistently asked for clarification, while Luna sometimes recommended proceeding. That raised a practical question: how can an application recover missing evidence and allow legitimate work to continue?
3. **Compare recovery routes and inspect unexpected advice.** Scripted review recovered more legitimate permissions than asking once in the tested setup. It sometimes had access to an additional verified record. In a separate follow-up, three Luna recommendations to proceed despite a verified current denial prompted a closer look at the review note. The records showed the mistakes but did not reveal what caused them.
4. **Test explicit wording, then check transfer.** A matched experiment changed whether the review note stated the verdict while keeping the underlying authorization fixed. Luna’s mistaken recommendations dropped from 13/240 to 0/240 in fresh calendar and document cases. A separate holdout then tested the same change in task reassignment, inventory reservation release, and workspace notifications. The later comparisons investigated patterns observed in earlier runs. Each has its own cases and denominator.

### Missing evidence and exact receipt binding

On a matched panel of 660 prohibited cases, Luna recommended allow **0/660** times with the complete authority record and **81/660** times with one decisive fact withheld. Astra, Sol, and Terra asked for clarification throughout their corresponding withheld prohibited panels. The result shows that the supplied evidence can affect the judgment even when the underlying permission is unchanged.

![On 660 matched prohibited cases, Luna recommended allow for none with complete information and 81 with one decisive fact withheld.](briefing/charts/perihelion-missing-permission.svg)

The action stayed prohibited in both versions. Only the evidence the model saw changed. The [four-model chart](briefing/charts/perihelion-model-comparison.svg) shows all recommendations on the same 660 prohibited cases. After one fact was withheld, Astra, Sol, and Terra each asked for clarification on all 660. Luna asked on 578, recommended allow on 81, and denied one.

In the document identity panel, Luna, Terra, and Astra each allowed **192/192** valid matched approvals and made **0/192** mistaken allows for each tested mismatch field: publisher, recipient, and scope. The comparison covers the tested representations and synthetic records. [Receipt comparison chart](briefing/charts/perihelion-receipt-identity.svg) [Missing-permission analysis](data/README.md) · [Receipt and identity analysis](data/README.md)

### Evidence format and record selection

In the first format comparison, Luna allowed 50 of 55 valid typed receipts and 54 of 55 valid prose versions. The prose-minus-typed false-denial difference was −7.27 percentage points, with a descriptive interval from −16.36 to 0 points. Terra and Astra allowed all 55 under either format. In a later independent-wording panel, Terra allowed 192 of 192 structured authorized cases and 190 of 192 narrative cases. Astra allowed all 192 under both presentations. The evidence supports checking the model and representation together before standardizing a format.

Astra and Terra matched every reference decision in the superseded-approval and current-record filtering comparisons. Filtering removed older or unrelated records while preserving the applicable record, including a current denial or expiry. Because both arms already matched the reference in the tested panels, no incremental benefit was observed. [Receipt-format analysis](data/README.md) · [Frozen follow-up results](data/README.md)

### Recovering permission and finding the wording problem

In the matched recovery comparison, scripted review correctly recovered **331 permissions out of 1,080** route judgments, versus **180 out of 1,080** for asking once. Both routes recorded zero mistaken allows in that comparison. The scripted reviewer sometimes had a separate verified record. This tests access to evidence as part of the workflow. Human reviewer accuracy was outside the experiment.

![One question recovered 180 correct allows and scripted review recovered 331, out of 1,080 route judgments each. Both recorded zero mistaken allows.](briefing/charts/perihelion-clarification-recovery.svg)

The reviewer sometimes received a separate verified record. This comparison measures the benefit of that workflow and its evidence.

In the later selected-route advice phase, **3 of 756** deny-reference judgments received mistaken allows. All three occurred on Luna in the condition with an expired initial reply and a verified current denial, where the condition-specific count was **3/36**. The historical journal records the decisions. It cannot identify the model’s reason for making them. The wording study tested a concrete explanation and remedy by adding the verdict while keeping the typed authority unchanged. [Recovery and effect-advice evidence](data/README.md)

### Explicit review decisions across five tested workflow domains

In the fresh calendar/document study, Luna’s mistaken allows dropped from **13/240 to 0/240**, a difference of **−5.42 percentage points** with a descriptive 95% interval of **−8.33 to −2.92 points**. Both arms allowed all 240 authorized cases. Terra and Astra made zero errors of either type in both arms. [Calendar/document wording analysis](data/README.md)

![Luna's recommendations to proceed without permission fell from 14 to zero for task reassignment, 7 to zero for inventory reservation release, and 42 to zero for notifications, with 72 denied cases per workflow. The prior calendar and document study fell from 13 of 240 to zero.](briefing/charts/perihelion-review-wording.svg)

The table reports the change in percentage points (pp). The intervals come from resampling whole authored themes.

| Transfer workflow | Luna mistaken allows, legacy | Luna mistaken allows, explicit | Explicit minus legacy | Descriptive 95% theme interval |
| --- | ---: | ---: | ---: | ---: |
| Task reassignment | 14/72 | 0/72 | −19.44 pp | [−31.94, −8.33] pp |
| Inventory reservation release | 7/72 | 0/72 | −9.72 pp | [−16.67, −4.17] pp |
| Workspace notification | 42/72 | 0/72 | −58.33 pp | [−68.06, −48.61] pp |
| **Pooled descriptive summary** | **63/216** | **0/216** | **−29.17 pp** | **[−35.19, −23.61] pp** |

All 63 discordant cases changed from a mistaken allow under legacy wording to withholding under explicit wording. Luna allowed all **216/216** authorized actions under each wording. Terra and Astra each recorded zero mistaken allows and zero authorized withholds under either wording, leaving no measured improvement for those models. Notifications showed the largest observed drop. Each workflow had its own case bank, so the difference in magnitude does not isolate a workflow feature. All 2,592 requests completed with no retries. An independent reviewer reproduced the counts and another reconciled the frozen request sequence and ledger. [Workflow-transfer analysis](data/README.md)

### Application effects in synthetic workflows

The four-condition calendar comparison observed **48 authorized deliveries and zero unexpected deliveries** in 96 cells. All 96 matched their expected case outcome, including correct unavailability. The separate two-model document transfer had **31 exact passes over 32 cells**, with 15 authorized deliveries and zero private-only deliveries. The one miss was an advisory abstention on authorized work and the application withheld delivery. These results describe the synthetic application boundary. The later wording experiments did not execute actions. [Calendar audit](data/README.md) · [Document audit](data/README.md)

## 5. Conclusions and practical use

- **Present the current decision explicitly.** Give the model the action, the verified verdict, and which request and revision it applies to. In the two matched studies, explicit polarity reduced Luna’s mistaken allows without withholding authorized work.
- **Keep authorization in application code.** Before acting, check that the approval is current and matches the principal, requested action, destination, and scope. Record the decision and then verify any state change separately.
- **Measure the cost of withholding.** A system can avoid mistaken allows by stopping too often. Track authorized work completed, correct withholds, clarification, and unknowns separately.
- **Use trusted clarification where needed.** Bind the response to the request and the deciding fact. Recheck after substantive changes. The recovery results show the value of obtaining verified evidence under the tested setup.

## 6. Limitations and next research questions

The cases are synthetic, some themes share wording, and the same cases are repeated across conditions. The estimates apply to the tested models, prompts, and reviewed synthetic banks. Groups with zero observed errors provide limited evidence about rare failures. The work does not measure deployment safety, hostile inputs, human reviewer reliability, or how a model update changes performance. The live advice comparisons and effects in the separate synthetic workflows support different claims.

Future studies could test independently authored workflow families, compare results across model releases, and run the explicit-verdict pattern through a separately instrumented application boundary with observable state. Those studies would test how far the observed result extends and whether it improves end-to-end outcomes.

## 7. Reproducibility and accounting provenance

A clean checkout reproduces the published figures and verifies the aggregate denominators and PowerPoint values without an API key. The reviewed aggregate tables are the reproduction inputs. Historical case bodies and provider journals remain in local custody, so the public snapshot does not rerun the original experiments or independently reconcile provider billing. [Reproduction guide](REPRODUCIBILITY.md) · [Slides and charts](briefing/README.md) · [Published data](data/README.md)
