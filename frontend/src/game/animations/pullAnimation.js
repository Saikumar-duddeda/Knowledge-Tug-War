export function registerPullAnimations(scene, textureKey) {
  const animKey = `${textureKey}-pull`;
  if (!scene.anims.exists(animKey)) {
    scene.anims.create({
      key: animKey,
      frames: scene.anims.generateFrameNumbers(textureKey, { frames: [2, 3, 4, 3, 2] }),
      frameRate: 11,
      repeat: 1,
    });
  }
  return animKey;
}
