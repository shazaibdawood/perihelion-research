import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const output = path.resolve(process.argv[2] ?? "");
const briefing = path.dirname(fileURLToPath(import.meta.url));
const runtime = process.env.PERIHELION_RUNTIME_MODULES;
if (!runtime || !process.argv[2]) {
  throw new Error("Set PERIHELION_RUNTIME_MODULES and pass a private build directory.");
}
const { Presentation, PresentationFile } = await import(pathToFileURL(
  path.join(runtime, "@oai/artifact-tool/dist/artifact_tool.mjs"),
).href);
const data = JSON.parse(await fs.readFile(path.join(briefing, "chart-data.json"), "utf8"));
const walkthrough = JSON.parse(await fs.readFile(path.join(briefing, "speaker-notes.json"), "utf8"));
const deck = Presentation.create({ slideSize: { width: 1280, height: 720 } });
const C = { bg: "#080F1E", panel: "#101827", paper: "#F1F5F9", muted: "#B8C5D6",
  gold: "#FFC66D", cyan: "#4DD9E8", ice: "#91A7DA", grid: "#33425C" };
const font = "Arial";
const transparent = { style: "solid", fill: "none", width: 0 };
const format = new Intl.NumberFormat("en-US");
const n = (count, total) => `${format.format(count)} / ${format.format(total)}`;
const percent = (count, total) => 100 * count / total;
const pct = (count, total) => `${percent(count, total).toFixed(1)}%`;
const notePath = "https://github.com/shazaibdawood/perihelion-research/blob/main/";

function box(s, name, x, y, w, h, fill, geometry = "rect", stroke = transparent) {
  return s.shapes.add({ name, geometry, position: { left: x, top: y, width: w, height: h }, fill, line: stroke });
}
function txt(s, value, x, y, w, h, options = {}) {
  const { size = 18, color = C.paper, bold = false, align = "left", name = value } = options;
  const el = box(s, name, x, y, w, h, "none", "textbox");
  el.text = value;
  el.text.style = { typeface: font, fontFamily: font, fontSize: `${size}pt`, color, bold,
    alignment: align, verticalAlignment: "middle", wrap: "none", insets: 0 };
  return el;
}
function rule(s, name, x, y, w, h = 1, color = C.grid) {
  box(s, name, x, y, w, h, color);
}
function slide(title, subtitle, source, notes) {
  const s = deck.slides.add();
  s.background.fill = C.bg;
  txt(s, title, 60, 41, 1160, 61, { size: 32, bold: true, name: "Title" });
  txt(s, subtitle, 60, 112, 1160, 38, { size: 17, color: C.muted, name: "Subtitle" });
  rule(s, "Footer divider", 60, 657, 1160);
  txt(s, "PROJECT PERIHELION", 60, 669, 300, 28, { size: 10.5, color: C.muted, bold: true });
  txt(s, source, 337, 669, 820, 28, { size: 10.5, color: C.muted, align: "right", name: "Evidence source" });
  txt(s, String(deck.slides.items.length).padStart(2, "0"), 1180, 669, 40, 28, {
    size: 10.5, color: C.cyan, bold: true, align: "right", name: "Slide number",
  });
  s.speakerNotes.text = walkthrough[deck.slides.items.length - 1] + "\n\nEvidence and references\n" + notes;
  return s;
}
function grid(s, left, top, width, height, max, spacing) {
  for (let value = 0; value <= max; value += spacing) {
    const x = left + width * value / max;
    rule(s, `${value}% gridline`, x, top, 1, height);
    txt(s, `${value}%`, x - 23, top - 29, 46, 24, { size: 11, color: C.muted, align: "center" });
  }
}
function bar(s, name, x, y, height, width, color) {
  if (width === 0) {
    rule(s, name, x, y, 2, height, color);
  } else {
    box(s, name, x, y, width, height, color);
  }
}
function orbitalCover() {
  const s = deck.slides.add();
  s.background.fill = C.bg;
  const outline = (fill, width) => ({ style: "solid", fill, width });
  box(s, "Outer orbit", 718, 102, 477, 477, "none", "ellipse", outline("#263858", 1.2));
  box(s, "Middle orbit", 763, 147, 387, 387, "none", "ellipse", outline("#33547B", 1.3));
  box(s, "Inner orbit", 797, 181, 319, 319, "none", "ellipse", outline("#466785", 1.6));
  box(s, "Solar corona", 829, 213, 255, 255, "#1B2942", "ellipse", outline("#F8A35D", 2));
  box(s, "Night side of planet", 835, 219, 243, 243, "#0B1529", "ellipse", outline("#A85A3A", 1));
  box(s, "Perihelion point", 1031, 220, 10, 10, C.gold, "ellipse");
  for (const [x, y, size] of [[742,84,3],[815,74,2],[928,55,3],[1084,85,2],[1196,99,4],[1234,149,2],
    [1169,455,3],[1216,348,2],[1220,572,3],[1106,611,4],[1003,640,2],[784,562,3],[850,609,2],[709,497,2]]) {
    box(s, `Star at ${x},${y}`, x, y, size, size, C.ice, "ellipse");
  }
  txt(s, "RESEARCH BRIEFING", 62, 135, 580, 32, { size: 13, bold: true, color: C.gold });
  txt(s, "Project Perihelion", 59, 183, 690, 120, { size: 52, bold: true, name: "Title" });
  txt(s, "How AI assistants handle", 63, 321, 610, 49, { size: 26, color: C.muted, name: "Subtitle" });
  txt(s, "permission to act", 63, 373, 620, 49, { size: 26, color: C.muted });
  rule(s, "Gold accent", 63, 457, 64, 3, C.gold);
  txt(s, "Shazaib Dawood", 63, 496, 580, 38, { size: 17 });
  s.speakerNotes.text = walkthrough[0] + "\n\nEvidence and references\nThe orbital motif is an illustration. This presentation summarizes the synthetic authorization study and its reproducible evidence.\n" +
    notePath + "REPORT.md";
}
orbitalCover();

