// priority: 0

StartupEvents.modifyCreativeTab("ae2:facades",event=>{
    event.remove('*')
})

StartupEvents.modifyCreativeTab("tgears:main",event=>{
    event.remove([
        "tgears:crushed_raw_cobalt"
    ])
})


StartupEvents.modifyCreativeTab("create:base",event=>{
    event.remove([
        'create:zinc_ingot',
        'create:brass_ingot',
        'create:brass_sheet',
        'create:copper_sheet',
        'create:iron_sheet',
        'create:golden_sheet',
        'create:copper_nugget',
        'create:zinc_nugget',
        'create:brass_nugget',
        'create:raw_zinc',
        "create:crushed_raw_copper",
        "create:crushed_raw_zinc",
        "create:crushed_raw_iron",
        "create:crushed_raw_lead",
        "create:crushed_raw_silver",
        "create:crushed_raw_gold",
        'create:crushed_raw_uranium',
        "create:crushed_raw_tin",
        "create:crushed_raw_nickel",
        "create:crushed_raw_platinum",
    ]
)
})
StartupEvents.modifyCreativeTab('createmetallurgy:main_group',event=>{
    event.remove([
        'createmetallurgy:faucet'
    ])
})