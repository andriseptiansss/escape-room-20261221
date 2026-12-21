// The Clockmaker's Study: a one-room escape game.
// Chain: clock clue -> drawer dial (742) -> brass key -> cabinet ->
// screwdriver -> vent -> silver key + note -> calendar year on the
// keypad (1936) -> silver key in the door -> out. Eight minutes.
import { drawRoom } from "./render.js";
import { sfx, setSound, soundOn } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const msgEl = document.getElementById("message");
const timerEl = document.getElementById("timer");
const invEl = document.getElementById("inventory");
const locksEl = document.getElementById("locks");
const overlay = document.getElementById("overlay");
const panelTitle = document.getElementById("panelTitle");
const panelText = document.getElementById("panelText");
const panelBody = document.getElementById("panelBody");
const hoverLabel = document.getElementById("hoverLabel");

const ITEMS = {
  brassKey: { name: "Brass key", icon: "🗝️" },
  screwdriver: { name: "Screwdriver", icon: "🪛" },
  silverKey: { name: "Silver key", icon: "🔑" },
  note: { name: "Torn note", icon: "📄" },
};
const DRAWER_CODE = [7, 4, 2];
const DOOR_CODE = "1936";
const START_SECONDS = 8 * 60;

let s;
function freshState() {
  return {
    seconds: START_SECONDS, running: true, escaped: false, lost: false,
    dial: [0, 0, 0], drawerOpen: false, cabinetOpen: false, ventOpen: false,
    hasBrassKey: false, hasScrewdriver: false, hasSilverKey: false, hasNote: false,
    codeOk: false, inventory: [], selected: null, hints: 0, moves: 0,
  };
}
s = freshState();

const HOTSPOTS = [
  { id: "clock", label: "Stopped clock", x: 368, y: 66, w: 160, h: 180 },
  { id: "painting", label: "Painting", x: 556, y: 68, w: 258, h: 200 },
  { id: "calendar", label: "Calendar", x: 852, y: 72, w: 124, h: 160 },
  { id: "window", label: "Window", x: 80, y: 60, w: 208, h: 280 },
  { id: "vent", label: "Vent", x: 326, y: 282, w: 112, h: 82 },
  { id: "shelf", label: "Bookshelf", x: 66, y: 312, w: 234, h: 264 },
  { id: "drawer", label: "Desk drawer — dial lock", x: 542, y: 472, w: 202, h: 90 },
  { id: "desk", label: "Desk", x: 396, y: 306, w: 478, h: 140 },
  { id: "cabinet", label: "Cabinet — brass lock", x: 890, y: 366, w: 140, h: 212 },
  { id: "keypad", label: "Door keypad", x: 1162, y: 276, w: 56, h: 86 },
  { id: "door", label: "Locked door", x: 1058, y: 134, w: 180, h: 444 },
  { id: "plant", label: "Plant", x: 300, y: 430, w: 92, h: 168 },
];
let hover = null;

