// Draws the whole study on one canvas: wall, furniture, locks and clues.
// State comes in, pixels go out. Nothing here changes the game.

function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.strokeStyle = stroke; c.lineWidth = w;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function circle(c, x, y, r, fill, stroke) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 3; c.stroke(); }
}
function text(c, s, x, y, size, fill, align = "center", font = "Georgia") {
  c.fillStyle = fill; c.font = `${size}px ${font}`; c.textAlign = align;
  c.fillText(s, x, y);
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawWallAndFloor(c, t) {
  const wall = c.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, "#4b3a28"); wall.addColorStop(1, "#33261a");
  rect(c, 0, 0, 1280, 545, wall);
  // wallpaper stripes
  c.fillStyle = "rgba(255,220,160,0.045)";
  for (let x = 20; x < 1280; x += 64) c.fillRect(x, 0, 22, 545);
  rect(c, 0, 528, 1280, 17, "#241809"); // skirting
  const floor = c.createLinearGradient(0, 545, 0, 720);
  floor.addColorStop(0, "#5a3d22"); floor.addColorStop(1, "#2e1e10");
  rect(c, 0, 545, 1280, 175, floor);
  for (let i = 0; i <= 10; i++) line(c, i * 140 - 60, 720, 640 + (i - 5) * 72, 545, "rgba(0,0,0,0.35)", 2);
  for (const y of [575, 615, 665]) line(c, 0, y, 1280, y, "rgba(0,0,0,0.28)", 2);
  // rug
  c.fillStyle = "#6e2f2a";
  c.beginPath(); c.moveTo(330, 720); c.lineTo(430, 592); c.lineTo(900, 592); c.lineTo(1030, 720); c.closePath(); c.fill();
  c.strokeStyle = "#c79a4b"; c.lineWidth = 3; c.stroke();
  c.strokeStyle = "rgba(246,200,107,0.5)"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(385, 720); c.lineTo(465, 612); c.lineTo(872, 612); c.lineTo(968, 720); c.closePath(); c.stroke();
  // lamp light breathing very slightly
  glow(c, 655, 330, 430 + Math.sin(t / 900) * 8, "rgba(255,190,90,0.20)");
}

function drawWindow(c) {
  rect(c, 86, 66, 196, 268, "#1b2438");
  rect(c, 98, 78, 172, 244, "#26355a");
  const sky = c.createLinearGradient(0, 78, 0, 322);
  sky.addColorStop(0, "#101c38"); sky.addColorStop(1, "#35507e");
  rect(c, 98, 78, 172, 244, sky);
  circle(c, 226, 128, 27, "#f4ead0");
  circle(c, 214, 120, 24, "#16264a");
  c.fillStyle = "#fff6da";
  for (const [x, y] of [[125, 105], [155, 150], [120, 205], [250, 205], [180, 96], [140, 270], [240, 285]])
    c.fillRect(x, y, 3, 3);
  line(c, 184, 78, 184, 322, "#17100a", 8);
  line(c, 98, 200, 270, 200, "#17100a", 8);
  c.strokeStyle = "#0f0a05"; c.lineWidth = 10; c.strokeRect(86, 66, 196, 268);
  // curtains
  for (const x of [70, 266]) {
    c.fillStyle = "#5e2b33";
    c.beginPath(); c.moveTo(x, 52); c.lineTo(x + 34, 52); c.lineTo(x + 22, 356); c.lineTo(x - 4, 356); c.closePath(); c.fill();
  }
  line(c, 58, 50, 312, 50, "#a07c42", 5);
}

function drawClock(c) {
  circle(c, 448, 148, 74, "#2c1d0f", "#a07c42");
  circle(c, 448, 148, 62, "#efe3c2");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 448 + Math.sin(a) * 50, 148 - Math.cos(a) * 50,
         448 + Math.sin(a) * 57, 148 - Math.cos(a) * 57, "#4a351c", i % 3 ? 2 : 4);
  }
  text(c, "12", 448, 112, 17, "#4a351c");
  text(c, "6", 448, 198, 17, "#4a351c");
  // stopped at 7:42, the drawer code, hiding in plain sight
  const hour = ((7 + 42 / 60) / 12) * Math.PI * 2;
  const min = (42 / 60) * Math.PI * 2;
  line(c, 448, 148, 448 + Math.sin(hour) * 34, 148 - Math.cos(hour) * 34, "#241809", 7);
  line(c, 448, 148, 448 + Math.sin(min) * 50, 148 - Math.cos(min) * 50, "#241809", 5);
  circle(c, 448, 148, 6, "#a07c42");
  text(c, "stopped", 448, 242, 15, "#cbb894");
}

