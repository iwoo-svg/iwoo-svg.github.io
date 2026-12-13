const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isLanding = document.body.classList.contains("landing");

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function isTyping() {
  const tag = document.activeElement.tagName;
  return tag === "INPUT" || tag === "TEXTAREA";
}


function setScale() {
  document.documentElement.style.setProperty("--s", window.innerWidth / 1440);
}

setScale();
window.addEventListener("resize", setScale);


requestAnimationFrame(function () {
  document.body.classList.add("is-ready");
});

window.addEventListener("pageshow", function (event) {
  if (event.persisted) {
    document.body.classList.remove("is-leaving");
  }
});

document.addEventListener("click", function (event) {
  const link = event.target.closest("a[href]");
  if (!link || link.target === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey) {
    return;
  }

  const url = link.getAttribute("href");
  if (!url.endsWith(".html")) {
    return;
  }

  event.preventDefault();
  document.body.classList.add("is-leaving");

  let delay = 420;
  if (reduceMotion) {
    delay = 0;
  }
  setTimeout(function () {
    location.href = url;
  }, delay);
});


if (!isLanding && !reduceMotion) {
  let scrollTarget = window.scrollY;
  let scrollCurrent = window.scrollY;
  let scrolling = false;
  let selfScroll = false;

  function scrollTick() {
    scrollCurrent = lerp(scrollCurrent, scrollTarget, 0.085);
    if (Math.abs(scrollTarget - scrollCurrent) < 0.4) {
      scrollCurrent = scrollTarget;
    }

    selfScroll = true;
    window.scrollTo(0, scrollCurrent);

    if (scrollCurrent !== scrollTarget) {
      requestAnimationFrame(scrollTick);
    } else {
      scrolling = false;
    }
  }

  window.addEventListener("wheel", function (event) {
    if (event.ctrlKey || event.target.closest(".morse-out")) {
      return;
    }
    event.preventDefault();

    let unit = 1;
    if (event.deltaMode === 1) {
      unit = 40;
    }
    if (event.deltaMode === 2) {
      unit = window.innerHeight;
    }

    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollTarget = scrollTarget + event.deltaY * unit;
    scrollTarget = Math.max(0, Math.min(maxScroll, scrollTarget));

    if (!scrolling) {
      scrolling = true;
      requestAnimationFrame(scrollTick);
    }
  }, { passive: false });

  window.addEventListener("scroll", function () {
    if (selfScroll) {
      selfScroll = false;
      return;
    }
    if (!scrolling) {
      scrollTarget = window.scrollY;
      scrollCurrent = window.scrollY;
    }
  });
}


const revealObserver = new IntersectionObserver(function (entries) {
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].isIntersecting) {
      entries[i].target.classList.add("in");
      revealObserver.unobserve(entries[i].target);
    }
  }
}, { rootMargin: "0px 0px -8% 0px" });

const revealItems = document.querySelectorAll(".reveal");
for (let i = 0; i < revealItems.length; i++) {
  revealObserver.observe(revealItems[i]);
}


const toggleButtons = document.querySelectorAll("[data-toggle]");
for (let i = 0; i < toggleButtons.length; i++) {
  const button = toggleButtons[i];
  button.addEventListener("click", function () {
    const panel = document.getElementById(button.dataset.toggle);
    const open = panel.classList.toggle("open");
    button.setAttribute("aria-expanded", open);
  });
}

const panels = document.querySelectorAll(".panel");
for (let i = 0; i < panels.length; i++) {
  const panel = panels[i];
  panel.addEventListener("mouseleave", function () {
    panel.classList.remove("open");
    panel.querySelector("[data-toggle]").setAttribute("aria-expanded", false);
  });
}

window.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    const openPanels = document.querySelectorAll(".panel.open");
    for (let i = 0; i < openPanels.length; i++) {
      openPanels[i].classList.remove("open");
    }
  }
});


