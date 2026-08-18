const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

const db = new sqlite3.Database('esport_lol.sqlite');
const exportPath = 'C:/Users/clara/OneDrive/Documents/Ynov/lol-esport-extension/matchs.json';

const query = `
  SELECT 
    m.id as match_id,
    m.start_time,

    t1.id as team1_id,
    t1.name as team1_name,
    t1.image_url as team1_image,
    t1.region as team1_region,

    t2.id as team2_id,
    t2.name as team2_name,
    t2.image_url as team2_image,
    t2.region as team2_region,

    tr.id as tournament_id,
    tr.name as tournament_name,
    tr.slug as tournament_slug,
    tr.image_url as tournament_image,
    tr.region as tournament_region

  FROM matchs m
  JOIN teams t1 ON m.team1_id = t1.id
  JOIN teams t2 ON m.team2_id = t2.id
  LEFT JOIN tournaments tr ON m.tournament_id = tr.slug
`;

db.all(query, [], (err, rows) => {
  if (err) {
    console.error("❌ Erreur de lecture SQLite :", err.message);
    db.close();
    return;
  }

  if (!rows.length) {
    console.log("⚠️ Aucun match trouvé dans la base.");
    db.close();
    return;
  }

  const result = rows.map(row => ({
    id: row.match_id,
    startTime: row.start_time,
    tournament: {
      id: row.tournament_id,
      name: row.tournament_name,
      slug: row.tournament_slug,
      image: row.tournament_image,
      region: row.tournament_region
    },
    teams: [
      {
        id: row.team1_id,
        name: row.team1_name,
        image: row.team1_image,
        region: row.team1_region
      },
      {
        id: row.team2_id,
        name: row.team2_name,
        image: row.team2_image,
        region: row.team2_region
      }
    ]
  }));

  fs.writeFileSync(exportPath, JSON.stringify(result, null, 2), 'utf8');
  console.log(`✔ Export JSON terminé : ${exportPath}`);

  db.close();
});
