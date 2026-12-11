# KubeJS 信息源盘点清单

> 目的：为「把其他文件夹里关于 KubeJS 的信息整合进 `kubejs.tex`」做准备。
> 本清单**只读盘点**产出，未改动 `kubejs.tex` 或任何实例文件。
> 盘点方式：`mc-find.ps1` 探测 + 全工作区枚举 + MD5/行集合比对 + javap 尝试；所有数字均为实测，非估计。

---

## 0. 一句话结论

**真正值得并入 `kubejs.tex` 的信息只有 4 类**，其余都是重复源、编译产物或噪声：

| # | 待并入内容 | 量 | 现状 |
|---|---|---|---|
| 1 | 事件文档中**未被收录**的事件 | 4 个整组 + 4 个单事件 = **10 个** | tex 缺 |
| 2 | 整合包**自己的 KubeJS 脚本** | **18 个 .js**（最大 `gtm/main.js` 74 KB） | tex 只嵌了 2 个，且是旧版 |
| 3 | `\part{java类}` / `\part{KubeJS实例}` | 2 个 part | **空占位**（只有标题和 FQN，无正文） |
| 4 | 历史/桌面上的旧合并文档 | 3 处 | 已被现行文档取代，只能当沿革证据 |

**关键判断：测试实例的那套事件文档不要当新信息源** —— 它是本体的子集（仅测试有 = 0），90 个同名文件里 68 个只是成员顺序不同、22 个只是类型推断不同，没有任何新增方法。

---

## 1. 实例与仓库实测位置

| 实例目录 | 版本 id（JSON 的 `id`） | mods | kubejs | IG-TEST-NOTES |
|---|---|---|---|---|
| `.minecraft\versions\Industrial Genesis` | `Industrial Genesis` | 85 | 有 | 无 |
| `.minecraft\versions\Industrial Genesis-test` | `Industrial Genesis-test` | 6 | 有 | 有 |

- 启动仓库（`libraries` / `assets`）在**工作区之外**：`G:\Desktop\minecraft\.minecraft`（只读）。
- 两个实例的 KubeJS 版本**完全相同**：`kubejs-forge-2001.6.5-build.26.jar` + `probejs-6.0.1-forge.jar` + `rhino-forge-2001.2.3-build.10.jar`。
  → 所以两套事件文档的差异**不可能**是 KubeJS 版本差异。

> ⚠️ **实例搬过家**：`logs\mc-run\args-20260913-233511.txt` 里 natives 路径写的是
> `G:\Desktop\minecraft\.minecraft\versions\Industrial Genesis\Industrial Genesis-natives`，
> PCL 的 `LatestLaunch.bat` 也 `cd` 到那个目录；而**那个目录现在已不存在**（`Test-Path` = False）。
> 实例已于 9/15 被搬到工作区内。**旧 mc-run 记录里的绝对路径全部失效**，每次启动前重新探测。

**启动用 Java（工作区外，只读）**：
`H:\IntelliJ IDEA Community Edition 2025.1.3\jbr\bin\java.exe`（来自 PCL 的 `LatestLaunch.bat`）。
- 该 JBR **没有 `javap.exe`**，不是完整 JDK → 部分字节码级核对做不了。
- 直接 `& java.exe` 在本沙箱会被拒绝（`Access is denied`），必须走 `Start-Process`（`mc-run.ps1` 已经这么做）。
- `mc-run.ps1` 的 java 探测顺序里**没有 H 盘**这个位置 → 下次启动前先 `-DryRun` 确认它选中了哪个 java，必要时显式传 `-Java`。

---

## 2. `kubejs.tex` 现状（合并的靶子）

- 9,311 行 / 237,326 字节，最后修改 **2026-08-25 21:55**；最后一次成功编译 **2026-08-26 19:39**。
- 结构：6 个 `\part` / 83 个 `\part|\chapter|\section`：
  `JavaScript教程`（chapter: 初识JavaScript, JavaScript进阶）、`KubeJS基础内容`（文件相关内容, 简单使用, 与其他模组相关）、
  `事件`、`java类`、`KubeJS实例`、`附录`。
- 风格是**人工整理版**（有中文讲解、结构示例、方法长表），不是 ProbeJS 输出的直接 dump。

### 两个空占位 part（可直接填）

