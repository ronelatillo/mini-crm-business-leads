const fs = require('fs');

const SOURCES = [
  { file: 'raw-cebucity.json', city: 'Cebu City' },
  { file: 'raw-mandaue.json', city: 'Mandaue City' },
  { file: 'raw-lapulapu.json', city: 'Lapu-Lapu City' },
];

const seen = new Set();
const rows = [];

const escapeCsv = (val) => {
  if (!val) return '';
  const str = String(val).replace(/"/g, '""');
  return /[",\n]/.test(str) ? `"${str}"` : str;
};

// Normalise the many spellings found in OSM tags.
function normalizeCity(raw, fallback) {
  const value = (raw || '').trim().toLowerCase().replace(/[^a-z]/g, '');
  if (!value) return fallback;
  if (value === 'cebu' || value === 'cebucity') return 'Cebu City';
  if (value === 'mandaue' || value === 'mandauecity') return 'Mandaue City';
  if (value === 'lapulapu' || value === 'lapulapucity') return 'Lapu-Lapu City';
  return raw.trim();
}

for (const source of SOURCES) {
  const raw = JSON.parse(fs.readFileSync(source.file, 'utf8'));

  for (const el of raw.elements) {
    const tags = el.tags || {};
    const name = (tags.name || '').trim();
    if (!name) continue;

    let category = '';
    if (tags.amenity === 'restaurant') category = 'Restaurant';
    else if (tags.amenity === 'cafe') category = 'Café';
    else if (tags.tourism === 'hotel') category = 'Hotel';
    else continue;

    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (!lat || !lon) continue;

    // Same branch listed twice (e.g. once as a node and once as a way)
    const dedupKey = `${name.toLowerCase()}|${lat.toFixed(4)}|${lon.toFixed(4)}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    const addrParts = [
      tags['addr:housenumber'],
      tags['addr:street'],
      tags['addr:barangay'] || tags['addr:district'],
    ].filter(Boolean);
    const address = addrParts.length > 0
      ? addrParts.join(', ')
      : `${lat.toFixed(5)}, ${lon.toFixed(5)}`;

    const city = normalizeCity(tags['addr:city'], source.city);
    const sourceUrl = `https://www.openstreetmap.org/${el.type}/${el.id}`;
    const phone = tags.phone || tags['contact:phone'] || tags.mobile || '';
    const email = tags.email || tags['contact:email'] || '';
    const website = tags.website || tags['contact:website'] || '';

    rows.push([
      name, category, city, address, sourceUrl,
      phone, email, website, 'New', '',
    ].map(escapeCsv).join(','));
  }
}

const header = 'name,category,city,address,sourceUrl,phone,email,website,status,notes';
fs.writeFileSync('leads.csv', [header, ...rows].join('\n'), 'utf8');
console.log(`Saved ${rows.length} unique leads to leads.csv`);