function drawPainting(c) {
  rect(c, 560, 72, 250, 168, "#8a6a35");
  rect(c, 572, 84, 226, 144, "#20304a");
  const sky = c.createLinearGradient(0, 84, 0, 228);
  sky.addColorStop(0, "#7d94b8"); sky.addColorStop(0.65, "#d9b77c"); sky.addColorStop(1, "#8a6a45");
  rect(c, 572, 84, 226, 144, sky);
  circle(c, 742, 122, 20, "#f6d98a");
  c.fillStyle = "#4a5a44";
  c.beginPath(); c.moveTo(572, 228); c.lineTo(660, 150); c.lineTo(730, 228); c.closePath(); c.fill();
  c.fillStyle = "#38462f";
  c.beginPath(); c.moveTo(660, 228); c.lineTo(745, 162); c.lineTo(798, 228); c.closePath(); c.fill();
  rect(c, 632, 196, 42, 32, "#e9dcba");
  c.fillStyle = "#7a3b2e";
  c.beginPath(); c.moveTo(626, 198); c.lineTo(653, 178); c.lineTo(680, 198); c.closePath(); c.fill();
  rect(c, 646, 208, 13, 20, "#4a2c18");
  text(c, "“Tea at seven forty-two”", 685, 262, 17, "#e6d5ae");
}

function drawCalendar(c) {
  rect(c, 858, 84, 112, 140, "#efe3c2");
  rect(c, 858, 84, 112, 34, "#7a3b2e");
  text(c, "OCTOBER", 914, 108, 16, "#f3e9d2");
  text(c, "1936", 914, 152, 34, "#33261a", "center", "Georgia");
  c.fillStyle = "#8f7c58";
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) c.fillRect(868 + i * 14, 168 + r * 16, 8, 8);
  circle(c, 914, 76, 5, "#a07c42");
}

function drawBookshelf(c) {
  rect(c, 70, 382, 226, 190, "#3a2814");
  rect(c, 82, 394, 202, 166, "#241809");
  const colors = ["#7a3b2e", "#31556e", "#5e6e35", "#8a6a35", "#5e2b4a", "#94502e", "#2e5e54"];
  for (let shelf = 0; shelf < 2; shelf++) {
    const base = 468 + shelf * 82;
    let x = 92;
    for (let i = 0; i < 9; i++) {
      const w = 15 + ((i * 7 + shelf * 3) % 9);
      const h = 52 + ((i * 11 + shelf) % 16);
      rect(c, x, base - h, w, h, colors[(i + shelf * 3) % colors.length]);
      rect(c, x + 3, base - h + 7, w - 6, 3, "rgba(246,200,107,0.75)");
      x += w + 4;
    }
    rect(c, 82, base, 202, 9, "#4a351c");
  }
  // a small globe on top
  circle(c, 248, 348, 30, "#31556e", "#a07c42");
  c.strokeStyle = "rgba(233,220,186,0.7)"; c.lineWidth = 2;
  c.beginPath(); c.ellipse(248, 348, 13, 30, 0, 0, Math.PI * 2); c.stroke();
  line(c, 218, 348, 278, 348, "rgba(233,220,186,0.7)", 2);
  line(c, 248, 378, 248, 390, "#a07c42", 5);
}