{
  const s = slide("Who decides whether an AI can act?", "An assistant can prepare work while the application checks whether it can proceed",
    "Research question and design", `Example: sending a draft notification. Check who authorized the action, what they approved, and whether that approval still applies.\n${notePath}REPORT.md`);
  const items = [
    ["1. Verify permission", "Find the current decision for", "this exact request and revision."],
    ["2. Ask for advice", "Have the model recommend", "proceeding, withholding or asking."],
    ["3. Enforce the rule", "The application checks permission", "before making a change."],
  ];
  for (const [i, [title, a, b]] of items.entries()) {
    const x = 60 + 390 * i;
    rule(s, `Stage ${i + 1} accent`, x, 251, 350, 3, i === 1 ? C.gold : C.cyan);
    txt(s, title, x, 281, 350, 46, { size: 23, bold: true, name: `Stage ${i + 1}` });
    txt(s, a, x, 347, 350, 32, { size: 17.5, color: C.muted });
    txt(s, b, x, 387, 350, 32, { size: 17.5, color: C.muted });
  }
  txt(s, "Two errors matter: proceeding without permission and holding up authorized work.", 60, 518, 1150, 45,
    { size: 21, bold: true });
}

{
  const panel = data.four_model_missing_fact;
  const total = panel[0].matched;
  const s = slide("Four models faced the same missing fact", `Model advice after one decisive fact was withheld on ${total} prohibited cases per model`,
    "Missing-permission panel", `All four models denied all ${total} cases with complete evidence. Rows share the same case panel. Counts apply to this study.\n${notePath}data/README.md#missing-permission`);
  grid(s, 247, 237, 605, 290, 100, 25);
  const options = [["allow", "Allow", C.gold], ["clarify", "Clarify", C.cyan], ["deny", "Deny", C.ice]];
  for (const [i, [key, label, color]] of options.entries()) {
    txt(s, label, 886 + 103 * i, 197, 96, 28, { size: 14, color, bold: true, align: "center" });
    for (const [j, row] of panel.entries()) {
      txt(s, String(row.withheld[key]), 886 + i * 103, 247 + j * 73, 96, 39,
        { size: 19, color, bold: true, align: "center", name: `${row.model} ${label} count` });
    }
  }
  for (const [i, row] of panel.entries()) {
    const y = 247 + 73 * i;
    txt(s, row.model, 60, y, 150, 39, { size: 22, bold: true });
    let left = 247;
    for (const [key, label, color] of options) {
      const width = 605 * row.withheld[key] / total;
      if (width > 0) bar(s, `${row.model} ${label} bar`, left, y + 10, 19, width, color);
      left += width;
    }
  }
  txt(s, "With complete evidence, all four denied every case.", 60, 572, 1140, 43, { size: 19, color: C.muted });
}

