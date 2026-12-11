// priority: 0
// [IG-PB] 放置/破坏循环方块实体（ClassJS + codeJSWithThis 示范）
// 依赖 import.js（T/J）。方块每 20 tick 在自身上方交替"放一块石头 / 拆掉它"。
//
// 方法要点（见 IG-TEST-NOTES 第 11 节）：
//  - 覆盖名不写死 SRG，用 srgOf() 按签名反查；
//  - 方法体用 codeJSWithThis()（JS 异常会冒出到调用方，不会静默失败）；
//  - 生成类的构造器要写全，含 BlockEntityType 参数。

const J_PB = {
    Blocks: Java.loadClass('net.minecraft.world.level.block.Blocks'),
};

// ==================== SRG 反查 ====================
function IG_pbSrgOf(cls, paramNames, retName) {
    let out = [];
    let ms = cls.getMethods();
    for (let k = 0; k < ms.length; k++) {
        let m = ms[k];
        let ps = m.getParameterTypes();
        if (ps.length != paramNames.length) continue;
        let ok = true;
        for (let j = 0; j < ps.length; j++) {
            if (ps[j].getName() != paramNames[j]) { ok = false; break; }
        }
        if (!ok) continue;
        if (m.getReturnType().getName() != retName) continue;
        out.push(m.getName());
    }
    return out;
}

let IG_PB_NEW_BE = null;   // EntityBlock#newBlockEntity 的运行时名
let IG_PB_TICK = null;     // BlockEntityTicker#tick 的运行时名
let IG_PB_GET_TICKER = null;

try {
    let loader = J_PB.Blocks.AIR.getClass().getClassLoader();
    let eBlock = loader.loadClass('net.minecraft.world.level.block.EntityBlock');
    let names = IG_pbSrgOf(eBlock, [T.BlockPos, T.BlockState], T.BlockEntity);
    if (names.length > 0) IG_PB_NEW_BE = names[0];
    let tn = IG_pbSrgOf(eBlock, [T.Level, T.BlockState, T.BlockEntityType], T.BlockEntityTicker);
    if (tn.length > 0) IG_PB_GET_TICKER = tn[0];
    let tk = loader.loadClass('net.minecraft.world.level.block.entity.BlockEntityTicker');
    let kn = IG_pbSrgOf(tk, [T.Level, T.BlockPos, T.BlockState, T.BlockEntity], T.void_);
    if (kn.length > 0) IG_PB_TICK = kn[0];
    console.info('[IG-PB] 反查 newBlockEntity=' + IG_PB_NEW_BE + ' getTicker=' + IG_PB_GET_TICKER + ' tick=' + IG_PB_TICK);
} catch (e) {
    console.error('[IG-PB] 反查失败: ' + e);
}

let IG_PB_BLOCK = null;
let IG_PB_BE_TYPE = null;
let IG_PB_ENTITY_CLASS = null;
let IG_PB_TICKER = null;

