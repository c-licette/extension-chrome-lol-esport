const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('esport_lol.sqlite');

function getCount(table) {
  return new Promise((resolve, reject) => {
    db.get(`SELECT COUNT(*) AS count FROM ${table}`, (err, row) => {
      if (err) reject(err);
      else resolve(row.count);
    });
  });
}

async function check() {
  try {
    const teamsCount = await getCount('teams');
    const matchsCount = await getCount('matchs');

    console.log(`Nombre d'équipes dans la base : ${teamsCount}`);
    console.log(`Nombre de matchs dans la base : ${matchsCount}`);
  } catch (e) {
    console.error("Erreur :", e.message);
  } finally {
    db.close();
  }
}

check();
