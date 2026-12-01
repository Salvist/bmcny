/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS test harness for the browser TypeScript modules. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const ts = require("typescript");

// Load the same client-side model the scheduling screens use.
require.extensions[".ts"] = (module, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  module._compile(outputText, filename);
};
const { bulletin, emptyDemo, restoreDemo } = require("../src/lib/model/bulletin.ts");
const { assignments, scheduleData } = require("../src/lib/model/schedule-data.ts");
const { publish, rosterStatus, warnings } = require("../src/lib/model/publishing.ts");
const { rosterKey } = require("../src/lib/model/roster.ts");
const { switchMember } = require("../src/lib/model/state.ts");

const data = bulletin(new Date("2026-11-24T17:00:00Z"));
const published = demo => scheduleData(data, demo.scheduling).rosters;
const reload = demo => restoreDemo(JSON.parse(JSON.stringify(demo)));

test("first Sunday has two independent assignments, followed by an off-duty PAW and AVL roster", () => {
  const demo = emptyDemo();
  const rosters = published(demo);
  const shifts = assignments(rosters, "alex");
  const [zoom, music] = shifts;
  assert.deepEqual([zoom.arrival, music.arrival], [585, 915]);
  assert.equal(zoom.date, music.date);
  assert.deepEqual(shifts.filter(s => s.category === "PAW and AVL").map(s => s.title), ["Keyboard"]);
  assert.deepEqual(rosters[music.rosterId].duties.map(d => d.member), ["alex", "maya"]);
  const nextMusic = Object.values(rosters).find(r => r.department === "PAW and AVL" && r.gathering.date > music.date);
  assert.ok(nextMusic);
  assert.ok(!shifts.some(s => s.rosterId === rosterKey("PAW and AVL", nextMusic.gathering)));
  const updated = publish(publish(demo, rosters[zoom.rosterId], rosters, false), rosters[music.rosterId], rosters, false);
  updated.shifts[music.id] = "Confirmed";
  assert.equal(updated.shifts[zoom.id], undefined);
});

test("draft replacement stays private until publication and clears the prior response after reload", () => {
  let demo = emptyDemo();
  const rosters = published(demo);
  const music = assignments(rosters, "alex").find(s => s.category === "PAW and AVL");
  demo.shifts[music.id] = "Coverage requested";
  demo = switchMember(demo, "jo", true);
  const draft = structuredClone(rosters[music.rosterId]);
  draft.duties[0].member = "sam";
  draft.crewNote = "Meet on stage.\nBring your music.";
  demo.scheduling.drafts[music.rosterId] = draft;
  demo = reload(demo);
  assert.equal(published(demo)[music.rosterId].duties[0].member, "alex");
  assert.equal(assignments(published(demo), "maya").find(s => s.rosterId === music.rosterId).text, music.text);
  assert.equal(demo.shifts[music.id], "Coverage requested");
  demo = reload(publish(demo, draft, published(demo), false));
  assert.equal(demo.scheduling.drafts[music.rosterId], undefined);
  assert.equal(demo.shifts[music.id], undefined);
  assert.ok(!assignments(published(demo), "alex").some(s => s.id === music.id));
  for (const member of ["sam", "maya"]) {
    const shift = assignments(published(demo), member).find(s => s.rosterId === music.rosterId);
    assert.deepEqual([shift.arrival, shift.finish, shift.text], [draft.meetingTime, draft.finishTime, draft.crewNote]);
  }
});

test("crew note edits preserve responses and changes to either crew time clear them", () => {
  const demo = emptyDemo();
  const rosters = published(demo);
  const roster = Object.values(rosters).find(r => r.department === "PAW and AVL");
  const [first, second] = roster.duties;
  demo.shifts[first.id] = "Confirmed";
  demo.shifts[second.id] = "Coverage requested";
  assert.deepEqual(publish(demo, { ...roster, crewNote: "New note" }, rosters, false).shifts, demo.shifts);
  for (const field of ["meetingTime", "finishTime"]) {
    const updated = publish(demo, { ...roster, [field]: roster[field] + 1 }, rosters, false);
    assert.deepEqual(updated.shifts, {});
  }
});

test("overlaps use full serving intervals and availability follows the volunteer", () => {
  let demo = emptyDemo();
  const rosters = published(demo);
  const [zoom, music] = assignments(rosters, "alex");
  const draft = structuredClone(rosters[zoom.rosterId]);
  assert.deepEqual(warnings(draft, rosters, demo), []);
  draft.finishTime = music.arrival;
  assert.deepEqual(warnings(draft, rosters, demo), []);
  draft.finishTime++;
  demo.unavailable = [music.date];
  demo = switchMember(demo, "jo", true);
  assert.deepEqual(demo.unavailable, []);
  const alerts = warnings(draft, rosters, demo);
  assert.ok(alerts.some(s => s.includes("Keyboard") && s.includes("3:15 PM")));
  assert.ok(alerts.some(s => s.includes("unavailable")));
  assert.equal(publish(demo, draft, rosters, false), demo);
  assert.equal(published(publish(demo, draft, rosters, true))[zoom.rosterId].finishTime, 916);
});

