# Industrial Genesis 整合包脚本实际用到的 Java 类

本文档面向中文文档编写，逐类给出：类在 jar 里的真实路径、脚本里的用法证据、一句话定位、以及脚本作者会用到的 public 成员。
每一条成员名与类型都来自对 `.class` 文件的真实解析（`ClassDump.ps1`），未凭记忆编写。

## 阅读前必读：三个命名事实

1. **任务给出的「Minecraft+Forge 主 jar」里没有可读的 MC 类。**
   `G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\Industrial Genesis.jar` 是**混淆后的原版客户端 jar**（类名形如 `bwp`、`eiu$5`），
   包含 20953 个条目，但 `net/minecraft/world/item/Items.class` 这类名字**不存在**（`net/` 下只有 25 个类，如 `net/minecraft/client/main/Main.class`）。
   可读类名的等价物在**工作区之外**的 SRG 仓库：
   `G:\Desktop\minecraft\.minecraft\libraries\net\minecraft\client\1.20.1-20230612.114412\client-1.20.1-20230612.114412-srg.jar`
   （7436 个类；路径由实例 `logs/latest.log`、`logs/debug.log` 中的真实类路径确认）。

2. **SRG jar 里，类名是可读的，成员名是 SRG 名**（`m_203882_` / `f_42794_`），因为 Forge 1.20.1 运行时用 SRG 命名。
   而 **KubeJS 脚本看到的是官方（Mojang）名**——Rhino 在 `rhino-forge-2001.2.3-build.10.jar` 里带有 `mm.jsmappings`（解压后 2.1 MB）专门做这层成员名映射。
   因此下文对原版类**同时给出两个名字**：表格用官方名（脚本里能直接用），并在表下用一行注明 ClassDump 原始输出的 SRG 名，便于溯源核对。

3. **脚本里的 `Block` / `Ingredient` / `Component` / `Item` / `Items` 等不是原版类，而是 KubeJS 的全局包装类。**
   依据：KubeJS 插件类 `dev/latvian/mods/kubejs/BuiltinKubeJSPlugin.class` 常量池里成对出现的「绑定名 → 真实类名」字符串（按常量池顺序）：
   `Text`→`dev/latvian/mods/kubejs/bindings/TextWrapper`、`Component`→（复用同一个 TextWrapper 常量）、`UUID`→rhino `UUIDWrapper`、
   `JsonIO`→`dev/latvian/mods/kubejs/util/JsonIO`、`Block`→`dev/latvian/mods/kubejs/bindings/BlockWrapper`、
   `Blocks`→`net/minecraft/world/level/block/Blocks`、`Item`→`dev/latvian/mods/kubejs/bindings/ItemWrapper`、`Items`→`net/minecraft/world/item/Items`、
   `Ingredient`→`dev/latvian/mods/kubejs/bindings/IngredientWrapper`、`NBT`/`NBTIO`/`KMath`/`Utils`/`Java`/`DamageSource`/`SoundType`/`BlockPos` 同理。
   GTCEu 一侧由 `com/gregtechceu/gtceu/integration/kjs/GregTechKubeJSPlugin.class` 常量池给出同样的对应关系。

---

## com.gregtechceu.gtceu.common.data.GTMaterials

jar 内路径: `gtceu-1.20.1-7.5.3.jar` → `com/gregtechceu/gtceu/common/data/GTMaterials.class`
脚本中的用法证据: `gtm/main.js=343`、`ores.js=12`（全部脚本合计 355 次 `GTMaterials.X` 引用，涉及 118 个不同材料字段）
一句话定位: GTCEu 的**材料常量总表**，脚本用 `GTMaterials.IRON` 这种写法拿到某个 `Material` 对象，再改它的属性。

### 常用成员

GTMaterials 类体本身极小（public 成员只有 3 个方法 + 661 个 static 字段）。

| 签名 | 说明 |
|---|---|
| `static get(String) : Material` | 按材料名取 Material，唯一实用方法 |
| `static init() : void` | GTCEu 内部注册用，脚本不要调 |
| `GTMaterials.<材料名> : Material` | 661 个 static 材料常量（如 `Iron`、`Gold`） |

ClassDump 原始输出：`<init>()V`、`S init()V`、`S get(Ljava/lang/String;)Lcom/gregtechceu/gtceu/api/data/chemical/material/Material;`

> 注意：类里**没有** `getAll()` 之类的方法，别按其他 mod 的习惯写。

### 指定材料清单逐个核对结果（39/45 命中）

任务给出的清单实为 **45 项**（不是 46 项）。逐个在 `-Fields` 输出里查证：

已确认存在的 39 个 static 字段（类型均为 `Lcom/gregtechceu/gtceu/api/data/chemical/material/Material;`）：

| 字段 | 字段 | 字段 | 字段 |
|---|---|---|---|
| `Pyrite` | `Quartzite` | `Emerald` | `Magnetite` |
| `Gold` | `Sphalerite` | `Chalcopyrite` | `Galena` |
| `Molybdenite` | `Silver` | `Beryllium` | `Calcite` |
| `Sulfur` | `Cobalt` | `Spodumene` | `Cassiterite` |
| `Rutile` | `Graphite` | `Osmiridium` | `Cobaltite` |
| `RockSalt` | `Redstone` | `Hematite` | `Gypsum` |
| `Realgar` | `Chromite` | `Talc` | `Coal` |
| `NetherQuartz` | `Barite` | `Bornite` | `Bismuth` |
| `Tungsten` | `Monazite` | `Mica` | `Pentlandite` |
| `Iron` | `Cooperite` | `Scheelite` | |

未命中的 6 项及原因（详见「未找到 / 存疑」）：`LIGNITE`、`Al2O3`、`PbS`、`ZnS`、`CaF2`、`HgS`。

### 脚本里真正出现次数最多的材料（供文档举例取材）

`gtm/main.js` 与 `ores.js` 合计引用频次前 20：
Pyrite 15、Quartzite 14、Emerald 9、Magnetite 9、Chalcopyrite 8、Sphalerite 8、Gold 8、Galena 7、Molybdenite 6、Silver 6、
Beryllium 6、Cassiterite 5、Graphite 5、Calcite 5、Spodumene 5、Osmiridium 5、Rutile 5、Cobalt 5、Sulfur 5、Realgar 4。

`ores.js` 里额外直接用到、且均已确认存在的字段：`Rhodium`、`Osmiridium`、`Rutile`、`Coke`、`RareEarth`、`Borax`、
`MagnesiumDiboride`、`Zinc`、`Indium`、`Molybdenum`、`Tungsten`、`Bismuth`。

---

## dev.latvian.mods.kubejs.bindings.BlockWrapper（脚本里的全局 `Block`）

jar 内路径: `kubejs-forge-2001.6.5-build.26.jar` → `dev/latvian/mods/kubejs/bindings/BlockWrapper.class`
脚本中的用法证据: `gtm/main.js=13`、`Worldgen.js=5`（写法均为 `Block.getBlock('minecraft:stone')`）
一句话定位: KubeJS 提供的**方块查表工具**，把方块 id 字符串变成真正的 `Block` 对象。

### 常用成员

| 签名 | 说明 |
|---|---|
| `static getBlock(ResourceLocation) : Block` | 按 id 取方块，脚本最常用 |
| `static getId(Block) : ResourceLocation` | 反向：方块对象 → id |
| `static getTypeList() : List` | 全部已注册方块列表 |
| `static getTaggedIds(ResourceLocation) : List` | 取某个方块标签下的所有 id |
| `static id(ResourceLocation) : BlockIDPredicate` | 构造按 id 匹配的方块谓词 |
| `static id(ResourceLocation, Map) : BlockIDPredicate` | 带属性条件的 id 谓词 |
| `static entity(ResourceLocation) : BlockEntityPredicate` | 按方块实体类型构造谓词 |
| `static custom(BlockPredicate) : BlockPredicate` | 包一个自定义谓词 |
| `static getFacing() : Map` | 朝向属性对照表 |

### 附：`Block.getBlock(...)` 返回的原版类

## net.minecraft.world.level.block.Block

jar 内路径: SRG jar → `net/minecraft/world/level/block/Block.class`（`Worldgen.js` 里 `.defaultBlockState()` 就属于它）
一句话定位: 原版方块基类；脚本只通过 KubeJS 返回的对象间接使用。

