// priority: 0
// [IG-KINETIC] 注册"真正的"机械动力齿轮 / 传动轴。
//
// 做法：绕开 KubeJS 的 BlockBuilder，直接 new Create 自己的 CogWheelBlock / ShaftBlock，
//      让方块类型就是 Create 的动能方块 —— 应力、旋转、传动、扳手行为全部由 Create 负责。
//
// 注册必须走 mod 总线：
//   RegisterEvent 是 IModBusEvent，只能挂 KubeJS 的 ForgeModEvents 绑定；
//   挂 ForgeEvents（= MinecraftForge.EVENT_BUS 全局总线）监听器不会触发（实测）。
//   BuildCreativeModeTabContentsEvent 同样是 mod 总线事件。
//   （StartupEvents.registry(...).custom(name, javaObject) 不可用：方块抛
//    IllegalStateException: Registry is already frozen，物品则静默失败。）
//
// 必须补 validBlocks：
//   CogWheelBlock 的 BE 类型是 Create 的 BRACKETED_KINETIC（注册名 create:simple_kinetic），
//   齿轮与轴共用它，且它只声明了 Create 自己的方块。该类型的 isValid 全 jar 只有三个引用方：
//   BlockEntityType 自身 / BlockEntityRenderDispatcher（渲染）/ LevelChunk$BoundTickingBlockEntity（tick）。
//   不补的话齿轮会"存在但不转"。原集合不可变，故复制成 HashSet 后整体覆写字段。
//
// 应力影响：**故意不登记**。BlockStressValues.IMPACTS 存的是 DoubleSupplier，而 Rhino 不会对
//   Object 参数做 SAM 转换，塞 0.0 会在 Create 取用时炸 ClassCastException（实测崩过一次）。
//   未登记时 getImpact 取到 null，Create 按 0 处理 —— 正是齿轮/轴应有的"只传递不消耗"。
//
// 语法约束（实测，KubeJS 的 Rhino 对 const 的处理很特别）：
//   - const 只能放在**函数体最顶层**（每次调用是独立作用域；RegisterEvent 处理器被反复调用也没问题）；
//   - **循环体内用 const 会在第 2 次迭代抛 TypeError: redeclaration of var X**（本文件曾踩中）；
//   - **try 块内用 const 首次执行就抛**同样的错；
//   - `for (const x of jsArray)` 这种循环绑定是安全的（实测可用）；
//   - 因此：循环体与 try 块内一律用 let。
//   - 与 Java 返回值（如 getName()/toString()）比较统一用 ==。

