// Search + sidebar filter (plain JS, no build step needed)
const search = document.getElementById("search");
const empty = document.getElementById("empty");
let filter = "all";

function apply() {
  const cards = [...document.querySelectorAll(".card")];
  const q = search.value.trim().toLowerCase();
  let shown = 0;
  cards.forEach((c) => {
    const text = (c.querySelector(".title").textContent + " " +
                  c.querySelector(".location").textContent).toLowerCase();
    const ok = (filter === "all" || c.dataset.status === filter) && text.includes(q);
    c.hidden = !ok;
    if (ok) shown++;
  });
  empty.hidden = shown !== 0;
}

search.addEventListener("input", apply);
document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector(".nav-item.active").classList.remove("active");
    btn.classList.add("active");
    filter = btn.dataset.filter;
    apply();
  });
});
apply();

// ---------- New Request modal ----------
const modal = document.getElementById("modal");
const form = document.getElementById("request-form");
const grid = document.getElementById("grid");
const photoInput = document.getElementById("f-photo");
const photoPreview = document.getElementById("photo-preview");
let photoData = "";

function openModal() {
  modal.hidden = false;
  document.getElementById("f-name").focus();
}

function closeModal() {
  modal.hidden = true;
  form.reset();
  photoData = "";
  photoPreview.hidden = true;
  photoPreview.removeAttribute("src");
}

document.getElementById("btn-new").addEventListener("click", openModal);
document.getElementById("btn-cancel").addEventListener("click", closeModal);
document.getElementById("modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

// Photo preview
photoInput.addEventListener("change", () => {
  const file = photoInput.files[0];
  if (!file) { photoData = ""; photoPreview.hidden = true; return; }
  const reader = new FileReader();
  reader.onload = () => {
    photoData = reader.result;
    photoPreview.src = photoData;
    photoPreview.hidden = false;
  };
  reader.readAsDataURL(file);
});

// Build a card from the form values
function createCard({ name, role, department, location, desc, category, priority, photo }) {
  const card = document.createElement("article");
  card.className = "card";
  card.dataset.status = "pending";
  card.innerHTML = `
    <div class="thumb"></div>
    <div class="body">
      <div class="meta"><span class="tag"></span><span class="priority"></span></div>
      <h3 class="title"></h3>
      <p class="role"></p>
      <p class="location"></p>
      <p class="desc"></p>
      <div class="foot">
        <span class="badge pending">Pending</span>
        <div class="actions">
          <button class="icon-btn" type="button" data-action="delete" aria-label="Delete">🗑</button>
        </div>
      </div>
    </div>`;

  const thumb = card.querySelector(".thumb");
  if (photo) {
    thumb.style.backgroundImage = `url("${photo}")`;
  } else {
    thumb.classList.add("empty");
    thumb.textContent = "🖼";
  }
  card.querySelector(".tag").textContent = category;
  card.querySelector(".priority").textContent = priority;
  card.querySelector(".title").textContent = name;
  card.querySelector(".role").textContent = role + " · " + department;
  card.querySelector(".location").textContent = "📍 " + location;
  card.querySelector(".desc").textContent = desc;
  return card;
}

// Update the stat boxes and sidebar counts
function updateCounts() {
  const all = [...document.querySelectorAll(".card")];
  const n = (s) => all.filter((c) => c.dataset.status === s).length;
  const set = (sel, v) => (document.querySelector(sel).textContent = v);

  set(".stat.total strong", all.length);
  set(".stat.pending strong", n("pending"));
  set(".stat.progress strong", n("progress"));
  set(".stat.resolved strong", n("resolved"));
  set("#count-all", all.length);
  set("#count-pending", n("pending"));
  set("#count-progress", n("progress"));
  set("#count-resolved", n("resolved"));
}

// Save
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const card = createCard({
    name: document.getElementById("f-name").value.trim(),
    role: document.getElementById("f-role").value,
    department: document.getElementById("f-department").value,
    location: document.getElementById("f-location").value.trim(),
    desc: document.getElementById("f-desc").value.trim(),
    category: document.getElementById("f-category").value,
    priority: document.getElementById("f-priority").value,
    photo: photoData,
  });
  grid.prepend(card);
  updateCounts();
  apply();
  closeModal();
});

// Delete a card
grid.addEventListener("click", (e) => {
  const btn = e.target.closest('[data-action="delete"]');
  if (!btn) return;
  btn.closest(".card").remove();
  updateCounts();
  apply();
});