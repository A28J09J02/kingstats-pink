# KingStats Pink

Einfache App für Essen, Training und Gesundheit (Web-App für den iPhone-Homescreen). Hier liegt nur der Code, alle persönlichen Daten liegen auf dem Gerät und in einem privaten Repo.

- `src/`: Quelltext. `python3 bau.py` baut daraus `index.html` (nicht von Hand ändern).
- `src/speicher.js`: Einträge lokal und im privaten Daten-Repo, `src/health.js`: Text aus dem Kurzbefehl lesen, `src/suche.js`: Lebensmittelsuche, `src/melden.js`: Mitteilungen (verschickt werden sie im privaten Daten-Repo).
- `daten/`: öffentliche Lebensmitteldaten.
- Tests: `node tests/health_test.js` und `NODE_PATH=$(npm root -g) node tests/app_test.js` (braucht Playwright).
- Zugangsschlüssel gehören nie in dieses Repo. Die App speichert ihn nur auf dem Gerät.

Quellen: Max Rubner-Institut (2025), Bundeslebensmittelschlüssel (BLS) 4.0, CC BY 4.0, DOI 10.25826/Data20251217-134202-0 (`daten/bls.json`, Auszug und Format angepasst). Open Food Facts, ODbL 1.0 (`daten/off_de.json`). ZXing, Apache 2.0 (`lib/`).
