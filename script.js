/* FOODFLOW - Queue + Linked List order management */
"use strict";

const foods = [
 {id:1,name:"Margherita Pizza",category:"Pizza",price:249,image:"https://images.unsplash.com/photo-1579751626657-72bc17010498?w=600"},
 {id:2,name:"Pepperoni Pizza",category:"Pizza",price:349,image:"https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600"},
 {id:3,name:"Farmhouse Pizza",category:"Pizza",price:299,image:"https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600"},
 {id:4,name:"Cheese Burger",category:"Burger",price:149,image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600"},
 {id:5,name:"Double Chicken Burger",category:"Burger",price:229,image:"https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=600"},
 {id:6,name:"Veg Burger",category:"Burger",price:119,image:"https://images.unsplash.com/photo-1520072959219-c595dc870360?w=600"},
 {id:7,name:"Paneer Butter Masala",category:"Indian",price:220,image:"https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600"},
 {id:8,name:"Masala Dosa",category:"Indian",price:90,image:"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600"},
 {id:9,name:"Veg Biryani",category:"Indian",price:180,image:"https://images.unsplash.com/photo-1563379091339-03246963d96c?w=600"},
 {id:10,name:"Chicken Biryani",category:"Indian",price:250,image:"https://images.unsplash.com/photo-1563379091339-03246963d96c?w=600"},
 {id:11,name:"Butter Naan",category:"Indian",price:45,image:"https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600"},
 {id:12,name:"Chocolate Cake",category:"Dessert",price:120,image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600"},
 {id:13,name:"Ice Cream",category:"Dessert",price:80,image:"https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600"},
 {id:14,name:"Brownie",category:"Dessert",price:100,image:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600"},
 {id:15,name:"Strawberry Cake",category:"Dessert",price:150,image:"https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600"},
 {id:16,name:"Cold Coffee",category:"Drinks",price:99,image:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600"},
 {id:17,name:"Fresh Orange Juice",category:"Drinks",price:80,image:"https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600"},
 {id:18,name:"Mango Shake",category:"Drinks",price:110,image:"https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600"},
 {id:19,name:"Lemon Soda",category:"Drinks",price:60,image:"https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?w=600"},
 {id:20,name:"French Fries",category:"Burger",price:99,image:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600"}
];

class Queue {
 constructor(){this.items=[];}
 enqueue(item){this.items.push(item);}
 dequeue(){return this.items.length?this.items.shift():null;}
 peek(){return this.items[0]||null;}
 isEmpty(){return this.items.length===0;}
 getSize(){return this.items.length;}
}
class Node {
 constructor(data){this.data=data;this.next=null;}
}
class LinkedList {
 constructor(){this.head=null;}
 insert(data){const node=new Node(data);if(!this.head){this.head=node;return;}let cur=this.head;while(cur.next)cur=cur.next;cur.next=node;}
 search(id){let cur=this.head;while(cur){if(cur.data.id===id)return cur.data;cur=cur.next;}return null;}
 traverse(){const out=[];let cur=this.head;while(cur){out.push(cur.data);cur=cur.next;}return out;}
}

let cart=[];
let orders=[];
let orderQueue=new Queue();
let orderList=new LinkedList();
let activeCategory="All";

function byId(id){return document.getElementById(id);}
function safe(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function notify(message){
 const box=byId("notification");if(!box){alert(message);return;}
 box.textContent=message;box.classList.add("show");
 clearTimeout(window.foodflowNotice);window.foodflowNotice=setTimeout(()=>box.classList.remove("show"),2600);
}
function saveData(){
 try{localStorage.setItem("foodflow_orders",JSON.stringify(orders));localStorage.setItem("foodflow_cart",JSON.stringify(cart));}
 catch(e){console.error(e);notify("Could not save data in this browser.");}
}
function loadData(){
 try{
  const o=JSON.parse(localStorage.getItem("foodflow_orders")||"[]");
  const c=JSON.parse(localStorage.getItem("foodflow_cart")||"[]");
  orders=Array.isArray(o)?o:[];cart=Array.isArray(c)?c:[];
 }catch(e){orders=[];cart=[];}
 orderQueue=new Queue();orderList=new LinkedList();
 orders.forEach(o=>{orderList.insert(o);if(o.status==="Pending")orderQueue.enqueue(o);});
}
function displayFoods(list=foods){
 const box=byId("food-container");if(!box)return;
 if(!list.length){box.innerHTML='<p class="empty-message">No matching food found. Try another search.</p>';return;}
 box.innerHTML=list.map(f=>`<article class="food-card">
  <img src="${safe(f.image)}" alt="${safe(f.name)}" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/600x400?text=FOODFLOW'">
  <div class="food-info"><span class="food-category">${safe(f.category)}</span><h3>${safe(f.name)}</h3>
  <div class="food-bottom"><h3>₹${f.price}</h3><button type="button" onclick="addToCart(${f.id})">+ Add</button></div></div></article>`).join("");
}
function filterFood(category,button){
 activeCategory=category;
 document.querySelectorAll(".category").forEach(b=>b.classList.remove("active"));
 if(button)button.classList.add("active");
 searchFood();
}
function searchFood(){
 const term=(byId("food-search")?.value||"").trim().toLowerCase();
 const list=foods.filter(f=>(activeCategory==="All"||f.category===activeCategory)&&f.name.toLowerCase().includes(term));
 displayFoods(list);
}
function addToCart(id){
 const food=foods.find(f=>f.id===id);if(!food)return;
 const item=cart.find(i=>i.id===id);
 if(item)item.quantity++;else cart.push({...food,quantity:1});
 saveData();updateCart();notify(food.name+" added to cart!");
}
function changeQuantity(id,change){
 const item=cart.find(i=>i.id===id);if(!item)return;
 item.quantity+=change;if(item.quantity<=0)cart=cart.filter(i=>i.id!==id);
 saveData();updateCart();
}
function removeFromCart(id){cart=cart.filter(i=>i.id!==id);saveData();updateCart();}
function updateCart(){
 const box=byId("cart-items"),count=byId("cart-count"),totalBox=byId("cart-total");
 const countTotal=cart.reduce((s,i)=>s+i.quantity,0),total=cart.reduce((s,i)=>s+i.price*i.quantity,0);
 if(count)count.textContent=countTotal;if(totalBox)totalBox.textContent=total;
 if(!box)return;
 if(!cart.length){box.innerHTML="<p>Your cart is empty.</p>";return;}
 box.innerHTML=cart.map(i=>`<div class="cart-item"><div><h4>${safe(i.name)}</h4><p>₹${i.price} × ${i.quantity}</p></div>
 <div class="quantity-controls"><button onclick="changeQuantity(${i.id},-1)">−</button><span>${i.quantity}</span><button onclick="changeQuantity(${i.id},1)">+</button><button onclick="removeFromCart(${i.id})">✕</button></div></div>`).join("");
}
function toggleCart(){byId("cart-overlay")?.classList.toggle("active");}
function placeOrder(){
 if(!cart.length){notify("Your cart is empty!");return;}
 const customer=prompt("Enter your full name:");if(!customer||!customer.trim())return;
 const phone=prompt("Enter your 10-digit mobile number:");
 if(!phone||! /^[6-9]\d{9}$/.test(phone.trim())){alert("Enter a valid 10-digit Indian mobile number.");return;}
 const address=prompt("Enter your complete delivery address:");
 if(!address||address.trim().length<10){alert("Please enter a complete address (at least 10 characters).");return;}
 const total=cart.reduce((s,i)=>s+i.price*i.quantity,0);
 const id="FF"+Date.now().toString().slice(-8);
 const order={id,customer:customer.trim(),phone:phone.trim(),address:address.trim(),items:cart.map(i=>({...i})),total,status:"Pending",date:new Date().toLocaleString()};
 orders.push(order);orderQueue.enqueue(order);orderList.insert(order);cart=[];
 saveData();updateCart();refreshAdmin();toggleCartIfOpen();
 alert("Order placed successfully!\nOrder ID: "+id+"\nTotal: ₹"+total+"\nStatus: Pending");
 notify("Order placed! Your ID is "+id);
}
function toggleCartIfOpen(){const el=byId("cart-overlay");if(el)el.classList.remove("active");}
function trackOrder(){
 const id=(byId("tracking-id")?.value||"").trim().toUpperCase(),box=byId("tracking-result");if(!box)return;
 if(!id){box.textContent="Please enter your Order ID.";return;}
 const order=orderList.search(id);
 if(!order){box.textContent="Order not found. Check the Order ID and try again.";return;}
 box.innerHTML=`<div class="tracking-card"><h3>Order Found ✓</h3><p><b>Order ID:</b> ${safe(order.id)}</p><p><b>Customer:</b> ${safe(order.customer)}</p><p><b>Total:</b> ₹${order.total}</p><p><b>Status:</b> ${safe(order.status)}</p></div>`;
}
function cancelOrder(id){
 const order=orderList.search(id);if(!order){notify("Order not found.");return;}
 if(order.status!=="Pending"){notify("Only pending orders can be cancelled.");return;}
 if(!confirm("Cancel order "+id+"?"))return;
 order.status="Cancelled";orderQueue.items=orderQueue.items.filter(o=>o.id!==id);
 saveData();refreshAdmin();notify("Order cancelled.");
}
function processNextOrder(){
 const order=orderQueue.dequeue();if(!order){notify("There are no pending orders.");return;}
 order.status="Preparing";saveData();refreshAdmin();notify(order.id+" is now preparing.");
}
function completeOrder(id){
 const order=orderList.search(id);if(!order||order.status!=="Preparing")return;
 order.status="Completed";saveData();refreshAdmin();notify("Order marked completed.");
}
function openAdmin(){
 const panel=byId("admin-section");if(!panel)return;
 panel.classList.add("active");refreshAdmin();panel.scrollIntoView({behavior:"smooth",block:"start"});
}
function closeAdmin(){byId("admin-section")?.classList.remove("active");}
function updateDashboard(){
 const pending=orders.filter(o=>o.status==="Pending").length;
 const preparing=orders.filter(o=>o.status==="Preparing").length;
 const revenue=orders.filter(o=>o.status==="Completed").reduce((s,o)=>s+Number(o.total||0),0);
 if(byId("total-orders"))byId("total-orders").textContent=orders.length;
 if(byId("pending-orders"))byId("pending-orders").textContent=pending;
 if(byId("preparing-orders"))byId("preparing-orders").textContent=preparing;
 if(byId("revenue"))byId("revenue").textContent=revenue;
}
function displayOrders(list=orders){
 const box=byId("admin-order-list");if(!box)return;
 if(!list.length){box.innerHTML="<p>No orders available.</p>";return;}
 box.innerHTML=[...list].reverse().map(o=>`<article class="admin-order-card">
 <h3>Order: ${safe(o.id)}</h3><p><b>Customer:</b> ${safe(o.customer)}</p>
 <p><b>Phone:</b> ${safe(o.phone||"Not available")}</p><p><b>Address:</b> ${safe(o.address||"Not available")}</p>
 <p><b>Items:</b> ${(o.items||[]).map(i=>safe(i.name)+" × "+i.quantity).join(", ")}</p>
 <p><b>Total:</b> ₹${Number(o.total||0)}</p><p><b>Status:</b> ${safe(o.status)}</p><p><b>Date:</b> ${safe(o.date||"")}</p>
 ${o.status==="Pending"?`<button onclick="cancelOrder('${safe(o.id)}')">Cancel Order</button>`:""}
 ${o.status==="Preparing"?`<button onclick="completeOrder('${safe(o.id)}')">Complete Order</button>`:""}
 </article>`).join("");
}
function adminSearchOrder(){
 const term=(byId("admin-search")?.value||"").trim().toUpperCase();
 if(!term){displayOrders();return;}
 displayOrders(orders.filter(o=>o.id.toUpperCase().includes(term)||String(o.customer).toUpperCase().includes(term)));
}
function displayQueue(){
 const box=byId("queue-display");if(!box)return;
 if(orderQueue.isEmpty()){box.innerHTML="<p>Queue is empty.</p>";return;}
 box.innerHTML='<div class="queue-label">FRONT → REAR</div><div class="queue-items">'+orderQueue.items.map((o,i)=>`<div class="queue-node"><strong>${safe(o.id)}</strong><small>${safe(o.customer)}</small><small>Position ${i+1}</small></div>${i<orderQueue.items.length-1?"<span>→</span>":""}`).join("")+"</div>";
}
function displayLinkedList(){
 const box=byId("linked-list-display");if(!box)return;
 const nodes=orderList.traverse();if(!nodes.length){box.innerHTML="<p>Linked List is empty.</p>";return;}
 box.innerHTML='<div class="linked-list-items">'+nodes.map((o,i)=>`<div class="linked-node"><strong>${safe(o.id)}</strong><small>${safe(o.status)}</small><small>${safe(o.customer)}</small></div>${i<nodes.length-1?"<span>→</span>":"<span>→ NULL</span>"}`).join("")+"</div>";
}
function refreshAdmin(){updateDashboard();displayOrders();displayQueue();displayLinkedList();}

function initFoodFlow(){
 loadData();displayFoods();updateCart();refreshAdmin();
 console.log("FOODFLOW loaded. Menu items:",foods.length);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initFoodFlow);
else initFoodFlow();
