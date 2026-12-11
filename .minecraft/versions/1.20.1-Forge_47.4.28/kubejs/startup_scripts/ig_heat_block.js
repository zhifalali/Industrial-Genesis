// priority: 0
// [IG-HEAT] 自定义热源方块 —— 全部走 KubeJS 原生注册器（block + block_entity_type）
// 依赖 import.js：J.Xxx
//
// 状态权威来源 = BlockEntityJS 的 NBT 数据（public CompoundTag data）
//   每 5 tick 扫六邻居：有岩浆 => data.active = true，否则 false（只在值变化时写）
//   data 由 KubeJS 自动落盘：saveAdditional 写 tag."data"，load 读回 tag."data"
//   /data get block <pos> 就能看到 { id, x, y, z, data: { active: false } }
//   blockstate active 只作镜像（F3 / /execute if block 可见），不是判定依据
//
// 实测 API（KubeJS 2001.6.5-build.26，jar 反查）：
//   BlockEntityJS.data: public CompoundTag
//   m_183515_ (saveAdditional): tag.put("data", data)
//   m_142466_ (load):           data = tag.getCompound("data")
//   m_5995_  (getUpdateTag):    仅 info.sync 为真时把 data 放进包 -> beInfo.enableSync()
//   initialData(tag):           构造时 data = tag.copy()（每个方块独立副本）
//   BlockContainerJS.getEntityData() = BlockEntity.saveWithFullMetadata()
//
// 为什么用 KubeJS 原生这套（而不是 ClassCreator + JavaAdapter）：
//   1.20.1 里 BlockEntityTicker 的运行时方法名是 m_155252_，用 Rhino 的 JavaAdapter 按 "tick"
//   造出来的 ticker 是**空壳**（getTicker 非 null、手动调用也毫无反应）。
//   KubeJS 自己的 ticker（dev.latvian.mods.kubejs.block.entity.BlockEntityJSTicker）在 Java 侧
//   正确实现了 m_155252_，所以 .serverTick(frequency, offset, callback) 是可靠的。

const IG_ACTIVE_PROP = J.BooleanProperty.create('active');
const IG_JBool = Java.loadClass('java.lang.Boolean');
const IG_LavaBlock = Java.loadClass('net.minecraft.world.level.block.Blocks').LAVA;
const IG_CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag');

// 注意：`level.isClientSide` 在 Rhino 里解析不出来（拿到 undefined），别拿它做判断。
// 服务端/客户端的区分交给 BlockEntityInfo.serverTick(...)。

function IG_initialData() {
    let tag = new IG_CompoundTag();
    tag.putBoolean('active', false);
    return tag;
}

// 每 5 tick 跑一次（仅服务端）：六个邻居里有岩浆方块 => data.active = true
// 用 bejs.getBlock() 拿 KubeJS 的 BlockContainerJS（位置/世界/状态都由它封装），
// 不要直接用 bejs.worldPosition —— 实测那样读到的是 air（位置没映射对）。
function IG_heatTick(bejs) {
    try {
        let b = bejs.getBlock();
        let level = b.getLevel();
        if (level == null) return;

        let pos = b.getPos();
        let st = b.getBlockState();
        // 属性实例从 stateDefinition 按名字取，避免拿 JS 侧包装对象当 HashMap 键
        let prop = st.getBlock().getStateDefinition().getProperty('active');
        if (prop == null) return;

        let hasLava = false;
        let dirs = J.Direction.values();
        for (let i = 0; i < dirs.length; i++) {
            if (level.getBlockState(pos.relative(dirs[i])).getBlock() == IG_LavaBlock) {
                hasLava = true;
                break;
            }
        }

        // 只在值真的变了才写，避免每 5 tick 标脏存档、刷方块更新包
        if (bejs.data.getBoolean('active') != hasLava) {
            bejs.data.putBoolean('active', hasLava);
            bejs.sync();   // save()（blockEntityChanged 标脏存档）+ ClientboundBlockEntityDataPacket
            // blockstate 镜像，方便 F3 / /execute if block 观察
            b.setBlockState(st.setValue(prop, IG_JBool.valueOf(hasLava)), 3);
            console.info('[IG-HEAT] ' + pos + ' NBT active -> ' + hasLava);
        }
    } catch (e) {
        console.error('[IG-HEAT] ticker 出错: ' + e);
    }
}

StartupEvents.registry('block', event => {
    event.create('industrial_genesis:ig_heat_block', 'basic')
        .hardness(3.0)
        .resistance(6.0)
        .soundType(J.SoundType.METAL)
        .textureAll('minecraft:block/deepslate_tiles')
        .property(IG_ACTIVE_PROP)
        // 默认状态 false：与 BE 初始 NBT 一致，放下瞬间 F3 也不会显示成 true
        .defaultState(state => state.set(IG_ACTIVE_PROP, false))
        .blockEntity(beInfo => {
            // 客户端也要拿到 data（enableSync 决定 getUpdateTag 是否带 data）
            beInfo.enableSync();
            // 每个方块自己的初始数据（构造时 copy，不会共享同一份 tag）
            beInfo.initialData(IG_initialData());
            // 参数: frequency=5 tick, offset=0（只服务端跑）
            beInfo.serverTick(5, 0, bejs => IG_heatTick(bejs));
        })
});

// ==================== 创造标签页 ====================
StartupEvents.registry('creative_mode_tab', event => {
    event.create('industrial_genesis:heat_tab')
        .icon(() => 'industrial_genesis:ig_heat_block')
        .displayName(Text.translatable('item_group.industrial_genesis.heat_tab'))
        .content(() => ['industrial_genesis:ig_heat_block']);
});
