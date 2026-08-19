const axios = require('axios');
const sqlite3 = require('sqlite3').verbose();

const API_HOST = "league-of-legends-esports1.p.rapidapi.com";
const API_KEY = "02fc5126famsh6c1f17236a743b3p1de8b6jsn35f3a3bf92c1";

const LEAGUES_TO_FETCH = [
  "98767975604431411",  // Worlds
  "98767991325878492",  // MSI
  "98767991302996019",  // LEC
  "98767991299243165",  // LCS
  "98767991310872058",  // LCK
  "98767991314006698",  // LPL
  "113476371197627891", // LCP
  "113464388705111224", // First Stand
  "113470291645289904", //LTA_N
  "113475181634818701", //LTA_S
  "113475149040947852", //LTA_Cross
  "100695891328981122"  //EMEA
];

const db = new sqlite3.Database('esport_lol.sqlite');
function createTables() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS teams (
        id TEXT PRIMARY KEY,
        name TEXT,
        image_url TEXT,
        region TEXT
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS matchs (
        id TEXT PRIMARY KEY,
        team1_id TEXT,
        team2_id TEXT,
        start_time TEXT,
        tournament_id TEXT,
        FOREIGN KEY(team1_id) REFERENCES teams(id),
        FOREIGN KEY(team2_id) REFERENCES teams(id)
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS tournaments (
        id TEXT PRIMARY KEY,
        name TEXT,
        slug TEXT,
        image_url TEXT,
        region TEXT
      )
    `);
  });
};
async function fetchSchedule(leagueId) {
  try {
    const res = await axios.get(`https://${API_HOST}/schedule`, {
      headers: {
        "X-RapidAPI-Host": API_HOST,
        "X-RapidAPI-Key": API_KEY
      },
      params: { leagueId }
    });
    return Array.isArray(res.data) ? res.data : res.data?.schedule?.events || [];
  } catch (e) {
    console.error(`❌ Erreur fetch schedule leagueId=${leagueId}:`, e.message);
    return [];
  }
}

async function insertData() {
  createTables();

  const insertTeam = db.prepare(`
    INSERT OR REPLACE INTO teams (id, name, image_url, region)
    VALUES (?, ?, ?, ?)
  `);

  const insertMatch = db.prepare(`
    INSERT OR REPLACE INTO matchs (id, team1_id, team2_id, start_time, tournament_id)
    VALUES (?, ?, ?, ?, ?)
  `);

  let totalMatches = 0;

  for (const leagueId of LEAGUES_TO_FETCH) {
    console.log(`🔄 Récupération des matchs pour leagueId=${leagueId}...`);
    const events = await fetchSchedule(leagueId);
    console.log(`🎯 ${events.length} événements récupérés pour la ligue ${leagueId}`);

    for (const m of events) {
      if (
        m.state !== 'unstarted' ||
        !m.match ||
        !m.match.teams ||
        m.match.teams.length < 2 ||
        !m.league
      ) {
    console.log("⛔️ Match ignoré pour cause de condition non remplie :", {
      state: m.state,
      hasMatch: !!m.match,
      hasTeams: m.match?.teams?.length,
      hasLeague: !!m.league
    });
	continue;
	}

      const team1 = m.match.teams[0];
      const team2 = m.match.teams[1];
      const league = m.league;

      const startTime = m.startTime;
      const tournamentId = league.slug;
      const region = league.region || "Unknown";

      // Insertion des équipes
      insertTeam.run(
        team1.code || team1.name,
        team1.name,
        team1.image || null,
        region
      );

      insertTeam.run(
        team2.code || team2.name,
        team2.name,
        team2.image || null,
        region
      );

      // Insertion du match
      insertMatch.run(
        m.match.id,
        team1.code || team1.name,
        team2.code || team2.name,
        startTime,
        tournamentId
      );

      totalMatches++;
    }
  }

  insertTeam.finalize();
  insertMatch.finalize();

  console.log(`✔ ${totalMatches} matchs insérés ou mis à jour dans la base SQLite.`);
  db.close();
}

insertData();
