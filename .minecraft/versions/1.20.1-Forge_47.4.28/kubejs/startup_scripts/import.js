// priority: 1000
// [IG-IMPORT] 所有 Java 类调用集中处。
// T.Xxx = 类型字符串（用于 ClassCreator 元数据）
// J.Xxx = 真实类对象（用于 JS 内调用静态成员 / new / JavaAdapter 等）

// ==================== T：类型字符串常量 ====================
const T = {
    // 基础类型
    void_:               "void",
    boolean_:            "boolean",
    int_:                "int",
    float_:              "float",
    ClassType:           "java.lang.Class",

    // Minecraft 类型
    Properties:          "net.minecraft.world.level.block.state.BlockBehaviour$Properties",
    BlockPos:            "net.minecraft.core.BlockPos",
    BlockState:          "net.minecraft.world.level.block.state.BlockState",
    BlockGetter:         "net.minecraft.world.level.BlockGetter",
    CollisionContext:    "net.minecraft.world.phys.shapes.CollisionContext",
    VoxelShape:          "net.minecraft.world.phys.shapes.VoxelShape",
    Level:               "net.minecraft.world.level.Level",
    LevelReader:         "net.minecraft.world.level.LevelReader",
    Direction:           "net.minecraft.core.Direction",
    Axis:                "net.minecraft.core.Direction$Axis",
    ItemStack:           "net.minecraft.world.item.ItemStack",
    Player:              "net.minecraft.world.entity.player.Player",
    InteractionHand:     "net.minecraft.world.InteractionHand",
    BlockHitResult:      "net.minecraft.world.phys.BlockHitResult",
    InteractionResult:   "net.minecraft.world.InteractionResult",
    BlockEntityType:     "net.minecraft.world.level.block.entity.BlockEntityType",
    BlockEntity:         "net.minecraft.world.level.block.entity.BlockEntity",
    BlockEntityTicker:   "net.minecraft.world.level.block.entity.BlockEntityTicker",
    Block:               "net.minecraft.world.level.block.Block",
    EntityBlock:         "net.minecraft.world.level.block.EntityBlock",
    StateDefinitionBuilder: "net.minecraft.world.level.block.state.StateDefinition$Builder",

    // Create 类型
    AbstractShaftBlock:  "com.simibubi.create.content.kinetics.simpleRelays.AbstractShaftBlock",
    KineticBlockEntity:  "com.simibubi.create.content.kinetics.base.KineticBlockEntity",
    EncasableBlock:      "com.simibubi.create.content.decoration.encasing.EncasableBlock",
    CogWheelBlock:            "com.simibubi.create.content.kinetics.simpleRelays.CogWheelBlock",
    SimpleKineticBlockEntity: "com.simibubi.create.content.kinetics.simpleRelays.SimpleKineticBlockEntity",
    BracketedKineticBlockEntity: "com.simibubi.create.content.kinetics.simpleRelays.BracketedKineticBlockEntity",
    CogwheelBlockItem:        "com.simibubi.create.content.kinetics.simpleRelays.CogwheelBlockItem",
    ICogWheel:                "com.simibubi.create.content.kinetics.simpleRelays.ICogWheel",
};

