let allResources = [];
let currentLevel = "all";
let currentClass = "all";
let currentSubCat = "all";
let currentType = "all";
let searchQuery = "";

const SITE_URL = "https://mawoka-source.github.io/education-senegalaise/";

const SCHOOL_CYCLES = ["Préscolaire", "Élémentaire", "Moyen", "Secondaire"];

const CLASSES_BY_LEVEL = {
  "Préscolaire": ["Petite Section", "Moyenne Section", "Grande Section"],
  "Élémentaire": ["CI", "CP", "CE1", "CE2", "CM1", "CM2"],
  "Moyen": ["6ème", "5ème", "4ème", "3ème"],
  "Secondaire": ["Seconde", "Première", "Terminale"],
  "Communiqués": ["Ministères (MEN / MFP)", "Avis de concours", "Examens", "Divers"],
  "Vidéos": ["Cours vidéo", "Histoire & Culture", "Méthodologie", "Divers"],
  "Concours": ["CREM", "ENA", "FASTEF", "ENSETP", "Autres concours"],
  "Documents utiles": ["Guides pédagogiques", "Textes officiels", "Administration", "Calendriers", "Divers"],
  "Liens utiles": ["Groupes WhatsApp", "Canal Telegram", "Ministères & Portails", "Autres liens"],
  "Logiciels et Applis": []
};

const PORTAL_SECTIONS = [
  { level: "Préscolaire", desc: "Cours, activités d'éveil et exercices (PS, MS, GS)." },
  { level: "Élémentaire", desc: "Fiches de cours, exercices et évaluations du CI au CM2." },
  { level: "Moyen", desc: "Cours, devoirs et annales BFEM de la 6ème à la 3ème." },
  { level: "Secondaire", desc: "Cours, exercices et annales du Bac (2nde à Tle)." },
  { level: "Communiqués", desc: "Communiqués officiels du ministère et avis de concours." },
  { level: "Vidéos", desc: "Cours en vidéo, capsules historiques et révisions YouTube." },
  { level: "Concours", desc: "Sujets et préparations CREM, ENA, FASTEF, ENSETP." },
  { level: "Documents utiles", desc: "Guides pédagogiques, textes officiels et calendriers." },
  { level: "Liens utiles", desc: "Portails officiels (MEN, Mirador), WhatsApp et Telegram." },
  { level: "Logiciels et Applis", desc: "Logiciels PC et applications mobiles conçus par A.N.E.S pour les enseignants et élèves." }
];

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

const portalHome = document.getElementById("portalHome");
const grid = document.getElementById("resourcesGrid");
const toolbar = document.getElementById("toolbar");
const resultsCount = document.getElementById("resultsCount");
const searchInput = document.getElementById("searchInput");
const classTabs = document.getElementById("classTabs");
const subcatTabs = document.getElementById("subcatTabs");
const themeToggle = document.getElementById("themeToggle");
const backToTop = document.getElementById("backToTop");
const brandHomeLink = document.getElementById("brandHomeLink");
const urgentBanner = document.getElementById("urgentBanner");

const modal = document.getElementById("articleModal");
const modalClose = document.getElementById("modalClose");
const modalBadges = document.getElementById("modalBadges");
const modalTitle = document.getElementById("modalTitle");
const modalDate = document.getElementById("modalDate");
const modalImage = document.getElementById("modalImage");
const modalDocFrame = document.getElementById("modalDocFrame");
const modalBody = document.getElementById("modalBody");

function isRecent(dateStr) {
  if (!dateStr) return false;
  const parts = dateStr.split("/");
  if (parts.length !== 3) return false;
  const pubDate = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
  const diffDays = (Date.now() - pubDate.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= 7;
}

function isUrgentActive(item) {
  if (!item.urgent) return false;
  if (!item.urgentUntil) return true;
  const parts = item.urgentUntil.split("/");
  if (parts.length !== 3) return true;
  const expiry = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]), 23, 59, 59);
  return Date.now() <= expiry.getTime();
}

