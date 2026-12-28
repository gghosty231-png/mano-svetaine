const projects = [
  {
    id: 1,
    title: "Kavos Namai Rytas",
    category: "verslui",
    categoryLabel: "Verslui",
    year: "2026",
    scope: "Dizainas, meniu puslapis, mobili versija",
    desc: "Šilta vieno puslapio svetainė jaukiai kavinei Vilniaus senamiestyje.",
    summary:
      "Klientui reikėjo paprastos svetainės, kurioje lankytojai greitai rastų darbo laiką, pusryčių meniu ir galimybę rezervuoti staliuką.",
    bg: "#EFE6D8",
    color: "#2C241B",
    headline: "Šviežia kava ir lėti rytai senamiestyje."
  },
  {
    id: 2,
    title: "Studija Forma",
    category: "portfolio",
    categoryLabel: "Portfolio",
    year: "2026",
    scope: "Dizaino sistema, projektų galerija",
    desc: "Minimalistinė darbų galerija interjero dizainerių komandai.",
    summary:
      "Pagrindinis tikslas buvo leisti kalbėti patiems interjero projektams — daug erdvės, aiški tipografija ir patogi peržiūra telefonu.",
    bg: "#E6E9E4",
    color: "#1F2B24",
    headline: "Erdvės, kuriose gera gyventi."
  },
  {
    id: 3,
    title: "Molio Istorijos",
    category: "parduotuve",
    categoryLabel: "El. parduotuvė",
    year: "2025",
    scope: "El. parduotuvės dizainas, produktų filtrai",
    desc: "Rankų darbo keramikos parduotuvė su aiškiu produktų pristatymu.",
    summary:
      "Sukurta jauki el. parduotuvė su kolekcijų filtravimu, patogia prekės kortele ir paprastu atsiskaitymu.",
    bg: "#F3E3DC",
    color: "#3A231B",
    headline: "Rankomis žiesti indai kasdienybei."
  },
  {
    id: 4,
    title: "Odontologija Šypsena",
    category: "verslui",
    categoryLabel: "Verslui",
    year: "2025",
    scope: "Struktūra, paslaugų puslapiai, registracija",
    desc: "Rami ir pasitikėjimą kelianti svetainė šeimos klinikai.",
    summary:
      "Pakeitėme seną, perkrautą svetainę į švarią platformą su aiškiu gydytojų pristatymu, kainynu ir greita registracija.",
    bg: "#E3ECEA",
    color: "#1A322D",
    headline: "Rami odontologinė priežiūra visai šeimai."
  },
  {
    id: 5,
    title: "Kepykla Šiluma",
    category: "parduotuve",
    categoryLabel: "El. parduotuvė",
    year: "2025",
    scope: "Išankstinių užsakymų forma, dizainas",
    desc: "Savaitgalio duonos užsakymų puslapis vietinei kepyklai.",
    summary:
      "Padėjome automatizuoti savaitgalio užsakymus — pirkėjai išsirenka kepinius, atsiėmimo laiką ir iškart gauna patvirtinimą.",
    bg: "#F4EBD9",
    color: "#362B19",
    headline: "Raugo duona, kepama kiekvieną penktadienį."
  },
  {
    id: 6,
    title: "Ąžuolas & Co.",
    category: "portfolio",
    categoryLabel: "Portfolio",
    year: "2024",
    scope: "Portfolio, užklausų forma",
    desc: "Individualių baldų meistro svetainė su atliktų darbų archyvu.",
    summary:
      "Sudėliojome aiškią darbų kategorijų struktūrą ir pridėjome paprastą formą individualaus baldo sąmatai gauti.",
    bg: "#EAE6DF",
    color: "#22211E",
    headline: "Masyvo baldai, sukurti tarnauti dešimtmečius."
  }
];

const projectsGrid = document.getElementById("projectsGrid");
const filterBtns = document.querySelectorAll(".filter-btn");
const modal = document.getElementById("projectModal");
const modalClose = document.getElementById("modalClose");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalSummary = document.getElementById("modalSummary");
const modalYear = document.getElementById("modalYear");
const modalScope = document.getElementById("modalScope");
const modalPreview = document.getElementById("modalPreview");
const modalCta = document.getElementById("modalCta");

function renderProjects(filter = "all") {
  const list = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  projectsGrid.innerHTML = list
    .map(
      (p) => `
      <article class="project-card" data-id="${p.id}" tabindex="0" role="button" aria-label="Peržiūrėti projektą ${p.title}">
        <div class="browser-mock">
          <div class="browser-bar">
            <span></span><span></span><span></span>
          </div>
          <div class="browser-screen" style="background:${p.bg}; color:${p.color};">
            <span class="mock-tag">${p.categoryLabel}</span>
            <div class="mock-title">${p.headline}</div>
            <div class="mock-bars">
              <span style="width:36%;"></span>
              <span style="width:20%;"></span>
            </div>
          </div>
        </div>
        <div class="project-info">
          <h3>${p.title}</h3>
          <span class="project-year">${p.year}</span>
        </div>
        <p class="project-desc">${p.desc}</p>
      </article>
    `
    )
    .join("");

  projectsGrid.querySelectorAll(".project-card").forEach((card) => {
    const open = () => openModal(Number(card.dataset.id));
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });
}

function openModal(id) {
  const p = projects.find((item) => item.id === id);
  if (!p) return;

  modalCategory.textContent = p.categoryLabel;
  modalTitle.textContent = p.title;
  modalSummary.textContent = p.summary;
  modalYear.textContent = p.year;
  modalScope.textContent = p.scope;
  modalPreview.style.background = p.bg;
  modalPreview.style.color = p.color;
  modalPreview.innerHTML = `
    <span class="mock-tag">${p.title}</span>
    <div class="mock-title" style="font-size:1.6rem;">${p.headline}</div>
    <div class="mock-bars"><span style="width:45%;"></span><span style="width:22%;"></span></div>
  `;

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderProjects(btn.dataset.filter);
  });
});

modalClose.addEventListener("click", closeModal);
modalCta.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// Mobilus meniu
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Paketo pasirinkimas
const packageSelect = document.getElementById("package");
document.querySelectorAll(".select-package").forEach((btn) => {
  btn.addEventListener("click", () => {
    packageSelect.value = btn.dataset.package;
    document.getElementById("kontaktai").scrollIntoView({ behavior: "smooth" });
  });
});

// DUK akordeonas
document.querySelectorAll(".faq-question").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.closest(".faq-item");
    const isOpen = item.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(isOpen));
  });
});

// El. pašto kopijavimas
const copyBtn = document.getElementById("copyEmailBtn");
const emailText = document.getElementById("emailText");
copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(emailText.textContent.trim());
    copyBtn.textContent = "Nukopijuota";
    setTimeout(() => (copyBtn.textContent = "Kopijuoti"), 2000);
  } catch {
    copyBtn.textContent = "Nepavyko";
  }
});

// Kontaktų forma (demo)
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  formStatus.textContent = `Ačiū, ${name}! Užklausa paruošta (norint gauti laiškus tikrai, prijunk Formspree arba el. pašto servisą).`;
  contactForm.reset();
});

renderProjects();