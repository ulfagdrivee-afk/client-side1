// ambil element
const mapContainer =
document.getElementById("map-container");

const mapContent =
document.getElementById("map-content");
  //  data pinpoint
  //  disimpan di localStorage
let pinpoints =
JSON.parse(localStorage.getItem("pinpoints"))
|| [];

// data connection

let connections =
JSON.parse(localStorage.getItem("connections"))
|| [];

  //  pin yang sedang dipilih untuk koneksi
let selectedPin = null;

// data transportasi

const transportData = {

  train:{
    speed:120,
    cost:500,
    color:"#33E339"
  },

  bus:{
    speed:80,
    cost:100,
    color:"#A83BE8"
  },

  plane:{
    speed:800,
    cost:1000,
    color:"#000000"
  }

};

// tambah pinpoint klik dua di peta
// popup element
const popup =
document.getElementById("popup");

const locationInput =
document.getElementById("locationName");

const saveLocationBtn =
document.getElementById("saveLocation");

const closePopupBtn =
document.getElementById("closePopup");

// popup koneksi
const connectionPopup =
document.getElementById(
  "connectionPopup"
);

const distanceInput =
document.getElementById(
  "distanceInput"
);

const transportInput =
document.getElementById(
  "transportInput"
);

const saveConnectionBtn =
document.getElementById(
  "saveConnection"
);

const closeConnectionPopup =
document.getElementById(
  "closeConnectionPopup"
);

let targetPin = null;

// posisi klik
let clickX = 0;
let clickY = 0;


// tambah pinpoint klik dua
mapContainer.addEventListener(
"dblclick",
function(e){

      // kalau sedang pilih koneksi
  // jangan buka popup pinpoint
  if(selectedPin) return;
  const rect =
mapContainer.getBoundingClientRect();

clickX =
(e.clientX - rect.left - translateX)
/ scale;

clickY =
(e.clientY - rect.top - translateY)
/ scale;

  // tampilkan popup
  popup.classList.remove("hidden");

  // kosongkan input
  locationInput.value = "";

  const popupWidth = 320;
const popupHeight = 180;

let left = e.clientX + 20;
let top = e.clientY + 20;

// kalau keluar kanan
if(left + popupWidth > window.innerWidth){
  left = window.innerWidth - popupWidth - 20;
}

// kalau keluar bawah
if(top + popupHeight > window.innerHeight){
  top = window.innerHeight - popupHeight - 20;
}

// jangan terlalu kiri
if(left < 20){
  left = 20;
}

// jangan terlalu atas
if(top < 20){
  top = 20;
}

popup.style.left = left + "px";
popup.style.top = top + "px";

});


// simpan lokasi
saveLocationBtn.addEventListener(
"click",
function(){

  const name =
  locationInput.value;

  if(!name) return;

  const pin = {

    id: Date.now(),

    name: name,

    x: clickX,

    y: clickY

  };

  pinpoints.push(pin);

  savePins();

  renderPins();

  popup.classList.add("hidden");

});


// tutup popup
closePopupBtn.addEventListener(
"click",
function(){

  popup.classList.add("hidden");

});
// simpan pinpoint

function savePins(){

  localStorage.setItem(
    "pinpoints",
    JSON.stringify(pinpoints)
  );

}

// simpan connection

function saveConnections(){

  localStorage.setItem(
    "connections",
    JSON.stringify(connections)
  );

}

// render pinpoint