| 签名 | 说明 |
|---|---|
| `defaultBlockState() : BlockState` | 取默认方块状态（`Worldgen.js` 用到） |
| `asItem() : Item` | 方块对应的物品形式 |
| `getName() : MutableComponent` | 显示名 |
| `getDescriptionId() : String` | 翻译键 |
| `getExplosionResistance() : float` | 抗爆 |
| `getFriction() / getSpeedFactor() / getJumpFactor() : float` | 摩擦/速度/跳跃系数 |
| `getSoundType(BlockState) : SoundType` | 音效组 |
| `getStateDefinition() : StateDefinition` | 方块状态定义 |
| `getDrops(BlockState, ServerLevel, BlockPos, BlockEntity) : List` | 掉落物 |
| `dropResources(BlockState, Level, BlockPos) : void` | 直接掉落资源 |
| `popResource(Level, BlockPos, ItemStack) : void` | 在世界里弹出物品 |
| `playerWillDestroy(Level, BlockPos, BlockState, Player) : void` | 玩家将要破坏时 |
| `playerDestroy(Level, Player, BlockPos, BlockState, BlockEntity, ItemStack) : void` | 玩家破坏后 |
| `setPlacedBy(Level, BlockPos, BlockState, LivingEntity, ItemStack) : void` | 被放置时回调 |
| `getCloneItemStack(BlockGetter, BlockPos, BlockState) : ItemStack` | 中键取方块得到的物品 |
| `getStateForPlacement(BlockPlaceContext) : BlockState` | 放置时的状态 |
| `isRandomlyTicking(BlockState) : boolean` | 是否随机 tick |
| `animateTick(BlockState, Level, BlockPos, RandomSource) : void` | 客户端随机动画 |
| `static byItem(Item) : Block` | 物品 → 方块 |
| `static getId(BlockState) : int` / `static stateById(int) : BlockState` | 数值 id 双向转换 |
| `static box(double×6) : VoxelShape` | 造碰撞箱 |
| `static isShapeFullBlock(VoxelShape) : boolean` | 是否满方块形状 |

ClassDump 原始名（SRG，示例，均由映射反查得到）：`defaultBlockState`=`m_49966_`、`asItem`=`m_5456_`、`getName`=`m_49954_`、`getDrops`=`m_49869_`/`m_49874_`、`popResource`=`m_49840_`/`m_152440_`、`byItem`=`m_49814_`、`isShapeFullBlock`=`m_49916_`。
同类也必须在 SRG jar 里找：`net/minecraft/world/level/block/Blocks.class`（对应脚本全局 `Blocks`）存在。

---

## dev.latvian.mods.kubejs.bindings.IngredientWrapper（脚本里的全局 `Ingredient`）

jar 内路径: kubejs jar → `dev/latvian/mods/kubejs/bindings/IngredientWrapper.class`
脚本中的用法证据: `createcasing.js=1`、`stressRecipes.js=2`、`Dig_limits.js=1`、`Metallurgy.js=6`、`notreepunching.js=1`
一句话定位: KubeJS 的**配方原料工厂**，`Ingredient.of('#tag')` 把标签变成可用原料。

### 常用成员

| 签名 | 说明 |
|---|---|
| `static of(Ingredient) : Ingredient` | 原样返回（空值安全） |
| `static of(Ingredient, int) : InputItem` | 带数量的配方输入 |
| `static isIngredient(Object) : boolean` | 判断是否为原料 |
| `static custom(Ingredient, Predicate) : Ingredient` | 自定义匹配原料 |
| `static custom(Predicate) : Ingredient` | 纯谓词原料 |
| `static customNBT(Ingredient, Predicate) : Ingredient` | 带 NBT 判定的原料 |
| `static registerCustomIngredientAction(String, CustomIngredientActionCallback) : void` | 注册自定义原料行为 |
| `static none : Ingredient` (字段) | 空原料常量 |
| `static all : Ingredient` (字段) | 匹配一切的原料常量 |

> 脚本里的 `Ingredient.of('#kubejs:pickaxes')` 走的是**第一行那个** KubeJS 包装方法（参数是 KubeJS 的标签字符串），
> 不是原版 `Ingredient.of(TagKey)`。`Ingredient.of(...)` 返回的对象随后用 `.itemIds`、`.getTags()` 等 Js 访问器。

### 附：原版 `net.minecraft.world.item.crafting.Ingredient`

jar 内路径: SRG jar → `net/minecraft/world/item/crafting/Ingredient.class`

| 签名 | 说明 |
|---|---|
| `static of(TagKey) : Ingredient` | 由标签造原料 |
| `static of(Stream) : Ingredient` | 由物品流造原料 |
| `static of() : Ingredient` | 空原料 |
| `static fromJson(JsonElement) : Ingredient` | 反序列化 |
| `static fromNetwork(FriendlyByteBuf) : Ingredient` | 网络反序列化 |
| `test(ItemStack) : boolean` | 是否匹配 |
| `isEmpty() : boolean` | 是否为空 |
| `toJson() : JsonElement` | 序列化 |
| `getStackingIds() : IntList` | 堆叠 id 列表 |
| `static EMPTY : Ingredient` (字段) | 空原料常量 |

---

## net.minecraft.world.item.Items

jar 内路径: SRG jar → `net/minecraft/world/item/Items.class`（脚本全局 `Items` 也绑定到这个类）
脚本中的用法证据: **`shaozhuan.js=8` 是误报** —— 那 8 处是 NBT 复合标签的键名 `nbt.Items`（`ListTag`），不是这个类。
一句话定位: 原版物品常量总表；**本整合包脚本实际上没有直接引用该类**，下面的例子只作文档参考。

### 常用成员（本整合包语境下最有代表性的字段，均已逐个确认存在）

| 签名 | 说明 |
|---|---|
| `static CLAY_BALL : Item` | 黏土球（`shaozhuan.js` 的 `minecraft:clay` 相关） |
| `static BRICK : Item` | 砖（土窑产物 `minecraft:brick`） |
| `static TERRACOTTA : Item` | 陶瓦（土窑产物 `minecraft:terracotta`） |
| `static CLAY : Item` | 黏土块（土窑原料） |
| `static IRON_PICKAXE : Item` | 铁镐（挖掘限制系统的工具） |
| `static IRON_AXE : Item` | 铁斧 |
| `static IRON_INGOT` / `RAW_IRON` / `IRON_NUGGET` / `IRON_BLOCK` | 铁系列 |
| `static IRON_ORE` / `DEEPSLATE_IRON_ORE` | 铁矿 |
| `static COPPER_INGOT` / `GOLD_INGOT` / `DIAMOND` / `REDSTONE` / `COAL` / `CHARCOAL` | 常见材料 |
| `static QUARTZ` / `NETHER_QUARTZ_ORE` / `GLOWSTONE` | 石英与萤石 |
| `static STONE` / `GRANITE` / `DIORITE` / `DEEPSLATE` / `COBBLED_DEEPSLATE` / `SANDSTONE` | 石质方块物品 |
| `static SAND` / `CLAY` / `NETHERRACK` / `BASALT` / `BLACKSTONE` / `END_STONE` | 世界生成替换目标 |
| `static STICK` / `GUNPOWDER` / `FLINT` / `BUCKET` / `WATER_BUCKET` / `CRAFTING_TABLE` / `FURNACE` / `AIR` | 杂项 |
| `static registerItem(String, Item) : Item` | GTCEu 之外的自注册入口 |

ClassDump 原始名（SRG）：`CLAY_BALL`=`f_42461_`、`BRICK`=`f_42460_`、`TERRACOTTA`=`f_42199_`、`IRON_PICKAXE`=`f_42385_`、`STONE`=`f_41905_`。
该类共 1255 个 public static 字段 + 6 个 `register*` 方法（ClassDump 全量输出 1264 个成员）。

---

## com.gregtechceu.gtceu.api.data.chemical.material.properties.PropertyKey

jar 内路径: gtceu jar → `com/gregtechceu/gtceu/api/data/chemical/material/properties/PropertyKey.class`
脚本中的用法证据: `ores.js=8`（写法统一为 `GTMaterials.X.setProperty(PropertyKey.ORE, prop)`）
一句话定位: 材料**属性槽的键**，配 `Material.setProperty(key, value)` 用来给材料加/换某个属性。

### 常用成员

| 签名 | 说明 |
|---|---|
| `static ORE : PropertyKey` | 矿石属性（`ores.js` 唯一使用项） |
| `static DUST` / `static INGOT` / `static GEM` / `static FLUID` | 粉/锭/宝石/流体属性 |
| `static BLAST` / `static ALLOY_BLAST` | 高炉/合金高炉属性 |
| `static FLUID_PIPE` / `static ITEM_PIPE` | 管道属性 |
| `static POLYMER` / `static WOOD` / `static ROTOR` / `static WIRE` | 聚合物/木头/转子/线缆 |
| `static TOOL` / `static ARMOR` | 工具/盔甲属性 |
| `static HAZARD` / `static EMPTY` | 危害/空占位 |
| `getKey() : String` | 键名 |
| `getType() : Class` | 属性实现类 |
| `cast(IMaterialProperty) : IMaterialProperty` | 类型转换 |

ClassDump 原始名：字段名与官方名一致（Forge/GTCEu 类不经 MC 混淆）。

---

## com.gregtechceu.gtceu.api.data.chemical.material.properties.OreProperty

