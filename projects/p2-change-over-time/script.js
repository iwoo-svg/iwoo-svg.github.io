const closingHours = 24;
const closingSeconds = closingHours * 60 * 60;


const questionText = document.querySelector("#question-text");
const questionNumberText = document.querySelector("#question-number");
const sealedText = document.querySelector("#sealed");
const archiveStatus = document.querySelector("#archive-status");
const timerText = document.querySelector("#timer");
const dayClock = document.querySelector("#day-clock");
const atmosphereText = document.querySelector("#atmosphere");
const temperatureText = document.querySelector("#temperature");
const seaText = document.querySelector("#sea");
const dayBar = document.querySelector("#day-bar");
const statusDot = document.querySelector("#status-dot");

const form = document.querySelector("#answer-form");
const input = document.querySelector("#answer-input");
const responseList = document.querySelector("#response-list");
const responseCount = document.querySelector("#response-count");


const questionSeconds = Math.max(1, Math.floor(closingSeconds / 48));

let questionIndex = -1;
let allAnswers = [];
let total = 0;


function twoDigits(number) {
  if (number < 10) {
    return "0" + number;
  }
  return String(number);
}

function formatClock(seconds) {
  const mm = twoDigits(Math.floor(seconds / 60));
  const ss = twoDigits(seconds % 60);
  return mm + ":" + ss;
}


document.querySelector("#timer-total").textContent = "/" + formatClock(questionSeconds);


function showQuestion(index) {
  questionIndex = index;
  questionText.textContent = questions[index % questions.length];
  questionNumberText.textContent = index + 1;


  responseList.innerHTML = "";
  total = 0;
  responseCount.textContent = total;
  for (let i = 0; i < allAnswers.length; i++) {
    showResponse(allAnswers[i]);
  }
}


const dust = document.querySelector("#dust");

for (let i = 0; i < 60; i++) {
  const speck = document.createElement("span");
  speck.classList.add("speck");

  const size = Math.random() * 1.5 + 0.6;
  speck.style.width = size + "px";
  speck.style.height = size + "px";
  speck.style.left = Math.random() * 100 + "vw";
  speck.style.top = Math.random() * 100 + "vh";
  speck.style.animationDuration = Math.random() * 20 + 15 + "s";
  speck.style.animationDelay = Math.random() * -30 + "s";
  speck.style.backgroundColor = "rgba(255, 255, 255, " + (Math.random() * 0.6 + 0.3) + ")";

  dust.appendChild(speck);
}


function updateTimer() {
  const time = new Date();


  const secondsNow = Math.floor(time.getTime() / 1000) - time.getTimezoneOffset() * 60;


  const passed = secondsNow % closingSeconds;
  const left = closingSeconds - passed;


  const index = Math.min(Math.floor(passed / questionSeconds), 47);
  if (index !== questionIndex) {
    showQuestion(index);
  }


  const questionLeft = questionSeconds - (passed % questionSeconds);
  timerText.textContent = twoDigits(Math.floor(questionLeft / 60)) + "." + twoDigits(questionLeft % 60);


  const progress = passed / closingSeconds;


  document.documentElement.style.setProperty("--open", 1 - progress);


  const h = twoDigits(Math.floor(left / 3600));
  const m = twoDigits(Math.floor((left % 3600) / 60));
  const s = twoDigits(left % 60);

  dayClock.textContent = h + ":" + m + ":" + s;
  dayBar.style.width = (left / closingSeconds) * 100 + "%";


  sealedText.textContent = twoDigits(Math.floor(progress * 100));


  const stage = Math.floor(progress * 6) + 1;
  if (stage > 1) {
    archiveStatus.textContent = "Sealing";
  } else {
    archiveStatus.textContent = "Archive open";
  }


  const atmosphere = 92 - 84 * progress;
  const temperature = 1.2 + 8.6 * progress;
  const sea = 0.4 + 5.6 * progress;

  atmosphereText.textContent = atmosphere.toFixed(1) + "%";
  temperatureText.textContent = "+" + temperature.toFixed(2) + "°C";
  seaText.textContent = "+" + sea.toFixed(2) + "m";
}

updateTimer();
setInterval(updateTimer, 1000);


const guestNumber = String(Math.floor(Math.random() * 9000) + 1000);
document.querySelector("#guest").textContent = guestNumber;
document.querySelector("#sign-guest").textContent = guestNumber;


let address = "ws://" + location.host;
if (location.protocol === "https:") {
  address = "wss://" + location.host;
}

const socket = new WebSocket(address);

socket.addEventListener("open", function () {
  statusDot.classList.add("is-live");
});

socket.addEventListener("close", function () {
  statusDot.classList.remove("is-live");
});


socket.addEventListener("message", function (event) {
  const data = JSON.parse(event.data);


  if (data.type === "history") {
    for (let i = 0; i < data.answers.length; i++) {
      addResponse(data.answers[i]);
    }
  }


  if (data.type === "answer") {
    addResponse(data.answer);
  }
});


function sendAnswer() {
  const text = input.value.trim();
  if (text === "") {
    return;
  }

  const answer = {
    question: questionIndex,
    guest: guestNumber,
    text: text
  };

  socket.send(JSON.stringify(answer));
  input.value = "";
  input.style.height = "auto";
}


form.addEventListener("submit", function (event) {
  event.preventDefault();
  sendAnswer();
});


input.addEventListener("keydown", function (event) {
  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    sendAnswer();
  }
});


input.addEventListener("input", function () {
  input.style.height = "auto";
  input.style.height = input.scrollHeight + "px";
});


function addResponse(answer) {
  allAnswers.push(answer);
  showResponse(answer);
}

function showResponse(answer) {
  if (answer.question !== questionIndex) {
    return;
  }

  const item = document.createElement("li");
  item.classList.add("response");

  const meta = document.createElement("p");
  meta.classList.add("response__meta");

  const guest = document.createElement("span");
  guest.textContent = "guest " + answer.guest;

  const time = document.createElement("span");
  time.textContent = formatTime(answer.time);

  const text = document.createElement("p");
  text.classList.add("response__text");
  text.textContent = answer.text;

  meta.appendChild(guest);
  meta.appendChild(time);
  item.appendChild(meta);
  item.appendChild(text);


  responseList.prepend(item);


  while (responseList.children.length > 5) {
    responseList.lastElementChild.remove();
  }

  total = total + 1;
  responseCount.textContent = total;
}

function formatTime(time) {
  const date = new Date(time);
  const hours = twoDigits(date.getHours());
  const minutes = twoDigits(date.getMinutes());
  return hours + ":" + minutes;
}
