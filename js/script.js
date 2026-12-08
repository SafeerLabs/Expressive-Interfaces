// Between Stations
// you have to tune the radio to hear the stories

// get all the elements
const canvas = document.getElementById("speaker");
const ctx = canvas.getContext("2d");

let page = document.getElementById("page");
let intro = document.getElementById("intro");
let radio = document.getElementById("radio");
let dial = document.getElementById("dial");
let needle = document.getElementById("needle");
let knob = document.getElementById("knob");
let frequencyText = document.getElementById("frequency");
let powerBtn = document.getElementById("power-btn");
let powerLight = document.getElementById("power-light");
let downBtn = document.getElementById("down-btn");
let upBtn = document.getElementById("up-btn");
let instructions = document.getElementById("instructions");
let broadcast = document.getElementById("broadcast");
let stationName = document.getElementById("station-name");
let message = document.getElementById("message");
let counter = document.getElementById("counter");
let ending = document.getElementById("ending");
let endingTime = document.getElementById("ending-time");
let againBtn = document.getElementById("again-btn");
let staticSound = document.getElementById("static-sound");

// the stations
// each station is at the same number in every arry
// number 5 is the secret station

let stationFreqs = [88.3, 91.7, 96.1, 101.5, 106.9, 99.9];

let stationNames = [
  "88.3 FM - Kitchen Radio",
  "91.7 FM - Departures",
  "96.1 FM - Weather Report",
  "101.5 FM - Two Languages",
  "106.9 FM - Late Night",
  "99.9 FM - Between",
];

let stationMessages = [
  "Every morning at home the radio was on in the kitchen. Nobody really listened to it but I miss hearing it.",
  "When we moved we could only bring two suitcases each. I remember the airport being really loud and not knowing how I was supposed to feel.",
  "I still check the weather back home every day, even though I live here now.",
  "I speak English at school and a different language at home. When I call my grandparents I mix both and they still understand me.",
  "Because of the time difference, when it's night here it's already morning back home. So I usually call my family really late.",
  "This station isn't home and it isn't here. It's somewhere in between, and I think that's where I am.",
];

let stationColors = ["sienna", "steelblue", "cadetblue", "rebeccapurple", "midnightblue", "black"];

let stationSounds = [
  document.getElementById("sound0"),
  document.getElementById("sound1"),
  document.getElementById("sound2"),
  document.getElementById("sound3"),
  document.getElementById("sound4"),
  document.getElementById("sound5"),
];

let found = [false, false, false, false, false, false];

// characters for the static in the text
let noise = ["#", "%", "&", "*", "@", "+", "=", "/", "?", "!", "~"];

// variables
let isOn = false;
let frequency = 87.9;
let isDragging = false;
let lastX = 0;
let signal = 0; // 0 is only static and 1 is tuned in perfectly
let nearest = 0; // the nmber of the closest station
let tunedTime = 0;
let isTuned = false;
let tunedStation = -1;
let foundCount = 0;
let secretUnlocked = false;
let secretFound = false;
let seconds = 0;
let time = 0;

// all the station sounds start at volume 0
for (let i = 0; i < stationSounds.length; i++) {
  stationSounds[i].volume = 0;
}

// weather api (real weather in toronto)
const apiURL =
  "https://api.open-meteo.com/v1/forecast?latitude=43.65&longitude=-79.38&current=temperature_2m,wind_speed_10m";

fetch(apiURL)
  .then((response) => response.json())
  .then((data) => {
    console.log(data);
    let temp = data.current.temperature_2m;
    let wind = data.current.wind_speed_10m;

    let feeling = "";
    if (temp < 0) {
      feeling = "That is way too cold.";
    } else if (temp < 15) {
      feeling = "Still pretty cold.";
    } else {
      feeling = "Not bad today.";
    }

    stationMessages[2] =
      "Right now in Toronto it is " +
      temp +
      " degrees and the wind is " +
      wind +
      " km/h. " +
      feeling +
      " I still check the weather back home every day too.";
  })
  .catch((error) => {
    console.error("Error:", error);
  });

// moves the needle and the knob
function updateDial() {
  let percent = ((frequency - 87.5) / 20.5) * 100;
  needle.style.left = percent + "%";

  let angle = (frequency - 87.5) * 18;
  knob.style.transform = "rotate(" + angle + "deg)";

  frequencyText.innerHTML = frequency.toFixed(1) + " FM";
}