function drawDesk(c, s) {
  // desk body
  rect(c, 400, 438, 470, 26, "#6b4a26");
  rect(c, 414, 464, 442, 108, "#4a351c");
  rect(c, 430, 572, 24, 62, "#332416");
  rect(c, 816, 572, 24, 62, "#332416");
  // papers, ink, teacup
  c.save(); c.translate(505, 428); c.rotate(-0.06);
  rect(c, -52, -14, 104, 26, "#e9dcba");
  c.fillStyle = "#8f7c58";
  for (let i = 0; i < 3; i++) c.fillRect(-42, -7 + i * 7, 78 - i * 14, 2.5);
  c.restore();
  circle(c, 778, 430, 17, "#e9dcba", "#a07c42");
  circle(c, 778, 430, 12, "#6e3b22");
  // lamp
  line(c, 646, 438, 646, 368, "#241809", 7);
  line(c, 646, 368, 684, 330, "#241809", 6);
  c.fillStyle = "#2e5e54";
  c.beginPath(); c.moveTo(646, 356); c.lineTo(724, 356); c.lineTo(700, 312); c.lineTo(670, 312); c.closePath(); c.fill();
  glow(c, 685, 372, 150, "rgba(255,205,110,0.34)");
  circle(c, 685, 358, 9, "#ffe9b0");
  // the locked drawer, centre stage
  const open = s.drawerOpen;
  rect(c, 548, 478, 190, 78, open ? "#1d1308" : "#5a4125");
  c.strokeStyle = "#a07c42"; c.lineWidth = 3; c.strokeRect(548, 478, 190, 78);
  if (open) {
    rect(c, 560, 492, 166, 52, "#120c06");
    if (!s.hasBrassKey) {
      circle(c, 628, 518, 13, "rgba(0,0,0,0)", "#f6c86b");
      line(c, 640, 518, 690, 518, "#f6c86b", 6);
      line(c, 676, 518, 676, 532, "#f6c86b", 6);
      line(c, 690, 518, 690, 528, "#f6c86b", 6);
    } else text(c, "empty", 643, 525, 17, "#8f7c58");
  } else {
    // three brass dials on the drawer front
    for (let i = 0; i < 3; i++) {
      const x = 596 + i * 48;
      circle(c, x, 517, 19, "#241809", "#f6c86b");
      text(c, String(s.dial[i]), x, 526, 24, "#ffd98a", "center", "Courier New");
    }
    text(c, "LOCK 1 · dial", 643, 552, 13, "#cbb894");
  }
  // side drawers for looks
  for (const x of [432, 756]) {
    c.strokeStyle = "#6e5327"; c.lineWidth = 2; c.strokeRect(x, 482, 92, 66);
    circle(c, x + 46, 515, 6, "#a07c42");
  }
}

function drawCabinet(c, s) {
  rect(c, 896, 372, 128, 200, "#3a2814");
  c.strokeStyle = "#a07c42"; c.lineWidth = 3; c.strokeRect(896, 372, 128, 200);
  if (s.cabinetOpen) {
    rect(c, 906, 382, 108, 180, "#170f07");
    rect(c, 906, 462, 108, 8, "#4a351c");
    if (!s.hasScrewdriver) {
      line(c, 932, 436, 982, 410, "#c0c8d0", 7);
      line(c, 918, 444, 936, 434, "#b04a38", 13);
      text(c, "screwdriver", 960, 492, 14, "#cbb894");
    }
    for (let i = 0; i < 3; i++) rect(c, 920 + i * 30, 516, 20, 38, ["#31556e", "#5e6e35", "#7a3b2e"][i]);
  } else {
    line(c, 960, 372, 960, 572, "#241809", 4);
    circle(c, 944, 476, 7, "#f6c86b");
    circle(c, 976, 476, 7, "#f6c86b");
    rect(c, 946, 420, 28, 36, "#8a6a35");
    circle(c, 960, 434, 6, "#241809");
    rect(c, 957, 434, 6, 13, "#241809");
    text(c, "LOCK 2 · brass key", 960, 592, 13, "#cbb894");
  }
}

function drawVent(c, s) {
  rect(c, 330, 286, 104, 74, "#2c2c30");
  c.strokeStyle = "#8a8f98"; c.lineWidth = 3; c.strokeRect(330, 286, 104, 74);
  if (s.ventOpen) {
    rect(c, 338, 294, 88, 58, "#0c0c0e");
    if (!s.hasSilverKey) {
      circle(c, 368, 323, 11, "rgba(0,0,0,0)", "#d7dee8");
      line(c, 378, 323, 416, 323, "#d7dee8", 5);
      line(c, 404, 323, 404, 335, "#d7dee8", 5);
    } else text(c, "empty", 382, 330, 15, "#8a8f98");
  } else {
    for (let i = 0; i < 4; i++) line(c, 342, 302 + i * 15, 422, 302 + i * 15, "#565b63", 6);
    for (const [x, y] of [[340, 296], [424, 296], [340, 350], [424, 350]]) circle(c, x, y, 4, "#c0c8d0");
  }
}

