// priority: 0
// [IG-VISUAL] 修正自定义动能方块的渲染（客户端脚本 + tick 延迟重试）。
//
// 为什么需要这段代码：
//   1) 静止的重叠模型 —— Flywheel 用视觉化器的 skipVanillaRender 判定是否跳过方块自身的静态模型，
//      该判定只认 Create 自己的方块；而 Create 的 BracketedKineticBlockModel 只在虚拟世界
//      （Ponder/蓝图）里画静态模型，真实世界交给 Flywheel。我们的方块没有那层包装器，
//      静态模型会照常渲染 → 与旋转部件重叠。
//      （静态模型另外已清空，见 kubejs/assets/igtest/models/block/*.json，两者配合才是完整修正。）
//   2) 小齿轮只有轴在转 —— Create 的视觉工厂里有硬编码身份判断：
//        if (ICogWheel.isLargeCog(state)) return new LargeCogVisual(...);
//        Model model = AllBlocks.COGWHEEL.is(state.getBlock())
//                ? Models.partial(AllPartialModels.COGWHEEL)
//                : Models.partial(AllPartialModels.SHAFT);   // ← 我们的方块落到这里，被画成一根轴
//      大齿轮走 LargeCogVisual（不做身份判断），所以只有小齿轮画错。
//
// 做法：替换 BRACKETED_KINETIC（我们的方块与 Create 轴/齿轮共用的 BE 类型）的视觉化器，
//      只对"我们的方块"特殊处理，其余原样交回 Create：
//        igtest:test_cogwheel       -> SingleAxisRotatingVisual + AllPartialModels.COGWHEEL
//        igtest:test_shaft          -> SingleAxisRotatingVisual + AllPartialModels.SHAFT
//        igtest:test_large_cogwheel -> 交回 Create（LargeCogVisual 本就正确）
//        其它（Create 原版轴/齿轮等）  -> 交回 Create 的 createVisual 与 skipVanillaRender
//
// 时机与脚本类型（实测教训）：
//   ForgeModEvents 只在 STARTUP 脚本存在；ClientEvents.init 必须写在 STARTUP，
//   而 ClientEvents.tick 必须写在 CLIENT（"valid script types: [CLIENT]"），两者互斥。
//   且脚本加载时 Create 的 registrate 条目还不存在（"Registry entry not present: create:simple_kinetic"），
//   Create 的视觉化器也还没注册。所以逻辑放客户端脚本，在 tick 里轮询就绪后再安装。
//
// 反射（实测）：FlwApiLink 同时有 getVisualizer(BlockEntityType)/(EntityType)，Rhino 报重载歧义；
//   Java.loadClass(...).getMethod(...) 也不行（Rhino 把它当成该类的静态成员去找）。
//   故从实例取 java.lang.Class，再扫描 getMethods() 按"方法名 + 参数个数 + 首参类型名"匹配。
//
// 语法约束（实测，见注册脚本同名说明）：
//   const 只能放函数体最顶层；**循环体与 try 块内一律用 let**（循环体内 const 第 2 次迭代会抛
//   TypeError: redeclaration of var X）；与 Java 返回值比较统一用 ==。

