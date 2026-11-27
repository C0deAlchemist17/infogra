import { extractPcSpecs, PcSpecs, ComponentSlot } from './specs'

export type CompatStatus = 'pass' | 'fail' | 'unverified'
export type BuildStatus = 'empty' | 'incomplete' | 'compatible' | 'issues' | 'unverified'

export interface CompatCheck {
  id: string
  rule: string
  status: CompatStatus
  products: string[]
  values: string
  messageEn: string
  messageAr: string
}

export interface BuildItem {
  slot: ComponentSlot
  product: any
  quantity?: number
  specs?: PcSpecs
}

export interface BuildValidation {
  overall: BuildStatus
  checks: CompatCheck[]
  totalPrice: number
  itemCount: number
  outOfStock: string[]
  estimatedPowerW?: number
}

const S = (slot: ComponentSlot, product: any): PcSpecs => {
  if (!product) return {}
  if (!product.__pcSpecs) product.__pcSpecs = extractPcSpecs(product, slot)
  return product.__pcSpecs
}

function check(
  id: string, rule: string, status: CompatStatus,
  products: string[], values: string,
  messageEn: string, messageAr: string,
): CompatCheck {
  return { id, rule, status, products, values, messageEn, messageAr }
}

const normSocket = (s?: string) => (s || '').toUpperCase().replace(/[\s-]/g, '')

