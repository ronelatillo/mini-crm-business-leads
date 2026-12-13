const fs = require('fs');

const raw = JSON.parse(fs.readFileSync('raw_overpass.json', 'utf8'));
const seen = new Set();
const rows = [];

const escapeCsv = (val) => {
  if (!val) return '';
  const str = String(val).replace(/"/g, '""');
  return /[",\n]/.test(str) ? `"${str}"` : str;
};

for (const el of raw.elements) {
  const tags = el.tags || {};
  const name = (tags.name || '').trim();
  if (!name) continue;

  // Map category
  let category = '';
  if (tags.amenity === 'restaurant') category = 'Restaurant';
  else if (tags.amenity === 'cafe') category = 'Café';
  else if (tags.tourism === 'hotel') category = 'Hotel';
  else continue;

  // Coordinates (node uses lat/lon; way uses center.lat/lon)
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (!lat || !lon) continue;

  // Deduplicate same branch (name + rounded ~30m grid)
  const dedupKey = `${name.toLowerCase()}|${lat.toFixed(4)}|${lon.toFixed(4)}`;
  if (seen.has(dedupKey)) continue;
  seen.add(dedupKey);

  // Build address
  const addrParts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:barangay'] || tags['addr:district']
  ].filter(Boolean);
  const address = addrParts.length > 0
    ? addrParts.join(', ')
    : `${lat.toFixed(5)}, ${lon.toFixed(5)}`;

  const city = tags['addr:city'] === 'Cebu' ? 'Cebu City' : (tags['addr:city'] || 'Cebu City');
  const sourceUrl = `https://www.openstreetmap.org/${el.type}/${el.id}`;
  const phone = tags.phone || tags['contact:phone'] || tags.mobile || '';
  const email = tags.email || tags['contact:email'] || '';
  const website = tags.website || tags['contact:website'] || '';

  rows.push([
    name, category, city, address, sourceUrl,
    phone, email, website, 'New', ''
  ].map(escapeCsv).join(','));
}

const header = 'name,category,city,address,sourceUrl,phone,email,website,status,notes';
const csvContent = [header, ...rows].join('\n');

fs.writeFileSync('leads.csv', csvContent, 'utf8');
console.log(`Saved ${rows.length} unique leads to leads.csv`);
