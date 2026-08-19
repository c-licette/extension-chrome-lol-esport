async function fetchMatchesFromJson() {
  const res = await fetch(chrome.runtime.getURL("matchs.json"));
  if (!res.ok) throw new Error("Erreur lors du chargement du fichier JSON");
  return await res.json();
}

function displayMatches(data) {
  const container = document.getElementById("match-container");
  const header = document.getElementById("competition-header");
  container.innerHTML = "";
  header.innerHTML = "";

  const select = document.getElementById("league-select");
  const selectedId = select.value;

  console.log("✅ ID sélectionné :", selectedId);
  console.log("📦 Tous les matchs :", data);

  const now = new Date();
  const filtered = data.filter(match =>
    match.tournament.slug === selectedId &&
    new Date(match.startTime) > now
  );

  console.log("🎯 Matchs filtrés :", filtered);

  if (filtered.length === 0) {
    container.textContent = "Aucun match à venir pour cette ligue.";
    return;
  }

  const firstTournament = filtered[0].tournament;
  if (firstTournament) {
    header.innerHTML = `
      <div class="competition-header">
        <img src="${firstTournament.image}" alt="${firstTournament.name}" />
        <h2>${firstTournament.name}</h2>
      </div>
    `;
  }

  filtered.forEach(match => {
    const div = document.createElement("div");
    div.className = "match-card";

    const date = new Date(match.startTime).toLocaleString("fr-FR");

    const formatName = (name) => {
      if (!name) return "";
      if (name.length > 20) return name.split(" ")[0];
      return name;
    };

    div.innerHTML = `
      <div class="date">${date}</div>
      <div class="teams-vs">
        <div class="team">
          <img src="${match.teams[0].image}" alt="${match.teams[0].name}" />
          <span>${formatName(match.teams[0].name)}</span>
        </div>
        <div class="vs">VS</div>
        <div class="team">
          <img src="${match.teams[1].image}" alt="${match.teams[1].name}" />
          <span>${formatName(match.teams[1].name)}</span>
        </div>
      </div>
    `;

    container.appendChild(div);
  });
}

function loadMatches() {
  const container = document.getElementById("match-container");
  container.innerHTML = "<p>Chargement des matchs...</p>";

  fetchMatchesFromJson()
    .then(data => {
      displayMatches(data);
    })
    .catch(err => {
      console.error(err);
      container.textContent = "Erreur de chargement.";
    });
}

document.addEventListener("DOMContentLoaded", () => {
  loadMatches();

  const select = document.getElementById("league-select");
  select.addEventListener("change", loadMatches);
});
