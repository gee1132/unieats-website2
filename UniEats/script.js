// UniEats front-end prototype. Data is saved in this browser using localStorage.
// This is not a secure production login, payment gateway, or real-time notification service.

const vendors = [
  {id:1,name:"Green Bowl Café",description:"Fresh meals & healthy bowls",open:true},
  {id:2,name:"The Campus Grill",description:"Burgers, sandwiches & snacks",open:true},
  {id:3,name:"Kantin Mak Cik",description:"Malaysian favourites",open:false}
];

const foods = [
  {id:1,name:"Nasi Ayam",description:"Rice served with roasted chicken and cucumber.",price:7,category:"Rice",vendorId:3,image:"https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700",rating:4.8},
  {id:2,name:"Chicken Burger",description:"Juicy chicken burger with fresh vegetables.",price:6.5,category:"Burgers",vendorId:2,image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700",rating:4.6},
  {id:3,name:"Fried Noodles",description:"Local fried noodles with egg and vegetables.",price:5,category:"Noodles",vendorId:3,image:"https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=700",rating:4.5},
  {id:4,name:"Creamy Pasta",description:"Pasta tossed in a creamy savoury sauce.",price:8,category:"Noodles",vendorId:1,image:"https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=700",rating:4.7},
  {id:5,name:"Fresh Salad",description:"A crisp bowl of fresh greens and vegetables.",price:6,category:"Healthy",vendorId:1,image:"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700",rating:4.4},
  {id:6,name:"Pancakes",description:"Fluffy pancakes with fruit and syrup.",price:7.5,category:"Desserts",vendorId:2,image:"https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=700",rating:4.9},
  {id:7,name:"Iced Latte",description:"Chilled coffee with smooth milk.",price:4.5,category:"Drinks",vendorId:1,image:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700",rating:4.6},
  {id:8,name:"Chicken Rice Bowl",description:"A satisfying rice bowl with grilled chicken.",price:8.5,category:"Rice",vendorId:3,image:"https://images.unsplash.com/photo-1547592180-85f173990554?w=700",rating:4.7}
];

let cart = [];
let activeCategory = "All";
let accountMode = "login";
let currentUser = JSON.parse(localStorage.getItem("unieatsUser") || "null");
let order = JSON.parse(localStorage.getItem("unieatsOrder") || "null");
let reviews = JSON.parse(localStorage.getItem("unieatsReviews") || "[]");

const $ = id => document.getElementById(id);
const money = value => "RM " + value.toFixed(2);
const vendorName = id => vendors.find(v => v.id === id)?.name || "Campus vendor";

function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => $("toast").classList.remove("show"), 2600);
}
function openOverlay(id){ $(id).classList.add("active"); }
function closeOverlay(id){ $(id).classList.remove("active"); }

function renderVendors(){
  $("vendorGrid").innerHTML = vendors.map(v => `
    <article class="vendor-card">
      <div><h3>${v.name}</h3><p>${v.description}</p></div>
      <span class="vendor-status ${v.open ? "" : "closed"}">${v.open ? "● Open" : "● Closed"}</span>
    </article>`).join("");
}

function renderCategories(){
  const categories = ["All", ...new Set(foods.map(f => f.category))];
  $("categoryRow").innerHTML = categories.map(c =>
    `<button class="category-btn ${activeCategory===c?"active":""}" data-category="${c}">${c}</button>`
  ).join("");
  document.querySelectorAll("[data-category]").forEach(btn => btn.addEventListener("click", () => {
    activeCategory = btn.dataset.category; renderCategories(); renderFoods();
  }));
}

