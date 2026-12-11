// priority: 0

// Visit the wiki for more info - https://kubejs.com/

console.info('Hello, World! (Loaded client scripts)')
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
let $BlockAccessor = Java.loadClass("snownee.jade.api.BlockAccessor")

JadeEvents.onClientRegistration((event) => {
    event.addTooltipCollectedCallback(10000, (tooltip, accessor) => {
        (() => {
            if (!(accessor instanceof $BlockAccessor)) return false;

            /**
             * @type {$BlockAccessor}
             */
            let acc = accessor
            let item = acc.player.mainHandItem
            if (item.getTags().toArray().some(tag => tag.toString() == 'TagKey[minecraft:item / kubejs:pickaxes]') && acc.level.getBlock(acc.position).item.getTags().toArray().some(tag => tag.toString() == 'TagKey[minecraft:item / forge:ores]' || tag.toString() == 'TagKey[minecraft:item / forge:stone]') && !acc.player.isCreative()) {
                let k = item.item.tier.level
                // 数据守卫：超平坦/虚空世界服务端只同步种子、不写惩罚数据，
                // 读取失败或当前种子没有数据时直接不显示提示。
                let digData = JsonIO.read('Dig_limits.json')
                let seedData = JsonIO.read('seed.json')
                if (digData == null || seedData == null || seedData['value'] == null) return
                let data = digData[seedData['value']]
                if (data == null || data['minecraft:overworld'] == null) return
                let overworld = data['minecraft:overworld']
                let { x, y, z } = acc.position
                let a = Math.floor((x + 16) / 32)
                let b = Math.floor((z + 16) / 32)
                let [dx, dz] = [x - a * 32 + 16, z - b * 32 + 16]
                let [h1, h2, h3, h4] = [overworld[(a - 1) + '_' + (b - 1)], overworld[(a - 1) + '_' + (b)], overworld[(a) + '_' + (b - 1)], overworld[(a) + '_' + (b)]]
                let h = Math.floor(((31 - Math.max(dx, dz)) * h1 + (31 - Math.max(dx, 31 - dz)) * h2 + (31 - Math.max(31 - dx, dz)) * h3 + (31 - Math.max(31 - dx, 31 - dz)) * h4) / (62 - Math.max(Math.abs(2 * dx - 31), Math.abs(2 * dz - 31))))
                if (isNaN(h)) return   // 区域数据尚未生成时避免显示 NaN
                let value = Math.min(item.maxDamage - item.damageValue, piecewiseValue(y, k, h, item.maxDamage))
                tooltip["add(net.minecraft.network.chat.Component)"](Component.translate('jade.kubejs.1').append(value <= 8 ? Component.green(value) : Component.red(value)))
            }
        })()
    })
})