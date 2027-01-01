
// إعداد الاتصال بقاعدة بيانات QAREEB
const SUPABASE_URL = "https://hniqyzhzjfrjcdqdqhov.supabase.co";
const SUPABASE_KEY = "sb_publishable_37gyPhDZduEhmqqJAPjUpw__mc3ixqI";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const starterListings = [
  {id:"demo-1",name:"عالم التقنية",category:"تقنية",description:"خدمات صيانة الأجهزة وملحقات الهواتف والحواسيب.",location:"صنعاء",phone:"",icon:"⌘"},
  {id:"demo-2",name:"بيت الإبداع",category:"تصميم",description:"تصميم هويات بصرية ومنشورات للمشاريع الصغيرة.",location:"صنعاء",phone:"",icon:"✎"},
  {id:"demo-3",name:"خطوة للتعليم",category:"تعليم",description:"دروس تقوية ومساعدة تعليمية للطلاب.",location:"إب",phone:"",icon:"▤"},
  {id:"demo-4",name:"لمسة منزل",category:"منزل",description:"أفكار وخدمات للعناية بالمنزل وترتيبه.",location:"تعز",phone:"",icon:"⌂"},
  {id:"demo-5",name:"مذاق البيت",category:"طعام",description:"وجبات منزلية وطلبات للمناسبات الصغيرة.",location:"صنعاء",phone:"",icon:"♨"},
  {id:"demo-6",name:"حلول رقمية",category:"تقنية",description:"إعداد المواقع البسيطة والخدمات الرقمية.",location:"عدن",phone:"",icon:"✧"}
];

const icons = {تقنية:"⌘",منزل:"⌂",تعليم:"▤",طعام:"♨",تصميم:"✎"};

let listings = [...starterListings];
let activeCategory = "الكل";
let currentUser = null;

const grid = document.getElementById("listingGrid");
const searchInput = document.getElementById("searchInput");
const resultCount = document.getElementById("resultCount");
const listingDialog = document.getElementById("listingDialog");
const addDialog = document.getElementById("addDialog");
const addForm = document.getElementById("addForm");

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}

// إنشاء نافذة تسجيل الدخول
const authDialog = document.createElement("dialog");
authDialog.innerHTML = `
  <div class="dialog-head">
    <h2 id="authTitle">تسجيل الدخول</h2>
    <button type="button" class="close-btn" id="closeAuth">×</button>
  </div>
  <form id="authForm">
    <label>البريد الإلكتروني
      <input type="email" id="authEmail" required autocomplete="email">
    </label>
    <label>كلمة المرور
      <input type="password" id="authPassword" minlength="8" required autocomplete="current-password">
    </label>
    <button class="primary-btn" type="submit" id="authSubmit">دخول</button>
    <button type="button" class="details-btn" id="authToggle">إنشاء حساب جديد</button>
    <p class="form-note" id="authMessage"></p>
  </form>
`;
document.body.appendChild(authDialog);

let isSignup = false;

function openAuth() {
  authDialog.showModal();
}

document.getElementById("closeAuth").onclick = () => authDialog.close();

document.getElementById("authToggle").onclick = () => {
  isSignup = !isSignup;
  document.getElementById("authTitle").textContent =
    isSignup ? "إنشاء حساب جديد" : "تسجيل الدخول";
  document.getElementById("authSubmit").textContent =
    isSignup ? "إنشاء الحساب" : "دخول";
  document.getElementById("authToggle").textContent =
    isSignup ? "لدي حساب بالفعل" : "إنشاء حساب جديد";
  document.getElementById("authMessage").textContent = "";
};

document.getElementById("authForm").addEventListener("submit", async e => {
  e.preventDefault();

  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  const message = document.getElementById("authMessage");
  const submit = document.getElementById("authSubmit");

  submit.disabled = true;
  message.textContent = "يرجى الانتظار...";

  try {
    if (isSignup) {
      const {data, error} = await db.auth.signUp({email, password});
      if (error) throw error;

      if (!data.session) {
        message.textContent = "تم إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيده، ثم سجّل الدخول.";
      } else {
        authDialog.close();
      }
    } else {
      const {error} = await db.auth.signInWithPassword({email, password});
      if (error) throw error;
      authDialog.close();
    }
  } catch (error) {
    message.textContent = error.message || "حدث خطأ. حاول مرة أخرى.";
  } finally {
    submit.disabled = false;
  }
});

// زر الحساب في أعلى الموقع
const accountButton = document.createElement("button");
accountButton.className = "outline-btn";
accountButton.type = "button";
accountButton.textContent = "تسجيل الدخول";
document.querySelector(".topbar").appendChild(accountButton);

accountButton.onclick = async () => {
  if (currentUser) {
    const {error} = await db.auth.signOut();
    if (error) alert(error.message);
  } else {
    isSignup = false;
    openAuth();
  }
};

function updateAccountButton() {
  accountButton.textContent = currentUser
    ? "تسجيل الخروج"
    : "تسجيل الدخول";
}