if (isLanding) {
  const items = [
    { key: "braille", href: "braille.html", top: 0, h: 90.54, img: "braille-1" },
    { key: "morse", href: "morse.html", top: 104.66, h: 103.48, img: "morse" },
    { key: "dotmatrix", href: "printer.html", top: 222.33, h: 82.9, img: "dotmatrix" },
    { key: "punched", href: "punched.html", top: 319.9, h: 136, img: "punched" },
    { key: "qr", href: "qr.html", top: 470.09, h: 90.36, img: "qr", cls: "crop-qr" }
  ];
  const period = 574.75;
  const start = 116;

  const strip = document.getElementById("strip");
  const track = document.getElementById("stripTrack");
  const bgImages = document.querySelectorAll(".bg-stage img");

  function buildStrip() {
    track.innerHTML = "";
    const scale = window.innerWidth / 1440;
    const copies = Math.ceil(window.innerHeight / scale / period) + 2;

    for (let c = 0; c < copies; c++) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const link = document.createElement("a");
        link.href = item.href;
        link.dataset.key = item.key;
        if (item.cls) {
          link.className = item.cls;
        }
        link.style.top = (c * period + item.top) + "px";
        link.style.height = item.h + "px";

        const image = document.createElement("img");
        image.src = "images/" + item.img + ".png";
        image.alt = item.key;
        link.appendChild(image);

        track.appendChild(link);
      }
    }
  }

  buildStrip();
  window.addEventListener("resize", buildStrip);

  let stripTarget = 0;
  let stripPos = 0;
  let hovering = false;

  const saved = parseFloat(sessionStorage.getItem("stripPos"));
  if (!isNaN(saved)) {
    stripTarget = saved;
    stripPos = saved;
  }

  window.addEventListener("pagehide", function () {
    sessionStorage.setItem("stripPos", stripTarget);
  });

  window.addEventListener("wheel", function (event) {
    if (event.ctrlKey) {
      return;
    }
    event.preventDefault();

    let unit = 1;
    if (event.deltaMode === 1) {
      unit = 40;
    }
    stripTarget = stripTarget + unit * event.deltaY;
  }, { passive: false });

  let touchY = null;

  window.addEventListener("touchstart", function (event) {
    touchY = event.touches[0].clientY;
  }, { passive: true });

  window.addEventListener("touchmove", function (event) {
    if (touchY === null) {
      return;
    }
    const y = event.touches[0].clientY;
    stripTarget = stripTarget + (touchY - y) * 1.6;
    touchY = y;
  }, { passive: true });

  window.addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown") {
      stripTarget = stripTarget + 120;
    }
    if (event.key === "ArrowUp") {
      stripTarget = stripTarget - 120;
    }
  });

  function stripLoop() {
    if (!hovering && !reduceMotion) {
      stripTarget = stripTarget + 0.25;
    }
    stripPos = lerp(stripPos, stripTarget, 0.075);

    const offset = ((stripPos % period) + period) % period;
    const y = start - offset - period;
    track.style.transform = "translate3d(0, " + y + "px, 0)";

    requestAnimationFrame(stripLoop);
  }

  requestAnimationFrame(stripLoop);

  function showBackground(key) {
    for (let i = 0; i < bgImages.length; i++) {
      bgImages[i].classList.toggle("on", bgImages[i].dataset.key === key);
    }
  }

  strip.addEventListener("mouseover", function (event) {
    const link = event.target.closest("a");
    if (!link) {
      return;
    }
    hovering = true;
    strip.classList.add("has-hover");
    showBackground(link.dataset.key);
  });

  strip.addEventListener("mouseleave", function () {
    hovering = false;
    strip.classList.remove("has-hover");
    showBackground(null);
  });

  const indexLinks = document.querySelectorAll(".index-list a");
  for (let i = 0; i < indexLinks.length; i++) {
    const link = indexLinks[i];
    link.addEventListener("mouseenter", function () {
      showBackground(link.dataset.key);
    });
    link.addEventListener("mouseleave", function () {
      showBackground(null);
    });
  }
}


const brailleCell = document.querySelector(".braille-cell");