function changeFrequency(amount) {
  if (isOn == true) {
    frequency = frequency + amount;

    // dont go past the ends of the dial
    if (frequency < 87.5) {
      frequency = 87.5;
    }
    if (frequency > 108) {
      frequency = 108;
    }

    updateDial();
    checkSignal();
  }
}

// finds the closest station and how strong the signal is
function checkSignal() {
  let closest = 100;

  for (let i = 0; i < stationFreqs.length; i++) {
    // the secret station dosent count untill its unlocked
    if (i < 5 || secretUnlocked == true) {
      let distance = frequency - stationFreqs[i];
      if (distance < 0) {
        distance = distance * -1;
      }
      if (distance < closest) {
        closest = distance;
        nearest = i;
      }
    }
  }

  signal = 1 - closest / 0.8;
  if (signal < 0) {
    signal = 0;
  }

  // more signal = less static
  staticSound.volume = 1 - signal * 0.9;

  // you can only hear the closest station
  for (let i = 0; i < stationSounds.length; i++) {
    if (i == nearest) {
      stationSounds[i].volume = signal;
    } else {
      stationSounds[i].volume = 0;
    }
  }
}

// replaces rndom letters with noise. weaker signal = more noise
function messUpText(text) {
  let newText = "";
  for (let i = 0; i < text.length; i++) {
    if (text[i] == " ") {
      newText += " ";
    } else if (Math.random() > signal) {
      newText += noise[Math.floor(Math.random() * noise.length)];
    } else {
      newText += text[i];
    }
  }
  return newText;
}

// when you stay on a station long enough
function tuneIn() {
  isTuned = true;
  tunedStation = nearest;
  message.innerHTML = stationMessages[nearest];
  stationName.innerHTML = stationNames[nearest];
  document.body.style.backgroundColor = stationColors[nearest];

  // first time finding this station
  if (found[nearest] == false) {
    found[nearest] = true;
    document.getElementById("marker" + nearest).className = "marker found";

    if (nearest < 5) {
      foundCount++;
      counter.innerHTML = "stations found: " + foundCount + " / 5";
    }

    if (foundCount == 5 && secretUnlocked == false) {
      secretUnlocked = true;
      document.getElementById("marker5").style.display = "block";
      instructions.innerHTML = "A new station showed up on the dial!";
    }

    if (nearest == 5) {
      secretFound = true;
      instructions.innerHTML = "Turn the radio off when you're done.";
    }
  }
}

function lostStation() {
  isTuned = false;
  tunedTime = 0;
  document.body.style.backgroundColor = "dimgray";
}

// this runs 10 times every second
function checkStation() {
  if (isOn == true) {
    if (signal > 0.88) {
      // if you went straight to a diffrent station
      if (isTuned == true && nearest != tunedStation) {
        lostStation();
      }

      tunedTime = tunedTime + 100;
      if (tunedTime >= 1500 && isTuned == false) {
        tuneIn();
      }
    } else {
      tunedTime = 0;
      if (isTuned == true) {
        lostStation();
      }
    }

    // if its not tuned in the words are messed up
    if (isTuned == false) {
      message.innerHTML = messUpText(stationMessages[nearest]);
      if (signal > 0.5) {
        stationName.innerHTML = stationNames[nearest];
      } else {
        stationName.innerHTML = "searching...";
      }
    }
  }
}

setInterval(checkStation, 100);

// counts how long the radio is on
function countTime() {
  if (isOn == true) {
    seconds++;
  }
}

setInterval(countTime, 1000);

// power button
function powerClicked() {
  if (isOn == false) {
    turnOn();
  } else {
    turnOff();
  }
}

function turnOn() {
  isOn = true;
  powerBtn.innerHTML = "OFF";
  powerLight.style.backgroundColor = "red";
  document.body.style.backgroundColor = "dimgray";

  staticSound.play();
  for (let i = 0; i < stationSounds.length; i++) {
    stationSounds[i].play();
  }

  updateDial();
  checkSignal();

  if (secretUnlocked == false) {
    // you cant drag the knob on a phone so it says something diffrent
    if (page.className == "small") {
      instructions.innerHTML = "Tap the dial or use the - and + buttons to find a station.";
    } else {
      instructions.innerHTML =
        "Drag the knob to find a station. (you can also scroll, click the dial or use the arrow keys)";
    }
  }
}

