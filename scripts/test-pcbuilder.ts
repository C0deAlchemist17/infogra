// Compatibility engine tests against REAL INFOGRA catalog products.
// Run: npx ts-node --compiler-options '{"module":"commonjs"}' scripts/test-pcbuilder.ts
import { validateBuild, BuildItem } from '../lib/pcbuilder/compatibility'
import { extractPcSpecs } from '../lib/pcbuilder/specs'

const data = require('../data/storage/products.json')
const products: any[] = data.products
const byCat = (cat: string) => products.filter((p) => p.category === cat || (p.categories || []).includes(cat))
const find = (cat: string, re: RegExp) => byCat(cat).find((p) => re.test(p.name || ''))

let pass = 0, fail = 0
function expect(name: string, cond: boolean, extra = '') {
  if (cond) { pass++; console.log(`  PASS ${name}`) }
  else { fail++; console.log(`  FAIL ${name} ${extra}`) }
}
function statuses(v: any) { return v.checks.map((c: any) => c.status) }

const item = (slot: string, p: any, qty = 1): BuildItem => ({ slot: slot as any, product: p, quantity: qty })

// ---------- pick real products ----------
const cpuAM5 = find('processors', /ryzen.*[57]\s?7\d{3}|amd.*am5/i) || byCat('processors')[0]
const cpuIntel = find('processors', /i[3579]-?1[2-4]\d{3}/i)
const moboAM5 = find('motherboards', /am5/i)
const moboIntel = find('motherboards', /lga\s?1700/i)
const moboDDR4 = find('motherboards', /ddr4/i)
const ramDDR4 = find('ram', /ddr4/i)
const ramDDR5 = find('ram', /ddr5/i)
const ramLaptop = find('ram', /for laptop.*ddr4/i)
const gpu = find('graphics-cards', /rtx|radeon|gtx/i)
const psu650 = find('power-supplies', /650\s?w/i)
const psu1200 = find('power-supplies', /1200\s?w/i)
const pcCase = find('cases', /mid tower|full tower|tower/i)
const storage = find('storage', /ssd|nvme|hdd/i)
const cooler = products.find((p) => p.category === 'accessories' && /cooler|aio|liquid/i.test(p.name || ''))
const fan = products.find((p) => p.category === 'accessories' && /case fan/i.test(p.name || ''))

console.log('Fixtures:', {
  cpuAM5: cpuAM5?.name?.slice(0, 50), cpuIntel: cpuIntel?.name?.slice(0, 50),
  moboAM5: moboAM5?.name?.slice(0, 50), moboIntel: moboIntel?.name?.slice(0, 50),
  ramDDR4: !!ramDDR4, ramDDR5: !!ramDDR5, gpu: gpu?.name?.slice(0, 40),
  psu650: psu650?.name?.slice(0, 50), pcCase: pcCase?.name?.slice(0, 50),
})

console.log('\n== Spec extraction ==')
if (cpuAM5) expect('cpu socket parsed', !!extractPcSpecs(cpuAM5, 'cpu').socket, JSON.stringify(extractPcSpecs(cpuAM5, 'cpu')))
if (moboAM5) expect('mobo socket+ddr parsed', !!extractPcSpecs(moboAM5, 'motherboard').socket && !!extractPcSpecs(moboAM5, 'motherboard').ramType)
if (psu650) expect('psu watts parsed', (extractPcSpecs(psu650, 'psu').psuWatts || 0) > 0)

console.log('\n== CPU <-> Motherboard ==')
if (cpuAM5 && moboAM5) {
  const v = validateBuild([item('cpu', cpuAM5), item('motherboard', moboAM5)])
  expect('AM5+AM5 no socket fail', !v.checks.some((c) => c.id === 'cpu-mobo-socket' && c.status === 'fail'), statuses(v).join(','))
}
if (cpuIntel && moboAM5) {
  const v = validateBuild([item('cpu', cpuIntel), item('motherboard', moboAM5)])
  const c = v.checks.find((x) => x.id === 'cpu-mobo-socket')
  expect('Intel CPU + AM5 board = FAIL', c?.status === 'fail', JSON.stringify(c))
}
if (cpuAM5 && moboIntel) {
  const v = validateBuild([item('cpu', cpuAM5), item('motherboard', moboIntel)])
  const c = v.checks.find((x) => x.id === 'cpu-mobo-socket')
  expect('AM5 CPU + LGA1700 board = FAIL', c?.status === 'fail', JSON.stringify(c))
}

