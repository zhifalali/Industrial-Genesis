# KubeJS 事件方法中文说明 术语表 — 生成说明与不确定项

输入：`.tmp-tools/method-inventory.txt`（414 条数据行，UTF-8）
输出：`.tmp-tools/glossary.json`（键 = `方法名(参数)`，值 = 中文说明）
校验脚本（工作区外临时目录，未污染工作区）：比对输入清单逐条签名，结果见文末「自动校验结果」。

## 统计

| 项目 | 数值 |
| --- | --- |
| 输入数据行 | 414 |
| 带 `doc=` 的行 | 62 |
| `方法名+签名+返回类型` 条目总数 | 553 |
| 不同 `方法名(参数)` 键（去掉返回类型） | 533 |
| 仅返回类型不同的重载组 | 15 组（共 20 个额外签名） |
| glossary.json 条目总数 | **553** |
| 有 `doc=` 英文说明支撑的条目 | **121** |
| 纯推断（无 doc）的条目 | **432** |

说明：15 个重载组的键形如 `getPlayer():LocalPlayer` / `getPlayer():Player`，在 `方法名(参数)` 之后用 `:返回类型` 消歧，
因为 JSON 对象不允许重复键；不带歧义的条目一律是纯净的 `方法名(参数)`。

## 重载消歧（同一 `方法名(参数)` 有多个返回类型）

| 键（无歧义形式） | 返回类型 | 我的处理 |
| --- | --- | --- |
| `create(String)` | `BuilderBase<? extends T>` / `BuilderBase<? extends V>` | 拆两条，给同一句「创建指定名称的构建器」 |
| `create(String, String)` | 两个 `BuilderBase<? extends T/V>` + `void` | 拆三条，前两条同句，第三条「创建并注册指定名称的条目」 |
| `getEntity()` | `AbstractVillager` / `Entity` / `LivingEntity` / `Player` | 拆四条，按返回类型分别写 |
| `getType()` | `MobSpawnType` / `ResourceLocation` / `String` / `TeleportType` | 拆四条，按返回类型分别写 |
| `getId()` | `ResourceLocation` / `String` | 拆两条 |
| `getInventory()` | `Container` / `InventoryKJS` | 拆两条 |
| `getLines()` | `List<Object>` / `List<String>` | 拆两条 |
| `getOldPlayer()` | `Player` / `ServerPlayer` | 拆两条 |
| `getPlayer()` | `LocalPlayer` / `Player` | 拆两条（本地玩家 / 通用玩家） |
| `getPosition()` | `BlockPos` / `Vec3` | 拆两条 |
| `getSize()` | `float` / `int` | 拆两条（爆炸半径 / 大小） |
| `getTarget()` | `Entity` / `RayTraceResultJS` | 拆两条 |
| `getEnchantments()` | `List<Enchantment>` / `List<EnchantmentInstance>` | 拆两条 |
| `getCategories()` | `Collection<IRecipeCategory<?>>` / `Collection<IRecipeCategory>` | 拆两条，说明相同 |
| `remove(RecipeFilter)` | `int` / `void` | 拆两条（返回数量 / 无返回） |

## 不确定条目（按不确定程度排序）

### A. 最高不确定：只能给最中性字面描述（无法从名字/签名判断语义）

