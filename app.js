const lessons = [{
  id:"time", phrase:"Can I get a little more time?",
  alternatives:["Could I get a little more time?", "Can I have a little more time?"],
  scenes:[
  {title:"At the restaurant", setup:"Your server is ready to take your order. You are still looking at the menu.",
    alt:"A student with a menu and a waiter in a restaurant.", afterAlt:"The waiter brings the student a glass of water.", stamp:"+ 5 MINUTES",
    outcome:"“Of course!” says the server, bringing you a glass of water. You have five more minutes to choose your lunch."},
  {title:"On a quiz show", setup:"The host has asked the final question. You know the answer, but the clock is about to run out.",
    alt:"A contestant and a host on a quiz show.", afterAlt:"The clock is paused while a camera crew films a commercial.", stamp:"CLOCK PAUSED",
    outcome:"The host pauses the clock. “Take your time. Our sponsors could use another commercial break.”"},
  {title:"At the time machine", setup:"You bought a ticket for yesterday. You spent the whole day looking for your keys. Now you need a few more minutes of yesterday.",
    alt:"A student at the counter of a time machine ticket office.", afterAlt:"The student finds the keys in his pocket as the clerk stamps his ticket.", stamp:"YESTERDAY EXTENDED",
    outcome:"The clerk stamps your ticket. “Ten more minutes of yesterday.” The machine sends you back to just before you put the keys in your pocket."},
  {title:"At the end of the universe", setup:"The universe is scheduled to end in five seconds. You are next in line at the customer service desk.",
    alt:"A student at a customer service counter in outer space.", afterAlt:"The stars light up again while the clerk holds out a survey.", stamp:"UNIVERSE EXTENDED",
    outcome:"The stars come back on. “Of course,” says the clerk. “Before you go, how was your experience with the universe today?”"}
  ]
}, {
  id:"quiet", phrase:"Could you turn it down a little?",
  alternatives:["Can you turn it down a little?", "Could you turn it down a little bit?", "Can you turn it down a little bit?"],
  scenes:[
    {title:"In the living room", setup:"You are doing your homework. Someone is watching TV, and the sound is so loud that you cannot concentrate.",
      alt:"A student tries to do homework beside a loud television.", afterAlt:"A family member turns down the TV and the student goes back to his homework.", stamp:"TV TURNED DOWN",
      outcome:"Your family turns down the TV. You can finally finish your homework."},
    {title:"At band practice", setup:"You are singing with your band. The guitar is so loud that you cannot hear your own voice.",
      alt:"A singer struggles to be heard over a loud guitar amp.", afterAlt:"The guitarist turns down the amp and the band turns to look at the singer.", stamp:"GUITAR TURNED DOWN",
      outcome:"The guitarist turns down the amp. Now everyone can hear you sing. The whole band turns to look at you."},
    {title:"On a mountain", setup:"You shout across the valley. The echo comes back even louder than your voice.",
      alt:"A student calls across a valley and hears a loud echo.", afterAlt:"A much smaller echo comes back across the valley.", stamp:"ECHO TURNED DOWN",
      outcome:"The mountain whispers, “Sorry.” For the rest of the afternoon, it echoes in a whisper."},
    {title:"During a thunderstorm", setup:"You are trying to sleep, but every clap of thunder wakes you up. You look out the window and speak to the clouds.",
      alt:"A thunderclap startles a student in bed while a thunder god strikes his drums.", afterAlt:"The thunder god uses soft mallets and the student sees a tiny lightning bolt.", stamp:"THUNDER TURNED DOWN",
      outcome:"The thunder god switches to soft mallets. The thunder is much quieter now. The lightning still works."}
  ]
}, {
  id:"hold", phrase:"Could you hold this for a second?",
  alternatives:["Can you hold this for a second?", "Could you hold this for one second?", "Can you hold this for one second?"],
  scenes:[
    {title:"On the way to school", setup:"Your shoelace comes undone on the way to school. Your hands are full, and a friend is walking beside you.",
      alt:"A student with an untied shoe carries a paper lunch bag and a book.", afterAlt:"A friend holds the lunch bag while the student ties his shoelace.", stamp:"SHOELACE TIED",
      outcome:"Your friend holds your lunch bag. You tie your shoelace, take back your lunch, and walk to school together."},
    {title:"At the park", setup:"Your family is ready for a photo. You have the camera in one hand and a giant dinosaur balloon in the other.",
      alt:"A student tries to take a family photo while holding a large dinosaur balloon.", afterAlt:"A park visitor holds the balloon, whose huge head peeks into the family photo.", stamp:"PHOTO TAKEN",
      outcome:"Someone holds the balloon for you. The photo comes out beautifully. The dinosaur gets its head in the picture anyway."},
    {title:"At the museum", setup:"You are carrying a large painting when your shoelace comes undone again. The only one nearby is a marble statue.",
      alt:"A student carrying a framed painting stands beside a marble statue with his shoelace undone.", afterAlt:"The marble statue holds the painting while the student ties his shoelace.", stamp:"PAINTING HELD",
      outcome:"The statue reaches down and holds the painting. You tie your shoelace. By the time you stand up, the statue is posing again, this time with the painting."},
    {title:"At the edge of the world", setup:"You meet Atlas, who is holding up the sky. His sandal has come untied. He opens his mouth to ask for help, but you get there first.",
      alt:"Atlas holds the sky with both hands while a student approaches with a paper lunch bag.", afterAlt:"Atlas holds the sky in one hand and the boy’s lunch bag in the other.", stamp:"LUNCH HELD",
      outcome:"Atlas holds up the sky with one hand and your lunch with the other. His sandal is still untied."}
  ]
}];
const byId = (id) => document.getElementById(id);
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const tabs = [];
const lessonTabs = [];
let lessonIndex = 0;
let {phrase, scenes} = lessons[lessonIndex];
let index = 0;
let active;
const normalize = (value) => value.toLowerCase().replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
let targets;