console.log('\n== Motherboard <-> RAM ==')
if (moboDDR4 && ramDDR4) {
  const v = validateBuild([item('motherboard', moboDDR4), item('ram', ramDDR4)])
  const c = v.checks.find((x) => x.id === 'mobo-ram-type')
  expect('DDR4 board + DDR4 RAM pass', c?.status === 'pass', JSON.stringify(c))
}
if (moboDDR4 && ramDDR5) {
  const v = validateBuild([item('motherboard', moboDDR4), item('ram', ramDDR5)])
  const c = v.checks.find((x) => x.id === 'mobo-ram-type')
  expect('DDR4 board + DDR5 RAM = FAIL', c?.status === 'fail', JSON.stringify(c))
}
if (moboDDR4 && ramLaptop) {
  const v = validateBuild([item('motherboard', moboDDR4), item('ram', ramLaptop)])
  const c = v.checks.find((x) => x.id === 'mobo-ram-form')
  expect('SODIMM in desktop board = FAIL', c?.status === 'fail', JSON.stringify(c))
}

console.log('\n== PSU ==')
if (cpuIntel && gpu && psu650) {
  const v = validateBuild([item('cpu', cpuIntel), item('gpu', gpu), item('psu', psu650)])
  const c = v.checks.find((x) => x.id === 'psu-wattage')
  console.log('  psu650 check:', c?.status, '|', c?.values)
  expect('psu check produces verdict', ['pass', 'fail', 'unverified'].includes(c?.status || ''))
}
if (psu1200 && psu650) {
  const v1 = validateBuild([item('cpu', cpuIntel || cpuAM5), item('psu', psu1200)])
  const v2 = validateBuild([item('cpu', cpuIntel || cpuAM5), item('psu', psu650)])
  const s1 = v1.checks.find((x) => x.id === 'psu-wattage')?.status
  const s2 = v2.checks.find((x) => x.id === 'psu-wattage')?.status
  expect('higher wattage never worse', !(s2 === 'pass' && s1 !== 'pass'), `${s1} vs ${s2}`)
}

console.log('\n== Stock ==')
if (cpuAM5) {
  const fake = { ...cpuAM5, stock: 0 }
  const v = validateBuild([item('cpu', fake)])
  expect('out-of-stock = FAIL', v.checks.some((c) => c.status === 'fail' && c.rule === 'Stock availability'))
}

console.log('\n== Overall states ==')
const empty = validateBuild([])
expect('empty build', empty.overall === 'empty')
if (cpuAM5) {
  const partial = validateBuild([item('cpu', cpuAM5)])
  expect('partial build = incomplete', partial.overall === 'incomplete')
}

console.log('\n== Cooler / fans / storage ==')
if (cooler && cpuAM5) {
  const v = validateBuild([item('cooler', cooler), item('cpu', cpuAM5)])
  expect('cooler produces verdict', v.checks.some((c) => c.id.startsWith('cooler')))
}
if (fan && pcCase) {
  const v = validateBuild([item('fans', fan), item('case', pcCase)])
  expect('fans check exists', v.checks.some((c) => c.id === 'fans-case'))
}
if (storage && moboIntel) {
  const v = validateBuild([item('storage', storage), item('motherboard', moboIntel)])
  expect('storage check produces verdict', v.checks.some((c) => c.id.startsWith('storage')))
}

console.log(`\n===== ${pass} passed, ${fail} failed =====`)
process.exit(fail ? 1 : 0)