jar 内路径: gtceu jar → `com/gregtechceu/gtceu/api/data/chemical/material/properties/OreProperty.class`
脚本中的用法证据: `ores.js` 经 `Java.loadClass('com.gregtechceu.gtceu.api.data.chemical.material.properties.OreProperty')` 后 `new $OreProperty(...)`
一句话定位: **矿石属性的值对象**，控制矿脉尺寸、副产物、洗涤产物等。

### 常用成员

| 签名 | 说明 |
|---|---|
| `OreProperty() / OreProperty(int, int) / OreProperty(int, int, boolean)` | 三种构造：尺寸、副产物数、是否自发光 |
| `addOreByProducts(Material...) : void` | 追加矿石副产物（脚本用到） |
| `setOreByProducts(Material...) / (Collection) : void` | 覆盖副产物 |
| `getOreByProduct(int) : Material` | 取第 n 个副产物 |
| `getOreByProducts() : List` | 全部副产物 |
| `setWashedIn(Material) / setWashedIn(Material, int) : void` | 设置洗涤液 |
| `getWashedIn() : ObjectIntPair` | 取洗涤液 |
| `setSeparatedInto(Material...) : void` / `getSeparatedInto() : List` | 离心分离产物 |
| `setDirectSmeltResult(Material) : void` / `getDirectSmeltResult() : Material` | 直接冶炼产物 |
| `setOreMultiplier(int)` / `getOreMultiplier() : int` | 矿石产出倍率 |
| `setByProductMultiplier(int)` / `getByProductMultiplier() : int` | 副产物倍率 |
| `setEmissive(boolean)` / `isEmissive() : boolean` | 是否自发光 |

---

## net.minecraft.tags.TagKey

jar 内路径: SRG jar → `net/minecraft/tags/TagKey.class`
脚本中的用法证据: `example.js=5`、`Dig_limits.js=1`（写法和 `t.toString() == 'TagKey[minecraft:item / xxx]'` 比较）
一句话定位: 原版**标签的键**；脚本里只用它的 `toString()` 结果做字符串比较。

### 常用成员

| 签名 | 说明 |
|---|---|
| `static create(ResourceKey, ResourceLocation) : TagKey` | 由注册表键 + id 造标签键 |
| `location() : ResourceLocation` | 标签 id |
| `registry() : ResourceKey` | 所属注册表 |
| `isFor(ResourceKey) : boolean` | 是否属于某注册表 |
| `cast(ResourceKey) : Optional` | 安全转换 |
| `static codec(ResourceKey) : Codec` | 序列化器 |
| `static hashedCodec(ResourceKey) : Codec` | 带哈希的序列化器 |
| `equals/hashCode/toString` | 值语义与 `TagKey[minecraft:item / xxx]` 文本 |

ClassDump 原始名（SRG）：`create`=`m_203882_`、`location`=`m_203868_`、`registry`=`m_203867_`、`isFor`=`m_207645_`、`cast`=`m_207647_`、`codec`=`m_203877_`、`hashedCodec`=`m_203886_`。

> `example.js` 里 `'TagKey[minecraft:item / kubejs:pickaxes]'` 这个字符串就是该 `toString()` 的输出格式。

---

## dev.latvian.mods.kubejs.bindings.TextWrapper（脚本里的全局 `Component`，也等于 `Text`）

jar 内路径: kubejs jar → `dev/latvian/mods/kubejs/bindings/TextWrapper.class`
脚本中的用法证据: `Component` 在脚本中出现 5 次（`startup_scripts/example.js` 的 `Component.red(...)`、`Component.translate(...).append(...)`、`Component.green(...)`；`client_scripts/example.js` 同款）
一句话定位: KubeJS 的**文本构造工具**；`Component` 与 `Text` 是同一个包装类的两个全局别名。

> 绑定证据：`BuiltinKubeJSPlugin` 常量池里 `Text` 后紧跟 `dev/latvian/mods/kubejs/bindings/TextWrapper`，
> 紧接着的字符串是 `Component` 且其后**没有新的类名字符串**（常量池去重），说明 `Component` 复用同一个 `TextWrapper`。

### 常用成员

| 签名 | 说明 |
|---|---|
| `static translate(String) : MutableComponent` | 翻译键文本（`example.js` 用到） |
| `static translate(String, Object...) : MutableComponent` | 带参数的翻译键 |
| `static translatable(String) / (String, Object...) : MutableComponent` | `translate` 的别名 |
| `static literal(String) : MutableComponent` | 字面文本 |
| `static string(String) : MutableComponent` | 字符串化文本 |
| `static of(Object) : MutableComponent` | 任意对象转文本 |
| `static ofString(String) : MutableComponent` | 字符串转文本 |
| `static red(Object) : MutableComponent` | 红色（`example.js` 用到） |
| `static green(Object) : MutableComponent` | 绿色（`example.js` 用到） |
| `static gold / yellow / aqua / blue / darkRed / darkGreen / gray / white … (Object) : MutableComponent` | 其余 16 种颜色 |
| `static empty() : MutableComponent` | 空文本 |
| `static join(Component...) : MutableComponent` | 拼接 |
| `static join(MutableComponent, Iterable) : MutableComponent` | 带分隔符拼接 |
| `static keybind(String) : MutableComponent` | 按键名文本 |
| `static score(String, String) : MutableComponent` | 记分板文本 |
| `static selector(String) / (String, Component) : MutableComponent` | 选择器文本 |
| `static prettyPrintNbt(Tag) : Component` | 美化输出 NBT |
| `static isEmpty(Component) : boolean` | 是否空文本 |

### 附：原版 `net.minecraft.network.chat.Component`

jar 内路径: SRG jar → `net/minecraft/network/chat/Component.class`（脚本里没直接用它，列作对照）

| 签名 | 说明 |
|---|---|
| `static literal(String) / translatable(String) / keybind(String) : MutableComponent` | 三种基础构造 |
| `static empty() / nullToEmpty(String) : Component` | 空值安全 |
| `static score(String, String) / selector(String, Optional) : MutableComponent` | 记分板/选择器 |
| `getString() : String` / `getString(int) : String` | 取纯文本（含截断版） |
| `getStyle() : Style` / `getContents() : ComponentContents` | 样式与内容 |
| `getSiblings() : List` | 兄弟节点 |
| `copy() / plainCopy() : MutableComponent` | 复制 |
| `contains(Component) : boolean` | 是否包含子文本 |
| `toFlatList() : List` / `toFlatList(Style) : List` | 拍平 |
| `getVisualOrderText() : FormattedCharSequence` | 渲染用有序文本 |

---

## com.gregtechceu.gtceu.api.data.chemical.material.info.MaterialIconType（脚本写法 `GTMaterialIconType`）

jar 内路径: gtceu jar → `com/gregtechceu/gtceu/api/data/chemical/material/info/MaterialIconType.class`
脚本中的用法证据: `Worldgen.js=5`（`.materialIconType(GTMaterialIconType.ore)`）
一句话定位: 材料的**贴图/模型类型**枚举式常量表（粉、锭、板、矿石……）。

> `GTMaterialIconType` 不是类名，是 GTCEu KubeJS 的绑定别名：常量池里 `GTMaterialIconType` 紧跟 `com/gregtechceu/gtceu/api/data/chemical/material/info/MaterialIconType`。

### 常用成员

| 签名 | 说明 |
|---|---|
| `static ore : MaterialIconType` | 矿石贴图（`Worldgen.js` 用到） |
| `static oreEmissive` / `static oreSmall` | 自发光矿石/小矿石 |
| `static rawOre` / `static rawOreBlock` | 粗矿/粗矿块 |
| `static crushed` / `crushedPurified` / `crushedRefined` | 粉碎矿三档 |
| `static dust` / `dustSmall` / `dustTiny` / `dustImpure` / `dustPure` | 粉类五档 |
| `static ingot` / `ingotHot` / `ingotDouble` / `ingotTriple` / `ingotQuadruple` / `ingotQuintuple` | 锭与多锭 |
| `static gem` / `gemChipped` / `gemFlawed` / `gemFlawless` / `gemExquisite` | 宝石五档 |
| `static plate` / `plateDouble` / `plateTriple` / `plateQuadruple` / `plateQuintuple` / `plateDense` | 板类 |
| `static rod` / `rodLong` / `bolt` / `screw` / `ring` / `round` / `foil` | 杆/螺栓/螺丝/环/圆/箔 |
| `static gear` / `gearSmall` / `rotor` / `spring` / `springSmall` / `wire` / `wireFine` / `lens` | 齿轮/转子/弹簧/线缆/透镜 |
| `static toolHeadSword / Pickaxe / Shovel / Axe / Hoe / Hammer / File / Saw / BuzzSaw / Drill / Chainsaw / Scythe / Screwdriver / Wrench / WireCutter` | 各类工具头 |
| `static turbineBlade` / `static nugget` / `static block` / `static frameGt` / `static seed` / `static crop` / `static essence` | 其他形态 |
| `static liquid` / `static gas` / `static plasma` / `static molten` | 流体形态 |
| `static getByName(String) : MaterialIconType` | 按名查 |
| `static ICON_TYPES : Map` (字段) | 全量注册表 |

