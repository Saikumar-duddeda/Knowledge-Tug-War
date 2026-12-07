export function registerVictoryAnimations(scene, textureKey) {
  const animKey = `${textureKey}-victory`;
  if (!scene.anims.exists(animKey)) {
    scene.anims.create({
      key: animKey,
      frames: scene.anims.generateFrameNumbers(textureKey, { frames: [5, 1] }),
      frameRate: 5,
      repeat: -1,
    });
  }
  return animKey;
}