function stopListening() {
  const current = active;
  active = undefined;
  current?.abort();
  byId("speak").textContent = "Start speaking";
}

function showScene(newIndex) {
  stopListening();
  window.speechSynthesis?.cancel();
  index = newIndex;
  const scene = scenes[index];
  byId("title").textContent = scene.title;
  byId("setup").textContent = scene.setup;
  byId("outcome").textContent = scene.outcome;
  byId("art").classList.remove("resolved");
  byId("art").setAttribute("aria-label", scene.alt);
  byId("art").style.backgroundPosition = (index % 2 ? "100%" : "0%") + (index >= 2 ? " 100%" : " 0%");
  byId("stamp").textContent = scene.stamp;
  byId("stamp").hidden = true;
  byId("ending").hidden = true;
  byId("speaking-controls").hidden = false;
  byId("transition").textContent = index === scenes.length - 1
    ? "That was the last scene. Let’s go back to the beginning."
    : "Now, let’s go to the next scene.";
  byId("next").textContent = index === scenes.length - 1 ? "Start over" : "Next scene";
  byId("status").textContent = Recognition ? "" : "Speech recognition is unavailable in this browser.";
  tabs.forEach((tab, i) => {
    if (i === index) tab.setAttribute("aria-current", "step");
    else tab.removeAttribute("aria-current");
  });
}

function reveal(message) {
  stopListening();
  byId("status").textContent = message;
  byId("ending").hidden = false;
  byId("speaking-controls").hidden = true;
  byId("stamp").hidden = false;
  byId("art").classList.add("resolved");
  byId("art").setAttribute("aria-label", scenes[index].afterAlt);
  narrateEnding();
}

function listen() {
  if (active) {
    stopListening();
    byId("status").textContent = "Listening stopped.";
    return;
  }
  window.speechSynthesis?.cancel();
  const recognition = new Recognition();
  recognition.lang = "en-US";
  recognition.maxAlternatives = 3;
  recognition.onstart = () => {
    if (active === recognition) byId("status").textContent = "Listening… Say your line.";
  };
  recognition.onresult = ({results}) => {
    if (active !== recognition) return;
    const alternatives = Array.from(results[results.length - 1], (result) => result.transcript);
    const match = alternatives.find((value) => targets.includes(normalize(value)));
    if (match) reveal("Heard: “" + match + "”");
    else byId("status").textContent = "Heard: “" + alternatives[0] + "” — try the full line again.";
  };
  recognition.onerror = ({error}) => {
    if (active !== recognition) return;
    byId("status").textContent = error === "not-allowed" || error === "service-not-allowed"
      ? "Microphone access is unavailable. Allow access or continue without the mic."
      : "Could not hear the line. Try again or continue without the mic.";
    stopListening();
  };
  recognition.onend = () => {
    if (active !== recognition) return;
    active = undefined;
    byId("speak").textContent = "Start speaking";
    if (byId("status").textContent.startsWith("Listening")) byId("status").textContent = "No line heard. Try again.";
  };
  try {
    active = recognition;
    recognition.start();
    byId("speak").textContent = "Stop listening";
    byId("status").textContent = "Listening is starting…";
  } catch {
    active = undefined;
    byId("status").textContent = "Could not start the microphone.";
  }
}

