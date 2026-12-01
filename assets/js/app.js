const seedEvents = [
  {id:1,title:"Build Your First Website",club:"Tech Society",category:"Technology",date:futureDate(4),venue:"Computer Lab 2",seats:32,description:"A beginner-friendly session to create and publish your first webpage.",symbol:"⌘",registered:18},
  {id:2,title:"Rhythm & Colours Night",club:"Cultural Committee",category:"Culture",date:futureDate(8),venue:"Open Air Theatre",seats:120,description:"An evening of performances, creative expression and campus fun.",symbol:"✺",registered:74},
  {id:3,title:"Inter-Department Football",club:"Sports Club",category:"Sports",date:futureDate(11),venue:"College Ground",seats:40,description:"Bring your team spirit and join the friendly campus tournament.",symbol:"⚽",registered:26},
  {id:4,title:"Design Thinking Workshop",club:"Innovation Cell",category:"Workshop",date:futureDate(6),venue:"Seminar Hall",seats:45,description:"Learn how to turn everyday problems into thoughtful solutions.",symbol:"✎",registered:21},
  {id:5,title:"Acoustic Open Mic",club:"Music Club",category:"Music",date:futureDate(14),venue:"Student Courtyard",seats:55,description:"Share a song, a poem or simply enjoy performances by students.",symbol:"♫",registered:39},
  {id:6,title:"CodeSprint Mini Hackathon",club:"Developer Student Club",category:"Technology",date:futureDate(18),venue:"Innovation Lab",seats:60,description:"Team up, solve a challenge and present your creative prototype.",symbol:"</>",registered:42}
];
function futureDate(days){const d=new Date();d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)}
const storageKeys={events:"campusconnect_events_v1",registrations:"campusconnect_registrations_v1"};
function load(key,fallback){try{const value=localStorage.getItem(key);return value?JSON.parse(value):fallback}catch{return fallback}}
let events=load(storageKeys.events,seedEvents);
let registrations=load(storageKeys.registrations,[]);
let activeCategory="All";
const $=id=>document.getElementById(id);
const safeSave=()=>{localStorage.setItem(storageKeys.events,JSON.stringify(events));localStorage.setItem(storageKeys.registrations,JSON.stringify(registrations))};
function formatDate(date){return new Date(date+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
function categoryClass(category){return "cover-"+category.toLowerCase()}
function renderEvents(){
  const query=$("searchInput").value.trim().toLowerCase();
  const category=$("categoryFilter").value;
  const sort=$("sortFilter").value;
  let shown=events.filter(e=>(activeCategory==="All"||e.category===activeCategory)&&(category==="All"||e.category===category)&&[e.title,e.club,e.description,e.venue].join(" ").toLowerCase().includes(query));
  shown.sort(sort==="popular"?(a,b)=>b.registered-a.registered:(a,b)=>a.date.localeCompare(b.date));
  $("eventGrid").innerHTML=shown.map(e=>{
    const isRegistered=registrations.includes(e.id);
    const full=e.seats<=0;
    return `<article class="event-card"><div class="event-cover ${categoryClass(e.category)}"><span class="cover-symbol">${e.symbol}</span><span class="category-label">${e.category}</span></div><div class="event-body"><div class="event-meta">${formatDate(e.date).toUpperCase()} · ${e.club.toUpperCase()}</div><h3>${escapeHTML(e.title)}</h3><p>${escapeHTML(e.description)}</p><div class="event-details"><span>⌖ ${escapeHTML(e.venue)}</span><span>♧ ${e.registered} joined</span></div><div class="event-footer"><span class="seats">${full?"No seats left":e.seats+" seats left"}</span><button class="${isRegistered?"registered-btn":"register-btn"}" data-action="${isRegistered?"cancel":"register"}" data-id="${e.id}" ${full&&!isRegistered?"disabled":""}>${isRegistered?"✓ Registered":full?"Full":"Register"}</button></div></div></article>`;
  }).join("");
  $("emptyState").classList.toggle("hidden",shown.length>0);
  $("eventGrid").classList.toggle("hidden",shown.length===0);
  $("resultCount").textContent=`${shown.length} event${shown.length===1?"":"s"}`;
  updateStats();
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function updateStats(){
  $("totalEvents").textContent=events.length;
  $("totalCategories").textContent=new Set(events.map(e=>e.category)).size;
  $("myTotal").textContent=registrations.length;
  $("navCount").textContent=registrations.length;
}
function renderRegistrations(){
  const mine=events.filter(e=>registrations.includes(e.id));
  $("registeredList").innerHTML=mine.length?mine.map(e=>`<div class="registered-item"><div><strong>${escapeHTML(e.title)}</strong><small>${formatDate(e.date)} · ${escapeHTML(e.venue)}</small></div><button class="cancel-btn" data-action="cancel" data-id="${e.id}">Cancel</button></div>`).join(""):'<div class="no-registrations">You have not registered for any events yet. Explore the events above and save your spot!</div>';
  updateStats();
}
let toastTimer;
function showToast(message){const toast=$("toast");toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2500)}
function handleEventAction(action,id){
  const event=events.find(e=>e.id===id);if(!event)return;
  if(action==="register"&&!registrations.includes(id)){
    if(event.seats<1){showToast("Sorry, this event is full.");return}
    registrations.push(id);event.seats--;event.registered++;showToast("You're registered for "+event.title+"!");
  }else if(action==="cancel"&&registrations.includes(id)){
    registrations=registrations.filter(item=>item!==id);event.seats++;event.registered=Math.max(0,event.registered-1);showToast("Registration cancelled.");
  }
  safeSave();renderEvents();renderRegistrations();
}
$("eventGrid").addEventListener("click",e=>{const btn=e.target.closest("button[data-action]");if(btn)handleEventAction(btn.dataset.action,Number(btn.dataset.id))});
$("registeredList").addEventListener("click",e=>{const btn=e.target.closest("button[data-action]");if(btn)handleEventAction(btn.dataset.action,Number(btn.dataset.id))});
$("searchInput").addEventListener("input",renderEvents);
$("categoryFilter").addEventListener("change",renderEvents);
$("sortFilter").addEventListener("change",renderEvents);
$("categoryPills").addEventListener("click",e=>{const pill=e.target.closest("button[data-category]");if(!pill)return;activeCategory=pill.dataset.category;document.querySelectorAll(".pill").forEach(p=>p.classList.toggle("selected",p===pill));$("categoryFilter").value="All";renderEvents()});
$("clearFilters").addEventListener("click",()=>{$("searchInput").value="";$("categoryFilter").value="All";$("sortFilter").value="soonest";activeCategory="All";document.querySelectorAll(".pill").forEach(p=>p.classList.toggle("selected",p.dataset.category==="All"));renderEvents()});
function openCreate(){location.hash="create";$("eventForm").querySelector('[name="title"]').focus()}
$("topCreateBtn").addEventListener("click",openCreate);
$("eventForm").querySelector('[name="date"]').min=futureDate(0);
$("eventForm").addEventListener("submit",e=>{
  e.preventDefault();const form=new FormData(e.currentTarget);
  const date=form.get("date");if(date<futureDate(0)){showToast("Please choose today or a future date.");return}
  const event={id:Date.now(),title:form.get("title").trim(),club:form.get("club").trim(),category:form.get("category"),date,venue:form.get("venue").trim(),seats:Number(form.get("seats")),description:form.get("description").trim(),symbol:({Technology:"⌘",Culture:"✺",Sports:"⚽",Workshop:"✎",Music:"♫"})[form.get("category")],registered:0};
  events.unshift(event);safeSave();e.currentTarget.reset();$("eventForm").querySelector('[name="date"]').min=futureDate(0);$("formMessage").textContent="Your event has been published!";renderEvents();showToast("Event published successfully.");location.hash="discover";
});
renderEvents();renderRegistrations();