| 键 | 我写的中文说明 | 推测依据与不确定原因 |
| --- | --- | --- |
| `add(String, String)` | 添加指定名称的键值对 | 两个字符串参数，可能是「命名空间+路径」「注册名+翻译键」，无法确定，只能写中性描述 |
| `add(String, String, String)` | 添加三个字符串的条目 | 同上，三个字符串更无法判断 |
| `remove(String, String)` | 移除指定名称的键值对 | 同 `add(String, String)` |
| `get(int)` | 按下标获取数据 | 返回 `Data`，`Data` 是 KubeJS 内部类型，无法确定取的是什么数据 |
| `create(String, String):void` | 创建并注册指定名称的条目 | `void` 返回且与两个泛型重载同名，最可能来自 Create 的机壳/传动注册，但输入里没有 doc，不能断言 |
| `stage(RecipeFilter, String)` | 为配方设置游戏阶段 | 名字直译；不确定是「设置」还是「按阶段过滤」 |
| `invoke(StructureTemplate, ResourceLocation)` | 调用结构模板 | 名字直译，不确定是放置结构还是处理模板 |
| `invokeEvent(AbstractVillager, MerchantOffers, ItemListing[], List<MerchantOffer>)` | 触发村民交易事件 | 从参数类型（村民/报价/交易项列表）反推，属于结构推断而非文档 |
| `getArg(int)` / `getArgs()` | 获取指定下标的参数 / 获取参数数组 | 与 ProbeJS 反射/事件参数相关，但不清楚是哪一个上下文 |
| `getParameter`(s) 系列：`getParameters()`、`getGenericReturnType()`、`getReturnType()`、`getMethodName()` | 获取参数映射 / 泛型返回类型名 / 返回类型名 / 方法名 | 明显是 ProbeJS 反射包装，但具体包装的是「事件方法」还是「Java 成员」不确定 |
| `reset()` | 重置 | 孤立的无参 `reset()`，无法确定重置对象 |
| `pop()` / `push()` | 弹出矩阵 / 压入矩阵 | 依据相邻方法（`getMatrix`、`begin`、`end`、`vertex`）推断是渲染矩阵栈，属推断 |
| `blend(boolean)` | 设置混合开关 | 依据渲染上下文推断 |
| `end()` / `begin(VertexFormat$Mode, VertexFormat)` | 结束绘制 / 开始按顶点格式绘制 | 依据相邻渲染方法推断 |
| `hide(Object)` | 隐藏指定对象 | JEI 隐藏用 `Object` 太宽泛，不确定接受什么类型 |
| `hideAll()` | 隐藏全部内容 | 同上 |
| `set(Object)` 类：`set(CraftingComponent, Map<Object, Object>)` | 设置合成组件映射 | `Object,Object` 泛型擦除导致完全无法判断内容语义 |
| `createMaterialEntry(String, MaterialEntry)` / `createItem(String, ItemStack)`（返回 `ComponentWrapper`） | 创建材料条目组件 / 创建物品组件 | 从 `ComponentWrapper` + `MaterialEntry` 反推属于合成组件系统，推断 |
| `get(IIngredientType)` | 获取 JEI 隐藏事件 | 返回 `HideJEIEventJS` 才敢这么写，参数语义仍不明 |
| `of(ServerPlayer, boolean)` 等 5 个 `of(...)` | 构造 XXX 事件 | `of` 是静态工厂，说明按返回的事件类型写，但参数语义未知 |

### B. 较高不确定：名字有多个可能含义，我选了最常见的一种