if (brailleCell) {
  const braille = {
    A: [1], B: [1, 2], C: [1, 4], D: [1, 4, 5], E: [1, 5], F: [1, 2, 4], G: [1, 2, 4, 5],
    H: [1, 2, 5], I: [2, 4], J: [2, 4, 5], K: [1, 3], L: [1, 2, 3], M: [1, 3, 4], N: [1, 3, 4, 5],
    O: [1, 3, 5], P: [1, 2, 3, 4], Q: [1, 2, 3, 4, 5], R: [1, 2, 3, 5], S: [2, 3, 4], T: [2, 3, 4, 5],
    U: [1, 3, 6], V: [1, 2, 3, 6], W: [2, 4, 5, 6], X: [1, 3, 4, 6], Y: [1, 3, 4, 5, 6], Z: [1, 3, 5, 6]
  };
  const brailleDots = brailleCell.children;
  const braillePills = document.querySelectorAll(".braille-pills .pill");

  function setBraille(letter) {
    for (let i = 0; i < brailleDots.length; i++) {
      brailleDots[i].classList.toggle("up", braille[letter].includes(i + 1));
    }
    for (let i = 0; i < braillePills.length; i++) {
      braillePills[i].classList.toggle("on", braillePills[i].dataset.ch === letter);
    }
  }

  for (let i = 0; i < braillePills.length; i++) {
    const pill = braillePills[i];
    pill.addEventListener("click", function () {
      setBraille(pill.dataset.ch);
    });
  }

  window.addEventListener("keydown", function (event) {
    const letter = event.key.toUpperCase();
    if (!event.metaKey && !event.ctrlKey && braille[letter] && !isTyping()) {
      setBraille(letter);
    }
  });

  setBraille("A");
}


const matrix = document.querySelector(".matrix");

if (matrix) {
  const glyphs = {
    A: ["..#..", ".#.#.", "#...#", "#####", "#...#", "#...#", "#...#"],
    B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
    C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
    D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
    E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
    F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
    G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
    H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
    J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
    K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
    L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
    M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
    N: ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
    O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
    Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
    R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
    S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
    T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
    W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
    X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
    Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
    Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"]
  };

  for (let i = 0; i < 35; i++) {
    matrix.appendChild(document.createElement("i"));
  }

  const matrixCells = matrix.children;
  const matrixPills = document.querySelectorAll(".matrix-pills .pill");
  let printTimers = [];

  function inkColumn(letter, col) {
    for (let row = 0; row < 7; row++) {
      const cell = matrixCells[row * 5 + col];
      if (glyphs[letter][row][col] === "#") {
        cell.classList.add("ink");
        cell.classList.add("hit");
        setTimeout(function () {
          cell.classList.remove("hit");
        }, 160);
      }
    }
  }

  function printLetter(letter) {
    for (let i = 0; i < printTimers.length; i++) {
      clearTimeout(printTimers[i]);
    }
    printTimers = [];

    for (let i = 0; i < matrixPills.length; i++) {
      matrixPills[i].classList.toggle("on", matrixPills[i].dataset.ch === letter);
    }
    for (let i = 0; i < matrixCells.length; i++) {
      matrixCells[i].classList.remove("ink");
    }

    for (let col = 0; col < 5; col++) {
      let delay = 120 + col * 140;
      if (reduceMotion) {
        delay = 0;
      }
      const timer = setTimeout(function () {
        inkColumn(letter, col);
      }, delay);
      printTimers.push(timer);
    }
  }

  for (let i = 0; i < matrixPills.length; i++) {
    const pill = matrixPills[i];
    pill.addEventListener("click", function () {
      printLetter(pill.dataset.ch);
    });
  }

  window.addEventListener("keydown", function (event) {
    const letter = event.key.toUpperCase();
    if (!event.metaKey && !event.ctrlKey && glyphs[letter] && !isTyping()) {
      printLetter(letter);
    }
  });

  const matrixObserver = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      printLetter("A");
      matrixObserver.disconnect();
    }
  }, { threshold: 0.4 });

  matrixObserver.observe(matrix);
}


const morseIn = document.getElementById("morseIn");

if (morseIn) {
  const morse = {
    A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---",
    K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-",
    U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
    0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.",
    ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--", "'": ".----.", "/": "-..-.", "&": ".-...",
    ":": "---...", "=": "-...-", "+": ".-.-.", "-": "-....-", "@": ".--.-."
  };
  const morseOut = document.getElementById("morseOut");
  let previous = "";

  function renderMorse() {
    const text = morseIn.value.toUpperCase();

    if (text.trim() === "") {
      morseOut.innerHTML = '<span class="hint">Type a letter or a word</span>';
      previous = "";
      return;
    }

    let html = "";

    for (let i = 0; i < text.length; i++) {
      const letter = text[i];

      if (letter === " ") {
        html = html + '<span class="gap"></span>';
        continue;
      }

      const code = morse[letter];
      if (!code) {
        continue;
      }

      const isNew = i >= previous.length || previous[i] !== letter;
      let signals = "";

      for (let k = 0; k < code.length; k++) {
        let type = "dash";
        if (code[k] === ".") {
          type = "dot";
        }

        let style = "animation:none";
        if (isNew) {
          style = "animation-delay:" + (k * 70) + "ms";
        }

        signals = signals + '<b class="' + type + '" style="' + style + '"></b>';
      }

      const label = code.replace(/\./g, "·").replace(/-/g, "–");
      html = html + '<span class="ch"><span class="sig">' + signals + "</span><small>" + letter + " " + label + "</small></span>";
    }

    morseOut.innerHTML = html;
    previous = text;
  }

  morseIn.addEventListener("input", renderMorse);
  renderMorse();
}


