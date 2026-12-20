const fs = require('fs');

const SOURCES = [
  { file: 'raw-cebucity.json', city: 'Cebu City' },
  { file: 'raw-mandaue.json', city: 'Mandaue City' },
  { file: 'raw-lapulapu.json', city: 'Lapu-Lapu City' },
];

const NEAR_METERS = 75;
const kept = [];

const escapeCsv = (val) => {
  if (!val) return '';
  const str = String(val).replace(/"/g, '""');
  return /[",\n]/.test(str) ? `"${str}"` : str;
};

function normalizeCity(raw, fallback) {
  const value = (raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z]/g, '');

  if (!value) return fallback;
  if (value === 'cebu' || value === 'cebucity' || value === 'baniladcebucity') return 'Cebu City';
  if (value === 'mandaue' || value === 'mandauecity') return 'Mandaue City';
  if (value === 'lapulapu' || value === 'lapulapucity' || value === 'lapulapucebu') return 'Lapu-Lapu City';
  if (value === 'pardo' || value === 'sannicolascentral') return 'Cebu City';
  return fallback;
}

function distanceMeters(a, b) {
  const R = 6371000;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function addRecord(record) {
  const duplicate = kept.find(
    (item) => item.key === record.key && distanceMeters(item, record) < NEAR_METERS,
  );

  if (!duplicate) {
    kept.push(record);
    return;
  }

  console.log(`Merged duplicate: ${record.name} (${record.sourceUrl} ~ ${duplicate.sourceUrl})`);
  if (record.score > duplicate.score) {
    Object.assign(duplicate, record);
  }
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

    const addrParts = [
      tags['addr:housenumber'],
      tags['addr:street'],
      tags['addr:barangay'] || tags['addr:district'],
    ].filter(Boolean);
    const hasStreetAddress = addrParts.length > 0;
    const address = hasStreetAddress
      ? addrParts.join(', ')
      : `${lat.toFixed(5)}, ${lon.toFixed(5)}`;

    const city = normalizeCity(tags['addr:city'], source.city);
    const sourceUrl = `https://www.openstreetmap.org/${el.type}/${el.id}`;
    const phone = tags.phone || tags['contact:phone'] || tags.mobile || '';
    const email = tags.email || tags['contact:email'] || '';
    const website = tags.website || tags['contact:website'] || '';

    const score =
      (phone ? 1 : 0) +
      (email ? 1 : 0) +
      (website ? 1 : 0) +
      (hasStreetAddress ? 1 : 0);

    addRecord({
      key: name.toLowerCase().replace(/[^a-z0-9]/g, ''),
      name,
      lat,
      lon,
      sourceUrl,
      score,
      row: [name, category, city, address, sourceUrl, phone, email, website, 'New', '']
        .map(escapeCsv)
        .join(','),
    });
  }
}

const header = 'name,category,city,address,sourceUrl,phone,email,website,status,notes';
fs.writeFileSync('leads.csv', [header, ...kept.map((item) => item.row)].join('\n'), 'utf8');
console.log(`Saved ${kept.length} unique leads to leads.csv`);