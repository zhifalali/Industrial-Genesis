// priority: 0
// ============================================================
//  Create 过载损坏机制（重写版）
// ------------------------------------------------------------
//  原理：当 Create 动能网络的 转速(Speed) × 应力(Stress) 超过阈值时，
//        目标方块“过载损坏”：掉落配置表中的原料并变为空气。
//  判定：Speed * Stress > StressRe[方块ID][0] * STRESS_UNIT
//
//  相对旧版的修复：
//   - 旧版用全局 players（本环境不存在）→ 改用 level.players（按维度隔离）
//   - 旧版 maxx/minx 大小写不一致导致 ReferenceError → 已统一命名
//   - 旧版 indexOf([x,y,z]) 引用比较永不命中 → 改用 "x,y,z" 字符串键
//   - 旧版 forEach 中 splice 会跳元素 → 先收集后统一执行
//   - 旧版 getBlockEntity() 在此 KubeJS 版本不存在 → 改用 block.entity
//   - 旧版 new ItemEntity(level,...) 传的是包装对象会类型错误 → 改用 block.popItem()
//   - 新增：方块被其他方式移除/替换时的陈旧条目清理、周期性兜底扫描
// ============================================================

// 基准应力单位（2^19）。Create 的 NBT 中 Speed 为 rad/s 量级、
// Network.Stress 为 SU 量级，二者乘积的量级需乘该系数才和阈值可比。
// 阈值倍率即下方配置表中的第一个数。
const STRESS_UNIT = 524288

// 配置表：方块ID -> [阈值倍率, 过载时掉落的物品ID列表]
const StressRe = {
    "create:shaft": [16,
        ['2x gtceu:steel_nugget']   // 原版传动杆视为钢制，过载时掉钢粒
    ],
    'create:large_cogwheel': [0.5,['4x minecraft:stick','6x gtceu:wood_dust']],
    'create:cogwheel': [0.5,['2x minecraft:stick','3x gtceu:wood_dust']],
    'create:mechanical_press': [0.5,
        ['createcasing:oak_shaft']
    ]
}
Ingredient.of('@createcasing').itemIds.forEach(id=>{
    if(/createcasing:.*_shaft/.test(id)){
        switch(id){
            case 'createcasing:bamboo_shaft':
                StressRe[id]=[2, ['minecraft:stick', 'gtceu:wood_dust']]
            break
            case 'createcasing:dark_oak_shaft':
            case 'createcasing:acacia_shaft':
                StressRe[id]=[1.5, ['minecraft:stick', 'gtceu:wood_dust']]
            break
            case 'createcasing:birch_shaft':
                StressRe[id]=[1, ['minecraft:stick', 'gtceu:wood_dust']]
            break
            case 'createcasing:glass_shaft':
                StressRe[id]=[0.25, ['/gtceu:small_glass_dust']]
            break
            case 'createcasing:brass_shaft':
            break
            default:
                StressRe[id]=[0.5, ['minecraft:stick', 'gtceu:wood_dust']]
            break
        }
    }
    if(/createcasing:.*_large_cogwheel/.test(id)){
        switch(id){
            case 'createcasing:bamboo_large_cogwheel':
                StressRe[id]=[2, ['6x minecraft:stick','3x gtceu:wood_dust']]
            break
            case 'createcasing:dark_oak_large_cogwheel':
            case 'createcasing:acacia_large_cogwheel':
                StressRe[id]=[1.5, ['4x minecraft:stick','6x gtceu:wood_dust']]
            break
            case 'createcasing:birch_large_cogwheel':
                StressRe[id]=[1, ['4x minecraft:stick','6x gtceu:wood_dust']]
            break
            default:
                StressRe[id]=[0.5, ['4x minecraft:stick','6x gtceu:wood_dust']]
            break
        }
    }
    else if(/createcasing:.*_cogwheel/.test(id)){
        switch(id){
            case 'createcasing:bamboo_cogwheel':
                StressRe[id]=[2, ['4x minecraft:stick', 'gtceu:wood_dust']]
            break
            case 'createcasing:dark_oak_cogwheel':
            case 'createcasing:acacia_large_cogwheel':
                StressRe[id]=[1.5, ['2x minecraft:stick','3x gtceu:wood_dust']]
            break
            case 'createcasing:birch_cogwheel':
                StressRe[id]=[1, ['2x minecraft:stick','3x gtceu:wood_dust']]
            break
            case 'createcasing:creative_cogwheel':
            break
            default:
                StressRe[id]=[0.5, ['2x minecraft:stick','3x gtceu:wood_dust']]
            break
        }
    }
})

// ============================================================
//  机壳(encased)齿轮 / 传动杆 / 链传动 —— 强化件，而非替换件
//  · 设计：机壳是“强化层” → 该方块过载阈值 = 内芯裸方块阈值 × 机壳强化系数
//  · 机壳不是替换件 → 过载破碎时【连机壳一起掉落】+ 拆下的齿轮/传动部件
//  · 内芯木料越硬、机壳材质越好 → 越耐造（阈值越高）
// ============================================================

