let allResources = [];
let currentLevel = "all";
let currentType = "all";
let searchQuery = "";

const SITE_URL = "https://mawoka-source.github.io/education-senegalaise/";

const grid = document.getElementById("resourcesGrid");
const resultsCount = document.getElementById("resultsCount");
const searchInput = document.getElementById("searchInput");

const modal = document.getElementById("articleModal");
const modalClose = document.getElementById("modalClose");
const modalBadges = document.getElementById("modalBadges");
const modalTitle = document.getElementById("modalTitle");
const modalDate = document.getElementById("modalDate");
const modalBody = document.getElementById("modalBody");

async function init() {
  try {
    const res = await fetch("data.json");
    allResources = await res.json();
    updateCounts();
    render();
  } catch (err) {
    grid.innerHTML = `<div class="empty-state">Impossible de charger les ressources pour le moment.</div>`;
  }
}

function updateCounts() {
  const levels = ["Préscolaire", "Élémentaire", "Moyen", "Secondaire"];
  const allBadge = document.getElementById("count-all");
  if (allBadge) allBadge.textContent = allResources.length;

  levels.forEach((lvl) => {
    const count = allResources.filter((item) => (item.level || "Élémentaire") === lvl).length;
    const badge = document.getElementById(`count-${lvl}`);
    if (badge) badge.textContent = count;
  });
}

function render() {
  const filtered = allResources.filter((item) => {
    const itemLevel = item.level || "Élémentaire";
    const matchLevel = currentLevel === "all" || itemLevel === currentLevel;
    const matchType = currentType === "all" || item.type === currentType;
    const text = `${item.title} ${item.category} ${item.description} ${itemLevel}`.toLowerCase();
    const matchSearch = text.includes(searchQuery.toLowerCase());
    return matchLevel && matchType && matchSearch;
  });

  resultsCount.textContent = `${filtered.length} ressource${filtered.length > 1 ? "s" : ""} affichée${filtered.length > 1 ? "s" : ""}`;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state">Aucune ressource dans cette rubrique pour le moment.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const level = item.level || "Élémentaire";
      let mediaHtml = "";
      let actionHtml = "";

      if (item.type === "pdf") {
        actionHtml = `<a href="${item.url}" target="_blank" rel="noopener" class="btn-action">Télécharger (${item.size || "PDF"})</a>`;
      } else if (item.type === "video") {
        mediaHtml = `
          <div class="video-wrapper">
            <iframe src="https://www.youtube.com/embed/${item.youtubeId}" allowfullscreen loading="lazy"></iframe>
          </div>`;
        actionHtml = `<a href="https://youtu.be/${item.youtubeId}" target="_blank" rel="noopener" class="btn-action">Voir sur YouTube</a>`;
      } else if (item.type === "article") {
        actionHtml = `<button class="btn-action btn-read" data-id="${item.id}">Lire l'article</button>`;
      }

      const shareMessage = encodeURIComponent(
        `📚 ${item.title} (${level} • ${item.category})\nRessource gratuite disponible sur Au Nom de l'Éducation Sénégalaise :\n${SITE_URL}`
      );
      const whatsappBtn = `<a href="https://wa.me/?text=${shareMessage}" target="_blank" rel="noopener" class="btn-whatsapp" title="Partager cette ressource sur WhatsApp">Partager</a>`;

      return `
        <article class="card" data-level="${level}">
          <div>
            <div class="card-badges">
              <span class="badge badge-level">${level}</span>
              <span class="badge badge-cat">${item.category}</span>
            </div>
            <h2>${item.title}</h2>
            ${mediaHtml}
            <p>${item.description}</p>
          </div>
          <div class="card-footer">
            <span>${item.date}</span>
            <div class="card-actions">
              ${whatsappBtn}
              ${actionHtml}
            </div>
          </div>
        </article>`;
    })
    .join("");
}

function openArticle(id) {
  const item = allResources.find((r) => String(r.id) === String(id));
  if (!item) return;

  const level = item.level || "Élémentaire";
  modalBadges.innerHTML = `
    <span class="badge badge-level">${level}</span>
    <span class="badge badge-cat">${item.category}</span>
  `;
  modalTitle.textContent = item.title;
  modalDate.textContent = `Publié le ${item.date}`;
  modalBody.textContent = item.content || item.description;

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeArticle() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

grid.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-read");
  if (btn) openArticle(btn.dataset.id);
});

modalClose.addEventListener("click", closeArticle);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeArticle();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("open")) closeArticle();
});

document.querySelectorAll(".level-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".level-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentLevel = btn.dataset.level;
    render();
  });
});

document.querySelectorAll(".type-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".type-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentType = btn.dataset.type;
    render();
  });
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  render();
});

init();