let allResources = [];
let currentFilter = "all";

const cardsGrid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const emptyMessage = document.getElementById("emptyMessage");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModal");

document.getElementById("year").textContent = new Date().getFullYear();

// Charger les données depuis data.json
async function loadResources() {
  try {
    const response = await fetch("data.json");
    allResources = await response.json();
    renderCards();
  } catch (error) {
    cardsGrid.innerHTML =
      "<p>Erreur de chargement des ressources. Lancez le site via un serveur local ou GitHub Pages.</p>";
  }
}

// Afficher les cartes filtrées
function renderCards() {
  const query = searchInput.value.toLowerCase().trim();

  const filtered = allResources.filter((item) => {
    const matchesType = currentFilter === "all" || item.type === currentFilter;
    const text = `${item.title} ${item.category} ${item.description}`.toLowerCase();
    return matchesType && text.includes(query);
  });

  cardsGrid.innerHTML = "";

  if (filtered.length === 0) {
    emptyMessage.classList.remove("hidden");
    return;
  }

  emptyMessage.classList.add("hidden");

  filtered.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card";

    const typeLabels = { pdf: "PDF", video: "Vidéo", article: "Article" };

    let actionHTML = "";
    if (item.type === "pdf") {
      actionHTML = `<a href="${item.url}" target="_blank" rel="noopener" class="card-action">Télécharger le PDF (${item.size || "PDF"})</a>`;
    } else if (item.type === "video") {
      actionHTML = `<button class="card-action" data-id="${item.id}">Regarder la vidéo</button>`;
    } else {
      actionHTML = `<button class="card-action" data-id="${item.id}">Lire l'article</button>`;
    }

    card.innerHTML = `
      <div>
        <div class="card-meta">
          <span class="badge badge-${item.type}">${typeLabels[item.type]}</span>
          <span>${item.category} • ${item.date}</span>
        </div>
        <h2>${item.title}</h2>
        <p>${item.description}</p>
      </div>
      ${actionHTML}
    `;

    cardsGrid.appendChild(card);
  });

  // Attacher l'ouverture de la modale pour les vidéos et articles
  document.querySelectorAll("button.card-action").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = allResources.find((r) => String(r.id) === btn.dataset.id);
      if (item) openModal(item);
    });
  });
}

// Ouvrir la fenêtre modale
function openModal(item) {
  if (item.type === "video") {
    modalBody.innerHTML = `
      <h2>${item.title}</h2>
      <div class="video-wrapper">
        <iframe src="https://www.youtube.com/embed/${item.youtubeId}" allowfullscreen></iframe>
      </div>
      <p>${item.description}</p>
    `;
  } else if (item.type === "article") {
    const paragraphs = item.content
      .split("\n")
      .map((p) => `<p>${p}</p>`)
      .join("");
    modalBody.innerHTML = `
      <h2>${item.title}</h2>
      <p style="color:#64748b; font-size:0.85rem; margin-bottom:1rem;">${item.category} • ${item.date}</p>
      <div class="article-body">${paragraphs}</div>
    `;
  }
  modal.classList.remove("hidden");
}

function closeModal() {
  modal.classList.add("hidden");
  modalBody.innerHTML = ""; // Coupe la vidéo YouTube à la fermeture
}

// Événements
searchInput.addEventListener("input", renderCards);

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.type;
    renderCards();
  });
});

closeModalBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

loadResources();