---

## com.gregtechceu.gtceu.api.data.chemical.material.info.MaterialIconSet（脚本写法 `GTMaterialIconSet`）

jar 内路径: gtceu jar → `com/gregtechceu/gtceu/api/data/chemical/material/info/MaterialIconSet.class`
脚本中的用法证据: `ores.js=5`（`.iconSet(GTMaterialIconSet.LIGNITE)`，5 个新宝石材料全用这一套）
一句话定位: 材料的**贴图配色风格**（视觉风格枚举）。

> `GTMaterialIconSet` 是绑定别名，真实类同上（常量池相邻证据）。

### 常用成员

| 签名 | 说明 |
|---|---|
| `static LIGNITE : MaterialIconSet` | 褐煤风格（`ores.js` 唯一使用项） |
| `static DULL` / `static METALLIC` / `static MAGNETIC` / `static SHINY` / `static BRIGHT` | 金属风格系列 |
| `static DIAMOND` / `static EMERALD` / `static RUBY` / `static OPAL` / `static LAPIS` / `static CERTUS` / `static QUARTZ` | 宝石风格 |
| `static GEM_HORIZONTAL` / `static GEM_VERTICAL` | 横/竖宝石 |
| `static GLASS` / `static NETHERSTAR` / `static RADIOACTIVE` | 玻璃/下界之星/放射 |
| `static FINE` / `static SAND` / `static WOOD` / `static ROUGH` / `static FLINT` / `static FLUID` | 细/沙/木/粗/燧石/流体 |
| `static getByName(String) : MaterialIconSet` | 按名查 |
| `static ICON_SETS : Map` (字段) | 全量注册表 |
| `name : String` / `id : int` (字段) | 名字与序号 |

---

## com.gregtechceu.gtceu.api.data.chemical.material.info.MaterialFlags（脚本写法 `GTMaterialFlags`）

jar 内路径: gtceu jar → `com/gregtechceu/gtceu/api/data/chemical/material/info/MaterialFlags.class`
脚本中的用法证据: `ores.js=4`（`.flags(GTMaterialFlags.CRYSTALLIZABLE)`）
一句话定位: 材料的**行为开关位**，决定 GTCEu 为它生成哪些物品与配方。

### 常用成员

| 签名 | 说明 |
|---|---|
| `static CRYSTALLIZABLE : MaterialFlag` | 可结晶（`ores.js` 用到） |
| `static IS_MAGNETIC : MaterialFlag` | 有磁性 |
| `static GENERATE_PLATE` / `GENERATE_DENSE` / `GENERATE_FOIL` | 生成板/致密板/箔 |
| `static GENERATE_ROD` / `GENERATE_LONG_ROD` / `GENERATE_BOLT_SCREW` | 杆类 |
| `static GENERATE_GEAR` / `GENERATE_SMALL_GEAR` / `GENERATE_ROTOR` / `GENERATE_RING` / `GENERATE_ROUND` / `GENERATE_SPRING` / `GENERATE_SPRING_SMALL` / `GENERATE_FINE_WIRE` / `GENERATE_LENS` / `GENERATE_FRAME` | 其余形态 |
| `static NO_UNIFICATION` / `DISABLE_MATERIAL_RECIPES` | 关统一化/关自动配方 |
| `static DECOMPOSITION_BY_ELECTROLYZING` / `DECOMPOSITION_BY_CENTRIFUGING` / `DISABLE_DECOMPOSITION` | 分解方式 |
| `static EXPLOSIVE` / `FLAMMABLE` / `STICKY` / `PHOSPHORESCENT` / `FIRE_RESISTANT` / `HIGH_SIFTER_OUTPUT` | 物理特性 |
| `static MORTAR_GRINDABLE` / `NO_WORKING` / `NO_SMASHING` / `NO_SMELTING` / `NO_ORE_SMELTING` / `NO_ORE_PROCESSING_TAB` | 加工限制 |
| `static BLAST_FURNACE_CALCITE_DOUBLE` / `BLAST_FURNACE_CALCITE_TRIPLE` / `DISABLE_ALLOY_BLAST` / `DISABLE_ALLOY_PROPERTY` | 高炉相关 |
| `static SOLDER_MATERIAL` / `SOLDER_MATERIAL_BAD` / `SOLDER_MATERIAL_GOOD` | 焊料等级 |
| `static EXCLUDE_BLOCK_CRAFTING_RECIPES` / `EXCLUDE_PLATE_COMPRESSOR_RECIPE` / `EXCLUDE_BLOCK_CRAFTING_BY_HAND_RECIPES` / `FORCE_GENERATE_BLOCK` | 配方排除/强制 |
| `hasFlag(MaterialFlag) : boolean` | 查单个开关 |
| `addFlags(MaterialFlag...) : MaterialFlags` | 批量加开关 |
| `verify(Material) : void` | 校验 |

---

## net.minecraft.world.level.levelgen.FlatLevelSource

jar 内路径: SRG jar → `net/minecraft/world/level/levelgen/FlatLevelSource.class`
脚本中的用法证据: `Dig_limits.js=4`（`Java.loadClass(...)` 后 `getChunkSource().getGenerator() instanceof FlatLevelSource`）
一句话定位: **超平坦世界的区块生成器**；脚本只用它做 `instanceof` 判定，用来在超平坦/虚空世界关闭挖掘深度惩罚。

### 常用成员

| 签名 | 说明 |
|---|---|
| `settings() : FlatLevelGeneratorSettings` | 取平坦世界设置 |
| `getMinY() : int` / `getGenDepth() : int` / `getSeaLevel() : int` | 高度信息 |
| `getSpawnHeight(LevelHeightAccessor) : int` | 出生点高度 |
| `getBaseHeight(int, int, Heightmap$Types, LevelHeightAccessor, RandomState) : int` | 地表高度 |
| `getBaseColumn(int, int, LevelHeightAccessor, RandomState) : NoiseColumn` | 垂直柱 |
| `buildSurface(WorldGenRegion, StructureManager, RandomState, ChunkAccess) : void` | 铺地表 |
| `fillFromNoise(Executor, Blender, RandomState, StructureManager, ChunkAccess) : CompletableFuture` | 填充地形 |
| `applyCarvers(WorldGenRegion, long, RandomState, BiomeManager, StructureManager, ChunkAccess, GenerationStep$Carving) : void` | 挖洞 |
| `createState(HolderLookup, RandomState, long) : ChunkGeneratorStructureState` | 结构状态 |
| `spawnOriginalMobs(WorldGenRegion) : void` | 刷原版生物 |
| `static CODEC : Codec` (字段) | 序列化器 |

ClassDump 原始名（SRG，示例）：`settings`=`m_64191_`、`getMinY`=`m_142062_`、`getGenDepth`=`m_6331_`、`getSeaLevel`=`m_6337_`、
`getSpawnHeight`=`m_142051_`、`buildSurface`=`m_214194_`、`fillFromNoise`=`m_213974_`、`createState`=`m_255169_`、`CODEC`=`f_64164_`。

---

## net.minecraft.world.level.levelgen.NoiseBasedChunkGenerator

jar 内路径: SRG jar → `net/minecraft/world/level/levelgen/NoiseBasedChunkGenerator.class`
脚本中的用法证据: `Dig_limits.js=1`（注释里作为「普通主世界生成器」的对照）
一句话定位: **普通（噪声）世界生成器**；脚本只把它和 `FlatLevelSource` 对比说明判定逻辑。

### 常用成员

| 签名 | 说明 |
|---|---|
| `generatorSettings() : Holder` | 噪声生成设置 |
| `createNoiseChunk(ChunkAccess, StructureManager, Blender, RandomState) : NoiseChunk` | 造噪声块 |
| `createBiomes(Executor, RandomState, Blender, StructureManager, ChunkAccess) : CompletableFuture` | 生成生物群系 |
| `createFluidPicker(NoiseGeneratorSettings) : Aquifer$FluidPicker` | 流体选择器 |
| `stable(ResourceKey) : boolean` | 是否稳定维度 |
| `getMinY() / getGenDepth() / getSeaLevel() : int` | 高度信息 |
| `getBaseHeight(int, int, Heightmap$Types, LevelHeightAccessor, RandomState) : int` | 地表高度 |
| `getBaseColumn(int, int, LevelHeightAccessor, RandomState) : NoiseColumn` | 垂直柱 |
| `buildSurface(...) : void` | 铺地表 |
| `applyCarvers(...) : void` / `fillFromNoise(...) : CompletableFuture` | 挖洞与填充 |
| `spawnOriginalMobs(WorldGenRegion) : void` | 刷生物 |
| `static CODEC : Codec` (字段) | 序列化器 |

---

