
LootJS.modifiers(event=>{
    event.addBlockLootModifier('minecraft:grass')
        .randomChance(0.5)
        .matchMainHand('#forge:tools/knives')
        .addLoot('kubejs:plant_fiber')
    event.addBlockLootModifier('minecraft:tall_grass')
        .randomChance(0.5)
        .matchMainHand('#forge:tools/knives')
        .addLoot('kubejs:plant_fiber')
    Ingredient.of('#minecraft:leaves').itemIds.forEach(item => {
        event.addBlockLootModifier(item)
            .randomChance(0.3)
            .addLoot('minecraft:stick')
    });
})


ServerEvents.recipes(event=>{
    // event.remove({input:['#c:raw_ores','#forge:ores','#forge:crushed_ores','#forge:refined_ores'],type:"minecraft:smelting"})
    // event.remove({input:['#c:raw_ores','#forge:ores','#forge:crushed_ores','#forge:refined_ores'],type:"minecraft:blasting"})

    event.shapeless('kubejs:plant_string','3x kubejs:plant_fiber')
    event.shaped(Item.of('gtceu:flint_axe', '{Damage:31}'),[
            'CA',
            'B '
        ],{
            A:'kubejs:flint_shard',
            B:'minecraft:stick',
            C:'kubejs:plant_string'
    })
    event.shaped('gtceu:flint_axe',[
            'CA',
            'BA',
            'B '
        ],{
            A:'kubejs:flint_shard',
            B:'minecraft:stick',
            C:'kubejs:plant_string'
    })
    event.shaped('gtceu:flint_pickaxe',[
            'ACA',
            ' B ',
            ' B '
        ],{
            A:'kubejs:flint_shard',
            B:'minecraft:stick',
            C:'kubejs:plant_string'
    })
    event.shaped('gtceu:flint_hoe',[
            'CAA',
            'B  ',
            'B  '
        ],{
            A:'kubejs:flint_shard',
            B:'minecraft:stick',
            C:'kubejs:plant_string'
    })
    event.shaped('gtceu:flint_shovel',[
            'CA',
            ' B',
            ' B'
        ],{
            A:'kubejs:flint_shard',
            B:'minecraft:stick',
            C:'kubejs:plant_string'
    })
    event.remove({output:'gtceu:flint_knife'})
    event.shaped(Item.of('gtceu:flint_knife').enchant('minecraft:fire_aspect', 1),[
        'ab','cd'
    ],{
        a:"gtceu:sticky_resin",
        b:"kubejs:flint_shard",
        c:'kubejs:plant_string',
        d:"minecraft:stick"
    })
    event.shaped(Item.of('gtceu:flint_knife', '{Damage:45}'),[
            'A',
            'B'
        ],{
            A:'kubejs:flint_shard',
            B:'minecraft:stick'
    })
    event.remove({output:"minecraft:crafting_table"})
    event.shaped('minecraft:crafting_table',[
            'BC',
            'AA'
        ],{
            A:'#minecraft:logs',
            B:'#forge:tools/knives',
            C:'#minecraft:axes'
    })
    event.remove({output:'minecraft:furnace'})
    // event.shaped('minecraft:furnace',[
    //         'BBB',
    //         'CAC',
    //         'BBB'
    //     ],{
    //         A:'createlowheated:basic_burner',
    //         B:'minecraft:cobblestone',
    //         C:'minecraft:flint'
    // })
    event.shaped('2x kubejs:unlit_tinder',[
        'ABA',
        "BAC"
    ],{
        A:'farmersdelight:straw',
        B:'minecraft:stick',
        C:'kubejs:plant_string'
    })
    event.shaped('minecraft:clay',[
        'AA',
        "AA"
    ],{
        A:'minecraft:clay_ball'
    })
    event.shapeless('8x createmetallurgy:refractory_mortar',[
        '2x minecraft:clay_ball',
        '3x sand',
        '4x minecraft:gravel'
    ])
})