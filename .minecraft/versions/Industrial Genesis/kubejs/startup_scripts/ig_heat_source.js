// priority: 0
// [IG-HEAT-SOURCE] 把 ig_heat_block 注册成 Create 热源。
//
// 供能判定读方块的 **BlockEntity NBT**：data.active（由 ig_heat_block 的 ticker 每 5 tick 维护）。
// 不再有 "现算邻居岩浆" 的第二份逻辑 —— 判定源只有一个：方块实体数据。
//
// 谓词必须返回**原生 boolean**：以前 `return state.getValue(...)` 把装箱 java.lang.Boolean 交出去，
// Rhino 的 InterfaceAdapter 会抛 `Cannot convert true to boolean`，让 Create 搅拌盆匹配配方时崩服。

let IG_SRC_logs = 0;
let IG_SRC_errLogs = 0;

function IG_readActiveNbt(level, pos) {
    let be = level.getBlockEntity(pos);
    if (be == null) return false;
    try {
        // saveWithFullMetadata 就是 /data get block 读的那份 NBT（含 data 子标签）
        return be.saveWithFullMetadata().getCompound('data').getBoolean('active') === true;
    } catch (e1) {
        try {
            // 退路：getUpdateTag（需 enableSync；只带 data，不带 id/坐标）
            return be.getUpdateTag().getCompound('data').getBoolean('active') === true;
        } catch (e2) {
            if (IG_SRC_errLogs < 1) {
                IG_SRC_errLogs = IG_SRC_errLogs + 1;
                console.error('[IG-HEAT] 读 NBT 失败 pos=' + pos + ' : ' + e2);
            }
            return false;
        }
    }
}

CreateHeatJS.registerHeatEvent(event => {
    event.registerHeat("IG_HEAT", builder => builder
        .color(0xFF4500)
        .addHeatSourceIf((level, pos) => {
            let active = IG_readActiveNbt(level, pos);
            if (IG_SRC_logs < 1) {
                IG_SRC_logs = IG_SRC_logs + 1;
                console.info('[IG-HEAT] 热源判定 pos=' + pos + ' NBT active=' + active);
            }
            return active;
        },
        "industrial_genesis:ig_heat_block",
        Text.translatable("tip.industrial_genesis.ig_heat_block.needs_lava"))
        .satisfies("HEATED")
    )
})
