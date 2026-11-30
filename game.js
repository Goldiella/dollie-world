const $ = (id) => document.getElementById(id);
let gender = "girl";
document.querySelectorAll("[data-gender]").forEach((button) => {
  button.addEventListener("click", () => {
    gender = button.dataset.gender;
    document.querySelectorAll("[data-gender]").forEach((b) => b.classList.toggle("selected", b === button));
    $("avatar").className = "avatar " + gender;
  });
});
function updateLook() {
  const name = $("nickname").value.trim().slice(0, 16) || "Your character";
  const hair = $("hair").value;
  const top = $("top").value;
  const bottom = $("bottom").value;
  const accessory = $("accessory").value;
  $("avatarName").textContent = name;
  $("avatarHair").title = hair;
  $("avatarTop").textContent = top.toUpperCase();
  $("avatarBottom").title = bottom;
  $("avatarAccessory").textContent = accessory === "None" ? "" : accessory === "Headphones" ? "♫" : accessory === "Cap" ? "⌃" : "✦";
  $("lookNote").textContent = name + " · " + hair + " hair · " + top + " · " + bottom + " · " + accessory;
  localStorage.setItem("dollie-look", JSON.stringify({name, gender, hair, top, bottom, accessory}));
}
$("saveLook").addEventListener("click", updateLook);
["nickname","hair","top","bottom","accessory"].forEach((id) => $(id).addEventListener("change", updateLook));
try {
  const saved = JSON.parse(localStorage.getItem("dollie-look") || "null");
  if (saved) {
    $("nickname").value = saved.name === "Your character" ? "" : saved.name;
    gender = saved.gender || "girl";
    document.querySelectorAll("[data-gender]").forEach((b) => b.classList.toggle("selected", b.dataset.gender === gender));
    $("avatar").className = "avatar " + gender;
    ["hair","top","bottom","accessory"].forEach((id) => { if (saved[id]) $(id).value = saved[id]; });
    updateLook();
  }
} catch (_) {}
let audioContext = null, oscillator = null, musicOn = false;
$("musicButton").addEventListener("click", async () => {
  if (!musicOn) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { $("musicButton").textContent = "♫ Music unavailable"; return; }
    audioContext = audioContext || new Audio();
    await audioContext.resume();
    oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 261.63;
    gain.gain.value = 0.018;
    oscillator.connect(gain); gain.connect(audioContext.destination); oscillator.start();
    musicOn = true;
    $("musicButton").textContent = "♫ Music: On";
  } else {
    if (oscillator) { oscillator.stop(); oscillator.disconnect(); oscillator = null; }
    musicOn = false;
    $("musicButton").textContent = "♫ Music: Off";
  }
});
$("year").textContent = new Date().getFullYear();

// Playable room previews: activities run locally in this browser.
const roomData = {
  mall: { title: "Star Mall", description: "Welcome to the mall! Pick a mini challenge and show off your style.", symbol: "✧", activity: "Mall mini-challenge", prompt: "What should your doll look for today?", choices: ["A sparkling outfit", "A cosy hoodie", "A pair of cool shoes"], replies: ["Sparkle alert! Your doll found a dazzling look.", "Cosy and cute. A perfect shopping choice!", "Fresh shoes, fresh style. Nice pick!"] },
  home: { title: "Dream Homes", description: "Your cosy corner is ready. Choose how to spend a relaxing afternoon.", symbol: "⌂", activity: "At-home activity", prompt: "What are you doing at home?", choices: ["Decorate my room", "Read a good book", "Have a snack break"], replies: ["Your room is getting a dreamy makeover!", "A quiet reading moment. Lovely choice.", "Snack break unlocked. Every home needs one!"] },
  party: { title: "Moonlight Party", description: "The stars are out and the music is playing. Choose your party vibe!", symbol: "♫", activity: "Party time", prompt: "Pick your party mood:", choices: ["Dance time", "Photo booth", "Make a playlist"], replies: ["Dance floor energy! Your doll is having fun.", "Pose, sparkle, snap! Photo booth moment.", "DJ mode activated. Great playlist choice!"] }
};
document.querySelectorAll("[data-room]").forEach((button) => {
  button.addEventListener("click", () => {
    const room = roomData[button.dataset.room];
    if (!room) return;
    $("roomTitle").textContent = room.title;
    $("roomDescription").textContent = room.description;
    $("roomScene").textContent = room.symbol;
    $("activityTitle").textContent = room.activity;
    $("activityPrompt").textContent = room.prompt;
    $("activityFeedback").textContent = "Your room adventure starts here!";
    $("activityChoices").replaceChildren();
    room.choices.forEach((choice, index) => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "activity-choice";
      option.textContent = choice;
      option.addEventListener("click", () => {
        $("activityFeedback").textContent = room.replies[index];
        $("activityChoices").querySelectorAll("button").forEach((item) => item.classList.toggle("selected", item === option));
      });
      $("activityChoices").append(option);
    });
    $("roomExperience").hidden = false;
    $("roomExperience").scrollIntoView({behavior:"smooth", block:"start"});
  });
});
$("leaveRoom").addEventListener("click", () => {
  $("roomExperience").hidden = true;
  document.querySelector(".rooms").scrollIntoView({behavior:"smooth", block:"start"});
});
