import { ensureCharacterTexture, getCharacterTextureKey } from '../assets/spriteGenerator';
import { registerIdleAnimations } from '../animations/idleAnimation';
import { registerPullAnimations } from '../animations/pullAnimation';
import { registerVictoryAnimations } from '../animations/victoryAnimation';

export class PlayerCharacter {
  constructor(scene, { x, y, avatar, team, scale = 1 }) {
    this.scene = scene;
    this.team = team;
    this.avatar = avatar;
    this.textureKey = getCharacterTextureKey(avatar, team);

    this.shadow = scene.add.ellipse(x, y + 40 * scale, 50 * scale, 12 * scale, 0x064e3b, 0.28);

    this.sprite = scene.add.sprite(x, y, this.textureKey, 0);
    this.sprite.setScale(scale);
    // Blue team pulls left (looks left/faces away from center, or leans left); wait:
    // By default sprite faces right (arms holding rope toward center!).
    // So Blue team on the LEFT faces RIGHT toward the rope center (flipX = false),
    // and leaning backward (negative angle) leans LEFT (pulling left)!
    // Red team on the RIGHT faces LEFT toward the rope center (flipX = true),
    // and leaning backward leans RIGHT (pulling right)!
    this.sprite.setFlipX(team === 'red');

    this.idleAnimKey = registerIdleAnimations(scene, this.textureKey);
    this.pullAnimKey = registerPullAnimations(scene, this.textureKey);
    this.victoryAnimKey = registerVictoryAnimations(scene, this.textureKey);

    this.sprite.on('animationcomplete', (anim) => {
      if (anim.key === this.pullAnimKey) {
        this.playIdle();
      }
    });

    this.playIdle();
  }

  setAvatar(avatar) {
    const nextKey = ensureCharacterTexture(this.scene, avatar, this.team);
    if (nextKey === this.textureKey) return;
    this.avatar = avatar;
    this.textureKey = nextKey;
    this.sprite.setTexture(nextKey, 0);
    this.idleAnimKey = registerIdleAnimations(this.scene, nextKey);
    this.pullAnimKey = registerPullAnimations(this.scene, nextKey);
    this.victoryAnimKey = registerVictoryAnimations(this.scene, nextKey);
    this.playIdle();
  }

  setPosition(x, y, scale = 1) {
    this.sprite.setPosition(x, y);
    this.sprite.setScale(scale);
    this.shadow.setPosition(x, y + 40 * scale);
    this.shadow.setSize(50 * scale, 12 * scale);
  }

  playIdle() {
    if (this.sprite.anims) {
      this.sprite.play(this.idleAnimKey, true);
    }
  }

  playPull() {
    if (this.sprite.anims) {
      this.sprite.play(this.pullAnimKey, false);
    }
  }

  playVictory() {
    if (this.sprite.anims) {
      this.sprite.play(this.victoryAnimKey, true);
    }
  }

  playDefeat() {
    if (this.sprite.anims) {
      this.sprite.stop();
      this.sprite.setFrame(2);
    }
  }

  setPaused(paused) {
    if (!this.sprite.anims) return;
    if (paused) {
      this.sprite.anims.pause();
    } else {
      this.sprite.anims.resume();
    }
  }

  destroy() {
    this.sprite.destroy();
    this.shadow.destroy();
  }
}
