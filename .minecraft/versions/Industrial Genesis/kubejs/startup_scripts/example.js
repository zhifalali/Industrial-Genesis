// priority: 0

// Visit the wiki for more info - https://kubejs.com/

StartupEvents.registry('item',event=>{
    event.create('plant_string')
        .maxStackSize(64)
    event.create('flint_shard')
        .maxStackSize(64)
    event.create('plant_fiber')
        .maxStackSize(64)
    event.create('unlit_tinder')
        .maxStackSize(16)
    event.create('lit_tinder')
        .maxStackSize(1)
})


ForgeEvents.onEvent('net.minecraftforge.event.level.BlockEvent$PortalSpawnEvent', event => {
    // 获取传送门生成位置
    const pos = event.getPos()
    /**
     * @type {Internal.Level}
     */
    const level = event.getLevel()
    const y = pos.getY()

    

    if (y > -400 && level.dimension == 'minecraft:overworld') {
        event.setCanceled(true)
        level.server.tell(Component.red(`传送门不能在高度 ${y} 处生成！允许范围：Y=-512 ~ -400`))
        
    }
})

/**
 * @param {Internal.ItemStack} item 物品
 * @param {Special.ItemTag[]} tags 标签
 * @returns {boolean} 是否拥有标签
 */
const itemhasTag = function(item, tags) {
    return item.tags.toArray().some(t => tags.some(tag => t.toString() == `TagKey[minecraft:item / ${tag}]`))
}
/**
 * @param {Internal.BlockState} block 方块状态
 * @param {Special.BlockTag[]} tags 标签
 * @returns {boolean} 是否拥有标签
 */
const blockhasTag = function(block, tags) {
    return block.tags.toArray().some(t => tags.some(tag => t.toString() == `TagKey[minecraft:block / ${tag}]`))
}




ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerEvent$BreakSpeed',event=>{
    const {state,entity} = event
    const item=entity.mainHandItem

    if(blockhasTag(state,['minecraft:mineable/pickaxe'])){
        if(blockhasTag(state,['minecraft:mineable/axe'])){
            if(!itemhasTag(item,['kubejs:pickaxes','minecraft:axes'])){
                event.cancel()
            }
        }
        else if(!itemhasTag(item,['kubejs:pickaxes'])){
            event.cancel()
        }
    }
    if(blockhasTag(state,['minecraft:mineable/axe'])&&!blockhasTag(state,['minecraft:replaceable'])){
        if(!itemhasTag(item,['minecraft:axes'])){
            event.cancel()
        }
    }
})

