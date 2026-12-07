export class CenterMarker {
  constructor(scene, { x, y }) {
    this.scene = scene;
    this.container = scene.add.container(x, y);

    this.glow = scene.add.circle(0, 0, 18, 0xf59e0b, 0.25);
    this.knot = scene.add.circle(0, 0, 9, 0xd97706);
    this.knot.setStrokeStyle(2, 0x78350f);

    this.pole = scene.add.rectangle(0, -18, 4, 34, 0x1e293b);
    this.flag = scene.add.triangle(13, -27, 0, -9, 24, 0, 0, 9, 0xf59e0b);
    this.flag.setStrokeStyle(2, 0xb45309);

    this.container.add([this.glow, this.pole, this.flag, this.knot]);
  }

  setPosition(x, y) {
    this.container.setPosition(x, y);
  }

  pulse() {
    this.scene.tweens.add({
      targets: this.glow,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0.55,
      duration: 180,
      yoyo: true,
    });
  }

  destroy() {
    this.container.destroy();
  }
}