function selectLesson(newIndex) {
  lessonIndex = newIndex;
  const lesson = lessons[lessonIndex];
  ({phrase, scenes} = lesson);
  targets = [phrase, ...lesson.alternatives].map(normalize);
  byId("phrase").textContent = phrase;
  byId("welcome").hidden = true;
  byId("lessons").hidden = true;
  byId("practice").hidden = false;
  byId("art").dataset.lesson = lesson.id;
  lessonTabs.forEach((button, i) => {
    if (i === lessonIndex) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });
  byId("scenes").replaceChildren();
  tabs.length = 0;
  scenes.forEach(({title}, i) => {
    const tab = document.createElement("button");
    tab.setAttribute("aria-label", title);
    tab.title = title;
    tab.addEventListener("click", () => openScene(i));
    byId("scenes").append(tab);
    tabs.push(tab);
  });
  openScene(0);
  byId("title").focus();
}

lessons.forEach(({id, phrase: label}, i) => {
  const button = document.createElement("button");
  const picture = document.createElement("span");
  picture.className = "art lesson-preview";
  picture.dataset.lesson = id;
  picture.setAttribute("aria-hidden", "true");
  const caption = document.createElement("span");
  caption.className = "lesson-caption";
  caption.textContent = label;
  button.append(picture, caption);
  button.addEventListener("click", () => selectLesson(i));
  byId("lessons").append(button);
  lessonTabs.push(button);
});
byId("speak").disabled = !Recognition;
byId("speak").addEventListener("click", listen);
function narrate(text) {
  stopListening();
  if (byId("status").textContent.startsWith("Listening")) byId("status").textContent = "";
  const synthesis = window.speechSynthesis;
  if (!synthesis) return;
  synthesis.cancel();
  const line = new SpeechSynthesisUtterance(text);
  line.lang = "en-US";
  const voices = synthesis.getVoices().filter((voice) => /^en[-_]US$/i.test(voice.lang));
  const preferredNames = [/google us english/i, /samantha/i, /aria.*natural/i, /jenny.*natural/i, /ava/i];
  const voice = preferredNames.map((name) => voices.find((candidate) => name.test(candidate.name))).find(Boolean)
    || voices.find((candidate) => /natural|enhanced|premium/i.test(candidate.name));
  if (voice) line.voice = voice;
  line.rate = 1;
  synthesis.speak(line);
}

function narrateOpening() {
  const scene = scenes[index];
  narrate(scene.title + ". " + scene.setup + " Now, please say the following phrase. " + phrase);
}

function narrateEnding() {
  narrate(scenes[index].outcome + " " + byId("transition").textContent);
}

function openScene(newIndex) {
  showScene(newIndex);
  narrateOpening();
}

for (const id of ["hear", "replay"]) byId(id).disabled = !window.speechSynthesis;
window.speechSynthesis?.getVoices();
byId("hear").addEventListener("click", () => narrate(phrase));
byId("replay").addEventListener("click", narrateEnding);
byId("skip").addEventListener("click", () => reveal(""));
byId("next").addEventListener("click", () => {openScene((index + 1) % scenes.length); tabs[index].focus();});
byId("again").addEventListener("click", () => {openScene(index); byId("title").focus();});
byId("back").addEventListener("click", () => {
  stopListening();
  window.speechSynthesis?.cancel();
  byId("practice").hidden = true;
  byId("welcome").hidden = false;
  byId("lessons").hidden = false;
  lessonTabs[lessonIndex].focus();
});
