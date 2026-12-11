GTCEuStartupEvents.registry('gtceu:tag_prefix', event => {
    event.create('ochrum', 'ore')
        .stateSupplier(() => Block.getBlock("create:ochrum").defaultBlockState()) // 
        .baseModelLocation("create:block/ochrum_natural_0") // 
        .unificationEnabled(true)
        .materialIconType(GTMaterialIconType.ore)
        .generationCondition(ItemGenerationCondition.hasOreProperty)

    event.create('limestone', 'ore') // 
        .stateSupplier(() => Block.getBlock("create:limestone").defaultBlockState()) // 
        .baseModelLocation("create:block/limestone") // 
        .unificationEnabled(true)
        .materialIconType(GTMaterialIconType.ore)
        .generationCondition(ItemGenerationCondition.hasOreProperty)
    
    event.create('crimsite', 'ore') // 
        .stateSupplier(() => Block.getBlock("create:crimsite").defaultBlockState()) // 
        .baseModelLocation("create:block/crimsite_natural_0") // 
        .unificationEnabled(true)
        .materialIconType(GTMaterialIconType.ore)
        .generationCondition(ItemGenerationCondition.hasOreProperty)
    
    event.create('asurine', 'ore') // 
        .stateSupplier(() => Block.getBlock("create:asurine").defaultBlockState()) // 
        .baseModelLocation("create:block/asurine_natural_0") // 
        .unificationEnabled(true)
        .materialIconType(GTMaterialIconType.ore)
        .generationCondition(ItemGenerationCondition.hasOreProperty)
    
    event.create('veridium', 'ore') // 
        .stateSupplier(() => Block.getBlock("create:veridium").defaultBlockState()) // 
        .baseModelLocation("create:block/veridium_natural_0") // 
        .unificationEnabled(true)
        .materialIconType(GTMaterialIconType.ore)
        .generationCondition(ItemGenerationCondition.hasOreProperty)
})

WorldgenEvents.remove(event=>{
    event.removeOres(props => {
		props.blocks = [
            'create:deepslate_zinc_ore', 
            'create:stone_zinc_ore',
            'create_new_age:magnetite_block',
            'create_new_age:thorium_ore'
        ]
	})
})
