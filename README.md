# Industrial Genesis

> 以**格雷科技**（GregTech CEu Modern）与**机械动力**（Create）为骨架的 Minecraft 1.20.1 硬科技整合包 —— 从燧石、蒸汽一路做到电力与自动化。

| 项目 | 内容 |
|---|---|
| Minecraft | 1.20.1 |
| 加载器 | Forge **47.4.16**（发布包声明；本地开发实例为 47.4.28） |
| 当前版本 | **a1.03** |
| 模组数量 | 77（a1.03 发布清单） / 86（本地开发实例 jar 数） |
| 脚本 | KubeJS + Rhino，含自研方块、矿脉与配方 |
| 任务线 | FTB Quests，6 章 |
| 发布物 | `版本/*.mrpack`（Modrinth 格式，二进制不入库） |
| 发布页 | [modrinth.com/modpack/industrial-genesis](https://modrinth.com/modpack/industrial-genesis) |

## 这是什么

> ⚠️ **当前状态：不能正常游玩。** 整合包仍在开发中，内容实际上完全无法完整通关，请当作开发预览看待；具体进度见 [CHANGELOG.md](CHANGELOG.md)。

这不是一个普通的「整合包仓库」，而是一个**开发工作区**：游玩用的 `.minecraft` 实例、写包用的 KubeJS 脚本、任务书数据、以及一批开发文档（KubeJS 教程书、流体模组规格）都放在一起。

本整合包覆盖了大部分工业流程，并尽量让它们与现实相符；流程很长，后续会补充休闲内容，避免长线推进过于枯燥。

进程从**石器时代**起步，经**蒸汽时代**（机械动力）进入**电气时代**（机械动力：交错电网 + GTM）。

内容仍在完善中，规划项与完成状态见 [CHANGELOG.md](CHANGELOG.md)：

- ✅ 真实的应力系统：RPM 过载会损坏元件
- 🚧 真实的矿脉分布
- ⬜ 真实熔炼系统（机械动力：冶金学 + 陶瓷）
- ⬜ 真实的 GTM 配方
- 更多……

包本身的技术主线：

- **格雷科技 CEu Modern** 提供从蒸汽到电力、从矿石处理到化工的完整产线；
- **机械动力（Create）** 及其十余个附属提供动能、传动与物流，与 GT 的动力系统打通；
- **应用能源 2（AE2）** 与一批自动化模组负责后期物流与仓储；
- **KubeJS** 改写矿石生成、配方与自定义方块（热源方块、齿轮等）；
- **FTB Quests** 负责引导：燧石碎片 → 铁器时代 → 蒸汽时代 → 技巧 → -100~80（深层采矿）→ Industrial Genesis（终局）。

## 仓库结构

```
.
├─ .minecraft/versions/Industrial Genesis/      主开发实例（内容都在这里）
│  ├─ kubejs/                                   脚本与资源，包的核心内容
│  ├─ config/ftbquests/quests/                  任务书（.snbt）
│  ├─ defaultconfigs/                           服务端默认配置
│  └─ IG-TEST-NOTES.md                          自定义方块/脚本的交接笔记
├─ .minecraft/versions/Industrial Genesis-test/ 测试实例（仅同步 kubejs/config）
├─ .minecraft/versions/1.20.1-Forge_47.4.28/    纯净对照实例（kubejs 骨架）
├─ kubejs-word/                                 《KubeJS 教程 从入门到精通》LaTeX 源与插图
├─ 版本/                                        历史发布包（.mrpack，已 gitignore）
├─ .tmp-tools/ .ig-tmp/                         文档生成与流体模拟的辅助脚本
├─ IG-FLUID-MOD-TASK.md                         独立模组 igfluids 的执行规格书
└─ igfluids-*.html                              流体系统的可视化原型
```

### kubejs 目录职责

| 目录 | 作用 | 生效方式 |
|---|---|---|
| `startup_scripts/` | 注册方块、物品、矿脉、世界生成 | **需重启游戏** |
| `server_scripts/` | 配方、事件、规则逻辑 | 重进世界即可 |
| `client_scripts/` | 客户端渲染与提示 | 重进游戏 |
| `assets/` | 贴图、模型、语言文件（含自研方块材质） | 重启 |
| `data/` | 数据包内容 | 重启 |

自研内容集中在 `startup_scripts/` 下：`ig_heat_block.js`（热源方块 + 方块实体）、`ig_heat_source.js`、`ig_cogwheels.js`、`custom_shaft.js`、`ores.js`、`Worldgen.js`；配方侧在 `server_scripts/` 的 `create/`、`gtm/`、`Metallurgy.js`、`notreepunching.js` 等。

> 自定义方块为什么这么写、踩过哪些坑（`getTicker` 的混淆名、Rhino `JavaAdapter` 的接口方法名、NBT 作为状态权威），见 [`IG-TEST-NOTES.md`](<.minecraft/versions/Industrial Genesis/IG-TEST-NOTES.md>)。

## 搭建开发环境

仓库里**不含** `assets/`、`libraries/`、`mods/` 这些大件（见下文「为什么只跟踪这些」）。要跑起来需要本地补全：

1. 用启动器（PCL2 / Prism / Modrinth App 均可）安装 Forge **1.20.1-47.4.x**，并把实例目录指向 `.minecraft/versions/Industrial Genesis`（版本隔离）。
2. 让启动器把 `assets/` 与 `libraries/` 下到 `.minecraft/` 根目录。
3. 按目标版本补齐 mods —— 直接用 `版本/Industrial Genesis a1.03.mrpack` 导入最快，它会按清单下载 77 个模组。
4. 进游戏确认启动正常，再开始改脚本。

改脚本后注意：`/reload` 只能覆盖一部分内容（配方、事件可以；方块注册、世界生成必须重启）。

## 发布

1. 用 Modrinth 客户端或 `packwiz` 把当前实例导出为 `.mrpack`；
2. 放到 `版本/Industrial Genesis aX.YZ.mrpack`（版本号沿用现有命名：`a0.01` → `a1.03`）；
3. 上传 Modrinth —— 注意历史问题：`版本/说明.txt` 记录「a0.x 都无法录入 Modrinth」，a0 系列只在本地产出过；
4. 更新 [CHANGELOG.md](CHANGELOG.md)。

`.mrpack` 属于二进制产物，**不进 git**，只在本机留档、按需上传。

## 为什么只跟踪这些

`.gitignore` 用白名单策略：只有 `kubejs/`、`config/ftbquests/`、`defaultconfigs/` 三类被放行，其余一律排除。

理由：

- `.minecraft/assets/` + `libraries/` 是 GB 级公共资源，随时可由启动器重建；
- 模组 jar 的版权属于各自作者，公开仓库不宜收纳，且版本会频繁变动；
- 大部分模组自动生成的 `config/` 与机器绑定、随模组更新失效，入库只会制造噪声；只有 **FTB 任务书**（手写内容、`.snbt` 可 diff）和 **KubeJS 配置**例外；
- `saves/`、`logs/`、`crash-reports/`、`journeymap/`、`options.txt` 都是本机运行时状态。

## 文档

- [`MODLIST.md`](MODLIST.md) —— 当前实例的模组清单（文件、体积、来源）。
- [`kubejs-word/kubejs.tex`](<kubejs-word/kubejs.tex>) —— 246 页的《KubeJS 教程 从入门到精通》，**必须用 xelatex 编译**（12 张中文名插图 pdflatex 打不开），构建方法与坑见 [`构建说明.md`](<kubejs-word/构建说明.md>)。
- [`IG-FLUID-MOD-TASK.md`](<IG-FLUID-MOD-TASK.md>) —— 独立模组 `igfluids`（Industrial Genesis Fluids）的执行规格书，含体积模型、物态表、分层与更新协议。
- `igfluids-*.html` —— 流体算法的可视化验证页。

## 许可

本仓库中的**原创内容**（脚本、任务书、文档、配置）遵循 [`LICENSE`](LICENSE)。第三方模组的代码与资源版权归其各自作者，不包含在本仓库中。

## 致谢

感谢 GregTech、Create、AE2 及所有模组作者与中文社区的汉化、教程；Masa 全家桶汉化来自「醉梦巅峰」。