function renderUrgentBanner() {
  if (!urgentBanner) return;
  const urgentItems = allResources.filter(isUrgentActive);
  if (urgentItems.length === 0) {
    urgentBanner.style.display = "none";
    urgentBanner.innerHTML = "";
    return;
  }

  urgentBanner.style.display = "flex";
  urgentBanner.innerHTML = urgentItems
    .map((item) => {
      let btnHtml = "";
      if (item.type === "communique" || item.type === "article") {
        btnHtml = `<button class="urgent-action btn-read" data-id="${item.id}">Lire maintenant →</button>`;
      } else if (item.type === "pdf") {
        btnHtml = `<button class="urgent-action btn-preview" data-id="${item.id}">Consulter le document →</button>`;
      } else if (item.type === "link") {
        btnHtml = `<a href="${item.url}" target="_blank" rel="noopener" class="urgent-action">Ouvrir le lien →</a>`;
      } else if (item.type === "video") {
        btnHtml = `<a href="https://youtu.be/${item.youtubeId}" target="_blank" rel="noopener" class="urgent-action">Voir la vidéo →</a>`;
      }

      return `
        <div class="urgent-card">
          <div class="urgent-info">
            <span class="urgent-tag">🔴 À LA UNE • URGENT</span>
            <h3>${item.title}</h3>
            <p>${item.description}</p>
          </div>
          ${btnHtml}
        </div>`;
    })
    .join("");
}

function initTheme() {
  if (localStorage.getItem("anes_theme") === "dark") {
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
	renderUrgentBanner();
    render();
  } catch (err) {
    if (portalHome) {
      portalHome.innerHTML = `<div class="empty-state">Impossible de charger les ressources pour le moment.</div>`;
    }
  }
}

function updateCounts() {
  const levels = Object.keys(CLASSES_BY_LEVEL);
  levels.forEach((lvl) => {
    const count = allResources.filter((item) =>
      lvl === "Vidéos"
        ? item.level === "Vidéos" || item.type === "video"
        : (item.level || "Élémentaire") === lvl
    ).length;
    const badgeId = `count-${lvl.replace(/\s+/g, "-")}`;
    const badge = document.getElementById(badgeId);
    if (badge) badge.textContent = count;
  });
}