test("member data survives a reload and preview persona changes", () => {
  const alex = emptyDemo();
  const assignment = assignments(published(alex), "alex")[0];
  const lunch = data.events.find(event => event.title === "Community Lunch");
  alex.shifts[assignment.id] = "Confirmed";
  alex.saved[data.worship.id] = data.worship;
  alex.registrations[lunch.id] = { item: lunch, person: { name: "Alex", email: "alex@example.com" } };
  alex.unavailable = [data.today];

  const demo = switchMember(reload(switchMember(alex, "sam", false)), "alex", false);
  for (const field of ["saved", "shifts", "registrations", "unavailable"]) {
    assert.deepEqual(demo[field], alex[field]);
  }
});

test("roster status follows drafts, publication and empty departments", () => {
  let demo = emptyDemo();
  const rosters = published(demo);
  const sunday = Object.values(rosters).find(r => r.department === "PAW and AVL");
  assert.equal(rosterStatus("PAW and AVL", sunday.gathering, rosters, demo), "Published");
  assert.equal(rosterStatus("Content", sunday.gathering, rosters, demo), "Not scheduled");
  const key = rosterKey("PAW and AVL", sunday.gathering);
  demo = { ...demo, scheduling: { ...demo.scheduling, drafts: { [key]: sunday } } };
  assert.equal(rosterStatus("PAW and AVL", sunday.gathering, rosters, demo), "Draft");
});

test("Zoom roster is still available during Sunday worship in New York", () => {
  const during = bulletin(new Date("2026-11-29T15:20:00Z"));
  assert.ok(assignments(scheduleData(during, emptyDemo().scheduling).rosters, "alex")
    .some(s => s.date === during.today && s.title === "Zoom operator" && s.finish > during.minute));
});

test("rosters list every weekly service in the 14-day window, including earlier today", () => {
  const { gatherings } = scheduleData(data, emptyDemo().scheduling);
  const week = gatherings.filter(g => g.date < "2026-12-01");
  assert.equal(week.length, 11);
  assert.equal(gatherings.length, 22);
  assert.equal(gatherings.at(-1).date, "2026-12-07");
  assert.deepEqual(week.filter(g => g.title === "Morning Prayer").map(g => [g.date, g.minutes]),
    ["11-24", "11-25", "11-26", "11-27", "11-28", "11-30"].map(day => ["2026-" + day, 330]));
  assert.deepEqual(week.filter(g => g.date === "2026-11-26").map(g => [g.title, g.minutes]), [
    ["Morning Prayer", 330], ["Worship From Home", 1200],
  ]);
  assert.deepEqual(week.filter(g => g.date === "2026-11-29").map(g => [g.id, g.title, g.minutes]), [
    ["online-2026-11-29", "Sunday Service Online", 600],
    ["worship-2026-11-29", "Sunday Service On-site", 960],
    ["kids-2026-11-29", "Kids Church", 960],
    ["youth-2026-11-29", "BMC Youth", 960],
  ]);
  assert.equal(data.services.length, 6);
  assert.equal(data.services.find(g => g.title === "Morning Prayer").date, "2026-11-25");
});

test("saved rosters retain duties and upcoming event choices after reload", () => {
  const demo = emptyDemo();
  const sunday = data.worship;
  const sundayKey = rosterKey("PAW and AVL", sunday);
  const sundayRoster = published(demo)[sundayKey];
  const duties = sundayRoster.duties.slice(0, 1);
  demo.scheduling.published[sundayKey] = {
    ...sundayRoster, gathering: { ...sunday, title: "Sunday Worship" }, duties,
  };
  const event = data.events.find(g => g.title === "Community Lunch");
  const eventKey = rosterKey("Content", event);
  demo.scheduling.drafts[eventKey] = {
    department: "Content", gathering: event, meetingTime: 705, finishTime: 780, crewNote: "", duties: [],
  };
  const legacyEvent = data.events.find(g => g.title === "Newcomers’ Welcome");
  const legacyKey = rosterKey("Content", legacyEvent);
  demo.scheduling.published[legacyKey] = { department: "Content", gathering: legacyEvent, duties: [] };
  demo.scheduling.drafts[legacyKey] = demo.scheduling.published[legacyKey];
  const restored = reload(demo);
  const { rosters, gatherings } = scheduleData(data, restored.scheduling);
  assert.deepEqual(rosters[sundayKey].duties, duties);
  assert.equal(gatherings.find(g => g.id === sunday.id).title, "Sunday Service On-site");
  assert.deepEqual(gatherings.filter(g => g.kind === "Event"), [event]);
  assert.ok(restored.scheduling.drafts[eventKey]);
  assert.equal(restored.scheduling.published[legacyKey], undefined);
  assert.equal(restored.scheduling.drafts[legacyKey], undefined);
});

test("Sunday service times follow New York local time across daylight saving", () => {
  const before = bulletin(new Date("2026-10-25T14:01:00Z"));
  const after = bulletin(new Date("2026-11-01T15:01:00Z"));
  for (const bulletinData of [before, after]) {
    assert.equal(bulletinData.minute, 601);
    const { gatherings } = scheduleData(bulletinData, emptyDemo().scheduling);
    assert.deepEqual(gatherings.filter(g => g.date === bulletinData.today).map(g => g.minutes), [600, 960, 960, 960]);
  }
});