| 位置 | 行号 | 现状 |
|---|---|---|
| `\part{java类}` | 9179–9197 | 只有 7 行类名：`java.math.BigInteger/BigDecimal`、`net.minecraft.world.item.Item`、`world.level.block.Block`、`world.entity.Entity`、`world.phys.AABB`、`dev.latvian.mods.kubejs.util.JsonIO` —— **无任何正文** |
| `\part{KubeJS实例}` | 9198–9209 | `\chapter{1}` `\section{1}` + 2 个 `\inputminted`，**标题还是「1」** |

---

## 3. 信息源清单

### 3.1 ★ 主文档与素材（`kubejs-word\`）

| 路径 | 是什么 | 规模 / 时间 | 可否并入 tex |
|---|---|---|---|
| `kubejs.tex` | ★ 主文档 | 9,311 行 / 2026-08-25 | 靶子本身 |
| `files\Dig_limits.js` | 被 tex `\inputminted` 嵌入 | 3,450 B | ⚠️ **与实例现行版本不同**（行级差异 164），见 §5 |
| `files\stressRecipes.js` | 被 tex `\inputminted` 嵌入 | 3,824 B | ⚠️ **与实例现行版本不同**（行级差异 353），见 §5 |
| `img\GTM\*.png` | 4 张矿脉示意图（层状横/竖、脉状、沉积） | 1.2–1.7 MB/张 | ✅ 已被 tex 引用（L7198/7199/7217/7246），正文依赖，不要动 |
| `img\recipes\*.png` | 8 张合成配图 | 2–8 KB/张 | ✅ 已被 tex 引用（L2921–2982），正文依赖，不要动 |
| `_minted\`（约 200 个文件） | PythonTeX 编译产物 | 2026-08-05 ~ 08-08 | ❌ **不是内容源**，删了会自动重建 |
| `kubejs.aux/.fdb_latexmk/.fls/.log/.out/.toc/missfont.log` | LaTeX 编译产物 | 2026-08-26 | ❌ 不是内容源 |

### 3.2 ★ 事件文档（ProbeJS 生成，事件章的唯一素材）

| 路径 | 是什么 | 规模 / 时间 |
|---|---|---|
| `.minecraft\versions\Industrial Genesis\local\kubejs\event_groups\**\*.md` | **本体**的 ProbeJS 事件文档 | **25 组 / 155 个**，2026-05-01 |
| `.minecraft\versions\Industrial Genesis-test\local\kubejs\event_groups\**\*.md` | **测试实例**的同类文档 | **12 组 / 90 个**，2026-09-12 |
| `local\kubejs\*.properties`（两个实例各 1 个） | ProbeJS 配置 | 不是文档内容 |

`kubejs.tex` 的事件章显然就是从**本体**这套 md 整理来的：21 个 section 名与 md 的组名逐一对应，**所有** tex 里的事件小节名都能在 md 里找到（tex 无"自造"条目）。
但覆盖率不是 100%，缺口见 §4.1。

### 3.3 ★ 整合包自己的 KubeJS 脚本（`KubeJS实例`章的真素材）

**本体 `.minecraft\versions\Industrial Genesis\kubejs\`**，共 **18 个 .js**：

```
server_scripts\   !\import.js(77)  Dig_limits.js(5571)  Metallurgy.js(13228)  notreepunching.js(3592)
                  other.js(765)    shaozhuan.js(5046)
                  create\createcasing.js(2893)  create\createlowheated.js(2027)  create\main.js(111)
                  create\remore.js(4142)        create\stressRecipes.js(14078)
                  gtm\main.js(74374)            ← 最大，74 KB
