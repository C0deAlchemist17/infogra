// Classify surveillance/security products into 'security-systems' category
const fs = require('fs');
const FILE = 'data/storage/products.json';
const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const ps = d.products || d;

const MOVED_FROM = new Set(['accessories', 'storage', 'routers-networking', 'speakers', 'monitors', 'laptops', 'ram']);

function subcat(n) {
  const name = n;
  // DVR / NVR recorders
  if (/\bNVR\b|NXI|N2\/|4K NVR|NVR /i.test(name) && !/DVR Rack/.test(name)) return 'NVR';
  if (/\bDVR\b|HGHI|HQHI|HUHI|HDD? recorder|recording/i.test(name) && !/DVR Rack/.test(name)) return 'DVR';
  if (/DVR Rack|Rack \dU/i.test(name)) return 'Security Accessories';
  // cameras & mounts
  if (/junction box|bracket|camera mount|mounting|pole mount|adapter plate/i.test(name) && /camera|cctv|surveillance|dvr|nvr/i.test(name)) {
    return 'Camera Mounts & Accessories';
  }
  if (/camera|DS-2CD|DS-2CE|DS-2DE|IPC-|UAC-|CS-[A-Z]|bullet|dome|turret|PTZ/i.test(name) &&
      !/webcam|camera (power|cable|bracket|mount|junction|box)/i.test(name)) {
    return 'Surveillance Cameras';
  }
  // cables & connectors
  if (/coax|rg59|rg6 |rg174|siamese|balun|bnc|connector|video balun|network plug/i.test(name)) {
    if (/balun|bnc|connector|network plug/i.test(name)) return 'Video Connectors & Baluns';
    return 'Camera Cables';
  }
  // power
  if (/camera power|power supply.*camera|12v.*(a|amp)|camera.*12v/i.test(name)) {
    if (/cable/i.test(name)) return 'Video Connectors & Baluns';
    return 'Camera Power Supplies';
  }
  // storage
  if (/surveillance|purple/i.test(name) && /hard drive|hdd|surveillance/i.test(name)) return 'Surveillance Storage';
  return null;
}

// candidate detection
const candidate = (p) => {
  const n = p.name;
  if (!MOVED_FROM.has(p.category)) return null;
  if (/webcam/i.test(n)) return null;
  return subcat(n);
};

let moved = 0;
const counts = {};
ps.forEach((p) => {
  const s = candidate(p);
  if (!s) return;
  // don't move network switches / PA speakers / whiteboards / ups / memory cards
  if (p.category === 'routers-networking' && !/camera|dvr|nvr|coax|balun/i.test(p.name)) return;
  if (p.category === 'speakers' && !/camera|surveillance/i.test(p.name)) return;
  if (p.category === 'monitors' && !/camera|surveillance/i.test(p.name)) return;
  if (p.category === 'laptops' && !/camera|surveillance/i.test(p.name)) return;
  if (p.category === 'ram' && !/camera|surveillance/i.test(p.name)) return;

  const oldCats = Array.isArray(p.categories) && p.categories.length ? p.categories : [p.category];
  p.previousCategory = p.category;
  p.category = 'security-systems';
  p.categories = Array.from(new Set([...oldCats.filter((c) => c !== 'security-systems'), 'security-systems']));
  p.subcategory = s;
  p.accessoryType = s;
  p.specifications = p.specifications && typeof p.specifications === 'object' ? p.specifications : {};
  p.specifications.securityType = s;
  counts[s] = (counts[s] || 0) + 1;
  moved++;
});

console.log('moved to security-systems:', moved, counts);
const cats = {};
ps.forEach((p) => (cats[p.category] = (cats[p.category] || 0) + 1));
console.log(cats);
fs.writeFileSync(FILE, JSON.stringify(d, null, 2));
