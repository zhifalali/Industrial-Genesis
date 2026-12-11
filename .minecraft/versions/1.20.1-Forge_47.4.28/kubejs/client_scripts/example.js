// priority: 0

// Visit the wiki for more info - https://kubejs.com/

console.info('Hello, World! (Loaded client scripts)')


;(function () {
    const MODID = 'industrial_genesis';
    const BLOCK_ID = 'custom_shaft';

    const $BracketedKineticBlockModel = Java.loadClass(
        'com.simibubi.create.content.kinetics.simpleRelays.BracketedKineticBlockModel');
    const $RL = Java.loadClass('net.minecraft.resources.ResourceLocation');
    const $CreateClient = Java.loadClass('com.simibubi.create.CreateClient');

    // CreateClient.MODEL_SWAPPER 是 public static，拿它的实例
    const customBlockModels = $CreateClient.MODEL_SWAPPER.getCustomBlockModels();

    // 登记：模型 ID 和方块 ID 都注册一份，兜底
    const modelId = new $RL(MODID, 'block/' + BLOCK_ID);
    const blockId = new $RL(MODID, BLOCK_ID);

    const wrap = baked => new $BracketedKineticBlockModel(baked);
    customBlockModels.register(modelId, wrap);
    customBlockModels.register(blockId, wrap);

    console.info('[Shaft-Model] BracketedKineticBlockModel 已登记：' + modelId + ' / ' + blockId);
})();