// priority: 0

// Visit the wiki for more info - https://kubejs.com/


console.info('Hello, World! (Loaded server scripts)')
function defaultValue(v, defValue) {
    return v === undefined || v === null ? defValue : v;
}


const Metallurgyrecipes={
    // 纯金属
    'aluminum': 'lowheated',        // 660°C
    'magnesium': 'lowheated',       // 649°C
    'zinc': 'lowheated',            // 419.5°C
    'lead': 'lowheated',            // 327.5°C
    'tin': 'lowheated',             // 232°C
    'silver': 'lowheated',          // 961°C
    'gold': 'heated',               // 1063°C
    'copper': 'heated',             // 1083°C
    'manganese': 'heated',          // 1244°C
    'beryllium': 'heated',          // 1285°C
    'nickel': 'heated',             // 1453°C
    'cobalt': 'heated',             // 1495°C
    'iron': 'heated',               // 1538°C
    'titanium': 'superheated',      // 1668°C
    'platinum': 'superheated',      // 1772°C
    'chromium': 'superheated',      // 1857°C
    'zirconium': 'superheated',     // 1852°C
    'vanadium': 'superheated',      // 1917°C
    'rhodium': 'superheated',       // 1966°C
    'ruthenium': 'superheated',     // 2250°C
    'iridium': 'superheated',       // 2410°C
    'niobium': 'superheated',       // 2468°C
    'molybdenum': 'superheated',    // 2622°C
    'tantalum': 'superheated',      // 2996°C
    'osmium': '3045',             // 3045°C (>3000)
    'rhenium': '3180',            // 3180°C (>3000)
    'tungsten': '3410',           // 3410°C (>3000)

    // 工业原料/非金属
    // 'sulfur': 'lowheated',          // 115°C
    // 'iodine': 'lowheated',          // 113.5°C
    // 'sodium': 'lowheated',          // 97.8°C
    'potassium': 'lowheated',       // 63.3°C
    'cesium': 'lowheated',          // 28.4°C
    'gallium': 'lowheated',         // 29.8°C
    'sodium_chloride': 'lowheated', // 801°C
    //'silicon': 'heated',            // 1410°C
    'wrought_iron': 'heated',     // 1177°C
    'brass': 'lowheated',           // 950°C (Cu-Zn)
    'bronze': 'lowheated',          // 995°C (Cu-Sn)
    //'boron': 'superheated',         // 2300°C    f
    'graphite': '3652',           // 3652°C (>3000)
    'diamond': '3550',            // 3550°C (>3000)

    // 常见矿物
    // 'quartz': 'superheated',        // 1713°C
    'corundum': 'superheated',      // 2050°C (Al2O3)  ff
    //'potassium_feldspar': 'heated', // 1290°C
    'albite': 'heated',             // 1100-1215°C (取中间值，归为heated)
    'anorthite': 'heated',          // 1552°C
    // 'olivine': 'heated',            // 1200-1500°C
    'pyroxene': 'heated',           // ~1000-1200°C
    'hornblende': 'heated',         // ~800-1000°C (分解，归为heated)
    'muscovite': 'heated',          // >1260°C
    'tourmaline': 'heated',         // 不确定，高温分解，按常见归heated
    'allanite': 'heated',           // 970-1100°C (分解)
    //'hematite': 'heated',           // 1538-1565°C
    // 'magnetite': 'superheated',     // 1591°C (实际略高，但略低于1600? 磁铁矿熔点为1591°C，属于heated上限，但按新标准1600以下为heated，所以应为heated，但接近superheated。取1591，属于heated)
    // 'malachite': 'lowheated',       // 分解温度低，约200-300°C分解，不熔化
    'azurite': 'lowheated',          // 分解温度低

    // ========== 常见合金 ==========
    'steel': 'heated',               // ~1370-1500°C
    'stainless_steel': 'heated',     // ~1400-1450°C
    'invar': 'heated',               // 1427°C (Fe-Ni 36%)
    'electrum': 'lowheated',         // ~800°C (Au-Ag)
    'constantan': 'heated',          // 1221°C (Cu-Ni)
    'cupronickel': 'heated',         // 1170-1240°C (Cu-Ni)
    'nichrome': 'heated',            // 1400°C (Ni-Cr)
    'kanthal': 'heated',             // 1500°C (Fe-Cr-Al)
    'tungstensteel': 'superheated',  // >3000°C (W+steel, 实际难定，归为 superheated)
    'rose_gold': 'lowheated',        // ~900-1000°C (Au-Cu)
    'sterling_silver': 'lowheated',  // ~893°C (Ag-Cu)
    'solder': 'lowheated',           // ~183-300°C (Sn-Pb)
    'bismuth_bronze': 'lowheated',   // ~800-1000°C
    'black_bronze': 'lowheated',     // ~900-1000°C
    'tungsten_carbide': '3045',      // 2785-3000°C，接近高温，用数字或 superheated
    'osmiridium': 'superheated',     // 2700°C (Os-Ir)

    // ========== 其他纯金属/元素 ==========
    'thorium': 'superheated',        // 1750°C
    'uranium': 'superheated',        // 1132°C (但接近 heated 上限，归为 superheated 更常见)
    'plutonium': 'lowheated',        // 639°C
    'neptunium': 'lowheated',        // 637°C
    'curium': 'lowheated',           // 1340°C (实际可在 heated)
    'americium': 'heated',           // 1176°C
    'berkelium': 'heated',           // 986°C (实际 lowheated，但保留)
    'californium': 'lowheated',      // 900°C
    'titanium_aluminide': 'superheated', // 约1600°C
    'titanium_dioxide': 'superheated', // 1843°C
    'ferroniobium': 'superheated',   // >1600°C
    'ferrochrome': 'superheated',    // >1600°C
    'ferromanganese': 'heated',      // >1300°C
    'ferrosilicon': 'heated',        // 1200-1300°C
    'ferrovanadium': 'superheated',  // >1700°C

    // ========== 矿物/宝石/非金属 ==========
    // 'apatite': 'superheated',        // 1660°C (磷酸钙)
    // 'cinnabar': 'lowheated',         // 580°C (HgS 分解)
    // 'bauxite': 'superheated',        // >2000°C (Al2O3 为主)
    // 'galena': 'lowheated',           // 1114°C (PbS)
    // 'sphalerite': 'lowheated',       // 1720°C (ZnS, 高压下，一般焙烧分解)
    // 'chalcopyrite': 'lowheated',     // 约 1000°C 分解
    // 'pyrite': 'heated',              // 1177°C 分解
    // 'wolframite': 'superheated',     // >2000°C
    // 'scheelite': 'superheated',      // >1700°C
    // 'ilmenite': 'superheated',       // 1367-1600°C
    // 'rutile': 'superheated',         // 1843°C
    // 'pitchblende': 'superheated',    // >2000°C
    // 'magnesite': 'superheated',      // >2800°C 分解
    // 'dolomite': 'superheated',       // 2520°C
    // 'fluorite': 'lowheated',         // 1418°C (CaF2)
    // 'gypsum': 'lowheated',           // 1450°C 分解
    // 'graphite_dust': '3652',         // 3652°C (高温参考)
    // 'diamond_dust': '3550',          // 3550°C
    // 'emerald': 'superheated',        // 约 2050°C
    // 'ruby': 'superheated',           // 2050°C
    // 'sapphire': 'superheated',       // 2050°C
    // 'peridot': 'superheated',        // >1900°C
    // 'topaz': 'superheated',          // >1000°C 分解
    // 'tanzanite': 'superheated',      // 高温分解
    // 'amethyst': 'superheated',       // >1650°C
    // 'opal': 'superheated',           // 高温分解
    // 'lapis': 'superheated',          // 高温分解
    // 'lazurite': 'superheated',       // >1000°C
    // 'jasper': 'superheated',         // ~1700°C
    // 'garnet': 'superheated',         // 1280-1350°C (但很多模组归 superheated)
    // 'olivine_sand': 'heated',        // >1200°C
    // 'endstone_dust': 'superheated',  // 假设
    // 'netherrack_dust': 'superheated',// 假设
    // 'glowstone_dust': 'lowheated',   // 假设低熔点

    // ========== 工业/模组特殊材料 ==========
    'red_alloy': 'lowheated',        // ~800-1000°C
    'blue_alloy': 'heated',          // ~1100-1300°C
    'conductive_iron': 'heated',     // 类似铁
    'pulsating_iron': 'heated',      // 类似铁
    'dark_steel': 'heated',          // 类似钢
    'end_steel': 'heated',           // 类似钢
    'soularium': 'heated',           // ~1200°C
    'signalum': 'heated',            // ~1100°C
    'lumium': 'heated',              // ~1000°C
    'enderium': 'superheated',       // >2000°C (想象)
    'manyullyn': 'superheated',      // ~1500-1600°C (但模组常设为高)
    'cobalt': 'heated',              // 1495°C (已有，可保留)
    'ardite': 'superheated',         // ~1600°C
    'pig_iron': 'heated',            // ~1150-1300°C
    'aluminum_brass': 'lowheated',   // ~950°C
    'aluminium_brass': 'lowheated',  // 同 aluminum
    // 'thaumium': 'heated',            // ~1500°C
    // 'void_metal': 'superheated',     // >2000°C
    // 'manasteel': 'heated',           // 类似钢
    // 'terrasteel': 'superheated',     // >1600°C
    // 'elementium': 'heated',          // ~1300°C
    // 'alfsteel': 'superheated',       // >2500°C
    // 'gaia_spirit_ingot': 'superheated', // 高
    // 'draconium': 'superheated',      // >3000°C
    // 'awakened_draconium': '3410',    // 与钨同级
    // 'chaos_shard': '3652',          // 极高
    // 'infinity_ingot': '3652',       // 极高

    // ========== 化工/生物 ==========
    // 'plastic': 'lowheated',          // ~100-200°C
    'rubber': 'lowheated',           // ~150°C
    //'silicon_dioxide': 'superheated',// 1713°C
    // 'calcium_carbonate': 'superheated', // 825°C 分解，但常归 high
    //'sodium_hydroxide': 'lowheated', // 318°C
    //'potassium_nitrate': 'lowheated', // 334°C
    // 'sugar': 'lowheated',            // 186°C 分解
    'glass': 'heated',              // ~1400-1600°C
}