function drawDoor(c, s, t) {
  const x = 1064;
  rect(c, x - 14, 128, 188, 444, "#241809");
  if (s.escaped) {
    const g = c.createLinearGradient(x, 140, x, 572);
    g.addColorStop(0, "#ffe9b0"); g.addColorStop(1, "#c98f3d");
    rect(c, x, 142, 160, 430, g);
    glow(c, x + 80, 360, 260, "rgba(255,220,140,0.5)");
    text(c, "OUT!", x + 80, 368, 44, "#5a3a12");
    return;
  }
  rect(c, x, 142, 160, 430, "#4f3520");
  for (const y of [168, 330]) {
    c.strokeStyle = "#332416"; c.lineWidth = 4; c.strokeRect(x + 20, y, 120, 132);
    c.strokeStyle = "rgba(246,200,107,0.25)"; c.lineWidth = 2; c.strokeRect(x + 28, y + 8, 104, 116);
  }
  // keypad beside the handle
  rect(c, x + 104, 282, 44, 74, "#171a20");
  c.strokeStyle = "#8a8f98"; c.lineWidth = 2; c.strokeRect(x + 104, 282, 44, 74);
  rect(c, x + 110, 288, 32, 14, s.codeOk ? "#3f7a2e" : "#243447");
  text(c, s.codeOk ? "OPEN" : "----", x + 126, 299, 10, "#d7dee8", "center", "Courier New");
  c.fillStyle = "#c0c8d0";
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++)
    c.fillRect(x + 112 + i * 12, 310 + r * 13, 7, 7);
  circle(c, x + 126, 372, 4, s.codeOk ? "#9be15d" : (Math.sin(t / 500) > 0 ? "#e05a4a" : "#7a2e24"));
  // handle and keyhole
  circle(c, x + 34, 368, 13, "#f6c86b", "#8a6a35");
  circle(c, x + 34, 398, 7, "#241809", "#a07c42");
  text(c, "LOCK 3 · keypad + key", x + 80, 596, 13, "#cbb894");
}

function drawPlantAndChair(c) {
  // plant by the window
  c.fillStyle = "#7a4632";
  c.beginPath(); c.moveTo(322, 540); c.lineTo(368, 540); c.lineTo(358, 592); c.lineTo(332, 592); c.closePath(); c.fill();
  c.strokeStyle = "#3f6e3a"; c.lineWidth = 5;
  for (const [dx, dy] of [[-34, -72], [-12, -92], [14, -88], [36, -64], [0, -104]]) {
    c.beginPath(); c.moveTo(345, 542);
    c.quadraticCurveTo(345 + dx / 2, 542 + dy / 2, 345 + dx, 542 + dy); c.stroke();
    circle(c, 345 + dx, 542 + dy, 9, "#4a7d42");
  }
  // chair, pushed back from the desk
  rect(c, 596, 560, 96, 16, "#5a4125");
  rect(c, 596, 500, 14, 76, "#4a351c");
  rect(c, 678, 500, 14, 76, "#4a351c");
  rect(c, 596, 512, 96, 12, "#5a4125");
  rect(c, 604, 576, 12, 58, "#332416");
  rect(c, 672, 576, 12, 58, "#332416");
}

export function drawRoom(c, s, hover, t) {
  c.clearRect(0, 0, 1280, 720);
  drawWallAndFloor(c, t);
  drawWindow(c);
  drawClock(c);
  drawPainting(c);
  drawCalendar(c);
  drawVent(c, s);
  drawBookshelf(c);
  drawCabinet(c, s);
  drawDoor(c, s, t);
  drawPlantAndChair(c); // chair behind the desk, so the dial lock stays readable
  drawDesk(c, s);
  if (hover && !s.escaped) {
    c.save();
    c.strokeStyle = "rgba(255,217,138,0.9)"; c.lineWidth = 3;
    c.setLineDash([9, 7]); c.lineDashOffset = -t / 40;
    c.strokeRect(hover.x, hover.y, hover.w, hover.h);
    c.restore();
  }
  // soft vignette
  const v = c.createRadialGradient(640, 360, 380, 640, 360, 860);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.42)");
  c.fillStyle = v; c.fillRect(0, 0, 1280, 720);
}