const casingItem = {                        // 机壳材质 -> 机壳/强化块物品 ID（仅当存在对应物品时掉落）
    andesite: 'create:andesite_casing',
    brass: 'create:brass_casing',
    copper: 'create:copper_casing',
    railway: 'create:railway_casing',
    refined_radiance: 'create:refined_radiance_casing',
    shadow_steel: 'create:shadow_steel_casing',
    creative: 'createcasing:creative_casing',
    industrial_iron: 'create:industrial_iron_block',
    weathered_iron: 'create:weathered_iron_block',
    metal_girder: 'create:metal_girder'
}
const casingBoost = {                       // 机壳材质 -> 强化系数（乘在裸方块阈值上，全部 > 1）
    andesite: 1.25,
    copper: 1.5,
    weathered_iron: 1.75,
    railway: 1.75,
    metal_girder: 1.6,
    brass: 2.0,
    industrial_iron: 2.0,
    shadow_steel: 2.5,
    refined_radiance: 2.5
}
const CASING_MIN_BOOST = 1.2                 // 未匹配到的机壳材质也至少 > 1，保证“机壳=强化”成立
const baseStress = {                        // 内芯材质/木料 -> 裸方块基准阈值（和上面裸块循环一致）
    bamboo: 2, dark_oak: 1.5, acacia: 1.5, birch: 1, glass: 0.25   // glass=玻璃传动杆内芯，不是机壳
}
// 原版传送杆内芯：create:shaft 已视为钢制（阈值 16，过载掉钢粒），
// 带机壳的原版传动杆内芯就是它 → 阈值取 16 再乘机壳系数，掉落“钢粒+机壳”
const STEEL_SHAFT_INNER = { base: 16, drops: ['2x gtceu:steel_nugget'] }

// 登记一个机壳方块：id=方块ID, casing=机壳材质, suffix=`_encased_`之后的尾部（如 acacia_cogwheel / glass_shaft / chain_drive）
// innerOverride（可选）: { base, drops } —— 内芯是“原版钢制传动杆”这类特殊情况时，覆盖内芯阈值与掉落
function registerEncased(id, casing, suffix, innerOverride) {
    let type
    if (suffix.endsWith('large_cogwheel')) type = 'large'
    else if (suffix.endsWith('cogwheel')) type = 'cog'
    else if (suffix.endsWith('chain_drive')) type = 'chain'
    else type = 'shaft'
    const inner = suffix.replace(/(large_cogwheel|cogwheel|chain_drive|shaft)$/, '').replace(/_$/, '')
    // 内芯基准阈值：优先 override，其次按内芯材质查表，最后默认 0.5
    const base = innerOverride ? innerOverride.base
        : ((inner && baseStress[inner] !== undefined) ? baseStress[inner] : 0.5)
    // 内芯掉落：优先 override，其次按类型给木质部件
    let innerDrops
    if (innerOverride) innerDrops = innerOverride.drops
    else if (type === 'large') innerDrops = ['4x minecraft:stick','6x gtceu:wood_dust']
    else if (type === 'cog') innerDrops = ['2x minecraft:stick','3x gtceu:wood_dust']
    else innerDrops = ['minecraft:stick','gtceu:wood_dust']   // _shaft / _chain_drive
    const boost = (casingBoost[casing] !== undefined) ? casingBoost[casing] : CASING_MIN_BOOST
    const casingDrop = casingItem[casing] ? [casingItem[casing]] : []   // 掉机壳（强化层回收）
    StressRe[id] = [base * boost, casingDrop.concat(innerDrops)]
}

// —— 原版 Create 机壳(encased)齿轮 / 传动杆 / 链传动 ——
registerEncased('create:andesite_encased_cogwheel', 'andesite', 'cogwheel')
registerEncased('create:andesite_encased_large_cogwheel', 'andesite', 'large_cogwheel')
registerEncased('create:andesite_encased_shaft', 'andesite', 'shaft', STEEL_SHAFT_INNER)
registerEncased('create:brass_encased_cogwheel', 'brass', 'cogwheel')
registerEncased('create:brass_encased_large_cogwheel', 'brass', 'large_cogwheel')
registerEncased('create:brass_encased_shaft', 'brass', 'shaft', STEEL_SHAFT_INNER)
registerEncased('create:metal_girder_encased_shaft', 'metal_girder', 'shaft', STEEL_SHAFT_INNER)  // 内芯钢杆 + 金属梁
registerEncased('create:encased_chain_drive', 'brass', 'chain_drive')

// —— CreateCasing 全部 encased 变体（自动覆盖） ——
Ingredient.of('@createcasing').itemIds.forEach(id=>{
    if(!id.includes('_encased_')) return
    const casing = id.split('_encased_')[0].replace('createcasing:','')
    if(casing === 'creative') return                     // 创造型机壳不参与过载
    registerEncased(id, casing, id.split('_encased_')[1])
})