const qrBox = document.querySelector(".qr-box");

if (qrBox) {
  const size = 21;
  const message = "DISCRETE";


  const expTable = [];
  const logTable = [];
  let value = 1;
  for (let i = 0; i < 255; i++) {
    expTable[i] = value;
    logTable[value] = i;
    value = value << 1;
    if (value & 256) {
      value = value ^ 0x11d;
    }
  }
  for (let i = 255; i < 512; i++) {
    expTable[i] = expTable[i - 255];
  }

  function multiply(a, b) {
    if (a === 0 || b === 0) {
      return 0;
    }
    return expTable[logTable[a] + logTable[b]];
  }

  function makeDivisor(degree) {
    const result = [];
    for (let i = 0; i < degree; i++) {
      result.push(0);
    }
    result[degree - 1] = 1;

    let root = 1;
    for (let i = 0; i < degree; i++) {
      for (let j = 0; j < degree; j++) {
        result[j] = multiply(result[j], root);
        if (j + 1 < degree) {
          result[j] = result[j] ^ result[j + 1];
        }
      }
      root = multiply(root, 2);
    }
    return result;
  }

  function getRemainder(data, divisor) {
    const result = [];
    for (let i = 0; i < divisor.length; i++) {
      result.push(0);
    }

    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ result.shift();
      result.push(0);
      for (let j = 0; j < divisor.length; j++) {
        result[j] = result[j] ^ multiply(divisor[j], factor);
      }
    }
    return result;
  }


  const bits = [];

  function pushBits(number, length) {
    for (let i = length - 1; i >= 0; i--) {
      bits.push((number >> i) & 1);
    }
  }

  pushBits(4, 4);
  pushBits(message.length, 8);
  for (let i = 0; i < message.length; i++) {
    pushBits(message.charCodeAt(i), 8);
  }
  pushBits(0, Math.min(4, 152 - bits.length));
  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  let padByte = 0xec;
  while (bits.length < 152) {
    pushBits(padByte, 8);
    if (padByte === 0xec) {
      padByte = 0x11;
    } else {
      padByte = 0xec;
    }
  }

  const dataWords = [];
  for (let i = 0; i < bits.length; i += 8) {
    dataWords.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  }
  const words = dataWords.concat(getRemainder(dataWords, makeDivisor(7)));


  const dark = [];
  const fixed = [];
  const kind = [];
  for (let y = 0; y < size; y++) {
    dark.push([]);
    fixed.push([]);
    kind.push([]);
    for (let x = 0; x < size; x++) {
      dark[y].push(0);
      fixed[y].push(false);
      kind[y].push("other");
    }
  }

  function setModule(x, y, isDark, type) {
    if (isDark) {
      dark[y][x] = 1;
    } else {
      dark[y][x] = 0;
    }
    fixed[y][x] = true;
    kind[y][x] = type;
  }


  for (let i = 0; i < size; i++) {
    setModule(6, i, i % 2 === 0, "timing");
    setModule(i, 6, i % 2 === 0, "timing");
  }


  const corners = [[3, 3], [size - 4, 3], [3, size - 4]];
  for (let c = 0; c < corners.length; c++) {
    const cx = corners[c][0];
    const cy = corners[c][1];
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        const ring = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < size && y >= 0 && y < size) {
          let type = "other";
          if (ring <= 3) {
            type = "finder";
          }
          setModule(x, y, ring !== 2 && ring !== 4, type);
        }
      }
    }
  }


  let formatRem = 8;
  for (let i = 0; i < 10; i++) {
    formatRem = (formatRem << 1) ^ ((formatRem >> 9) * 0x537);
  }
  const format = ((8 << 10) | formatRem) ^ 0x5412;

  function formatBit(i) {
    return (format >> i) & 1;
  }

  for (let i = 0; i <= 5; i++) {
    setModule(8, i, formatBit(i), "other");
  }
  setModule(8, 7, formatBit(6), "other");
  setModule(8, 8, formatBit(7), "other");
  setModule(7, 8, formatBit(8), "other");
  for (let i = 9; i < 15; i++) {
    setModule(14 - i, 8, formatBit(i), "other");
  }
  for (let i = 0; i < 8; i++) {
    setModule(size - 1 - i, 8, formatBit(i), "other");
  }
  for (let i = 8; i < 15; i++) {
    setModule(8, size - 15 + i, formatBit(i), "other");
  }
  setModule(8, size - 8, 1, "other");


  let bitIndex = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) {
      right = 5;
    }
    for (let v = 0; v < size; v++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const goingUp = ((right + 1) & 2) === 0;
        let y = v;
        if (goingUp) {
          y = size - 1 - v;
        }

        if (!fixed[y][x] && bitIndex < words.length * 8) {
          dark[y][x] = (words[bitIndex >> 3] >> (7 - (bitIndex & 7))) & 1;
          if ((bitIndex >> 3) < 19) {
            kind[y][x] = "data";
          } else {
            kind[y][x] = "ec";
          }
          bitIndex++;
        }
      }
    }
  }


  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!fixed[y][x] && (x + y) % 2 === 0) {
        dark[y][x] = dark[y][x] ^ 1;
      }
    }
  }

  const qrGrid = qrBox.querySelector(".qr-grid");
  const qrCells = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cell = document.createElement("i");
      cell.dataset.k = kind[y][x];
      if (dark[y][x]) {
        cell.classList.add("dark");
      }
      qrGrid.appendChild(cell);
      qrCells.push(cell);
    }
  }

  const qrInfo = {
    finder: ["Finder Patterns", "Three large squares sit in the corners. A scanner looks for them first: they tell it where the code is, how big it is, and which way it is turned."],
    timing: ["Timing Patterns", "Two lines of alternating dark and light modules run between the finder patterns. Like a ruler, they tell the scanner how wide each module is."],
    data: ["Data Modules", "The message itself. The eight letters D-I-S-C-R-E-T-E are stored as bytes and laid down in a zigzag, two columns at a time, starting from the bottom right."],
    ec: ["Error Correction", "Reed–Solomon codewords calculated from the data. They let a scanner rebuild the message even when part of the code is scratched, folded, or covered."]
  };
  const qrPills = qrBox.querySelectorAll(".qr-pills .pill");
  const qrTitle = qrBox.querySelector(".qr-desc h5");
  const qrText = qrBox.querySelector(".qr-desc p");

  function selectPart(part) {
    qrGrid.classList.add("has-sel");

    let count = 0;
    for (let i = 0; i < qrCells.length; i++) {
      const match = qrCells[i].dataset.k === part;
      qrCells[i].classList.toggle("sel", match);
      if (match) {
        count++;
      }
    }
    for (let i = 0; i < qrPills.length; i++) {
      qrPills[i].classList.toggle("on", qrPills[i].dataset.k === part);
    }

    qrTitle.textContent = qrInfo[part][0] + " · " + count + " modules";
    qrText.textContent = qrInfo[part][1];
  }

  for (let i = 0; i < qrPills.length; i++) {
    const pill = qrPills[i];
    pill.addEventListener("click", function () {
      selectPart(pill.dataset.k);
    });
  }

  qrGrid.addEventListener("click", function (event) {
    const part = event.target.dataset.k;
    if (qrInfo[part]) {
      selectPart(part);
    }
  });

  selectPart("finder");
}


