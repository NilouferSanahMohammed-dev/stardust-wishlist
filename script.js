/**
 * stardust-wishlist
 * -----------------
 * A shareable wishlist with a starry background. Guests can claim a
 * gift without their name being shown to the list owner (see the
 * "this is my wishlist" toggle, which hides claim info entirely).
 *
 * Honest limitation: this is a front-end toy. The claim data lives in
 * the same JSON everyone loads, it's just not *displayed* in owner
 * mode. Anyone determined enough to open dev tools could see it. For
 * a real family gift exchange among people who aren't trying to peek,
 * this is plenty. See README.md if you want a true multi-device
 * shared backend instead of the local demo mode.
 */

const SEED_ITEMS = [
  { id: "seed-1", name: "a really good pour-over kettle", link: "", image: "", price: "$45", priority: "2", claimed: false, claimedBy: "" },
  { id: "seed-2", name: "that book everyone's been talking about", link: "", image: "", price: "$18", priority: "1", claimed: false, claimedBy: "" },
  { id: "seed-3", name: "the trip I keep putting off booking", link: "", image: "", price: "$--", priority: "3", claimed: false, claimedBy: "" },
];

let items = [];
let ownerMode = false;
let pendingClaimId = null;

/* ---------------- Starfield ---------------- */

function initStarfield() {
  const canvas = document.getElementById("stars");
  const ctx = canvas.getContext("2d");
  let stars = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.floor((canvas.width * canvas.height) / 9000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.3 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.8,
    }));
  }

  function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach((s) => {
      const twinkle = 0.55 + 0.45 * Math.sin(time * 0.001 * s.speed + s.phase);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(242,240,255,${twinkle})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(draw);
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  initStarfield();
}

/* ---------------- Data ---------------- */

async function loadItems() {
  const data = await Store.load();
  items = data && Array.isArray(data.items) ? data.items : [...SEED_ITEMS];
}

async function persist() {
  await Store.save({ items });
}

/* ---------------- Rendering ---------------- */

const listEl = document.getElementById("list");
const modeLabel = document.getElementById("modeLabel");
const modeToggle = document.getElementById("modeToggle");

const PRIORITY_STARS = { "1": "★", "2": "★★", "3": "★★★" };

function render() {
  listEl.innerHTML = "";
  modeLabel.textContent = ownerMode ? "your wishlist" : "gifting view";
  modeToggle.classList.toggle("active", ownerMode);
  modeToggle.textContent = ownerMode ? "back to gifting view" : "this is my wishlist";

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-hint";
    empty.textContent = "nothing on the list yet";
    listEl.appendChild(empty);
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = `wish-card${item.claimed && !ownerMode ? " claimed" : ""}`;

    const nameHtml = item.link
      ? `<a href="${item.link}" target="_blank" rel="noopener">${item.name}</a>`
      : item.name;

    let actionHtml = "";
    if (ownerMode) {
      actionHtml = `<button class="owner-delete" data-id="${item.id}" aria-label="Remove">&times;</button>`;
    } else if (item.claimed) {
      actionHtml = `<span class="claim-btn claimed-tag">claimed by ${item.claimedBy || "someone"}</span>`;
    } else {
      actionHtml = `<button class="claim-btn" data-id="${item.id}">claim this</button>`;
    }

    card.innerHTML = `
      <div class="wish-image" style="${item.image ? `background-image:url('${item.image}')` : ""}">${item.image ? "" : "✦"}</div>
      <div class="wish-main">
        <p class="wish-name">${nameHtml}</p>
        <div class="wish-meta">
          <span class="priority-stars">${PRIORITY_STARS[item.priority] || "★"}</span>
          <span>${item.price || ""}</span>
        </div>
      </div>
      ${actionHtml}
    `;

    listEl.appendChild(card);
  });

  listEl.querySelectorAll(".claim-btn[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => openClaimForm(btn.dataset.id));
  });
  listEl.querySelectorAll(".owner-delete").forEach((btn) => {
    btn.addEventListener("click", () => deleteItem(btn.dataset.id));
  });
}

async function deleteItem(id) {
  items = items.filter((i) => i.id !== id);
  await persist();
  render();
}

/* ---------------- Owner mode toggle ---------------- */

modeToggle.addEventListener("click", () => {
  ownerMode = !ownerMode;
  render();
});

/* ---------------- Add wish form ---------------- */

const addBtn = document.getElementById("addBtn");
const formOverlay = document.getElementById("formOverlay");
const wishForm = document.getElementById("wishForm");
const cancelForm = document.getElementById("cancelForm");

addBtn.addEventListener("click", () => {
  wishForm.reset();
  formOverlay.classList.add("open");
});

cancelForm.addEventListener("click", () => formOverlay.classList.remove("open"));
formOverlay.addEventListener("click", (e) => {
  if (e.target === formOverlay) formOverlay.classList.remove("open");
});

wishForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("fName").value.trim();
  if (!name) return;

  items.unshift({
    id: `wish-${Date.now()}`,
    name,
    link: document.getElementById("fLink").value.trim(),
    image: document.getElementById("fImage").value.trim(),
    price: document.getElementById("fPrice").value.trim(),
    priority: document.getElementById("fPriority").value,
    claimed: false,
    claimedBy: "",
  });

  await persist();
  render();
  formOverlay.classList.remove("open");
});

/* ---------------- Claim form ---------------- */

const claimOverlay = document.getElementById("claimOverlay");
const claimForm = document.getElementById("claimForm");
const cancelClaim = document.getElementById("cancelClaim");

function openClaimForm(id) {
  pendingClaimId = id;
  claimForm.reset();
  claimOverlay.classList.add("open");
}

cancelClaim.addEventListener("click", () => claimOverlay.classList.remove("open"));
claimOverlay.addEventListener("click", (e) => {
  if (e.target === claimOverlay) claimOverlay.classList.remove("open");
});

claimForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("claimName").value.trim();
  if (!name || !pendingClaimId) return;

  const item = items.find((i) => i.id === pendingClaimId);
  if (item) {
    item.claimed = true;
    item.claimedBy = name;
  }

  await persist();
  render();
  claimOverlay.classList.remove("open");
  pendingClaimId = null;
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    formOverlay.classList.remove("open");
    claimOverlay.classList.remove("open");
  }
});

/* ---------------- Boot ---------------- */

(async function boot() {
  await loadItems();
  render();
})();
