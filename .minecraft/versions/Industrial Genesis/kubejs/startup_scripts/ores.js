GTCEuStartupEvents.registry('gtceu:material', event => {
    event.create('celestite')
        .gem()
        .ore(2,3)
        .components('1x strontium', '1x sulfur', '4x oxygen')
        .color(0x9BD9F0).iconSet(GTMaterialIconSet.LIGNITE)
        .flags(GTMaterialFlags.CRYSTALLIZABLE)
    event.create('fluorite')
        .gem()
        .ore(2,1,true)
        .components('1x calcium', '2x fluorine')
        .color(0xFBDA77).iconSet(GTMaterialIconSet.LIGNITE)
        .flags(GTMaterialFlags.CRYSTALLIZABLE)
    event.create('zircon')
        .gem()
        .ore(3,1)
        .components('1x zirconium', '1x silicon', '4x oxygen')
        .color(0xE5E4E2).iconSet(GTMaterialIconSet.LIGNITE)
        .flags(GTMaterialFlags.CRYSTALLIZABLE)
    event.create('kaolinite')
        .dust()
        .ore()
        .components('1x aluminum', '2x silicon', '5x oxygen', '2x hydrogen')
        .color(0xFFFFFF).iconSet(GTMaterialIconSet.LIGNITE)
    event.create('carnallite')
        .gem()
        .ore(2,1)
        .components('1x potassium', '1x magnesium', '3x chlorine', '12x hydrogen', '6x oxygen')
        .color(0xFFE4E1).iconSet(GTMaterialIconSet.LIGNITE)
        .flags(GTMaterialFlags.CRYSTALLIZABLE)
    
})

GTCEuStartupEvents.registry('gtceu:material', event => {

    const $OreProperty = Java.loadClass('com.gregtechceu.gtceu.api.data.chemical.material.properties.OreProperty');
    let prop3 = new $OreProperty(2,4,false);
    prop3.addOreByProducts([GTMaterials.Rhodium]);
    GTMaterials.Osmiridium.setProperty(PropertyKey.ORE, prop3)

    GTMaterials.Rutile.setProperty(PropertyKey.ORE, new $OreProperty());
    GTMaterials.Coke.setProperty(PropertyKey.ORE, new $OreProperty());
    GTMaterials.RareEarth.setProperty(PropertyKey.ORE, new $OreProperty());
    GTMaterials.Borax.setProperty(PropertyKey.ORE, new $OreProperty());
    GTMaterials.MagnesiumDiboride.setProperty(PropertyKey.ORE, new $OreProperty());
    
    let prop1 = new $OreProperty();
    prop1.addOreByProducts([GTMaterials.Zinc]);
    GTMaterials.Indium.setProperty(PropertyKey.ORE, prop1);

    let prop2 = new $OreProperty();
    prop2.addOreByProducts([GTMaterials.Molybdenum, GTMaterials.Tungsten]);
    GTMaterials.Bismuth.setProperty(PropertyKey.ORE, prop2);
});

GTCEuStartupEvents.registry('gtceu:world_gen_layer', event => {
    // 为下界创建一个生成层，目标是替换下界岩 (netherrack)
    event.create('nether')
        .targets('minecraft:netherrack','minecraft:basalt','minecraft:blackstone') // [1]
        .dimensions('minecraft:the_nether');

    // 为末地创建一个生成层，目标是替换末地石 (end_stone)
    event.create('end')
        .targets('minecraft:end_stone')
        .dimensions('minecraft:the_end');
});