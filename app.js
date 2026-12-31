const starterListings = [
 {id:1,name:"عالم التقنية",category:"تقنية",description:"خدمات صيانة الأجهزة وملحقات الهواتف والحواسيب.",location:"صنعاء",phone:"",icon:"⌘"},
 {id:2,name:"بيت الإبداع",category:"تصميم",description:"تصميم هويات بصرية ومنشورات للمشاريع الصغيرة.",location:"صنعاء",phone:"",icon:"✎"},
 {id:3,name:"خطوة للتعليم",category:"تعليم",description:"دروس تقوية ومساعدة تعليمية للطلاب.",location:"إب",phone:"",icon:"▤"},
 {id:4,name:"لمسة منزل",category:"منزل",description:"أفكار وخدمات للعناية بالمنزل وترتيبه.",location:"تعز",phone:"",icon:"⌂"},
 {id:5,name:"مذاق البيت",category:"طعام",description:"وجبات منزلية وطلبات للمناسبات الصغيرة.",location:"صنعاء",phone:"",icon:"♨"},
 {id:6,name:"حلول رقمية",category:"تقنية",description:"إعداد المواقع البسيطة والخدمات الرقمية.",location:"عدن",phone:"",icon:"✧"}
];
const stored = JSON.parse(localStorage.getItem("qareeb-listings") || "[]");
let listings = [...starterListings, ...stored];
let activeCategory = "الكل";
const grid = document.getElementById("listingGrid");
const searchInput = document.getElementById("searchInput");
const resultCount = document.getElementById("resultCount");
const listingDialog = document.getElementById("listingDialog");
const addDialog = document.getElementById("addDialog");
const icons = {تقنية:"⌘",منزل:"⌂",تعليم:"▤",طعام:"♨",تصميم:"✎"};

function render(){
 const term = searchInput.value.trim().toLowerCase();
 const shown = listings.filter(x => (activeCategory==="الكل" || x.category===activeCategory) &&
   [x.name,x.category,x.description,x.location].some(v=>v.toLowerCase().includes(term)));
 grid.innerHTML = shown.map(x=>`
  <article class="listing">
   <div class="listing-top"><span class="listing-icon">${x.icon || icons[x.category] || "✧"}</span><span class="tag">${x.category}</span></div>
   <h3>${escapeHTML(x.name)}</h3><p>${escapeHTML(x.description)}</p>
   <div class="listing-bottom"><span class="location">⌖ ${escapeHTML(x.location)}</span><button class="details-btn" data-id="${x.id}">عرض التفاصيل ←</button></div>
  </article>`).join("");
 resultCount.textContent = `${shown.length} نتيجة`;
 document.getElementById("emptyState").classList.toggle("hidden",shown.length!==0);
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
document.getElementById("categoryList").addEventListener("click",e=>{
 const btn=e.target.closest("button[data-category]"); if(!btn)return;
 activeCategory=btn.dataset.category;
 document.querySelectorAll(".category").forEach(b=>b.classList.toggle("active",b===btn)); render();
});
document.getElementById("searchBtn").addEventListener("click",render);
searchInput.addEventListener("input",render);
grid.addEventListener("click",e=>{
 const btn=e.target.closest("[data-id]");if(!btn)return;
 const item=listings.find(x=>x.id===Number(btn.dataset.id));if(!item)return;
 document.getElementById("dialogTitle").textContent=item.name;
 document.getElementById("dialogBody").innerHTML=`<span class="tag">${escapeHTML(item.category)}</span><p class="detail-location">⌖ ${escapeHTML(item.location)}</p><p class="detail-description">${escapeHTML(item.description)}</p>${item.phone?`<a class="contact-link" href="https://wa.me/${item.phone.replace(/\\D/g,"")}" target="_blank" rel="noopener">تواصل عبر واتساب</a>`:"<p class='form-note'>لم تتم إضافة وسيلة تواصل لهذا النشاط.</p>"}`;
 listingDialog.showModal();
});
document.getElementById("addListingBtn").addEventListener("click",()=>addDialog.showModal());
document.getElementById("closeAdd").addEventListener("click",()=>addDialog.close());
document.getElementById("addForm").addEventListener("submit",e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(e.target));
 const item={...data,id:Date.now(),icon:icons[data.category]||"✧"};
 stored.push(item);localStorage.setItem("qareeb-listings",JSON.stringify(stored));
 listings.push(item);e.target.reset();addDialog.close();activeCategory="الكل";
 document.querySelectorAll(".category").forEach(b=>b.classList.toggle("active",b.dataset.category==="الكل"));
 searchInput.value="";render();document.getElementById("listings").scrollIntoView({behavior:"smooth"});
});
render();
