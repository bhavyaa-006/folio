const books = [
  ["Dune","Frank Herbert","Science fiction","A desert planet, a contested inheritance, and a resource every empire needs. Pick this if you love seeing ecology and politics collide."],
  ["The Night Circus","Erin Morgenstern","Fantasy","A circus appears without warning and opens only at dusk. Two young magicians are bound to a contest whose rules they barely understand. Read it slowly for the atmosphere."],
  ["Piranesi","Susanna Clarke","Fantasy","One man maps an endless house of statues, tides, and birds. His careful journals gradually reveal the gaps in his memory. A quiet puzzle for a rainy afternoon."],
  ["Emma","Jane Austen","Romance","A clever matchmaker is convinced she understands everyone around her. The fun is spotting each mistake just before she does."],
  ["Frankenstein","Mary Shelley","Gothic","An ambitious student creates life and abandons it. Stay for the creature’s own account of learning to speak, hope, and resent."],
  ["The Hobbit","J.R.R. Tolkien","Fantasy","A reluctant traveler leaves his comfortable home with thirteen dwarves. A warm adventure for anyone who prefers riddles to sword fights."],
  ["Persuasion","Jane Austen","Romance","Eight years after ending an engagement, Anne Elliot meets her former love again. Every pause and glance matters in this story of second chances."],
  ["The Time Machine","H.G. Wells","Science fiction","A traveler lands in a deceptively peaceful future. A short, unsettling adventure that asks what becomes of a divided society."],
  ["Little Women","Louisa May Alcott","Classics","Four sisters grow up with different ambitions and very little money. Come for Jo’s fierce determination and stay for the arguments around the family table."]
];
books.push(...catalog);
const main = document.querySelector("main");
const dialog = document.querySelector("dialog");
const page = document.body.dataset.page;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const key = "folio-books-v1";
// Carry the shelf through links when browsers isolate local files.
const query = new URLSearchParams(location.search);
let saved = new Set();
try {
  saved = new Set(JSON.parse(localStorage.getItem(key) || "[]"));
} catch {}
function readShelf() {
  if (query.has("saved")) saved = new Set(query.get("saved").split(".").filter(n => /^\d+$/.test(n) && Number(n)<books.length).map(Number));
}
function syncLinks() {
  for (const link of document.querySelectorAll('a[href*=".html"]')) {
    const url = new URL(link.href);
    url.searchParams.set("saved", [...saved].join("."));
    link.href = url;
  }
}
readShelf();
function storeShelf() {
  try { localStorage.setItem(key, JSON.stringify([...saved])); } catch {}
}
storeShelf();
addEventListener("pageshow", event => {
  if (event.persisted) location.reload();
});
function jacket(i) {
  if (i < 9) return `<img src="cover${i}.webp" alt="${books[i][0]}">`;
  const [title, author] = books[i];
  const hue = (i * 137) % 360;
  const size = title.length > 30 ? 10 : title.length > 17 ? 12 : 15;
  return `<span class="jacket design${i%4}" style="--h:${hue};--size:${size}cqw"><b>${title}</b><i></i><span>${author}</span></span>`;
}
function cover(i) {
  return `<button class="volume" data-id="${i}" aria-label="Read about ${books[i][0]}">${jacket(i)}</button>`;
}
function grid(ids) {
  return `<section class="grid">${ids.map(i => `<article>${cover(i)}<h3>${books[i][0]}</h3><small>${books[i][1]}</small></article>`).join("")}</section>`;
}
function showBook(i) {
  const [title, author, genre, note] = books[i];
  dialog.innerHTML = `<button class="close" aria-label="Close">×</button><div class="inspect"><div class="model"><div class="back">${books[i][0]}</div><div class="spine">${author}</div><div class="front">${jacket(i)}</div></div><label>Rotate book<input type="range" min="-180" max="180" value="-20" aria-label="Rotate book"></label></div><div><label>${genre}</label><h2>${title}</h2><strong>${author}</strong><p>${note}</p>${books[i][4] ? `<a class="source" href="https://www.gutenberg.org/ebooks/${books[i][4]}" target="_blank" rel="noopener">Read on Project Gutenberg ↗</a>` : ""}<button class="primary" id="save">${saved.has(i) ? "Remove from shelf" : "Save to my shelf +"}</button></div>`;
  dialog.showModal();
  dialog.scrollTop = 0;
  const model = dialog.querySelector(".model");
  const slider = dialog.querySelector("input");
  slider.oninput = () => model.style.setProperty("--turn", slider.value + "deg");
  if (!reduce) anime.animate(dialog.querySelector(".inspect"), {y:[30,0],opacity:[0,1], duration:500});
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.querySelector("#save").onclick = event => {
    if (saved.has(i)) saved.delete(i);
    else saved.add(i);
    storeShelf();
    syncLinks();
    event.target.textContent = saved.has(i) ? "Remove from shelf" : "Save to my shelf +";
    if (page === "shelf") shelf();
  };
}
document.addEventListener("click", event => {
  const button = event.target.closest("[data-id]");
  if (button) showBook(Number(button.dataset.id));
});
function shelf() {
  main.innerHTML = `<h1>My shelf</h1>` + (saved.size ? grid([...saved]) : '<p>Save a book from its detail view to keep it here.</p><a class="primary" href="browse.html">Browse books →</a>');
  syncLinks();
}
if (page === "index") {
  main.innerHTML = `<section class="scroll"><div class="hero"><div class="intro"><label>✳ &nbsp; The reading guide</label><h1>Find your<br>next <em>chapter.</em></h1><p>Explore 600 books across ten genres, or let your mood choose what you read next.</p><a class="primary" href="match.html">Find my book ↗</a> <a class="plain" href="browse.html">Browse all</a></div><div class="stage">${[2,1,0].map(cover).join("")}</div><small class="hint">↓ &nbsp; Scroll to explore</small></div></section><h2>Stories worth getting lost in</h2>${grid([5,4,3])}`;
  if (!reduce) {
    const progress = {value:0};
    const turn = anime.animate(progress,{value:1,duration:1000,ease:"linear",autoplay:false});
    const volumes = document.querySelectorAll(".stage .volume");
    function scrollBooks() {
      const distance = document.querySelector(".scroll").offsetHeight - document.querySelector(".hero").offsetHeight;
      turn.seek(Math.min(1000,Math.max(0,scrollY / Math.max(distance,1)*1000)));
      volumes.forEach((book,i) => {
        const angle = (i-2)*2*Math.PI/3 + progress.value*4*Math.PI/3;
        const depth = Math.cos(angle);
        book.style.transform = `translateX(${Math.sin(angle)*92}%) translateZ(${depth*95}px) rotateY(${Math.sin(angle)*-26-9}deg) rotateZ(${Math.sin(angle)*13}deg)`;
        book.style.zIndex = Math.round(100+depth*90);
      });
    }
    scrollBooks();
    addEventListener("scroll",scrollBooks,{passive:true});
    addEventListener("resize",scrollBooks);
  }
}
if (page === "browse") {
  main.innerHTML = `<h1>Browse books</h1><div class="filters"><input type="search" aria-label="Search title or author" placeholder="Search title or author"><select aria-label="Genre"><option>All genres</option>${[...new Set(books.map(b=>b[2]))].map(g=>`<option>${g}</option>`).join("")}</select></div><div id="results"></div>`;
  let current = 0;
  const decode = document.createElement("textarea");
  const searchText = books.map(book => {
    decode.innerHTML = book.slice(0,2).join(" ");
    return decode.value.toLowerCase().replaceAll("’","'");
  });
  function filter() {
    const search = main.querySelector("input").value.trim().toLowerCase().replaceAll("’","'");
    const genre = main.querySelector("select").value;
    const ids = books.map((b,i)=>i).filter(i=>(genre==="All genres" || books[i][2]===genre) && searchText[i].includes(search));
    const results = document.querySelector("#results");
    const pages = Math.ceil(ids.length/12);
    results.innerHTML = ids.length ? `<div class="pager"><span>${ids.length} books · Page ${current+1} of ${pages}</span><button id="prev" ${current===0?"disabled":""}>← Previous</button><button id="next" ${current+1===pages?"disabled":""}>Next →</button></div>${grid(ids.slice(current*12,current*12+12))}` : "<p>No matches. Try another title or genre.</p>";
    if (!ids.length) return;
    results.querySelector("#prev").onclick = () => { current--; filter(); };
    results.querySelector("#next").onclick = () => { current++; filter(); };
  }
  main.oninput = () => { current=0; filter(); };
  filter();
}
if (page === "match") {
  const choices = ["A new world","A little comfort","Something strange"];
  const matches = [[0,5,1],[3,8,6],[4,7,2]];
  function ask(step, mood) {
    const options = step ? ["Complex characters","A lively adventure","A slow reveal"] : choices;
    main.innerHTML = `<label>Question ${step+1} of 2</label><h1>${step?"What draws you in?":"What are you in the mood for?"}</h1>${options.map(option=>`<button class="choice">${option} <span>↗</span></button>`).join("")}`;
    main.querySelectorAll("button").forEach((button,i)=>button.onclick=()=>{
      if (!step) return ask(1,i);
      const preferred = books[matches[mood][i]][2];
      const pool = books.map((book,index)=>index).filter(index=>books[index][2]===preferred);
      const id = pool[Math.floor(Math.random()*pool.length)];
      main.innerHTML = `<label>Your match</label><section class="pick">${cover(id)}<div><h2>${books[id][0]}</h2><strong>${books[id][1]}</strong><p>${books[id][3]}</p><button class="primary" data-id="${id}">Book details</button> <button class="plain" id="retry">Try again</button></div></section>`;
      document.querySelector("#retry").onclick=()=>ask(0);
    });
  }
  ask(0);
}
if (page === "picks") {
  main.innerHTML = "<h1>Staff picks</h1>"+[2,6,7].map((i,n)=>`<section class="pick">${cover(i)}<div><label>${["For puzzle lovers","For second chances","For a short escape"][n]}</label><h2>${books[i][0]}</h2><strong>${books[i][1]}</strong><p>${books[i][3]}</p><button class="primary" data-id="${i}">Book details ↗</button></div></section>`).join("");
}
if (page === "shelf") shelf();
syncLinks();
if (!reduce) {
  anime.animate("main",{opacity:[0,1],y:[16,0],duration:600,ease:"outQuad"});
  const observer = new IntersectionObserver(entries=>{
    for (const entry of entries) if (entry.isIntersecting) {
      anime.animate(entry.target,{rotateY:[-36,0],y:[48,0],duration:850,ease:"outCubic"});
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll("article .volume,.pick .volume").forEach(book=>observer.observe(book));
}

if (!reduce) {
  main.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;
    const card = event.target.closest("article, .pick, .stage");
    if (!card) return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX-bounds.left)/bounds.width - 0.5;
    const y = (event.clientY-bounds.top)/bounds.height - 0.5;
    const target = card.querySelector(".volume");
    if (card.matches(".stage")) {
      card.style.perspectiveOrigin = `${50+x*45}% ${50+y*45}%`;
    } else {
      target.style.rotate = `${-y} ${x} 0 ${Math.hypot(x,y)*38}deg`;
      target.style.setProperty("--shine", (50+x*100)+"%");
    }
  });
  main.addEventListener("pointerout", event => {
    const card = event.target.closest("article,.pick,.stage");
    if (!card || card.contains(event.relatedTarget)) return;
    card.querySelector(".volume").style.rotate = "";
    card.style.perspectiveOrigin = "";
  });
}