;(function () {

    const NS = 'igtest'
    const MY_GEAR = NS + ':test_cogwheel'
    const MY_LARGE = NS + ':test_large_cogwheel'
    const MY_SHAFT = NS + ':test_shaft'

    const BET_PARAM = 'net.minecraft.world.level.block.entity.BlockEntityType'

    let installed = false
    let attempts = 0

    function blockIdOf(be) {
        const registries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
        return registries.BLOCK.getKey(be.getBlockState().getBlock()).toString()
    }

    // 用注册表查询判断 Create 的 BE 类型是否已就绪 —— 不靠抛异常来判断"还没注册好"
    function beTypeReady() {
        const registries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
        const $RL = Java.loadClass('net.minecraft.resources.ResourceLocation')
        return registries.BLOCK_ENTITY_TYPE.containsKey(new $RL('create', 'simple_kinetic'))
    }

    function makeFactory(R) {
        return (ctx, be, partialTick) => {
            const id = blockIdOf(be)
            if (id == MY_GEAR) {
                return new R.SingleAxisRotatingVisual(ctx, be, partialTick, R.Models.partial(R.AllPartialModels.COGWHEEL))
            }
            if (id == MY_SHAFT) {
                return new R.SingleAxisRotatingVisual(ctx, be, partialTick, R.Models.partial(R.AllPartialModels.SHAFT))
            }
            return R.BracketedKineticBlockEntityVisual.create(ctx, be, partialTick)
        }
    }

    function makeSkipPredicate(original) {
        return be => {
            const id = blockIdOf(be)
            if (id == MY_GEAR || id == MY_LARGE || id == MY_SHAFT) return true   // 我们的方块交给视觉，隐藏静态模型
            return original.skipVanillaRender(be)
        }
    }

    function install() {
        if (!beTypeReady()) return false        // 还没注册好，下个 tick 再试

        const link = Java.loadClass('dev.engine_room.flywheel.api.internal.FlwApiLink').INSTANCE
        if (link == null) return false

        // 扫描 FlwApiLink 的方法（循环体内只用 let）
        const methods = link.getClass().getMethods()
        let mGet = null
        let mSet = null
        for (let i = 0; i < methods.length; i++) {
            let m = methods[i]
            let ptypes = m.getParameterTypes()
            if (m.getName() == 'getVisualizer' && ptypes.length == 1 && ptypes[0].getName() == BET_PARAM) {
                mGet = m
            } else if (m.getName() == 'setVisualizer' && ptypes.length == 2 && ptypes[0].getName() == BET_PARAM) {
                mSet = m
            }
        }
        if (mGet == null || mSet == null) {
            console.error('[IG-VISUAL] 未定位到 getVisualizer/setVisualizer(BlockEntityType)，放弃接管')
            installed = true
            return true
        }

        const type = Java.loadClass('com.simibubi.create.AllBlockEntityTypes').BRACKETED_KINETIC.get()
        const original = mGet.invoke(link, type)
        if (original == null) return false      // Create 的视觉化器还没注册，下个 tick 再试

        const R = {
            SimpleBlockEntityVisualizer: Java.loadClass('dev.engine_room.flywheel.lib.visualization.SimpleBlockEntityVisualizer'),
            SingleAxisRotatingVisual: Java.loadClass('com.simibubi.create.content.kinetics.base.SingleAxisRotatingVisual'),
            BracketedKineticBlockEntityVisual: Java.loadClass('com.simibubi.create.content.kinetics.simpleRelays.BracketedKineticBlockEntityVisual'),
            AllPartialModels: Java.loadClass('com.simibubi.create.AllPartialModels'),
            Models: Java.loadClass('dev.engine_room.flywheel.lib.model.Models'),
        }

        const visual = R.SimpleBlockEntityVisualizer.builder(type)
            .factory(makeFactory(R))
            .skipVanillaRender(makeSkipPredicate(original))
            .apply()

        mSet.invoke(link, type, visual)
        installed = true
        console.info('[IG-VISUAL] 已接管 BRACKETED_KINETIC 视觉（第 ' + attempts + ' 次尝试）：'
            + MY_GEAR + ' 用 COGWHEEL 模型，' + MY_SHAFT + ' 用 SHAFT 模型，其余交回 Create'
            + '（原始视觉化器=' + original.getClass().getName() + '）')
        return true
    }

    ClientEvents.tick(event => {
        if (installed) return
        attempts++
        if (attempts > 1300) {
            console.error('[IG-VISUAL] 重试超时（约 65 秒），未接管视觉')
            installed = true
            return
        }
        // 前 60 tick 每帧试，之后每 20 tick 试一次
        if (attempts > 60 && attempts % 20 != 0) return
        install()
    })

    console.info('[IG-VISUAL] 客户端脚本已加载，将在客户端 tick 中延迟接管视觉')

    // ================= 让方块自身的模型与 Create 完全一致（真实世界不画、虚拟世界照画）=================
    // Create 给 shaft/cogwheel 登记的 BracketedKineticBlockModel 会检查 VirtualRenderHelper.isVirtual：
    //   真实世界不画静态模型（交给 Flywheel 视觉），虚拟世界（Ponder 场景 / 蓝图预览）里正常画。
    // 先前用"清空模型"消除重叠，代价是虚拟世界也不显示；这里改用与 Create 一致的做法。
    //
    // 为什么放在这个客户端脚本里（实测时间线）：
    //   01:02:57 客户端脚本加载  ← 在这里登记
    //   01:03:05 首次资源加载（模型就在此刻烘焙）→ 包装器被调用
    //   01:03:33 FMLClientSetupEvent ← 放这里就太晚，包装器不会生效（实测无日志）
    //   注册事件期间登记也不行：那里抛异常会让 Forge 回滚整个注册表并崩溃（实测踩过）。
    //   客户端脚本本身只在客户端加载，时机又足够早，是最合适的位置。
    //
    // 注意：CustomBlockModels.register 是实例方法，实例经 CreateClient.MODEL_SWAPPER（public static）取。
    // 包装器里打了一行日志（每块仅一次）——日志出现即说明 key 匹配、包装器真的生效。
    // 这段放在文件末尾：万一它失败，上面的视觉接管已经注册好了，不受影响。
    const loggedWrappers = []
    function makeModelWrapper(name) {
        const $BracketedKineticBlockModel = Java.loadClass('com.simibubi.create.content.kinetics.simpleRelays.BracketedKineticBlockModel')
        return baked => {
            if (loggedWrappers.indexOf(name) < 0) {
                loggedWrappers.push(name)
                console.info('[IG-VISUAL] BracketedKineticBlockModel 包装器已生效：' + name)
            }
            return new $BracketedKineticBlockModel(baked)
        }
    }

    const swapper = Java.loadClass('com.simibubi.create.CreateClient').MODEL_SWAPPER
    const customBlockModels = swapper.getCustomBlockModels()
    const $RL = Java.loadClass('net.minecraft.resources.ResourceLocation')
    const myBlocks = [MY_GEAR, MY_LARGE, MY_SHAFT]

    for (const blockId of myBlocks) {
        let path = blockId.substring(blockId.indexOf(':') + 1)
        // 我们的 blockstate 指向 igtest:block/<name>（见 kubejs/assets/igtest/blockstates/），模型位置是确定的；
        // 再登记一次方块 id 作为兜底 key（多余项无副作用）
        let modelId = new $RL(NS, 'block/' + path)
        let idItself = new $RL(NS, path)
        let wrap = makeModelWrapper(path)
        customBlockModels.register(modelId, wrap)
        customBlockModels.register(idItself, wrap)
        console.info('[IG-VISUAL] 已登记模型包装器：' + modelId + ' 与 ' + idItself)
    }

})()