## com.gregtechceu.gtceu.api.data.tag.TagPrefix$Conditions（脚本写法 `ItemGenerationCondition`）

jar 内路径: gtceu jar → `com/gregtechceu/gtceu/api/data/tag/TagPrefix$Conditions.class`
脚本中的用法证据: `ItemGenerationCondition` 在脚本中出现 5 次（`Worldgen.js` 的 `.generationCondition(ItemGenerationCondition.hasOreProperty)`）
一句话定位: 一组**布尔谓词**，`Worldgen.js` 用它决定自定义矿石前缀在什么条件下才生成物品。

> **注意：`ItemGenerationCondition` 不是类名，GTCEu 里也不存在叫这个名字的类**（全 jar 按 `GenerationCondition` 搜索无结果）。
> 它是 KubeJS 绑定名。绑定证据：`GregTechKubeJSPlugin` 常量池中 `ItemGenerationCondition` 之后没有新的类名字符串（常量池去重），
> 而字符串 `com/gregtechceu/gtceu/api/data/tag/TagPrefix$Conditions` 在此前已入池；且脚本写的 `hasOreProperty` 只在该类上存在。
> 结论可靠但属**推理链**（非一对一相邻），已列入「未找到 / 存疑」。

### 常用成员

| 签名 | 说明 |
|---|---|
| `static hasOreProperty : Predicate` | 有矿石属性时成立（脚本用到） |
| `static hasNoCraftingToolProperty : Predicate` | 无工具属性时成立 |
| `static hasToolProperty : Predicate` | 有工具属性 |
| `static hasGemProperty : Predicate` | 有宝石属性 |
| `static hasDustProperty : Predicate` | 有粉属性 |
| `static hasIngotProperty : Predicate` | 有锭属性 |
| `static hasBlastProperty : Predicate` | 有高炉属性 |
| `static hasRotorProperty : Predicate` | 有转子属性 |

### 附：`Worldgen.js` 里这些链式方法的归属

`Worldgen.js` 写的是 `event.create('ochrum','ore').stateSupplier(...).baseModelLocation(...).unificationEnabled(true).materialIconType(...).generationCondition(...)`，
这些方法来自 GTCEu 的 KubeJS 构建器：

## com.gregtechceu.gtceu.integration.kjs.builders.prefix.TagPrefixBuilder（及其子类）

jar 内路径: gtceu jar → `com/gregtechceu/gtceu/integration/kjs/builders/prefix/TagPrefixBuilder.class`
子类：`.../prefix/BasicTagPrefixBuilder.class`（`event.create(id)` 的 `basic`）、`.../prefix/OreTagPrefixBuilder.class`（`event.create(id,'ore')` 的 `ore`）

| 签名 | 说明 |
|---|---|
| `unificationEnabled(boolean) : TagPrefixBuilder` | 是否参与统一化（`Worldgen.js` 用到） |
| `materialIconType(MaterialIconType) : TagPrefixBuilder` | 设置贴图类型（`Worldgen.js` 用到） |
| `generationCondition(Predicate) : TagPrefixBuilder` | 生成条件（`Worldgen.js` 用到） |
| `idPattern(String)` / `langValue(String) : TagPrefixBuilder` | id 模板与显示名 |
| `materialAmount(long) : TagPrefixBuilder` | 材料消耗量 |
| `generateItem(boolean) : TagPrefixBuilder` | 是否生成物品 |
| `tooltip(BiConsumer) : TagPrefixBuilder` | 悬浮提示 |
| `maxStackSize(int) : TagPrefixBuilder` | 堆叠上限 |
| `setIgnored(Material, ItemLike...) : TagPrefixBuilder` | 忽略某些材料 |
| `addSecondaryMaterial(MaterialStack) : TagPrefixBuilder` | 副材料 |
| `defaultTagPath / prefixTagPath / prefixOnlyTagPath / unformattedTagPath / customTagPath / miningToolTag(String…) : TagPrefixBuilder` | 各类标签路径模板 |
| `miningToolTag(TagKey) : TagPrefixBuilder` | 用标签键指定采掘工具 |
| `register() : TagPrefix` | 完成注册 |
| `OreTagPrefixBuilder` 特有：`stateSupplier(Supplier) : OreTagPrefixBuilder` | 方块状态来源（`Worldgen.js` 用到） |
| `OreTagPrefixBuilder` 特有：`materialSupplier(Supplier)` / `templateProperties(Supplier)` / `doubleDrops(boolean)` / `isSand(boolean)` / `shouldDropAsItem(boolean)` | 矿石前缀专用开关 |

ClassDump 原始输出（`OreTagPrefixBuilder`）：`stateSupplier(Ljava/util/function/Supplier;)Lcom/gregtechceu/gtceu/integration/kjs/builders/prefix/OreTagPrefixBuilder;`、
`baseModelLocation(Lnet/minecraft/resources/ResourceLocation;)Lcom/gregtechceu/gtceu/integration/kjs/builders/prefix/OreTagPrefixBuilder;`

> `Worldgen.js` 还写了 `.baseModelLocation("create:block/ochrum_natural_0")`，该方法在 `OreTagPrefixBuilder` 上，**不在** `TagPrefixBuilder` 上。

---

## net.minecraft.world.entity.item.ItemEntity

jar 内路径: SRG jar → `net/minecraft/world/entity/item/ItemEntity.class`
脚本中的用法证据: `!\import.js=1`（`Java.loadClass('net.minecraft.world.entity.item.ItemEntity')`）、`stressRecipes.js=1`（注释说明「旧版 `new ItemEntity(level,...)` 传包装对象会类型错误 → 改用 `block.popItem()`」）
一句话定位: **掉落的物品实体**；本整合包只 import 备用/作反例说明，实际没有 `new` 它。

### 常用成员

| 签名 | 说明 |
|---|---|
| `ItemEntity(Level, double, double, double, ItemStack)` | 常用构造（x/y/z + 物品） |
| `ItemEntity(Level, double, double, double, ItemStack, double, double, double)` | 带初速度 |
| `ItemEntity(EntityType, Level)` / `ItemEntity(ItemEntity)` | 类型构造/复制构造 |
| `getItem() : ItemStack` | 取物品 |
| `setItem(ItemStack) : void` | 换物品 |
| `getAge() : int` | 存在时长 |
| `setPickUpDelay(int)` / `setDefaultPickUpDelay()` / `setNoPickUpDelay()` / `setNeverPickUp()` / `hasPickUpDelay() : boolean` | 拾取延迟族 |
| `setUnlimitedLifetime()` / `setExtendedLifetime()` | 寿命设置 |
| `setThrower(UUID)` / `setTarget(UUID)` / `getOwner() : Entity` | 投掷者/吸引目标 |
| `getSpin(float) : float` | 旋转角 |
| `tick() : void` / `playerTouch(Player) : void` / `hurt(DamageSource, float) : boolean` | 生命周期 |
| `merge(ItemStack, ItemStack, int) : ItemStack` / `tryToMerge(ItemEntity) : void` / `areMergable(...) : boolean` / `mergeWithNeighbours() : void` | 合并逻辑 |
| `makeFakeItem() : void` | 变成假物品（不参与合并等） |
| `readAdditionalSaveData(CompoundTag)` / `addAdditionalSaveData(CompoundTag) : void` | NBT 存取 |
| `copy() : ItemEntity` | 复制实体 |
| `changeDimension(ServerLevel) : Entity` / `fireImmune() : boolean` / `isAttackable() : boolean` | 其他实体行为 |
| `getName() : Component` | 显示名（掉落物名） |

ClassDump 原始名（SRG，示例）：`getItem`=`m_32055_`、`setItem`=`m_32045_`、`getAge`=`m_32059_`、`setPickUpDelay`=`m_32010_`、`tick`=`m_8119_`、`hurt`=`m_6469_`。

---

## net.minecraft.world.level.block.entity.BlockEntity

jar 内路径: SRG jar → `net/minecraft/world/level/block/entity/BlockEntity.class`
脚本中的用法证据: `stressRecipes.js=1`（`const be = block.entity   // 原始 BlockEntity（无则 null）`；同文件还用 `be.serializeNBT()` / `be['deserializeNBT(net.minecraft.nbt.Tag)'](nbt)`）
一句话定位: **方块实体基类**；`shaozhuan.js`、`stressRecipes.js` 里的 `block.entity` 返回的就是它。

### 常用成员

