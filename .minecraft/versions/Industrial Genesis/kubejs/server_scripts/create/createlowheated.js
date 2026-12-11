ServerEvents.tags('item', event=>{
    event.add("createlowheated:burner_starters",'#forge:tools/igniter','kubejs:lit_tinder')
    event.add('create:passive_boiler_heaters','createlowheated:basic_burner')
})
let clh_a, clh_player
clh_a=0
BlockEvents.rightClicked('createlowheated:basic_burner',event=>{
    const {mainHandItem} = event.player
    if(event.facing!='up'&& mainHandItem == "#createlowheated:burner_starters"){
        event.cancel()
    }
    const energy = event.level.getBlockEntity(event.block.pos)
    if(!energy.inputInv.isEmpty() && !energy.litFromBlock){
        // use switch/case for cleaner branching based on the held item
        switch (mainHandItem) {
            case 'gtceu:matches':
            case 'kubejs:lit_tinder':
                clh_a = 1
                clh_player = event.player
                break
            case 'gtceu:matchbox': {
                const usesLeft = mainHandItem.nbt.usesLeft
                if (usesLeft > 1) {
                    event.player.mainHandItem.usesLeft -= 1
                } else {
                    clh_a = 1
                    clh_player = event.player
                }
                break
            }
            case 'gtceu:invar_lighter':
            case 'gtceu:platinum_lighter':
                if (!mainHandItem.nbt.lighterOpen) {
                    event.cancel()
                }
                if (mainHandItem.nbt.Fluid.Amount) {
                    event.player.mainHandItem.nbt.Fluid.Amount -= 1
                }
                break
        }
    }
})
ServerEvents.tick(event=>{
    if (clh_a){
        clh_player.mainHandItem = 'air'
        clh_a=0
    }
})

ServerEvents.recipes(event=>{
    event.remove({output:'createlowheated:basic_burner'})
    event.shaped('createlowheated:basic_burner',[
        'A A',
        'CBC',
        'AAA'
    ],{
        A:'minecraft:cobblestone',
        B:'sand',
        C:'createmetallurgy:refractory_mortar',
    })
})