const cardBox = document.querySelector(".card-box");

if (cardBox) {
  const cols = 10;
  const rows = 6;
  const holes = [];

  for (let r = 0; r < rows; r++) {
    holes.push([]);
    for (let c = 0; c < cols; c++) {
      holes[r].push(false);
    }
  }


  const word = "DISCRETE";
  for (let c = 0; c < word.length; c++) {
    const number = word.charCodeAt(c) - 64;
    for (let r = 0; r < rows; r++) {
      holes[r][c] = ((number >> (rows - 1 - r)) & 1) === 1;
    }
  }

  const cardGrid = cardBox.querySelector(".card-grid");
  const cardRead = cardBox.querySelector(".card-read");
  const cardCount = cardBox.querySelector(".card-count");
  const slots = [];

  function makeSlot(r, c) {
    const slot = document.createElement("button");
    slot.className = "slot";
    slot.dataset.n = Math.pow(2, rows - 1 - r);
    slot.setAttribute("aria-label", "row " + (r + 1) + ", column " + (c + 1));
    slot.addEventListener("click", function () {
      holes[r][c] = !holes[r][c];
      drawCard();
    });
    cardGrid.appendChild(slot);
    slots.push(slot);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      makeSlot(r, c);
    }
  }

  for (let c = 0; c < cols; c++) {
    cardRead.appendChild(document.createElement("span"));
  }

  function drawCard() {
    let punched = 0;

    for (let i = 0; i < slots.length; i++) {
      const on = holes[Math.floor(i / cols)][i % cols];
      slots[i].classList.toggle("hole", on);
      slots[i].setAttribute("aria-pressed", on);
      if (on) {
        punched++;
      }
    }

    const letters = cardRead.children;
    for (let c = 0; c < cols; c++) {
      let number = 0;
      for (let r = 0; r < rows; r++) {
        if (holes[r][c]) {
          number = number + Math.pow(2, rows - 1 - r);
        }
      }

      if (number === 0) {
        letters[c].textContent = "·";
      } else if (number <= 26) {
        letters[c].textContent = String.fromCharCode(64 + number);
      } else {
        letters[c].textContent = number;
      }
    }

    cardCount.textContent = punched + " / " + (rows * cols);
  }

  cardBox.querySelector(".card-clear").addEventListener("click", function () {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        holes[r][c] = false;
      }
    }
    drawCard();
  });

  drawCard();
}


