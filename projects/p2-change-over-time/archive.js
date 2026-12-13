const folders = document.querySelector("#folders");
const totalText = document.querySelector("#total");

const viewer = document.querySelector("#viewer");
const viewerNumber = document.querySelector("#viewer-number");
const viewerQuestion = document.querySelector("#viewer-question");
const viewerList = document.querySelector("#viewer-list");
const viewerClose = document.querySelector("#viewer-close");

let allAnswers = [];
let openIndex = -1;
const folderButtons = [];


for (let i = 0; i < 48; i++) {
  const folder = document.createElement("button");
  folder.classList.add("folder");
  folder.classList.add("is-empty");


  const icon = document.createElement("div");
  icon.classList.add("folder__icon");

  const back = document.createElement("div");
  back.classList.add("folder__back");

  const front = document.createElement("div");
  front.classList.add("folder__front");

  icon.appendChild(back);
  icon.appendChild(front);


  const name = document.createElement("p");
  name.classList.add("folder__name");
  name.textContent = twoDigits(i + 1);


  const count = document.createElement("p");
  count.classList.add("folder__count");
  count.textContent = "0 responses";

  folder.appendChild(icon);
  folder.appendChild(name);
  folder.appendChild(count);

  folder.addEventListener("click", function () {
    openFolder(i);
  });

  folders.appendChild(folder);
  folderButtons.push(folder);
}


function updateCounts() {
  for (let i = 0; i < 48; i++) {
    let count = 0;
    for (let j = 0; j < allAnswers.length; j++) {
      if (allAnswers[j].question === i) {
        count = count + 1;
      }
    }

    const folder = folderButtons[i];
    let label = " responses";
    if (count === 1) {
      label = " response";
    }
    folder.querySelector(".folder__count").textContent = count + label;

    if (count > 0) {
      folder.classList.remove("is-empty");
    } else {
      folder.classList.add("is-empty");
    }
  }

  totalText.textContent = allAnswers.length;
}


function openFolder(index) {
  openIndex = index;
  viewerNumber.textContent = index + 1;
  viewerQuestion.textContent = questions[index % questions.length];


  viewerList.innerHTML = "";
  for (let j = allAnswers.length - 1; j >= 0; j--) {
    if (allAnswers[j].question === index) {
      viewerList.appendChild(makeLetter(allAnswers[j]));
    }
  }


  if (viewerList.children.length === 0) {
    const empty = document.createElement("p");
    empty.classList.add("viewer__empty");
    empty.textContent = "No one has written to Earth here yet.";
    viewerList.appendChild(empty);
  }

  viewer.classList.add("is-open");
}

function closeFolder() {
  openIndex = -1;
  viewer.classList.remove("is-open");
}

viewerClose.addEventListener("click", closeFolder);


viewer.addEventListener("click", function (event) {
  if (event.target === viewer) {
    closeFolder();
  }
});


document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeFolder();
  }
});


function makeLetter(answer) {
  const item = document.createElement("li");
  item.classList.add("letter");

  const to = document.createElement("p");
  to.classList.add("letter__to");
  to.textContent = "Dear Earth,";

  const text = document.createElement("p");
  text.classList.add("letter__text");
  text.textContent = answer.text;

  const from = document.createElement("p");
  from.classList.add("letter__from");
  from.textContent = "— guest " + answer.guest + ", " + formatTime(answer.time);

  item.appendChild(to);
  item.appendChild(text);
  item.appendChild(from);
  return item;
}

function twoDigits(number) {
  if (number < 10) {
    return "0" + number;
  }
  return String(number);
}

function formatTime(time) {
  const date = new Date(time);
  const hours = twoDigits(date.getHours());
  const minutes = twoDigits(date.getMinutes());
  return hours + ":" + minutes;
}


let address = "ws://" + location.host;
if (location.protocol === "https:") {
  address = "wss://" + location.host;
}

const socket = new WebSocket(address);

socket.addEventListener("message", function (event) {
  const data = JSON.parse(event.data);


  if (data.type === "history") {
    allAnswers = data.answers;
    updateCounts();
  }


  if (data.type === "answer") {
    allAnswers.push(data.answer);
    updateCounts();


    if (data.answer.question === openIndex) {
      const empty = viewerList.querySelector(".viewer__empty");
      if (empty) {
        empty.remove();
      }
      viewerList.prepend(makeLetter(data.answer));
    }
  }
});
