/* ==========================================
   PRODUCTOS
========================================== */

const PRODUCTS = [
  { id:"p001", title:"Alimento Balanceado Adulto 10kg", price:95000, image:"https://via.placeholder.com/600x400?text=Alimento+10kg", desc:"Alimento completo para perros adultos." },
  { id:"p002", title:"Antipulgas y Garrapatas", price:35000, image:"https://via.placeholder.com/600x400?text=Antipulgas", desc:"Protección efectiva 30 días." },
  { id:"p003", title:"Juguete Resistente", price:18000, image:"https://via.placeholder.com/600x400?text=Juguete", desc:"Seguro para masticadores." },
  { id:"p004", title:"Arena para Gatos 5L", price:24000, image:"https://via.placeholder.com/600x400?text=Arena+5L", desc:"Control de olores." },
  { id:"p005", title:"Vitaminas Mascotas", price:42000, image:"https://via.placeholder.com/600x400?text=Vitaminas", desc:"Refuerza el sistema inmune." },
];

const CART_KEY = "vetStoreCart_v1";

/* ==========================================
   UTILIDADES
========================================== */

function formatCOP(n){
  return n.toLocaleString("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:0});
}

/* ==========================================
   UI GENERAL + MENU
========================================== */

document.addEventListener("DOMContentLoaded",()=>{
  
  // año footer
  document.querySelectorAll("#year").forEach(el=>{
    el.textContent = new Date().getFullYear();
  });

  // menú responsive
  const menuBtn=document.getElementById("menu-btn");
  const mainNav=document.getElementById("main-nav");

  if(menuBtn && mainNav){
    menuBtn.addEventListener("click",()=>{
      mainNav.style.display = mainNav.style.display==="block"?"none":"block";
    });
  }

  updateCartCount();
  showUserUI();

  if(document.getElementById("featured-grid")) renderFeatured();
  if(document.getElementById("products-grid")) renderProducts();
  if(document.getElementById("cart-container")) renderCartPage();
});

/* ==========================================
   CARRITO
========================================== */

function getCart(){
  try{
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  }catch{
    return [];
  }
}

function saveCart(cart){
  localStorage.setItem(CART_KEY,JSON.stringify(cart));
  updateCartCount();
}

function addToCart(id,qty=1){
  const product=PRODUCTS.find(p=>p.id===id);
  if(!product) return alert("Producto no encontrado");

  const cart=getCart();
  let item=cart.find(i=>i.id===id);

  if(item){ item.quantity+=qty; }
  else cart.push({id:product.id,title:product.title,price:product.price,image:product.image,quantity:qty});

  saveCart(cart);
  alert(`${product.title} agregado al carrito`);
}

function updateCartCount(){
  const total=getCart().reduce((s,i)=>s+i.quantity,0);
  const el=document.getElementById("cart-count");
  if(el) el.textContent=total;
}

/* ==========================================
   RENDER HOME / PRODUCTOS
========================================== */


// 3️⃣ FUNCIONES DE RENDER
function renderProducts(){
  const cont = document.getElementById("products-grid");
  if(!cont) return;

  cont.innerHTML = "";

  PRODUCTS.forEach(p => {
    cont.innerHTML += `
      <div class="card">
        <img src="${p.image}" alt="${p.title}">
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <div class="price">${formatCOP(p.price)}</div>
        <div class="actions">
          <button class="add-btn" onclick="addToCart('${p.id}')">
            Agregar
          </button>
        </div>
      </div>
    `;
  });
}

/* ==========================================
   CARRITO PÁGINA
========================================== */

function renderCartPage(){
  const cont=document.getElementById("cart-container");
  const cart=getCart();

  if(cart.length===0){
    cont.innerHTML=`
      <div class="card">
        <p>Tu carrito está vacío.</p>
        <a class="btn" href="productos.html">Ver productos</a>
      </div>`;
    return;
  }

  cont.innerHTML="";
  let subtotal=0;

  cart.forEach(item=>{
    subtotal+=item.price*item.quantity;

    cont.innerHTML+=`
      <div class="cart-row">
        <img src="${item.image}">
        <div style="flex:1">
          <h3>${item.title}</h3>
          <p style="color:var(--muted)">${formatCOP(item.price)}</p>

          <div class="qty-controls">
            <button onclick="changeQty('${item.id}',-1)">-</button>
            <span>${item.quantity}</span>
            <button onclick="changeQty('${item.id}',1)">+</button>
            <button onclick="removeFromCart('${item.id}')">Eliminar</button>
          </div>
        </div>
        <div><strong>${formatCOP(item.price*item.quantity)}</strong></div>
      </div>
    `;
  });

  const shipping=8000;
  const total=subtotal+shipping;

  cont.innerHTML+=`
    <div class="card">
      <h3>Resumen</h3>
      <p>Subtotal: <strong>${formatCOP(subtotal)}</strong></p>
      <p>Envío: <strong>${formatCOP(shipping)}</strong></p>
      <p>Total: <strong>${formatCOP(total)}</strong></p>

      <button class="btn" onclick="checkout()">Pagar</button>
      <button style="background:#d00;color:white;padding:.6rem;border-radius:6px;margin-top:.5rem"
              onclick="clearCart()">Vaciar carrito</button>
    </div>
  `;
}

function changeQty(id,delta){
  const cart=getCart();
  const item=cart.find(i=>i.id===id);
  if(!item) return;

  item.quantity+=delta;

  if(item.quantity<=0){
    if(confirm("¿Eliminar este producto?")){
      const i=cart.findIndex(x=>x.id===id);
      cart.splice(i,1);
    } else item.quantity=1;
  }

  saveCart(cart);
  renderCartPage();
}

function removeFromCart(id){
  const cart=getCart();
  const i=cart.findIndex(x=>x.id===id);
  if(i>-1){
    cart.splice(i,1);
    saveCart(cart);
    renderCartPage();
  }
}

function clearCart(){
  if(!confirm("¿Vaciar carrito?")) return;
  saveCart([]);
  renderCartPage();
}

function checkout(){
  const cart=getCart();
  if(cart.length===0) return alert("Carrito vacío");

  const nombre=prompt("Nombre de quien recibe:");
  if(!nombre) return;

  const dir=prompt("Dirección:");
  if(!dir) return;

  alert("Pedido registrado con éxito.\nNos comunicaremos contigo.");
  saveCart([]);
  window.location.href="index.html";
}

/* ==========================================
   SISTEMA DE USUARIOS (LOGIN / REGISTRO)
========================================== */

const USER_KEY="vetStoreUser";

function getUser(){
  return JSON.parse(localStorage.getItem(USER_KEY)) || null;
}

function saveUser(user){
  localStorage.setItem(USER_KEY,JSON.stringify(user));
}

function registerUser(){
  const name=document.getElementById("reg-name").value;
  const email=document.getElementById("reg-email").value;
  const pass=document.getElementById("reg-pass").value;

  if(!name || !email || !pass)
    return alert("Todos los campos son obligatorios.");

  saveUser({name,email,pass});
  alert("Usuario registrado.");
  window.location.href="login.html";
}

function login(){
  const email=document.getElementById("login-email").value;
  const pass=document.getElementById("login-pass").value;

  const user=getUser();
  if(!user) return alert("No hay usuarios registrados.");

  if(email===user.email && pass===user.pass){
    localStorage.setItem("sessionActive","yes");
    alert("Bienvenido " + user.name);
    window.location.href="index.html";
  }else{
    alert("Correo o contraseña incorrectos.");
  }
}

function logout(){
  localStorage.removeItem("sessionActive");
  alert("Sesión cerrada.");
  window.location.href="index.html";
}

/* Mostrar opciones en el menú */
function showUserUI(){
  const loginLink=document.getElementById("login-link");
  const logoutLink=document.getElementById("logout-link");

  const session=localStorage.getItem("sessionActive");

  if(session==="yes"){
    loginLink.style.display="none";
    logoutLink.style.display="block";
    logoutLink.onclick=logout;
  }else{
    loginLink.style.display="block";
    logoutLink.style.display="none";
  }
}

/* Hacer accesibles funciones */
window.addToCart=addToCart;
window.changeQty=changeQty;
window.removeFromCart=removeFromCart;
window.clearCart=clearCart;
window.checkout=checkout;
window.registerUser=registerUser;
window.login=login;
window.logout=logout;
