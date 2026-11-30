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