;(function () {

    const NS = 'igtest'

    const $Properties        = Java.loadClass('net.minecraft.world.level.block.state.BlockBehaviour$Properties')
    const $SoundType         = Java.loadClass('net.minecraft.world.level.block.SoundType')
    const $RL                = Java.loadClass('net.minecraft.resources.ResourceLocation')
    const $ItemProperties    = Java.loadClass('net.minecraft.world.item.Item$Properties')
    const $BlockItem         = Java.loadClass('net.minecraft.world.item.BlockItem')
    const $CogWheelBlock     = Java.loadClass('com.simibubi.create.content.kinetics.simpleRelays.CogWheelBlock')
    const $CogwheelBlockItem = Java.loadClass('com.simibubi.create.content.kinetics.simpleRelays.CogwheelBlockItem')
    const $ShaftBlock        = Java.loadClass('com.simibubi.create.content.kinetics.simpleRelays.ShaftBlock')
    const $AllBlocks         = Java.loadClass('com.simibubi.create.AllBlocks')
    const $HashSet           = Java.loadClass('java.util.HashSet')

    const specs = []        // { name, cog, block, item }

    function makeProperties() {
        return $Properties.of().strength(2.0, 3.0).noOcclusion().sound($SoundType.WOOD)
    }

    function ensureInstances() {
        if (specs.length > 0) return
        specs.push({ name: 'test_cogwheel',       cog: true,  block: $CogWheelBlock.small(makeProperties()), item: null })
        specs.push({ name: 'test_large_cogwheel', cog: true,  block: $CogWheelBlock.large(makeProperties()), item: null })
        specs.push({ name: 'test_shaft',          cog: false, block: new $ShaftBlock(makeProperties()),      item: null })
        console.info('[IG-KINETIC] 已构造 ' + specs.length + ' 个 Create 方块实例')
    }

    function ensureItems() {
        for (const spec of specs) {
            if (spec.item != null) continue
            spec.item = spec.cog
                ? new $CogwheelBlockItem(spec.block, new $ItemProperties())
                : new $BlockItem(spec.block, new $ItemProperties())
        }
    }

    // 独立函数：给 Supplier 一个独立绑定，避免循环变量被闭包共享（Supplier 可能延迟求值）
    function registerOne(event, name, value) {
        event.register(event.getRegistryKey(), new $RL(NS, name), () => value)
    }

    // ================= 注册（mod 总线的 RegisterEvent）=================
    // ⚠️ 事件处理器内必须避免抛异常：一旦在注册事件里抛，Forge 会回滚整个注册表并直接崩溃
    //（实测踩过：roll back to VANILLA complete + 连带 Create 自己的注册一起失败）。
    // 所以这里只做注册，任何"可选"的额外动作都放到别的时机。

    ForgeModEvents.onEvent('net.minecraftforge.registries.RegisterEvent', event => {
        const regKey = event.getRegistryKey().location().toString()

        if (regKey == 'minecraft:block') {
            ensureInstances()
            for (const spec of specs) {
                registerOne(event, spec.name, spec.block)
                console.info('[IG-KINETIC] 注册方块 ' + NS + ':' + spec.name + ' -> ' + spec.block.getClass().getName())
            }
        }
        else if (regKey == 'minecraft:item') {
            ensureItems()
            for (const spec of specs) {
                registerOne(event, spec.name, spec.item)
                console.info('[IG-KINETIC] 注册物品 ' + NS + ':' + spec.name + ' -> ' + spec.item.getClass().getName())
            }
        }
    })

    // ================= 创造标签页 =================
    // 用 KubeJS 自己的 modifyCreativeTab：它内部挂在正确的总线上，并且与 KubeJS 对
    // CreativeModeTab 的 mixin（日志可见 CreativeModeTabMixin）兼容。
    // 教训：直接在原始 Forge 事件上 accept 不生效（物品不会出现），推测是 KubeJS 的 mixin
    // 会重建标签页内容、覆盖外部 accept 的结果。
    StartupEvents.modifyCreativeTab('minecraft:building_blocks', event => {
        for (const spec of specs) {
            let stack = Item.of(NS + ':' + spec.name)
            if (stack.isEmpty()) {
                console.warn('[IG-KINETIC] 跳过未注册的物品：' + NS + ':' + spec.name)
                continue
            }
            event.add(stack)
            console.info('[IG-KINETIC] 已加入创造标签页：' + stack)
        }
    })

    // ================= 注册后处理 + 自检 =================
    StartupEvents.postInit(event => {
        console.info('[IG-KINETIC] 应力影响：不登记（未登记即视为 0，与真正的齿轮/轴一致）')

        // 先在不抛异常的路径上定位 validBlocks 字段（查找放在 try 之外；循环体内只用 let）
        const beType = specs[0].block.getBlockEntityType()
        const createCogwheel = $AllBlocks.COGWHEEL.get()
        const fields = beType.getClass().getDeclaredFields()

        let targetField = null
        let currentSet = null
        for (let i = 0; i < fields.length; i++) {
            let field = fields[i]
            if (field.getType().getName() != 'java.util.Set') continue
            field.setAccessible(true)
            let value = field.get(beType)
            if (value != null && value.contains(createCogwheel)) {
                targetField = field
                currentSet = value
                break
            }
        }

        // 原集合不可变（add 抛 UnsupportedOperationException），复制成可变集合后整体覆写字段
        let mutable = null
        if (targetField == null) {
            console.warn('[IG-KINETIC] 未定位到 validBlocks 集合，补丁未应用（方块实体可能不 tick/不渲染）')
        } else {
            mutable = new $HashSet(currentSet)
            for (let i = 0; i < specs.length; i++) mutable.add(specs[i].block)

            // 唯一保留的 try：字段可能是 final（不同 Create 版本），写入失败时也要保留已注册的方块
            try {
                targetField.set(beType, mutable)
                console.info('[IG-KINETIC] validBlocks 补丁已应用：' + targetField.getName() + ' size=' + mutable.size())
            } catch (e) {
                console.error('[IG-KINETIC] validBlocks 覆写失败（字段可能为 final）：' + e)
            }
        }

        // 自检：直接查原版注册表确认注册结果（不放在 try 里，失败就该看到报错）
        const registries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
        const $RL2 = Java.loadClass('net.minecraft.resources.ResourceLocation')

        for (const spec of specs) {
            let id = new $RL2(NS, spec.name)
            let block = registries.BLOCK.get(id)
            let stack = Item.of(NS + ':' + spec.name)
            let state = block.defaultBlockState()
            // 齿轮用实例方法 isSmallCog()/isLargeCog()：静态的 ICogWheel.isSmallCog 同时有
            // BlockState / Block 两个重载，Rhino 会报重载歧义（实测）
            let cogInfo = spec.cog ? ('small=' + block.isSmallCog() + ',large=' + block.isLargeCog()) : '不适用（传动轴）'
            console.info('[IG-KINETIC] 自检 ' + id
                + ' | block存在=' + registries.BLOCK.containsKey(id)
                + ' | item=' + stack + ' | item空=' + stack.isEmpty()
                + ' | BE类型认可=' + block.getBlockEntityType().isValid(state)
                + ' | ICogWheel[' + cogInfo + ']')
        }
    })

    console.info('[IG-KINETIC] 启动脚本已加载')

})()