startup_scripts\  CreativeTab.js(1099)  example.js(2205)  modify.js(412)  ores.js(2810)  Worldgen.js(2106)
client_scripts\   example.js(3154)
```

**测试实例**只有 2 个：`client_scripts\ig_visual_fix.js`(10534)、`startup_scripts\ig_kinetic_blocks.js`(9821)。

→ tex 的 `KubeJS实例` part **完全没有收录这些脚本**，而现在只嵌了 `files\` 里那 2 个旧版片段。这是"信息整合"最大的一块料。

### 3.4 噪声 / 非内容源（不要并入）

| 路径 | 为什么排除 |
|---|---|
| `kubejs\assets\`、`kubejs\data\`（含 `data\notreepunching\tags\blocks\always_breakable.json` 20 KB） | 资源/标签数据，属运行资源不属文档 |
| `kubejs\config\`（`probejs.json`、`client/common.properties`、`packicon.png`） | 工具配置 |
| `kubejs\README.txt`(1203 B)、`jsconfig.json`(309 B) | KubeJS 自带模板；**tex 的「关键文件说明」（L2760 起）已覆盖**，不必再抄 |
| `logs\kubejs\*.log` | 运行日志（**GBK**，用 UTF-8 读必乱码） |
| `crash-reports\` 7 份 + `logs\JadeErrorOutput.txt` | 故障证据，不是文档内容 |

### 3.4bis ★ `kubejs\probe\` —— 我先前判错了，它是权威 API 源

> **更正（2026-09-23）**：本清单最初把 `probe\` 归到 3.4「噪声」，理由是"文件大、像是二进制清单"，
> **但我当时没有打开过其中任何一个文件**，这个判断是错的。实测它才是**最权威的 API 事实源**。

`probe\generated\` 下是 ProbeJS 生成的 TypeScript 声明（实测 82 个 `.ts`）：

| 文件 | 内容 | 对文档的价值 |
|---|---|---|
| `globals.d.ts`（1.35 MB） | 脚本里**能直接写的全局名**：147 个 `declare class` + 19 个 `declare const`（`Item`、`Ingredient`、`AABB`、`NBT`、`UUID`、`Utils`、`Color`…），每个都带**完整成员与 TS 类型** | 判断某名字是"全局可直接用"还是"必须 `Java.loadClass`"，以及成员的真实签名 |
| `internals\internal_*.d.ts`（78 个） | 按 mod 分组的类声明（含 `class ItemEntity`、`class BlockContainerJS` 等），含**构造器重载** | 类的构造器、方法、字段的权威签名 |
| `events.d.ts` / `tag_events.d.ts` / `registries.d.ts` / `constants.d.ts` / `names.d.ts` | 事件、标签、注册表的类型 | 事件章的类型核对 |
| `cache\`、`docs\`、`user\` | 缓存与用户自定义类型 | 忽略 |

另外它给出的**可转换类型**（`ItemStack_`、`Level_`、`Ingredient_`、`Component_` 等）是写"参数能传什么"的关键：
例如 `type ItemStack_ = RegExp | Item | {count?, nbt?, item} | ItemStack | {...}`，
这解释了为什么 `new ItemEntity(level, x, y, z, '字符串ID')` 能跑。

**结论：改 Java 类章节、核对方法签名、判断全局绑定，应当以 `probe\generated\*.d.ts` 为准**，
`ClassDump.ps1` 读字节码只能作为补充（它给的是 SRG 名，还需要 Rhino 的 `mm.jsmappings` 反查）。


### 3.5 历史快照与工作区外的可能源

| 路径 | 是什么 | 结论 |
|---|---|---|
| `版本\*.mrpack` × 17（a0.01 → a1.0.3 / a1.03），另有 `说明.txt`（内容：`a0.x都无法录入Modrinth`） | 历史整合包导出，**内含 kubejs 脚本**：a0.01 有 25 个 kubejs 条目、a1.03 有 56 个 | 🟡 可作**脚本演进证据**（哪版加了什么），但别整体并入正文，会淹没 |
| `.minecraft\versions\Industrial Genesis-test\IG-TEST-NOTES.md`（21,599 B，2026-09-13） | 用户自己的实测交接笔记 | 🟡 **只引结论**，不要复制进 tex（会变成两处维护） |
| `G:\Desktop\Events.md`（16,204 行，2025-04-25）+ `G:\Desktop\Events.pdf`（2.0 MB，同日） | **事件文档的早期合并版**：19 组 / 128 条 | 🟡 见 §4.2：仅 13 条"独有"，且基本都是**旧组名**，无新内容 |
| `G:\Desktop\Industrial Genesis.mrpack`（2026-08-17）、`G:\Desktop\Industrial-Genesis-Mod\`（Java mod 工程，2025-08-22） | 桌面上的历史产物 / 另一个 Java 工程 | ⚪ 与 KubeJS 文档无关，本次未展开 |
| `G:\Desktop\latex\w\`、`w copy\` | 数学排版练习题 + minted 测试（`w.tex` = 解方程组，`w copy\w.tex` = `print("test")`） | ❌ **与 KubeJS 完全无关** |
| `G:\Desktop\!create\`、`data\`、`game\`、`langou123\`、`runtime\` | 其他游戏/启动器 | ❌ 无关 |

---

## 4. 精确差距（这是本次盘点的核心产物）

### 4.1 事件章缺口：10 个事件文档未被收录

按「md 有、tex 无」逐组比对（tex 侧按 `\section` / `\subsection` 解析）：

**整组缺失（4 组 / 6 个事件）**

| 事件组 | 事件 | 素材路径（本体） |
|---|---|---|
| `CEncasedEvents` | `registerSets` | `event_groups\CEncasedEvents\registerSets.md` |
| `JadeEvents` | `onClientRegistration`, `onCommonRegistration` | `event_groups\JadeEvents\*.md` |
| `LootJS` | `modifiers` | `event_groups\LootJS\modifiers.md` |
| `ProbeJSEvents` | `fileSaved`, `generateDoc` | `event_groups\ProbeJSEvents\*.md` |

**单事件缺失（4 个）**

| 事件 | 说明 |
|---|---|
| `ClientEvents\paintScreen` | 本体的 `ClientEvents` 有 11 个，tex 只收了 10 个 |
| `EntityEvents\drops` | 本体 5 个，tex 收了 4 个 |
| `GTCEuServerEvents\registerCapes` | 本体 4 个，tex 收了 3 个 |
| `ServerEvents\afterRecipes` | 本体 19 个，tex 收了 18 个 |

**其余 21 组的对齐情况**：tex 收录 145 个 / 文档 155 个，且 **tex 里没有任何一个事件是文档里没有的**（无自造条目）—— 说明现有事件章就是这批 md 的整理结果，缺的只是上面 10 个。

### 4.2 `G:\Desktop\Events.md`（2025-04-25）里"独有"的 13 条，基本是旧组名

| 独有条目 | 判断 |
|---|---|
| `JadeEvents\registerAdvanced / registerCategories / registerFluidSubtypes / registerGUIHandlers / registerIngredients / registerItemSubtypes / registerRecipeCatalysts / registerRecipes / registerRecipeTransferHandlers / registerVanillaCategoryExtensions / onRuntimeAvailable`（11 条） | 🔁 **改名而已**：这些同名条目在现行文档里属于 **`JEIAddedEvents`** 组。是 mod 的事件组名从 `JadeEvents` 演进到 `JEIAddedEvents`，不是新内容 |
| `EnderIOEvents\conduits` | 🗑️ 该 mod 已不在现行 85 个 mod 里，属**已移除**内容 |
| `JEIEvents\#hideItems` | ⚪ 标题解析产生的伪条目（名字里带 `#`） |

