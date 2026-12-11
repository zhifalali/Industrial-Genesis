let chuquxp = (x, xp, h0, h1) => Math.floor(xp / (Math.pow(9999, ((x - h1) * (Math.log(xp - 1) / Math.log(9999) + 1)) / (h1 - h0)) * (xp - 1) + 1))

BlockEvents.broken(event => {
    let item = event.player.mainHandItem
    if (item.maxDamage > 1 && !event.player.isCreative()) {
        let k = item.item.tier.level
        let data = JsonIO.read('Dig_limits.json')[event.level.getSeed()][event.level.dimension]
        let { x, z } = event.block
        let a = Math.floor((x + 16) / 32)
        let b = Math.floor((z + 16) / 32)
        let [dx, dz] = [x - a * 32 + 16, z - b * 32 + 16]
        let [h1, h2, h3, h4] = [data[(a - 1) + '_' + (b - 1)], data[(a - 1) + '_' + (b)], data[(a) + '_' + (b - 1)], data[(a) + '_' + (b)]]
        let h = Math.floor(((31 - Math.max(dx, dz)) * h1 + (31 - Math.max(dx, 31 - dz)) * h2 + (31 - Math.max(31 - dx, dz)) * h3 + (31 - Math.max(31 - dx, 31 - dz)) * h4) / (62 - Math.max(Math.abs(2 * dx - 31), Math.abs(2 * dz - 31))))
        item.setDamageValue(Math.min(item.maxDamage - 1, item.damageValue + chuquxp(event.block.y, item.maxDamage,
            Math.floor((21 - Math.exp(k)) * (h + 512) / 20) - 512, Math.floor((21 - Math.exp(k)) * (h + 512) / 20) - 512 + 30 * k)))
    }
})
let t = 0
LevelEvents.tick(event => {
    let data = JsonIO.read('Dig_limits.json')
    let { level } = event
    if (data == null) {
        data = {}
    }
    if (data[event.level.getSeed()] === undefined) {
        data[event.level.getSeed()] = {}
    }
    if (data[event.level.getSeed()][level.dimension] === undefined) {
        data[event.level.getSeed()][level.dimension] = {}
        t = 1001
    }
    JsonIO.write('Dig_limits.json', data)

    if (t <= 1000) { t += 1; return };
    t = 1
    level.players.forEach(player => {
        let [a, b] = [Math.floor(player.onPos.x / 32), Math.floor(player.onPos.z / 32)]
        for (let i of new Array(3).keys()) {
            for (let j of new Array(3).keys()) {
                let key = (a + i - 1) + '_' + (b + j - 1)
                let [x1, z1] = [(a + i - 1) * 32 + Math.random() * 8, (b + j - 1) * 32 + Math.random() * 8]
                let y1 = 200
                while (level.getBlock(x1, y1, z1).id == 'minecraft:air') {
                    y1 -= 3
                }
                let [x2, z2] = [(a + i - 1) * 32 + Math.random() * 8 + 16, (b + j - 1) * 32 + Math.random() * 8]
                let y2 = 200
                while (level.getBlock(x2, y2, z2).id == 'minecraft:air') {
                    y2 -= 3
                }
                let [x3, z3] = [(a + i - 1) * 32 + Math.random() * 8, (b + j - 1) * 32 + Math.random() * 8 + 16]
                let y3 = 200
                while (level.getBlock(x3, y3, z3).id == 'minecraft:air') {
                    y3 -= 3
                }
                let [x4, z4] = [(a + i - 1) * 32 + Math.random() * 8 + 16, (b + j - 1) * 32 + Math.random() * 8 + 16]
                let y4 = 200
                while (level.getBlock(x4, y4, z4).id == 'minecraft:air') {
                    y4 -= 3
                }
                let avgY = Math.floor((y1 + y2 + y3 + y4) / 4);
                if (data[event.level.getSeed()][level.dimension][key] === undefined || Math.abs(avgY - data[event.level.getSeed()][level.dimension][key]) > 15) {
                    data[event.level.getSeed()][level.dimension][key] = avgY
                }
            }
        }
    })
    JsonIO.write('Dig_limits.json', data)
})