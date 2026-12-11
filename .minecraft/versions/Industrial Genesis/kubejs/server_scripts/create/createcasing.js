
ServerEvents.recipes(event=>{
    Ingredient.of('@createcasing').itemIds.forEach(id=>{
        if(/createcasing:.*_shaft/.test(id)){
            event.remove({output:id})
            let material = id.slice(13,id.length-6)
            if(material.length>8) return;
            switch(id){
                case 'createcasing:glass_shaft':
                case 'createcasing:mldeg_shaft':
                case 'createcasing:brass_shaft':
                break
                case 'createcasing:bamboo_shaft':
                    event.shaped(id,[
                            'a',
                            'b',
                            'b'
                        ],{
                            a:'#minecraft:axes',
                            b:'minecraft:stripped_bamboo_block'
                    })
                break
                case 'createcasing:crimson_shaft':
                case 'createcasing:warped_shaft':
                    event.shaped(id,[
                            'a',
                            'b',
                            'b'
                        ],{
                            a:'#minecraft:axes',
                            b:'minecraft:stripped_'+material+'_stem'
                    })
                break
                default:
                    event.shaped(id,[
                            'a',
                            'b',
                            'b'
                        ],{
                            a:'#minecraft:axes',
                            b:'minecraft:stripped_'+material+'_log'
                    })
                break
            }
        }
        if(/createcasing:.*_large_cogwheel/.test(id)){
            let material = id.slice(13,id.length-15)
            if(material.length>8) return;
            event.shapeless(id,['2x minecraft:'+material+'_planks','createcasing:'+material+'_shaft'])
            event.shapeless(id,['minecraft:'+material+'_planks','createcasing:'+material+'_cogwheel'])
        }
        else if(/createcasing:.*_cogwheel/.test(id)){
            let material = id.slice(13,id.length-9)
            if(material.length>8) return;
            switch(id){
                case 'createcasing:creative_cogwheel':
                break
                default:
                    event.shapeless(id,['minecraft:'+material+'_planks','createcasing:'+material+'_shaft'])
                break
            }
        }
    })
    event.remove({output:[
        'create:large_cogwheel',
        'create:cogwheel'
    ]})
    event.shapeless('create:large_cogwheel',['2x minecraft:spruce_planks','createcasing:spruce_shaft'])
    event.shapeless('create:large_cogwheel',['minecraft:spruce_planks','create:cogwheel'])
    event.shapeless('create:cogwheel',['minecraft:spruce_planks','createcasing:spruce_shaft'])
})
