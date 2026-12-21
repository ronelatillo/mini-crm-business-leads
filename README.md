# Cube CRM: Mini CRM for Business Leads

A small CRM for finding Philippine restaurants, cafés, and hotels and checking the source of each lead. It loads 1,332 leads in Cebu City, Mandaue, and Lapu-Lapu from OpenStreetMap into a searchable table. You can filter by city or category, open a lead, edit its details, and save a note or a status (New, Contacted, Interested). Edits are stored in a database and appear in the CSV export.

## Tech stack

| Layer | Choice |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Data JPA |
| Database | H2, file-based, so saved edits survive restarts |
| Frontend | React 19, Vite, React Router |
| Data collection | Overpass API query + a Node cleaning script |

## Prerequisites

- JDK 21
- Node.js 20 or newer (includes npm)

No separate database install is needed. H2 is embedded in the backend.

## Run the app

Use two terminals.

### 1. Backend (http://localhost:8080)

```bash
cd backend
./mvnw spring-boot:run
```

On Windows PowerShell:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Run it from inside `backend/`. The database file is created at `backend/data/crmdb`, relative to the folder you start it from.

### 2. Frontend (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints, usually http://localhost:5173. The dev server forwards `/api` requests to the backend on port 8080, so start the backend first.

## Loading the leads

You don't need a separate import step. On startup, `DataSeeder` checks whether the database is empty. If it is, it loads every row of `backend/src/main/resources/leads.csv`. The console then prints `Seeded rows: <count>, skipped: <count>`. If the database already has leads, the seeder does nothing, so your edits are never overwritten.

To reset the database and reload the original leads:

1. Stop the backend.
2. Delete the `backend/data/` folder.
3. Start the backend again.

## Using the CRM

1. **Search** by business name or address with the search box.
2. **Filter** by city and by category.
3. **Open** a business by clicking its row. A side drawer shows its details.
4. **Edit** the status, contact details, location, source URL, or notes, then click **Save changes**. The category is shown in the drawer header and is read-only.
5. **Refresh** the page. The edit is still there, because it is stored in the database.
6. **Export CSV** downloads the leads that match the current search and filters, including the saved status and notes.

The **Source** column shows where each lead came from. In the drawer, **View on map** opens the OpenStreetMap record, so a reviewer can verify each business.

## Walkthrough: one lead, from source to export

1. Open `collection/leads.csv` and pick a row. For example, `Mayflower Inn` has the source URL `https://www.openstreetmap.org/node/317003679`.
2. In the CRM, filter by category `Hotel` and city `Cebu City`, then search `Mayflower`.
3. Click the row, set the status to `Contacted`, add a note, and click **Save changes**.
4. Refresh the page. The status and note are still there.
5. Click **Export CSV**. The `Mayflower Inn` row shows `Contacted` and your note.

## limitations

- There is no status filter, so modified leads can't be listed by status. The status cards show totals, and the CSV export includes each lead's status and notes.
- The table is sorted by name and has no column sorting.
- Search covers business name and address only.

## Dataset and collection method

- **Source:** OpenStreetMap, collected with the Overpass API.
- **Query:** `collection/overpass_query.txt`. It selects named restaurants, cafés, and hotels inside one city area. It was run once each for Cebu City, Mandaue, and Lapu-Lapu, so each record can be assigned the city it was collected from.
- **Raw results:** `collection/raw-cebucity.json`, `collection/raw-mandaue.json`, and `collection/raw-lapulapu.json`.
- **Cleaning script:** `collection/clean_leads.js`. It maps categories, builds the address, normalizes city names, keeps the OpenStreetMap source URL, and merges duplicate listings of the same branch.
- **Final dataset:** `collection/leads.csv`, with 1,332 leads (732 restaurants, 329 cafés, 271 hotels). The backend loads a copy from `backend/src/main/resources/leads.csv`.

### Fields

| Field | Notes |
|---|---|
| name, category, city, address, sourceUrl | Required. Every record has an OpenStreetMap source URL. |
| phone, email, website | Only filled in when published in OpenStreetMap. Missing values are left blank. |
| status | Starts as `New`. |
| notes | Starts empty. |

If a place has no street address tags, the address column holds its coordinates (`lat, lon`) as the location.

### Uniqueness

Listings with the same name within 75 m count as one branch, and the record with more contact details is kept. Branches with the same name farther apart stay as separate leads.

### Regenerating the data

1. Open https://overpass-turbo.eu/.
2. Run the query in `collection/overpass_query.txt` for Cebu City. Then change the area line and run it again for Mandaue and for Lapu-Lapu:
   ```text
   area["name"="Cebu City"]["admin_level"="6"]->.searchArea;
   area["name"="Mandaue"]["admin_level"="6"]->.searchArea;
   area["name"="Lapu-Lapu"]->.searchArea;
   ```
3. For each result, click **Export**, then **raw data directly from Overpass API**, and save the JSON as `raw-cebucity.json`, `raw-mandaue.json`, or `raw-lapulapu.json` in `collection/`.
4. Run the cleaner from inside `collection/`:
   ```bash
   cd collection
   node clean_leads.js
   ```
   This overwrites `leads.csv` in `collection/`.
5. Copy it to `backend/src/main/resources/leads.csv`, then reset the database (see **Loading the leads**) to load it.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/leads?search=&city=&category=&page=0&size=10` | Paged, filtered leads |
| GET | `/api/leads/{id}` | One lead |
| PUT | `/api/leads/{id}` | Update a lead |
| GET | `/api/leads/filters` | Available cities and categories |
| GET | `/api/leads/counts` | Total and per-status counts |
| GET | `/api/leads/export?search=&city=&category=` | CSV of the current filtered view |

The H2 console is available at http://localhost:8080/h2-console. The JDBC URL is `jdbc:h2:file:./data/crmdb`, the user is `sa`, and the password is empty.

## Project structure

```text
backend/     Spring Boot API, H2 database, data seeder
frontend/    React app (pages, components, hooks, api)
collection/  Overpass query, cleaning script, raw and cleaned data
```

## Data credit

Lead data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License (ODbL).
