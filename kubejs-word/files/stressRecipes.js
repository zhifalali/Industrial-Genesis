const StressRe = {
    "create:shaft": [4,
        ["create:shaft"]
    ],
    'createcasing:oak_shaft': [0.5,
        [
            'minecraft:stick',
            'gtceu:wood_dust'
        ]
    ],
    'create:mechanical_press': [0.5,
        ['createcasing:oak_shaft']
    ]
}
const playerspos = {}
const ticks1 = {}
const create_blocks = {}
LevelEvents.tick(event => {
    let dimension = event.level.dimension
    if (ticks1[dimension] === undefined) {
        ticks1[dimension] = 0
    }
    ticks1[dimension] += 1
    if (ticks1[dimension] != 10) return;
    ticks1[dimension] = 0
    if (create_blocks[dimension] === undefined) {
        create_blocks[dimension] = []
    }
    if (playerspos[dimension] === undefined) {
        playerspos[dimension] = {}
    }
    let [maxx, maxy, maxz, minx, miny, minz] = [null, null, null, null, null, null]
    event.level.players.forEach(player => {
        let { x, y, z } = player.onPos
        maxx = maxx === null ? x : Math.max(maxx, x)
        maxy = maxy === null ? y : Math.max(maxy, y)
        maxz = maxz === null ? z : Math.max(maxz, z)
        minx = minx === null ? x : Math.min(minx, x)
        miny = miny === null ? y : Math.min(miny, y)
        minz = minz === null ? z : Math.min(minz, z)
        let pos = [x - (x + 512) % 8, y - (y + 512) % 8, z - (z + 512) % 8]
        if (playerspos[dimension][player.UUID] === undefined || playerspos[dimension][player.UUID].toString() != pos.toString()) {
            Object.defineProperty(playerspos[dimension], player.UUID, {
                value: pos,
                writable: true
            });
            for (let i = pos[0] - 8; i <= pos[0] + 16; i++) {
                for (let j = Math.max(pos[1] - 8, -512); j <= pos[1] + 16; j++) {
                    for (let k = pos[2] - 8; k <= pos[2] + 16; k++) {
                        let block = event.level.getBlock(i, j, k)
                        if (block.id in StressRe && !create_blocks[dimension].some(item =>
                            item[0] === i && item[1] === j && item[2] === k
                        )) create_blocks[dimension].push([i, j, k]);
                    }
                }
            }
        }
    })
    if (maxx === null || maxy === null || maxz === null) return;
    create_blocks[dimension].forEach(block => {
        if (
            block[0] < minx - 16 || block[0] > maxx + 16 ||
            block[1] < miny - 16 || block[1] > maxy + 16 ||
            block[2] < minz - 16 || block[2] > maxz + 16 ||
            event.level.getBlockEntity(block) === null
        ) return;
        let Speed = Math.abs(event.level.getBlockEntity(block).serializeNBT().Speed)
        let Network = event.level.getBlockEntity(block).serializeNBT().Network
        let Stress = Network === undefined ? 0 : Network.Stress
        if (Speed * Stress > StressRe[event.level.getBlock(block).id][0] * 524288) {
            StressRe[event.level.getBlock(block).id][1].forEach(i => {
                new ItemEntity(event.level, block[0] + 0.5, block[1] + 0.5, block[2] + 0.5, i).spawn()
            })
            create_blocks[dimension].splice(create_blocks[dimension].indexOf(block), 1)
            event.level.getBlock(block).set('air')
        }
    })
})
BlockEvents.broken(event => {
    let dimension = event.level.dimension
    const { x, y, z } = event.block
    if (create_blocks[dimension].some(item =>
        item[0] == x && item[1] == y && item[2] == z
    )) create_blocks[dimension].splice(create_blocks[dimension].indexOf([x, y, z]), 1)
})
BlockEvents.placed(event => {
    let dimension = event.level.dimension
    let { block } = event
    const { x, y, z } = block
    if (block.id in StressRe) create_blocks[dimension].push([x, y, z]);
})