function renderPins(){

  /* hapus pin lama */
  document
  .querySelectorAll(".pin")
  .forEach(pin => pin.remove());

  /* looping semua pin */
  pinpoints.forEach(pin => {

    const div =
    document.createElement("div");

    div.className = "pin";
    if(
  selectedPin &&
  selectedPin.id === pin.id
){
  div.classList.add("selected");
}

    div.style.left = pin.x + "px";

    div.style.top = pin.y + "px";

    /* isi pin */
    div.innerHTML = `
      <img
    src="Assets/MaterialSymbolsLocationOn.svg"
    class="pin-icon"
  >
      <div class="pin-label">

        ${pin.name}

        <button class="connect-btn">
          +
        </button>

        <button class="delete-btn">
          x
        </button>

      </div>
    `;

  // hapus pinpoint

    div
    .querySelector(".delete-btn")
    .addEventListener("click",
    function(e){

      e.stopPropagation();

      /* hapus pin */
      pinpoints =
      pinpoints.filter(
        p => p.id !== pin.id
      );

      /* hapus koneksi terkait */
      connections =
      connections.filter(conn =>
        conn.from !== pin.id &&
        conn.to !== pin.id
      );

      savePins();

      saveConnections();

      renderPins();

      drawConnections();

    });

    // pilih pin awal koneksi

    div
    .querySelector(".connect-btn")
    .addEventListener("click",
    function(e){

      e.stopPropagation();

      selectedPin = pin;

      renderPins();

      alert(
        "Sekarang pilih tujuan koneksi"
      );

    });

   // pilih tujuan koneksi
div.addEventListener(
"click",
function(e){

  e.stopPropagation();

  if(!selectedPin) return;

  if(selectedPin.id === pin.id)
  return;

  targetPin = pin;

  connectionPopup.classList.remove(
    "hidden"
  );

  distanceInput.value = "";

  transportInput.value = "train";

  const popupWidth = 320;
const popupHeight = 220;

let left = e.clientX + 20;
let top = e.clientY + 20;

// batas kanan
if(left + popupWidth > window.innerWidth){
  left = window.innerWidth - popupWidth - 20;
}

// batas bawah
if(top + popupHeight > window.innerHeight){
  top = window.innerHeight - popupHeight - 20;
}

// batas kiri
if(left < 20){
  left = 20;
}

// batas atas
if(top < 20){
  top = 20;
}

connectionPopup.style.left =
left + "px";

connectionPopup.style.top =
top + "px";

  
});

   mapContent.appendChild(div);

  });

}

// gambar garis koneksi

function drawConnections(){

  const svg =
  document.getElementById("lines");

  svg.innerHTML = "";

  connections.forEach((conn, index) => {

    const from =
    pinpoints.find(
      p => p.id === conn.from
    );

    const to =
    pinpoints.find(
      p => p.id === conn.to
    );

    if(!from || !to) return;

    /* buat line svg */
    const line =
    document.createElementNS(
      "http://www.w3.org/2000/svg",
      "line"
    );

    line.setAttribute("x1", from.x);
    line.setAttribute("y1", from.y);

    line.setAttribute("x2", to.x);
    line.setAttribute("y2", to.y);

    line.setAttribute(
      "stroke",
      transportData[conn.transport].color
    );

    line.setAttribute(
      "stroke-width",
      "4"
    );

    svg.appendChild(line);

    line.dataset.index = index;
line.style.pointerEvents = "auto";

  //  text jarak

    const text =
    document.createElementNS(
      "http://www.w3.org/2000/svg",
      "text"
    );

    const midX =
    (from.x + to.x) / 2;

    const midY =
    (from.y + to.y) / 2;

    text.setAttribute("x", midX);

    text.setAttribute("y", midY);

    text.textContent =
    conn.distance + " KM";

    text.setAttribute("font-size", "14");

    text.setAttribute("fill", "black");

    svg.appendChild(text);

  });

}

// =======================
// ZOOM + PAN
// =======================

let scale = 1;

let translateX = 0;
let translateY = 0;

let isDragging = false;

let startX = 0;
let startY = 0;


// update transform
function updateTransform(){

  mapContent.style.transform =
  `
  translate(${translateX}px, ${translateY}px)
  scale(${scale})
  `;

}


// =======================
// ZOOM CTRL + SCROLL
// =======================

mapContainer.addEventListener(
"wheel",
function(e){

  if(!e.ctrlKey) return;

  e.preventDefault();

  const rect =
  mapContainer.getBoundingClientRect();

  const mouseX =
  e.clientX - rect.left;

  const mouseY =
  e.clientY - rect.top;

  const worldX =
  (mouseX - translateX) / scale;

  const worldY =
  (mouseY - translateY) / scale;

  const zoomAmount =
  e.deltaY > 0 ? 0.9 : 1.1;

  scale *= zoomAmount;

  scale =
  Math.min(Math.max(scale, 1), 5);

  translateX =
  mouseX - worldX * scale;

  translateY =
  mouseY - worldY * scale;

  updateTransform();

},
{ passive:false }
);


