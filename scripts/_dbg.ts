import { extractPcSpecs } from '../lib/pcbuilder/specs'
const data = require('../data/storage/products.json')
const cpu = data.products.find((p: any) => /3400G/.test(p.name || ''))
const mobo = data.products.find((p: any) => /AM5/.test(p.name || '') && p.category === 'motherboards')
console.log('CPU:', cpu?.name)
console.log(' cpuSpecs:', extractPcSpecs(cpu, 'cpu'))
console.log('MOBO:', mobo?.name)
console.log(' moboSpecs:', extractPcSpecs(mobo, 'motherboard'))