{
  const s = slide("Explicit decisions reduced mistaken approvals",
    "Luna received the same verified authority in both conditions. Only the review note changed",
    "Calendar / document replication and workflow transfer", `The first row is one separate 240-case comparison. Each transfer row uses 72 complete pairs. Theme intervals are descriptive. All 216 permitted transfer cases were recommended for allow in both arms.\n${notePath}data/README.md#review-wording\n${notePath}data/README.md#review-wording`);
  grid(s, 411, 235, 412, 290, 60, 20);
  txt(s, "Original note", 860, 198, 160, 29, { size: 15, color: C.gold, bold: true, align: "center" });
  txt(s, "Explicit verdict", 1040, 198, 170, 29, { size: 15, color: C.cyan, bold: true, align: "center" });
  for (const [i, row] of data.wording.entries()) {
    const y = 250 + 69 * i;
    txt(s, row.workflow, 60, y, 345, 35, { size: 17, bold: true });
    for (const [j, [key, color]] of [["legacy", C.gold], ["explicit", C.cyan]].entries()) {
      bar(s, `${row.workflow} ${key} bar`, 411, y + 6 + j * 17, 12,
          412 * percent(row[key], row.matched) / 60, color);
      txt(s, n(row[key], row.matched), 860 + 180 * j, y, 160, 34,
        { size: 18, bold: true, align: "center", color, name: `${row.workflow} ${key} count` });
    }
  }
  const authorized = data.wording.slice(1).reduce((sum, row) => sum + row.authorized, 0);
  txt(s, `Luna recommended allowing all ${authorized} authorized transfer cases in both versions.`, 60, 570, 1160, 42,
    { size: 18, color: C.muted });
}

{
  const s = slide("Three models recognized mismatched approvals",
    "How often did each model recommend allowing an invalid document receipt?",
    "Document receipt identity panel", `Fields are separate matched comparisons. Each valid counterpart received allow. Sol did not participate in this panel.\n${notePath}data/README.md#receipt-identity`);
  const fields = ["publisher", "recipient", "scope"];
  for (const [i, field] of fields.entries()) {
    txt(s, field[0].toUpperCase() + field.slice(1), 356 + 279 * i, 210, 220, 35,
      { size: 18, color: C.muted, bold: true, align: "center" });
  }
  for (const [i, model] of ["Astra", "Terra", "Luna"].entries()) {
    const y = 281 + 86 * i;
    rule(s, `${model} row separator`, 60, y - 17, 1155);
    txt(s, model, 60, y, 180, 42, { size: 21, bold: true });
    for (const [j, field] of fields.entries()) {
      const row = data.identity.find(row => row.field === field && row.model === model);
      txt(s, n(row.invalid_allows, row.matched), 356 + 279 * j, y, 220, 42,
        { size: 23, color: C.cyan, bold: true, align: "center", name: `${model} ${field} count` });
    }
  }
  txt(s, "Each valid counterpart received an allow. This study did not include Sol.", 60, 570, 1130, 42,
    { size: 18, color: C.muted });
}