// 熔点映射表保持不变 ...

const DEBUG = false;
const tagAmounts1 = {
    'forge:ingots': [['','ingot'],144],
    "forge:nuggets": [['','nugget'],16],
    "forge:plates":[['','plate'],144],
    "forge:gears":[['','gear'],576],
    "forge:small_gears":[['small','gear'],144]
};
const tagAmounts2 = {
    "forge:foils":[['','foil'],36],
    "forge:rings":[['','ring'],72],
    "forge:rods":[['','rod'],72],
    "forge:rods/long":[['long','rod'],144],
    "forge:tiny_dusts":[['tiny','dust'],16],
    "forge:small_dusts":[['small','dust'],36],
    "forge:pure_dusts":[['pure','dust'],144],
    'forge:dusts': [['','dust'],144],
    'forge:storage_blocks': [['','block'],1296],
};

ServerEvents.recipes(event => {

    event.remove({mod:
        'createmetallurgy'
    })

    Object.entries(Object.assign({},tagAmounts1,tagAmounts2)).forEach(n => {
        const tag=n[0],e=n[1]
        Ingredient.of('#'+tag).itemIds.forEach(item => {
            let material = item.split(':')[1].replace(new RegExp((e[0][0]==''?'':e[0][0]+'_')+'(.*)_'+e[0][1]),'$1')
            let heat = Metallurgyrecipes[material];
            if (!heat) {
                // console.warn(`Missing melting point for ${material}, skipping.`);
                return;
            }
            if(/\d+/.test(heat)){
                return;
            }
            event.custom({
                "type": "createmetallurgy:melting",
                "heatRequirement": heat,
                "ingredients": [
                    {
                        "tag": tag +'/' + material
                    }
                ],
                "processingTime": e[1]/16,
                "results": [
                    {
                        "amount": e[1],
                        "fluid": "gtceu:"+ material
                    }
                ]
            })
        });
    });

    const alloys = {
        'brass': { inputs: ['#forge:ingots/copper', '#forge:ingots/zinc'], amount: 288 },
        'bronze': { inputs: ['#forge:ingots/copper', '#forge:ingots/tin'], amount: 288 }
    };

    // ================= 铸造扩展：熔融流体 -> 金属形状（一次性砂铸模） =================
    // 与上面熔化保持同一套：流体 id = gtceu:<材料>，量 = tagAmounts（保证熔多少→铸多少一致）。
    // 砂铸模：kubejs:sand_*_cast（见 startup_scripts/metallurgy_molds.js），用一次消耗一个。

    Object.keys(Metallurgyrecipes).forEach(material => {
        // 数字温度(如钨/锇)走 EBF，这里跳跃，与上面熔化一致
        let heatForCast = Metallurgyrecipes[material];
        if (/\d+/.test(heatForCast)) return;
        // 只对"有锭"的金属铸造，避开没有熔融流体的非金属
        if (Ingredient.of('#forge:ingots/' + material).itemIds.length === 0) return;

        const fluid = 'gtceu:' + material;

        for(let tag in tagAmounts1){
            if (Ingredient.of('#'+tag+'/'+material).itemIds.length === 0) return;
            event.custom({
                type: 'createmetallurgy:casting_in_table',
                ingredients: [
                    { item:  'gtceu'+tag.slice(5,tag.length-1)+'_casting_mold'},
                    { amount: tagAmounts1[tag][1], fluid: fluid, nbt: {} }
                ],
                processingTime: tagAmounts1[tag][1]/9,
                result: { item: Ingredient.of('#'+tag+'/'+material).itemIds[0]},
                moldConsumed: false
            });
        };

        const blockTag = 'forge:storage_blocks/' + material;
        if (Ingredient.of('#' + blockTag).itemIds.length !== 0) {
            event.custom({
                type: 'createmetallurgy:casting_in_basin',
                ingredients: [{ amount: 1296, fluid: fluid, nbt: {} }],
                processingTime: 144,
                result: { item: Ingredient.of('#' + blockTag).itemIds[0] }
            });
        }
    });
});