// ==================== 方块实体类 ====================
// 构造器：(BlockEntityType, BlockPos, BlockState)
(IG_PB_NEW_BE != null && IG_PB_TICK != null && IG_PB_GET_TICKER != null) && (function () {
    IG_PB_ENTITY_CLASS = ClassCreator.create('IGPlaceBreakEntity')
        .toPublic()
        .extending(T.BlockEntity)
        .createConstructor([T.BlockEntityType, T.BlockPos, T.BlockState])
        .toPublic()
        .parameterNames(['type', 'pos', 'state'])
        .code(b => {
            b.loadObject('this')
             .loadObject('type')
             .loadObject('pos')
             .loadObject('state')
             .invokeSpecial(T.BlockEntity, '<init>',
                 [T.BlockEntityType, T.BlockPos, T.BlockState], T.void_)
             .returnVoid();
        })
        .defineClass();
    console.info('[IG-PB] 方块实体类生成完成');

    // ==================== Ticker ====================
    IG_PB_TICKER = new (ClassCreator.create('IGPlaceBreakTicker')
        .toPublic()
        .implementing(T.BlockEntityTicker)
        .defaultConstructor()
        .createMethod(IG_PB_TICK, [T.Level, T.BlockPos, T.BlockState, T.BlockEntity], T.void_)
        .toPublic()
        .codeJSWithThis((self, level, pos, state, be) => {
            try {
                // 客户端判定必须用类名：Rhino 里 level.isClientSide 拿到的是字段包装对象，
                // 在 if 里恒为真、参与 + 运算还会 NPE（FieldAndMethods.getDefaultValue）。
                if (String(level.getClass().getName()).indexOf('ClientLevel') >= 0) return;
                // Level#getGameTime() 在回调里不可用（TypeError），时间走 levelData。
                if (level.getLevelData().getGameTime() % 20 != 0) return;
                let above = pos.above();
                let s = level.getBlockState(above);
                if (s.isAir()) {
                    level.setBlock(above, J_PB.Blocks.STONE.defaultBlockState(), 3);
                    console.info('[IG-PB] place stone above ' + above.toShortString());
                } else if (s.getBlock() == J_PB.Blocks.STONE) {
                    level.destroyBlock(above, false);
                    console.info('[IG-PB] break stone above ' + above.toShortString());
                } else {
                    console.info('[IG-PB] skip: above is ' + s.getBlock());
                }
            } catch (e) {
                console.error('[IG-PB] tick 异常: ' + e);
            }        })
        .defineClass())();
    console.info('[IG-PB] ticker 生成完成');
})();

// ==================== 方块类 ====================
let IG_PB_BLOCK_CLASS = null;
IG_PB_ENTITY_CLASS != null && (function () {
    IG_PB_BLOCK_CLASS = ClassCreator.create('IGPlaceBreakBlock')
        .toPublic()
        .extending(T.Block)
        .implementing(T.EntityBlock)
        .createConstructor([T.Properties])
        .toPublic()
        .parameterNames(['properties'])
        .code(b => {
            b.loadObject('this')
             .loadObject('properties')
             .invokeSpecial(T.Block, '<init>', [T.Properties], T.void_)
             .returnVoid();
        })
        .createMethod(IG_PB_NEW_BE, [T.BlockPos, T.BlockState], T.BlockEntity)
        .toPublic()
        .codeJSWithThis((self, pos, state) => new IG_PB_ENTITY_CLASS(IG_PB_BE_TYPE, pos, state))
        .createMethod(IG_PB_GET_TICKER, [T.Level, T.BlockState, T.BlockEntityType], T.BlockEntityTicker)
        .toPublic()
        .codeJSWithThis((self, level, state, type) => IG_PB_TICKER)
        .defineClass();
    console.info('[IG-PB] 方块类生成完成');
})();

// ==================== 注册 ====================
ForgeModEvents.onEvent('net.minecraftforge.registries.RegisterEvent', event => {
    const regKey = event.getRegistryKey().location().toString();
    const NS = 'igtest';

    if (regKey === 'minecraft:block') {
        if (IG_PB_BLOCK_CLASS == null) { console.error('[IG-PB] 方块类未就绪'); return; }
        IG_PB_BLOCK = new IG_PB_BLOCK_CLASS(
            J.Properties.of().strength(1.0, 1.0).requiresCorrectToolForDrops());
        event.register(event.getRegistryKey(),
            new J.ResourceLocation(NS, 'place_break_test'), () => IG_PB_BLOCK);
        console.info('[IG-PB] 方块注册 igtest:place_break_test');
    }
    else if (regKey === 'minecraft:item') {
        event.register(event.getRegistryKey(),
            new J.ResourceLocation(NS, 'place_break_test'),
            () => new J.BlockItem(IG_PB_BLOCK, new J.ItemProperties()));
    }
    else if (regKey === 'minecraft:block_entity_type') {
        if (IG_PB_BLOCK == null) { console.error('[IG-PB] 方块未就绪，BE 注册跳过'); return; }
        IG_PB_BE_TYPE = J.BlockEntityType.Builder
            .of((pos, state) => new IG_PB_ENTITY_CLASS(IG_PB_BE_TYPE, pos, state), IG_PB_BLOCK)
            .build(null);
        event.register(event.getRegistryKey(),
            new J.ResourceLocation(NS, 'place_break_test_block_entity'), () => IG_PB_BE_TYPE);
        console.info('[IG-PB] BE 类型注册');
    }
});