// عرض الأنشطة
function render() {
  const term = searchInput.value.trim().toLowerCase();

  const shown = listings.filter(x =>
    (activeCategory === "الكل" || x.category === activeCategory) &&
    [x.name,x.category,x.description,x.location]
      .some(v => String(v || "").toLowerCase().includes(term))
  );

  grid.innerHTML = shown.map(x => `
    <article class="listing">
      <div class="listing-top">
        <span class="listing-icon">${escapeHTML(x.icon || icons[x.category] || "✧")}</span>
        <span class="tag">${escapeHTML(x.category)}</span>
      </div>
      <h3>${escapeHTML(x.name)}</h3>
      <p>${escapeHTML(x.description)}</p>
      <div class="listing-bottom">
        <span class="location">⌖ ${escapeHTML(x.location)}</span>
        <button class="details-btn" data-id="${escapeHTML(x.id)}">عرض التفاصيل ←</button>
      </div>
    </article>
  `).join("");

  resultCount.textContent = `${shown.length} نتيجة`;
  document.getElementById("emptyState")
    .classList.toggle("hidden", shown.length !== 0);
}

// جلب الأنشطة المعتمدة من قاعدة البيانات
async function loadListings() {
  const {data, error} = await db
    .from("listings")
    .select("*")
    .eq("approved", true);

  if (error) {
    console.error("خطأ تحميل الأنشطة:", error.message);
    render();
    return;
  }

  listings = [...starterListings, ...(data || []).map(x => ({
    ...x,
    icon: icons[x.category] || "✧"
  }))];

  // إظهار أنشطة المستخدم نفسه حتى لو لم تعتمد بعد
  if (currentUser) {
    const {data: own, error: ownError} = await db
      .from("listings")
      .select("*")
      .eq("owner_id", currentUser.id);

    if (!ownError) {
      const ids = new Set(listings.map(x => x.id));
      (own || []).forEach(x => {
        if (!ids.has(x.id)) {
          listings.push({...x, icon:icons[x.category] || "✧"});
        }
      });
    }
  }

  render();
}

// التصنيفات
document.getElementById("categoryList").addEventListener("click", e => {
  const btn = e.target.closest("button[data-category]");
  if (!btn) return;

  activeCategory = btn.dataset.category;
  document.querySelectorAll(".category").forEach(b =>
    b.classList.toggle("active", b === btn)
  );
  render();
});

document.getElementById("searchBtn").addEventListener("click", render);
searchInput.addEventListener("input", render);

// تفاصيل النشاط
grid.addEventListener("click", e => {
  const btn = e.target.closest("[data-id]");
  if (!btn) return;

  const item = listings.find(x => String(x.id) === btn.dataset.id);
  if (!item) return;

  document.getElementById("dialogTitle").textContent = item.name;
  document.getElementById("dialogBody").innerHTML = `
    <span class="tag">${escapeHTML(item.category)}</span>
    <p class="detail-location">⌖ ${escapeHTML(item.location)}</p>
    <p class="detail-description">${escapeHTML(item.description)}</p>
    ${item.phone
      ? `<a class="contact-link" href="https://wa.me/${String(item.phone).replace(/\D/g,"")}" target="_blank" rel="noopener">تواصل عبر واتساب</a>`
      : `<p class="form-note">لم تتم إضافة وسيلة تواصل لهذا النشاط.</p>`}
  `;
  listingDialog.showModal();
});

// فتح نموذج إضافة نشاط
document.getElementById("addListingBtn").addEventListener("click", () => {
  if (!currentUser) {
    alert("يرجى تسجيل الدخول أولًا لإضافة نشاط.");
    isSignup = false;
    openAuth();
    return;
  }
  addDialog.showModal();
});

document.getElementById("closeAdd").addEventListener("click", () => {
  addDialog.close();
});

// حفظ النشاط في Supabase
addForm.addEventListener("submit", async e => {
  e.preventDefault();

  if (!currentUser) {
    addDialog.close();
    openAuth();
    return;
  }

  const data = Object.fromEntries(new FormData(addForm));

  const item = {
    owner_id: currentUser.id,
    name: data.name.trim(),
    category: data.category,
    description: data.description.trim(),
    location: data.location.trim(),
    phone: data.phone.trim(),
    approved: false
  };

  const submit = addForm.querySelector('[type="submit"]');
  submit.disabled = true;
  submit.textContent = "جارٍ الحفظ...";

  const {error} = await db.from("listings").insert(item);

  submit.disabled = false;
  submit.textContent = "إضافة إلى العرض التجريبي";

  if (error) {
    alert("تعذر حفظ النشاط: " + error.message);
    return;
  }

  addForm.reset();
  addDialog.close();
  alert("تم إرسال نشاطك للمراجعة. سيظهر للزوار بعد اعتماده.");
  await loadListings();
});

// متابعة حالة تسجيل الدخول
db.auth.onAuthStateChange(async (_event, session) => {
  currentUser = session?.user || null;
  updateAccountButton();
  await loadListings();
});

// بدء الموقع
(async function start() {
  const {data} = await db.auth.getSession();
  currentUser = data.session?.user || null;
  updateAccountButton();
  await loadListings();
})();
