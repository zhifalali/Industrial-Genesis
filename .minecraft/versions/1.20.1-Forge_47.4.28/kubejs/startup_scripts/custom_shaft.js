// priority: 0
// [IG-SHAFT] 自定义传动轴
// 依赖 import.js：T.Xxx / J.Xxx / MODID / runOnClientThread / registerFlywheelVisual



let MY_BE_TYPE = null;

// ==================== BlockEntity ====================
const CustomShaftBlockEntity = ClassCreator.create("CustomShaftBlockEntity")
    .toPublic()
    .extending(T.KineticBlockEntity)
    .createConstructor([T.BlockEntityType, T.BlockPos, T.BlockState])
    .toPublic()
    .parameterNames(["type", "pos", "state"])
    .code(builder => {
        builder.loadObject("this")
               .loadObject("type")
               .loadObject("pos")
               .loadObject("state")
               .invokeSpecial(T.KineticBlockEntity, "<init>",
                   [T.BlockEntityType, T.BlockPos, T.BlockState], T.void_)
               .returnVoid();
    })
    .defineClass();

// ==================== Block ====================
const CustomShaftBlock = ClassCreator.create("CustomShaftBlock")
    .toPublic()
    .extending(T.AbstractShaftBlock)
    .implementing(T.EncasableBlock)

    .createConstructor([T.Properties])
    .toPublic()
    .parameterNames(["properties"])
    .code(builder => {
        builder.loadObject("this")
               .loadObject("properties")
               .invokeSpecial(T.AbstractShaftBlock, "<init>", [T.Properties], T.void_)
               .returnVoid();
    })

    .createMethod("getBlockEntityClass", [], T.ClassType)
    .toPublic()
    .codeJSWithThis(() => CustomShaftBlockEntity)

    .createMethod("getBlockEntityType", [], T.BlockEntityType)
    .toPublic()
    .codeJSWithThis(() => MY_BE_TYPE)

    .createMethod("getShape",
        [T.BlockState, T.BlockGetter, T.BlockPos, T.CollisionContext],
        T.VoxelShape)
    .toPublic()
    .codeJSWithThis((thisObj, state, world, pos, context) =>
        J.AllShapes.SIX_VOXEL_POLE.get(state.getValue(J.BlockStateProperties.AXIS))
    )

    .createMethod("getParticleTargetRadius", [], T.float_)
    .toPublic()
    .codeJSWithThis(() => 0.35)

    .createMethod("getParticleInitialRadius", [], T.float_)
    .toPublic()
    .codeJSWithThis(() => 0.125)

    .createMethod("playEncaseSound", [T.Level, T.BlockPos], T.void_)
    .toPublic()
    .codeJSWithThis((thisObj, level, pos) => {})

    .createMethod("tryEncase",
        [T.BlockState, T.Level, T.BlockPos, T.ItemStack,
         T.Player, T.InteractionHand, T.BlockHitResult],
        T.InteractionResult)
    .toPublic()
    .codeJSWithThis(() => J.InteractionResult.PASS)

    .defineClass();

// ==================== 注册 ====================
let shaftBlockInstance = null;

ForgeModEvents.onEvent('net.minecraftforge.registries.RegisterEvent', event => {
    const regKey = event.getRegistryKey().location().toString();

    if (regKey === 'minecraft:block') {
        shaftBlockInstance = new CustomShaftBlock(
            J.Properties.of().strength(2.0, 3.0).noOcclusion().sound(J.SoundType.WOOD)
        );
        event.register(event.getRegistryKey(),
            new J.ResourceLocation(MODID, 'custom_shaft'), () => shaftBlockInstance);
    }
    else if (regKey === 'minecraft:item') {
        event.register(event.getRegistryKey(),
            new J.ResourceLocation(MODID, 'custom_shaft'),
            () => new J.BlockItem(shaftBlockInstance, new J.ItemProperties()));
    }
    else if (regKey === 'minecraft:block_entity_type') {
        MY_BE_TYPE = J.BlockEntityType.Builder
            .of(
                (pos, state) => new CustomShaftBlockEntity(MY_BE_TYPE, pos, state),
                shaftBlockInstance
            )
            .build(null);
        event.register(event.getRegistryKey(),
            new J.ResourceLocation(MODID, 'custom_shaft_block_entity'),
            () => MY_BE_TYPE);
    }
});

// ==================== 创造标签页 ====================
StartupEvents.registry('creative_mode_tab', event => {
    event.create('industrial_genesis:main')
        .icon(() => 'industrial_genesis:custom_shaft')
        .displayName(Text.translatable('item_group.industrial_genesis.main'))
        .content(() => [
            'industrial_genesis:custom_shaft',
            'industrial_genesis:small_cogwheel',
            'industrial_genesis:large_cogwheel'
        ]);
});

// ==================== Flywheel 视觉注册 ====================
ForgeModEvents.onEvent('net.minecraftforge.fml.event.lifecycle.FMLClientSetupEvent', event => {
    runOnClientThread(event, () => {
        if (MY_BE_TYPE == null) {
            console.warn('[IG-SHAFT] MY_BE_TYPE 未就绪');
            return;
        }
        if (registerFlywheelVisual(MY_BE_TYPE, J.AllPartialModels.SHAFT)) {
            console.info('[IG-SHAFT] 视觉注册成功');
        } else {
            console.error('[IG-SHAFT] 视觉注册失败');
        }
    });
});