const rowButtons = document.querySelectorAll("button.row-btn");
for (let i = 0; i < rowButtons.length; i++) {
  const button = rowButtons[i];
  button.addEventListener("click", function () {
    const open = button.parentElement.classList.toggle("open");
    button.setAttribute("aria-expanded", open);
  });
}


const pages = [
  { href: "braille.html", src: "images/braille-1.png", name: "Braille" },
  { href: "morse.html", src: "images/morse-hero.png", name: "Morse Code" },
  { href: "printer.html", src: "images/dotmatrix-hero.png", name: "Dot Matrix Printer" },
  { href: "punched.html", src: "images/punched-hero.png", name: "Punched Card" },
  { href: "qr.html", src: "images/qr-hero.png", name: "QR Code" }
];

const pathParts = location.pathname.split("/");
const currentPage = pathParts[pathParts.length - 1];
const hero = document.querySelector(".hero");

if (document.body.classList.contains("minimal")) {
  const layer = document.createElement("div");
  layer.className = "mini-layer";

  const nav = document.createElement("nav");
  nav.className = "mini-strip";
  nav.setAttribute("aria-label", "Systems");

  for (let i = 0; i < pages.length; i++) {
    const link = document.createElement("a");
    link.href = pages[i].href;
    link.title = pages[i].name;
    if (pages[i].href === currentPage) {
      link.className = "current";
      link.setAttribute("aria-current", "page");
    }

    const image = document.createElement("img");
    image.src = pages[i].src;
    image.alt = pages[i].name;
    if (pages[i].href === "qr.html") {
      image.className = "qr-pos";
    }
    link.appendChild(image);

    nav.appendChild(link);
  }

  layer.appendChild(nav);
  document.body.appendChild(layer);
}

if (hero) {
  const preview = document.createElement("img");
  preview.className = "hero-preview";
  preview.alt = "";
  hero.appendChild(preview);

  const miniLinks = document.querySelectorAll(".mini-strip a");
  for (let i = 0; i < miniLinks.length; i++) {
    const href = miniLinks[i].getAttribute("href");
    if (href === currentPage) {
      continue;
    }

    let src = "";
    for (let j = 0; j < pages.length; j++) {
      if (pages[j].href === href) {
        src = pages[j].src;
      }
    }
    if (src === "") {
      continue;
    }

    miniLinks[i].addEventListener("mouseenter", function () {
      preview.src = src;
      preview.classList.toggle("qr-pos", href === "qr.html");
      hero.classList.add("previewing");
    });
    miniLinks[i].addEventListener("mouseleave", function () {
      hero.classList.remove("previewing");
    });
  }
}


const stage = document.querySelector(".stage");

if (stage) {
  const tabs = stage.querySelectorAll(".stage-tabs .pill");
  for (let i = 0; i < tabs.length; i++) {
    const tab = tabs[i];
    tab.addEventListener("click", function () {
      stage.dataset.view = tab.dataset.view;
      for (let j = 0; j < tabs.length; j++) {
        tabs[j].classList.toggle("on", tabs[j] === tab);
      }
    });
  }
}
