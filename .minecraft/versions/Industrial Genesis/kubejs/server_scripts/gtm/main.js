ServerEvents.tags('block', event => {
    event.add('minecraft:stone_ore_replaceables',
        "create:ochrum",
        "create:limestone",
        "create:crimsite",
        "create:asurine",
        "create:veridium"
    )
    event.add('minecraft:deepslate_ore_replaceables',
        "create:ochrum",
        "create:limestone",
        "create:crimsite",
        "create:asurine",
        "create:veridium"
    )
})

// 权重缩放系数
let base = 4.0      // 常见矿石
let rare = 0.5      // 稀有矿石
let other = 1.0     // 其他矿石

GTCEuServerEvents.oreVeins(event => {
    event.removeAll()

    // ============================================================
    //  主世界原有矿脉
    // ============================================================

    // ----- 铁矿脉 -----
    event.add("kubejs:bif_fe_vein", vein => {
        vein.weight(40 * base);
        vein.clusterSize(60);
        vein.density(0.25);
        vein.discardChanceOnAirExposure(0);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeTriangle(-50, 100);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(3).block(() => Block.getBlock('minecraft:diorite')).size(1, 2))
            .layer(l => l.weight(2).mat(GTMaterials.Hematite).size(2, 3))
            .layer(l => l.weight(1).mat(GTMaterials.Magnetite).size(1, 2))
        ));
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Hematite)
            .placement("surface")
            .density(0.4)
            .radius(8)
        );
    })

    // ----- 铁钛钒矿脉 -----
    event.add("kubejs:fetiv_vein", vein => {
        vein.weight(20 * base);
        vein.clusterSize(50);
        vein.density(0.5);
        vein.discardChanceOnAirExposure(0);
        vein.heightRangeUniform(-400, -200);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_overworld");
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Magnetite, 10, -400, -200)
            .withBlock(GTMaterials.VanadiumMagnetite, 1, -400, -250)
            .withBlock(GTMaterials.Ilmenite, 1, -400, -250)
            .withBlock(GTMaterials.Olivine, 5, -450, -300)
            .withBlock(GTMaterials.Chromite, 1, -500, -350)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Magnetite)
            .placement("surface")
            .density(0.4)
            .radius(4)
        );
    })

    // ----- 铁铜矿脉 -----
    event.add("kubejs:fecu_vein", vein => {
        vein.weight(20 * base);
        vein.clusterSize(60);
        vein.density(0.8);
        vein.discardChanceOnAirExposure(0);
        vein.heightRangeTriangle(80, 150);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Magnetite, 8, 80, 150)
            .withBlock(GTMaterials.Hematite, 12, 80, 150)
            .withBlock(GTMaterials.Bornite, 8, 80, 150)
            .withBlock(GTMaterials.Cobaltite, 4, 100, 130)
            .withBlock(GTMaterials.Pyrite, 12, 100, 130)
            .withBlock(GTMaterials.Gold, 1, 110, 140)
            .withBlock(GTMaterials.Silver, 1, 110, 140)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Pyrite)
            .placement("surface")
            .density(0.4)
            .radius(5)
        );
    })

    // ----- 铜钼矿脉 -----
    event.add("kubejs:cumo_vein", vein => {
        vein.weight(30 * base);
        vein.clusterSize(120);
        vein.density(0.7);
        vein.discardChanceOnAirExposure(0);
        vein.heightRangeTriangle(-50, 100);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Bornite, 8, -50, 100)
            .withBlock(GTMaterials.Chalcopyrite, 8, -30, 80)
            .withBlock(GTMaterials.Molybdenite, 4, -50, 70)
            .withBlock(GTMaterials.Pyrite, 4, -30, 60)
            .withBlock(GTMaterials.Gold, 1, 0, 50)
            .withBlock(GTMaterials.Silver, 1, 0, 50)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Chalcopyrite)
            .placement("surface")
            .density(0.2)
            .radius(20)
        );
    })

    // ----- 铜铁矿脉（深层） -----
    event.add("kubejs:cufe_vein", vein => {
        vein.weight(10 * base);
        vein.clusterSize(100);
        vein.density(0.7);
        vein.discardChanceOnAirExposure(0);
        vein.heightRangeTriangle(-400, -150);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_overworld");
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Malachite, 8, -300, -150)
            .withBlock(GTMaterials.Bornite, 8, -400, -200)
            .withBlock(GTMaterials.Chalcopyrite, 8, -450, -250)
            .withBlock(GTMaterials.Molybdenite, 4, -350, -200)
            .withBlock(GTMaterials.Cobaltite, 4, -400, -250)
            .withBlock(GTMaterials.Pyrite, 4, -350, -200)
            .withBlock(GTMaterials.Magnetite, 4, -350, -200)
            .withBlock(GTMaterials.Gold, 2, -400, -250)
            .withBlock(GTMaterials.Silver, 2, -400, -250)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Malachite)
            .placement("surface")
            .density(0.2)
            .radius(20)
        );
    })

    // ----- 硫化物铜矿脉（含铂族） -----
    event.add("kubejs:ssc_cu_vein", vein => {
        vein.weight(6 * base);
        vein.clusterSize(60);
        vein.density(0.5);
        vein.discardChanceOnAirExposure(0);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(-450, -250);
        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Chalcopyrite, 8)
            .oreBlock(GTMaterials.Pentlandite, 4)
            .rareBlock(GTMaterials.Pyrite, 12)
            .rareBlock(GTMaterials.Cobaltite, 2)
            .rareBlock(GTMaterials.Silver, 1)
            .rareBlock(GTMaterials.Cooperite, 2)
            .rareBlock(GTMaterials.Osmiridium, 1)
            .rareBlock(GTMaterials.Gold, 1)
            .rareBlockChance(0.2)
            .veininessThreshold(0)
            .maxRichnessThreshold(0.8)
            .minRichness(0.5)
            .maxRichness(1)
            .edgeRoundoffBegin(20)
            .maxEdgeRoundoff(0.1)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Chalcopyrite)
            .placement("surface")
            .density(0.4)
            .radius(8)
        );
    })

    // ----- 原生铜矿脉（地表） -----
    event.add("kubejs:cu_vein", vein => {
        vein.weight(10 * base);
        vein.clusterSize(40);
        vein.density(0.25);
        vein.discardChanceOnAirExposure(0);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeTriangle(0, 80);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.Copper).size(2, 4))
            .layer(l => l.weight(3).block(() => Block.getBlock('minecraft:stone')).size(1, 4))
        ));
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Copper)
            .placement("surface")
            .density(0.4)
            .radius(8)
        );
    })

    // ----- 锌铅铜矿脉 -----
    event.add("kubejs:vms_znpb_vein", vein => {
        vein.weight(20 * base);
        vein.clusterSize(100);
        vein.density(0.7);
        vein.discardChanceOnAirExposure(0);
        vein.heightRangeTriangle(60, 150);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Sphalerite, 8, 80, 150)
            .withBlock(GTMaterials.Chalcopyrite, 8, 70, 130)
            .withBlock(GTMaterials.Galena, 4, 90, 150)
            .withBlock(GTMaterials.Cobaltite, 4, 100, 130)
            .withBlock(GTMaterials.Pyrite, 4, 80, 150)
            .withBlock(GTMaterials.Gold, 2, 110, 130)
            .withBlock(GTMaterials.Silver, 1, 120, 150)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Sphalerite)
            .placement("surface")
            .density(0.2)
            .radius(20)
        );
    })

    // ----- 沉积锌铅矿脉 -----
    event.add("kubejs:sedex_znpb_vein", vein => {
        vein.weight(15 * base);
        vein.clusterSize(80);
        vein.density(0.5);
        vein.discardChanceOnAirExposure(0);
        vein.heightRangeTriangle(60, 150);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.Sphalerite).size(2, 3))
            .layer(l => l.weight(2).mat(GTMaterials.Galena).size(2, 3))
            .layer(l => l.weight(1).mat(GTMaterials.Pyrite).size(1, 2))
            .layer(l => l.weight(3).mat(GTMaterials.Barite).size(1, 1))
        ));
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Sphalerite)
            .placement("surface")
            .density(0.2)
            .radius(10)
        );
    })

    // ----- 密西西比河谷型锌铅矿脉 -----
    event.add("kubejs:mvt_znpb_vein", vein => {
        vein.weight(15 * base);
        vein.clusterSize(80);
        vein.density(0.4);
        vein.discardChanceOnAirExposure(0);
        vein.heightRangeTriangle(60, 150);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.Sphalerite).size(2, 3))
            .layer(l => l.weight(2).mat(GTMaterials.Galena).size(2, 3))
            .layer(l => l.weight(1).mat(GTMaterials.Pyrite).size(1, 2))
            .layer(l => l.weight(1).mat(GTMaterials.get('celestite')).size(1, 2))
            .layer(l => l.weight(3).mat(GTMaterials.get('fluorite')).size(1, 1))
        ));
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Sphalerite)
            .placement("surface")
            .density(0.2)
            .radius(10)
        );
    })

    // ----- 钨锡锌铅矿脉 -----
    event.add("kubejs:w_sn_znpb_vein", vein => {
        vein.weight(8 * base);
        vein.clusterSize(80);
        vein.density(0.4);
        vein.discardChanceOnAirExposure(0);
        vein.heightRangeTriangle(-50, 100);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Scheelite, 2)
            .oreBlock(GTMaterials.Sphalerite, 4)
            .oreBlock(GTMaterials.Cassiterite, 4)
            .rareBlock(GTMaterials.Galena, 12)
            .rareBlock(GTMaterials.Pyrite, 2)
            .rareBlock(GTMaterials.Bismuth, 1)
            .rareBlockChance(0.2)
            .veininessThreshold(0)
            .maxRichnessThreshold(0.8)
            .minRichness(0.5)
            .maxRichness(1)
            .edgeRoundoffBegin(20)
            .maxEdgeRoundoff(0.1)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Scheelite)
            .placement("surface")
            .density(0.2)
            .radius(10)
        );
    })

    // ----- 锡矿脉 -----
    event.add("kubejs:sn_vein", vein => {
        vein.weight(12 * base);
        vein.clusterSize(80);
        vein.density(0.8);
        vein.discardChanceOnAirExposure(0);
        vein.heightRangeTriangle(-50, 100);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Cassiterite, 1)
            .rareBlock(GTMaterials.Galena, 8)
            .rareBlock(GTMaterials.Sphalerite, 16)
            .rareBlock(GTMaterials.Chalcopyrite, 4)
            .rareBlock(GTMaterials.Indium, 1)
            .rareBlockChance(0.3)
            .veininessThreshold(0)
            .maxRichnessThreshold(0.8)
            .minRichness(0.5)
            .maxRichness(1)
            .edgeRoundoffBegin(20)
            .maxEdgeRoundoff(0.1)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Cassiterite)
            .placement("surface")
            .density(0.2)
            .radius(10)
        );
    })

    // ----- 煤矿脉 -----
    event.add("kubejs:coal_vein", vein => {
        vein.weight(20 * base);
        vein.clusterSize(100);
        vein.density(0.35);
        vein.discardChanceOnAirExposure(0.1);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeTriangle(0, 80);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(4).mat(GTMaterials.Coal).size(3, 6))
            .layer(l => l.weight(2).block(() => Block.getBlock('minecraft:stone')).size(2, 4))
            .layer(l => l.weight(1).mat(GTMaterials.Coke).size(1, 3))
        ));
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Coal)
            .placement("surface")
            .density(0.3)
            .radius(10)
        );
    });

    // ----- 硫矿脉（火山/山地） -----
    event.add("kubejs:sulfur_vein", vein => {
        vein.weight(20 * other);
        vein.clusterSize(40);
        vein.density(0.4);
        vein.discardChanceOnAirExposure(0.2);
        vein.layer("stone");
        vein.biomes(
            "minecraft:badlands",
            "minecraft:desert",
            "minecraft:savanna",
            "minecraft:windswept_hills",
            "minecraft:windswept_gravelly_hills",
            "minecraft:windswept_forest"
        );
        vein.heightRangeTriangle(120, 220);
        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Sulfur, 8)
            .rareBlock(GTMaterials.Pyrite, 4)
            .rareBlock(GTMaterials.Coal, 2)
            .rareBlockChance(0.25)
            .veininessThreshold(0.1)
            .maxRichnessThreshold(0.85)
            .minRichness(0.6)
            .maxRichness(0.9)
            .edgeRoundoffBegin(15)
            .maxEdgeRoundoff(0.12)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Sulfur)
            .placement("surface")
            .density(0.2)
            .radius(6)
        );
    });

    // ----- 铀矿脉（深层） -----
    event.add("kubejs:uranium_vein", vein => {
        vein.weight(8 * rare);
        vein.clusterSize(30);
        vein.density(0.15);
        vein.discardChanceOnAirExposure(0.4);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(-400, -200);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.Uraninite).size(1, 2))
            .layer(l => l.weight(1).mat(GTMaterials.Pitchblende).size(1, 1))
            .layer(l => l.weight(3).block(() => Block.getBlock('minecraft:granite')).size(2, 4))
            .layer(l => l.weight(1).mat(GTMaterials.Thorium).size(1, 1))
        ));
        // 无地表指示剂
    });

    // ----- 铝矿脉（铝土矿） -----
    event.add("kubejs:aluminium_vein", vein => {
        vein.weight(25 * base);
        vein.clusterSize(80);
        vein.density(0.25);
        vein.discardChanceOnAirExposure(0.05);
        vein.layer("stone");
        vein.biomes(
            "minecraft:jungle",
            "minecraft:bamboo_jungle",
            "minecraft:sparse_jungle",
            "minecraft:forest",
            "minecraft:flower_forest",
            "minecraft:birch_forest",
            "minecraft:old_growth_birch_forest",
            "minecraft:dark_forest",
            "minecraft:savanna",
            "minecraft:savanna_plateau",
            "minecraft:windswept_savanna"
        );
        vein.heightRangeTriangle(0, 80);
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Bauxite, 10, 0, 80)
            .withBlock(GTMaterials.Almandine, 2, 20, 60)
            .withBlock(GTMaterials.Grossular, 1, 40, 70)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Bauxite)
            .placement("surface")
            .density(0.25)
            .radius(8)
        );
    });

    // ----- 钻石矿脉（深层） -----
    event.add("kubejs:diamond_vein", vein => {
        vein.weight(10 * rare);
        vein.clusterSize(50);
        vein.density(0.12);
        vein.discardChanceOnAirExposure(0.2);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(-450, -300);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(1).mat(GTMaterials.Diamond).size(1, 2))
            .layer(l => l.weight(2).mat(GTMaterials.Graphite).size(1, 3))
            .layer(l => l.weight(1).mat(GTMaterials.Emerald).size(1, 1))
        ));
        // 无地表指示剂
    });

    // ----- 铂族矿脉（深层） -----
    event.add("kubejs:platinum_group_vein", vein => {
        vein.weight(6 * rare);
        vein.clusterSize(20);
        vein.density(0.1);
        vein.discardChanceOnAirExposure(0.4);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeUniform(-400, -250);
        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Cooperite, 4)
            .rareBlock(GTMaterials.Osmiridium, 2)
            .rareBlock(GTMaterials.Chromite, 3)
            .rareBlockChance(0.15)
            .veininessThreshold(0.2)
            .maxRichnessThreshold(0.9)
            .minRichness(0.3)
            .maxRichness(0.7)
            .edgeRoundoffBegin(25)
            .maxEdgeRoundoff(0.2)
        );
        // 无地表指示剂
    });

    // ----- 硼砂矿脉（干旱地区） -----
    event.add("kubejs:borax_vein", vein => {
        vein.weight(18 * other);
        vein.clusterSize(60);
        vein.density(0.3);
        vein.discardChanceOnAirExposure(0.1);
        vein.layer("stone");
        vein.biomes("minecraft:desert", "minecraft:badlands", "minecraft:savanna");
        vein.heightRangeUniform(0, 80);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(3).mat(GTMaterials.Borax).size(2, 4))
            .layer(l => l.weight(2).mat(GTMaterials.MagnesiumDiboride).size(1, 2))
            .layer(l => l.weight(4).block(() => Block.getBlock('minecraft:sandstone')).size(2, 5))
        ));
    });

    // ----- 镁矿脉 -----
    event.add("kubejs:magnesium_vein", vein => {
        vein.weight(20 * other);
        vein.clusterSize(70);
        vein.density(0.28);
        vein.discardChanceOnAirExposure(0.15);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeTriangle(-50, 100);
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Magnesite, 8, -50, 100)
            .withBlock(GTMaterials.Calcite, 4, 0, 80)
            .withBlock(GTMaterials.Talc, 2, 20, 70)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Magnesite)
            .placement("surface")
            .density(0.15)
            .radius(6)
        );
    });

    // ----- 锂矿脉（高海拔） -----
    event.add("kubejs:lithium_vein", vein => {
        vein.weight(10 * rare);
        vein.clusterSize(50);
        vein.density(0.2);
        vein.discardChanceOnAirExposure(0.25);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(120, 220);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.Spodumene).size(1, 2))
            .layer(l => l.weight(1).mat(GTMaterials.Lepidolite).size(1, 1))
            .layer(l => l.weight(3).mat(GTMaterials.Tungstate).size(2, 4))
        ));
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Spodumene)
            .placement("surface")
            .density(0.1)
            .radius(5)
        );
    });

    // ----- 铍矿脉（高海拔） -----
    event.add("kubejs:beryllium_vein", vein => {
        vein.weight(5 * rare);
        vein.clusterSize(45);
        vein.density(0.18);
        vein.discardChanceOnAirExposure(0.3);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(120, 220);
        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Beryllium, 6)
            .rareBlock(GTMaterials.Emerald, 2)
            .rareBlock(GTMaterials.Spodumene, 3)
            .rareBlock(GTMaterials.Quartzite, 4)
            .rareBlockChance(0.3)
            .veininessThreshold(0.15)
            .maxRichnessThreshold(0.88)
            .minRichness(0.4)
            .maxRichness(0.8)
            .edgeRoundoffBegin(18)
            .maxEdgeRoundoff(0.15)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Beryllium)
            .placement("surface")
            .density(0.08)
            .radius(4)
        );
    });

    // ----- 石英砂矿脉 -----
    event.add("kubejs:quartz_sand_vein", vein => {
        vein.weight(35 * other);
        vein.clusterSize(120);
        vein.density(0.4);
        vein.discardChanceOnAirExposure(0.05);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(0, 80);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.Quartzite).size(2, 4))
            .layer(l => l.weight(1).mat(GTMaterials.RockSalt).size(1, 2))
            .layer(l => l.weight(3).block(() => Block.getBlock('minecraft:sand')).size(3, 6))
            .layer(l => l.weight(1).mat(GTMaterials.CassiteriteSand).size(1, 2))
            .layer(l => l.weight(1).mat(GTMaterials.GraniticMineralSand).size(1, 2))
        ));
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Quartzite)
            .placement("surface")
            .density(0.2)
            .radius(10)
        );
    });

    // ----- 磷矿脉（沉积岩） -----
    event.add("kubejs:phosphorus_vein", vein => {
        vein.weight(25 * base);
        vein.clusterSize(90);
        vein.density(0.32);
        vein.discardChanceOnAirExposure(0.2);
        vein.layer("stone");
        vein.biomes(
            "minecraft:forest",
            "minecraft:flower_forest",
            "minecraft:birch_forest",
            "minecraft:old_growth_birch_forest",
            "minecraft:dark_forest",
            "minecraft:swamp",
            "minecraft:mangrove_swamp",
            "minecraft:river"
        );
        vein.heightRangeTriangle(0, 80);
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Apatite, 10, 0, 80)
            .withBlock(GTMaterials.Calcite, 4, 0, 60)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Apatite)
            .placement("surface")
            .density(0.2)
            .radius(10)
        );
    });

    // ----- 镍矿脉（深层） -----
    event.add("kubejs:nickel_vein", vein => {
        vein.weight(12 * base);
        vein.clusterSize(70);
        vein.density(0.35);
        vein.discardChanceOnAirExposure(0.1);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(-400, -200);
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Pentlandite, 8, -400, -200)
            .withBlock(GTMaterials.Garnierite, 6, -350, -150)
            .withBlock(GTMaterials.Chalcopyrite, 4, -300, -100)
            .withBlock(GTMaterials.Magnetite, 4, -300, -100)
            .withBlock(GTMaterials.Cobalt, 2, -400, -250)
            .withBlock(GTMaterials.Platinum, 1, -450, -300)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Pentlandite)
            .placement("surface")
            .density(0.15)
            .radius(8)
        );
    });

    // ----- 铬铁矿脉（超基性岩） -----
    event.add("kubejs:chromite_vein", vein => {
        vein.weight(8 * base);
        vein.clusterSize(50);
        vein.density(0.4);
        vein.discardChanceOnAirExposure(0.2);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(-50, 100);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(3).mat(GTMaterials.Chromite).size(2, 4))
            .layer(l => l.weight(2).mat(GTMaterials.Magnetite).size(1, 3))
            .layer(l => l.weight(1).mat(GTMaterials.Olivine).size(1, 2))
        ));
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Chromite)
            .placement("surface")
            .density(0.1)
            .radius(6)
        );
    });

    // ----- 锰矿脉（氧化锰沉积） -----
    event.add("kubejs:manganese_vein", vein => {
        vein.weight(15 * base);
        vein.clusterSize(90);
        vein.density(0.3);
        vein.discardChanceOnAirExposure(0.05);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(0, 80);
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Pyrolusite, 10, 0, 80)
            .withBlock(GTMaterials.Spessartine, 6, 10, 60)
            .withBlock(GTMaterials.Iron, 4, 0, 40)
            .withBlock(GTMaterials.Cobalt, 2, -20, 20)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Pyrolusite)
            .placement("surface")
            .density(0.2)
            .radius(12)
        );
    });

    // ----- 钛矿脉（金红石/钛铁矿） -----
    event.add("kubejs:titanium_vein", vein => {
        vein.weight(10 * base);
        vein.clusterSize(60);
        vein.density(0.25);
        vein.discardChanceOnAirExposure(0.15);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeTriangle(-50, 100);
        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Rutile, 6)
            .oreBlock(GTMaterials.Ilmenite, 8)
            .rareBlock(GTMaterials.Magnetite, 4)
            .rareBlock(GTMaterials.Hematite, 3)
            .rareBlock(GTMaterials.VanadiumMagnetite, 2)
            .rareBlockChance(0.25)
            .veininessThreshold(0.1)
            .maxRichnessThreshold(0.85)
            .minRichness(0.4)
            .maxRichness(0.8)
            .edgeRoundoffBegin(20)
            .maxEdgeRoundoff(0.15)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Rutile)
            .placement("surface")
            .density(0.12)
            .radius(6)
        );
    });

    // ----- 轻稀土矿脉（高海拔） -----
    event.add("kubejs:light_rare_earth_vein", vein => {
        vein.weight(6 * other);
        vein.clusterSize(40);
        vein.density(0.2);
        vein.discardChanceOnAirExposure(0.3);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(120, 220);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.Monazite).size(1, 2))
            .layer(l => l.weight(1).mat(GTMaterials.Bastnasite).size(1, 1))
            .layer(l => l.weight(3).mat(GTMaterials.Apatite).size(2, 3))
            .layer(l => l.weight(1).mat(GTMaterials.get('fluorite')).size(1, 1))
        ));
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Monazite)
            .placement("surface")
            .density(0.08)
            .radius(4)
        );
    });

    // ----- 重稀土矿脉（深层） -----
    event.add("kubejs:heavy_rare_earth_vein", vein => {
        vein.weight(4 * other);
        vein.clusterSize(35);
        vein.density(0.18);
        vein.discardChanceOnAirExposure(0.35);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeUniform(-400, -250);
        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.RareEarth, 1)
            .rareBlockChance(0)
            .veininessThreshold(0.15)
            .maxRichnessThreshold(0.9)
            .minRichness(0.3)
            .maxRichness(0.7)
            .edgeRoundoffBegin(25)
            .maxEdgeRoundoff(0.2)
        );
        // 无地表指示剂
    });

    // ----- 钼矿脉（高海拔） -----
    event.add("kubejs:molybdenum_vein", vein => {
        vein.weight(8 * base);
        vein.clusterSize(50);
        vein.density(0.25);
        vein.discardChanceOnAirExposure(0.2);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(120, 220);
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Molybdenite, 10, 120, 220)
            .withBlock(GTMaterials.Pyrite, 6, 140, 200)
            .withBlock(GTMaterials.Quartzite, 4, 160, 210)
            .withBlock(GTMaterials.Tungsten, 2, 180, 220)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Molybdenite)
            .placement("surface")
            .density(0.1)
            .radius(5)
        );
    });

    // ----- 锆石矿脉（伟晶岩） -----
    event.add("kubejs:zircon_vein", vein => {
        vein.weight(10 * other);
        vein.clusterSize(45);
        vein.density(0.22);
        vein.discardChanceOnAirExposure(0.25);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(120, 220);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.get('zircon')).size(1, 2))
            .layer(l => l.weight(3).mat(GTMaterials.Quartzite).size(2, 4))
            .layer(l => l.weight(2).mat(GTMaterials.get('kaolinite')).size(1, 3))
        ));
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.get('zircon'))
            .placement("surface")
            .density(0.08)
            .radius(4)
        );
    });

    // ----- 盐矿脉（干旱地区） -----
    event.add("kubejs:rock_salt_vein", vein => {
        vein.weight(25 * other);
        vein.clusterSize(120);
        vein.density(0.35);
        vein.discardChanceOnAirExposure(0.1);
        vein.layer("stone");
        vein.biomes("minecraft:desert", "minecraft:badlands");
        vein.heightRangeUniform(0, 80);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(4).mat(GTMaterials.RockSalt).size(3, 6))
            .layer(l => l.weight(3).mat(GTMaterials.Gypsum).size(2, 3))
            .layer(l => l.weight(2).block(() => Block.getBlock('minecraft:sandstone')).size(1, 4))
        ));
    });

    // ----- 钾盐矿（干旱地区） -----
    event.add("kubejs:potash_vein", vein => {
        vein.weight(18 * other);
        vein.clusterSize(100);
        vein.density(0.3);
        vein.discardChanceOnAirExposure(0.15);
        vein.layer("stone");
        vein.biomes("minecraft:desert", "minecraft:badlands");
        vein.heightRangeTriangle(0, 80);
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.get('carnallite'), 6, 0, 80)
            .withBlock(GTMaterials.RockSalt, 4, 10, 70)
            .withBlock(GTMaterials.Gypsum, 2, 30, 60)
        );
    });

    // ----- 石膏矿（干旱地区） -----
    event.add("kubejs:gypsum_vein", vein => {
        vein.weight(30 * other);
        vein.clusterSize(110);
        vein.density(0.4);
        vein.discardChanceOnAirExposure(0.05);
        vein.layer("stone");
        vein.biomes("minecraft:desert", "minecraft:badlands", "minecraft:savanna");
        vein.heightRangeUniform(0, 80);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(5).mat(GTMaterials.Gypsum).size(3, 5))
            .layer(l => l.weight(3).block(() => Block.getBlock('minecraft:sandstone')).size(2, 4))
        ));
    });

    // ----- 萤石矿（热液型） -----
    event.add("kubejs:fluorite_vein", vein => {
        vein.weight(20 * other);
        vein.clusterSize(70);
        vein.density(0.32);
        vein.discardChanceOnAirExposure(0.1);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(120, 220);
        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.get('fluorite'), 10)
            .rareBlock(GTMaterials.Quartzite, 6)
            .rareBlock(GTMaterials.Calcite, 4)
            .rareBlock(GTMaterials.Barite, 3)
            .rareBlock(GTMaterials.Galena, 2)
            .rareBlockChance(0.3)
            .veininessThreshold(0.08)
            .maxRichnessThreshold(0.82)
            .minRichness(0.5)
            .maxRichness(0.9)
            .edgeRoundoffBegin(15)
            .maxEdgeRoundoff(0.12)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.get('fluorite'))
            .placement("surface")
            .density(0.2)
            .radius(8)
        );
    });

    // ----- 重晶石矿（沉积层） -----
    event.add("kubejs:barite_vein", vein => {
        vein.weight(15 * other);
        vein.clusterSize(80);
        vein.density(0.28);
        vein.discardChanceOnAirExposure(0.12);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(0, 80);
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Barite, 10, 0, 80)
            .withBlock(GTMaterials.Calcite, 6, 20, 60)
            .withBlock(GTMaterials.Quartzite, 4, 40, 70)
            .withBlock(GTMaterials.get('fluorite'), 2, 50, 80)
        );
    });

    // ----- 石墨矿（变质型） -----
    event.add("kubejs:graphite_vein", vein => {
        vein.weight(12 * base);
        vein.clusterSize(60);
        vein.density(0.3);
        vein.discardChanceOnAirExposure(0.25);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(120, 220);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(3).mat(GTMaterials.Graphite).size(2, 4))
            .layer(l => l.weight(1).mat(GTMaterials.Mica).size(1, 2))
            .layer(l => l.weight(4).mat(GTMaterials.Quartzite).size(2, 3))
        ));
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Graphite)
            .placement("surface")
            .density(0.15)
            .radius(6)
        );
    });

    // ----- 钽铌矿脉（稀有） -----
    event.add("kubejs:tantalum_niobium_vein", vein => {
        vein.weight(5 * rare);
        vein.clusterSize(35);
        vein.density(0.18);
        vein.discardChanceOnAirExposure(0.4);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(120, 220);
        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Tantalite, 4)
            .rareBlock(GTMaterials.Cassiterite, 3)
            .rareBlock(GTMaterials.Spodumene, 2)
            .rareBlock(GTMaterials.Beryllium, 1)
            .rareBlockChance(0.2)
            .veininessThreshold(0.2)
            .maxRichnessThreshold(0.9)
            .minRichness(0.3)
            .maxRichness(0.7)
            .edgeRoundoffBegin(20)
            .maxEdgeRoundoff(0.18)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Tantalite)
            .placement("surface")
            .density(0.06)
            .radius(3)
        );
    });

    // ----- 红石矿脉（深层） -----
    event.add("kubejs:redstone_vein", vein => {
        vein.weight(15 * other);
        vein.clusterSize(50);
        vein.density(0.25);
        vein.discardChanceOnAirExposure(0.3);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(-400, -200);
        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.Redstone).size(2, 3))
            .layer(l => l.weight(1).mat(GTMaterials.Cinnabar).size(1, 2))
            .layer(l => l.weight(3).mat(GTMaterials.Quartzite).size(2, 4))
            .layer(l => l.weight(2).mat(GTMaterials.Pyrite).size(1, 3))
        ));
    });

    // ----- 青金石矿脉（中深层） -----
    event.add("kubejs:lapis_vein", vein => {
        vein.weight(12 * other);
        vein.clusterSize(45);
        vein.density(0.22);
        vein.discardChanceOnAirExposure(0.2);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeTriangle(-50, 100);
        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Lapis, 10, -50, 100)
            .withBlock(GTMaterials.Calcite, 6, 0, 80)
            .withBlock(GTMaterials.Pyrite, 4, 20, 60)
            .withBlock(GTMaterials.Sodalite, 3, 40, 90)
        );
    });

    // ----- 绿宝石矿脉（山地） -----
    event.add("kubejs:emerald_vein", vein => {
        vein.weight(8 * rare);
        vein.clusterSize(30);
        vein.density(0.2);
        vein.discardChanceOnAirExposure(0.35);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(120, 220);
        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Emerald, 6)
            .rareBlock(GTMaterials.Beryllium, 4)
            .rareBlock(GTMaterials.Quartzite, 8)
            .rareBlock(GTMaterials.get('kaolinite'), 6)
            .rareBlock(GTMaterials.Mica, 3)
            .rareBlockChance(0.25)
            .veininessThreshold(0.15)
            .maxRichnessThreshold(0.88)
            .minRichness(0.4)
            .maxRichness(0.8)
            .edgeRoundoffBegin(18)
            .maxEdgeRoundoff(0.15)
        );
        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Emerald)
            .placement("surface")
            .density(0.08)
            .radius(4)
        );
    });


    // ============================================================
    //  新增主世界独立矿脉（按矿石种类拆分）
    // ============================================================

    // ----- 沉积矿物脉（皂石、膨润土、硅藻土、硝石、黄玉、蓝宝石、绿色蓝宝石） -----
    event.add("kubejs:sedimentary_minerals_vein", vein => {
        vein.weight(25 * other);
        vein.clusterSize(70);
        vein.density(0.3);
        vein.discardChanceOnAirExposure(0.1);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeTriangle(0, 80);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(3).mat(GTMaterials.Soapstone).size(2, 3))
            .layer(l => l.weight(2).mat(GTMaterials.Bentonite).size(1, 2))
            .layer(l => l.weight(2).mat(GTMaterials.Diatomite).size(2, 3))
            .layer(l => l.weight(1).mat(GTMaterials.Saltpeter).size(1, 1))
            .layer(l => l.weight(1).mat(GTMaterials.Topaz).size(1, 1))
            .layer(l => l.weight(1).mat(GTMaterials.Sapphire).size(1, 1))
            .layer(l => l.weight(1).mat(GTMaterials.GreenSapphire).size(1, 1))
        ));

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Soapstone)
            .placement("surface")
            .density(0.25)
            .radius(6)
        );
    });

    // ----- 宝石矿脉（蓝金石、蓝黄石） -----
    event.add("kubejs:gemstones_vein", vein => {
        vein.weight(12 * rare);
        vein.clusterSize(35);
        vein.density(0.2);
        vein.discardChanceOnAirExposure(0.15);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(80, 160);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Lazurite, 4)
            .oreBlock(GTMaterials.BlueTopaz, 3)
            .rareBlockChance(0.2)
            .veininessThreshold(0.1)
            .maxRichnessThreshold(0.85)
            .minRichness(0.4)
            .maxRichness(0.8)
            .edgeRoundoffBegin(18)
            .maxEdgeRoundoff(0.15)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Lazurite)
            .placement("surface")
            .density(0.1)
            .radius(4)
        );
    });

    // ----- 石榴石矿脉（黄石榴石、红石榴石、石榴石砂、海绿石砂） -----
    event.add("kubejs:garnet_vein", vein => {
        vein.weight(18 * base);
        vein.clusterSize(60);
        vein.density(0.25);
        vein.discardChanceOnAirExposure(0.1);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(60, 140);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.GarnetYellow).size(2, 3))
            .layer(l => l.weight(2).mat(GTMaterials.GarnetRed).size(2, 3))
            .layer(l => l.weight(2).mat(GTMaterials.Pyrope).size(2, 3))
            .layer(l => l.weight(1).mat(GTMaterials.GarnetSand).size(1, 2))
            .layer(l => l.weight(1).mat(GTMaterials.GlauconiteSand).size(1, 2))
        ));

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.GarnetYellow)
            .placement("surface")
            .density(0.3)
            .radius(4)
        );
    });

    // ----- 锡石-花岗岩砂矿脉 -----
    event.add("kubejs:heavy_sand_vein", vein => {
        vein.weight(12 * base);
        vein.clusterSize(50);
        vein.density(0.25);
        vein.discardChanceOnAirExposure(0.05);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(0, 70);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.CassiteriteSand).size(2, 3))
            .layer(l => l.weight(2).mat(GTMaterials.GraniticMineralSand).size(2, 3))
            .layer(l => l.weight(1).mat(GTMaterials.get('zircon')).size(1, 2))
        ));

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.GraniticMineralSand)
            .placement("surface")
            .density(0.15)
            .radius(6)
        );
    });

    // ----- 金属辅矿脉（钯、烧绿石、雄黄、铋） -----
    event.add("kubejs:accessory_metals_vein", vein => {
        vein.weight(10 * rare);
        vein.clusterSize(45);
        vein.density(0.2);
        vein.discardChanceOnAirExposure(0.2);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(-300, -100);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Palladium, 4)
            .oreBlock(GTMaterials.Pyrochlore, 3)
            .rareBlock(GTMaterials.Realgar, 2)
            .rareBlock(GTMaterials.Bismuth, 2)
            .rareBlockChance(0.2)
            .veininessThreshold(0.1)
            .maxRichnessThreshold(0.85)
            .minRichness(0.4)
            .maxRichness(0.8)
            .edgeRoundoffBegin(20)
            .maxEdgeRoundoff(0.15)
        );
        // 无地表指示剂
    });

    // ----- 滑石-叶蜡石矿脉（伴生） -----
    event.add("kubejs:talc_vein", vein => {
        vein.weight(12 * other);
        vein.clusterSize(50);
        vein.density(0.3);
        vein.discardChanceOnAirExposure(0.1);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(80, 180);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(3).mat(GTMaterials.Talc).size(2, 4))
            .layer(l => l.weight(1).mat(GTMaterials.get('kaolinite')).size(1, 2))
        ));

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Talc)
            .placement("surface")
            .density(0.15)
            .radius(5)
        );
    });

    // ----- 盐矿脉（盐 + 岩盐 + 伴生） -----
    event.add("kubejs:salt_vein", vein => {
        vein.weight(20 * other);
        vein.clusterSize(80);
        vein.density(0.35);
        vein.discardChanceOnAirExposure(0.1);
        vein.layer("stone");
        vein.biomes("minecraft:desert", "minecraft:badlands", "minecraft:savanna");
        vein.heightRangeUniform(0, 60);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(4).mat(GTMaterials.Salt).size(2, 4))
            .layer(l => l.weight(3).mat(GTMaterials.RockSalt).size(2, 4))
            .layer(l => l.weight(2).mat(GTMaterials.get('carnallite')).size(1, 2))
            .layer(l => l.weight(2).mat(GTMaterials.Gypsum).size(2, 3))
        ));

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Salt)
            .placement("surface")
            .density(0.2)
            .radius(8)
        );
    });

    // ----- 油砂矿脉（油砂 + 石英砂） -----
    event.add("kubejs:oil_sand_vein", vein => {
        vein.weight(15 * other);
        vein.clusterSize(70);
        vein.density(0.3);
        vein.discardChanceOnAirExposure(0.05);
        vein.layer("stone");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(0, 70);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(4).mat(GTMaterials.Oilsands).size(2, 4))
            .layer(l => l.weight(2).mat(GTMaterials.Coal).size(1, 2))
            .layer(l => l.weight(3).mat(GTMaterials.Quartzite).size(2, 4))
        ));

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Oilsands)
            .placement("surface")
            .density(0.2)
            .radius(7)
        );
    });

    // ----- 石棉矿脉（石棉 + 滑石 + 蛇纹石 + 透闪石） -----
    event.add("kubejs:asbestos_vein", vein => {
        vein.weight(12 * other);
        vein.clusterSize(50);
        vein.density(0.25);
        vein.discardChanceOnAirExposure(0.15);
        vein.layer("stone");
        vein.biomes("#minecraft:is_mountain");
        vein.heightRangeTriangle(80, 180);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Asbestos, 6)
            .rareBlock(GTMaterials.Talc, 4)
            .rareBlock(GTMaterials.Opal, 4)
            .rareBlock(GTMaterials.Quartzite, 3)
            .rareBlockChance(0.25)
            .veininessThreshold(0.1)
            .maxRichnessThreshold(0.85)
            .minRichness(0.4)
            .maxRichness(0.8)
            .edgeRoundoffBegin(18)
            .maxEdgeRoundoff(0.15)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Asbestos)
            .placement("surface")
            .density(0.12)
            .radius(5)
        );
    });
        // ============================================================
    //  新增深部矿脉（-512 ~ -300）
    // ============================================================

    // ----- 深部钻石-石墨矿脉（极度深层） -----
    event.add("kubejs:deep_diamond_vein", vein => {
        vein.weight(8 * rare);
        vein.clusterSize(30);
        vein.density(0.1);
        vein.discardChanceOnAirExposure(0.4);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(-512, -400);   // 均匀分布，避免集中

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.Diamond).size(1, 2))
            .layer(l => l.weight(3).mat(GTMaterials.Graphite).size(1, 3))
            .layer(l => l.weight(1).mat(GTMaterials.Emerald).size(1, 1))
        ));
        // 无地表指示剂（太深）
    });

    // ----- 深部铀-钍矿脉（放射性富集） -----
    event.add("kubejs:deep_uranium_vein", vein => {
        vein.weight(6 * rare);
        vein.clusterSize(25);
        vein.density(0.12);
        vein.discardChanceOnAirExposure(0.5);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(-512, -380);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(3).mat(GTMaterials.Uraninite).size(1, 2))
            .layer(l => l.weight(2).mat(GTMaterials.Pitchblende).size(1, 1))
            .layer(l => l.weight(2).mat(GTMaterials.Thorium).size(1, 2))
            .layer(l => l.weight(4).block(() => Block.getBlock('minecraft:deepslate')).size(2, 4))
        ));
        // 无地表指示剂
    });

    // ----- 深部红石-朱砂矿脉（深层电力矿物） -----
    event.add("kubejs:deep_redstone_vein", vein => {
        vein.weight(12 * other);
        vein.clusterSize(40);
        vein.density(0.2);
        vein.discardChanceOnAirExposure(0.3);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(-512, -350);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(4).mat(GTMaterials.Redstone).size(2, 4))
            .layer(l => l.weight(2).mat(GTMaterials.Cinnabar).size(1, 2))
            .layer(l => l.weight(3).mat(GTMaterials.Quartzite).size(1, 3))
        ));
        // 无地表指示剂
    });

    // ----- 深部稀有金属矿脉（铍、铯、钽、铌等） -----
    event.add("kubejs:deep_rare_metals_vein", vein => {
        vein.weight(5 * rare);
        vein.clusterSize(35);
        vein.density(0.15);
        vein.discardChanceOnAirExposure(0.4);
        vein.layer("deepslate");
        vein.biomes("#minecraft:is_overworld");
        vein.heightRangeUniform(-500, -320);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Beryllium, 3)
            .oreBlock(GTMaterials.Tantalite, 2)
            .rareBlock(GTMaterials.Spodumene, 2)
            .rareBlock(GTMaterials.Mica, 3)
            .rareBlock(GTMaterials.get('zircon'), 1)
            .rareBlockChance(0.2)
            .veininessThreshold(0.15)
            .maxRichnessThreshold(0.88)
            .minRichness(0.3)
            .maxRichness(0.7)
            .edgeRoundoffBegin(20)
            .maxEdgeRoundoff(0.15)
        );
        // 无地表指示剂
    });

    // ============================================================
    //  下界矿脉（原有 + 新增）
    // ============================================================

    // ----- 下界石英矿脉 -----
    event.add("kubejs:nether_quartz_vein", vein => {
        vein.weight(35 * base);
        vein.clusterSize(80);
        vein.density(0.4);
        vein.discardChanceOnAirExposure(0.2);
        vein.layer("nether");
        vein.biomes("#minecraft:is_nether");
        vein.heightRangeUniform(20, 100);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(4).mat(GTMaterials.NetherQuartz).size(3, 6))
            .layer(l => l.weight(2).mat(GTMaterials.Sulfur).size(1, 3))
            .layer(l => l.weight(1).mat(GTMaterials.Gold).size(1, 2))
        ));

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.NetherQuartz)
            .placement("surface")
            .density(0.3)
            .radius(8)
        );
    });

    // ----- 下界硫磺矿脉 -----
    event.add("kubejs:nether_sulfur_vein", vein => {
        vein.weight(25 * other);
        vein.clusterSize(70);
        vein.density(0.5);
        vein.discardChanceOnAirExposure(0.1);
        vein.layer("nether");
        vein.biomes("#minecraft:is_nether");
        vein.heightRangeTriangle(30, 90);

        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Sulfur, 12, 30, 90)
            .withBlock(GTMaterials.get('fluorite'), 4, 40, 80)
            .withBlock(GTMaterials.NetherQuartz, 6, 50, 85)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Sulfur)
            .placement("surface")
            .density(0.25)
            .radius(6)
        );
    });

    // ----- 下界金矿脉 -----
    event.add("kubejs:nether_gold_vein", vein => {
        vein.weight(20 * base);
        vein.clusterSize(60);
        vein.density(0.35);
        vein.discardChanceOnAirExposure(0.15);
        vein.layer("nether");
        vein.biomes("#minecraft:is_nether");
        vein.heightRangeTriangle(10, 70);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Gold, 6)
            .rareBlock(GTMaterials.Silver, 4)
            .rareBlock(GTMaterials.Copper, 3)
            .rareBlock(GTMaterials.Pyrite, 2)
            .rareBlockChance(0.25)
            .veininessThreshold(0.1)
            .maxRichnessThreshold(0.85)
            .minRichness(0.4)
            .maxRichness(0.8)
            .edgeRoundoffBegin(15)
            .maxEdgeRoundoff(0.1)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Gold)
            .placement("surface")
            .density(0.2)
            .radius(5)
        );
    });

    // ----- 下界钴矿脉 -----
    event.add("kubejs:nether_cobalt_vein", vein => {
        vein.weight(12 * base);
        vein.clusterSize(50);
        vein.density(0.25);
        vein.discardChanceOnAirExposure(0.3);
        vein.layer("nether");
        vein.biomes("#minecraft:is_nether");
        vein.heightRangeUniform(10, 60);

        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Cobalt, 8, 10, 60)
            .withBlock(GTMaterials.Nickel, 6, 15, 55)
            .withBlock(GTMaterials.Realgar, 4, 20, 50)
            .withBlock(GTMaterials.Pyrite, 4, 25, 45)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Cobalt)
            .placement("surface")
            .density(0.12)
            .radius(4)
        );
    });

    // ----- 下界红石矿脉 -----
    event.add("kubejs:nether_redstone_vein", vein => {
        vein.weight(15 * other);
        vein.clusterSize(55);
        vein.density(0.3);
        vein.discardChanceOnAirExposure(0.2);
        vein.layer("nether");
        vein.biomes("#minecraft:is_nether");
        vein.heightRangeTriangle(40, 90);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(3).mat(GTMaterials.Redstone).size(2, 4))
            .layer(l => l.weight(2).block(() => Block.getBlock('glowstone')).size(1, 3))
            .layer(l => l.weight(2).mat(GTMaterials.NetherQuartz).size(1, 2))
        ));

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Redstone)
            .placement("surface")
            .density(0.2)
            .radius(5)
        );
    });

    // ----- 下界锡矿脉 -----
    event.add("kubejs:nether_tin_vein", vein => {
        vein.weight(8 * base);
        vein.clusterSize(45);
        vein.density(0.2);
        vein.discardChanceOnAirExposure(0.4);
        vein.layer("nether");
        vein.biomes("#minecraft:is_nether");
        vein.heightRangeTriangle(20, 80);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Tin, 5)
            .rareBlock(GTMaterials.Zinc, 3)
            .rareBlock(GTMaterials.Galena, 2)
            .rareBlockChance(0.2)
            .veininessThreshold(0.15)
            .maxRichnessThreshold(0.88)
            .minRichness(0.3)
            .maxRichness(0.7)
            .edgeRoundoffBegin(18)
            .maxEdgeRoundoff(0.12)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Tin)
            .placement("surface")
            .density(0.08)
            .radius(3)
        );
    });

    // ----- 下界硫化物矿脉（黝铜矿、辉铜矿、辉锑矿、雄黄） -----
    event.add("kubejs:nether_sulfides_vein", vein => {
        vein.weight(20 * base);
        vein.clusterSize(50);
        vein.density(0.3);
        vein.discardChanceOnAirExposure(0.2);
        vein.layer("nether");
        vein.biomes("#minecraft:is_nether");
        vein.heightRangeUniform(10, 60);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Tetrahedrite, 5)
            .oreBlock(GTMaterials.Chalcocite, 5)
            .rareBlock(GTMaterials.Stibnite, 4)
            .rareBlock(GTMaterials.Realgar, 3)
            .rareBlockChance(0.2)
            .veininessThreshold(0.1)
            .maxRichnessThreshold(0.85)
            .minRichness(0.4)
            .maxRichness(0.8)
            .edgeRoundoffBegin(15)
            .maxEdgeRoundoff(0.12)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Tetrahedrite)
            .placement("surface")
            .density(0.2)
            .radius(5)
        );
    });

    // ----- 下界稀土/特殊矿脉（钕、硅岩、明矾石、磷酸三钙、砷） -----
    event.add("kubejs:nether_rare_earth_vein", vein => {
        vein.weight(12 * rare);
        vein.clusterSize(40);
        vein.density(0.2);
        vein.discardChanceOnAirExposure(0.3);
        vein.layer("nether");
        vein.biomes("#minecraft:is_nether");
        vein.heightRangeTriangle(30, 80);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Neodymium, 3)
            .oreBlock(GTMaterials.Naquadah, 2)
            .rareBlock(GTMaterials.Alunite, 4)
            .rareBlock(GTMaterials.TricalciumPhosphate, 3)
            .rareBlock(GTMaterials.Realgar, 2)
            .rareBlockChance(0.25)
            .veininessThreshold(0.15)
            .maxRichnessThreshold(0.88)
            .minRichness(0.3)
            .maxRichness(0.7)
            .edgeRoundoffBegin(18)
            .maxEdgeRoundoff(0.15)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Naquadah)
            .placement("surface")
            .density(0.1)
            .radius(4)
        );
    });

    // ----- 下界沸石-天然碱-漂白土沉积脉 -----
    event.add("kubejs:nether_zeolite_vein", vein => {
        vein.weight(18 * other);
        vein.clusterSize(55);
        vein.density(0.28);
        vein.discardChanceOnAirExposure(0.15);
        vein.layer("nether");
        vein.biomes("#minecraft:is_nether");
        vein.heightRangeUniform(20, 70);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(3).mat(GTMaterials.Zeolite).size(2, 3))
            .layer(l => l.weight(2).mat(GTMaterials.Trona).size(1, 2))
            .layer(l => l.weight(2).mat(GTMaterials.FullersEarth).size(1, 2))
        ));

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Zeolite)
            .placement("surface")
            .density(0.2)
            .radius(6)
        );
    });

    // ----- 下界变质/铝土矿脉（铝矿、针铁矿、镁铝榴石、蓝石、红宝石） -----
    event.add("kubejs:nether_metamorphic_vein", vein => {
        vein.weight(14 * base);
        vein.clusterSize(50);
        vein.density(0.25);
        vein.discardChanceOnAirExposure(0.2);
        vein.layer("nether");
        vein.biomes("#minecraft:is_nether");
        vein.heightRangeTriangle(40, 90);

        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Aluminium, 8, 40, 90)
            .withBlock(GTMaterials.Goethite, 6, 45, 85)
            .withBlock(GTMaterials.Pyrope, 4, 50, 80)
            .withBlock(GTMaterials.Electrotine, 3, 55, 75)
            .withBlock(GTMaterials.Ruby, 2, 60, 70)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Goethite)
            .placement("surface")
            .density(0.15)
            .radius(5)
        );
    });

    // ============================================================
    //  末地矿脉（原有 + 新增）
    // ============================================================

    // ----- 末地铂矿脉 -----
    event.add("kubejs:end_platinum_vein", vein => {
        vein.weight(8 * rare);
        vein.clusterSize(25);
        vein.density(0.12);
        vein.discardChanceOnAirExposure(0.4);
        vein.layer("end");
        vein.biomes("#minecraft:is_end");
        vein.heightRangeTriangle(0, 50);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Platinum, 2)
            .rareBlock(GTMaterials.Osmiridium, 2)
            .rareBlock(GTMaterials.Cooperite, 1)
            .rareBlockChance(0.15)
            .veininessThreshold(0.1)
            .maxRichnessThreshold(0.9)
            .minRichness(0.2)
            .maxRichness(0.6)
            .edgeRoundoffBegin(20)
            .maxEdgeRoundoff(0.15)
        );
        // 无表面指示
    });

    // ----- 末地钻石矿脉 -----
    event.add("kubejs:end_diamond_vein", vein => {
        vein.weight(6 * rare);
        vein.clusterSize(30);
        vein.density(0.08);
        vein.discardChanceOnAirExposure(0.5);
        vein.layer("end");
        vein.biomes("#minecraft:is_end");
        vein.heightRangeUniform(-20, 30);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(1).mat(GTMaterials.Diamond).size(1, 1))
            .layer(l => l.weight(2).mat(GTMaterials.Graphite).size(1, 2))
            .layer(l => l.weight(3).block(() => Block.getBlock('minecraft:end_stone')).size(2, 4))
        ));
    });

    // ----- 末地绿宝石矿脉 -----
    event.add("kubejs:end_emerald_vein", vein => {
        vein.weight(10 * rare);
        vein.clusterSize(35);
        vein.density(0.18);
        vein.discardChanceOnAirExposure(0.3);
        vein.layer("end");
        vein.biomes("#minecraft:is_end");
        vein.heightRangeTriangle(30, 70);

        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Emerald, 6, 30, 70)
            .withBlock(GTMaterials.Beryllium, 4, 35, 65)
            .withBlock(GTMaterials.Quartzite, 8, 40, 60)
            .withBlock(GTMaterials.get('kaolinite'), 5, 45, 55)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Emerald)
            .placement("surface")
            .density(0.08)
            .radius(4)
        );
    });

    // ----- 末地混合稀土矿脉 -----
    event.add("kubejs:end_rare_earth_mixed_vein", vein => {
        vein.weight(7 * rare);
        vein.clusterSize(40);
        vein.density(0.22);
        vein.discardChanceOnAirExposure(0.35);
        vein.layer("end");
        vein.biomes("#minecraft:is_end");
        vein.heightRangeUniform(0, 45);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.RareEarth, 3)
            .rareBlock(GTMaterials.Monazite, 2)
            .rareBlock(GTMaterials.Bastnasite, 1)
            .rareBlockChance(0.2)
            .veininessThreshold(0.12)
            .maxRichnessThreshold(0.88)
            .minRichness(0.35)
            .maxRichness(0.75)
            .edgeRoundoffBegin(18)
            .maxEdgeRoundoff(0.12)
        );
    });

    // ----- 末地钛矿脉 -----
    event.add("kubejs:end_titanium_vein", vein => {
        vein.weight(12 * base);
        vein.clusterSize(50);
        vein.density(0.25);
        vein.discardChanceOnAirExposure(0.25);
        vein.layer("end");
        vein.biomes("#minecraft:is_end");
        vein.heightRangeUniform(10, 55);

        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Rutile, 8, 10, 55)
            .withBlock(GTMaterials.Ilmenite, 6, 15, 50)
            .withBlock(GTMaterials.VanadiumMagnetite, 4, 20, 45)
            .withBlock(GTMaterials.Magnetite, 4, 25, 40)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Rutile)
            .placement("surface")
            .density(0.1)
            .radius(4)
        );
    });

    // ----- 末地铀矿脉 -----
    event.add("kubejs:end_uranium_vein", vein => {
        vein.weight(6 * rare);
        vein.clusterSize(35);
        vein.density(0.15);
        vein.discardChanceOnAirExposure(0.4);
        vein.layer("end");
        vein.biomes("#minecraft:is_end");
        vein.heightRangeTriangle(-10, 30);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.Uraninite).size(1, 2))
            .layer(l => l.weight(1).mat(GTMaterials.Pitchblende).size(1, 1))
            .layer(l => l.weight(1).mat(GTMaterials.Thorium).size(1, 1))
            .layer(l => l.weight(3).block(() => Block.getBlock('minecraft:end_stone')).size(2, 4))
        ));
    });

    // ----- 末地钨矿脉（无地表指示剂） -----
    event.add("kubejs:end_tungsten_vein", vein => {
        vein.weight(8 * base);
        vein.clusterSize(45);
        vein.density(0.2);
        vein.discardChanceOnAirExposure(0.3);
        vein.layer("end");
        vein.biomes("#minecraft:is_end");
        vein.heightRangeTriangle(20, 60);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Tungsten, 4)
            .rareBlock(GTMaterials.Scheelite, 3)
            .rareBlock(GTMaterials.Molybdenite, 2)
            .rareBlock(GTMaterials.Cassiterite, 2)
            .rareBlockChance(0.2)
            .veininessThreshold(0.1)
            .maxRichnessThreshold(0.85)
            .minRichness(0.35)
            .maxRichness(0.75)
            .edgeRoundoffBegin(16)
            .maxEdgeRoundoff(0.12)
        );
        // 删除了 surfaceIndicatorGenerator
    });

    // ----- 末地陨石铁矿脉 -----
    event.add("kubejs:end_meteorite_iron_vein", vein => {
        vein.weight(15 * base);
        vein.clusterSize(60);
        vein.density(0.45);
        vein.discardChanceOnAirExposure(0.1);
        vein.layer("end");
        vein.biomes("#minecraft:is_end");
        vein.heightRangeTriangle(0, 40);

        vein.dikeVeinGenerator(generator => generator
            .withBlock(GTMaterials.Iron, 12, 0, 40)
            .withBlock(GTMaterials.Nickel, 8, 5, 35)
            .withBlock(GTMaterials.Cobalt, 6, 10, 30)
            .withBlock(GTMaterials.Platinum, 2, 15, 25)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Iron)
            .placement("surface")
            .density(0.2)
            .radius(8)
        );
    });

    // ----- 末地钼矿脉（钼铅矿、钼钙矿、钼矿、白钨矿） -----
    event.add("kubejs:end_molybdenum_vein", vein => {
        vein.weight(12 * rare);
        vein.clusterSize(40);
        vein.density(0.2);
        vein.discardChanceOnAirExposure(0.25);
        vein.layer("end");
        vein.biomes("#minecraft:is_end");
        vein.heightRangeUniform(0, 45);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Wulfenite, 4)
            .oreBlock(GTMaterials.Powellite, 3)
            .rareBlock(GTMaterials.Molybdenite, 4)
            .rareBlock(GTMaterials.Tungstate, 2)
            .rareBlockChance(0.2)
            .veininessThreshold(0.1)
            .maxRichnessThreshold(0.85)
            .minRichness(0.35)
            .maxRichness(0.75)
            .edgeRoundoffBegin(18)
            .maxEdgeRoundoff(0.12)
        );

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Wulfenite)
            .placement("surface")
            .density(0.08)
            .radius(4)
        );
    });

    // ----- 末地稀有金属矿脉（铯榴石、钚矿、猫眼石、褐铁矿、蓝晶石、锇） -----
    event.add("kubejs:end_rare_metals_vein", vein => {
        vein.weight(10 * rare);
        vein.clusterSize(35);
        vein.density(0.18);
        vein.discardChanceOnAirExposure(0.35);
        vein.layer("end");
        vein.biomes("#minecraft:is_end");
        vein.heightRangeUniform(-10, 30);

        vein.veinedVeinGenerator(generator => generator
            .oreBlock(GTMaterials.Pollucite, 3)
            .oreBlock(GTMaterials.Plutonium239, 2)
            .rareBlock(GTMaterials.Opal, 3)
            .rareBlock(GTMaterials.Limonite, 4)
            .rareBlock(GTMaterials.Kyanite, 3)
            .rareBlock(GTMaterials.Osmiridium, 1)
            .rareBlockChance(0.2)
            .veininessThreshold(0.15)
            .maxRichnessThreshold(0.9)
            .minRichness(0.3)
            .maxRichness(0.7)
            .edgeRoundoffBegin(20)
            .maxEdgeRoundoff(0.15)
        );
        // 无表面指示
    });

    // ----- 末地宝石矿脉（绿宝石、红宝石、蓝宝石） -----
    event.add("kubejs:end_gemstone_vein", vein => {
        vein.weight(8 * rare);
        vein.clusterSize(30);
        vein.density(0.15);
        vein.discardChanceOnAirExposure(0.25);
        vein.layer("end");
        vein.biomes("#minecraft:is_end");
        vein.heightRangeTriangle(20, 60);

        vein.layeredVeinGenerator(generator => generator.buildLayerPattern(pattern => pattern
            .layer(l => l.weight(2).mat(GTMaterials.Emerald).size(1, 2))
            .layer(l => l.weight(1).mat(GTMaterials.Ruby).size(1, 1))
            .layer(l => l.weight(1).mat(GTMaterials.Sapphire).size(1, 1))
            .layer(l => l.weight(3).block(() => Block.getBlock('minecraft:end_stone')).size(2, 4))
        ));

        vein.surfaceIndicatorGenerator(indicator => indicator
            .surfaceRock(GTMaterials.Emerald)
            .placement("surface")
            .density(0.05)
            .radius(3)
        );
    });
})