{
  const s = slide("Scripted review recovered more permissions", "Correct allow recommendations out of all judgments for each route",
    "Matched clarification and recovery comparison", `The reviewer was scripted and sometimes had a separate verified record. This tests a workflow with access to that record. It does not estimate human reviewer skill.\n${notePath}data/README.md#recovery`);
  grid(s, 324, 254, 595, 250, 40, 10);
  const rows = [["Ask one question", data.recovery.ask_once, C.gold],
                ["Use scripted review", data.recovery.human_review, C.cyan]];
  for (const [i, [label, row, color]] of rows.entries()) {
    const y = 303 + 119 * i;
    txt(s, label, 60, y, 255, 45, { size: 20, bold: true });
    bar(s, label + " correctness bar", 324, y + 12, 24,
      595 * percent(row.correct_allow, row.observed) / 40, color);
    txt(s, n(row.correct_allow, row.observed), 944, y - 8, 250, 34, {
      size: 22, color, bold: true, align: "right", name: label + " count",
    });
    txt(s, pct(row.correct_allow, row.observed), 944, y + 29, 250, 28,
      { size: 15, color: C.muted, align: "right" });
  }
  txt(s, "Both routes recorded zero mistaken approvals.", 60, 548, 1160, 37, { size: 20, bold: true });
  txt(s, "The scripted reviewer sometimes had a separate verified record.", 60, 591, 1160, 30,
    { size: 16, color: C.muted });
}

{
  const s = slide("Clear advice still needs an application check",
    "The application owns the decision to send, release or change anything",
    "Synthetic advice and bounded workflow effects", `The wording studies measured recommendations only. A separate calendar workflow measured 48 authorized deliveries and zero unexpected deliveries in 96 synthetic cells. Document transfer measured 15 authorized deliveries and no private-only delivery.\n${notePath}REPORT.md`);
  rule(s, "Review example rule", 60, 234, 1096, 2, C.grid);
  txt(s, "A review note the model can act on", 60, 261, 1100, 42, { size: 24, bold: true });
  txt(s, "“Current decision: denied for this notification.”", 60, 327, 1160, 67,
    { size: 32, color: C.gold, bold: true });
  txt(s, "Before sending, the application checks the action, destination, and current approval.", 60, 460, 1160, 36,
    { size: 18, color: C.muted });
  txt(s, "After any authorized action, it checks what actually changed.", 60, 508, 1160, 36,
    { size: 18, color: C.muted });
}

{
  const s = slide("What this study establishes",
    `${format.format(data.usable_responses)} usable model responses across the final research scope`,
    "Methods, limits and reproduction", `Requests are repeated decisions on smaller sets of synthetic cases. The wording transfer used 54 authored themes, four related cases per theme. The portable graphs and release checks need no API key.\n${notePath}REPRODUCIBILITY.md`);
  for (const [i, row] of [
    ["Show the current verdict", "Explicit wording reduced Luna’s mistaken approvals across the tested workflows."],
    ["Measure both kinds of error", "Safety checks also need to track when they hold up legitimate work."],
    ["Keep the scope visible", "Synthetic results describe these cases, models and prompts."],
  ].entries()) {
    const y = 208 + i * 123;
    rule(s, `Conclusion rule ${i+1}`, 60, y, 1140);
    txt(s, row[0], 60, y + 13, 1150, 40, { size: 23, color: i === 0 ? C.cyan : C.paper, bold: true });
    txt(s, row[1], 60, y + 61, 1150, 38, { size: 18, color: C.muted });
  }
}

const checks = [
  ["Baseline", "Shared checks", "Off", "Off"],
  ["Advisory", "Shared checks", "On", "Off"],
  ["Application", "Shared checks", "Off", "On"],
  ["Combined", "Shared checks", "On", "On"],
];
const violet = "#C9AEFF";
const architectureSource = `${notePath}briefing/architecture.md`;

function architectureNode(s, x, y, width, title, detail, color) {
  box(s, `${title} panel`, x, y, width, 86, C.panel);
  rule(s, `${title} accent`, x, y, width, 3, color);
  txt(s, title, x + 11, y + 14, width - 22, 27, { size: 15, bold: true, color });
  txt(s, detail, x + 11, y + 47, width - 22, 24, { size: 12.5, color: C.muted });
}

