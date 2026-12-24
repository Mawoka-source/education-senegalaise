let allResources = [];
let currentLevel = "all";
let currentClass = "all";
let currentType = "all";
let searchQuery = "";

const SITE_URL = "https://mawoka-source.github.io/education-senegalaise/";

const CLASSES_BY_LEVEL = {
  "Préscolaire": ["Petite Section", "Moyenne Section", "Grande Section"],
  "Élémentaire": ["CI", "CP", "CE1", "CE2", "CM1", "CM2"],
  "Moyen": ["6ème", "5ème", "4ème", "3ème"],
  "Secondaire": ["Seconde", "Première", "Terminale"],
  "Concours": ["CREM", "ENA", "FASTEF", "ENSETP", "Autres concours"],
  "Documents utiles": ["Guides pédagogiques", "Textes officiels", "Administration", "Calendriers", "Divers"],
  "Liens utiles": ["Groupes WhatsApp", "Canal Telegram", "Ministères & Portails", "Autres liens"]
};

const CLASS_ALIASES = {
  "Petite Section": ["petite section", "ps"],
  "Moyenne Section": ["moyenne section", "ms"],
  "Grande Section": ["grande section", "gs"],
  "CI": ["ci"],
  "CP": ["cp"],
  "CE1": ["ce1"],
  "CE2": ["ce2"],
  "CM1": ["cm1"],
  "CM2": ["cm2"],
  "6ème": ["6ème", "6eme", "6e"],
  "5ème": ["5ème", "5eme", "5e"],
  "4ème": ["4ème", "4eme", "4e"],
  "3ème": ["3ème", "3eme", "3e"],
  "Seconde": ["seconde", "2nde", "2nd"],
  "Première": ["première", "premiere", "1ère", "1ere", "1re"],
  "Terminale": ["terminale", "tle", "term"],
  "CREM": ["crem"],
  "ENA": ["ena"],
  "FASTEF": ["fastef"],
  "ENSETP": ["ensetp"]
};

const grid = document.getElementById("resourcesGrid");
const resultsCount = document.getElementById("resultsCount");
const searchInput = document.getElementById("searchInput");
const classTabs = document.getElementById("classTabs");
const themeToggle = document.getElementById("themeToggle");
const backToTop = document.getElementById("backToTop");

const modal = document.getElementById("articleModal");
const modalClose = document.getElementById("modalClose");
const modalBadges = document.getElementById("modalBadges");
const modalTitle = document.getElementById("modalTitle");
const modalDate = document.getElementById("modalDate");
const modalBody = document.getElementById("modalBody");

function isRecent(dateStr) {
  if (!dateStr) return false;
  const parts = dateStr.split("/");
  if (parts.length !== 3) return false;
  const pubDate = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
  const diffDays = (Date.now() - pubDate.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= 7;
}

function initTheme() {
  const saved = localStorage.getItem("anes_theme");
  if (saved === "dark") {
    document.body.classList.add("dark-mode");
    if (themeToggle) themeToggle.textContent = "☀️";
  }
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark-mode");
    themeToggle.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("anes_theme", isDark ? "dark" : "light");
  });
}

if (backToTop) {
  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("visible", window.scrollY > 300);
  });
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

async function init() {
  initTheme();
  try {
    const res = await fetch("data.json?t=" + Date.now());
    allResources = await res.json();
    updateCounts();
    render();
  } catch (err) {
    grid.innerHTML = `<div class="empty-state">Impossible de charger les ressources pour le moment.</div>`;
  }
}

function updateCounts() {
  const levels = [
    "Préscolaire",
    "Élémentaire",
    "Moyen",
    "Secondaire",
    "Concours",
    "Documents utiles",
    "Liens utiles"
  ];
  const allBadge = document.getElementById("count-all");
  if (allBadge) allBadge.textContent = allResources.length;

  levels.forEach((lvl) => {
    const count = allResources.filter((item) => (item.level || "Élémentaire") === lvl).length;
    const badgeId = `count-${lvl.replace(/\s+/g, "-")}`;
    const badge = document.getElementById(badgeId);
    if (badge) badge.textContent = count;
  });
}

function renderClassTabs() {
  const classes = CLASSES_BY_LEVEL[currentLevel];
  if (!classes) {
    classTabs.style.display = "none";
    classTabs.innerHTML = "";
    return;
  }

  const allLabel =
    currentLevel === "Concours" ||
    currentLevel === "Documents utiles" ||
    currentLevel === "Liens utiles"
      ? "Tout voir"
      : "Toutes les classes";

  classTabs.style.display = "flex";
  classTabs.innerHTML = [
    `<button class="class-btn ${currentClass === "all" ? "active" : ""}" data-class="all">${allLabel}</button>`,
    ...classes.map(
      (cls) =>
        `<button class="class-btn ${currentClass === cls ? "active" : ""}" data-class="${cls}">${cls}</button>`
    )
  ].join("");
}

function matchesClass(item, selectedClass) {
  if (selectedClass === "all") return true;
  if (item.classe && item.classe.toLowerCase() === selectedClass.toLowerCase()) return true;

  const haystack = `${item.category || ""} ${item.title || ""}`.toLowerCase();
  const aliases = CLASS_ALIASES[selectedClass] || [selectedClass.toLowerCase()];

  return aliases.some((alias) => {
    const regex = new RegExp(`(^|[^a-zà-ÿ0-9])${alias}([^a-zà-ÿ0-9]|$)`, "i");
    return regex.test(haystack);
  });
}

function render() {
  const filtered = allResources.filter((item) => {
    const itemLevel = item.level || "Élémentaire";
    const matchLevel = currentLevel === "all" || itemLevel === currentLevel;
    const matchClass = matchesClass(item, currentClass);
    const matchType = currentType === "all" || item.type === currentType;
    const text = `${item.title} ${item.category} ${item.description} ${itemLevel} ${item.classe || ""}`.toLowerCase();
    const matchSearch = text.includes(searchQuery.toLowerCase());
    return matchLevel && matchClass && matchType && matchSearch;
  });

  resultsCount.textContent = `${filtered.length} ressource${filtered.length > 1 ? "s" : ""} affichée${filtered.length > 1 ? "s" : ""}`;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state">Aucune ressource dans cette rubrique pour le moment.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const level = item.level || "Élémentaire";
      const newBadge = isRecent(item.date) ? `<span class="badge badge-new">Nouveau</span>` : "";
      const classBadge = item.classe && item.classe !== "Général" ? `<span class="badge badge-cat">${item.classe}</span>` : "";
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
      } else if (item.type === "link") {
        actionHtml = `<a href="${item.url}" target="_blank" rel="noopener" class="btn-action">Ouvrir le lien →</a>`;
      }

      const shareMessage = encodeURIComponent(
        `📚 ${item.title} (${level} • ${item.category})\nRessource gratuite disponible sur Au Nom de l'Éducation Sénégalaise :\n${SITE_URL}`
      );
      const whatsappBtn = `<a href="https://wa.me/?text=${shareMessage}" target="_blank" rel="noopener" class="btn-whatsapp" title="Partager cette ressource sur WhatsApp">Partager</a>`;

      return `
        <article class="card" data-level="${level}">
          <div>
            <div class="card-badges">
              ${newBadge}
              <span class="badge badge-level">${level}</span>
              ${classBadge}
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
    currentClass = "all";
    renderClassTabs();
    render();
  });
});

classTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".class-btn");
  if (!btn) return;
  classTabs.querySelectorAll(".class-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  currentClass = btn.dataset.class;
  render();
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