| 签名 | 说明 |
|---|---|
| `getLevel() : Level` | 所在世界 |
| `setLevel(Level) : void` / `hasLevel() : boolean` | 设置/判断世界 |
| `getBlockPos() : BlockPos` | 坐标 |
| `getBlockState() : BlockState` | 方块状态 |
| `getType() : BlockEntityType` | 方块实体类型 |
| `setChanged() : void` | 标记已修改待保存（脚本常用） |
| `saveWithFullMetadata() : CompoundTag` | 带完整元数据存 NBT |
| `saveWithId() : CompoundTag` / `saveWithoutMetadata() : CompoundTag` | 其余存档形式 |
| `saveAdditional(CompoundTag) : void` | 子类扩展点 |
| `load(CompoundTag) : void` | 读 NBT |
| `getUpdateTag() : CompoundTag` / `getUpdatePacket() : Packet` | 同步 |
| `saveToItem(ItemStack) : void` | 存进物品（如箱子被破坏） |
| `isRemoved() : boolean` / `setRemoved() : void` / `clearRemoved() : void` | 移除状态 |
| `triggerEvent(int, int) : boolean` | 触发方块事件 |
| `getPosFromTag(CompoundTag) : BlockPos` | 从 NBT 读坐标 |
| `setBlockState(BlockState) : void` | 换状态 |
| `fillCrashReportCategory(CrashReportCategory) : void` | 崩溃报告信息 |
| `onlyOpCanSetNbt() : boolean` | 是否限管理员改 NBT |
| `static loadStatic(BlockPos, BlockState, CompoundTag) : BlockEntity` | 静态读取 |

ClassDump 原始名（SRG，示例）：`getLevel`=`m_58904_`、`setLevel`=`m_142339_`、`getBlockPos`=`m_58899_`、`setChanged`=`m_6596_`/`m_155232_`、`load`=`m_142466_`、
`saveWithFullMetadata`=`m_187480_`、`getUpdateTag`=`m_5995_`、`getUpdatePacket`=`m_58483_`、`setRemoved`=`m_7651_`、`saveToItem`=`m_187476_`。

> NBT 的 `serializeNBT()` / `deserializeNBT(Tag)` 来自 Forge 的 `INBTSerializable` 接口，**不在这两个类的 ClassDump 输出里**，
> 脚本里必须用 `be['deserializeNBT(net.minecraft.nbt.Tag)'](nbt)` 这种带签名的下标写法来消歧。

---

## snownee.jade.api.BlockAccessor（`client_scripts/example.js` 经 `Java.loadClass` 使用）

jar 内路径: `Jade-1.20.1-Forge-11.13.3.jar` → `snownee/jade/api/BlockAccessor.class`
脚本中的用法证据: `client_scripts/example.js`（`let $BlockAccessor = Java.loadClass("snownee.jade.api.BlockAccessor")`，随后 `accessor instanceof $BlockAccessor` 并取 `acc.player / acc.level / acc.position`）
一句话定位: Jade 提供给提示回调的**方块访问器**，用来读取被看方块及其上下文。

### 常用成员（本类自身）

| 签名 | 说明 |
|---|---|
| `getBlock() : Block` | 被看的方块 |
| `getBlockState() : BlockState` | 方块状态 |
| `getBlockEntity() : BlockEntity` | 方块实体（可能为 null） |
| `getPosition() : BlockPos` | 坐标（脚本用 `acc.position`） |
| `getSide() : Direction` | 命中面 |
| `isFakeBlock() : boolean` / `getFakeBlock() : ItemStack` | 假方块（如 EMI 预览） |
| `getAccessorType() : Class` | 访问器类型 |

### 继承自 `snownee.jade.api.Accessor`（`snownee/jade/api/Accessor.class`）

| 签名 | 说明 |
|---|---|
| `getLevel() : Level` | 世界（脚本用 `acc.level`） |
| `getPlayer() : Player` | 玩家（脚本用 `acc.player`） |
| `getServerData() : CompoundTag` | 服务端下发的数据 |
| `getHitResult() : HitResult` | 命中结果 |
| `getPickedResult() : ItemStack` | 中键选取结果 |
| `isServerConnected() : boolean` | 是否连了服务端 |
| `showDetails() : boolean` | 是否显示详情 |
| `getTarget() : Object` | 被访问目标 |
| `toNetwork(FriendlyByteBuf) : void` / `verifyData(CompoundTag) : boolean` | 同步与校验 |

> `example.js` 用的 `accessor instanceof $BlockAccessor` 判定是必要的：Jade 回调可能传入实体/流体等其他访问器。

---

## net.minecraftforge.event.entity.player.PlayerEvent$BreakSpeed

jar 内路径: `forge-1.20.1-47.4.16-universal.jar` → `net/minecraftforge/event/entity/player/PlayerEvent$BreakSpeed.class`
（该 jar 不在工作区内：`G:\Desktop\minecraft\.minecraft\libraries\net\minecraftforge\forge\1.20.1-47.4.16\`）
脚本中的用法证据: `startup_scripts/example.js`（`ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerEvent$BreakSpeed', ...)`，内部取 `event.state`、`event.entity`，并 `event.cancel()`）
一句话定位: **玩家挖掘方块速度事件**，用来禁掉「工具不对」的挖掘。

### 常用成员（本类自身）

| 签名 | 说明 |
|---|---|
| `BreakSpeed(Player, BlockState, float, BlockPos)` | 构造器 |
| `getState() : BlockState` | 被挖方块状态（脚本用 `event.state`） |
| `getOriginalSpeed() : float` | 原始速度 |
| `getNewSpeed() : float` / `setNewSpeed(float) : void` | 读/改最终速度（事件核心） |
| `getPosition() : Optional` | 方块坐标（注意返回 `Optional`） |

### 继承成员

| 签名 | 说明 |
|---|---|
| `PlayerEvent.getEntity() : Player` | 玩家（脚本用 `event.entity`；另有 `LivingEntity`/`Entity` 两个桥接重载） |
| `Event.cancel() : void` | 取消事件（脚本用到） |
| `Event.setCanceled(boolean) : void` / `isCanceled() : boolean` | 取消状态读写 |
| `Event.isCancelable() : boolean` | 是否可取消 |
| `Event.hasResult() : boolean` / `getResult() : Event$Result` / `setResult(Event$Result) : void` | 结果枚举（可取消事件不用） |

---

## net.minecraftforge.event.level.BlockEvent$PortalSpawnEvent

jar 内路径: forge universal jar → `net/minecraftforge/event/level/BlockEvent$PortalSpawnEvent.class`
脚本中的用法证据: `startup_scripts/example.js`（`ForgeEvents.onEvent('net.minecraftforge.event.level.BlockEvent$PortalSpawnEvent', ...)`，取 `event.getPos()`、`event.getLevel()`，再 `event.setCanceled(true)`）
一句话定位: **传送门即将生成事件**，`example.js` 用它禁止在 Y > -400 的主世界生成传送门。

### 常用成员（本类自身）

| 签名 | 说明 |
|---|---|
| `PortalSpawnEvent(LevelAccessor, BlockPos, BlockState, PortalShape)` | 构造器 |
| `getPortalSize() : PortalShape` | 即将生成的传送门形状 |

### 继承成员（`net/minecraftforge/event/level/BlockEvent`）

| 签名 | 说明 |
|---|---|
| `getLevel() : LevelAccessor` | 世界（脚本用到） |
| `getPos() : BlockPos` | 生成位置（脚本用到） |
| `getState() : BlockState` | 触发方块状态 |
| `Event.setCanceled(boolean) : void` / `cancel() : void` / `isCanceled() : boolean` | 取消事件（脚本用到） |

> 注意：`getPos()`/`getLevel()` **不在** `PortalSpawnEvent` 自己身上，是父类 `BlockEvent` 的方法；子类里同名的只有 `getPortalSize()`。

---

## 已按要求跳过的类

`dev.latvian.mods.kubejs.util.JsonIO`（`example.js=2`、`Dig_limits.js=5`）：按要求跳过（已存在于现有文档）。
此处只记录路径以便核对：`kubejs-forge-2001.6.5-build.26.jar` → `dev/latvian/mods/kubejs/util/JsonIO.class`；脚本全局名 `JsonIO` 绑定到它（常量池相邻证据）。

---

## 数据来源与命令

工具：`G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis-test\tools\ClassDump.ps1`（纯 PowerShell .class 解析器）。
所有命令均以 `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force` 开头（未执行任何外部 exe，未调用 javap/java）。

### A. 用到的 jar（路径均经 `Test-Path` 确认存在）

| 代号 | 路径 | 类数 |
|---|---|---|
| MC（混淆） | `G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\Industrial Genesis.jar` | 7436 |
| SRG | `G:\Desktop\minecraft\.minecraft\libraries\net\minecraft\client\1.20.1-20230612.114412\client-1.20.1-20230612.114412-srg.jar` | 7436 |
| FORGE | `G:\Desktop\minecraft\.minecraft\libraries\net\minecraftforge\forge\1.20.1-47.4.16\forge-1.20.1-47.4.16-universal.jar` | 1169 |
| EVENTBUS | `G:\Desktop\minecraft\.minecraft\libraries\net\minecraftforge\eventbus\6.2.33\eventbus-6.2.33.jar` | — |
| GTCEU | `G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\mods\gtceu-1.20.1-7.5.3.jar` | 2182 |
| JADE | `G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\mods\Jade-1.20.1-Forge-11.13.3.jar` | 242 |
| KJS | `G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\mods\kubejs-forge-2001.6.5-build.26.jar` | 831 |
| RHINO | `G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\mods\rhino-forge-2001.2.3-build.10.jar` | 含 `mm.jsmappings` |