// ============================================================
//  每维度状态（以维度名为键，防止跨维度串扰）
// ============================================================
const tracked = new Map()   // dim -> Set<"x,y,z">       被监控的方块
const scanned = new Map()   // dim -> Set<"cx,cy,cz">    已扫描过的 8×8×8 区域
const passes = {}           // dim -> 累计处理轮数

function dimState(dim) {
    if (!tracked.has(dim)) {
        tracked.set(dim, new Set())
        scanned.set(dim, new Set())
        passes[dim] = 0
    }
    return { set: tracked.get(dim), scanned: scanned.get(dim) }
}

// 扫描以 (bx,by,bz) 为锚点的 25×25×25 区域，把其中的目标方块登记进监控集合
function scanRegion(level, set, bx, by, bz) {
    for (let i = bx - 8; i <= bx + 16; i++) {
        for (let j = Math.max(by - 8, -512); j <= by + 16; j++) {
            for (let k = bz - 8; k <= bz + 16; k++) {
                const id = level.getBlock(i, j, k).id
                if (StressRe[id] !== undefined) set.add(i + ',' + j + ',' + k)
            }
        }
    }
}

LevelEvents.tick(event => {
    const level = event.level
    const dim = String(level.dimension)
    const state = dimState(dim)

    // 每 10 tick（0.5 秒）处理一次
    passes[dim]++
    if (passes[dim] % 10 !== 0) return

    // level.players 只包含当前维度的玩家 → 天然隔离多世界
    let hasPlayers = false
    let minX = Infinity, maxX = -Infinity
    let minY = Infinity, maxY = -Infinity
    let minZ = Infinity, maxZ = -Infinity
    const currentRegions = new Set()

    level.players.forEach(player => {
        hasPlayers = true
        const x = player.onPos.x
        const y = player.onPos.y
        const z = player.onPos.z
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
        if (z < minZ) minZ = z
        if (z > maxZ) maxZ = z
        currentRegions.add(Math.floor(x / 8) + ',' + Math.floor(y / 8) + ',' + Math.floor(z / 8))
    })
    if (!hasPlayers) return

    // 发现目标方块：
    //  - 玩家进入新的 8×8×8 区域 → 全量扫描一次
    //  - 已扫描区域每 100 tick（5 秒）兜底重扫，覆盖机械/其他 mod 放置的方块
    const rescan = passes[dim] % 100 === 0
    currentRegions.forEach(regionKey => {
        if (state.scanned.has(regionKey) && !rescan) return
        state.scanned.add(regionKey)
        const p = regionKey.split(',').map(Number)
        scanRegion(level, state.set, p[0] * 8, p[1] * 8, p[2] * 8)
    })

    // 检查监控方块是否过载（只处理玩家周围 ±16 内的方块）
    const breaking = []
    state.set.forEach(key => {
        const p = key.split(',').map(Number)
        const x = p[0], y = p[1], z = p[2]
        if (x < minX - 16 || x > maxX + 16 || y < minY - 16 || y > maxY + 16 || z < minZ - 16 || z > maxZ + 16) return

        const block = level.getBlock(x, y, z)
        const conf = StressRe[block.id]
        if (conf === undefined) {
            // 方块已被其他方式移除/替换 → 清理陈旧条目
            state.set.delete(key)
            return
        }
        const be = block.entity   // 原始 BlockEntity（无则 null）
        if (!be) return
        const nbt = be.serializeNBT()
        // Create 动能方块实体 NBT 键名（已对照 create-1.20.1-6.0.8.jar 确认）：
        //   Speed: float      —— 当前转速
        //   Network: {Stress: float} —— 所在网络的应力
        if (!nbt.contains('Speed')) return   // 尚未初始化/未联网，跳过
        const speed = Math.abs(nbt.getFloat('Speed'))
        const stress = nbt.getCompound('Network').getFloat('Stress')
        if (speed * stress > conf[0] * STRESS_UNIT) breaking.push({ key:key, x:x, y:y, z:z, drops: conf[1] })
    })

    // 执行过载破坏（先收集再执行，避免遍历中修改集合）
    // 注意：本 Rhino 引擎的 for-of 循环体会跨迭代复用作用域，
    // 循环体内不能再声明 const（第二次迭代会报 redeclaration），
    // 所以这里把变量声明挪到循环外、循环体内只做赋值。
    let target = null
    for (const b of breaking) {
        target = level.getBlock(b.x, b.y, b.z)
        b.drops.forEach(itemId => {
            target.popItem(itemId)
        })
        state.set.delete(b.key)
        target.set('air')
    }
})

// 玩家破坏 → 从监控列表移除（避免后续空检查）
BlockEvents.broken(event => {
    const dim = String(event.level.dimension)
    if (!tracked.has(dim)) return
    tracked.get(dim).delete(event.block.x + ',' + event.block.y + ',' + event.block.z)
})

// 玩家/机械放置目标方块 → 加入监控列表
BlockEvents.placed(event => {
    const block = event.block
    if (StressRe[block.id] === undefined) return
    const dim = String(event.level.dimension)
    if (!tracked.has(dim)) dimState(dim)
    tracked.get(dim).add(block.x + ',' + block.y + ',' + block.z)
})