function turnOff() {
  isOn = false;
  isTuned = false;
  tunedTime = 0;
  tunedStation = -1;
  powerBtn.innerHTML = "ON";
  powerLight.style.backgroundColor = "#550000";
  document.body.style.backgroundColor = "#333333";

  staticSound.pause();
  for (let i = 0; i < stationSounds.length; i++) {
    stationSounds[i].pause();
  }

  message.innerHTML = "";
  stationName.innerHTML = "";
  frequencyText.innerHTML = "--.- FM";

  if (secretFound == true) {
    showEnding();
  } else {
    instructions.innerHTML = "Turn on the radio to start.";
  }
}

// ending
function showEnding() {
  radio.style.opacity = 0;
  broadcast.style.opacity = 0;
  instructions.innerHTML = "";

  let minutes = Math.floor(seconds / 60);
  let secs = seconds % 60;
  endingTime.innerHTML = "You listened for " + minutes + " min " + secs + " sec.";

  // wait for the radio to fade out
  setTimeout(hideRadio, 2000);
}

function hideRadio() {
  intro.style.display = "none";
  radio.style.display = "none";
  broadcast.style.display = "none";
  ending.style.display = "block";
  setTimeout(fadeInEnding, 100);
}

function fadeInEnding() {
  ending.style.opacity = 1;
}

function againClicked() {
  window.location.reload();
}

// dragging the knob
function knobGrabbed(event) {
  isDragging = true;
  lastX = event.clientX;
  event.preventDefault(); // so it dosent highlight text when you drag
}

function mouseMoved(event) {
  if (isDragging == true) {
    let moved = event.clientX - lastX;
    lastX = event.clientX;
    changeFrequency(moved * 0.03);
  }
}

function mouseReleased() {
  isDragging = false;
}

// scrolling over the radio
function wheelTurned(event) {
  if (isOn == true) {
    event.preventDefault(); // stops the page from scrolling
    if (event.deltaY < 0) {
      changeFrequency(0.1);
    } else {
      changeFrequency(-0.1);
    }
  }
}

// clicking on the dial moves the needle to that positon
function dialClicked(event) {
  if (isOn == true) {
    const rect = dial.getBoundingClientRect();
    let x = event.clientX - rect.left;
    frequency = 87.5 + (x / rect.width) * 20.5;
    changeFrequency(0);
  }
}

function downClicked() {
  changeFrequency(-0.1);
}

function upClicked() {
  changeFrequency(0.1);
}

function keyPressed(event) {
  if (event.key == "ArrowLeft") {
    event.preventDefault();
    downClicked();
  }
  if (event.key == "ArrowRight") {
    event.preventDefault();
    upClicked();
  }
}

powerBtn.addEventListener("click", powerClicked);
downBtn.addEventListener("click", downClicked);
upBtn.addEventListener("click", upClicked);
againBtn.addEventListener("click", againClicked);
knob.addEventListener("mousedown", knobGrabbed);
document.addEventListener("mousemove", mouseMoved);
document.addEventListener("mouseup", mouseReleased);
radio.addEventListener("wheel", wheelTurned);
dial.addEventListener("click", dialClicked);
document.addEventListener("keydown", keyPressed);

// speaker animation (canvas)
function animate() {
  time++;

  // background
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (isOn == true) {
    // static dots, more dots when the signal is bad
    let dots = Math.floor(1000 * (1 - signal)) + 20;
    ctx.fillStyle = "white";
    for (let i = 0; i < dots; i++) {
      let x = Math.random() * canvas.width;
      let y = Math.random() * canvas.height;
      ctx.fillRect(x, y, 2, 2);
    }

    // sound wave, its smooth when tuned in and messy when its not
    ctx.strokeStyle = "lime";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= canvas.width; x += 4) {
      let wave = Math.sin(x * 0.05 + time * 0.1) * 45 * signal;
      let messy = (Math.random() - 0.5) * 40 * (1 - signal);
      let y = canvas.height / 2 + wave + messy;
      if (x == 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }

  requestAnimationFrame(animate); // repeat
}

animate();

// check the screen size for phones
function checkSize() {
  if (window.innerWidth < 700) {
    page.className = "small";
  } else {
    page.className = "";
  }
}

window.onresize = checkSize;
checkSize();