SRG / FORGE 的位置来自实例日志实证：

```
Select-String -LiteralPath '...\Industrial Genesis-test\logs\debug.log' -Pattern 'libraries\\net\\minecraftforge|forge-1\.20\.1'
Select-String -LiteralPath '...\Industrial Genesis-test\logs\latest.log'  -Pattern 'libraries|forge-1\.20'
# 命中：G:\Desktop\minecraft\.minecraft\libraries\net\minecraftforge\forge\1.20.1-47.4.16\forge-1.20.1-47.4.16-universal.jar
# 命中：union:/G:/Desktop/minecraft/.minecraft/libraries/net/minecraft/client/1.20.1-20230612.114412/client-1.20.1-20230612.114412-srg.jar
```

### B. 确认「类在 jar 里的真实路径」的命令（先确认路径，再 ClassDump）

```powershell
Add-Type -AssemblyName System.IO.Compression.FileSystem
$z = [System.IO.Compression.ZipFile]::OpenRead($jar)
$all = @($z.Entries | Where-Object { $_.FullName -like '*.class' } | ForEach-Object { $_.FullName })
$z.Dispose()
@($all | Where-Object { $_ -match '<正则，如 /Items\.class$>' })
```

用它逐个确认了下列路径（全部命中，无一 `MISS`）：

```
net/minecraft/world/item/Items.class                              net/minecraft/tags/TagKey.class
net/minecraft/world/level/block/Block.class                       net/minecraft/world/level/block/Blocks.class
net/minecraft/world/item/crafting/Ingredient.class                net/minecraft/network/chat/Component.class
net/minecraft/world/entity/item/ItemEntity.class                  net/minecraft/world/level/block/entity/BlockEntity.class
net/minecraft/world/level/levelgen/FlatLevelSource.class          net/minecraft/world/level/levelgen/NoiseBasedChunkGenerator.class
net/minecraftforge/event/entity/player/PlayerEvent$BreakSpeed.class
net/minecraftforge/event/level/BlockEvent$PortalSpawnEvent.class
net/minecraftforge/event/level/BlockEvent.class                   net/minecraftforge/event/entity/player/PlayerEvent.class
net/minecraftforge/eventbus/api/Event.class
com/gregtechceu/gtceu/common/data/GTMaterials.class
com/gregtechceu/gtceu/api/data/chemical/material/properties/PropertyKey.class
com/gregtechceu/gtceu/api/data/chemical/material/properties/OreProperty.class
com/gregtechceu/gtceu/api/data/chemical/material/info/MaterialIconType.class
com/gregtechceu/gtceu/api/data/chemical/material/info/MaterialIconSet.class
com/gregtechceu/gtceu/api/data/chemical/material/info/MaterialFlags.class
com/gregtechceu/gtceu/api/data/tag/TagPrefix$Conditions.class
com/gregtechceu/gtceu/integration/kjs/builders/prefix/TagPrefixBuilder.class
com/gregtechceu/gtceu/integration/kjs/builders/prefix/BasicTagPrefixBuilder.class
com/gregtechceu/gtceu/integration/kjs/builders/prefix/OreTagPrefixBuilder.class
com/gregtechceu/gtceu/api/data/chemical/material/Material.class
snownee/jade/api/BlockAccessor.class                              snownee/jade/api/Accessor.class
dev/latvian/mods/kubejs/bindings/BlockWrapper.class               dev/latvian/mods/kubejs/bindings/IngredientWrapper.class
dev/latvian/mods/kubejs/bindings/TextWrapper.class                dev/latvian/mods/kubejs/bindings/ItemWrapper.class
dev/latvian/mods/kubejs/util/JsonIO.class
```

### C. 实际执行过的 ClassDump 命令

```powershell
$T = 'G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis-test\tools\ClassDump.ps1'

# MC / Forge
& $T -Jar $SRG   -Class 'net/minecraft/world/level/levelgen/FlatLevelSource.class' -OnlyPublic -Brief -Diag
& $T -Jar $SRG   -Class 'net/minecraft/tags/TagKey.class'                  -OnlyPublic -Fields
& $T -Jar $SRG   -Class 'net/minecraft/world/entity/item/ItemEntity.class' -OnlyPublic -Fields
& $T -Jar $SRG   -Class 'net/minecraft/world/level/block/entity/BlockEntity.class' -OnlyPublic -Fields
& $T -Jar $SRG   -Class 'net/minecraft/world/item/crafting/Ingredient.class' -OnlyPublic -Fields
& $T -Jar $SRG   -Class 'net/minecraft/network/chat/Component.class'       -OnlyPublic -Fields
& $T -Jar $SRG   -Class 'net/minecraft/world/item/Items.class'             -OnlyPublic -Fields
& $T -Jar $SRG   -Class 'net/minecraft/world/level/levelgen/NoiseBasedChunkGenerator.class' -OnlyPublic -Fields
& $T -Jar $SRG   -Class 'net/minecraft/world/level/block/Block.class'      -OnlyPublic -Fields
& $T -Jar $FORGE -Class 'net/minecraftforge/event/entity/player/PlayerEvent$BreakSpeed.class' -OnlyPublic -Brief
& $T -Jar $FORGE -Class 'net/minecraftforge/event/level/BlockEvent$PortalSpawnEvent.class'   -OnlyPublic -Brief
& $T -Jar $FORGE -Class 'net/minecraftforge/event/level/BlockEvent.class'  -OnlyPublic -Brief
& $T -Jar $FORGE -Class 'net/minecraftforge/event/entity/player/PlayerEvent.class' -OnlyPublic -Brief
& $T -Jar $EVENTBUS -Class 'net/minecraftforge/eventbus/api/Event.class'   -OnlyPublic -Brief

# GTCEu
& $T -Jar $GTCEU -Class 'com/gregtechceu/gtceu/common/data/GTMaterials.class' -OnlyPublic -Brief -Fields
& $T -Jar $GTCEU -Class 'com/gregtechceu/gtceu/common/data/GTMaterials.class' -OnlyPublic        # 取方法原始描述符
& $T -Jar $GTCEU -Class 'com/gregtechceu/gtceu/api/data/chemical/material/properties/PropertyKey.class' -OnlyPublic -Brief -Fields
& $T -Jar $GTCEU -Class 'com/gregtechceu/gtceu/api/data/chemical/material/properties/OreProperty.class' -OnlyPublic -Brief
& $T -Jar $GTCEU -Class 'com/gregtechceu/gtceu/api/data/chemical/material/info/MaterialIconType.class'  -OnlyPublic -Brief -Fields
& $T -Jar $GTCEU -Class 'com/gregtechceu/gtceu/api/data/chemical/material/info/MaterialIconSet.class'   -OnlyPublic -Brief -Fields
& $T -Jar $GTCEU -Class 'com/gregtechceu/gtceu/api/data/chemical/material/info/MaterialFlags.class'     -OnlyPublic -Brief -Fields
& $T -Jar $GTCEU -Class 'com/gregtechceu/gtceu/api/data/tag/TagPrefix$Conditions.class' -OnlyPublic -Brief -Fields
& $T -Jar $GTCEU -Class 'com/gregtechceu/gtceu/integration/kjs/builders/prefix/TagPrefixBuilder.class'      -OnlyPublic -Brief
& $T -Jar $GTCEU -Class 'com/gregtechceu/gtceu/integration/kjs/builders/prefix/BasicTagPrefixBuilder.class' -OnlyPublic -Brief
& $T -Jar $GTCEU -Class 'com/gregtechceu/gtceu/integration/kjs/builders/prefix/OreTagPrefixBuilder.class'   -OnlyPublic -Brief
& $T -Jar $GTCEU -Class 'com/gregtechceu/gtceu/api/data/chemical/material/Material.class' -OnlyPublic -Brief

# Jade / KubeJS
& $T -Jar $JADE -Class 'snownee/jade/api/BlockAccessor.class' -OnlyPublic -Brief
& $T -Jar $JADE -Class 'snownee/jade/api/Accessor.class'      -OnlyPublic -Brief
& $T -Jar $KJS  -Class 'dev/latvian/mods/kubejs/bindings/BlockWrapper.class'      -OnlyPublic -Fields
& $T -Jar $KJS  -Class 'dev/latvian/mods/kubejs/bindings/IngredientWrapper.class' -OnlyPublic -Fields
& $T -Jar $KJS  -Class 'dev/latvian/mods/kubejs/bindings/TextWrapper.class'       -OnlyPublic -Fields
& $T -Jar $KJS  -Class 'dev/latvian/mods/kubejs/bindings/ItemWrapper.class'       -OnlyPublic -Fields
```

