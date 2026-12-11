// priority: 0

// Visit the wiki for more info - https://kubejs.com/

console.info('Hello, World! (Loaded server scripts)')

ServerEvents.tags('item', event => {
    event.add('kubejs:pickaxes', '#minecraft:pickaxes', '#forge:tools/mining_hammers', '#forge:tools/hammers')
})

// ============================================================
//  超平坦/虚空世界检测：这类世界不启用挖掘深度惩罚系统
//  原理：超平坦(含虚空预设)的区块生成器是 FlatLevelSource，
//  普通主世界是 NoiseBasedChunkGenerator。
//  检测失败时保守禁用（flat=true），避免误伤超平坦世界。
// ============================================================
const FlatLevelSource = Java.loadClass('net.minecraft.world.level.levelgen.FlatLevelSource')
const isFlatCache = {}
function isSuperflat(level) {
    const dim = String(level.dimension)
    if (isFlatCache[dim] !== undefined) return isFlatCache[dim]
    let flat = true
    try {
        flat = level.self().getChunkSource().getGenerator() instanceof FlatLevelSource
    } catch (e) {
        flat = true
    }
    isFlatCache[dim] = flat
    return flat
}

/**
 * @param {Internal.ItemStack} item 物品
 * @param {Special.ItemTag[]} tags 标签
 * @returns {boolean} 是否拥有标签
 */
const itemhasTag = function(item, tags) {
    return item.getTags().toArray().some(t => tags.some(tag => t.toString() == `TagKey[minecraft:item / ${tag}]`))
}

/**
 * @param {number} y 方块高度
 * @param {number} k 挖掘等级
 * @param {number} h 区块海拔
 * @param {number} xp 总耐久
 * @returns {number} 消耗耐久
 */
const piecewiseValue = function (y, k, h, xp) {
    const a = 20 * k + 40
    const b = Math.floor(h - Math.pow(2, k) - 100 - 120 * k)

    const leftBound = b - a
    const rightBound = b + a

    if (y < leftBound) {
        return xp
    } else if (y >= rightBound) {
        return 1
    } else {
        const t = (y - b) / a
        return Math.floor((xp - 1) / 4 * (Math.pow(t, 3) - 3 * t) + (xp + 1) / 2);
    }
}
BlockEvents.broken(event => {
    if (isSuperflat(event.level)) return
    let { item } = event.player.mainHandItem
    if (event.level.dimension == 'minecraft:overworld') {
        if ((Ingredient.of('#kubejs:pickaxes').itemIds.some(i=> i==item.id)) && itemhasTag(event.block.item, ['forge:ores', 'forge:stone']) && !event.player.isCreative()) {
            let k = item.item.tier.level
            let data = JsonIO.read('Dig_limits.json')[event.level.getSeed()]['minecraft:overworld']
            let { x, z } = event.block
            let a = Math.floor((x + 16) / 32)
            let b = Math.floor((z + 16) / 32)
            let [dx, dz] = [x - a * 32 + 16, z - b * 32 + 16]
            let [h1, h2, h3, h4] = [data[(a - 1) + '_' + (b - 1)], data[(a - 1) + '_' + (b)], data[(a) + '_' + (b - 1)], data[(a) + '_' + (b)]]
            let h = Math.floor(((31 - Math.max(dx, dz)) * h1 + (31 - Math.max(dx, 31 - dz)) * h2 + (31 - Math.max(31 - dx, dz)) * h3 + (31 - Math.max(31 - dx, 31 - dz)) * h4) / (62 - Math.max(Math.abs(2 * dx - 31), Math.abs(2 * dz - 31))))
            event.player.mainHandItem.setDamageValue(Math.min(item.maxDamage - 1, item.damageValue + piecewiseValue(event.block.y, k, h, item.maxDamage) - 1))
        }
    }
})
let Dig_limits_t = {}
LevelEvents.tick(event => {
    let { level } = event
    let seed = level.getSeed().toString()
    // 始终把当前世界的种子写入 seed.json，供客户端 Jade 提示读取。
    // 超平坦/虚空世界：只同步种子、不生成惩罚数据，
    // 客户端据此判断"当前种子没有数据"从而不显示提示。
    JsonIO.write('seed.json', { 'value': seed })
    if (isSuperflat(level)) return
    let data = JsonIO.read('Dig_limits.json')
    if (data == null) {
        data = {}
    }
    if (data[seed] === undefined) {
        data[seed] = {}
    }
    if (data[seed][level.dimension] === undefined) {
        data[seed][level.dimension] = {}
        Dig_limits_t[level.dimension] = 401
    }
    JsonIO.write('Dig_limits.json', data)
    switch (level.dimension) {
        case 'minecraft:overworld':
            if (Dig_limits_t['minecraft:overworld'] <= 400) {
                Dig_limits_t['minecraft:overworld'] += 1
                return
            }
            Dig_limits_t['minecraft:overworld'] = 1
            level.players.forEach(player => {
                let [a, b] = [Math.floor(player.onPos.x / 32), Math.floor(player.onPos.z / 32)]
                for (let i of new Array(5).keys()) {
                    for (let j of new Array(5).keys()) {
                        let key = (a + i - 2) + '_' + (b + j - 2)
                        if (data[seed]['minecraft:overworld'][key] === undefined) {
                            let yn = []
                            for (let k = 0; k < 30; k++) {
                                let [x, z] = [(a + i - 2 + Math.random()) * 32, (b + j - 2 + Math.random()) * 32]
                                let y = 20
                                while (level.getBlock(x, y, z).id != 'minecraft:air') {
                                    y += 2
                                }
                                yn.push(y)
                            }
                            let avgY = Math.floor(yn.reduce((a, b) => a + b, 0) / yn.length);
                            data[seed]['minecraft:overworld'][key] = avgY
                        }
                    }
                }
            })
            break
    }
    JsonIO.write('Dig_limits.json', data)
})