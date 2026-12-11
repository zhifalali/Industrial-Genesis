// 烧砖 / 烧陶（土窑机制）
//   把原料右键放进篝火：
//     压缩黏土(gtceu:compressed_clay) -> 砖(minecraft:brick)
//     黏土块(minecraft:clay)          -> 陶瓦(minecraft:terracotta)
//   篝火点燃、且四周（东南西北 + 下方）被完整方块包围（模拟土窑保温）时，
//   5 分钟（6000 tick）后烧成对应产物。
//   封闭条件不满足时，原料的烹饪进度会被清零，永远烧不成。
//
// 实现说明：
//   - 复用原版篝火烹饪系统（注册 campfire 配方），
//     烹饪进度会随方块实体 NBT 保存，中途离开/重进不丢进度；
//   - LevelEvents.tick 每 10 tick 检查一次封闭状态，只清零原料
//     所在槽位的进度，不影响篝火里其他食物的正常烹饪。

// 土窑配方表：原料 -> 产物（要加新配方或改产出只改这里）
const KILN_RECIPES = {
    'gtceu:compressed_clay': 'minecraft:brick',   // 压缩黏土 -> 砖
    'minecraft:clay': 'minecraft:terracotta'      // 黏土块 -> 陶瓦
}
const COOK_TIME = 6000            // 5 分钟 = 6000 tick（所有原料共用，想分别设置就拆成两张表）
const CHECK_INTERVAL = 10

// 注册土窑配方，烧制时间 5 分钟
ServerEvents.recipes(event => {
    const inputs = Object.keys(KILN_RECIPES)
    for (let i = 0; i < inputs.length; i++) {
        event.custom({
            type: 'minecraft:campfire_cooking',
            ingredient: { item: inputs[i] },
            result: KILN_RECIPES[inputs[i]],
            experience: 0.1,
            cookingtime: COOK_TIME
        })
    }
})

// 被监控的篝火（放过土窑原料的）：dim -> Set<"x,y,z">
const trackedCampfires = new Map()
const gateTick = {}

function trackedSet(dim) {
    if (!trackedCampfires.has(dim)) trackedCampfires.set(dim, new Set())
    return trackedCampfires.get(dim)
}

// 检查篝火是否处于"土窑"状态：东南西北 + 下方都是完整方块（上方不要求）
function isEnclosed(level, x, y, z) {
    const offsets = [
        [1, 0, 0],   // 东
        [-1, 0, 0],  // 西
        [0, 0, 1],   // 南
        [0, 0, -1],  // 北
        [0, -1, 0]   // 下
    ]
    for (let i = 0; i < offsets.length; i++) {
        const b = level.getBlock(x + offsets[i][0], y + offsets[i][1], z + offsets[i][2])
        if (!b.blockState.isCollisionShapeFullBlock(b.minecraftLevel, b.pos)) return false
    }
    return true
}

// 右键：把土窑原料放进篝火并登记监控
BlockEvents.rightClicked('minecraft:campfire', event => {
    const { block, item } = event
    if (KILN_RECIPES[item.id] === undefined) return
    const nbt = block.entity.serializeNBT()
    if (nbt.contains('Items') && nbt.Items.size() >= 4) return   // 篝火最多 4 格
    item.setCount(item.count - 1)
    nbt.Items.push({ Count: 1, Slot: nbt.Items.size(), id: item.id })
    block.entity['deserializeNBT(net.minecraft.nbt.Tag)'](nbt)
    trackedSet(String(block.level.dimension)).add(block.x + ',' + block.y + ',' + block.z)
})

// 每 10 tick 检查封闭状态；不封闭 → 清零原料所在槽位的烹饪进度
LevelEvents.tick(event => {
    const level = event.level
    const dim = String(level.dimension)
    const set = trackedCampfires.get(dim)
    if (!set || set.size === 0) return

    if (gateTick[dim] === undefined) gateTick[dim] = 0
    gateTick[dim]++
    if (gateTick[dim] % CHECK_INTERVAL !== 0) return

    const toRemove = []
    set.forEach(key => {
        const p = key.split(',').map(Number)
        const x = p[0], y = p[1], z = p[2]
        const be = level.getBlock(x, y, z).entity
        if (!be) { toRemove.push(key); return }
        const nbt = be.serializeNBT()
        if (!nbt.contains('Items') || nbt.Items.size() === 0) { toRemove.push(key); return }

        // 找出土窑原料所在的槽位；一个都没有就解除监控（烧完/被取出）
        const kilnSlots = []
        const n = nbt.Items.size()
        for (let i = 0; i < n; i++) {
            if (KILN_RECIPES[nbt.Items.get(i).getString('id')] !== undefined) kilnSlots.push(i)
        }
        if (kilnSlots.length === 0) { toRemove.push(key); return }

        // 未封闭 → 清零原料槽进度（其他食物槽不受影响）
        if (!isEnclosed(level, x, y, z) && nbt.contains('CookingTimes')) {
            const times = nbt.getIntArray('CookingTimes')
            for (let i = 0; i < kilnSlots.length; i++) {
                if (kilnSlots[i] < times.length) times[kilnSlots[i]] = 0
            }
            nbt.putIntArray('CookingTimes', times)
            be['deserializeNBT(net.minecraft.nbt.Tag)'](nbt)
        }
    })
    for (let i = 0; i < toRemove.length; i++) set.delete(toRemove[i])
})

// 篝火被破坏 → 解除监控
BlockEvents.broken(event => {
    if (event.block.id !== 'minecraft:campfire') return
    const dim = String(event.level.dimension)
    const set = trackedCampfires.get(dim)
    if (!set) return
    set.delete(event.block.x + ',' + event.block.y + ',' + event.block.z)
})