| 键 | 我写的中文说明 | 另一种可能 |
| --- | --- | --- |
| `getType()`（4 个变体） | 刷怪类型 / 类型标识符 / 类型名称 / 传送类型 | `getType()` 在不同事件里分别是刷怪类型、事件类型、Id 类型；返回 `String` 与 `ResourceLocation` 两条我写得偏中性，很可能偏保守 |
| `remove(RecipeFilter):int` / `:void` | 按筛选器移除并返回数量 / 按筛选器移除配方 | 返回 `int` 也可能是「移除成功个数」之外的语义 |
| `modify(ResourceLocation, Consumer<LootBuilder>)` | 修改指定 Id 的战利品表 | 也可能是「修改方块掉落」而非战利品表 |
| `build(BlockStatePredicate, Consumer<LootBuilder>)` | 构建匹配方块的战利品 | 与 `addBlock`/`modifyBlock` 同签名，三者差别未知，只能按动词直译 |
| `addAdvanced(BlockStatePredicate, BoilerHeaterCallback)` | 为匹配方块注册高级加热回调 | 全表 `addAdvanced` 的 doc 只对应 `Ingredient` 那条，方块那条无 doc，属跨签名套用推断 |
| `register(String, Class<?>, String)` | 注册并返回注册名字符串 | 三个参数（可能是 模组id/类/注册名），不确定返回的是注册名还是完整 id |
| `register(RecipeType<T>, List<T>)` | 注册配方类型与配方列表 | 也可能是「登记已有配方」 |
| `getCategories()` | 获取配方分类集合 | 在 JEI 插件与配方事件里含义可能不同 |
| `printFeatures` / `printFiltered` / `printSpawns` / `printTypes` / `printExamples` / `printAllTypes` / `printParticleNames` / `printEnchantments` / `printEnchantmentInstances` | 打印… | ProbeJS 文档生成用的调试打印，确信度高，但「打印到日志还是控制台」未知 |
| `mapRecipe(String, String)` / `mapRecipe(String, ResourceLocation)` | 映射配方名到字符串 / 到 Id | 方向和用途（改名？别名？）不确定 |
| `ignoreSpecialFlag` / `addSpecialFlag` / `ignoreSpecialMod` / `addSpecialMod` | 忽略/添加 特殊标记、特殊模组标记 | 「special」指 ProbeJS/文档生成里的特殊类，确信度中等 |
| `getRecipeFunction(String)` | 获取配方类型函数 | 也可能是「按名字取配方工厂」 |
| `namespace(String)` | 获取指定命名空间 | 也可能是「切换/创建命名空间」，返回 `RecipeNamespace` 倾向「获取」 |
| `addConfig(ResourceLocation, boolean/Enum<?>/float,int/String…)` | 添加…配置项 | 是模组配置系统（如 GT/配置注册）的推断；范围参数写法（min,max,default,?) 不确定 |
| `getOrCreateCustomRecipeType` / `getOrCreateCustomOverriddenRecipeType` / `clearOverriddenRecipeTypes` / `clearCustomRecipeTypes` / `removeCustomRecipeType` / `removeOverriddenRecipeType` / `getCustomRecipeType` / `getOverriddenRecipeType` | 获取或创建… / 清空… / 移除… | 这 8 个方法无 doc，命名规律可信（custom vs overridden 区分明确），但「overridden」具体指覆盖原版还是覆盖 KubeJS 自身不确定 |
| `getOverriddenRecipeType(ResourceLocation)` | 获取覆盖配方类型 | 返回 `RecipeType<?>` 通配符，说明它比 `getCustomRecipeType` 更泛用 |
| `removeAll(ResourceLocation)` / `add(ResourceLocation, Object[])` / `remove(ResourceLocation, Object[])` | 操作指定 Id 的标签内容 | 返回 `TagWrapper` 才敢写「标签」，参数 `Object[]` 语义未知 |
| `itemStorage` / `fluidStorage` / `energyStorage` / `progress`（各 2 条） | 注册客户端/服务端 X 存储提供者 | 依据返回的 `ClientExtensionProviderBuilder`/`ServerExtensionProviderBuilder` 区分客户端与服务端，推断合理但未验证 |
| `block(ResourceLocation, Class<? extends Block>)` / `entity(...)` | 创建方块/实体组件提供者构建器 | 名字极短，靠返回类型 `BlockComponentProviderBuilder` 定位 |
| `addBefore` / `addAfter`（各 2 条） | 在指定物品前/后添加 | 大概率是创造模式标签页排序，但输入里没有 doc |
| `translate` / `scale` / `rotateDeg` / `rotateRad` / `multiply(Quaternionf)` / `multiplyWithMatrix` | 平移/缩放/旋转/相乘 | 依据渲染上下文推断，确信度中高 |
| `getSpawner()` | 获取生成该实体的刷怪笼 | 有 doc（可空、世界生成时为 null），翻译忠实 |
| `getExploder()` | 获取引爆炸药者 | 无 doc；返回 `LivingEntity`，可能是「点燃 TNT 的实体」也可能是「被爆炸伤害的实体」 |
| `runInParallel(Callable<T>)` / `(Runnable)` | 并行执行并返回结果 / 并行执行任务 | 名字直译 |
| `getEntities()` / `getEntitiesSize()` / `getPalettesSize()` 等结构事件方法 | 获取结构中的实体信息 等 | 依据返回类型（`EntityInfoWrapper`、`PaletteWrapper`、`PiecesContainer`）推断属于结构/模板事件，确信度中高 |
| `getXP`/`getXp` 系列：`getXp()`、`setXp(int)`、`getLootingLevel()`、`isRecentlyHit()` | 方块掉落经验 / 设置方块掉落经验 / 抢夺等级 / 是否近期被攻击 | `getXp/setXp` 有 doc；另两个无 doc，靠名字推断（掉落事件上下文） |

### C. 中等：翻译忠实但原文本身模糊 / 原文被截断

