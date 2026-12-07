export class Rope {
  constructor(scene, { x, y, width }) {
    this.scene = scene;
    this.tileSprite = scene.add.tileSprite(x, y, width, 16, 'rope-segment');
    this.tileSprite.setOrigin(0.5, 0.5);
  }

  setLayout(x, y, width) {
    this.tileSprite.setPosition(x, y);
    this.tileSprite.width = width;
  }

  destroy() {
    this.tileSprite.destroy();
  }
}
