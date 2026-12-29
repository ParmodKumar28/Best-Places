import assert from "node:assert/strict";
import { test } from "node:test";
import { buildHours, parseHours, simpleHours, status } from "#/lib/hours.js";
import { localTime, phaseAt } from "#/lib/time.js";

const at = (day, h, m = 0) => ({ day, minutes: h * 60 + m });

test("open, closed and next opening", () => {
  const h = "Mo-Fr 09:00-18:00; Sa 10:00-14:00; Su off";
  assert.equal(status(h, at(0, 9)).label, "Open until 18:00");
  assert.equal(status(h, at(0, 18)).label, "Opens tomorrow 09:00");
  assert.equal(status(h, at(5, 9)).label, "Opens 10:00");
  assert.equal(status(h, at(5, 15)).label, "Opens Monday 09:00");
});

test("late closing carries into the next day", () => {
  assert.equal(status("Fr-Sa 18:00-02:00", at(6, 1)).label, "Open until 02:00");
  assert.equal(status("Fr-Sa 18:00-02:00", at(6, 3)).state, "closed");
  assert.equal(status("Fr-Sa 18:00-02:00", at(4, 1)).state, "closed");
  assert.equal(status("18:00-24:00", at(2, 23, 59)).label, "Open until 00:00");
});

test("other common spellings", () => {
  assert.equal(status("24/7", at(3, 4)).label, "Open 24 hours");
  assert.equal(status("Mo-Su,PH 10:00-13:00, 15:00-20:00", at(3, 14)).label, "Opens 15:00");
  assert.equal(status("Mo-Th 10:00-20:00, Fr 10:00-22:00", at(4, 21)).label, "Open until 22:00");
  assert.equal(status("Sa-Mo 10:00-20:00", at(6, 12)).state, "open");
  assert.equal(status("Mo-Su 10:00-20:00; PH off", at(1, 12)).state, "open");
  assert.equal(status("off", at(1, 12)).label, "Closed");
});

test("unusual hours are never guessed", () => {
  for (const h of [
    "sunrise-sunset",
    "10:00+",
    "Mo-Fr by appointment",
    "Jan-Mar 10:00-12:00",
    "PH off",
    "",
    undefined,
  ]) {
    assert.equal(parseHours(h), null, String(h));
    assert.equal(status(h, at(1, 12)).state, "unknown");
  }
});

test("time zones", () => {
  const noon = new Date("2026-12-29T19:00:00Z"); // a Tuesday
  assert.deepEqual(localTime(noon, "Asia/Kolkata"), at(2, 0, 30));
  assert.deepEqual(localTime(noon, "America/Mexico_City"), at(1, 13));
});

test("form hours survive a round trip", () => {
  const text = buildHours({ days: ["Sa", "Mo"], from: "10:00", to: "21:30" });
  assert.equal(text, "Mo,Sa 10:00-21:30");
  assert.deepEqual(simpleHours(text), { days: ["Mo", "Sa"], from: "10:00", to: "21:30" });
  assert.equal(simpleHours("Mo 10:00-12:00; Tu 11:00-12:00"), null);
});

test("the sky follows the real sunrise and sunset", () => {
  const winter = { sunrise: 434, sunset: 1062 }; // 07:14 and 17:42
  const phases = [300, 440, 720, 1040, 1200].map((minutes) => phaseAt(minutes, winter));
  assert.deepEqual(phases, ["night", "dawn", "day", "dusk", "night"]);
});
