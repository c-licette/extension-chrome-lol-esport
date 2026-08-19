# LoL Esport Extension

A Chrome extension that displays upcoming League of Legends esport matches, 
filterable by league and region.

## Features

- View upcoming matches for major LoL esport leagues
- Filter matches by league (LEC, LCS, LCK, LPL, Worlds, MSI, and more)
- Displays team names, logos, match date and time
- Local data storage to preserve API request quota

## How it works

Data is fetched from the RapidAPI League of Legends Esport API and stored 
locally in a SQLite database. The extension reads from a JSON file exported 
from that database, avoiding redundant API calls on every open.
API → fetchAndStore.js → SQLite → exportToJSON.js → matchs.json → Extension

## Prerequisites

- Node.js (v18 or higher recommended)
- Google Chrome
- A valid RapidAPI key for the League of Legends Esport API

## Installation

1. Clone the repository
```bash
   git clone https://github.com/c-licette/extension-chrome-lol-esport.git
   cd lol-esport-extension
```

2. Install dependencies
```bash
   npm install
```

3. Fetch and store match data
```bash
   node fetchAndStore.js
```

4. Export data to JSON
```bash
   node exportToJSON.js
```

5. Load the extension in Chrome
   - Go to `chrome://extensions/`
   - Enable **Developer mode** (top right toggle)
   - Click **Load unpacked**
   - Select the project folder

## Updating match data

Re-run the fetch and export scripts to refresh the data:

```bash
node fetchAndStore.js
node exportToJSON.js
```

## Project structure
lol-esport-extension/
├── fetchAndStore.js # Fetches data from API and stores it in SQLite
├── exportToJSON.js # Exports SQLite data to matchs.json
├── importStaticData.js # Static data import utility
├── checkDbCounts.js # Database verification utility
├── esport_lol.sqlite # Local SQLite database
├── matchs.json # JSON file consumed by the extension
├── package.json
└── README.md

## Supported leagues

| League | Region |
|--------|--------|
| LEC | EMEA |
| LCS | North America |
| LCK | Korea |
| LPL | China |
| LTA North | Latin America North |
| LTA South | Latin America South |
| LTA Cross | Latin America |
| LCP | Asia Pacific |
| EMEA Masters | EMEA |
| First Stand | Global |
| MSI | International |
| Worlds | International |

## Tech stack

- **JavaScript** — scripts and extension logic
- **SQLite** — local data storage
- **Chrome Extensions API** — browser integration
- **RapidAPI** — esport data source
