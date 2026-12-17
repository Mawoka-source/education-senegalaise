let allResources = [];
let currentLevel = "all";
let currentType = "all";
let searchQuery = "";

const grid = document.getElementById("resourcesGrid");
const resultsCount = document.getElementById("resultsCount");
const searchInput = document.getElementById("searchInput");

async function init() {
  try {
    const res = await fetch("data.json");
    allResources = await res.json();
    render();
  } catch (err) {
    grid.innerHTML = `<div class="empty-state">Impossible de charger les ressources pour le moment.</div>`;
  }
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
        actionHtml = `<span class="badge badge-cat">Article</span>`;
      }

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
            ${actionHtml}
          </div>
        </article>`;
    })
    .join("");
}

// Gestion des clics sur les 4 cycles
document.querySelectorAll(".level-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".level-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentLevel = btn.dataset.level;
    render();
  });
});

// Gestion des clics sur les types (PDF / Vidéo / Article)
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