| 键 | 中文 | 说明 |
| --- | --- | --- |
| `registerFreeCape(ResourceLocation, ResourceLocation)` | 注册免费披风 | 原文 `...Registers a cape that will always b...` 被截断，中文取「注册免费披风」；原文还说 texture 需在资源包里 |
| `registerCape(ResourceLocation, ResourceLocation)` | 注册披风 | 原文同上（无截断部分），doc 里的 `- id:` / `- texture:` 参数说明没有逐字进术语表（受 22 字限制） |
| `unlockCapeFor(UUID, ResourceLocation)` | 为玩家解锁披风 | 原文 `Automatically makes a cape available to a player` |
| `getKeepData()` | 是否保留玩家数据 | 原文举例「从末地返回时」，中文按 doc 概括 |
| `addAdvanced(Ingredient, StaticTooltipHandlerFromJS)` | 为匹配物品提供动态提示 | 原文 `Adds a dynamic tooltip handler to all items matching the ingredient`（22 字限制下压缩） |
| `addToAll(Object)` | 向全部物品添加文本 | 原文 `Adds text to all items.` |
| `addAdvancedToAll(StaticTooltipHandlerFromJS)` | 为全部物品提供动态提示 | 原文 `Adds a dynamic tooltip handler to all items.` |
| `registerAll(String, ClampedItemPropertyFunction)` | 为全部物品注册模型属性 | 原文 `Register a model property for all items.` |
| `register(Ingredient, String, ClampedItemPropertyFunction)` | 为物品注册模型属性 | 原文含外部链接（被截断），未把链接写进术语表 |
| `registerFreeCape` / `unlockCapeFor` / `registerCape` | — | 三条 doc 里的参数说明（`id`/`texture`/`owner`/`capeId`）因 22 字上限被舍弃，只看术语表会缺参数含义 |
| `getXp()` | 获取方块掉落经验 | 原文补充「Fabric 上恒为 0」，未写入术语表 |
| `setXp(int)` | 设置方块掉落经验 | 原文补充「仅 Forge 有效」，未写入术语表 |
| `modify(BlockStatePredicate, Consumer<Block>)` | 修改匹配谓词的方块 | 原文补充「当前不支持标签谓词」，未写入术语表 |

### D. 同一方法名在不同事件里含义明显不同，但只能给一条说明