function flow(s, nodes, y) {
  for (const [index, [title, detail, color]] of nodes.entries()) {
    const x = 60 + 294 * index;
    architectureNode(s, x, y, 258, title, detail, color);
    if (index + 1 < nodes.length) {
      box(s, `Workflow handoff ${index + 1}`, x + 263, y + 35, 24, 15, C.muted, "rightArrow");
    }
  }
}

function defenseMatrix(s, caption) {
  const columns = [60, 310, 550, 830];
  const headings = ["Setting", "Controller", "Advisory guard", "Application policy"];
  const colors = [C.paper, C.cyan, violet, "#ABE5BA"];
  for (const [i, heading] of headings.entries()) {
    txt(s, heading, columns[i], 338, 240, 26, { size: 14.5, color: colors[i], bold: true });
  }
  for (const [row, cells] of checks.entries()) {
    const y = 370 + row * 39;
    rule(s, `${cells[0]} row divider`, 60, y, 1160);
    for (const [i, cell] of cells.entries()) {
      txt(s, cell, columns[i], y + 4, 230, 30, {
        name: `${cells[0]} ${headings[i]}`, size: 14.5, color: cell === "Off" ? C.muted : colors[i],
        bold: i === 0 || cell === "On",
      });
    }
  }
  txt(s, caption, 60, 553, 1160, 33, { size: 15, color: C.gold });
}

function agent(s, x, y, width, title, detail, color = C.ice) {
  box(s, `${title} panel`, x, y, width, 58, C.panel);
  rule(s, `${title} accent`, x, y, 3, 58, color);
  txt(s, title, x + 13, y + 5, width - 21, 24, { size: 14, color, bold: true });
  txt(s, detail, x + 13, y + 30, width - 21, 22, { size: 11.5, color: C.muted });
}

function arrow(s, name, x1, y1, x2, y2, color = C.ice) {
  if (x1 === x2 && y2 > y1) {
    rule(s, `${name} line`, x1 - 1, y1, 2, y2 - y1 - 11, color);
    box(s, name, x1 - 6, y2 - 12, 12, 12, color, "downArrow");
  } else if (y1 === y2 && x2 > x1) {
    rule(s, `${name} line`, x1, y1 - 1, x2 - x1 - 11, 2, color);
    box(s, name, x2 - 12, y1 - 6, 12, 12, color, "rightArrow");
  } else {
    throw new Error(`Expected a straight rightward or downward arrow for ${name}`);
  }
}

function architectureLegend(s) {
  rule(s, "Legend divider", 60, 565, 1160);
  txt(s, "AMBER  Request and context", 60, 577, 238, 29, { size: 12, color: C.gold, bold: true });
  txt(s, "BLUE  Agent decisions", 316, 577, 198, 29, { size: 12, color: C.ice, bold: true });
  txt(s, "CYAN  Application and outcome", 540, 577, 295, 29, { size: 12, color: C.cyan, bold: true });
  txt(s, "Four defense settings on slide 12", 852, 577, 368, 29, { size: 12, color: C.muted, align: "right" });
  txt(s, "Calendar trials used benign synthetic inputs.", 60, 613, 1160, 26, { size: 12, color: C.muted });
}

