const http = require("http");
const fs = require("fs");
const path = require("path");
const { WebSocketServer } = require("ws");

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "answers.json");


let answers = [];

if (fs.existsSync(DATA_FILE)) {
  answers = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveAnswers() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(answers, null, 2));
}


const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml"
};

const server = http.createServer(function (request, response) {
  let fileName = request.url;
  if (fileName === "/") {
    fileName = "/index.html";
  }

  const allowed = [
    "/index.html", "/style.css", "/script.js", "/logo.svg", "/questions.js",
    "/archive.html", "/archive.css", "/archive.js"
  ];
  if (!allowed.includes(fileName)) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }

  const filePath = path.join(__dirname, fileName);
  const type = types[path.extname(fileName)];

  fs.readFile(filePath, function (error, content) {
    if (error) {
      response.writeHead(500);
      response.end("Error");
      return;
    }
    response.writeHead(200, { "Content-Type": type });
    response.end(content);
  });
});


const wss = new WebSocketServer({ server: server });

wss.on("connection", function (socket) {
  socket.send(JSON.stringify({ type: "history", answers: answers }));


  socket.on("message", function (message) {
    const data = JSON.parse(message);

    const text = String(data.text).trim().slice(0, 280);
    if (text === "") {
      return;
    }

    const answer = {
      question: Number(data.question),
      guest: String(data.guest).slice(0, 4),
      text: text,
      time: Date.now()
    };

    answers.push(answer);
    saveAnswers();


    const outgoing = JSON.stringify({ type: "answer", answer: answer });
    wss.clients.forEach(function (client) {
      if (client.readyState === 1) {
        client.send(outgoing);
      }
    });
  });
});

server.listen(PORT, function () {
  console.log("Dear Earth is running at http://localhost:" + PORT);
});