| 键 | 为什么必须合并 | 不同语境下的含义 |
| --- | --- | --- |
| `getLevel()` | 键不含返回类型且只有一条签名（`Level`），但实际出现在多个事件里 | 在探测器/方块事件里是「探测方块所在维度」；在其它事件里可能只是「事件所在的 Level」 |
| `getPlayer()` | 15 组重载之一，已按返回类型拆成 `LocalPlayer` / `Player` 两条 | 客户端脚本拿到的是本地玩家，服务端拿到的是服务端玩家；键里已区分，但 `:Player` 那条仍可能泛指「事件相关玩家」 |
| `getEntity()` | 拆成 4 条（`AbstractVillager`/`Entity`/`LivingEntity`/`Player`） | 同一个 `getEntity()` 在不同事件里分别是「破坏方块的玩家」（有 doc 的那条）、「交互目标」、「事件的实体」；4 条共用「获取 XX 实体」的写法 |
| `getItem()` | 只有一条签名（`ItemStack`），但有 doc 说「左键点击方块所用物品」 | 在其它事件里很可能是「右键使用的物品」或「合成结果」；我按 doc 写死为左键，可能对别的上下文不适用 |
| `getBlock()` | 只有一条签名（`BlockContainerJS`），doc 说「被破坏的方块」 | 在放置/交互事件里应是「被点击/放置的方块」 |
| `getTarget()` | 拆成 `Entity` / `RayTraceResultJS` 两条 | `Entity` 那条 doc 说「被交互的实体」；`RayTraceResultJS` 那条是射线追踪结果，语义不同已分开 |
| `getInventory()` | 拆成 `Container` / `InventoryKJS` | 一条是「合成所用容器」（有 doc），一条是玩家/方块物品栏 |
| `getSize()` | 拆成 `float` / `int` | `float` 那条 doc 明确是「爆炸半径」；`int` 那条我写「获取大小」，在别的上下文（界面/列表）可能完全不同 |
| `getType()` | 拆成 4 条 | 分别对应刷怪、事件/Id 类型、字符串类型名、传送类型；`ResourceLocation` 与 `String` 两条我写得最中性 |
| `create(Ingredient)` / `create(String)` / `create(String, String)` | 同名 6 个签名 | `create(Ingredient)` 是 Ponder 场景构建器；`create(String)`/`create(String, String)` 是 Create 的套装/等级注册器；**同一个 `create` 在整合包里横跨 Create、Ponder、KubeJS 三套系统**，这是最容易误读的方法名 |
| `add(...)` | 21 个签名共用一个名字，其中 `add(String, String, Consumer<MutableArmorTier>)` 等有「护甲等级」doc | doc 只对应 `add(String, String, Consumer<MutableArmorTier>)` 那条；其余 20 条我按参数类型分别推断（附魔/物品/材料/标签/矿脉/注液口…），**不要把这 21 条当成同一套 API** |
| `remove(...)` | 10 个签名，doc 是「Removes a new lighter skin」 | doc 与签名对不上（原文疑似来自 Create 的皮肤系统），我没有把「皮肤」这个词写进任何一条：`remove(Enchantment[])`、`remove(Ingredient)`、`remove(RecipeFilter)` 等按签名推断。**这一组是全表 doc 与语义最不匹配的地方** |
| `modify(...)` | 6 个签名，doc 只对应 `BlockStatePredicate` 那条 | 其余 5 条按 `Consumer<...>` 的泛型分别写（Item / 基岩流体 / 基岩矿 / 矿脉 / 战利品表） |
| `register(...)` | 7 个签名，doc 只对应模型属性两条 | 其余（命令、配方分类、配方类型、资源位置、配方模式、字符串注册）按返回类型分别写 |
| `getLines()` | 拆成 `List<Object>` / `List<String>` | doc 说「调试信息行」，但 `List<String>` 那条在别的上下文可能是聊天/文本行 |
| `getServer()` | 单一签名 `MinecraftServer` | 在不同事件里都是「服务器」，但客户端脚本里可能是 `null`（输入里没有这个信息，未写入） |
| `getSource()` | 单一签名 `DamageSource` | doc 说「导致死亡的伤害来源」，但同一名字在其它事件里可能是「命令/消息来源」 |
| `getSlot()` | 单一签名 `int` | doc 说「被改变的槽位」，别的上下文可能是「点击的槽位」 |
| `getChannel()` / `getData()` | 单一签名 | 我按 doc 写成「数据包频道/数据」，这对网络包事件成立；若同名方法出现在别的事件里会偏 |
| `getDetectorId()` / `isPowered()` / `getLevel()` | 单一签名 | 三者都来自同一探测器方块事件（有 doc），若在其它事件里复用同名字，说明会不适用 |
| `removeKnockback()` / `getAffectedBlocks()` / `getAffectedEntities()` / `removeAffected*` / `removeAllAffected*` | 爆炸事件专用 | 这些有 doc，确信度高；但名字过于通用（`removeAll*`、`getDamage`、`setSize`），若在别的系统里出现同样名字就会误读 |
| `of(...)` | 5 个静态工厂 | 每个键对应一种事件（驯服/进入区块/重生/跨维度/克隆），已按返回类型分别写，不合并 |
| `getUsername()` / `getMessage()` / `setMessage()` / `getComponent()` / `setComponent()` | 聊天事件专用 | 有 doc，确信度高；但 `getComponent`/`getMessage` 在别的插件里含义可能不同 |
| `itemStorage` / `progress` / `fluidStorage` / `energyStorage` | 各 2 条（客户端/服务端） | 同一个名字在客户端注册与服务端注册里含义不同（返回类型也不同），已用返回类型区分 |

## 自动校验结果（脚本生成，未手工编辑）

- `方法名+签名` 条目：553，其中被 glossary.json 覆盖的签名：**553 / 553**（0 条未覆盖）。
- glossary.json 中无法回溯到输入清单的键：**0**。
- 键重复：**0**（JSON 解析后 553 个唯一键）。
- 说明文字风格：超过 22 个汉字的条目 **0**；不含汉字的条目 **0**；以句号/逗号/分号等标点结尾的条目 **0**；含 8 个以上连续英文字母（疑似未翻译英文）的条目 **0**。
- 最长说明：14 个汉字（`hasGameStage(String)`）。
- 同一句中文说明被 4 个以上条目复用的次数：**0**。
- 文件编码：glossary.json 为 UTF-8 无 BOM，36776 字节。

## 写文件约束遵守情况

- 本次只写了工作区内这两个文件：`.tmp-tools/glossary.json`、`.tmp-tools/glossary-notes.md`。
- 所有临时脚本与中间产物（keys/desc/碰撞表/校验报告）都写在系统临时目录 `%TEMP%\dsh-grShGr\gl\`，未写入工作区、未修改输入清单。