function renderFoods(){
  const query = $("searchInput").value.trim().toLowerCase();
  const filtered = foods.filter(f => {
    const matchesCategory = activeCategory === "All" || f.category === activeCategory;
    const matchesSearch = `${f.name} ${f.description} ${vendorName(f.vendorId)}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });
  $("foodGrid").innerHTML = filtered.map(f => {
    const vendor = vendors.find(v => v.id === f.vendorId);
    return `<article class="food-card">
      <img src="${f.image}" alt="${f.name}" loading="lazy">
      <div class="food-info"><h3>${f.name}</h3><p>${f.description}</p>
      <small class="muted">${vendorName(f.vendorId)} · ${vendor.open ? "Open" : "Closed"}</small>
      <div class="food-rating">★ ${f.rating.toFixed(1)} <span class="muted">(${reviews.filter(r=>r.foodId===f.id).length} student reviews)</span></div>
      <div class="food-meta"><span class="price">${money(f.price)}</span>
      <button class="add-btn" data-add="${f.id}" ${vendor.open?"":"disabled"}>${vendor.open?"+ Add":"Closed"}</button></div></div></article>`;
  }).join("");
  $("emptyState").classList.toggle("hidden", filtered.length > 0);
  document.querySelectorAll("[data-add]").forEach(btn => btn.addEventListener("click", () => addToCart(Number(btn.dataset.add))));
}

function addToCart(id){
  const food = foods.find(f=>f.id===id);
  const found = cart.find(i=>i.id===id);
  if(found) found.quantity++; else cart.push({...food,quantity:1});
  renderCart(); showToast(`${food.name} added to cart`);
}
function cartTotal(){return cart.reduce((sum,item)=>sum+item.price*item.quantity,0);}
function renderCart(){
  $("cartCount").textContent = cart.reduce((sum,i)=>sum+i.quantity,0);
  $("cartTotal").textContent = money(cartTotal());
  $("checkoutTotal").textContent = money(cartTotal());
  $("cartItems").innerHTML = cart.length ? cart.map(i=>`
    <div class="cart-row"><div><strong>${i.name}</strong><br><small class="muted">${money(i.price)} each</small></div>
    <div class="qty-controls"><button data-qty="${i.id}" data-change="-1">−</button><span>${i.quantity}</span><button data-qty="${i.id}" data-change="1">+</button></div></div>`).join("") : `<p class="muted">Your cart is empty. Add something delicious from the menu.</p>`;
  document.querySelectorAll("[data-qty]").forEach(btn=>btn.addEventListener("click",()=>{
    const item=cart.find(i=>i.id===Number(btn.dataset.qty)); item.quantity+=Number(btn.dataset.change);
    if(item.quantity<=0) cart=cart.filter(i=>i.id!==item.id);
    renderCart();
  }));
}

function renderTracking(){
  if(!order){$("trackingPanel").innerHTML=`<strong>No active order yet</strong><p class="muted">Place a demo order and your progress will appear here.</p>`;return;}
  const stages=["Order received","Preparing","Ready for pickup"];
  const current=order.stage;
  $("trackingPanel").innerHTML=`<div><strong>Order #${order.id}</strong><p class="muted">${order.items.map(i=>`${i.quantity} × ${i.name}`).join(", ")}</p>
    <p class="muted">Pickup: ${order.pickup} · Payment: ${order.payment} · Total: ${money(order.total)}</p></div>
    <div class="progress">${stages.map((s,i)=>`<div class="progress-step ${i<=current?"done":""}">${i<=current?"✓ ":""}${s}</div>`).join("")}</div>
    <p class="muted" style="margin-top:15px">Demo status: ${stages[current]}. Vendor controls can update this status.</p>`;
}

function renderDashboard(){
  $("vendorDashboard").innerHTML = vendors.map(v=>`<div class="dashboard-row"><div><strong>${v.name}</strong><br><small class="muted">${v.open?"Currently open":"Currently closed"}</small></div><button class="toggle-btn" data-vendor="${v.id}">${v.open?"Mark closed":"Mark open"}</button></div>`).join("") +
  (order ? `<div class="dashboard-row"><div><strong>Order #${order.id}</strong><br><small class="muted">${["Received","Preparing","Ready for pickup"][order.stage]}</small></div><button class="toggle-btn" id="advanceOrderBtn">${order.stage===2?"Completed":"Next status"}</button></div>` : "");
  document.querySelectorAll("[data-vendor]").forEach(btn=>btn.addEventListener("click",()=>{
    const v=vendors.find(v=>v.id===Number(btn.dataset.vendor));v.open=!v.open;
    renderDashboard();renderVendors();renderFoods();showToast(`${v.name} is now ${v.open?"open":"closed"}`);
  }));
  const advance=$("advanceOrderBtn");
  if(advance) advance.addEventListener("click",()=>{
    if(order.stage<2){order.stage++;localStorage.setItem("unieatsOrder",JSON.stringify(order));renderDashboard();renderTracking();showToast("Order status updated");}
    else showToast("This demo order is already ready");
  });
}

function renderReviews(){
  $("reviewFood").innerHTML=foods.map(f=>`<option value="${f.id}">${f.name}</option>`).join("");
  $("reviewList").innerHTML=reviews.slice().reverse().map(r=>`<article class="review-card"><strong>${escapeHTML(r.name)}</strong> <span class="stars">${"★".repeat(r.rating)}${"☆".repeat(5-r.rating)}</span><small class="muted"> · ${escapeHTML(r.foodName)}</small><p>${escapeHTML(r.text)}</p></article>`).join("");
}
function escapeHTML(str){return String(str).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

function updateAccountButton(){ $("accountBtn").textContent=currentUser?`Hi, ${currentUser.name.split(" ")[0]}`:"Sign in"; }
function setAccountMode(mode){
  accountMode=mode;
  $("loginTab").classList.toggle("active",mode==="login");$("registerTab").classList.toggle("active",mode==="register");
  $("accountTitle").textContent=mode==="login"?"Student sign in":"Create student account";
  $("accountSubmit").textContent=mode==="login"?"Sign in":"Create account";
  $("studentName").classList.toggle("hidden",mode==="login");
  $("studentName").required=mode==="register";
  $("logoutBtn").classList.toggle("hidden",!currentUser);
}

$("searchInput").addEventListener("input",renderFoods);
$("cartBtn").addEventListener("click",()=>openOverlay("cartOverlay"));
$("accountBtn").addEventListener("click",()=>{setAccountMode("login");openOverlay("accountOverlay");});
$("vendorDashboardBtn").addEventListener("click",()=>{renderDashboard();openOverlay("vendorOverlay");});
$("checkoutBtn").addEventListener("click",()=>{
  if(!cart.length){showToast("Your cart is empty");return;}
  closeOverlay("cartOverlay");$("checkoutTotal").textContent=money(cartTotal());openOverlay("checkoutOverlay");
});
document.querySelectorAll("[data-close]").forEach(btn=>btn.addEventListener("click",()=>closeOverlay(btn.dataset.close)));
document.querySelectorAll(".overlay").forEach(overlay=>overlay.addEventListener("click",e=>{if(e.target===overlay)closeOverlay(overlay.id);}));

$("checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!cart.length)return;
  if(!$("pickupTime").value||!$("paymentMethod").value){showToast("Please choose pickup time and payment");return;}
  order={id:Date.now().toString().slice(-6),items:cart.map(i=>({name:i.name,quantity:i.quantity})),total:cartTotal(),pickup:$("pickupTime").value,payment:$("paymentMethod").value,stage:0};
  localStorage.setItem("unieatsOrder",JSON.stringify(order));cart=[];renderCart();renderTracking();closeOverlay("checkoutOverlay");
  $("checkoutForm").reset();showToast("Demo order placed! Your order has been received.");
  document.getElementById("track").scrollIntoView({behavior:"smooth"});
});

$("loginTab").addEventListener("click",()=>setAccountMode("login"));
$("registerTab").addEventListener("click",()=>setAccountMode("register"));
$("accountForm").addEventListener("submit",e=>{
  e.preventDefault();
  const name=$("studentName").value.trim(),email=$("studentEmail").value.trim(),password=$("studentPassword").value;
  if(password.length<4){showToast("Use at least 4 characters for this demo");return;}
  if(accountMode==="register"&&!name){showToast("Please enter your name");return;}
  currentUser={name:name||email.split("@")[0],email};
  localStorage.setItem("unieatsUser",JSON.stringify(currentUser));updateAccountButton();closeOverlay("accountOverlay");showToast(`Welcome, ${currentUser.name}!`);
});
$("logoutBtn").addEventListener("click",()=>{currentUser=null;localStorage.removeItem("unieatsUser");updateAccountButton();closeOverlay("accountOverlay");showToast("Signed out");});

$("reviewForm").addEventListener("submit",e=>{
  e.preventDefault();
  const food=foods.find(f=>f.id===Number($("reviewFood").value));
  reviews.push({name:$("reviewName").value.trim(),foodId:food.id,foodName:food.name,rating:Number($("reviewRating").value),text:$("reviewText").value.trim()});
  localStorage.setItem("unieatsReviews",JSON.stringify(reviews));$("reviewText").value="";renderReviews();renderFoods();showToast("Thank you for your review!");
});

// Initial page setup
renderVendors();renderCategories();renderFoods();renderCart();renderTracking();renderReviews();updateAccountButton();setAccountMode("login");