function selectLevel(level) {
  currentLevel = level;
  currentClass = "all";
  currentSubCat = "all";
  currentType = "all";

  document.querySelectorAll(".level-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.level === level);
  });
  document.querySelectorAll(".subcat-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.subcat === "all");
  });
  document.querySelectorAll(".type-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.type === "all");
  });

  renderClassTabs();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderClassTabs() {
  const classes = CLASSES_BY_LEVEL[currentLevel];
  if (!classes || classes.length === 0) {
    classTabs.style.display = "none";
    classTabs.innerHTML = "";
    subcatTabs.style.display = "none";
    return;
  }

  const isSchool = SCHOOL_CYCLES.includes(currentLevel);
  const allLabel = isSchool ? "Toutes les classes" : "Tout voir";

  classTabs.style.display = "flex";
  classTabs.innerHTML = [
    `<button class="class-btn ${currentClass === "all" ? "active" : ""}" data-class="all">${allLabel}</button>`,
    ...classes.map(
      (cls) =>
        `<button class="class-btn ${currentClass === cls ? "active" : ""}" data-class="${cls}">${cls}</button>`
    )
  ].join("");

  subcatTabs.style.display = isSchool ? "flex" : "none";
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

function matchesSubCat(item, selectedSubCat) {
  if (selectedSubCat === "all") return true;
  if (item.subcat) {
    return item.subcat.toLowerCase() === selectedSubCat.toLowerCase();
  }
  const text = `${item.category || ""} ${item.title || ""}`.toLowerCase();
  const isExercise = /(exercice|évaluation|evaluation|devoir|composition|sujet|corrigé|corrige|essai|test)/i.test(text);
  return selectedSubCat === "Exercices" ? isExercise : !isExercise;
}

function buildCardHtml(item) {
  const level = item.level || "Élémentaire";
  const newBadge = isRecent(item.date) ? `<span class="badge badge-new">Nouveau</span>` : "";
  const classBadge = item.classe && item.classe !== "Général" ? `<span class="badge badge-cat">${item.classe}</span>` : "";
  const subcatBadge = item.subcat ? `<span class="badge badge-cat">${item.subcat}</span>` : "";
  let mediaHtml = "";
  let actionHtml = "";

  if (item.type === "pdf") {
    actionHtml = `
      <button class="btn-read-online btn-preview" data-id="${item.id}">Lire en ligne</button>
      <a href="${item.url}" download target="_blank" rel="noopener" class="btn-action">Télécharger (${item.size || "Doc"})</a>`;
  } else if (item.type === "video") {
    mediaHtml = `
      <div class="video-wrapper">
        <iframe src="https://www.youtube.com/embed/${item.youtubeId}" allowfullscreen loading="lazy"></iframe>
      </div>`;
    actionHtml = `<a href="https://youtu.be/${item.youtubeId}" target="_blank" rel="noopener" class="btn-action">Voir sur YouTube</a>`;
  } else if (item.type === "article") {
    actionHtml = `<button class="btn-action btn-read" data-id="${item.id}">Lire l'article</button>`;
  } else if (item.type === "communique") {
    if (item.image) {
      mediaHtml = `<img src="${item.image}" alt="${item.title}" class="communique-thumb btn-read" data-id="${item.id}" loading="lazy" />`;
    }
    actionHtml = `<button class="btn-action btn-read" data-id="${item.id}">Voir le communiqué</button>`;
  } else if (item.type === "link") {
    actionHtml = `<a href="${item.url}" target="_blank" rel="noopener" class="btn-action">Ouvrir le lien →</a>`;
  }

  const shareMessage = encodeURIComponent(
    `📚 ${item.title} (${level} • ${item.category})\nDisponible sur Au Nom de l'Éducation Sénégalaise :\n${SITE_URL}`
  );
  const whatsappBtn = `<a href="https://wa.me/?text=${shareMessage}" target="_blank" rel="noopener" class="btn-whatsapp" title="Partager sur WhatsApp">Partager</a>`;

  return `
    <article class="card" data-level="${level}">
      <div>
        <div class="card-badges">
          ${newBadge}
          <span class="badge badge-level">${level}</span>
          ${classBadge}
          ${subcatBadge}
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
}

function renderPortalHome() {
  const portalCardsHtml = PORTAL_SECTIONS.map((sec) => {
    const count = allResources.filter((item) =>
      sec.level === "Vidéos"
        ? item.level === "Vidéos" || item.type === "video"
        : (item.level || "Élémentaire") === sec.level
    ).length;
    return `
      <button class="portal-card" data-open-level="${sec.level}">
        <div>
          <div class="portal-card-top">
            <h3>${sec.level}</h3>
            <span class="portal-card-count">${count}</span>
          </div>
          <p>${sec.desc}</p>
        </div>
        <span class="portal-card-link">Accéder à la rubrique →</span>
      </button>`;
  }).join("");

  const communiques = allResources.filter((r) => r.level === "Communiqués" || r.type === "communique").slice(0, 3);
  const communiquesSection = communiques.length
    ? `
      <div>
        <div class="portal-section-header">
          <h2 class="portal-section-title">Derniers communiqués &amp; avis officiels</h2>
          <button class="portal-more-btn" data-open-level="Communiqués">Tous les communiqués →</button>
        </div>
        <div class="resources-grid">
          ${communiques.map(buildCardHtml).join("")}
        </div>
      </div>`
    : "";

  const recentDocs = allResources.filter((r) => r.type !== "link").slice(0, 3);
  const recentSection = recentDocs.length
    ? `
      <div>
        <div class="portal-section-header">
          <h2 class="portal-section-title">Dernières ressources ajoutées</h2>
        </div>
        <div class="resources-grid">
          ${recentDocs.map(buildCardHtml).join("")}
        </div>
      </div>`
    : "";

  portalHome.innerHTML = `
    <div>
      <div class="portal-section-header">
        <h2 class="portal-section-title">Explorer par cycle et rubrique</h2>
      </div>
      <div class="portal-grid">
        ${portalCardsHtml}
      </div>
    </div>
    ${communiquesSection}
    ${recentSection}
  `;
}

function render() {
  const isHomeView = currentLevel === "all" && searchQuery.trim() === "";

  if (isHomeView) {
    toolbar.style.display = "none";
    grid.style.display = "none";
    portalHome.style.display = "flex";
    renderPortalHome();
    return;
  }

  portalHome.style.display = "none";
  toolbar.style.display = "flex";
  grid.style.display = "grid";

  const filtered = allResources.filter((item) => {
    const itemLevel = item.level || "Élémentaire";
    const matchLevel =
      currentLevel === "all" ||
      (currentLevel === "Vidéos"
        ? itemLevel === "Vidéos" || item.type === "video"
        : itemLevel === currentLevel);
    const matchClass = matchesClass(item, currentClass);
    const matchSubCat = SCHOOL_CYCLES.includes(currentLevel) ? matchesSubCat(item, currentSubCat) : true;
    const matchType = currentType === "all" || item.type === currentType;
    const text = `${item.title} ${item.category} ${item.description} ${itemLevel} ${item.classe || ""} ${item.subcat || ""}`.toLowerCase();
    const matchSearch = text.includes(searchQuery.toLowerCase());
    return matchLevel && matchClass && matchSubCat && matchType && matchSearch;
  });

  resultsCount.textContent = `${filtered.length} ressource${filtered.length > 1 ? "s" : ""} affichée${filtered.length > 1 ? "s" : ""}`;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state">Aucune ressource dans cette rubrique pour le moment.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(buildCardHtml).join("");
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

  if (modalDocFrame) {
    modalDocFrame.style.display = "none";
    modalDocFrame.src = "";
  }
  modal.querySelector(".modal-box").classList.remove("modal-wide");

  if (item.image) {
    modalImage.src = item.image;
    modalImage.style.display = "block";
  } else {
    modalImage.style.display = "none";
    modalImage.src = "";
  }

  modalBody.textContent = item.content || item.description || "";
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function openDocument(id) {
  const item = allResources.find((r) => String(r.id) === String(id));
  if (!item || !item.url) return;

  const level = item.level || "Élémentaire";
  modalBadges.innerHTML = `
    <span class="badge badge-level">${level}</span>
    <span class="badge badge-cat">${item.category}</span>
  `;
  modalTitle.textContent = item.title;
  modalDate.textContent = `Publié le ${item.date}`;

  modalImage.style.display = "none";
  modalImage.src = "";
  modalBody.textContent = "";

  const fullUrl = item.url.startsWith("http") ? item.url : SITE_URL + item.url;
  const viewerUrl = `https://docs.google.com/gview?url=${encodeURIComponent(fullUrl)}&embedded=true`;

  if (modalDocFrame) {
    modalDocFrame.src = viewerUrl;
    modalDocFrame.style.display = "block";
    modal.querySelector(".modal-box").classList.add("modal-wide");
  }

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeArticle() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (modalDocFrame) {
    modalDocFrame.style.display = "none";
    modalDocFrame.src = "";
  }
  modal.querySelector(".modal-box").classList.remove("modal-wide");
}

document.addEventListener("click", (e) => {
  const readBtn = e.target.closest(".btn-read");
  if (readBtn) {
    openArticle(readBtn.dataset.id);
    return;
  }
  const previewBtn = e.target.closest(".btn-preview");
  if (previewBtn) {
    openDocument(previewBtn.dataset.id);
    return;
  }
  const openLvlBtn = e.target.closest("[data-open-level]");
  if (openLvlBtn) {
    selectLevel(openLvlBtn.dataset.openLevel);
  }
});

if (brandHomeLink) {
  brandHomeLink.addEventListener("click", (e) => {
    e.preventDefault();
    searchInput.value = "";
    searchQuery = "";
    selectLevel("all");
  });
}

modalClose.addEventListener("click", closeArticle);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeArticle();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("open")) closeArticle();
});

document.querySelectorAll(".level-btn").forEach((btn) => {
  btn.addEventListener("click", () => selectLevel(btn.dataset.level));
});

classTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".class-btn");
  if (!btn) return;
  classTabs.querySelectorAll(".class-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  currentClass = btn.dataset.class;
  render();
});

subcatTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".subcat-btn");
  if (!btn) return;
  subcatTabs.querySelectorAll(".subcat-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  currentSubCat = btn.dataset.subcat;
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