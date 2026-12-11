// priority: 1

ServerEvents.recipes(event=>{
    event.remove({output:[
        'create:zinc_ingot',
        'create:brass_ingot',
        'create:golden_sheet',
        'create:copper_nugget',
        'create:zinc_nugget',
        'create:brass_nugget',
        "createmetallurgy:faucet"
    ]})
    event.remove({input:[
        'create:raw_zinc'
    ]})
})


ServerEvents.highPriorityData(event => {
    event.addJson("oei:replacements/create.json", [
        {
            "matchItems": [
                "create:raw_zinc"
            ],
            "resultItems": "gtceu:raw_sphalerite"
        },
        {
            "matchItems": [
                'create:zinc_ingot'
            ],
            "resultItems": 'gtceu:zinc_ingot'
        },
        {
            "matchItems": [
                'create:iron_sheet'
            ],
            "resultItems": 'gtceu:iron_plate'
        },
        {
            "matchItems": [
                'create:golden_sheet'
            ],
            "resultItems": 'gtceu:gold_plate'
        },
        {
            "matchItems": [
                'create:brass_ingot'
            ],
            "resultItems": 'gtceu:brass_ingot'
        },
        {
            "matchItems": [
                'create:copper_sheet'
            ],
            "resultItems": 'gtceu:copper_plate'
        },
        {
            "matchItems": [
                'create:brass_sheet'
            ],
            "resultItems": 'gtceu:brass_plate'
        },
        {
            "matchItems": [
                'create:copper_nugget'
            ],
            "resultItems": 'gtceu:copper_nugget'
        },
        {
            "matchItems": [
                'create:zinc_nugget'
            ],
            "resultItems": 'gtceu:zinc_nugget'
        },
        {
            "matchItems": [
                'create:brass_nugget'
            ],
            "resultItems": 'gtceu:brass_nugget'
        },
        {
            "matchItems": [
                "create:crushed_raw_iron"
            ],
            "resultItems": 'gtceu:crushed_iron_ore'
        },
        {
            "matchItems": [
                "create:crushed_raw_gold"
            ],
            "resultItems": 'gtceu:crushed_gold_ore'
        },
        {
            "matchItems": [
                "create:crushed_raw_copper"
            ],
            "resultItems": 'gtceu:crushed_copper_ore'
        },
        {
            "matchItems": [
                "create:crushed_raw_silver"
            ],
            "resultItems": 'gtceu:crushed_silver_ore'
        },
        {
            "matchItems": [
                "create:crushed_raw_lead"
            ],
            "resultItems": 'gtceu:crushed_lead_ore'
        },
        {
            "matchItems": [
                "create:crushed_raw_zinc"
            ],
            "resultItems": "gtceu:crushed_sphalerite_ore"
        },
        {
            "matchItems": [
                "create:crushed_raw_nickel"
            ],
            "resultItems": 'gtceu:crushed_nickel_ore'
        },
        {
            "matchItems": [
                "create:crushed_raw_tin"
            ],
            "resultItems": 'gtceu:crushed_tin_ore'
        },
        {
            "matchItems": [
                "create:crushed_raw_platinum"
            ],
            "resultItems": 'gtceu:crushed_platinum_ore'
        },
        {
            "matchItems": [
                "tgears:crushed_raw_cobalt"
            ],
            "resultItems": 'gtceu:crushed_cobalt_ore'
        },
        {
            "matchItems": [
                "create:crushed_raw_uranium"
            ],
            "resultItems": 'gtceu:crushed_uraninite_ore'
        },
        {
            "matchItems": [
                "createmetallurgy:faucet"
            ],
            "resultItems": 'ceramics:faucet'
        }
    ]);
});

ServerEvents.tags('item',event=>{
    event.remove('create:passive_boiler_heaters',"create:blaze_burner")
})