export function registerIdleAnimations(scene, textureKey) {
  const animKey = `${textureKey}-idle`;
  if (!scene.anims.exists(animKey)) {
    scene.anims.create({
      key: animKey,
      frames: scene.anims.generateFrameNumbers(textureKey, { frames: [0, 1] }),
      frameRate: 3,
      repeat: -1,
    });
  }
  return animKey;
}