export function validateBuild(items: BuildItem[]): BuildValidation {
  const checks: CompatCheck[] = []
  const bySlot = new Map<ComponentSlot, BuildItem[]>()
  for (const item of items) {
    const list = bySlot.get(item.slot) || []
    list.push(item)
    bySlot.set(item.slot, list)
  }
  const one = (slot: ComponentSlot) => bySlot.get(slot)?.[0]
  const all = (slot: ComponentSlot) => bySlot.get(slot) || []

  const cpu = one('cpu')
  const mobo = one('motherboard')
  const ramItems = all('ram')
  const gpu = one('gpu')
  const storages = all('storage')
  const psu = one('psu')
  const pcCase = one('case')
  const cooler = one('cooler')
  const fans = all('fans')

  // ---------- CPU <-> Motherboard ----------
  if (cpu && mobo) {
    const cs = S('cpu', cpu.product).socket
    const ms = S('motherboard', mobo.product).socket
    const cN = cpu.product?.name || cpu.product?.id
    const mN = mobo.product?.name || mobo.product?.id
    if (!cs || !ms) {
      checks.push(check('cpu-mobo-socket', 'CPU socket vs motherboard socket', 'unverified',
        [cN, mN], `CPU:${cs || '?'} MB:${ms || '?'}`,
        'CPU or motherboard socket could not be determined from product data.',
        'تعذر تحديد مقبس المعالج أو اللوحة الأم من بيانات المنتج.'))
    } else if (normSocket(cs) === normSocket(ms)) {
      checks.push(check('cpu-mobo-socket', 'CPU socket vs motherboard socket', 'pass',
        [cN, mN], `${cs} = ${ms}`,
        `Socket match: ${cs}.`, `توافق المقبس: ${cs}.`))
      // chipset/platform sanity
      const cf = S('cpu', cpu.product).cpuFamily
      const chipset = S('motherboard', mobo.product).chipset || ''
      if (cf === 'amd' && /^([ABX])/.test(chipset) && chipset.startsWith('H')) {
        // AMD boards never use H-prefix; intel H boards never take AMD — covered by socket anyway
      }
      checks.push(check('cpu-mobo-bios', 'Motherboard BIOS / CPU support list', 'unverified',
        [cN, mN], 'no-bios-data',
        'BIOS version required for this CPU is not documented in the store data. Verify the board supports this CPU out of the box or plan a BIOS update.',
        'إصدار الـ BIOS المطلوب لهذا المعالج غير موثق. تأكد أن اللوحة تدعم المعالج مباشرة أو جهز لتحديث الـ BIOS.'))
    } else {
      checks.push(check('cpu-mobo-socket', 'CPU socket vs motherboard socket', 'fail',
        [cN, mN], `${cs} ≠ ${ms}`,
        `Socket mismatch: CPU is ${cs}, motherboard is ${ms}.`,
        `مقبس المعالج غير متوافق: المعالج ${cs} واللوحة ${ms}.`))
    }
  }

  // ---------- Motherboard <-> RAM ----------
  if (mobo && ramItems.length) {
    const ms = S('motherboard', mobo.product)
    const mN = mobo.product?.name || mobo.product?.id
    let totalGB = 0, modules = 0
    const types = new Set<string>()
    const factors = new Set<string>()
    for (const r of ramItems) {
      const rs = S('ram', r.product)
      if (rs.ramType) types.add(rs.ramType)
      if (rs.ramFormFactor) factors.add(rs.ramFormFactor)
      totalGB += (rs.ramCapacityGB || 0) * (r.quantity || 1)
      modules += (rs.ramModules || 1) * (r.quantity || 1)
    }
    const moboDDR = ms.ramType // mobo name usually says DDR4/DDR5
    if (moboDDR && types.size) {
      const wanted = moboDDR as string
      const ramTypes = Array.from(types)
      if (ramTypes.some((t) => t !== wanted)) {
        checks.push(check('mobo-ram-type', 'RAM type vs motherboard', 'fail',
          [mN, ...ramItems.map((r) => r.product?.name || r.product?.id)],
          `MB:${wanted} RAM:${ramTypes.join('/')}`,
          `Motherboard uses ${wanted} but selected RAM is ${ramTypes.join('/')}.`,
          `اللوحة تدعم ${wanted} بينما الذاكرة المختارة ${ramTypes.join('/')}.`))
      } else {
        checks.push(check('mobo-ram-type', 'RAM type vs motherboard', 'pass',
          [mN, ...ramItems.map((r) => r.product?.name || r.product?.id)],
          `${wanted} = ${wanted}`,
          `Memory type matches: ${wanted}.`, `نوع الذاكرة متطابق: ${wanted}.`))
      }
    } else {
      checks.push(check('mobo-ram-type', 'RAM type vs motherboard', 'unverified',
        [mN], 'memory-type-unknown',
        'Motherboard memory type (DDR4/DDR5) is not stated in product data.',
        'نوع ذاكرة اللوحة (DDR4/DDR5) غير مذكور في بيانات المنتج.'))
    }
    if (factors.has('SODIMM')) {
      checks.push(check('mobo-ram-form', 'RAM form factor (DIMM/SODIMM)', 'fail',
        [mN, ...ramItems.map((r) => r.product?.name || r.product?.id)], 'SODIMM',
        'Laptop (SO-DIMM) memory cannot be installed in a desktop motherboard.',
        'ذاكرة اللابتوب (SO-DIMM) لا تعمل في اللوحات المكتبية.'))
    }
    if (ms.maxRamGB && totalGB > ms.maxRamGB) {
      checks.push(check('ram-capacity', 'Total RAM vs motherboard limit', 'fail',
        [mN], `${totalGB}GB > ${ms.maxRamGB}GB`,
        `Selected RAM (${totalGB}GB) exceeds the motherboard maximum (${ms.maxRamGB}GB).`,
        `الذاكرة المختارة (${totalGB} جيجا) تتجاوز حد اللوحة (${ms.maxRamGB} جيجا).`))
    } else if (ms.ramSlots && modules > ms.ramSlots) {
      checks.push(check('ram-slots', 'RAM module count vs slots', 'fail',
        [mN], `${modules} modules > ${ms.ramSlots} slots`,
        `Too many memory modules for the available slots.`,
        `عدد وحدات الذاكرة أكبر من الخانات المتاحة.`))
    } else {
      checks.push(check('ram-limits', 'RAM capacity and slot limits', 'unverified',
        [mN], 'limits-not-documented',
        'Motherboard RAM slot count / maximum capacity is not documented in store data.',
        'عدد خانات الذاكرة والحد الأقصى للوحة غير موثق في بيانات المتجر.'))
    }
    if (ms.moboFormFactor && ramItems.some((r) => S('ram', r.product).ramFormFactor === 'SODIMM') === false) {
      // desktop DIMM in desktop board — fine, no check needed
    }
  }

  // ---------- CPU Cooler ----------
  if (cooler && cpu) {
    const cs = S('cooler', cooler.product)
    const cpuSocket = S('cpu', cpu.product).socket
    const cN = cooler.product?.name || cooler.product?.id
    const pN = cpu.product?.name || cpu.product?.id
    if (cs.coolerSockets?.length && cpuSocket) {
      const ok = cs.coolerSockets.some((s) => normSocket(s) === normSocket(cpuSocket))
      checks.push(check('cooler-socket', 'CPU cooler socket support', ok ? 'pass' : 'fail',
        [cN, pN], `cooler:${cs.coolerSockets.join('/')} cpu:${cpuSocket}`,
        ok ? `Cooler lists support for ${cpuSocket}.` : `Cooler does not list support for socket ${cpuSocket}.`,
        ok ? `المبرد يدعم مقبس ${cpuSocket}.` : `المبرد لا يدعم مقبس ${cpuSocket}.`))
    } else {
      checks.push(check('cooler-socket', 'CPU cooler socket support', 'unverified',
        [cN, pN], 'socket-support-not-documented',
        'Cooler socket compatibility is not documented in product data.',
        'توافق المقبس مع المبرد غير موثق في بيانات المنتج.'))
    }
  }
  if (cooler && pcCase) {
    const cs = S('cooler', cooler.product)
    const cN = cooler.product?.name || cooler.product?.id
    const kN = pcCase.product?.name || pcCase.product?.id
    if (cs.radiatorSizeMM) {
      checks.push(check('cooler-case-radiator', 'Radiator vs case support', 'unverified',
        [cN, kN], `radiator:${cs.radiatorSizeMM}mm`,
        `Case radiator support for ${cs.radiatorSizeMM}mm is not documented.`,
        `دعم الكيسة لمقاس الراديتر ${cs.radiatorSizeMM}مم غير موثق.`))
    }
  }

  // ---------- GPU ----------
  if (gpu && mobo) {
    checks.push(check('gpu-mobo-pcie', 'GPU PCIe slot compatibility', 'unverified',
      [gpu.product?.name, mobo.product?.name], 'pcie-gen-unknown',
      'PCIe generation compatibility is not documented in store data.',
      'توافق جيل PCIe غير موثق في بيانات المتجر.'))
  }
  if (gpu && pcCase) {
    const gs = S('gpu', gpu.product)
    const ks = S('case', pcCase.product)
    const gN = gpu.product?.name || gpu.product?.id
    const kN = pcCase.product?.name || pcCase.product?.id
    if (gs.gpuLengthMM && ks.caseGpuMaxLengthMM) {
      const ok = gs.gpuLengthMM <= ks.caseGpuMaxLengthMM
      checks.push(check('gpu-case-length', 'GPU length vs case clearance', ok ? 'pass' : 'fail',
        [gN, kN], `${gs.gpuLengthMM}mm vs ${ks.caseGpuMaxLengthMM}mm`,
        ok ? `GPU length fits case clearance.` : `GPU (${gs.gpuLengthMM}mm) exceeds case clearance (${ks.caseGpuMaxLengthMM}mm).`,
        ok ? `طول الكارت مناسب لمساحة الكيسة.` : `طول الكارت (${gs.gpuLengthMM}مم) يتجاوز المساحة المتاحة (${ks.caseGpuMaxLengthMM}مم).`))
    } else {
      checks.push(check('gpu-case-length', 'GPU length vs case clearance', 'unverified',
        [gN, kN], 'dimensions-not-documented',
        'GPU or case clearance dimensions are not documented in store data.',
        'أبعاد الكارت أو مساحة الكيسة غير موثقة في بيانات المتجر.'))
    }
  }

  // ---------- Motherboard <-> Case ----------
  if (mobo && pcCase) {
    const ms = S('motherboard', mobo.product)
    const ks = S('case', pcCase.product)
    const mN = mobo.product?.name || mobo.product?.id
    const kN = pcCase.product?.name || pcCase.product?.id
    if (ms.moboFormFactor && ks.caseFormFactors?.length) {
      const ff = ms.moboFormFactor!
      const ok = ks.caseFormFactors.includes(ff) ||
        (ff === 'mATX' && ks.caseFormFactors.includes('ATX')) ||
        (ff === 'ITX' && (ks.caseFormFactors.includes('ATX') || ks.caseFormFactors.includes('mATX')))
      checks.push(check('mobo-case-form', 'Motherboard form factor vs case', ok ? 'pass' : 'fail',
        [mN, kN], `MB:${ff} case:${ks.caseFormFactors.join('/')}`,
        ok ? `Case supports ${ff} motherboards.` : `Case does not document support for ${ff} motherboards.`,
        ok ? `الكيسة تدعم لوحات ${ff}.` : `الكيسة لا تدعم لوحات ${ff} حسب البيانات.`))
    } else {
      checks.push(check('mobo-case-form', 'Motherboard form factor vs case', 'unverified',
        [mN, kN], 'form-factor-not-documented',
        'Motherboard or case form factor is not documented in store data.',
        'فورم فاكتور اللوحة أو الكيسة غير موثق في بيانات المتجر.'))
    }
    // PSU form factor inside case
    if (psu) {
      const ps = S('psu', psu.product)
      if (ps.psuFormFactor === 'SFX' && ks.caseFormFactors?.length && !ks.caseFormFactors.includes('ITX')) {
        // SFX in ATX case is usually fine via adapter — skip hard fail
      }
    }
  }

  // ---------- PSU ----------
  const cpuPower = cpu ? (S('cpu', cpu.product).cpuTdpW || 65) : 0 // conservative default noted as estimate
  const gpuPower = gpu ? (S('gpu', gpu.product).gpuPowerWatts || 0) : 0
  const otherPower = 80 // drives/fans/mobo base estimate
  const estimated = cpuPower + gpuPower + otherPower + ramItems.reduce((n, r) => n + 5 * (r.quantity || 1), 0)

  if (psu) {
    const ps = S('psu', psu.product)
    const pN = psu.product?.name || psu.product?.id
    const parts = [cpu ? cpu.product?.name : null, gpu ? gpu.product?.name : null].filter(Boolean).join(' + ')
    if (ps.psuWatts) {
      const headroom = Math.ceil(estimated * 1.25 / 50) * 50
      const ok = ps.psuWatts >= headroom
      checks.push(check('psu-wattage', 'PSU wattage vs estimated load', ok ? 'pass' : 'fail',
        [pN, parts || 'components'], `PSU:${ps.psuWatts}W est:${estimated}W need:${headroom}W`,
        ok
          ? `PSU (${ps.psuWatts}W) covers estimated load (${estimated}W) with headroom.`
          : `PSU (${ps.psuWatts}W) is below recommended capacity (~${headroom}W for ${estimated}W estimated load).`,
        ok
          ? `مزود الطاقة (${ps.psuWatts} واط) يغطي الحمل التقديري (${estimated} واط) بهامش أمان.`
          : `مزود الطاقة (${ps.psuWatts} واط) أقل من القدرة المطلوبة (~${headroom} واط لحمل تقديري ${estimated} واط).`))
      // GPU manufacturer recommendation if documented in name — usually absent → unverified note
      if (gpu && !S('gpu', gpu.product).gpuPowerWatts) {
        checks.push(check('psu-gpu-reco', 'GPU recommended PSU', 'unverified',
          [pN, gpu.product?.name], 'gpu-psu-reco-unknown',
          'GPU manufacturer recommended PSU wattage is not documented.',
          'القدرة الموصى بها من الشركة المصنعة للكارت غير موثقة.'))
      }
    } else {
      checks.push(check('psu-wattage', 'PSU wattage', 'unverified', [pN], 'watts-unknown',
        'PSU wattage could not be determined from product data.',
        'تعذر تحديد قدرة مزود الطاقة من بيانات المنتج.'))
    }
    // connectors
    if (gpu && S('gpu', gpu.product).gpuPowerConnectors?.length) {
      const need = S('gpu', gpu.product).gpuPowerConnectors!
      const have = ps.psuConnectors || []
      const missing = need.filter((c) => !have.some((h) => h.includes(c.split('-')[0]) || c === h))
      if (have.length === 0) {
        checks.push(check('psu-connectors', 'GPU power connectors', 'unverified',
          [pN, gpu.product?.name], `need:${need.join(',')}`,
          'PSU connector list is not documented; cannot verify GPU power connectors.',
          'قائمة موصلات مزود الطاقة غير موثقة؛ تعذر التحقق من موصلات الكارت.'))
      } else if (missing.length) {
        checks.push(check('psu-connectors', 'GPU power connectors', 'fail',
          [pN, gpu.product?.name], `missing:${missing.join(',')}`,
          `PSU may lack required GPU power connectors: ${missing.join(', ')}.`,
          `قد يفتقد مزود الطاقة الموصلات المطلوبة: ${missing.join('، ')}.`))
      } else {
        checks.push(check('psu-connectors', 'GPU power connectors', 'pass',
          [pN, gpu.product?.name], need.join(','),
          'Required GPU power connectors appear available.',
          'الموصلات المطلوبة للكارت متوفرة.'))
      }
    }
  }

  // ---------- Storage ----------
  if (mobo && storages.length) {
    const ms = S('motherboard', mobo.product)
    const mN = mobo.product?.name || mobo.product?.id
    const nvmeCount = storages.filter((st) => S('storage', st.product).storageType === 'NVMe').length
    const sataCount = storages.filter((st) => ['SATA', 'SSD', 'HDD'].includes(S('storage', st.product).storageType || '')).length
    if (nvmeCount > 0) {
      if (ms.m2Slots != null) {
        const ok = nvmeCount <= ms.m2Slots
        checks.push(check('storage-m2', 'M.2 slots vs NVMe drives', ok ? 'pass' : 'fail',
          [mN, ...storages.map((x) => x.product?.name)], `${nvmeCount} NVMe vs ${ms.m2Slots} slots`,
          ok ? `NVMe drive count fits M.2 slots.` : `Too many NVMe drives for available M.2 slots.`,
          ok ? `عددNVMe مناسب لخانات M.2.` : `عددNVMe أكبر من خانات M.2 المتاحة.`))
      } else {
        checks.push(check('storage-m2', 'M.2 slots vs NVMe drives', 'unverified',
          [mN], 'm2-slots-unknown',
          'Motherboard M.2 slot count is not documented.',
          'عدد خانات M.2 للوحة غير موثق.'))
      }
    }
    if (sataCount > 0) {
      if (ms.sataPorts != null) {
        const ok = sataCount <= ms.sataPorts
        checks.push(check('storage-sata', 'SATA ports vs drives', ok ? 'pass' : 'fail',
          [mN], `${sataCount} SATA vs ${ms.sataPorts} ports`,
          ok ? `SATA drive count fits available ports.` : `Too many SATA drives for available ports.`,
          ok ? `عدد SATA مناسب.` : `عدد SATA أكبر من المنافذ المتاحة.`))
      } else {
        checks.push(check('storage-sata', 'SATA ports vs drives', 'unverified',
          [mN], 'sata-ports-unknown',
          'Motherboard SATA port count is not documented.',
          'عدد منافذ SATA للوحة غير موثق.'))
      }
    }
  }

  // ---------- Case fans ----------
  if (fans.length && pcCase) {
    checks.push(check('fans-case', 'Case fan fit', 'unverified',
      [pcCase.product?.name], 'fan-mounts-unknown',
      'Case fan mount sizes/positions are not documented in store data.',
      'مقاسات وفك mounts المراوح غير موثقة في بيانات الكيسة.'))
  }

  // ---------- Stock ----------
  const outOfStock: string[] = []
  for (const item of items) {
    const p = item.product
    const qty = item.quantity || 1
    if (p && Number(p.stock) < qty) {
      outOfStock.push(p.name || p.id)
      checks.push(check(`stock-${item.slot}-${p.id}`, 'Stock availability', 'fail',
        [p.name || p.id], `stock:${p.stock} need:${qty}`,
        `Insufficient stock (${p.stock} available, ${qty} needed).`,
        `المخزون غير كافٍ (${p.stock} متاح، ${qty} مطلوب).`))
    }
  }
  if (!outOfStock.length && items.length) {
    checks.push(check('stock-all', 'Stock availability', 'pass', [], 'all-in-stock',
      'All selected components are in stock.', 'جميع المكونات المختارة متوفرة.'))
  }

  // ---------- Overall ----------
  const required: ComponentSlot[] = ['cpu', 'motherboard', 'ram', 'psu', 'case']
  const missing = required.filter((slot) => !bySlot.get(slot)?.length)
  const totalPrice = items.reduce((n, i) => n + Number(i.product?.price || 0) * (i.quantity || 1), 0)

  let overall: BuildStatus
  if (items.length === 0) overall = 'empty'
  else if (missing.length) overall = 'incomplete'
  else if (checks.some((c) => c.status === 'fail')) overall = 'issues'
  else if (checks.some((c) => c.status === 'unverified')) overall = 'unverified'
  else overall = 'compatible'

  return {
    overall,
    checks,
    totalPrice,
    itemCount: items.reduce((n, i) => n + (i.quantity || 1), 0),
    outOfStock,
    estimatedPowerW: cpu || gpu || psu ? estimated : undefined,
  }
}

export function summarizeBuild(items: BuildItem[]): BuildValidation {
  for (const item of items) item.specs = item.specs || S(item.slot, item.product)
  return validateBuild(items)
}