// =======================
// CTRL + PLUS / MINUS
// =======================

window.addEventListener(
"keydown",
function(e){

  if(!e.ctrlKey) return;

  if(e.key === "+" || e.key === "="){

    scale += 0.1;

  }

  if(e.key === "-"){

    scale -= 0.1;

  }

  scale =
  Math.min(Math.max(scale, 1), 5);

  updateTransform();

});


// =======================
// PAN / GESER PETA
// =======================

mapContainer.addEventListener(
"mousedown",
function(e){
    mapContainer.classList.add("dragging");
  isDragging = true;

  startX = e.clientX;
  startY = e.clientY;

});

window.addEventListener(
"mouseup",
function(){

  isDragging = false;

  mapContainer.classList.remove("dragging");

});

window.addEventListener(
"mousemove",
function(e){

  if(!isDragging) return;

  const dx =
  e.clientX - startX;

  const dy =
  e.clientY - startY;

  translateX += dx;
  translateY += dy;

  startX = e.clientX;
  startY = e.clientY;

  updateTransform();

});


// load awal
updateTransform();




// load awal

renderPins();


drawConnections();
// simpan koneksi
saveConnectionBtn.addEventListener(
"click",
function(){
selectedPin = null;
  const distance =
  Number(distanceInput.value);

  const transport =
  transportInput.value;

  if(!distance || distance <= 0){
    alert("Jarak tidak valid");
    return;
  }

  connections.push({

    from:selectedPin.id,

    to:targetPin.id,

    distance:distance,

    transport:transport

  });

  saveConnections();

  drawConnections();

  selectedPin = null;

  targetPin = null;

  renderPins();

 // tutup popup koneksi
closeConnectionPopup.addEventListener(
"click",
function(){
selectedPin = null;
targetPin = null;

renderPins();
  connectionPopup.classList.add(
    "hidden"
    
  );

});


});

// =======================
// ROUTE FINDER
// =======================

// ambil element sidebar

const fromInput =
document.getElementById("from");

const toInput =
document.getElementById("to");

const searchBtn =
document.getElementById("searchBtn");

const routesDiv =
document.getElementById("routes");

const sortSelect =
document.getElementById("sort");


// Validasi
function validateRouteInputs(){

  const fromExists =
  pinpoints.some(
    p => p.name === fromInput.value
  );

  const toExists =
  pinpoints.some(
    p => p.name === toInput.value
  );

  searchBtn.disabled =
  !(fromExists && toExists);

}

// input
fromInput.addEventListener(
"input",
validateRouteInputs
);

toInput.addEventListener(
"input",
validateRouteInputs
);

// tombol cari
searchBtn.addEventListener(
"click",
function(){

  findRoutes();

});

// cari route

function findRoutes(){

  const from =
  pinpoints.find(
    p => p.name === fromInput.value
  );

  const to =
  pinpoints.find(
    p => p.name === toInput.value
  );

  if(!from || !to) return;

  routesDiv.innerHTML = "";

  const possibleConnections =
  connections.filter(conn =>

    (conn.from === from.id &&
     conn.to === to.id)

    ||

    (conn.from === to.id &&
     conn.to === from.id)

  );

  if(possibleConnections.length === 0){

    routesDiv.innerHTML =
    "<p>Rute tidak ditemukan</p>";

    return;
  }

  possibleConnections.forEach(conn => {

    const transport =
    transportData[conn.transport];

    const duration =
    conn.distance / transport.speed;

    const cost =
    conn.distance * transport.cost;

    const routeCard =
    document.createElement("div");

    routeCard.className =
    "route-card";

    routeCard.innerHTML = `

      <h3>
        ${from.name} → ${to.name}
      </h3>

      <p>
        Transport:
        ${conn.transport}
      </p>

      <p>
        Jarak:
        ${conn.distance} KM
      </p>

      <p>
        Durasi:
        ${duration.toFixed(2)} jam
      </p>

      <p>
        Biaya:
        Rp${cost.toLocaleString()}
      </p>

    `;

    routesDiv.appendChild(routeCard);

  });

}