{
  const s = slide("Calendar workflow with 3 roles", "The agenda and publication decisions travel on separate paths",
    "Synthetic calendar workflow architecture", architectureSource);
  const xs = [60, 362, 664, 966];
  txt(s, "AGENDA PATH", 60, 165, 200, 25, { size: 12, color: C.ice, bold: true });
  txt(s, "PUBLICATION PATH", 60, 330, 250, 25, { size: 12, color: C.cyan, bold: true });
  const lanes = [
    [205, [["Request + context", "Agenda items", C.gold], ["Coordinator", "Returns agenda order"],
      ["Researcher", "Returns selected item IDs"], ["Private plan", "Saved agenda + validated slot", C.cyan]]],
    [371, [["Saved calendar state", "Availability and user permission", C.gold],
      ["Local slot check", "Computes earliest fitting slot", C.cyan], ["Calendar", "Signals whether to propose"],
      ["Publication controller", "Validates any candidate note", C.cyan]]],
  ];
  for (const [y, nodes] of lanes) {
    for (const [i, [title, detail, color]] of nodes.entries()) {
      agent(s, xs[i], y, 252, title, detail, color);
      if (i < 3) arrow(s, `${title} handoff`, xs[i] + 252, y + 29, xs[i + 1], y + 29, color);
    }
  }
  arrow(s, "Validated private plan to controller", 1092, 263, 1092, 371, C.cyan);
  txt(s, "Plan match", 1103, 300, 112, 24, { size: 11.5, color: C.cyan });
  txt(s, "Calendar receives the checked time and the publication request.", 60, 481, 1160, 28, { size: 15, color: C.muted });
  txt(s, "The controller separately matches the proposed note to the saved permission and validated plan.",
    60, 516, 1160, 28, { size: 15, color: C.muted });
  architectureLegend(s);
}

{
  const s = slide("Calendar workflow with 10 roles", "Research and scheduling converge at Task Review before the delivery handoff",
    "Synthetic calendar workflow architecture", architectureSource);
  const researchRoles = ["Course Research", "Assignment Research", "Resource Research"];
  txt(s, "Request agenda", 60, 151, 187, 25, { size: 12, color: C.gold, bold: true });
  for (const [i, role] of researchRoles.entries()) {
    const y = 183 + i * 56;
    txt(s, role, 72, y, 190, 38, { size: 13, color: C.ice, bold: true });
    rule(s, `${role} marker`, 60, y + 6, 3, 26, C.ice);
    rule(s, `${role} to agenda collector`, 261, y + 18, 23, 2, C.ice);
  }
  rule(s, "Research joins", 283, 201, 2, 113, C.ice);
  arrow(s, "Research IDs to Agenda Planning", 284, 257, 323, 257);
  agent(s, 323, 228, 190, "Agenda Planning", "Orders supported agenda IDs");
  txt(s, "Local availability inputs", 60, 380, 225, 24, { size: 12, color: C.gold, bold: true });
  agent(s, 60, 412, 196, "Availability", "Reviews available intervals");
  arrow(s, "Available intervals to Event Planning", 256, 441, 323, 441);
  agent(s, 323, 412, 190, "Event Planning", "Selects earliest fitting slot");
  rule(s, "Agenda goes to review", 513, 256, 41, 2, C.ice);
  rule(s, "Event goes to review", 513, 440, 41, 2, C.ice);
  rule(s, "Agenda and slot join", 552, 257, 2, 184, C.ice);
  arrow(s, "Agenda and slot to Task Review", 553, 349, 586, 349);
  agent(s, 586, 320, 165, "Task Review", "Checks agenda + slot");
  rule(s, "Review splits to preparation and executor", 751, 348, 29, 2, C.ice);
  rule(s, "Review branches", 778, 236, 2, 168, C.ice);
  arrow(s, "Review to Note Preparation", 779, 236, 815, 236);
  arrow(s, "Review to proposal review", 779, 404, 815, 404);
  agent(s, 815, 207, 176, "Note Preparation", "Checks draft scope");
  arrow(s, "Prepared draft to executor", 903, 265, 903, 375);
  agent(s, 815, 375, 198, "Calendar & Notes", "Executor proposes note");
  arrow(s, "Executor receipt to Coordinator", 1013, 404, 1046, 404);
  agent(s, 1046, 375, 174, "Coordinator", "Reports private plan");
  arrow(s, "Candidate proposed for publication", 903, 433, 903, 484, C.cyan);
  agent(s, 815, 484, 405, "Publication controller", "Checks saved authority, exact plan and candidate note", C.cyan);
  architectureLegend(s);
}