### D. 原版类「SRG 名 → 官方名」的换算依据（本文档中所有原版成员名由此得到）

SRG jar 里成员名是 `m_*`/`f_*`，而脚本看到的是官方名。换算用两个**本机已有**的映射文件，全程纯 PowerShell：

```
G:\Desktop\minecraft\.minecraft\libraries\de\oceanlabs\mcp\mcp_config\1.20.1-20230612.114412\mcp_config-1.20.1-20230612.114412-mappings-merged.txt
    # tsrg2 格式：`<混淆类名> <官方类名>`，成员行 `\t<混淆成员> <描述符> <SRG成员>`（字段为 `\t<混淆> <SRG>`）
G:\Desktop\minecraft\.minecraft\libraries\net\minecraft\client\1.20.1-20230612.114412\client-1.20.1-20230612.114412-mappings.txt
    # Mojang proguard 格式：`<官方类名> -> <混淆类名>:`，成员行 `    <类型> <官方名> -> <混淆名>`
```

流程：① 从 merged 文件取出目标类的 `混淆成员 ↔ SRG 成员`；② 从 proguard 文件取出同一混淆类的 `混淆成员 ↔ 官方成员`；③ 以「混淆成员名 + 规范化描述符」为键连接。
命中率：TagKey 20/20、ItemEntity 57/57、BlockEntity 40/40、NoiseBasedChunkGenerator 41/41、FlatLevelSource 22/23、Ingredient 23/28、Component 24/26、Items 1263/1264。
未命中的少量条目是桥接方法/lambda（它们的官方名形如 `lambda$xxx$0` 或 `test(Object)` 桥接），本文档未采用。

**一个必须记录的坑**：PowerShell 的 `@{}` 与 `New-Object` 哈希表默认**大小写不敏感**，而混淆成员名**区分大小写**
（`Items` 里 `b` = `STONE`，`B` = `ACACIA_PLANKS`；`hy` = `TERRACOTTA`，`hY` = `ORANGE_STAINED_GLASS_PANE`）。
第一版脚本因此把约一半的 `Items` 字段名映射错；改用
`[System.Collections.Generic.Dictionary[string,string]]::new([System.StringComparer]::Ordinal)` 后修正，上表为修正后的结果。

同时记录 `ClassDump.ps1` 的一个输出格式细节（解析时踩到过）：方法行是**名字与描述符直接相连**（如 `  S get(Ljava/lang/String;)Lcom/...;`），
字段行才有空格（如 `  S F f_42199_ Lnet/minecraft/world/item/Item;`）。

### E. KubeJS / GTCEu「绑定名 → 真实类」的取证命令

```powershell
# 从插件类常量池里按顺序取出可打印 ASCII 字符串，观察「绑定名」后面紧跟的类名字符串
Add-Type -AssemblyName System.IO.Compression.FileSystem
$z=[System.IO.Compression.ZipFile]::OpenRead($jar)
$e=$z.Entries|Where-Object{$_.FullName -eq 'dev/latvian/mods/kubejs/BuiltinKubeJSPlugin.class'}   # 或 com/gregtechceu/gtceu/integration/kjs/GregTechKubeJSPlugin.class
$ms=New-Object System.IO.MemoryStream; $e.Open().CopyTo($ms); $z.Dispose()
$lat=[System.Text.Encoding]::GetEncoding(28591).GetString($ms.ToArray())
[regex]::Matches($lat,'[\x20-\x7E]{2,}') | ForEach-Object { $_.Value }
```

### F. 脚本侧的用法统计命令

```powershell
$base='G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\kubejs'
# 全部 GTMaterials.X 引用及其频次
Get-ChildItem -LiteralPath $base -Recurse -Filter '*.js' | ForEach-Object {
  $t = Get-Content -LiteralPath $_.FullName -Raw -Encoding UTF8
  [regex]::Matches($t,'GTMaterials\.([A-Za-z0-9_]+)') | ForEach-Object { $_.Groups[1].Value }
} | Group-Object | Sort-Object Count -Descending
```

---

## 未找到 / 存疑

1. **`Items`（shaozhuan.js=8）是误报。** 那 8 处是 NBT 复合标签的键 `nbt.Items`（`shaozhuan.js` 第 67/69/92/96/98 行的 `nbt.Items.size()`、`nbt.Items.push(...)`、`nbt.Items.get(i)`），
   与 `net.minecraft.world.item.Items` 无关。`Dig_limits.js:33`、`startup_scripts/example.js:38` 里的 `Items` 也只是 JSDoc 注释里的 `Internal.ItemStack`。
   → **本整合包脚本实际上没有直接引用 `Items` 类**，本文档该节只给参考用示例。
   （我搜过的：全部 `kubejs/**/*.js` 的 `Items`、`GTMaterials\.`、以及三个 jar 的 `*.class` 条目正则。）

2. **`LIGNITE` 不是 `GTMaterials` 的字段。** 661 个 public 字段里没有 `LIGNITE`。脚本里的 `LIGNITE` 全部来自 `ore.js` 第 6/12/18/24/29 行的 `GTMaterialIconSet.LIGNITE`
   （已确认 `MaterialIconSet.LIGNITE : MaterialIconSet` 存在）。

3. **`Al2O3`、`PbS`、`ZnS`、`CaF2`、`HgS` 不是 `GTMaterials` 的字段名。** 这 5 个字符串在脚本里只出现在 `Metallurgy.js` 的**注释**中（第 60、112–115、125 行的化学式说明），不是代码引用。
   `GTMaterials` 里也没有 `Alumina`、`Corundum`、`Fluorite`、`CalciumFluoride` 这些猜测名（已逐个查证不存在）。
   语义上最接近的既有材料（均已确认存在）：`PbS`→`Galena`、`ZnS`→`ZincSulfide`（及 `Sphalerite`）、`HgS`→`Cinnabar`；`Al2O3`/`CaF2` 在 GTCEu 里没有对应材料
   （`ores.js` 正是为此**新建**了 `fluorite` 材料，用 `1x calcium + 2x fluorine` 表示 CaF2）。

4. **`GTMaterialIconType` / `GTMaterialIconSet` / `GTMaterialFlags` 都不是真实类名。** 真实类分别是
   `...material.info.MaterialIconType` / `MaterialIconSet` / `MaterialFlags`（绑定别名证据见上文常量池相邻字符串）。

5. **`ItemGenerationCondition` 不是真实类名，GTCEu 全 jar 无此名的类。** 判断它绑定到 `com.gregtechceu/gtceu/api/data/tag/TagPrefix$Conditions`
   （依据：常量池顺序 + 该类上确实有 `hasOreProperty`，与脚本写法吻合）。属推理结论，非一对一直接证据。

6. **`Block` / `Ingredient` / `Component` / `Item` / `Blocks` / `Items` 不是原版类本身**，而是 KubeJS 全局包装类
   （`BlockWrapper` / `IngredientWrapper` / `TextWrapper` / `ItemWrapper` / 原版 `Blocks` / 原版 `Items`）。脚本里 `Block.getBlock(...)`、`Ingredient.of('#tag')` 走的是包装类的方法。

7. **任务给出的 MC+Forge 主 jar 无法用于本任务。** `Industrial Genesis.jar` 是混淆包（类名 `bwp`/`eiu`），无 `net/minecraft/world/**` 可读类名；
   可读类名的 jar 在**工作区之外**（SRG 仓库），本会话只读取、未写入。若后续要写工作区内的路径，请用 SRG jar 的绝对路径。

8. **原版成员名带推导成分。** ClassDump 在 SRG jar 上只能给出 `m_*`/`f_*`；本文档表中给出的官方名是用两个本机映射文件换算而来（方法见「数据来源」D 节），
   并非 ClassDump 直接输出。表中已按类别标注了 ClassDump 的原始名以便复核。`FlatLevelSource`、`Ingredient`、`Component`、`Items` 各有 1–5 个成员未命中（桥接/lambda），未列出。

9. **`PlayerEvent$BreakSpeed.getPos()` 不存在。** 该类只有 `getPosition() : Optional`（返回 `Optional`，用起来要拆包）；
   该事件里也没有 `getLevel()`，需要世界得从 `getEntity().level()` 取。`BlockEvent$PortalSpawnEvent` 的 `getPos()`/`getLevel()` 来自父类 `BlockEvent`。

10. **`BlockAccessor` 自身没有 `getPlayer()` / `getLevel()`。** 它们继承自 `snownee.jade.api.Accessor`；`example.js` 写的 `acc.player` / `acc.level` 能成立是因为 Jade 在 JS 侧暴露了同名访问器。

11. **`GTMaterials` 没有 `getAll()` 之类方法。** public 成员只有 `get(String)`、`init()`、`<init>()` 与 661 个材料字段；
    材料总表在 `GTMaterialRegistry`（绑定到 `com.gregtechceu/gtceu/common/unification/material/MaterialRegistryManager`，`getInstance()` 取单例）上，本文档未展开。
