(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&o(a)}).observe(document,{childList:!0,subtree:!0});function n(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(s){if(s.ep)return;s.ep=!0;const r=n(s);fetch(s.href,r)}})();const T={copyright:`© ${new Date().getFullYear()} Voxel. Tous droits réservés.`,discountPercent:10,adminPassword:"admin3d2024"},j=[{id:"dual-text",name:"Dual Texte Illusion 3D",slug:"product-dual-text",category:"Illusion Optique",description:"Une sculpture 3D qui affiche deux mots différents selon l'angle de vue. Un effet bluffant qui surprend à chaque regard. Parfait comme cadeau personnalisé ou décoration unique.",shortDesc:"Deux textes, une sculpture. L'illusion parfaite.",price:29.99,icon:"🔤",emoji:"✨",features:["Personnalisation totale des 2 textes","Impression PLA haute qualité","Plusieurs tailles disponibles","Livraison partout en France","Effet garanti à 100%"],demoFields:["text1","text2","email"],options:[{label:"Petite (10cm)",price:29.99},{label:"Moyenne (15cm)",price:39.99},{label:"Grande (20cm)",price:49.99}],badge:"⭐ Best-seller",socialProof:"127 commandes ce mois",urgency:""},{id:"3d-map",name:"Map 3D de Lieu",slug:"product-3d-map",category:"Cartographie 3D",description:"Transformez n'importe quel lieu en une magnifique carte 3D imprimée. Votre quartier, votre ville, un lieu qui vous est cher... immortalisé en relief.",shortDesc:"Votre lieu préféré en relief 3D.",price:49.99,icon:"🗺️",emoji:"🏔️",features:["N'importe quel lieu dans le monde","Relief topographique précis","Noms de rues en relief","Cadre inclus (optionnel)","Haute résolution d'impression"],demoFields:["location","email"],options:[{label:"Standard (15x15cm)",price:49.99},{label:"Large (20x20cm)",price:69.99},{label:"XL (30x30cm)",price:89.99}],badge:"🎁 Idée cadeau",socialProof:"89 commandes ce mois",urgency:""},{id:"gpx-map",name:"Map 3D depuis GPX",slug:"product-gpx-map",category:"Cartographie 3D",description:"Envoyez votre fichier GPX (randonnée, vélo, course...) et recevez une magnifique carte 3D de votre parcours avec le tracé en relief. Le souvenir parfait de vos aventures.",shortDesc:"Votre parcours GPX en sculpture 3D.",price:59.99,icon:"📍",emoji:"🚴",features:["Compatible tous fichiers GPX","Parcours mis en relief","Données d'altitude intégrées","Personnalisation des couleurs","Cadre et socle inclus"],demoFields:["gpx","email"],options:[{label:"Standard (15x15cm)",price:59.99},{label:"Large (20x20cm)",price:79.99},{label:"XL (30x30cm)",price:99.99}],badge:"🏃 Sportifs",socialProof:"64 commandes ce mois",urgency:""}];function k(e){return j.find(t=>t.id===e)}const $={discountPercent:T.discountPercent,adminPassword:T.adminPassword},C="obj3d_cart",_="obj3d_discount";class R{constructor(){this.items=this.load(),this.discount=this.loadDiscount(),this.listeners=[]}load(){try{return JSON.parse(localStorage.getItem(C))||[]}catch{return[]}}save(){localStorage.setItem(C,JSON.stringify(this.items)),this.notify()}loadDiscount(){try{return JSON.parse(localStorage.getItem(_))||null}catch{return null}}saveDiscount(){localStorage.setItem(_,JSON.stringify(this.discount))}addItem(t,n=0,o={}){const s=t.options[n],r=this.items.find(a=>a.productId===t.id&&a.optionIndex===n);return r?r.quantity+=1:this.items.push({productId:t.id,name:t.name,optionLabel:s.label,optionIndex:n,price:s.price,quantity:1,icon:t.icon,customData:o}),this.save(),!0}removeItem(t){this.items.splice(t,1),this.save()}updateQuantity(t,n){if(n<=0){this.removeItem(t);return}this.items[t].quantity=n,this.save()}clear(){this.items=[],this.save()}getItemCount(){return this.items.reduce((t,n)=>t+n.quantity,0)}getSubtotal(){return this.items.reduce((t,n)=>t+n.price*n.quantity,0)}getDiscountAmount(){return this.discount?this.getSubtotal()*(this.discount.percent/100):0}getTotal(){return this.getSubtotal()-this.getDiscountAmount()}applyDiscount(t){const n=localStorage.getItem("obj3d_discount_code");return n&&t.toUpperCase()===n.toUpperCase()?(this.discount={code:t,percent:$.discountPercent},this.saveDiscount(),this.notify(),!0):!1}removeDiscount(){this.discount=null,this.saveDiscount(),this.notify()}onChange(t){this.listeners.push(t)}notify(){this.listeners.forEach(t=>t(this))}}const c=new R;function f(){const e=document.querySelectorAll(".cart-badge"),t=c.getItemCount();e.forEach(n=>{n.textContent=t,t>0?n.classList.add("active"):n.classList.remove("active")})}function Y(){f(),c.onChange(()=>f())}function z(){const e=document.querySelectorAll(".reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-children");if(!e.length)return;const t=new IntersectionObserver(n=>{n.forEach(o=>{o.isIntersecting&&(o.target.classList.add("visible"),t.unobserve(o.target))})},{threshold:.1,rootMargin:"0px 0px -50px 0px"});e.forEach(n=>t.observe(n))}function H(){document.querySelectorAll(".tilt-card").forEach(t=>{t.addEventListener("mousemove",n=>{const o=t.getBoundingClientRect(),s=n.clientX-o.left,r=n.clientY-o.top,a=o.width/2,i=o.height/2,m=(r-i)/i*-8,d=(s-a)/a*8;t.style.transition="none",t.style.transform=`perspective(1000px) rotateX(${m}deg) rotateY(${d}deg) translateZ(10px)`}),t.addEventListener("mouseleave",()=>{t.style.transition="transform 0.5s ease",t.style.transform="perspective(1000px) rotateX(0) rotateY(0) translateZ(0)"})})}function J(){const e=document.querySelectorAll("[data-counter]");if(!e.length)return;const t=new IntersectionObserver(n=>{n.forEach(o=>{if(o.isIntersecting){let u=function(g){const A=g-d,w=Math.min(A/m,1),B=1-Math.pow(1-w,3),F=Math.floor(B*a);r.textContent=F.toLocaleString()+i,w<1&&requestAnimationFrame(u)};var s=u;const r=o.target,a=parseInt(r.dataset.counter),i=r.dataset.suffix||"",m=2e3,d=performance.now();requestAnimationFrame(u),t.unobserve(r)}})},{threshold:.5});e.forEach(n=>t.observe(n))}function V(e){if(!e)return;const t=30;for(let n=0;n<t;n++){const o=document.createElement("div");o.classList.add("particle");const s=Math.random()*100,r=Math.random()*100,a=(Math.random()-.5)*200,i=-(Math.random()*300+100),m=Math.random()*3+1,d=Math.random()*6+4,u=Math.random()*8,g=Math.random()>.5?"188":"270";o.style.cssText=`
      left: ${s}%;
      bottom: ${r}%;
      width: ${m}px;
      height: ${m}px;
      --tx: ${a}px;
      --ty: ${i}px;
      animation-duration: ${d}s;
      animation-delay: ${u}s;
      background: hsl(${g}, 100%, 60%);
      box-shadow: 0 0 ${m*3}px hsl(${g}, 100%, 60%);
    `,e.appendChild(o)}}function X(){const e=document.querySelectorAll("[data-parallax]");if(!e.length)return;function t(){const n=window.scrollY;e.forEach(o=>{const s=parseFloat(o.dataset.parallax)||.5;o.style.transform=`translateY(${n*s}px)`})}window.addEventListener("scroll",t,{passive:!0})}function G(){const e=document.getElementById("ambient-glow");if(!e)return;let t=!1;window.addEventListener("mousemove",n=>{t||(t=!0,requestAnimationFrame(()=>{e.style.transform=`translate(${n.clientX-300}px, ${n.clientY-300}px)`,t=!1}))},{passive:!0}),document.documentElement.addEventListener("mouseleave",()=>{e.style.opacity="0"}),document.documentElement.addEventListener("mouseenter",()=>{e.style.opacity="1"})}function U(){z(),H(),J(),X(),G();const e=document.querySelector(".particles-container");e&&V(e)}let y=null;function K(){return y||(y=document.createElement("div"),y.className="toast-container",document.body.appendChild(y)),y}function l(e,t="success",n=3500){const o=K(),s={success:"✅",error:"❌",warning:"⚠️",info:"ℹ️"},r=document.createElement("div");r.className=`toast ${t}`,r.innerHTML=`
    <span class="toast-icon">${s[t]||s.info}</span>
    <span class="toast-message">${e}</span>
    <span class="toast-close" onclick="this.parentElement.remove()">✕</span>
  `,o.appendChild(r),setTimeout(()=>{r.style.animation="fade-out 0.3s ease forwards",setTimeout(()=>r.remove(),300)},n)}const O="obj3d_registered_emails",Q="obj3d_discount_code";function W(){const e="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let t="OBJ3D-";for(let n=0;n<6;n++)t+=e.charAt(Math.floor(Math.random()*e.length));return t}function D(e){if(!e||!e.includes("@"))return l("Veuillez entrer un email valide.","error"),null;const t=P();if(t.find(o=>o.email===e))return l("Cet email est déjà inscrit !","warning"),null;const n=W();return t.push({email:e,date:new Date().toISOString(),discountCode:n}),localStorage.setItem(O,JSON.stringify(t)),localStorage.setItem(Q,n),Z("registrations",{email:e,date:new Date().toISOString(),code:n}),l(`🎉 Code promo: ${n} (-${$.discountPercent}%)`,"success",6e3),n}function P(){try{return JSON.parse(localStorage.getItem(O))||[]}catch{return[]}}function Z(e,t){const n=`obj3d_admin_${e}`;try{const o=JSON.parse(localStorage.getItem(n))||[];o.push(t),localStorage.setItem(n,JSON.stringify(o))}catch{localStorage.setItem(n,JSON.stringify([t]))}}function ee(){const e=document.querySelector(".discount-popup");if(!e)return;const t=sessionStorage.getItem("obj3d_popup_dismissed"),n=P();if(t||n.length>0)return;setTimeout(()=>{e.classList.add("active")},25e3);const o=e.querySelector(".discount-close");o&&o.addEventListener("click",()=>{e.classList.remove("active"),sessionStorage.setItem("obj3d_popup_dismissed","true")});const s=e.querySelector(".discount-form");s&&s.addEventListener("submit",r=>{r.preventDefault();const a=s.querySelector('input[type="email"]');a&&D(a.value)&&(e.classList.remove("active"),sessionStorage.setItem("obj3d_popup_dismissed","true"))})}const b="obj3d_admin_demos";function I(e){try{const t=JSON.parse(localStorage.getItem(b))||[];t.push({...e,id:Date.now(),date:new Date().toISOString(),status:"pending"}),localStorage.setItem(b,JSON.stringify(t))}catch{localStorage.setItem(b,JSON.stringify([e]))}}async function q(e){if(typeof emailjs<"u")try{await emailjs.send("YOUR_SERVICE_ID","YOUR_TEMPLATE_ID",{product_name:e.productName,customer_email:e.email,details:JSON.stringify(e.details,null,2),date:new Date().toLocaleDateString("fr-FR")},"YOUR_PUBLIC_KEY")}catch(t){console.error("EmailJS error:",t)}}function te(){const e=document.getElementById("demo-form-dual-text");e&&e.addEventListener("submit",async t=>{t.preventDefault();const n=e.querySelector("#demo-text1").value.trim(),o=e.querySelector("#demo-text2").value.trim(),s=e.querySelector("#demo-email").value.trim();if(!n||!o||!s){l("Veuillez remplir tous les champs.","error");return}const r={productId:"dual-text",productName:"Dual Texte Illusion 3D",email:s,details:{text1:n,text2:o}};I(r),await q(r),l("✨ Demande de démo envoyée ! Nous vous recontacterons par email.","success",5e3),e.reset(),v(s,"demo_request",`Demande de démo Dual Texte: "${n}" / "${o}"`)})}function ne(){const e=document.getElementById("demo-form-3d-map");e&&e.addEventListener("submit",async t=>{var a;t.preventDefault();const n=e.querySelector("#demo-location").value.trim(),o=e.querySelector("#demo-email").value.trim(),s=((a=e.querySelector("#demo-notes"))==null?void 0:a.value.trim())||"";if(!n||!o){l("Veuillez remplir tous les champs obligatoires.","error");return}const r={productId:"3d-map",productName:"Map 3D de Lieu",email:o,details:{location:n,notes:s}};I(r),await q(r),l("🗺️ Demande de démo envoyée ! Nous vous recontacterons par email.","success",5e3),e.reset(),v(o,"demo_request",`Demande de démo Map 3D: "${n}"`)})}function oe(){const e=document.getElementById("demo-form-gpx");if(!e)return;const t=e.querySelector(".drop-zone"),n=e.querySelector("#demo-gpx-file");let o=null;if(t&&n){let r=function(a){if(!a)return;if(!a.name.toLowerCase().endsWith(".gpx")){l("Veuillez sélectionner un fichier .gpx","error");return}o=a;const i=t.querySelector(".drop-text");i&&(i.innerHTML=`<span class="file-selected">📎 ${a.name}</span>`),l(`Fichier "${a.name}" sélectionné`,"success")};var s=r;t.addEventListener("click",()=>n.click()),["dragenter","dragover"].forEach(a=>{t.addEventListener(a,i=>{i.preventDefault(),t.classList.add("dragover")})}),["dragleave","drop"].forEach(a=>{t.addEventListener(a,i=>{i.preventDefault(),t.classList.remove("dragover")})}),t.addEventListener("drop",a=>{const i=a.dataTransfer.files[0];r(i)}),n.addEventListener("change",a=>{r(a.target.files[0])})}e.addEventListener("submit",async r=>{r.preventDefault();const a=e.querySelector("#demo-email").value.trim();if(!o||!a){l("Veuillez fournir un fichier GPX et votre email.","error");return}const i=new FileReader;i.onload=async m=>{const d={productId:"gpx-map",productName:"Map 3D depuis GPX",email:a,details:{fileName:o.name,fileSize:o.size,fileContent:m.target.result.substring(0,5e3)}};I(d),await q(d),l("📍 Demande de démo envoyée ! Nous vous recontacterons par email.","success",5e3),e.reset(),o=null;const u=t==null?void 0:t.querySelector(".drop-text");u&&(u.textContent="Glissez votre fichier GPX ici ou cliquez pour parcourir"),v(a,"demo_request",`Demande de démo GPX: "${o==null?void 0:o.name}"`)},i.readAsText(o)})}function v(e,t,n){const o="obj3d_admin_tunnel";try{const s=JSON.parse(localStorage.getItem(o))||[];s.push({id:Date.now(),email:e,type:t,description:n,date:new Date().toISOString()}),localStorage.setItem(o,JSON.stringify(s))}catch{}}function se(){const e=document.getElementById("checkout-form");e&&(re(),e.addEventListener("submit",async t=>{var d,u;t.preventDefault();const n=e.querySelector("#checkout-firstname").value.trim(),o=e.querySelector("#checkout-lastname").value.trim(),s=e.querySelector("#checkout-email").value.trim(),r=((d=e.querySelector("#checkout-phone"))==null?void 0:d.value.trim())||"",a=((u=e.querySelector("#checkout-address"))==null?void 0:u.value.trim())||"";if(!n||!o||!s){l("Veuillez remplir les champs obligatoires.","error");return}if(c.items.length===0){l("Votre panier est vide.","error");return}const i={id:"ORD-"+Date.now(),date:new Date().toISOString(),customer:{firstName:n,lastName:o,email:s,phone:r,address:a},items:[...c.items],subtotal:c.getSubtotal(),discount:c.getDiscountAmount(),total:c.getTotal(),status:"pending",paymentMethod:"pending"};x(i),v(s,"order_placed",`Commande ${i.id} - ${i.total.toFixed(2)}€ - ${i.items.map(g=>g.name).join(", ")}`),document.getElementById("stripe-pay-btn")?(l("🔒 Redirection vers le paiement sécurisé...","info",3e3),setTimeout(()=>{i.status="paid",i.paymentMethod="stripe_simulated",x(i,!0),v(s,"payment_received",`Paiement reçu pour ${i.id} - ${i.total.toFixed(2)}€`),c.clear(),f(),N(i)},2e3)):(i.status="reserved",i.paymentMethod="reservation",x(i,!0),v(s,"reservation",`Réservation ${i.id} - ${i.total.toFixed(2)}€`),c.clear(),f(),N(i))}))}function x(e,t=!1){const n="obj3d_admin_orders";try{let o=JSON.parse(localStorage.getItem(n))||[];t&&(o=o.filter(s=>s.id!==e.id)),o.push(e),localStorage.setItem(n,JSON.stringify(o))}catch{localStorage.setItem(n,JSON.stringify([e]))}}function N(e){const t=document.querySelector(".checkout-container .container");t&&(t.innerHTML=`
      <div class="text-center" style="padding: var(--space-20) 0;">
        <div style="font-size: 5rem; margin-bottom: var(--space-6);">🎉</div>
        <h1>Commande Confirmée !</h1>
        <p style="font-size: var(--text-lg); margin: var(--space-4) 0;">
          Votre commande <strong style="color: var(--color-accent-cyan);">${e.id}</strong> a été enregistrée.
        </p>
        <p>Un email de confirmation sera envoyé à <strong>${e.customer.email}</strong></p>
        <div style="margin-top: var(--space-8);">
          <a href="/products.html" class="btn btn-primary btn-lg">Continuer mes achats</a>
        </div>
      </div>
    `)}function re(){const e=document.getElementById("checkout-summary-items");if(!e)return;if(c.items.length===0){e.innerHTML='<p style="text-align: center; padding: var(--space-6);">Votre panier est vide.</p>';return}e.innerHTML=c.items.map(n=>`
    <div style="display: flex; justify-content: space-between; padding: var(--space-3) 0; border-bottom: var(--border-subtle);">
      <div>
        <span style="margin-right: var(--space-2);">${n.icon}</span>
        <strong>${n.name}</strong>
        <span style="color: var(--color-text-muted);"> × ${n.quantity}</span>
        <br><small style="color: var(--color-text-muted);">${n.optionLabel}</small>
      </div>
      <span style="font-weight: 700; color: var(--color-accent-cyan);">${(n.price*n.quantity).toFixed(2)}€</span>
    </div>
  `).join("");const t=document.getElementById("checkout-totals");if(t){let n=`
      <div class="summary-row">
        <span>Sous-total</span>
        <span>${c.getSubtotal().toFixed(2)}€</span>
      </div>
    `;c.discount&&(n+=`
        <div class="summary-row" style="color: var(--color-accent-green);">
          <span>Réduction (${c.discount.percent}%)</span>
          <span>-${c.getDiscountAmount().toFixed(2)}€</span>
        </div>
      `),n+=`
      <div class="summary-row total">
        <span>Total</span>
        <span class="amount">${c.getTotal().toFixed(2)}€</span>
      </div>
    `,t.innerHTML=n}}const E="obj3d_admin_auth";function ae(){const e=document.getElementById("admin-login-form"),t=document.querySelector(".admin-login"),n=document.querySelector(".admin-container");if(!e||!t||!n)return;sessionStorage.getItem(E)==="true"&&M(t,n),e.addEventListener("submit",r=>{if(r.preventDefault(),e.querySelector("#admin-password").value===$.adminPassword)sessionStorage.setItem(E,"true"),M(t,n);else{const i=e.querySelector(".login-error");i&&(i.textContent="Mot de passe incorrect.",i.style.display="block")}});const o=document.querySelectorAll(".admin-tab");o.forEach(r=>{r.addEventListener("click",()=>{o.forEach(i=>i.classList.remove("active")),r.classList.add("active"),document.querySelectorAll(".admin-panel").forEach(i=>i.classList.remove("active"));const a=document.getElementById(r.dataset.panel);a&&a.classList.add("active")})});const s=document.getElementById("admin-logout");s&&s.addEventListener("click",()=>{sessionStorage.removeItem(E),t.style.display="flex",n.classList.remove("active")})}function M(e,t){e.style.display="none",t.classList.add("active"),ie()}function ie(){ce(),le(),de(),ue(),me()}function ce(){const e=p("orders"),t=p("demos"),n=p("registrations");p("tunnel"),h("stat-orders",e.length),h("stat-demos",t.length),h("stat-emails",n.length),h("stat-revenue",e.reduce((o,s)=>o+(s.total||0),0).toFixed(2)+"€")}function le(){const e=document.getElementById("orders-list");if(!e)return;const t=p("orders");if(t.length===0){e.innerHTML='<tr><td colspan="6" style="text-align: center; padding: var(--space-8);">Aucune commande pour le moment.</td></tr>';return}e.innerHTML=t.reverse().map(n=>`
    <tr>
      <td><strong style="color: var(--color-accent-cyan);">${n.id}</strong></td>
      <td>${new Date(n.date).toLocaleDateString("fr-FR")}</td>
      <td>${n.customer.firstName} ${n.customer.lastName}<br>
        <small style="color: var(--color-text-muted);">${n.customer.email}</small>
      </td>
      <td>${n.items.map(o=>`${o.icon} ${o.name} ×${o.quantity}`).join("<br>")}</td>
      <td><strong>${n.total.toFixed(2)}€</strong></td>
      <td><span class="badge ${n.status==="paid"?"badge-success":"badge-warning"}">${pe(n.status)}</span></td>
    </tr>
  `).join("")}function de(){const e=document.getElementById("demos-list");if(!e)return;const t=p("demos");if(t.length===0){e.innerHTML='<tr><td colspan="5" style="text-align: center; padding: var(--space-8);">Aucune demande de démo.</td></tr>';return}e.innerHTML=t.reverse().map(n=>`
    <tr>
      <td>${new Date(n.date).toLocaleDateString("fr-FR")}</td>
      <td><span class="badge">${n.productName}</span></td>
      <td>${n.email}</td>
      <td>${ve(n.details)}</td>
      <td><span class="badge ${n.status==="pending"?"badge-warning":"badge-success"}">${n.status==="pending"?"En attente":"Traité"}</span></td>
    </tr>
  `).join("")}function ue(){const e=document.getElementById("emails-list");if(!e)return;const t=p("registrations");if(t.length===0){e.innerHTML='<tr><td colspan="3" style="text-align: center; padding: var(--space-8);">Aucun email inscrit.</td></tr>';return}e.innerHTML=t.reverse().map(n=>`
    <tr>
      <td>${n.email}</td>
      <td>${new Date(n.date).toLocaleDateString("fr-FR")}</td>
      <td><code style="color: var(--color-accent-green);">${n.code||n.discountCode||"N/A"}</code></td>
    </tr>
  `).join("")}function me(){const e=document.getElementById("tunnel-timeline");if(!e)return;const t=p("tunnel");if(t.length===0){e.innerHTML='<p style="text-align: center; padding: var(--space-8); color: var(--color-text-muted);">Aucune activité enregistrée.</p>';return}e.innerHTML=t.reverse().map(n=>`
    <div class="tunnel-event">
      <div class="event-time">${new Date(n.date).toLocaleString("fr-FR")}</div>
      <div class="event-title">${fe(n.type)} ${ge(n.type)}</div>
      <div class="event-desc">${n.description}</div>
      <div style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 4px;">📧 ${n.email}</div>
    </div>
  `).join("")}function p(e){try{return JSON.parse(localStorage.getItem(`obj3d_admin_${e}`))||[]}catch{return[]}}function h(e,t){const n=document.getElementById(e);n&&(n.textContent=t)}function pe(e){return{pending:"En attente",paid:"Payé",reserved:"Réservé",shipped:"Expédié",completed:"Terminé"}[e]||e}function fe(e){return{demo_request:"🔍",order_placed:"🛒",payment_received:"💰",reservation:"📋",registration:"📧"}[e]||"📌"}function ge(e){return{demo_request:"Demande de démo",order_placed:"Nouvelle commande",payment_received:"Paiement reçu",reservation:"Réservation",registration:"Inscription"}[e]||e}function ve(e){if(!e)return"N/A";const t=[];return e.text1&&t.push(`Texte 1: <strong>"${e.text1}"</strong>`),e.text2&&t.push(`Texte 2: <strong>"${e.text2}"</strong>`),e.location&&t.push(`Lieu: <strong>"${e.location}"</strong>`),e.fileName&&t.push(`Fichier: <strong>${e.fileName}</strong>`),e.notes&&t.push(`Notes: ${e.notes}`),t.join("<br>")||"N/A"}document.addEventListener("DOMContentLoaded",()=>{ye(),Y(),U(),ee(),Se(),he(),document.body.classList.add("page-enter");const e=window.location.pathname;e==="/"||e==="/index.html"||e.endsWith("/index.html")||e===""?be():e.includes("product-dual-text")?(L("dual-text"),te()):e.includes("product-3d-map")?(L("3d-map"),ne()):e.includes("product-gpx-map")?(L("gpx-map"),oe()):e.includes("cart")?xe():e.includes("checkout")?se():e.includes("admin")&&ae()});function ye(){const e=document.querySelector(".nav"),t=document.querySelector(".nav-mobile-toggle"),n=document.querySelector(".nav-links");e&&(window.addEventListener("scroll",()=>{e.classList.toggle("scrolled",window.scrollY>30)},{passive:!0}),window.scrollY>30&&e.classList.add("scrolled")),t&&n&&(t.addEventListener("click",()=>{n.classList.toggle("active"),t.classList.toggle("active")}),n.querySelectorAll("a").forEach(o=>{o.addEventListener("click",()=>{n.classList.remove("active"),t.classList.remove("active")})}))}function he(){const e=document.getElementById("ticker");if(!e)return;const t=e.innerHTML;e.innerHTML+=t}function Se(){const e=document.querySelectorAll(".faq-item");e.forEach(t=>{const n=t.querySelector(".faq-question");n&&n.addEventListener("click",()=>{const o=t.classList.contains("active");e.forEach(s=>s.classList.remove("active")),o||t.classList.add("active")})})}function be(){const e=document.getElementById("newsletter-form");e&&e.addEventListener("submit",n=>{n.preventDefault();const o=e.querySelector('input[type="email"]')||document.getElementById("optin-email");if(o&&o.value){const s=D(o.value);s&&(e.innerHTML=`
                        <div style="text-align:center;padding:var(--space-6);">
                            <div style="font-size:2.5rem;margin-bottom:var(--space-3);">🎉</div>
                            <p style="font-weight:700;color:var(--color-text-primary);margin-bottom:var(--space-2);">Guide envoyé !</p>
                            <p style="font-size:var(--text-sm);">Vérifiez votre boîte email. Votre code promo <strong style="color:var(--color-accent-cyan);">${s}</strong> est dedans.</p>
                        </div>
                    `)}});const t=document.getElementById("popup-form");t&&t.addEventListener("submit",n=>{var s;n.preventDefault();const o=t.querySelector('input[type="email"]');o&&o.value&&(D(o.value),(s=document.getElementById("discount-popup"))==null||s.classList.remove("active"))})}function L(e){const t=k(e);if(!t)return;const n=document.getElementById("product-option"),o=document.getElementById("product-price-display");n&&o&&n.addEventListener("change",()=>{const r=t.options[n.value];r&&(o.textContent=r.price.toFixed(2)+"€")});const s=document.getElementById("add-to-cart-btn");s&&s.addEventListener("click",()=>{const r=parseInt((n==null?void 0:n.value)||"0");c.addItem(t,r),f(),l(`✅ "${t.name}" ajouté au panier !`,"success")})}function xe(){S()}function S(){var t,n;const e=document.getElementById("cart-content");if(e){if(c.items.length===0){e.innerHTML=`
            <div class="cart-empty">
                <div class="empty-icon">🛒</div>
                <h2>Votre panier est vide</h2>
                <p style="margin-bottom:var(--space-8);">Découvrez nos créations 3D uniques et personnalisables.</p>
                <a href="/products.html" class="btn btn-primary btn-lg">🎨 Découvrir nos créations</a>
            </div>
        `;return}e.innerHTML=`
        <div class="cart-layout">
            <div class="cart-items">
                ${c.items.map((o,s)=>`
                    <div class="cart-item" style="animation:fade-in 0.3s ease ${s*80}ms both;">
                        <div class="cart-item-image">${o.icon}</div>
                        <div class="cart-item-info">
                            <h4>${o.name}</h4>
                            <p>${o.optionLabel}</p>
                        </div>
                        <div class="quantity-controls">
                            <button data-action="qty" data-idx="${s}" data-q="${o.quantity-1}">−</button>
                            <span>${o.quantity}</span>
                            <button data-action="qty" data-idx="${s}" data-q="${o.quantity+1}">+</button>
                        </div>
                        <div class="cart-item-price">${(o.price*o.quantity).toFixed(2)}€</div>
                        <span class="cart-item-remove" data-action="del" data-idx="${s}">✕</span>
                    </div>
                `).join("")}
            </div>

            <div class="cart-summary">
                <h3>Résumé de commande</h3>
                <div class="summary-row">
                    <span>Sous-total</span>
                    <span>${c.getSubtotal().toFixed(2)}€</span>
                </div>
                <div class="summary-row">
                    <span>Livraison</span>
                    <span style="color:var(--color-accent-green);">${c.getSubtotal()>=49?"Offerte 🎉":"4,90€"}</span>
                </div>
                ${c.discount?`
                    <div class="summary-row" style="color:var(--color-accent-green);">
                        <span>Réduction (${c.discount.percent}%)</span>
                        <span>-${c.getDiscountAmount().toFixed(2)}€</span>
                    </div>
                `:""}
                <div class="discount-input-wrap">
                    <input type="text" id="discount-code-input" placeholder="Code promo" value="${((t=c.discount)==null?void 0:t.code)||""}">
                    <button class="btn btn-secondary btn-sm" id="apply-discount-btn">Appliquer</button>
                </div>
                <div class="summary-row total">
                    <span>Total</span>
                    <span class="amount">${c.getTotal().toFixed(2)}€</span>
                </div>
                <a href="/checkout.html" class="btn btn-primary btn-lg" style="width:100%;margin-top:var(--space-4);">
                    🔒 Passer commande →
                </a>
                <a href="/products.html" class="btn btn-secondary btn-sm" style="width:100%;margin-top:var(--space-3);">
                    ← Continuer mes achats
                </a>
                <p style="font-size:var(--text-xs);color:var(--color-text-muted);text-align:center;margin-top:var(--space-3);">
                    ✅ Satisfait ou remboursé 30j · 🔒 Paiement sécurisé SSL
                </p>
            </div>
        </div>
    `,e.addEventListener("click",o=>{var a;const s=o.target.closest("[data-action]");if(!s)return;const r=parseInt(s.dataset.idx);if(s.dataset.action==="qty")c.updateQuantity(r,parseInt(s.dataset.q)),f(),S();else if(s.dataset.action==="del"){const i=(a=c.items[r])==null?void 0:a.name;c.removeItem(r),f(),S(),l(`"${i}" retiré du panier.`,"info")}}),(n=document.getElementById("apply-discount-btn"))==null||n.addEventListener("click",()=>{var s;const o=(s=document.getElementById("discount-code-input"))==null?void 0:s.value;o&&(c.applyDiscount(o)?(l("🎉 Code promo appliqué !","success"),S()):l("❌ Code promo invalide.","error"))})}}