function say(text) { msgEl.textContent = text; }
function fmt(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function renderInventory() {
  invEl.innerHTML = "";
  for (let i = 0; i < 4; i++) {
    const id = s.inventory[i];
    const slot = document.createElement("div");
    slot.className = "slot" + (id ? " item" : "") + (id && s.selected === id ? " selected" : "");
    if (id) {
      slot.innerHTML = `<span class="icon">${ITEMS[id].icon}</span><span>${i + 1}. ${ITEMS[id].name}</span>`;
      slot.title = `Select the ${ITEMS[id].name.toLowerCase()}, then click where to use it`;
      slot.addEventListener("click", () => selectItem(id));
    } else {
      slot.textContent = "empty";
    }
    invEl.appendChild(slot);
  }
  const done = (b) => (b ? "✓" : "·");
  locksEl.textContent =
    `Locks: drawer ${done(s.drawerOpen)} cabinet ${done(s.cabinetOpen)} door ${done(s.escaped)}` +
    (s.codeOk && !s.escaped ? " (keypad green, still needs a key)" : "");
}

function selectItem(id) {
  if (id === "note") { showNote(); return; }
  s.selected = s.selected === id ? null : id;
  sfx.click();
  say(s.selected
    ? `${ITEMS[id].name} in hand. Now click where it goes.`
    : "Put it back in your pocket.");
  renderInventory();
}

function gain(id, text) {
  s.inventory.push(id);
  if (id === "brassKey") s.hasBrassKey = true;
  if (id === "screwdriver") s.hasScrewdriver = true;
  if (id === "silverKey") { s.hasSilverKey = true; s.hasNote = true; s.inventory.push("note"); }
  sfx.pick();
  say(text);
  renderInventory();
}

function openPanel(title, text) {
  panelTitle.textContent = title;
  panelText.textContent = text;
  panelBody.innerHTML = "";
  overlay.hidden = false;
}
function closePanel() { overlay.hidden = true; }
document.getElementById("panelClose").addEventListener("click", closePanel);
overlay.addEventListener("click", (e) => { if (e.target === overlay) closePanel(); });

function showNote() {
  openPanel("Torn note", "Pencilled in a hurry, tucked behind the vent cover:");
  panelBody.innerHTML =
    `<div class="note">“If you're reading this, the vent worked. ` +
    `Door code is the year on the calendar. It was hanging there the whole time. ` +
    `Keypad first, then the silver key. — M.”</div>`;
}

function showDial() {
  openPanel("Drawer dial lock",
    "Three brass wheels. Somewhere in this room, a time is written down twice.");
  const row = document.createElement("div");
  row.className = "dialRow";
  const cells = [];
  for (let i = 0; i < 3; i++) {
    const col = document.createElement("div");
    col.className = "dial";
    const up = document.createElement("button"); up.textContent = "▲";
    const cell = document.createElement("div"); cell.className = "digit"; cell.textContent = s.dial[i];
    const down = document.createElement("button"); down.textContent = "▼";
    up.addEventListener("click", () => turn(i, 1, cells));
    down.addEventListener("click", () => turn(i, -1, cells));
    col.append(up, cell, down);
    row.appendChild(col);
    cells.push(cell);
  }
  panelBody.appendChild(row);
}
function turn(i, delta, cells) {
  s.dial[i] = (s.dial[i] + delta + 10) % 10;
  cells[i].textContent = s.dial[i];
  sfx.tick();
  if (s.dial.join("") === DRAWER_CODE.join("")) {
    cells.forEach((c) => c.classList.add("ok"));
    s.drawerOpen = true;
    sfx.unlock();
    setTimeout(() => {
      closePanel();
      say("Click. The drawer slides open. A brass key is lying inside — take it.");
      renderInventory();
    }, 450);
  }
}

function showKeypad() {
  let entry = "";
  openPanel("Door keypad", "Four digits. The note said the answer was hanging on the wall.");
  const digits = document.createElement("div");
  digits.className = "digits";
  const cells = [];
  for (let i = 0; i < 4; i++) {
    const d = document.createElement("div");
    d.className = "digit"; d.textContent = "–";
    digits.appendChild(d); cells.push(d);
  }
  const pad = document.createElement("div");
  pad.className = "pad";
  const press = (k) => {
    if (k === "C") entry = "";
    else if (entry.length < 4) entry += k;
    sfx.tick();
    cells.forEach((c, i) => { c.textContent = entry[i] ?? "–"; c.classList.remove("ok"); });
    if (entry.length === 4) {
      if (entry === DOOR_CODE) {
        s.codeOk = true;
        cells.forEach((c) => c.classList.add("ok"));
        sfx.unlock();
        setTimeout(() => {
          closePanel();
          say(s.hasSilverKey
            ? "Keypad's green. Now the silver key in the door handle."
            : "Keypad's green, but the handle still wants a real key. Something silver, maybe.");
          renderInventory();
        }, 450);
      } else {
        sfx.wrong();
        panelText.textContent = "Red flash. Wrong year. Think about what's hanging on the wall.";
        entry = "";
        setTimeout(() => cells.forEach((c) => { c.textContent = "–"; }), 500);
      }
    }
  };
  for (const k of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"]) {
    const b = document.createElement("button");
    b.textContent = k;
    b.addEventListener("click", () => press(k === "⌫" ? "C" : k));
    pad.appendChild(b);
  }
  panelBody.append(digits, pad);
}

function endGame(won) {
  s.running = false;
  if (won) {
    s.escaped = true;
    sfx.win();
    openPanel("You're out!",
      `Escaped with ${fmt(s.seconds)} to spare, ${s.moves} clicks and ${s.hints} hint${s.hints === 1 ? "" : "s"}. ` +
      `The clockmaker owes you an explanation.`);
  } else {
    s.lost = true;
    sfx.lose();
    openPanel("Time's up",
      "The lamp gutters out and the study goes dark. Somewhere, a clock starts ticking again. Try once more?");
  }
  const again = document.createElement("button");
  again.textContent = "Play again (R)";
  again.addEventListener("click", restart);
  panelBody.appendChild(again);
  document.getElementById("panelClose").textContent = "Look at the room";
  renderInventory();
}

const HINTS = [
  () => "The clock stopped at 7:42, and the painting's caption says the same thing in words. Three digits, drawer dial.",
  () => s.hasBrassKey ? "Brass key, brass lock. The cabinet on the right." : "Open the drawer first: dial 7-4-2, then click the drawer again to take what's inside.",
  () => s.hasScrewdriver ? "That vent cover is only held by four screws. Select the screwdriver, click the vent." : "The cabinet holds a tool. Brass key in hand, click the cabinet.",
  () => s.hasSilverKey ? "Read the torn note in your inventory. Then the keypad, then the silver key." : "Vent open? Click it again and take what's hidden inside.",
  () => "Keypad code is the year on the calendar: 1936. Then select the silver key and click the door.",
];
function hint() {
  if (!s.running) return;
  const stage = !s.drawerOpen ? 0 : !s.cabinetOpen ? 1 : !s.ventOpen ? 2 : !s.codeOk ? 3 : 4;
  s.hints++;
  s.seconds = Math.max(1, s.seconds - 30);
  say("Hint: " + HINTS[stage]());
}

function clickSpot(id) {
  if (!s.running || !overlay.hidden) return;
  s.moves++;
  const sel = s.selected;
  switch (id) {
    case "clock":
      sfx.click();
      say("The clock stopped at 7:42. Not ticking, not even trying. Someone wanted that time remembered.");
      break;
    case "painting":
      sfx.click();
      say("A cottage, a hill, and a little brass plate: “Tea at seven forty-two.” Same time as the clock. Hmm.");
      break;
    case "calendar":
      sfx.click();
      say("October 1936. Every day crossed out except the 31st. Cheerful.");
      break;
    case "window":
      sfx.click();
      say("Moon's up, street's empty, window's painted shut. Classic.");
      break;
    case "shelf":
      sfx.click();
      say("Clock repair manuals, mostly. One spine just says “DO NOT WIND”. You leave it alone.");
      break;
    case "plant":
      sfx.click();
      say("A very patient plant. Nothing hidden in the pot, you checked. Twice, if anyone asks.");
      break;
    case "desk":
      sfx.click();
      say("Cold tea, neat papers, a lamp that still works. The drawer under it is the interesting part.");
      break;
    case "drawer":
      if (!s.drawerOpen) showDial();
      else if (!s.hasBrassKey) gain("brassKey", "Brass key taken. Heavy for its size. The cabinet lock looks about right.");
      else say("Empty drawer, faint smell of machine oil.");
      break;
    case "cabinet":
      if (s.cabinetOpen) {
        if (!s.hasScrewdriver) gain("screwdriver", "Screwdriver taken. Flat head, well used. That vent cover looks nervous.");
        else say("Manuals and jars of tiny gears. Nothing else you need.");
      } else if (sel === "brassKey") {
        s.cabinetOpen = true; s.selected = null; sfx.unlock();
        say("The brass key turns like it lives there. Inside: a screwdriver, front and centre. Take it.");
        renderInventory();
      } else if (s.hasBrassKey) {
        sfx.wrong();
        say("Locked. Select the brass key in your inventory first, then click the cabinet.");
      } else {
        sfx.wrong();
        say("Locked cabinet, brass keyhole. You need a brass key from somewhere. A drawer, maybe.");
      }
      break;
    case "vent":
      if (s.ventOpen) {
        if (!s.hasSilverKey) gain("silverKey", "Behind the cover: a silver key and a torn note. Read the note, it looks important.");
        else say("Dusty and empty now.");
      } else if (sel === "screwdriver") {
        s.ventOpen = true; s.selected = null; sfx.unlock();
        say("Four screws, thirty seconds. The cover comes off. Something silver glints inside — click again.");
        renderInventory();
      } else {
        sfx.wrong();
        say("Vent cover, four flat-head screws. Fingers won't do it. You need a screwdriver.");
      }
      break;
    case "keypad":
      if (s.codeOk) say("Keypad's already green. The door just wants its key now.");
      else showKeypad();
      break;
    case "door":
      if (!s.codeOk) {
        sfx.wrong();
        say("Solid door, electronic keypad, and a keyhole under the handle. Both, apparently. Keypad first.");
      } else if (sel === "silverKey") {
        s.selected = null;
        say("Silver key turns, bolt slides back, cold night air. You're out.");
        endGame(true);
      } else if (s.hasSilverKey) {
        sfx.wrong();
        say("Keypad's green. Select the silver key, then click the door handle.");
      } else {
        sfx.wrong();
        say("Keypad's green but there's no key in your pocket yet. Check the vent.");
      }
      break;
  }
}

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (canvas.width / r.width),
    y: (e.clientY - r.top) * (canvas.height / r.height),
    px: e.clientX - r.left, py: e.clientY - r.top,
  };
}
function spotAt(x, y) {
  // smallest matching hotspot wins, so the keypad beats the door behind it
  return HOTSPOTS
    .filter((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h)
    .sort((a, b) => a.w * a.h - b.w * b.h)[0] ?? null;
}
canvas.addEventListener("mousemove", (e) => {
  const p = canvasPos(e);
  hover = spotAt(p.x, p.y);
  if (hover) {
    hoverLabel.hidden = false;
    hoverLabel.textContent = hover.label;
    hoverLabel.style.left = `${p.px + 14}px`;
    hoverLabel.style.top = `${p.py + 12}px`;
  } else hoverLabel.hidden = true;
});
canvas.addEventListener("mouseleave", () => { hover = null; hoverLabel.hidden = true; });
canvas.addEventListener("click", (e) => {
  const p = canvasPos(e);
  const spot = spotAt(p.x, p.y);
  if (spot) clickSpot(spot.id);
  else say("Nothing there but wallpaper and good intentions.");
});

function restart() {
  s = freshState();
  closePanel();
  document.getElementById("panelClose").textContent = "Step back (Esc)";
  say("You wake up in a locked study. Click around. Start with the clock, maybe.");
  renderInventory();
}
document.getElementById("restartBtn").addEventListener("click", restart);
document.getElementById("hintBtn").addEventListener("click", hint);
document.getElementById("soundBtn").addEventListener("click", (e) => {
  setSound(!soundOn());
  e.target.textContent = `Sound: ${soundOn() ? "on" : "off"}`;
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closePanel();
  else if (e.key === "h" || e.key === "H") hint();
  else if (e.key === "r" || e.key === "R") restart();
  else if (["1", "2", "3", "4"].includes(e.key)) {
    const id = s.inventory[Number(e.key) - 1];
    if (id) selectItem(id);
  }
});

let last = performance.now();
function frame(now) {
  const dt = (now - last) / 1000;
  last = now;
  if (s.running && overlay.hidden) {
    s.seconds -= dt;
    if (s.seconds <= 0) { s.seconds = 0; endGame(false); }
  }
  timerEl.textContent = fmt(s.seconds);
  timerEl.classList.toggle("low", s.seconds <= 60 && s.running);
  drawRoom(ctx, s, hover, now);
  requestAnimationFrame(frame);
}
renderInventory();
requestAnimationFrame(frame);

// Small handle for automated play-testing and screenshots.
window.__escape = { state: () => s, click: clickSpot, select: selectItem, restart, hint };