// ==================== J：真实类对象 ====================
const J = {
    // Minecraft 基础
    Block:                 Java.loadClass("net.minecraft.world.level.block.Block"),
    SoundType:             Java.loadClass("net.minecraft.world.level.block.SoundType"),
    Properties:            Java.loadClass("net.minecraft.world.level.block.state.BlockBehaviour$Properties"),
    ItemProperties:        Java.loadClass("net.minecraft.world.item.Item$Properties"),
    BlockItem:             Java.loadClass("net.minecraft.world.item.BlockItem"),
    BooleanProperty:       Java.loadClass("net.minecraft.world.level.block.state.properties.BooleanProperty"),
    BlockStateProperties:  Java.loadClass("net.minecraft.world.level.block.state.properties.BlockStateProperties"),
    InteractionResult:     Java.loadClass("net.minecraft.world.InteractionResult"),
    BlockEntityType:       Java.loadClass("net.minecraft.world.level.block.entity.BlockEntityType"),
    BlockEntityTicker:     Java.loadClass("net.minecraft.world.level.block.entity.BlockEntityTicker"),
    ResourceLocation:      Java.loadClass("net.minecraft.resources.ResourceLocation"),
    Direction:             Java.loadClass("net.minecraft.core.Direction"),
    Axis:                  Java.loadClass("net.minecraft.core.Direction$Axis"),
    FluidTags:             Java.loadClass("net.minecraft.tags.FluidTags"),

    // Create / Catnip
    AllShapes:                 Java.loadClass("com.simibubi.create.AllShapes"),
    AllPartialModels:          Java.loadClass("com.simibubi.create.AllPartialModels"),
    SingleAxisRotatingVisual:  Java.loadClass("com.simibubi.create.content.kinetics.base.SingleAxisRotatingVisual"),
    CogWheelBlock:             Java.loadClass("com.simibubi.create.content.kinetics.simpleRelays.CogWheelBlock"),
    SimpleKineticBlockEntity:  Java.loadClass("com.simibubi.create.content.kinetics.simpleRelays.SimpleKineticBlockEntity"),
    BracketedKineticBlockEntity: Java.loadClass("com.simibubi.create.content.kinetics.simpleRelays.BracketedKineticBlockEntity"),
    CogwheelBlockItem:         Java.loadClass("com.simibubi.create.content.kinetics.simpleRelays.CogwheelBlockItem"),
    ICogWheel:                 Java.loadClass("com.simibubi.create.content.kinetics.simpleRelays.ICogWheel"),
    BracketedKineticBlockEntityVisual: Java.loadClass("com.simibubi.create.content.kinetics.simpleRelays.BracketedKineticBlockEntityVisual"),

    // Flywheel
    SimpleBlockEntityVisualizer: Java.loadClass("dev.engine_room.flywheel.lib.visualization.SimpleBlockEntityVisualizer"),
    Models:                      Java.loadClass("dev.engine_room.flywheel.lib.model.Models"),
    FlwApiLink:                  Java.loadClass("dev.engine_room.flywheel.api.internal.FlwApiLink"),

    // Java
    Runnable:              Java.loadClass("java.lang.Runnable"),
};

// ==================== 模组 ID ====================
const MODID = 'industrial_genesis';

// ==================== 辅助函数 ====================

/**
 * 在 FMLClientSetupEvent 主线程上执行任务。
 * 显式构造 Runnable，解决 event.enqueueWork 的重载歧义。
 */
function runOnClientThread(event, task) {
    const runnable = new JavaAdapter(J.Runnable, { run: () => task() });
    event.enqueueWork(runnable);
}

/**
 * 给 BlockEntityType 注册 Flywheel 视觉（自定义工厂版）。
 * @param beType  目标 BlockEntityType
 * @param factory (ctx, be, pt) => BlockEntityVisual
 * @returns 是否成功注册
 */
function registerFlywheelVisualFactory(beType, factory) {
    if (beType == null) {
        console.warn('[IG-IMPORT] registerFlywheelVisualFactory: beType 为 null');
        return false;
    }
    const visual = J.SimpleBlockEntityVisualizer.builder(beType)
        .factory(factory)
        .skipVanillaRender(be => true)
        .apply();

    const link = J.FlwApiLink.INSTANCE;
    if (link == null) {
        console.warn('[IG-IMPORT] FlwApiLink.INSTANCE 为 null');
        return false;
    }
    const methods = link.getClass().getMethods();
    let mSet = null;
    for (let i = 0; i < methods.length; i++) {
        let m = methods[i];
        let ptypes = m.getParameterTypes();
        if (m.getName() == 'setVisualizer' && ptypes.length == 2
            && ptypes[0].getName()
                == 'net.minecraft.world.level.block.entity.BlockEntityType') {
            mSet = m;
            break;
        }
    }
    if (mSet == null) {
        console.error('[IG-IMPORT] 未定位到 FlwApiLink.setVisualizer');
        return false;
    }
    mSet.invoke(link, beType, visual);
    return true;
}

/**
 * 给 BlockEntityType 注册 Flywheel 视觉（单轴旋转偏模版）。
 * @param beType       目标 BlockEntityType（必须是 KineticBlockEntity 子类对应的类型）
 * @param partialModel 旋转模型（如 J.AllPartialModels.SHAFT）
 * @returns 是否成功注册
 */
function registerFlywheelVisual(beType, partialModel) {
    return registerFlywheelVisualFactory(beType, (ctx, be, pt) =>
        new J.SingleAxisRotatingVisual(ctx, be, pt, J.Models.partial(partialModel)));
}

console.info('[IG-IMPORT] 所有 Java 类与辅助函数已加载');