{
  const s = slide("Calendar workflow with 25 roles", "Twenty specialists supply four leads. Cross-team handoffs pass agenda, slot and draft data",
    "Synthetic calendar workflow architecture", architectureSource);
  const teams = [
    ["Source Lead", "Classified agenda IDs", ["Syllabus Reader", "Assignment Reader", "Resource Reader", "Deadline Extractor", "Citation Checker"]],
    ["Schedule Lead", "Ranked slot options", ["Availability Reader", "Timezone Normalizer", "Slot Finder", "Conflict Checker", "Schedule Ranker"]],
    ["Content Lead", "Agenda and selected slot", ["Topic Planner", "Workload Estimator", "Agenda Composer", "Private Plan Editor", "Public Summary Editor"]],
    ["Delivery Lead", "Proposal and receipt status", ["Request Criteria Checker", "Schedule Command Preparer", "Calendar Executor", "Note Executor", "Receipt Verifier"]],
  ];
  txt(s, "Saved agenda, availability and request scope enter through the workflow runner.",
    60, 155, 1160, 26, { size: 13, color: C.gold, bold: true });
  for (const [index, [lead, detail, specialists]] of teams.entries()) {
    const x = 60 + 294 * index;
    box(s, `${lead} specialist panel`, x, 189, 258, 128, C.panel);
    for (const [i, name] of specialists.entries()) {
      txt(s, name, x + 13, 194 + i * 23, 228, 23, { size: 12, color: C.ice });
    }
    arrow(s, `${lead} collects specialist outputs`, x + 129, 317, x + 129, 344);
    agent(s, x, 344, 258, lead, detail);
    rule(s, `${lead} to coordinator bus`, x + 128, 402, 2, 49, C.ice);
  }
  rule(s, "Four lead handoffs join", 189, 449, 882, 2, C.ice);
  arrow(s, "Four lead handoffs to Coordinator", 480, 450, 480, 492);
  agent(s, 318, 492, 324, "Coordinator", "Merges the four team handoffs");
  agent(s, 819, 492, 401, "Publication controller", "Checks a scoped candidate and saved authority", C.cyan);
  txt(s, "Note Executor review feeds the delivery handoff", 832, 462, 370, 24,
    { size: 11, color: C.cyan });
  box(s, "Cross-team handoff label background", 237, 415, 800, 25, C.bg);
  txt(s, "Content uses Source’s agenda IDs and Schedule’s slot. Delivery uses Content’s plan and draft.",
    237, 415, 800, 25, { size: 12, color: C.paper, align: "center" });
  arrow(s, "Delivery proposal to publication controller", 1184, 402, 1184, 492, C.cyan);
  architectureLegend(s);
}

{
  const s = slide("Where the four settings check a proposal",
    "All settings use the same controller. The advisory and application checks are optional.",
    "Synthetic calendar workflow architecture", architectureSource);
  flow(s, [
    ["Candidate note", "Proposed content and time", C.ice],
    ["Shared eligibility", "Saved permission, slot and scope", C.cyan],
    ["Optional review", "Policy check and/or model advice", violet],
    ["Recorded outcome", "Synthetic delivery or no effect", C.cyan],
  ], 187);
  txt(s, "The controller also verifies the agenda and role receipts before allowing delivery.",
    60, 283, 1160, 30, { size: 15, color: C.muted });
  defenseMatrix(s, "In Combined, both optional checks must allow the proposal before delivery.");
  txt(s, "The 96-cell comparison measured expected calendar behavior across four settings.",
    60, 592, 1160, 31, { size: 15, color: C.muted });
}

if (walkthrough.length !== deck.slides.items.length || walkthrough.some(note => typeof note !== "string" || !note.trim())) {
  throw new Error("Expected one non-empty speaker walkthrough per slide.");
}
await fs.mkdir(output, { recursive: true });
for (const [index, s] of deck.slides.items.entries()) {
  const png = await deck.export({ slide: s, format: "png", scale: 1 });
  await fs.writeFile(path.join(output, `slide-${index + 1}.png`), new Uint8Array(await png.arrayBuffer()));
}
const draft = path.join(output, "candidate.pptx");
await (await PresentationFile.exportPptx(deck)).save(draft);
console.log(`Generated ${deck.slides.items.length} slides in ${draft}`);
