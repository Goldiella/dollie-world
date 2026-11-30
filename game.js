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
  const ids = ["hair","top","bottom","shoes","accessory","hairColor","skinTone"];
  const look = {name,gender};
  ids.forEach(id => look[id] = $(id).value);
  $("avatarName").textContent = name;
  $("avatarHair").title = look.hair;
  $("avatarHair").style.backgroundColor = look.hairColor;
  document.querySelector(".face").style.backgroundColor = look.skinTone;
  document.querySelector(".neck").style.backgroundColor = look.skinTone;
  $("avatarTop").textContent = look.top.toUpperCase();
  $("avatarBottom").title = look.bottom;
  $("avatarShoes").title = look.shoes;
  const icons = {"Star clips":"✦","Headphones":"♫","Cap":"⌃","Bow":"🎀","Round glasses":"◎","None":""};
  $("avatarAccessory").textContent = icons[look.accessory] ?? "✦";
  const note = [name,look.hair+" hair",look.top,look.bottom,look.shoes,look.accessory].filter(Boolean).join(" · ");
  $("lookNote").textContent = note;
  document.getElementById("avatar").style.setProperty("--top-color", ({
    "Star shirt":"#d77eae","Hoodie":"#8c78c5","Classic tee":"#63a8a1","Jacket":"#d18c57",
    "Bow blouse":"#e68caf","Varsity sweater":"#668bb9","Denim jacket":"#547eae"
  })[look.top] || "#d77eae");
  document.getElementById("avatar").style.setProperty("--bottom-color", ({
    "Wide-leg trousers":"#403a67","Skirt":"#9a557e","Jeans":"#344f79","Shorts":"#527b69",
    "Overalls":"#4d7193","Pleated skirt":"#725184"
  })[look.bottom] || "#403a67");
  localStorage.setItem("dollie-look", JSON.stringify(look));
}
$("saveLook").addEventListener("click", updateLook);
["nickname","hair","top","bottom","shoes","accessory","hairColor","skinTone"].forEach(id => $(id).addEventListener("change", updateLook));
$("randomLook").addEventListener("click", () => {
  ["hair","top","bottom","shoes","accessory","hairColor","skinTone"].forEach(id => {
    const select=$(id);select.selectedIndex=Math.floor(Math.random()*select.options.length);
  });
  updateLook();
});
try {
  const saved = JSON.parse(localStorage.getItem("dollie-look") || "null");
  if (saved) {
    $("nickname").value = saved.name === "Your character" ? "" : saved.name;
    gender = saved.gender || "girl";
    document.querySelectorAll("[data-gender]").forEach(b => b.classList.toggle("selected", b.dataset.gender === gender));
    $("avatar").className = "avatar " + gender;
    ["hair","top","bottom","shoes","accessory","hairColor","skinTone"].forEach(id => {
      if (saved[id]) $(id).value = saved[id];
    });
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
        const roomId=button.dataset.room;
        if(!roomRewards.includes(roomId)){
          roomRewards.push(roomId);localStorage.setItem("dollie-room-rewards",JSON.stringify(roomRewards));
          dollieCoins+=15;updateCoinDisplay();$("shopMessage").textContent="You earned 15 Dollie coins for exploring!";
        }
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


// Safe social feature preview. Demo profiles and preset messages stay on this device.
const demoProfiles = [
  {id:"luna",name:"LunaStar",tag:"Loves stargazing",icon:"☾"},
  {id:"berry",name:"BerryPop",tag:"Outfit designer",icon:"♡"},
  {id:"nova",name:"NovaSkies",tag:"Music fan",icon:"✦"}
];
const presetMessages = ["Hi! Want to explore a room?","Your outfit looks lovely!","Let's try the Star Mall!","That was fun. See you later!","Would you like to play a mini-challenge?","Thanks for being kind!"];
let friendIds = JSON.parse(localStorage.getItem("dollie-friends") || "[]");
let blockedIds = JSON.parse(localStorage.getItem("dollie-blocked") || "[]");
let selectedFriend = null;
let localChats = JSON.parse(localStorage.getItem("dollie-demo-chats") || "{}");
function saveSocial(){localStorage.setItem("dollie-friends",JSON.stringify(friendIds));localStorage.setItem("dollie-blocked",JSON.stringify(blockedIds));localStorage.setItem("dollie-demo-chats",JSON.stringify(localChats));}
function renderSocial(){
  const suggestions=$("suggestedFriends"), list=$("friendList");
  suggestions.replaceChildren();list.replaceChildren();
  demoProfiles.filter(p=>!friendIds.includes(p.id)&&!blockedIds.includes(p.id)).forEach(p=>{
    const row=document.createElement("div");row.className="friend-row";
    row.innerHTML='<span class="friend-avatar"></span><span class="friend-info"><strong></strong><small></small></span><button class="small-action" type="button">Add</button>';
    row.querySelector(".friend-avatar").textContent=p.icon;row.querySelector("strong").textContent=p.name;row.querySelector("small").textContent=p.tag;
    row.querySelector("button").addEventListener("click",()=>{friendIds.push(p.id);saveSocial();renderSocial();});
    suggestions.append(row);
  });
  if(!suggestions.children.length){const empty=document.createElement("p");empty.className="empty-state";empty.textContent="You've added all the sample profiles!";suggestions.append(empty);}
  friendIds.filter(id=>!blockedIds.includes(id)).forEach(id=>{
    const p=demoProfiles.find(x=>x.id===id);if(!p)return;
    const row=document.createElement("div");row.className="friend-row";
    row.innerHTML='<span class="friend-avatar"></span><span class="friend-info"><strong></strong><small>Sample friend</small></span><button class="small-action open-chat" type="button">Chat</button><button class="small-action remove-friend" type="button">Remove</button><button class="small-action block-friend" type="button">Block</button>';
    row.querySelector(".friend-avatar").textContent=p.icon;row.querySelector("strong").textContent=p.name;
    row.querySelector(".open-chat").addEventListener("click",()=>selectDemoFriend(id));
    row.querySelector(".remove-friend").addEventListener("click",()=>{friendIds=friendIds.filter(x=>x!==id);if(selectedFriend===id)selectedFriend=null;saveSocial();renderSocial();renderChat();});
    row.querySelector(".block-friend").addEventListener("click",()=>{blockedIds.push(id);friendIds=friendIds.filter(x=>x!==id);if(selectedFriend===id)selectedFriend=null;saveSocial();renderSocial();renderChat();});
    list.append(row);
  });
  if(!list.children.length){const empty=document.createElement("p");empty.className="empty-state";empty.textContent="No friends yet. Add a sample profile above.";list.append(empty);}
}
function selectDemoFriend(id){selectedFriend=id;const p=demoProfiles.find(x=>x.id===id);$("chatWith").textContent="Chat preview with "+p.name;$("chatNotice").textContent="Demo only: your preset messages stay on this device and are not delivered to anyone.";renderChat();}
function renderChat(){
  const log=$("chatLog");log.replaceChildren();
  if(!selectedFriend||!friendIds.includes(selectedFriend)||blockedIds.includes(selectedFriend)){const empty=document.createElement("p");empty.className="empty-state";empty.textContent="Choose one of your sample friends to preview the chat.";log.append(empty);return;}
  const messages=localChats[selectedFriend]||[];
  if(!messages.length){const empty=document.createElement("p");empty.className="empty-state";empty.textContent="Say hello with one of the preset messages below.";log.append(empty);}
  messages.forEach(m=>{const bubble=document.createElement("div");bubble.className="chat-bubble me";bubble.textContent=m;log.append(bubble);});
  log.scrollTop=log.scrollHeight;
}
const safeMessages=$("safeMessages");
presetMessages.forEach(message=>{const button=document.createElement("button");button.type="button";button.textContent=message;button.addEventListener("click",()=>{
  if(!selectedFriend||!friendIds.includes(selectedFriend)||blockedIds.includes(selectedFriend)){ $("chatNotice").textContent="Choose a sample friend first.";return;}
  localChats[selectedFriend]=localChats[selectedFriend]||[];localChats[selectedFriend].push(message);saveSocial();renderChat();
});safeMessages.append(button);});
renderSocial();renderChat();

// Local wardrobe shop: cosmetic unlocks use pretend coins, never real payments.
const shopCatalog = [
  {id:"pastel-hoodie",name:"Pastel Cloud Hoodie",type:"top",value:"Pastel Cloud Hoodie",price:35,icon:"☁",description:"A soft pastel hoodie for a cosy look."},
  {id:"moon-skirt",name:"Moonbeam Skirt",type:"bottom",value:"Moonbeam Skirt",price:30,icon:"☾",description:"A dreamy skirt with a little starlight."},
  {id:"sparkle-boots",name:"Starlight Boots",type:"shoes",value:"Starlight Boots",price:40,icon:"✧",description:"A shiny finishing touch for your outfit."},
  {id:"heart-bag",name:"Heart Bag",type:"accessory",value:"Heart Bag",price:25,icon:"♡",description:"A tiny heart-themed accessory."},
  {id:"royal-jacket",name:"Royal Night Jacket",type:"top",value:"Royal Night Jacket",price:55,icon:"♛",description:"A special jacket for a night out."},
  {id:"flower-crown",name:"Flower Crown",type:"accessory",value:"Flower Crown",price:35,icon:"❀",description:"A sweet flower crown for your doll."}
];
const savedCoinBalance=localStorage.getItem("dollie-coins");
let dollieCoins = savedCoinBalance===null ? 100 : Number(savedCoinBalance);
if(!Number.isFinite(dollieCoins)||dollieCoins<0)dollieCoins=100;
let ownedShopItems = JSON.parse(localStorage.getItem("dollie-owned-items")||"[]");
let roomRewards = JSON.parse(localStorage.getItem("dollie-room-rewards")||"[]");
function updateCoinDisplay(){
  $("coinBalance").textContent=dollieCoins;
  localStorage.setItem("dollie-coins",String(dollieCoins));
}
function renderShop(){
  const container=$("shopItems");container.replaceChildren();
  shopCatalog.forEach(item=>{
    const owned=ownedShopItems.includes(item.id);
    const card=document.createElement("article");card.className="shop-item";
    const art=document.createElement("div");art.className="shop-item-art";art.textContent=item.icon;
    const title=document.createElement("h3");title.textContent=item.name;
    const desc=document.createElement("p");desc.textContent=item.description;
    const price=document.createElement("div");price.className="shop-price";price.textContent=owned?"Unlocked":"✦ "+item.price+" coins";
    const action=document.createElement("button");action.type="button";action.className="shop-buy";action.textContent=owned?"Unlocked ✓":"Unlock item";
    action.disabled=owned;
    action.addEventListener("click",()=>{
      if(ownedShopItems.includes(item.id))return;
      if(dollieCoins<item.price){$("shopMessage").textContent="Not quite enough coins yet. Try a room activity to earn more!";return;}
      dollieCoins-=item.price;ownedShopItems.push(item.id);
      localStorage.setItem("dollie-owned-items",JSON.stringify(ownedShopItems));
      addShopOption(item);updateCoinDisplay();renderShop();
      $("shopMessage").textContent=item.name+" unlocked! Choose it in your dressing room.";
    });
    card.append(art,title,desc,price,action);container.append(card);
  });
}
function addShopOption(item){
  const select=$(item.type);
  if(!Array.from(select.options).some(option=>option.value===item.value)){
    const option=document.createElement("option");option.value=item.value;option.textContent=item.value;select.append(option);
  }
}
shopCatalog.filter(item=>ownedShopItems.includes(item.id)).forEach(addShopOption);
updateCoinDisplay();renderShop();


// Walk-around controls inspired by the simple WASD / drag movement style.
(() => {
  const stage = $("avatar")?.closest(".stage");
  const avatar = $("avatar");
  if (!stage || !avatar) return;
  let moveX = 0, moveY = 18, dragging = false, pointerStart = null;
  const clamp = () => {
    const maxX = Math.max(0, stage.clientWidth / 2 - 82);
    const maxY = Math.max(35, stage.clientHeight - 300);
    moveX = Math.max(-maxX, Math.min(maxX, moveX));
    moveY = Math.max(-35, Math.min(maxY, moveY));
    avatar.style.setProperty("--move-x", moveX + "px");
    avatar.style.setProperty("--move-y", moveY + "px");
  };
  const move = (dx, dy) => { moveX += dx; moveY += dy; clamp(); };
  const stationSelect = {hair:"hair",top:"top",bottom:"bottom",shoes:"shoes",accessory:"accessory"};
  function visitStation(type) {
    const select = $(stationSelect[type]);
    if (!select) return;
    const station = stage.querySelector('[data-station="'+type+'"]');
    const r = station.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const targetX = r.left - sr.left + r.width/2 - stage.clientWidth/2;
    const targetY = r.top - sr.top + r.height/2 - 175;
    moveX = targetX; moveY = targetY; clamp();
    select.focus({preventScroll:true});
    $("lookNote").textContent = "At the " + type + " station — choose an option to change your look!";
    select.click();
  }
  stage.querySelectorAll("[data-station]").forEach(button => {
    button.addEventListener("click", () => visitStation(button.dataset.station));
  });
  const directions = {w:[0,-16],arrowup:[0,-16],s:[0,16],arrowdown:[0,16],a:[-16,0],arrowleft:[-16,0],d:[16,0],arrowright:[16,0]};
  window.addEventListener("keydown", event => {
    const tag = event.target?.tagName?.toLowerCase();
    // Keep movement active even when a movement button was clicked last.
    if (["input","select","textarea"].includes(tag) || event.target?.isContentEditable) return;
    const key = event.key.toLowerCase();
    if (directions[key]) { event.preventDefault(); move(...directions[key]); }
    if (key === "e") {
      const stations = [...stage.querySelectorAll("[data-station]")];
      if (stations.length) {
        const nearest = stations.map(b => {
          const r=b.getBoundingClientRect(), s=stage.getBoundingClientRect();
          const x=r.left-s.left+r.width/2-stage.clientWidth/2;
          const y=r.top-s.top+r.height/2-175;
          return {type:b.dataset.station,d:Math.hypot(x-moveX,y-moveY)};
        }).sort((a,b)=>a.d-b.d)[0];
        visitStation(nearest.type);
      }
    }
  });
  stage.addEventListener("pointerdown", event => {
    if (event.target.closest("button")) return;
    dragging = true; pointerStart = {x:event.clientX,y:event.clientY};
    avatar.classList.add("dragging");
    try { stage.setPointerCapture(event.pointerId); } catch (_) {}
  });
  stage.addEventListener("pointermove", event => {
    if (!dragging || !pointerStart) return;
    move(event.clientX-pointerStart.x,event.clientY-pointerStart.y);
    pointerStart={x:event.clientX,y:event.clientY};
  });
  const stopDrag = () => { dragging=false;pointerStart=null;avatar.classList.remove("dragging"); };
  stage.addEventListener("pointerup",stopDrag);
  stage.addEventListener("pointercancel",stopDrag);
  stage.querySelectorAll("[data-move]").forEach(button => {
    const delta={up:[0,-18],down:[0,18],left:[-18,0],right:[18,0]}[button.dataset.move];
    button.addEventListener("click",()=>move(...delta));
  });
  window.addEventListener("resize",clamp);
  clamp();
})();
