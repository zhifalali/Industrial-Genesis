// priority: 0
// [IG-COG] 自定义小/大齿轮
// 依赖 import.js：T.Xxx / J.Xxx / MODID / runOnClientThread / registerFlywheelVisualFactory
//
// 思路：ClassCreator 生成 CogWheelBlock 子类（super(isLarge, properties)），
// 只覆盖 getBlockEntityClass / getBlockEntityType，把 BE 换成自己的类型；
// BE 用 Create 的 BracketedKineticBlockEntity（原版齿轮/传动轴共用 BRACKETED_KINETIC），
// 因此 2:1 传动、反向、支架、编码箱、大齿轮 3x3 传播全部沿用 Create 逻辑。

let IG_COG_SMALL_BLOCK = null;
let IG_COG_LARGE_BLOCK = null;
let IG_COG_SMALL_BE = null;
let IG_COG_LARGE_BE = null;

// ==================== 方块类 ====================
function IG_makeCogBlockClass(className, isLarge, getType) {
    return ClassCreator.create(className)
        .toPublic()
        .extending(T.CogWheelBlock)

        .createConstructor([T.Properties])
        .toPublic()
        .parameterNames(["properties"])
        .code(builder => {
            builder.loadObject("this")
                   .pushInt(isLarge ? 1 : 0)
                   .loadObject("properties")
                   .invokeSpecial(T.CogWheelBlock, "<init>", [T.boolean_, T.Properties], T.void_)
                   .returnVoid();
        })

        .createMethod("getBlockEntityClass", [], T.ClassType)
        .toPublic()
        .codeJSWithThis(() => J.BracketedKineticBlockEntity)

        .createMethod("getBlockEntityType", [], T.BlockEntityType)
        .toPublic()
        .codeJSWithThis(getType)

        .defineClass();
}

const IGCogSmallBlock = IG_makeCogBlockClass("IGCogSmallBlock", false, () => IG_COG_SMALL_BE);
const IGCogLargeBlock = IG_makeCogBlockClass("IGCogLargeBlock", true, () => IG_COG_LARGE_BE);

// ==================== 方块属性 ====================
function IG_cogProperties() {
    return J.Properties.of()
        .strength(0.5, 0.5)
        .noOcclusion()
        .sound(J.SoundType.WOOD);
}

// ==================== 注册 ====================
ForgeModEvents.onEvent('net.minecraftforge.registries.RegisterEvent', event => {
    const regKey = event.getRegistryKey().location().toString();

    if (regKey === 'minecraft:block') {
        IG_COG_SMALL_BLOCK = new IGCogSmallBlock(IG_cogProperties());
        event.register(event.getRegistryKey(),
            new J.ResourceLocation(MODID, 'small_cogwheel'), () => IG_COG_SMALL_BLOCK);

        IG_COG_LARGE_BLOCK = new IGCogLargeBlock(IG_cogProperties());
        event.register(event.getRegistryKey(),
            new J.ResourceLocation(MODID, 'large_cogwheel'), () => IG_COG_LARGE_BLOCK);
    }
    else if (regKey === 'minecraft:item') {
        event.register(event.getRegistryKey(),
            new J.ResourceLocation(MODID, 'small_cogwheel'),
            () => new J.CogwheelBlockItem(IG_COG_SMALL_BLOCK, new J.ItemProperties()));

        event.register(event.getRegistryKey(),
            new J.ResourceLocation(MODID, 'large_cogwheel'),
            () => new J.CogwheelBlockItem(IG_COG_LARGE_BLOCK, new J.ItemProperties()));
    }
    else if (regKey === 'minecraft:block_entity_type') {
        if (IG_COG_SMALL_BLOCK == null || IG_COG_LARGE_BLOCK == null) {
            console.error('[IG-COG] 方块实例未就绪，BE 类型注册跳过');
            return;
        }

        IG_COG_SMALL_BE = J.BlockEntityType.Builder
            .of(
                (pos, state) => new J.BracketedKineticBlockEntity(IG_COG_SMALL_BE, pos, state),
                IG_COG_SMALL_BLOCK
            )
            .build(null);
        event.register(event.getRegistryKey(),
            new J.ResourceLocation(MODID, 'small_cogwheel_block_entity'), () => IG_COG_SMALL_BE);

        IG_COG_LARGE_BE = J.BlockEntityType.Builder
            .of(
                (pos, state) => new J.BracketedKineticBlockEntity(IG_COG_LARGE_BE, pos, state),
                IG_COG_LARGE_BLOCK
            )
            .build(null);
        event.register(event.getRegistryKey(),
            new J.ResourceLocation(MODID, 'large_cogwheel_block_entity'), () => IG_COG_LARGE_BE);
    }
});

// ==================== Flywheel 视觉注册 ====================
ForgeModEvents.onEvent('net.minecraftforge.fml.event.lifecycle.FMLClientSetupEvent', event => {
    runOnClientThread(event, () => {
        if (IG_COG_SMALL_BE == null || IG_COG_LARGE_BE == null) {
            console.warn('[IG-COG] BE 类型未就绪，视觉注册跳过');
            return;
        }
        let ok = 0;
        if (registerFlywheelVisualFactory(IG_COG_SMALL_BE,
            (ctx, be, pt) => J.BracketedKineticBlockEntityVisual.create(ctx, be, pt))) ok++;
        if (registerFlywheelVisualFactory(IG_COG_LARGE_BE,
            (ctx, be, pt) => J.BracketedKineticBlockEntityVisual.create(ctx, be, pt))) ok++;
        console.info('[IG-COG] 视觉注册 ' + ok + '/2');
    });
});