→ 结论：`Events.md`/`Events.pdf` **不需要并入正文**，最多在 tex 里注一句"更早的合并版见 Events.pdf"。

---

## 5. 需要裁决的冲突（并列事实，勿擅自取一）

### 5.1 `files\` 里的两个脚本有三个版本，tex 嵌的是最旧的那个

| 脚本 | tex 嵌入（`files\`） | 整合包现行（本体实例） | 历史包 a1.03 内 | 判断 |
|---|---|---|---|---|
| `stressRecipes.js` | 3,824 B | **14,078 B**（2026-09-12 改） | 9,260 B | 三份都不同；tex 展示的是最早的版本 |
| `Dig_limits.js` | 3,450 B | **5,571 B** | 5,571 B（与现行一致） | tex 版本比现行少 164 行 |

- a1.03 里的 `Metallurgy.js`(13228)、`gtm/main.js`(74374)、`shaozhuan.js`(5046)、`create/remore.js`(4142)、`notreepunching.js`(3592)、`other.js`(765) 与本体现行**大小完全一致** → a1.03 ≈ 本体快照，只有 `stressRecipes.js`（9,260 vs 14,078）和 `createcasing.js`（2,894 vs 2,893）在导出后有改动。
- ⚠️ `files\stressRecipes.js` 的头部注释是「Create 过载损坏机制（重写版）」，而现行版里才有对应的实现行 —— 需要用**现行脚本**替换 tex 的嵌入源，或明确标注"示例为历史版本"。

### 5.2 `getEntity()` 的返回类型有三个互相矛盾的值

| 出处 | 值 |
|---|---|
| 本体 ProbeJS 文档（85 mods，2026-05-01）`BlockEvents\leftClicked` | `getEntity(): Entity` |
| 测试实例 ProbeJS 文档（6 mods，2026-09-12）同名文件 | `getEntity(): Player` |
| `kubejs.tex` L3280（`BlockEvents\broken` 的方法表，手写） | `getEntity(): LivingEntity` |

- 两实例 KubeJS 版本**相同**，所以不是版本差；差异来自 **ProbeJS 的类型推断受 mod 集影响**，而 tex 那行是人工写的第三种值。
- **本次未能定死**：本机唯一的 JBR（H 盘）没有 `javap`，无法读字节码签名。
- 建议的判定手段（下次可做）：写一个探针脚本在运行期用反射打印
  `BlockLeftClickedEventJS.class.getMethod("getEntity").getReturnType()`，进世界后从 `logs\kubejs\*.log` 取结果。
  **在定死之前，不要用测试实例的值去"修正" tex** —— 6 mod 环境下推断出的类型不可信。

---

## 6. 两套事件文档的关系（证明测试那套是子集）

| 指标 | 结果 |
|---|---|
| 测试独有的条目 | **0 个** |
| 同名文件的表格差异 | 归一化（去空白/统一换行）后：**68 个仅"成员顺序"不同**（行集合完全相同）、**22 个行集合真不同** |
| 那 22 个差异的性质 | 抽查 + 全量行集合比对：差异集中在 `getEntity()` / `getPlayer()` 这类访问器的**返回类型推断**（如 `Entity` vs `Player`），**没有发现测试实例独有的新方法** |
| 编码/换行 | 两侧均为 UTF-8 无 BOM、纯 LF；读取时必须 `-Encoding UTF8`，否则 `✓` 会变成乱码 `鉁?` |

→ **合并时以本体的 25 组 / 155 个为基准**；测试实例那套只在需要交叉核对时参考。

---

## 7. 建议的整合顺序（供下一步执行，本次未动手）

1. **补 10 个缺失事件**（§4.1）：仿照 tex 现有小节的体例（「文件夹：xxx」+ 一句说明 + 结构示例 + 方法长表）写，素材取本体 md。
2. **填 `KubeJS实例` part**（§3.3）：从 18 个脚本里挑有代表性的（`gtm/main.js`、`create/stressRecipes.js`、`Dig_limits.js`、`Metallurgy.js`、`shaozhuan.js` 等），用 `\inputminted` 引**现行**脚本或其拷贝。
   注意 `\inputminted` 的路径是相对 `kubejs.tex` 的 → 若要引实例里的脚本，得先决定是复制进 `files\` 还是改用相对路径；**当前 `files\` 那两份是旧版**（§5.1）。
3. **填 `java类` part**（§2）：目前只有 7 个 FQN 占位，需要正文。
4. 把 `\chapter{1}` `\section{1}` 这两个占位标题改成正式标题（会把 `kubejs.toc` 一起改掉，需重新编译）。
5. **重新编译**并确认无新警告：编译产物 `kubejs.log` / `missfont.log` 会给线索（`missfont.log` 现有 21 B，说明有缺字）。

**编译前提醒**：`_minted\` 与 `.aux/.fls/.fdb_latexmk` 是产物；`img\` 里 12 张图是正文依赖（已被 `\includegraphics` 引用），别当垃圾清掉。

---

## 8. 本次没做 / 没验证的

- 没有修改任何文件（含 `kubejs.tex`）；没有启动游戏。
- 没验证 tex 能否编译（未跑 LaTeX）；没验证 `\inputminted` 路径在替换源文件后是否仍通。
- `getEntity()` 真实签名未定死（§5.2）。
- `\part{java类}` 该写多深、`KubeJS实例` 该收哪些脚本 —— 属于内容取舍，需要你定方向。
- 桌面上的 `Industrial-Genesis-Mod\`（Java 工程）与 `Industrial Genesis.mrpack` 未展开（判定与 KubeJS 文档无关）。
- `probe\` 目录我在本清单里**判错了**：当时只看了体积与扩展名、没打开任何一个文件就归为"噪声"。
  实测它是最权威的 API 源（82 个 `.ts`，147 个全局 `declare class` + 19 个 `declare const` + 完整成员签名），
  已在 §3.4bis 更正。
- **§5.2 的结论也要按 `.d.ts` 改正**：`internal_30.d.ts` 里 `BlockLeftClickedEventJS` 只有
  `getEntity(): Entity` 与 `getPlayer(): Player` 各一个方法。先前用 `ClassDump.ps1` 看到的三个
  `getEntity`（返回 `Player`/`LivingEntity`/`Entity`）是**编译器为协变返回生成的桥接方法**，不是三个重载 ——
  所以"三个值都对"的说法不成立，**以 `.d.ts` 的单一签名为准**。
