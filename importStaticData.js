const axios = require('axios');
const sqlite3 = require('sqlite3').verbose();

const API_HOST = "league-of-legends-esports1.p.rapidapi.com";
const API_KEY = "02fc5126famsh6c1f17236a743b3p1de8b6jsn35f3a3bf92c1";

const db = new sqlite3.Database('esport_lol.sqlite');

function createTables() {
  db.serialize(() => {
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
}

async function fetchLeagues() {
  try {
    const res = await axios.get(`https://${API_HOST}/leagues`, {
      headers: {
        "X-RapidAPI-Host": API_HOST,
        "X-RapidAPI-Key": API_KEY
      }
    });
    return res.data?.leagues || [];
  } catch (err) {
    console.error("Erreur fetchLeagues :", err.response?.data || err.message);
    return [];
  }
}

async function importTournaments() {
  createTables();

  const insertTournament = db.prepare(`
    INSERT OR REPLACE INTO tournaments (id, name, slug, image_url, region)
    VALUES (?, ?, ?, ?, ?)
  `);

  const leagues = await fetchLeagues();

  for (const league of leagues) {
    insertTournament.run(
      league.leagueId,
      league.name,
      league.slug,
      league.image || null,
      league.region || "Unknown"
    );
  }

  insertTournament.finalize();
  console.log(`✅ Import des tournois terminé (${leagues.length} ligues).`);
  db.close();
}

importTournaments().catch(err => {
  console.error("Erreur dans importTournaments.js :", err.message);
  db.close();
});
