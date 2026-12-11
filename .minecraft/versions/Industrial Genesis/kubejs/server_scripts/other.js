let stone_click_t = 0
ItemEvents.rightClicked('flint',event=>{
    const {player,level} = event
    if(stone_click_t == level.time){
        player.mainHandItem.count-=1
        player.offhandItem.count-=1
        player.give(Item.of('kubejs:flint_shard',Math.floor(Math.random()*3)))
        player.playSound('item.flintandsteel.use',1,1)
    }else{
        stone_click_t = level.time
    }
})
ItemEvents.rightClicked('kubejs:unlit_tinder',event=>{
    const {player,level} = event
    if(stone_click_t == level.time){
        player.mainHandItem.count-=1
        player.offhandItem.count-=1
        player.give('kubejs:lit_tinder')
        player.playSound('block.fire.ambient',1,1)
    }else{
        stone_click_t = level.time
    }
})

