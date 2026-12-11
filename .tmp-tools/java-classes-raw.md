# Java 类参考（素材稿）

本文档是《KubeJS 中文文档》`\part{java类}` 那一章的「Java 类参考」素材，覆盖 7 个类：
`java.math.BigInteger`、`java.math.BigDecimal`、`net.minecraft.world.item.Item`、
`net.minecraft.world.level.block.Block`、`net.minecraft.world.entity.Entity`、
`net.minecraft.world.phys.AABB`、`dev.latvian.mods.kubejs.util.JsonIO`。

收录条数（每类都落在 30–70 区间内）：BigInteger 48、BigDecimal 50、Item 62、Block 70、
Entity 70、AABB 49、JsonIO 18。

## 阅读前必看：三件事

**1. 本文档的签名来自真实 `.class` 文件，不是记忆。** 每一条方法名与参数/返回类型都来自
`tools\ClassDump.ps1` 对 jar 内 `.class` 的解析输出，逐条命令记在文末
[「数据来源与命令」](#数据来源与命令)，可原样重跑复核。`Vec3`、`List<T>`、`Optional<Vec3>`
这类**泛型参数**在 class 文件里已被擦除，是我按方法名+返回值补的，属推断（见各节的「未能确认」）。

**2. Minecraft 的成员在运行时是 SRG 名，脚本里写的是可读名。** 本实例是 Forge 1.20.1，
游戏类里的成员名被混淆成 `m_41459_` / `f_41395_` 这种形式（实测：`.mixin.out` 里的运行时类转储
全是 `m_xxxxx_`）。脚本里能写 `item.getMaxStackSize()`，是因为 **Rhino 自带一张转换表**：

* 表文件：`mods\rhino-forge-2001.2.3-build.10.jar` 内的 `mm.jsmappings`（gzip + 自定义二进制，
  实测格式是「长度前缀的 `SRG 名` + 长度前缀的 `JS 名`」成对出现，共 54340 条，0 冲突）。
* 加载它的类：`dev.latvian.mods.rhino.mod.util.MinecraftRemapper.load(InputStream, boolean)`。
* 于是 `m_41459_` → `getMaxStackSize`、`m_7500_` → `isCreative`、`m_41720_` → `getItem`。
  本文档**已经把签名里的名字翻成了脚本可读名**；复核时原始输出会是 SRG 名。

**3. KubeJS 给游戏类追加的方法带 `kjs$` 前缀，脚本里去掉前缀。**
依据是 Rhino 的 `@RemapPrefixForJS("kjs$")` 注解（实测 `ItemKJS.class` 常量池里同时存在字符串
`kjs$` 与注解名 `RemapPrefixForJS`）。例如 Java 里叫 `kjs$getId`，脚本写 `item.getId()`。
下文凡属 KubeJS 追加的都单独分组标出。

**类过滤器（能否 `Java.loadClass`）**：实测 `BuiltinKubeJSPlugin` 的白名单里有
`net.minecraft`、`java.math.BigInteger`、`java.math.BigDecimal`、`dev.latvian.mods.kubejs`，
所以这 7 个类**都能**用 `Java.loadClass(...)` 拿到。`BuiltinKubeJSForgePlugin` 里另有
`net.minecraftforge` / `net.minecraftforge.fml` / `cpw.mods.modlauncher` 等受控项
（已知实测：`net.minecraftforge.fml.loading.FMLEnvironment` 被拦，报
`Class is not allowed by class filter!`）。另有用户可编辑的 `kubejs.classfilter.txt`
（由 `KubeJSPlugins` 读取）可追加规则。

**同名坑**：`Item`、`Block` 在 KubeJS 里是**全局包装器**（`ItemWrapper` / `BlockWrapper`，
提供 `Item.of(...)`、`Item.getItem(...)`、`Block.getBlock(...)`），不是 MC 的类。
要调 MC 的静态成员（如 `Item.byId`），必须 `Java.loadClass('net.minecraft.world.item.Item')`。
`Entity` 没有同名全局。

---

## java.math.BigInteger

来源: `rt.jar`（JDK 8，`H:\java\java8\lib\rt.jar`）:: `java/math/BigInteger.class`

一句话定位: 任意精度整数。JS 的 `number` 超过 2^53-1 就开始丢精度，需要精确大整数运算
（累计产出、哈希、超大配方计算）时用它。**它是不可变的**：`add`/`multiply` 等都返回**新对象**，
原对象一个字节都不改 —— 必须写成 `a = a.add(b)`，`a.add(b)` 单独一行等于什么都没做。

### 常用方法

#### 常量与构造

| 签名 | 说明 |
|---|---|
| `BigInteger.ZERO: BigInteger`（静态字段） | 常量 0 |
| `BigInteger.ONE: BigInteger`（静态字段） | 常量 1 |
| `BigInteger.TEN: BigInteger`（静态字段） | 常量 10 |
| `new BigInteger(String): BigInteger` | 由十进制字符串构造 |
| `new BigInteger(String, int): BigInteger` | 按指定进制构造（如 16 进制） |
| `new BigInteger(byte[]): BigInteger` | 由大端二进制补码字节构造 |
| `BigInteger.valueOf(long): BigInteger` | 由 long 构造，最常用的入口 |

#### 算术（全部返回新对象）

| 签名 | 说明 |
|---|---|
| `add(BigInteger): BigInteger` | 加法，返回新对象 |
| `subtract(BigInteger): BigInteger` | 减法，返回新对象 |
| `multiply(BigInteger): BigInteger` | 乘法，返回新对象 |
| `divide(BigInteger): BigInteger` | 整除，向零取整，除数为 0 抛异常 |
| `remainder(BigInteger): BigInteger` | 取余，符号跟被除数 |
| `divideAndRemainder(BigInteger): BigInteger[]` | 一次算出商和余数，返回长度 2 数组 |
| `pow(int): BigInteger` | 幂运算，指数必须非负 |
| `abs(): BigInteger` | 绝对值 |
| `negate(): BigInteger` | 取相反数 |
| `signum(): int` | 返回 -1 / 0 / 1 |
| `gcd(BigInteger): BigInteger` | 最大公约数 |
| `min(BigInteger): BigInteger` | 较小者 |
| `max(BigInteger): BigInteger` | 较大者 |
| `mod(BigInteger): BigInteger` | 取模，结果恒非负 |
| `modPow(BigInteger, BigInteger): BigInteger` | 模幂，做快速幂时用 |
| `modInverse(BigInteger): BigInteger` | 模逆元，不存在时抛异常 |

#### 位运算

| 签名 | 说明 |
|---|---|
| `and(BigInteger): BigInteger` | 按位与 |
| `or(BigInteger): BigInteger` | 按位或 |
| `xor(BigInteger): BigInteger` | 按位异或 |
| `not(): BigInteger` | 按位取反 |
| `andNot(BigInteger): BigInteger` | 先取反再与 |
| `shiftLeft(int): BigInteger` | 左移，等价乘 2^n |
| `shiftRight(int): BigInteger` | 右移，等价整除 2^n |
| `testBit(int): boolean` | 第 n 位是否为 1 |
| `setBit(int): BigInteger` | 把第 n 位置 1，返回新对象 |
| `clearBit(int): BigInteger` | 把第 n 位清 0，返回新对象 |
| `flipBit(int): BigInteger` | 翻转第 n 位，返回新对象 |
| `getLowestSetBit(): int` | 最低非零位下标，全 0 时返回 -1 |
| `bitLength(): int` | 不含符号位的最小二进制位数 |
| `bitCount(): int` | 二进制中 1 的个数 |

#### 比较与判定

| 签名 | 说明 |
|---|---|
| `compareTo(BigInteger): int` | 大小比较，返回负/零/正 |
| `equals(Object): boolean` | 数值相等判定 |
| `isProbablePrime(int): boolean` | 素性检测，参数是可靠性 |

#### 进制与类型转换

| 签名 | 说明 |
|---|---|
| `toString(): String` | 转十进制字符串（输出用这个） |
| `toString(int): String` | 转指定进制的字符串 |
| `intValue(): int` | 截断转 int，溢出会丢高位 |
| `longValue(): long` | 截断转 long，可能丢高位 |
| `doubleValue(): double` | 转 double，可能丢精度 |
| `intValueExact(): int` | 精确转 int，溢出抛异常 |
| `longValueExact(): long` | 精确转 long，溢出抛异常 |
| `toByteArray(): byte[]` | 转大端二进制补码字节数组 |

### 用法示例

```js
// server_scripts/bigint.js —— 精确大整数累计（总产出、哈希之类）
;(function () {
  const BigInteger = Java.loadClass('java.math.BigInteger')

  // 静态常量：BigInteger.ZERO / ONE / TEN，不要写 new BigInteger('0')
  let total = BigInteger.ZERO

  // long -> BigInteger 用 valueOf，最省事
  const perTick = BigInteger.valueOf(1000000000000)
  total = total.add(perTick)        // 不可变：必须把返回值接回来
  total = total.multiply(BigInteger.TEN)
  total = total.pow(2)              // 1e26

  console.info('[BIGINT] total=' + total.toString())   // 转字符串再拼接
  console.info('[BIGINT] bits=' + total.bitLength())
  console.info('[BIGINT] signum=' + total.signum())
  console.info('[BIGINT] mod7=' + total.mod(BigInteger.valueOf(7)).intValue())

  // 比较用 compareTo；Rhino 里 Java 返回值与字符串/数字比较统一用 ==
  if (total.compareTo(BigInteger.TEN.pow(26)) == 0) {
    console.info('[BIGINT] OK')
  }

  // 一次拿商和余数
  const qr = total.divideAndRemainder(BigInteger.valueOf(3))
  console.info('[BIGINT] q=' + qr[0].toString() + ' r=' + qr[1].toString())
})()
```

### 未能确认/取舍说明

* **砍掉的**：`probablePrime`、`nextProbablePrime`、`new BigInteger(int, Random)`、
  `new BigInteger(int, int, Random)`（随机数/质数生成，脚本里用不到）；
  `floatValue`、`shortValueExact`、`byteValueExact`（只留 int/long 两个精确转换）；
  `hashCode`；桥接方法 `compareTo(Object)`（编译器为泛型生成的转发，不是真实 API）。
* **不可变**这一点是从「所有算术方法都返回 `BigInteger`」推定的，没有在本实例里跑脚本实测；
  但对脚本作者而言「必须接返回值」是安全写法。
* `divideAndRemainder` 返回 `BigInteger[]`，Rhino 里表现为可 `[0]`/`[1]` 索引的 Java 数组，
  这一点未实测。`qr[0].toString()` 的写法同理。
* **数字常量**：`BigInteger.ZERO/ONE/TEN` 是 `public static final` 字段（`-Fields` 确认存在）；
  游戏类里的字段同样会被 SRG 混淆（如 `Item` 的 `f_150884_` → `MAX_STACK_SIZE`），
  `java.math` 不在混淆范围内。

---

## java.math.BigDecimal

来源: `rt.jar`（JDK 8，`H:\java\java8\lib\rt.jar`）:: `java/math/BigDecimal.class`

一句话定位: 任意精度十进制小数。`0.1 + 0.2` 用 double 会得到 `0.30000000000000004`，
用 BigDecimal 得到精确的 `0.3`；做钱、税率、比率、精确百分比时用它。**同样不可变**，
所有运算返回新对象，且**除法必须显式指定舍入模式**，否则可能出现无限循环小数直接抛异常。

### 常用方法

#### 常量

| 签名 | 说明 |
|---|---|
| `BigDecimal.ZERO: BigDecimal`（静态字段） | 常量 0 |
| `BigDecimal.ONE: BigDecimal`（静态字段） | 常量 1 |
| `BigDecimal.TEN: BigDecimal`（静态字段） | 常量 10 |
| `BigDecimal.ROUND_UP: int`（静态字段） | 舍入模式：远离零 |
| `BigDecimal.ROUND_DOWN: int`（静态字段） | 舍入模式：向零截断 |
| `BigDecimal.ROUND_CEILING: int`（静态字段） | 舍入模式：向正无穷 |
| `BigDecimal.ROUND_FLOOR: int`（静态字段） | 舍入模式：向负无穷 |
| `BigDecimal.ROUND_HALF_UP: int`（静态字段） | 舍入模式：四舍五入（最常用） |
| `BigDecimal.ROUND_HALF_EVEN: int`（静态字段） | 舍入模式：银行家舍入 |

#### 构造与工厂

| 签名 | 说明 |
|---|---|
| `new BigDecimal(String): BigDecimal` | 由字符串构造，**推荐**（无二进制误差） |
| `new BigDecimal(double): BigDecimal` | 由 double 构造，会带上浮点误差 |
| `new BigDecimal(int): BigDecimal` | 由 int 构造 |
| `new BigDecimal(long): BigDecimal` | 由 long 构造 |
| `new BigDecimal(BigInteger): BigDecimal` | 由大整数构造 |
| `BigDecimal.valueOf(long): BigDecimal` | 由 long 构造（静态工厂） |
| `BigDecimal.valueOf(long, int): BigDecimal` | 由「未缩放值 + 标度」构造 |
| `BigDecimal.valueOf(double): BigDecimal` | 由 double 构造，内部走字符串，比构造函数干净 |

#### 算术（全部返回新对象）

| 签名 | 说明 |
|---|---|
| `add(BigDecimal): BigDecimal` | 加法 |
| `add(BigDecimal, MathContext): BigDecimal` | 带精度上下文的加法 |
| `subtract(BigDecimal): BigDecimal` | 减法 |
| `multiply(BigDecimal): BigDecimal` | 乘法 |
| `divide(BigDecimal): BigDecimal` | 除法，除不尽会抛异常 |
| `divide(BigDecimal, int, RoundingMode): BigDecimal` | 指定标度与舍入，**推荐** |
| `pow(int): BigDecimal` | 幂运算 |
| `abs(): BigDecimal` | 绝对值 |
| `negate(): BigDecimal` | 取相反数 |
| `remainder(BigDecimal): BigDecimal` | 取余 |
| `divideAndRemainder(BigDecimal): BigDecimal[]` | 一次取商与余 |
| `min(BigDecimal): BigDecimal` | 较小者 |
| `max(BigDecimal): BigDecimal` | 较大者 |
| `signum(): int` | 返回 -1 / 0 / 1 |

#### 标度、精度与舍入

| 签名 | 说明 |
|---|---|
| `scale(): int` | 小数位数 |
| `precision(): int` | 有效数字位数 |
| `unscaledValue(): BigInteger` | 未缩放值 |
| `round(MathContext): BigDecimal` | 按精度上下文舍入 |
| `setScale(int): BigDecimal` | 设定位数，需要舍入则抛异常 |
| `setScale(int, RoundingMode): BigDecimal` | 设定位数并指定舍入，**推荐** |
| `movePointLeft(int): BigDecimal` | 小数点左移 n 位 |
| `movePointRight(int): BigDecimal` | 小数点右移 n 位 |
| `stripTrailingZeros(): BigDecimal` | 去掉末尾多余的 0 |

#### 比较

| 签名 | 说明 |
|---|---|
| `compareTo(BigDecimal): int` | 数值比较，忽略位数差异 |
| `equals(Object): boolean` | 严格相等，**位数不同会判不等** |

#### 转换

| 签名 | 说明 |
|---|---|
| `toString(): String` | 转字符串（可能用科学计数法） |
| `toPlainString(): String` | 转成不带指数的普通字符串，输出用这个 |
| `toBigInteger(): BigInteger` | 转大整数，丢弃小数部分 |
| `intValue(): int` | 截断转 int |
| `intValueExact(): int` | 精确转 int，有小数或溢出则抛异常 |
| `longValue(): long` | 截断转 long |
| `longValueExact(): long` | 精确转 long，有小数或溢出则抛异常 |
| `doubleValue(): double` | 转 double，可能丢精度 |

### 用法示例

```js
// server_scripts/bigdecimal.js —— 精确小数（价格 / 比率 / 百分比）
;(function () {
  const BigDecimal = Java.loadClass('java.math.BigDecimal')
  const RoundingMode = Java.loadClass('java.math.RoundingMode')

  const price = new BigDecimal('19.99')   // 用字符串构造，避免 double 误差
  const qty = BigDecimal.valueOf(3)       // long -> BigDecimal

  const sum = price.multiply(qty)         // 59.97，精确
  console.info('[BD] sum=' + sum.toPlainString())

  // 除法必须给标度和舍入模式，否则除不尽会抛 ArithmeticException
  const unit = sum.divide(qty, 2, RoundingMode.HALF_UP)
  console.info('[BD] unit=' + unit.toPlainString())   // 19.99

  // 百分比：19.99 / 3 保留 4 位小数
  const ratio = price.divide(new BigDecimal('3'), 4, RoundingMode.HALF_UP)
  console.info('[BD] ratio=' + ratio.toPlainString())
  console.info('[BD] scale=' + ratio.scale() + ' precision=' + ratio.precision())

  // 去尾 0 再用普通字符串输出
  const trimmed = new BigDecimal('1.500').stripTrailingZeros()
  console.info('[BD] trimmed=' + trimmed.toPlainString())   // 1.5

  // 数值比较用 compareTo；判等别用 equals（1.0 与 1.00 不等）
  if (unit.compareTo(price) == 0) {
    console.info('[BD] unit == price')
  }
})()
```

### 未能确认/取舍说明

* **砍掉的**：`ROUND_HALF_DOWN`、`ROUND_UNNECESSARY` 两个少见舍入常量；
  `subtract/multiply/divide` 的 `MathContext` 重载（只留了 `add` 的那个做代表）；
  已废弃的 `divide(BigDecimal, int)`；`divideToIntegralValue`、`toBigIntegerExact`、
  `scaleByPowerOfTen`、`ulp`、`toEngineeringString`、`floatValue`、`shortValueExact`、
  `byteValueExact`、`abs(MathContext)`/`negate(MathContext)`/`plus()`/`plus(MathContext)`、
  `compareTo(Object)` 桥接。
* **`RoundingMode`** 是 `java.math.RoundingMode` 枚举，与 `BigDecimal.ROUND_*` 整数常量
  两套并存。示例里用枚举（现代、类型安全），两套都能用；
  Rhino 下枚举常量字段的访问方式与普通静态字段是否完全一致，未实测。
* `compareTo` / `equals` 的差别（数值 vs 位数）是 Java 规范行为，本实例未实测。

---

## net.minecraft.world.item.Item

来源: `forge-1.20.1-47.4.16-client.jar` :: `net/minecraft/world/item/Item.class`
（该 jar 位于 `G:\Desktop\minecraft\.minecraft\libraries\net\minecraftforge\forge\1.20.1-47.4.16\`，
是 Forge 打过补丁、运行时真正加载的那一份类）

一句话定位: 物品的**类型**对象（「石头」这个物品本身），不是某一堆石头。
脚本里 `Item.of('minecraft:stone').item`、`Item.getItem('...')`、`stack.getItem()`
拿到的都是它；数量、耐久、NBT 属于 `ItemStack`，不属于 `Item`。

### 常用方法

（`Item` 的公开成员一共 62 个，下表覆盖绝大部分，只去掉了纯渲染接口。）

#### 标识与注册

| 签名 | 说明 |
|---|---|
| `Item.getId(Item): int`（静态） | 取物品的数字注册 id |
| `Item.byId(int): Item`（静态） | 按数字 id 取物品，旧版 getItemById 的替代 |
| `Item.byBlock(Block): Item`（静态） | 取方块对应的物品 |
| `asItem(): Item` | 返回自身，实现 ItemLike 接口 |
| `builtInRegistryHolder(): Holder.Reference` | 取注册表 Holder（拿钥匙/查标签用） |
| `getDescriptionId(): String` | 取翻译键（如 item.minecraft.stone） |
| `getDescriptionId(ItemStack): String` | 带堆叠上下文的翻译键 |
| `getDescription(): Component` | 旧版显示名，已弃用，改用 getName |
| `getName(ItemStack): Component` | 取该堆叠的显示名组件 |
| `getDefaultInstance(): ItemStack` | 取默认堆叠（数量 1、无 NBT） |
| `requiredFeatures(): FeatureFlagSet` | 该物品需要的实验性功能开关 |
| `toString(): String` | 转为调试字符串 |
| `Item.MAX_STACK_SIZE: int`（静态字段） | 默认最大堆叠数常量（64） |
| `Item.EAT_DURATION: int`（静态字段） | 默认进食耗时常量 |
| `Item.MAX_BAR_WIDTH: int`（静态字段） | 耐久条默认最大宽度常量 |
| `Item.BY_BLOCK: Map`（静态字段） | 方块到物品的映射表（内部用） |

#### 堆叠、耐久与基础属性

| 签名 | 说明 |
|---|---|
| `getMaxStackSize(): int` | 最大堆叠数 |
| `getMaxDamage(): int` | 最大耐久值 |
| `canBeDepleted(): boolean` | 是否可损坏（有无耐久） |
| `isBarVisible(ItemStack): boolean` | 是否显示耐久条 |
| `getBarWidth(ItemStack): int` | 耐久条宽度（像素） |
| `getBarColor(ItemStack): int` | 耐久条颜色（ARGB 整数） |
| `isEnchantable(ItemStack): boolean` | 是否可附魔 |
| `getEnchantmentValue(): int` | 附魔价值 |
| `isValidRepairItem(ItemStack, ItemStack): boolean` | 是否为合法修复材料 |
| `isRepairable(ItemStack): boolean` | 是否可用同名物品修复（Forge 追加） |
| `isFoil(ItemStack): boolean` | 是否带附魔光泽 |
| `getRarity(ItemStack): Rarity` | 稀有度 |
| `isComplex(): boolean` | 是否需特殊渲染/额外数据 |
| `isEdible(): boolean` | 是否可食用 |
| `getFoodProperties(): FoodProperties` | 食物属性（不可食时为 null） |
| `isFireResistant(): boolean` | 是否防火（下界合金类） |
| `canFitInsideContainerItems(): boolean` | 是否允许放进容器物品（潜影盒） |
| `getUseAnimation(ItemStack): UseAnim` | 使用动作动画类型 |
| `getUseDuration(ItemStack): int` | 使用耗时（刻） |

#### 使用与交互

| 签名 | 说明 |
|---|---|
| `use(Level, Player, InteractionHand): InteractionResultHolder` | 右键空气时的行为 |
| `useOn(UseOnContext): InteractionResult` | 右键方块时的行为 |
| `useOnRelease(ItemStack): boolean` | 蓄力释放时是否触发使用 |
| `finishUsingItem(ItemStack, Level, LivingEntity): ItemStack` | 进食/蓄力完成时的结算 |
| `releaseUsing(ItemStack, Level, LivingEntity, int): void` | 松开右键时触发 |
| `onUseTick(Level, LivingEntity, ItemStack, int): void` | 使用过程中每刻触发 |
| `interactLivingEntity(ItemStack, Player, LivingEntity, InteractionHand): InteractionResult` | 对生物右键的行为 |
| `canAttackBlock(BlockState, Level, BlockPos, Player): boolean` | 能否用来破坏该方块 |
| `overrideStackedOnOther(ItemStack, Slot, ClickAction, Player): boolean` | 拖到别的槽位时的自定义行为 |
| `overrideOtherStackedOnMe(ItemStack, ItemStack, Slot, ClickAction, Player, SlotAccess): boolean` | 别的堆叠拖到本物品上时的行为 |
| `inventoryTick(ItemStack, Level, Entity, int, boolean): void` | 背包中每刻回调 |
| `onCraftedBy(ItemStack, Level, Player): void` | 被合成出来时的回调 |
| `onDestroyed(ItemEntity): void` | 掉落实体销毁时的回调 |
| `verifyTagAfterLoad(CompoundTag): void` | NBT 载入后的校验回调 |

#### 挖掘与战斗

| 签名 | 说明 |
|---|---|
| `getDestroySpeed(ItemStack, BlockState): float` | 挖掘该方块的速度倍率 |
| `isCorrectToolForDrops(BlockState): boolean` | 是否算正确工具（影响掉落） |
| `mineBlock(ItemStack, Level, BlockState, BlockPos, LivingEntity): boolean` | 挖掉方块后的回调 |
| `hurtEnemy(ItemStack, LivingEntity, LivingEntity): boolean` | 命中敌人后的回调 |
| `getDefaultAttributeModifiers(EquipmentSlot): Multimap` | 默认属性修饰符（攻速/攻击力） |
| `canBeHurtBy(DamageSource): boolean` | 该物品是否会被此伤害来源损伤 |

#### 提示与 Forge 扩展

| 签名 | 说明 |
|---|---|
| `appendHoverText(ItemStack, Level, List, TooltipFlag): void` | 追加物品提示文本 |
| `getTooltipImage(ItemStack): Optional` | 提示里的自定义图片（如地图） |
| `getDrinkingSound(): SoundEvent` | 喝的声音 |
| `getEatingSound(): SoundEvent` | 吃的声音 |
| `getCraftingRemainingItem(): Item` | 合成后剩余的物品（如桶） |
| `hasCraftingRemainingItem(): boolean` | 是否有合成剩余物 |
| `shouldOverrideMultiplayerNbt(): boolean` | 是否覆盖多人同步的 NBT |

### 用法示例

```js
// server_scripts/item_info.js —— 读物品属性
;(function () {
  // KubeJS 全局 Item 是包装器（ItemWrapper）；Item.getItem 返回 MC 的 Item 实例
  const item = Item.getItem('minecraft:diamond_pickaxe')

  console.info('[ITEM] id=' + item.getId())               // kjs$getId -> String（KubeJS 追加）
  console.info('[ITEM] descId=' + item.getDescriptionId())// MC: getDescriptionId(): String
  console.info('[ITEM] maxStack=' + item.getMaxStackSize())
  console.info('[ITEM] maxDamage=' + item.getMaxDamage())
  console.info('[ITEM] depletable=' + item.canBeDepleted())
  console.info('[ITEM] enchantValue=' + item.getEnchantmentValue())
  console.info('[ITEM] fireResistant=' + item.isFireResistant())
  console.info('[ITEM] rarity=' + item.getRarity(item.getDefaultInstance()))

  // MC 的静态成员要经 Java.loadClass 拿（全局 Item 上没有 byId）
  const ItemClass = Java.loadClass('net.minecraft.world.item.Item')
  console.info('[ITEM] numericId=' + ItemClass.getId(item))   // 静态方法，返回 int
})()
```

```js
// server_scripts/block_item.js —— 在事件里从方块拿物品
BlockEvents.rightClicked(event => {
  // event.block 是 KubeJS 的 BlockContainerJS，不是 MC 的 Block
  const stack = event.block.getItem()        // ItemStack
  const item = stack.getItem()               // MC 的 Item（ItemStack#getItem）
  console.info('[ITEM] clicked block=' + event.block.getId())
  console.info('[ITEM] held item id=' + item.getId())
  if (item.isEdible()) {
    console.info('[ITEM] food=' + item.getFoodProperties())
  }
})
```

### 未能确认/取舍说明

* **和需求里的示例不一致，请注意**：原始格式样例是「`getName(): String` —— 获取物品的注册名」，
  但真实签名是 **`getName(ItemStack): Component`**，返回**显示名组件**（要字符串得再处理），
  且**必须传一个 ItemStack**。「注册名」其实是 KubeJS 追加的 `kjs$getId(): String`
  （脚本写 `item.getId()`）或 MC 的 `getDescriptionId(): String`。
  正文请按实测写法改掉，别照抄那行样例。
* **同名重载要小心**：`Item.getId(Item)` 是 MC 的**静态**方法返回 `int`，
  KubeJS 追加的 `getId(): String` 是**实例**方法；脚本里 `item.getId()` 走后者。
* **未收录**：`getRenderPropertiesInternal(): Object`、`initializeClient(Consumer): void`
  —— 客户端渲染内部接口，且 `initializeClient` 的参数是 SAM（`Consumer`），
  Rhino 不做 SAM 转换（同类坑实测于 Create 的 `BlockStressValues`），脚本里用不了。
  桥接/合成方法已由工具过滤。
* **泛型被擦除**：`appendHoverText` 第 3 参在 class 里是裸 `java.util.List`
  （实际 `List<Component>`）；`getDefaultAttributeModifiers` 返回裸 `Multimap`
  （实际 `Multimap<Attribute, AttributeModifier>`）；`getTooltipImage` 返回裸 `Optional`
  （实际 `Optional<TooltipComponent>`）；`Item.BY_BLOCK` 是裸 `Map`。这些泛型是我补的推断。
* **`new Item(...)` 不要用**：构造器 `Item(Item.Properties)` 虽然 public，但注册必须走
  Forge 的注册事件（本仓库实测：`ForgeModEvents` + `RegisterEvent` 可用，
  `StartupEvents.registry(...).custom(...)` 会静默失败）。这属注册流程而非本类 API，本文不展开。
* **`Item.getId(Item)` 的返回值语义**（未注册物品是否返回 -1）未实测，正文建议只写「数字注册 id」。

---

## net.minecraft.world.level.block.Block

来源: `forge-1.20.1-47.4.16-client.jar` :: `net/minecraft/world/level/block/Block.class`
，加上其父类 `net/minecraft/world/level/block/state/BlockBehaviour.class`（同一 jar）

一句话定位: 方块的**类型**对象（「橡木原木」这个方块本身）。位置相关的状态属于 `BlockState`，
坐标相关操作在 KubeJS 里通常走 `BlockContainerJS`；`Block` 提供的是 id/掉落/形状/红石/回调这类
「这一类方块共有」的行为。注意大部分行为方法定义在父类 `BlockBehaviour` 上（下表已合并并标注）。

### 常用方法

（`Block` 自身公开成员 59 个，父类 `BlockBehaviour` 51 个；下表挑出脚本里可能用到的 58 条 MC 方法
+ 12 条 KubeJS 追加方法。带「父类」标记的来自 `BlockBehaviour`。）

#### 标识、状态与注册

| 签名 | 说明 |
|---|---|
| `Block.getId(BlockState): int`（静态） | 取方块状态在注册表里的数字 id |
| `Block.stateById(int): BlockState`（静态） | 按数字 id 取方块状态 |
| `Block.byItem(Item): Block`（静态） | 取物品对应的方块 |
| `defaultBlockState(): BlockState` | 取默认方块状态 |
| `getStateDefinition(): StateDefinition` | 取状态定义（含属性表） |
| `getName(): MutableComponent` | 取显示名组件 |
| `getDescriptionId(): String` | 取翻译键 |
| `asItem(): Item` | 取对应的物品 |
| `builtInRegistryHolder(): Holder.Reference` | 取注册表 Holder |
| `hasDynamicShape(): boolean` | 形状是否随状态变化 |
| `Block.BLOCK_STATE_REGISTRY: IdMapper`（静态字段） | 状态注册表映射 |
| `Block.INDESTRUCTIBLE: float` / `Block.INSTANT: float`（静态字段） | 硬度常量 -1 / 0 |
| `Block.UPDATE_*`（静态字段，共 11 个） | `setBlock` 用的更新标志位，如 `UPDATE_ALL`、`UPDATE_CLIENTS` |

#### 形状与碰撞

| 签名 | 说明 |
|---|---|
| `Block.box(double, double, double, double, double, double): VoxelShape`（静态） | 造一个碰撞箱，最常用 |
| `getShape(BlockState, BlockGetter, BlockPos, CollisionContext): VoxelShape`（父类） | 取轮廓形状 |
| `getCollisionShape(BlockState, BlockGetter, BlockPos, CollisionContext): VoxelShape`（父类） | 取碰撞形状 |
| `getVisualShape(BlockState, BlockGetter, BlockPos, CollisionContext): VoxelShape`（父类） | 取视觉形状 |
| `getOcclusionShape(BlockState, BlockGetter, BlockPos): VoxelShape`（父类） | 取遮挡形状 |
| `Block.isFaceFull(VoxelShape, Direction): boolean`（静态） | 该面是否完全占满 |
| `Block.isShapeFullBlock(VoxelShape): boolean`（静态） | 形状是否为整方块 |
| `isCollisionShapeFullBlock(BlockState, BlockGetter, BlockPos): boolean`（父类） | 碰撞形状是否整方块 |
| `Block.canSupportRigidBlock(BlockGetter, BlockPos): boolean`（静态） | 能否作为硬质支撑面 |
| `getLightBlock(BlockState, BlockGetter, BlockPos): int`（父类） | 阻挡光照的强度 |
| `propagatesSkylightDown(BlockState, BlockGetter, BlockPos): boolean` | 是否向下透天光 |

#### 掉落、破坏与爆炸

| 签名 | 说明 |
|---|---|
| `Block.getDrops(BlockState, ServerLevel, BlockPos, BlockEntity): List`（静态） | 取该状态的掉落物 |
| `Block.getDrops(BlockState, ServerLevel, BlockPos, BlockEntity, Entity, ItemStack): List`（静态） | 带工具/实体的掉落物 |
| `Block.dropResources(BlockState, LevelAccessor, BlockPos, BlockEntity): void`（静态） | 掉落资源（带方块实体） |
| `Block.dropResources(BlockState, Level, BlockPos, BlockEntity, Entity, ItemStack): void`（静态） | 带工具与实体的掉落 |
| `Block.popResource(Level, BlockPos, ItemStack): void`（静态） | 弹出物品实体 |
| `Block.popExperience(ServerLevel, BlockPos, int): void`（静态） | 掉落经验 |
| `destroy(LevelAccessor, BlockPos, BlockState): void` | 销毁方块（含掉落） |
| `playerDestroy(Level, Player, BlockPos, BlockState, BlockEntity, ItemStack): void` | 玩家破坏后的回调 |
| `getCloneItemStack(BlockGetter, BlockPos, BlockState): ItemStack` | 中键取方块给的物品 |
| `getExplosionResistance(): float` | 爆炸抗性 |
| `dropFromExplosion(Explosion): boolean` | 是否被爆炸掉落 |

#### 放置、更新与 tick

| 签名 | 说明 |
|---|---|
| `getStateForPlacement(BlockPlaceContext): BlockState` | 放置时决定初始状态 |
| `setPlacedBy(Level, BlockPos, BlockState, LivingEntity, ItemStack): void` | 放置完成后的回调 |
| `updateShape(BlockState, Direction, BlockState, LevelAccessor, BlockPos, BlockPos): BlockState`（父类） | 邻居变化时重算自身状态 |
| `Block.updateOrDestroy(BlockState, BlockState, LevelAccessor, BlockPos, int): void`（静态） | 更新或销毁方块 |
| `neighborChanged(BlockState, Level, BlockPos, Block, BlockPos, boolean): void`（父类） | 邻居变化回调 |
| `onPlace(BlockState, Level, BlockPos, BlockState, boolean): void`（父类） | 被放置时回调 |
| `onRemove(BlockState, Level, BlockPos, BlockState, boolean): void`（父类） | 被移除时回调 |
| `tick(BlockState, ServerLevel, BlockPos, RandomSource): void`（父类） | 计划刻回调 |
| `randomTick(BlockState, ServerLevel, BlockPos, RandomSource): void`（父类） | 随机刻回调 |
| `isRandomlyTicking(BlockState): boolean` | 是否接收随机刻 |

#### 交互、红石与环境

| 签名 | 说明 |
|---|---|
| `use(BlockState, Level, BlockPos, Player, InteractionHand, BlockHitResult): InteractionResult`（父类） | 右键交互 |
| `attack(BlockState, Level, BlockPos, Player): void`（父类） | 左键点击回调 |
| `triggerEvent(BlockState, Level, BlockPos, int, int): boolean`（父类） | 方块事件（活塞、箱子开合） |
| `isSignalSource(BlockState): boolean`（父类） | 是否输出红石信号 |
| `getSignal(BlockState, BlockGetter, BlockPos, Direction): int`（父类） | 取输出信号强度 |
| `getAnalogOutputSignal(BlockState, Level, BlockPos): int`（父类） | 比较器输出强度 |
| `getMenuProvider(BlockState, Level, BlockPos): MenuProvider`（父类） | 取容器界面 |
| `canBeReplaced(BlockState, BlockPlaceContext): boolean`（父类） | 能否被右键放置替换 |
| `canSurvive(BlockState, LevelReader, BlockPos): boolean`（父类） | 能否存活（不满足则掉落） |
| `entityInside(BlockState, Level, BlockPos, Entity): void`（父类） | 实体在方块内回调 |
| `fallOn(Level, BlockState, BlockPos, Entity, float): void` | 实体落到方块上回调 |
| `getFriction(): float` | 摩擦系数（默认 0.6） |
| `canSustainPlant(BlockState, BlockGetter, BlockPos, Direction, IPlantable): boolean` | 能否支撑植物（Forge 追加） |

#### KubeJS 追加（Java 里带 `kjs$` 前缀，脚本直接去掉前缀写）

| 签名 | 说明 |
|---|---|
| `getId(): String` | 取注册名（如 minecraft:oak_log） |
| `getIdLocation(): ResourceLocation` | 取注册名对象 |
| `getMod(): String` | 取所属 mod id |
| `getTypeData(): CompoundTag` | 取脚本用的附加数据 |
| `getBlockStates(): List` | 取所有方块状态 |
| `setBlockBuilder(BlockBuilder): void` | 回写 BlockBuilder |
| `setRandomTickCallback(Consumer): void` | 设置随机刻回调 |
| `setLightEmission(int): void` | 设置发光等级 |
| `setDestroySpeed(float): void` | 设置破坏速度 |
| `setExplosionResistance(float): void` | 设置爆炸抗性 |
| `setSoundType(SoundType): void` | 设置音效组 |
| `setNameKey(String): void` | 设置名称翻译键 |

### 用法示例

```js
// server_scripts/block_info.js —— 读方块属性
;(function () {
  // KubeJS 全局 Block 是 BlockWrapper；Block.getBlock 返回 MC 的 Block 实例
  const block = Block.getBlock('minecraft:oak_log')

  console.info('[BLOCK] descId=' + block.getDescriptionId())        // MC: String
  console.info('[BLOCK] friction=' + block.getFriction())           // MC: float
  console.info('[BLOCK] resistance=' + block.getExplosionResistance())
  console.info('[BLOCK] dynamicShape=' + block.hasDynamicShape())
  console.info('[BLOCK] id=' + block.getId())                       // KubeJS 追加: String

  const item = block.asItem()                                       // MC: Item
  console.info('[BLOCK] item=' + item.getId())                      // KubeJS 追加: String

  const defaultState = block.defaultBlockState()                    // MC: BlockState
  console.info('[BLOCK] states=' + block.getBlockStates().size())   // KubeJS 追加
  console.info('[BLOCK] state=' + defaultState)
})()
```

```js
// server_scripts/block_event.js —— 事件里用 BlockContainerJS，再取 MC 的 Block/Item
BlockEvents.broken(event => {
  // event.block 是 KubeJS 的 BlockContainerJS（不是 MC 的 Block）
  console.info('[BLOCK] broken=' + event.block.getId())
  console.info('[BLOCK] pos=' + event.block.getX() + ',' + event.block.getY() + ',' + event.block.getZ())
  console.info('[BLOCK] tags=' + event.block.getTags())
  console.info('[BLOCK] light=' + event.block.getBlockLight())

  // 相邻方块也是 BlockContainerJS
  console.info('[BLOCK] above=' + event.block.getUp().getId())

  // 破坏后手动掉一个自定义物品
  event.block.popItem(Item.of('minecraft:diamond'))   // popItem(ItemStack): void
})
```

### 未能确认/取舍说明

* **本类 vs 父类**：`Block` 自身公开成员只有 59 个，其余常用行为都在 `BlockBehaviour`（51 个）。
  上表把它们合并，并逐行标了「父类」。文档若要严格区分「本类/继承」，按标记拆分即可。
  标了「父类」的包括：`getShape`、`getCollisionShape`、`getVisualShape`、`getOcclusionShape`、
  `isCollisionShapeFullBlock`、`getLightBlock`、`updateShape`、`neighborChanged`、`onPlace`、
  `onRemove`、`tick`、`randomTick`、`use`、`attack`、`triggerEvent`、`isSignalSource`、
  `getSignal`、`getAnalogOutputSignal`、`getMenuProvider`、`canBeReplaced`、`canSurvive`、
  `entityInside`。
* **为了控制篇幅砍掉的（约 30 条）**：`withPropertiesOf`、`defaultMapColor`、`defaultDestroyTime`、
  `getBlockSupportShape`、`getInteractionShape`、`isOcclusionShapeFullBlock`、
  `useShapeForLightOcclusion`、`canSupportCenter`、`getMaxHorizontalOffset`、
  `getMaxVerticalOffset`、`popResourceFromFace`、`spawnAfterBreak`、`getLootTable`、
  `getDestroyProgress`、`wasExploded`、`playerWillDestroy`、
  `Block.updateOrDestroy`（6 参重载）、`Block.pushEntitiesUp`、
  `Block.updateFromNeighbourShapes`、`Block.dropResources`（3 参与 6 参重载之一已保留）、
  `animateTick`、`getDirectSignal`、`hasAnalogOutputSignal`、`canBeReplaced(BlockState, Fluid)`、
  `isPossibleToRespawnInThis`、`handlePrecipitation`、`onProjectileHit`、`isPathfindable`、
  `getFluidState`、`skipRendering`、`rotate`、`mirror`、`updateEntityAfterFallOn`、`stepOn`、
  `getSpeedFactor`、`getJumpFactor`、`getSoundType`、`appendHoverText`、
  `getRenderPropertiesInternal`、`initializeClient`。需要时按文末命令重跑即可拿到完整列表。
* **特意不写的**：`isExceptionForConnection`、`shouldRenderFace`、`getSeed(BlockState, BlockPos)`。
  后两个签名能查到但**语义无法从签名确定**（`BlockBehaviour.getSeed(BlockState, BlockPos): long`
  尤其可疑），宁可不写也不猜。
* **`Block.getDrops` 返回裸 `List`**（实际 `List<ItemStack>`）；
  `getMenuProvider` 返回 `net.minecraft.world.MenuProvider`；`canSustainPlant` 的
  `IPlantable` 是 `net.minecraftforge.common.IPlantable`（Forge 接口）。
  `Block.BY_BLOCK`、`getBlockStates()` 返回的 `List` 泛型同样被擦除。
* **`UPDATE_*` 常量**：实测有 11 个 `public static final int`
  （`UPDATE_NEIGHBORS`、`UPDATE_CLIENTS`、`UPDATE_INVISIBLE`、`UPDATE_IMMEDIATE`、
  `UPDATE_KNOWN_SHAPE`、`UPDATE_SUPPRESS_DROPS`、`UPDATE_MOVE_BY_PISTON`、`UPDATE_NONE`、
  `UPDATE_ALL`、`UPDATE_ALL_IMMEDIATE`、`UPDATE_LIMIT`），加 `INDESTRUCTIBLE`、`INSTANT`
  两个 float。上表合并成两行，正文若要逐条列需自己展开。
* **`getId()` 有两个来源**：MC 静态 `Block.getId(BlockState): int` 与 KubeJS 实例
  `getId(): String`（脚本写 `block.getId()` 得到字符串注册名）。和 `Item` 那边同样的同名坑。
* **KubeJS 追加的 `set*` 方法都是 `void`**，是注册阶段配置 builder 用的；运行时改属性能否
  立即生效未实测。

---

## net.minecraft.world.entity.Entity

来源: `forge-1.20.1-47.4.16-client.jar` :: `net/minecraft/world/entity/Entity.class`

一句话定位: 一切实体（生物、玩家、掉落物、矿车）的基类。位置、朝向、动量、碰撞箱、骑乘、
NBT 读写这些通用能力都在这里；生命值/攻击在子类 `LivingEntity`，物品栏在 `Player`。
公开成员多达 **357 个**，下表挑出脚本里真正会用到的 59 条 MC 方法 + 11 条 KubeJS 追加方法。

### 常用方法

#### 标识与名字

| 签名 | 说明 |
|---|---|
| `getType(): EntityType` | 取实体类型（与 KubeJS 版同名，见下文警告） |
| `getUUID(): UUID` | 取 UUID |
| `getStringUUID(): String` | 取 UUID 字符串 |
| `getName(): Component` | 取显示名组件 |
| `getDisplayName(): Component` | 取带队伍修饰的显示名 |
| `getCustomName(): Component` | 取自定义名（未设时为 null） |
| `setCustomName(Component): void` | 设置自定义名 |
| `getTags(): Set` | 取实体标签集合 |
| `addTag(String): boolean` | 添加标签 |

#### 位置、朝向与距离

| 签名 | 说明 |
|---|---|
| `position(): Vec3` | 取精确坐标 |
| `blockPosition(): BlockPos` | 取所在方块坐标 |
| `getX(): double` / `getY(): double` / `getZ(): double` | 取坐标分量 |
| `getBlockX(): int` / `getBlockY(): int` / `getBlockZ(): int` | 取方块坐标分量 |
| `getEyePosition(): Vec3` | 取眼睛位置 |
| `getYRot(): float` / `setYRot(float): void` | 取/设水平朝向（偏航角） |
| `getBoundingBox(): AABB` | 取碰撞箱 |
| `distanceTo(Entity): float` | 到另一实体的距离 |
| `setPos(double, double, double): void` | 直接设坐标 |
| `teleportTo(double, double, double): void` | 同维度传送 |
| `teleportTo(ServerLevel, double, double, double, Set, float, float): boolean` | 跨维度传送 |

#### 运动、碰撞与流体

| 签名 | 说明 |
|---|---|
| `getDeltaMovement(): Vec3` | 取动量（速度） |
| `setDeltaMovement(Vec3): void` | 设置动量 |
| `setDeltaMovement(double, double, double): void` | 直接设三分量 |
| `move(MoverType, Vec3): void` | 按类型移动一步（含碰撞） |
| `onGround(): boolean` | 是否站在地面上 |
| `isOnFire(): boolean` | 是否着火 |
| `setSecondsOnFire(int): void` | 点燃指定秒数 |
| `isInWater(): boolean` | 是否在水中 |
| `isInLava(): boolean` | 是否在岩浆中 |
| `fallDistance: float`（公共字段） | 已下落高度，改它可免摔伤 |
| `tickCount: int`（公共字段） | 已存活刻数 |
| `horizontalCollision: boolean`（公共字段） | 本刻是否水平碰撞 |
| `xo: double` / `yo: double` / `zo: double`（公共字段） | 上一刻坐标 |

#### 状态与属性

| 签名 | 说明 |
|---|---|
| `isAlive(): boolean` | 是否存活 |
| `isRemoved(): boolean` | 是否已被移除 |
| `discard(): void` | 直接移除（不掉落） |
| `kill(): void` | 杀死（会走死亡流程） |
| `remove(Entity.RemovalReason): void` | 按原因移除 |
| `isSpectator(): boolean` | 是否旁观者 |
| `isSprinting(): boolean` / `setSprinting(boolean): void` | 取/设疾跑 |
| `setInvisible(boolean): void` | 设置隐身 |
| `setInvulnerable(boolean): void` | 设置免疫伤害 |
| `isPassenger(): boolean` | 是否在骑乘 |
| `isVehicle(): boolean` | 是否被骑乘 |

#### 骑乘与乘客

| 签名 | 说明 |
|---|---|
| `startRiding(Entity): boolean` | 开始骑乘 |
| `stopRiding(): void` | 停止骑乘 |
| `ejectPassengers(): void` | 弹出所有乘客 |
| `getPassengers(): List` | 取乘客列表 |
| `getVehicle(): Entity` | 取所骑的载具 |

#### 交互、伤害与生成

| 签名 | 说明 |
|---|---|
| `interact(Player, InteractionHand): InteractionResult` | 玩家右键交互 |
| `hurt(DamageSource, float): boolean` | 造成伤害 |
| `isInvulnerableTo(DamageSource): boolean` | 是否免疫该伤害来源 |
| `getPickResult(): ItemStack` | 中键选取给的物品 |
| `spawnAtLocation(ItemStack): ItemEntity` | 在脚下掉落物品 |
| `spawnAtLocation(ItemStack, float): ItemEntity` | 带向上初速的掉落 |
| `changeDimension(ServerLevel): Entity` | 换维度 |

#### 数据读写

| 签名 | 说明 |
|---|---|
| `saveWithoutId(CompoundTag): CompoundTag` | 写入 NBT（不含 id） |
| `load(CompoundTag): void` | 从 NBT 读取 |
| `getPersistentData(): CompoundTag` | 取持久化数据（Forge 追加） |

#### KubeJS 追加（Java 里带 `kjs$` 前缀，脚本直接去掉前缀写）

| 签名 | 说明 |
|---|---|
| `getLevel(): Level` | 取所在世界 |
| `getBlock(): BlockContainerJS` | 取所在位置的方块容器 |
| `getNbt(): CompoundTag` | 取 NBT |
| `setNbt(CompoundTag): void` | 写 NBT |
| `tell(Component): void` | 给玩家发消息 |
| `runCommand(String): int` | 以该实体身份执行命令 |
| `getPassengers(): EntityArrayList` | 取乘客列表（KubeJS 包装） |
| `getDistance(double, double, double): double` | 到坐标的距离 |
| `isPlayer(): boolean` | 是否玩家 |
| `teleportTo(ResourceLocation, double, double, double, float, float): void` | 传送到指定维度 |
| `spawn(): void` | 把该实体生成到世界里 |

### 用法示例

```js
// server_scripts/entity_info.js —— 实体事件里读/改实体
EntityEvents.hurt(event => {
  const e = event.entity                    // LivingEntity（Entity 的子类）

  console.info('[ENTITY] uuid=' + e.getStringUUID())      // MC
  console.info('[ENTITY] name=' + e.getName())            // MC: Component
  console.info('[ENTITY] pos=' + e.getX() + ',' + e.getY() + ',' + e.getZ())
  console.info('[ENTITY] blockPos=' + e.getBlockX() + ',' + e.getBlockY() + ',' + e.getBlockZ())
  console.info('[ENTITY] alive=' + e.isAlive())
  console.info('[ENTITY] onGround=' + e.onGround())
  console.info('[ENTITY] ticks=' + e.tickCount)           // 公共字段
  console.info('[ENTITY] fallDistance=' + e.fallDistance) // 公共字段

  // KubeJS 追加（Java 里叫 kjs$getBlock，脚本写 getBlock）
  const under = e.getBlock()                              // BlockContainerJS
  console.info('[ENTITY] standingOn=' + under.getId())

  // 改姿态：清动量 + 向上挪一格
  e.setDeltaMovement(0, 0, 0)                             // (double,double,double)
  e.teleportTo(e.getX(), e.getY() + 1, e.getZ())

  // 用 AABB 做范围判定（碰撞箱外扩 4 格）
  const reach = e.getBoundingBox().inflate(4)
  if (reach.contains(e.getX() + 1, e.getY(), e.getZ())) {
    console.info('[ENTITY] point is within reach')
  }
})
```

### 未能确认/取舍说明

* **公开成员 357 个，砍掉的大头**：网络同步（`getAddEntityPacket`、`recreateFromPacket`、
  `broadcastToPlayer`、`startSeenByPlayer`/`stopSeenByPlayer`、`lerpTo`、`lerpHeadTo`、`lerpMotion`）、
  存档/命令源内部（`fillCrashReportCategory`、`createCommandSourceStack`、`hasPermissions`、
  `acceptsSuccess`/`acceptsFailure`、`shouldInformAdmins`、`setLevelCallback`、
  `updateDynamicGameEventListener`、`onSyncedDataUpdated`）、渲染/客户端
  （`shouldRender`、`shouldRenderAtSqrDistance`、`displayFireAnimation`、
  `getLightLevelDependentMagicValue`、`getVisualRotationYInDegrees`、`getLightProbePosition`）、
  细分状态（`isCrouching`、`isSteppingCarefully`、`isSuppressingBounce`、`isDiscrete`、`isDescending`、
  `isVisuallySwimming`、`hasGlowingTag`、`isCurrentlyGlowing`、`getAirSupply`/`setAirSupply`、
  `getTicksFrozen`/`setTicksFrozen`、`isFullyFrozen`、`thunderHit`、`extinguishFire`、
  `resetFallDistance`、`getMaxFallDistance`）、Forge 杂项（`getEyeHeightAccess`、
  `getFluidTypeHeight`、`isInFluidType`、`getEyeInFluidType`、`getMaxHeightFluidType`、
  `getDimensionsForge`、`updateFluidHeightAndDoFluidPushing`、`canTrample`、`revive`、
  `onAddedToWorld`/`onRemovedFromWorld`、`setRemoved`、`captureDrops`、`canUpdate`、
  `isAddedToWorld`、`getXRot`/`setXRot`、`isPickable`、`getServer`、
  `playSound(SoundEvent, float, float)`）。同理 KubeJS 追加的 38 条里也只留了 11 条（砍掉 `getServer`、
  `getName`、`getDisplayName`、`getItem`、`getFacing`、`getRawPersistentData`、
  `setRawPersistentData`、`getTeamId`、`isOnScoreboardTeam`、`isLiving`、`isMonster`、
  `isAnimal`、`isFrame`、`isWaterCreature`、`isAmbientCreature`、`isPeacefulCreature`、
  `getMotionX/Y/Z`、`setMotionX/Y/Z`、`setX/Y/Z`、`setPosition`、`setPositionAndRotation`、
  `setRotation`、`mergeNbt`、`playSound`、`attack`、`rayTrace`、`getDistanceSq`、
  `getDistance(BlockPos)`、`runCommandSilent`、`getScriptType`、`getProfile`、
  `getCraftingGrid`、`getStats`、`isMiningBlock`、`isFake`、`paint`、`getStages`）。需要时按
  文末命令重跑即可拿到完整列表。
* **同名冲突（重要，未实测）**：`Entity` 的 MC 方法 `getType(): EntityType` 与 KubeJS 追加的
  `getType(): String` 在 JS 里**同名同参**，Rhino 可能报
  `matching JavaScript argument types ... is ambiguous`（同类歧义实测于 Create 的
  `ICogWheel.isSmallCog(BlockState)` / `(Block)`）。同理还有 `getName()`、`getDisplayName()`、
  `getPassengers()`。示例里刻意避开了这些重名调用；正文如果要写，建议先用探针脚本实测一次。
* **`getHealth`、`getMaxHealth`、`setHealth`、`getArmorValue` 等不属于 Entity**，
  它们在 `LivingEntity` 上；`Player` 的物品栏在 `Player` 上。文档别写进 Entity 一节。
* **泛型被擦除**：`getTags()` 返回裸 `Set`（实际 `Set<String>`）；`getPassengers()` 返回裸 `List`
  （实际 `List<Entity>`）；`teleportTo(ServerLevel, ...)` 第 5 参是裸 `Set`
  （实际 `Set<PortalType>`）。都是推断补全。
* **公共字段真实存在且可读**（实测 `-Fields`）：`tickCount`、`fallDistance`、`xo/yo/zo`、
  `yRotO/xRotO`、`horizontalCollision`、`verticalCollision`、`walkDist`、`moveDist`、
  `noPhysics`、`invulnerableTime`、`hasImpulse` 等（字段名同样经 SRG 映射，
  如 `f_19789_` → `fallDistance`）。上表只列了最常用的。**能不能写这些字段**（Java 里它们
  非 final，但 Rhino 对字段赋值的行为）未实测。
* `EntityEvents.hurt` 的 `event.entity` 在现有正文里写的是 `LivingEntity`，所以上表里
  Entity 的方法在事件里都可用。

---

## net.minecraft.world.phys.AABB

来源: `client-1.20.1-20230612.114412-srg.jar` :: `net/minecraft/world/phys/AABB.class`
（同目录下的 `forge-1.20.1-47.4.16-client.jar` **不含**这个类 —— AABB 未被 Forge 打补丁，
所以取基础游戏 jar；两份 jar 都在 `G:\Desktop\minecraft\.minecraft\libraries\` 下）

一句话定位: 轴对齐包围盒，用 `minX/minY/minZ` 与 `maxX/maxY/maxZ` 六个 double 描述一个长方体。
实体碰撞箱（`Entity#getBoundingBox`）、区域判定、射线裁剪都用它。公开成员只有 **44 个**，
下表列了 43 条方法 + 6 个公共字段（只去掉了 `toString`）。

### 常用方法

#### 公共字段（`double`，可直接读）

| 签名 | 说明 |
|---|---|
| `minX: double` | 最小 X |
| `minY: double` | 最小 Y |
| `minZ: double` | 最小 Z |
| `maxX: double` | 最大 X |
| `maxY: double` | 最大 Y |
| `maxZ: double` | 最大 Z |

#### 构造与工厂

| 签名 | 说明 |
|---|---|
| `new AABB(double, double, double, double, double, double): AABB` | 用两组坐标构造 |
| `new AABB(Vec3, Vec3): AABB` | 用两个点构造 |
| `new AABB(BlockPos): AABB` | 用单个方块坐标构造 |
| `new AABB(BlockPos, BlockPos): AABB` | 用两个方块坐标构造 |
| `AABB.of(BoundingBox): AABB`（静态） | 由结构包围盒转换 |
| `AABB.ofSize(Vec3, double, double, double): AABB`（静态） | 以中心点+三边尺寸构造 |
| `AABB.unitCubeFromLowerCorner(Vec3): AABB`（静态） | 由最小角构造 1×1×1 立方 |

#### 变换（都返回新对象，不改原盒）

| 签名 | 说明 |
|---|---|
| `move(double, double, double): AABB` | 平移，返回新盒 |
| `move(Vec3): AABB` | 用向量平移 |
| `move(BlockPos): AABB` | 平移到方块坐标 |
| `expandTowards(double, double, double): AABB` | 向正方向扩张 |
| `expandTowards(Vec3): AABB` | 用向量扩张 |
| `inflate(double): AABB` | 六面各外扩 n |
| `inflate(double, double, double): AABB` | 三轴分别外扩 |
| `deflate(double): AABB` | 六面各内缩 n |
| `deflate(double, double, double): AABB` | 三轴分别内缩 |
| `contract(double, double, double): AABB` | 向中心收缩 |
| `intersect(AABB): AABB` | 取两盒的相交盒 |
| `minmax(AABB): AABB` | 取能包住两盒的最小盒 |
| `setMinX(double): AABB` | 改最小 X，返回自身 |
| `setMinY(double): AABB` | 改最小 Y，返回自身 |
| `setMinZ(double): AABB` | 改最小 Z，返回自身 |
| `setMaxX(double): AABB` | 改最大 X，返回自身 |
| `setMaxY(double): AABB` | 改最大 Y，返回自身 |
| `setMaxZ(double): AABB` | 改最大 Z，返回自身 |

#### 判定

| 签名 | 说明 |
|---|---|
| `intersects(AABB): boolean` | 两盒是否相交 |
| `intersects(double, double, double, double, double, double): boolean` | 是否与给定坐标范围相交 |
| `intersects(Vec3, Vec3): boolean` | 是否与给定线段相交 |
| `contains(Vec3): boolean` | 是否包含该点 |
| `contains(double, double, double): boolean` | 是否包含该坐标 |
| `hasNaN(): boolean` | 坐标里是否出现 NaN |
| `equals(Object): boolean` | 六个数是否完全相等 |
| `hashCode(): int` | 哈希值 |

#### 尺寸与查询

| 签名 | 说明 |
|---|---|
| `getSize(): double` | 平均边长（三边均值） |
| `getXsize(): double` | X 方向长度 |
| `getYsize(): double` | Y 方向长度 |
| `getZsize(): double` | Z 方向长度 |
| `getCenter(): Vec3` | 取中心点 |
| `min(Direction.Axis): double` | 取某轴最小值 |
| `max(Direction.Axis): double` | 取某轴最大值 |
| `distanceToSqr(Vec3): double` | 到点的距离平方（盒外才非零） |
| `clip(Vec3, Vec3): Optional` | 与线段求交，返回交点 |
| `AABB.clip(Iterable, Vec3, Vec3, BlockPos): BlockHitResult`（静态） | 与一组方块盒求交 |

### 用法示例

```js
// server_scripts/aabb_demo.js —— 用包围盒做范围判定
;(function () {
  const AABB = Java.loadClass('net.minecraft.world.phys.AABB')

  // 六个 double：minX, minY, minZ, maxX, maxY, maxZ
  const box = new AABB(0, 64, 0, 1, 65, 1)
  console.info('[AABB] size=' + box.getSize())
  console.info('[AABB] center=' + box.getCenter())        // Vec3
  console.info('[AABB] y=' + box.minY + '..' + box.maxY)  // 公共字段

  // 变换都返回新对象，原盒不变
  const big = box.inflate(2)
  console.info('[AABB] big.maxX=' + big.maxX)             // 3

  // 判定
  console.info('[AABB] contains=' + box.contains(0.5, 64.5, 0.5))  // true
  console.info('[AABB] hit=' + big.intersects(box))                // true

  // 用 setXxx 原地改（它们返回自身）
  const grown = new AABB(0, 0, 0, 1, 1, 1).setMaxY(5)
  console.info('[AABB] grown.maxY=' + grown.maxY)         // 5
})()
```

```js
// server_scripts/aabb_reach.js —— 玩家 4 格范围内是否包含某点
PlayerEvents.tick(event => {
  const player = event.player
  const reach = player.getBoundingBox().inflate(4)   // Entity#getBoundingBox -> AABB
  const x = player.getX() + 1
  const y = player.getY()
  const z = player.getZ()
  if (reach.contains(x, y, z)) {                     // contains(double,double,double)
    console.info('[AABB] reach=' + reach.getXsize() + 'x' + reach.getYsize() + 'x' + reach.getZsize())
  }
})
```

### 未能确认/取舍说明

* **「变换返回新对象 / `setXxx` 返回自身并原地修改」** 是从签名（返回 `AABB`）与命名惯例推定的，
  未在 Rhino 里实测。公共字段 `minX` 等在 class 文件里是 `public final double`，
  所以**不能直接赋值** `box.minX = 5`（会失败），要改只能用 `setMinX(5)` 或造新盒 ——
  这一条同样是 Java 语义推定，Rhino 对 final 字段赋值的行为未实测。
* **`clip(Vec3, Vec3)` 返回裸 `Optional`**（实际 `Optional<Vec3>`）；
  `AABB.clip(Iterable, ...)` 第 1 参是裸 `Iterable`（实际 `Iterable<VoxelShape>`）。属推断补全。
  我把 `clip` 只放在表里、没写进示例 —— 因为构造 `Vec3` 参数需要一个同样经过验证的
  `Vec3` 写法，而 `Vec3` 不在本次 7 个类的范围内，我没有查它的构造器。
* **未收录**：`toString()`（只在调试时看值）。
* `min(Direction.Axis)` / `max(Direction.Axis)` 的参数是 `net.minecraft.core.Direction$Axis`
  枚举，脚本里写 `Direction.Axis.Y` 这种；`Direction.Axis` 的访问方式未实测。

---

## dev.latvian.mods.kubejs.util.JsonIO

来源: `kubejs-forge-2001.6.5-build.26.jar` :: `dev/latvian/mods/kubejs/util/JsonIO.class`

一句话定位: KubeJS 自带的 JSON 读写工具，把 JSON 文件读写与 JS 对象互转包成一行。
**全部 17 个方法都是静态方法**，脚本里直接 `JsonIO.read(...)` / `JsonIO.write(...)`；
路径参数声明是 `java.nio.file.Path`，但传字符串会被自动转换 —— 本整合包
`server_scripts\Dig_limits.js` 里就是 `JsonIO.read('Dig_limits.json')` /
`JsonIO.write('seed.json', {...})`，并且实例根目录下真的生成了这两个文件，可作为运行时证据。

### 常用方法（全部静态）

| 签名 | 说明 |
|---|---|
| `JsonIO.read(Path): Map` | 读 JSON 文件并转成可索引的 Map |
| `JsonIO.readJson(Path): JsonElement` | 读文件，返回原始 JsonElement |
| `JsonIO.readString(Path): String` | 读文件为字符串 |
| `JsonIO.write(Path, JsonObject): void` | 把对象写回 JSON 文件 |
| `JsonIO.parse(String): Object` | 解析 JSON 字符串为 JS 对象 |
| `JsonIO.parseRaw(String): JsonElement` | 解析 JSON 字符串，返回原始元素 |
| `JsonIO.toString(JsonElement): String` | 元素转紧凑 JSON 字符串 |
| `JsonIO.toPrettyString(JsonElement): String` | 元素转带缩进的 JSON 字符串 |
| `JsonIO.toObject(JsonElement): Object` | 元素转 JS 对象 |
| `JsonIO.toPrimitive(JsonElement): Object` | 元素转基本类型值 |
| `JsonIO.toArray(JsonElement): JsonArray` | 元素转 JsonArray |
| `JsonIO.of(Object): JsonElement` | JS 值转 JsonElement |
| `JsonIO.primitiveOf(Object): JsonPrimitive` | JS 值转 JsonPrimitive |
| `JsonIO.copy(JsonElement): JsonElement` | 深拷贝元素 |
| `JsonIO.writeJsonHash(DataOutputStream, JsonElement): void` | 把元素写到数据流 |
| `JsonIO.getJsonHashBytes(JsonElement): byte[]` | 取元素的哈希字节 |
| `JsonIO.getJsonHashString(JsonElement): String` | 取元素的哈希字符串 |
| `JsonIO.GSON: Gson`（静态字段） | 底层 Gson 实例，需要高级用法时用 |

### 用法示例

```js
// server_scripts/jsondata.js —— 玩家数据持久化（写法与本整合包 Dig_limits.js 一致）
;(function () {
  // 路径相对实例/服务器工作目录；传字符串会被转成 Path
  let data = JsonIO.read('kubejs/mydata.json')      // -> Map，可当普通对象索引
  if (data == null) {
    data = { players: {} }                          // 首次运行，文件还不存在
  }

  PlayerEvents.loggedIn(event => {
    const name = event.player.getScoreboardName()   // String
    data.players[name] = (data.players[name] || 0) + 1
    JsonIO.write('kubejs/mydata.json', data)        // write(Path, JsonObject)
    console.info('[JSON] ' + name + ' login count=' + data.players[name])
  })

  // 字符串与对象互转
  const text = JsonIO.toPrettyString(JsonIO.of({ a: 1, b: [1, 2, 3] }))
  console.info('[JSON] pretty:\n' + text)
  const back = JsonIO.parse(text)                   // -> Object
  console.info('[JSON] a=' + back.a)
  console.info('[JSON] hash=' + JsonIO.getJsonHashString(JsonIO.of(back)))
})()
```

### 未能确认/取舍说明

* **这个类没有可用的 public 构造器**（只有一个 `<init>()`，工具类，实例化无意义），已略去。
* **`read` 在文件不存在时的行为未实测**：上例写了 `if (data == null)` 兜底，但 `read` 究竟是
  返回 `null`、返回空 Map 还是抛异常，我没有实测。本整合包 `Dig_limits.js` 直接
  `JsonIO.read('Dig_limits.json')[...]` 没做判空，说明它至少不会抛异常；更精确的结论需要
  写探针脚本跑一次。建议正文写成「文件不存在时请自行判空」。
* **`read` 的返回类型是裸 `Map`**（实际 `Map<String, Object>`），`of` 返回裸 `JsonElement`。
  示例里把 `Map` 当 JS 对象索引使用，这一点有本整合包的现实证据（`Dig_limits.json` 内容为
  `{"-3950040361649941000": {"minecraft:the_nether": {}, ...}}`，脚本能按 seed 直接索引到值）。
* **`write(Path, JsonObject)` 的第二个参数声明是 `JsonObject`**，而脚本里传的是 JS 对象字面量；
  能自动转换有 `seed.json` 的实际文件为证（内容 `{"value": "-3950040361649941000"}`，
  带缩进，正是 `toPrettyString` 风格的输出）。但「JS 对象 → JsonObject」的转换边界
  （嵌套数组、null、数字类型）未实测。
* **`writeJsonHash` / `getJsonHashBytes` 的用途**（看名字是内部哈希/资源包比对）我无法从签名
  确定，只按名字写了中性说明；如果正文不需要建议删掉这两行。
* `JsonIO` 在 `dev.latvian.mods.kubejs.util` 包下，已被类过滤器白名单
  （`dev.latvian.mods.kubejs`）覆盖，`Java.loadClass('dev.latvian.mods.kubejs.util.JsonIO')` 可用。

---

## 数据来源与命令

全部使用仓库内的纯 PowerShell 解析器（本机 JBR 无 `javap`）：

```
G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis-test\tools\ClassDump.ps1
```

调用前先 `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force`。
下列命令**都实际执行过**（`$T` 代表上面的脚本路径）。

### 1. 类成员转储

```
# BigInteger / BigDecimal（JDK 8 的 rt.jar，工作区外，只读）
& $T -Jar 'H:\java\java8\lib\rt.jar' -Class 'java/math/BigInteger.class' -OnlyPublic -Brief -Fields
& $T -Jar 'H:\java\java8\lib\rt.jar' -Class 'java/math/BigDecimal.class' -OnlyPublic -Brief -Fields

# JsonIO（KubeJS）
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/util/JsonIO.class' -OnlyPublic -Brief
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/util/JsonIO.class' -OnlyPublic        # 取原始描述符

# Item / Block / BlockBehaviour / Entity（Forge 打过补丁的那份）
& $T -Jar '<forge>\forge-1.20.1-47.4.16-client.jar' -Class 'net/minecraft/world/item/Item.class'                        -OnlyPublic
& $T -Jar '<forge>\forge-1.20.1-47.4.16-client.jar' -Class 'net/minecraft/world/level/block/Block.class'               -OnlyPublic
& $T -Jar '<forge>\forge-1.20.1-47.4.16-client.jar' -Class 'net/minecraft/world/level/block/state/BlockBehaviour.class' -OnlyPublic
& $T -Jar '<forge>\forge-1.20.1-47.4.16-client.jar' -Class 'net/minecraft/world/entity/Entity.class'                   -OnlyPublic

# AABB（Forge client jar 里没有这个类，改用基础游戏 jar）
& $T -Jar '<libraries>\net\minecraft\client\1.20.1-20230612.114412\client-1.20.1-20230612.114412-srg.jar' -Class 'net/minecraft/world/phys/AABB.class' -OnlyPublic

# 公共字段（静态/实例分别打印）
& $T -Jar '<forge>\forge-1.20.1-47.4.16-client.jar' -Class 'net/minecraft/world/item/Item.class'        -OnlyPublic -Fields
& $T -Jar '<forge>\forge-1.20.1-47.4.16-client.jar' -Class 'net/minecraft/world/entity/Entity.class'    -OnlyPublic -Fields
& $T -Jar '<forge>\forge-1.20.1-47.4.16-client.jar' -Class 'net/minecraft/world/level/block/Block.class' -OnlyPublic -Fields
& $T -Jar '<libraries>\net\minecraft\client\1.20.1-20230612.114412\client-1.20.1-20230612.114412-srg.jar' -Class 'net/minecraft/world/phys/AABB.class' -OnlyPublic -Fields

# 公开成员计数（用来确认「Block 只有 59 个公开成员」这类结论）
& $T -Jar '<jar>' -Class '<class>' -OnlyPublic -Brief      # 再数行数
```

占位路径的实际值：

| 占位 | 实际路径 |
|---|---|
| `<kubejs>` | `G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\mods` |
| `<forge>` | `G:\Desktop\minecraft\.minecraft\libraries\net\minecraftforge\forge\1.20.1-47.4.16` |
| `<libraries>` | `G:\Desktop\minecraft\.minecraft\libraries` |

### 2. KubeJS 追加方法（`kjs$` 前缀那一批）与周边 API

```
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/core/ItemKJS.class'   -OnlyPublic -Brief
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/core/BlockKJS.class'  -OnlyPublic -Brief
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/core/EntityKJS.class' -OnlyPublic -Brief
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/item/ItemStackJS.class' -OnlyPublic -Brief -Refs
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/level/BlockContainerJS.class' -OnlyPublic -Brief
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/bindings/ItemWrapper.class'  -OnlyPublic -Brief
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/bindings/BlockWrapper.class' -OnlyPublic -Brief
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/bindings/JavaWrapper.class'  -OnlyPublic -Brief
```

第 4 条（`ItemStackJS -Refs`）是「运行时是 SRG 名 + KubeJS 名字带 `kjs$` 前缀」的直接证据：
输出里出现 `net.minecraft.world.item.Item.m_7968_`、`ItemStack.m_41720_`、
`Item.kjs$getIdLocation`、`ItemStack.kjs$withCount` 等。

### 3. SRG → 脚本可读名 的映射表提取

```
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead('<kubejs>\rhino-forge-2001.2.3-build.10.jar')
$e   = $zip.Entries | Where-Object { $_.FullName -eq 'mm.jsmappings' }
# 该 entry 以 1F 8B 开头（gzip），用 GZipStream 解压：
$gz  = New-Object System.IO.Compression.GZipStream($e.Open(), [System.IO.Compression.CompressionMode]::Decompress)
$ms  = New-Object System.IO.MemoryStream; $gz.CopyTo($ms)
$txt = [System.Text.Encoding]::GetEncoding(28591).GetString($ms.ToArray())
# 再用正则 '([\x01-\x7f])((?:m|f)_\d+_)' 匹配「长度字节 + SRG 名」，
# 校验长度字节 == 名字长度，然后读取紧随其后的「长度字节 + JS 名」，建哈希表。
# 结果：54340 条，0 冲突；抽样 m_41459_ -> getMaxStackSize、m_7500_ -> isCreative、
#       m_41720_ -> getItem、f_41380_ -> foodProperties。
```

确认转换器真实存在（同一批命令）：

```
& $T -Jar '<kubejs>\rhino-forge-2001.2.3-build.10.jar' -Class 'dev/latvian/mods/rhino/mod/util/MinecraftRemapper.class' -Refs -Diag
& $T -Jar '<kubejs>\rhino-forge-2001.2.3-build.10.jar' -Class 'dev/latvian/mods/rhino/util/Remapper.class'        -OnlyPublic -Brief
& $T -Jar '<kubejs>\rhino-forge-2001.2.3-build.10.jar' -Class 'dev/latvian/mods/rhino/util/RemapPrefixForJS.class' -OnlyPublic -Brief
& $T -Jar '<kubejs>\rhino-forge-2001.2.3-build.10.jar' -Class 'dev/latvian/mods/rhino/util/RemapForJS.class'       -OnlyPublic -Brief
```

`Remapper` 的公开方法是 `getTypeName(String): String`、`getMappedClass(Class): String`、
`getUnmappedClass(String): String`、`getMappedField(Class, Field): String`、
`getMappedMethod(Class, Method): String`；`MinecraftRemapper` 额外有
`load(InputStream, boolean): MinecraftRemapper`。`RemapPrefixForJS` / `RemapForJS`
各有一个 `value: String` 注解属性。

### 4. 运行时命名空间与类过滤器

```
# 运行时确实是 SRG 名：从 mixin 的类转储里抠可打印字符串，出现大量 m_xxxxx_ / f_xxxxx_ / p_xxxxx_
G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\.mixin.out\class\net\minecraft\world\level\block\ShulkerBoxBlock.class

# 类过滤器白名单：直接读 class 文件常量池里的字符串
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/BuiltinKubeJSPlugin.class'
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/forge/BuiltinKubeJSForgePlugin.class'
& $T -Jar '<kubejs>\kubejs-forge-2001.6.5-build.26.jar' -Class 'dev/latvian/mods/kubejs/util/KubeJSPlugins.class'
```

（`KubeJSPlugins` 常量池里出现 `kubejs.classfilter.txt`，说明除内置白名单外还有用户可编辑的过滤文件。
`ItemKJS.class` 常量池里同时出现 `kjs$` 与 `RemapPrefixForJS`，是第 3 条结论的依据。）

### 5. 示例所依赖的运行时证据（工作区内的现成文件）

```
G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\seed.json
G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\Dig_limits.json
G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\kubejs\server_scripts\Dig_limits.js
G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\kubejs\server_scripts\Metallurgy.js
```

四个文件互相印证了 `JsonIO.read(Path)` / `JsonIO.write(Path, JsonObject)` 传字符串可用、
返回值可当 JS 对象索引，以及 `level.getSeed()`、`item.getTags()`、`player.isCreative()`、
`event.block.getItem()` 这些脚本写法在本实例里确实跑通过。

### 6. 已知未验证项汇总（正文可原样引用）

1. Rhino 是否**同时**接受 SRG 名（`m_41459_`）与可读名（`getMaxStackSize`）调用，未实测。
2. `Entity.getType()`（MC，返回 `EntityType`）与 KubeJS `kjs$getType()`（返回 `String`）
   同名同参是否触发 Rhino 重载歧义，未实测（同类歧义在 Create 的 `ICogWheel` 上实测过）。
3. `JsonIO.read` 在文件不存在时的返回（null / 空 Map / 异常），未实测。
4. `AABB` 的 `move`/`inflate`/… 返回新对象、`setMinX`/… 原地修改，
   以及 `public final` 字段能否被 Rhino 赋值，未实测。
5. 所有 `List` / `Optional` / `Map` / `Set` / `Multimap` / `Iterable` / `Consumer`
   的**泛型参数**都是按方法语义补的，class 文件里已被擦除。
6. `BigInteger`/`BigDecimal` 的「不可变、必须接返回值」是按签名推定的 Java 语义，
   未在 Rhino 里实测。
