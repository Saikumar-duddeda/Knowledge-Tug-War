import Phaser from 'phaser';
import { registerGameTextures } from '../assets/spriteGenerator';
import { PlayerCharacter } from '../objects/PlayerCharacter';
import { Rope } from '../objects/Rope';
import { CenterMarker } from '../objects/CenterMarker';

export class TugScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TugScene' });
    this.bgGraphics = null;
    this.clouds = [];
    this.rope = null;
    this.centerMarker = null;
    this.blueTeam = [];
    this.redTeam = [];
    this.dustEmitter = null;
    this.labels = {};

    this.currentState = {
      ropePosition: 0,
      winThreshold: 5,
      gameStatus: 'idle',
      isPaused: false,
      winner: null,
      player1Avatar: 'astro',
      player2Avatar: 'dino',
      player1PullCount: 0,
      player2PullCount: 0,
    };

    this.animatedRopePos = 0;
    this.ropeTween = null;
    this.celebrationTimer = null;
  }

  create() {
    const initial = this.game.registry.get('initialMatchState');
    if (initial) {
      this.currentState = { ...this.currentState, ...initial };
      this.animatedRopePos = this.currentState.ropePosition || 0;
    }

    registerGameTextures(this, [
      { avatar: this.currentState.player1Avatar, team: 'blue' },
      { avatar: this.currentState.player2Avatar, team: 'red' },
    ]);

    this.bgGraphics = this.add.graphics();
    this.createClouds();

    const { width, height } = this.scale;
    this.rope = new Rope(this, { x: width / 2, y: height * 0.6, width: width * 0.54 });

    this.blueTeam = [
      new PlayerCharacter(this, {
        x: width * 0.24,
        y: height * 0.56,
        avatar: this.currentState.player1Avatar,
        team: 'blue',
      }),
      new PlayerCharacter(this, {
        x: width * 0.36,
        y: height * 0.58,
        avatar: this.currentState.player1Avatar,
        team: 'blue',
      }),
    ];

    this.redTeam = [
      new PlayerCharacter(this, {
        x: width * 0.64,
        y: height * 0.58,
        avatar: this.currentState.player2Avatar,
        team: 'red',
      }),
      new PlayerCharacter(this, {
        x: width * 0.76,
        y: height * 0.56,
        avatar: this.currentState.player2Avatar,
        team: 'red',
      }),
    ];

    this.centerMarker = new CenterMarker(this, { x: width / 2, y: height * 0.6 });

    this.labels.blueZone = this.add
      .text(0, 0, 'BLUE WIN', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#1D4ED8',
        backgroundColor: '#DBEAFE',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    this.labels.redZone = this.add
      .text(0, 0, 'RED WIN', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#B91C1C',
        backgroundColor: '#FEE2E2',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    this.labels.centerLine = this.add
      .text(0, 0, 'START', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#065F46',
        backgroundColor: '#D1FAE5',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5);

    this.dustEmitter = this.add.particles(0, 0, 'dust-puff', {
      speed: { min: 25, max: 75 },
      angle: { min: 200, max: 340 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.75, end: 0 },
      lifespan: 450,
      emitting: false,
    });

    this.layoutArena(width, height);
    this.scale.on('resize', this.handleResize, this);

    this.events.once('shutdown', this.cleanupScene, this);
    this.events.once('destroy', this.cleanupScene, this);
  }

  createClouds() {
    this.clouds = [
      this.add.ellipse(90, 46, 78, 28, 0xffffff, 0.85),
      this.add.ellipse(260, 32, 92, 30, 0xffffff, 0.8),
      this.add.ellipse(410, 54, 68, 24, 0xffffff, 0.85),
    ];
  }

  update(_time, delta) {
    if (this.currentState.isPaused) return;
    const w = this.scale.width || 480;
    for (let i = 0; i < this.clouds.length; i += 1) {
      const cloud = this.clouds[i];
      cloud.x += (0.012 + i * 0.005) * delta;
      if (cloud.x > w + 60) {
        cloud.x = -60;
      }
    }
  }

  handleResize(gameSize) {
    const width = gameSize.width || this.scale.width;
    const height = gameSize.height || this.scale.height;
    this.layoutArena(width, height);
  }

  getGeometry(width, height) {
    const centerX = width / 2;
    const groundY = height * 0.66;
    const ropeY = height * 0.56;
    const boundaryDist = Math.max(54, width * 0.165);
    const charScale = Phaser.Math.Clamp(Math.min(width / 460, height / 280), 0.55, 1.05);
    const spacing1 = Math.max(46, width * 0.135);
    const spacing2 = Math.max(84, width * 0.255);
    return { centerX, groundY, ropeY, boundaryDist, charScale, spacing1, spacing2 };
  }

  layoutArena(width, height) {
    if (!this.bgGraphics) return;
    const { centerX, groundY, ropeY, boundaryDist, charScale } = this.getGeometry(width, height);
    const threshold = Math.max(1, this.currentState.winThreshold || 5);

    this.bgGraphics.clear();

    // Sky & distant hill band
    this.bgGraphics.fillGradientStyle(0x93c5fd, 0x93c5fd, 0xe0f2fe, 0xe0f2fe, 1);
    this.bgGraphics.fillRect(0, 0, width, groundY);

    // Sun
    this.bgGraphics.fillStyle(0xfde047, 0.95);
    this.bgGraphics.fillCircle(width - 44, 42, Math.max(16, Math.min(26, width * 0.055)));

    // Distant rolling hills
    this.bgGraphics.fillStyle(0x6ee7b7, 0.65);
    this.bgGraphics.fillEllipse(width * 0.2, groundY, width * 0.55, 48);
    this.bgGraphics.fillEllipse(width * 0.8, groundY, width * 0.55, 54);

    // Grass turf
    this.bgGraphics.fillGradientStyle(0x34d399, 0x34d399, 0x059669, 0x059669, 1);
    this.bgGraphics.fillRect(0, groundY, width, height - groundY);

    // Dirt tug pit strip
    this.bgGraphics.fillStyle(0xfde68a, 0.32);
    this.bgGraphics.fillRoundedRect(
      centerX - boundaryDist - 12,
      groundY + 6,
      (boundaryDist + 12) * 2,
      height - groundY - 14,
      10
    );

    // Step tick marks between boundaries
    this.bgGraphics.lineStyle(2, 0xffffff, 0.55);
    for (let step = -threshold + 1; step <= threshold - 1; step += 1) {
      if (step === 0) continue;
      const tx = centerX + (step / threshold) * boundaryDist;
      this.bgGraphics.lineBetween(tx, groundY + 8, tx, groundY + 20);
    }

    // Center Starting Line
    this.bgGraphics.lineStyle(4, 0xffffff, 0.95);
    this.bgGraphics.lineBetween(centerX, groundY - 6, centerX, height - 6);

    // Left Losing Boundary (Player 2 loses / Blue Wins)
    const leftBoundX = centerX - boundaryDist;
    this.bgGraphics.lineStyle(4, 0x2563eb, 0.95);
    this.bgGraphics.lineBetween(leftBoundX, groundY - 10, leftBoundX, height - 6);

    // Right Losing Boundary (Player 1 loses / Red Wins)
    const rightBoundX = centerX + boundaryDist;
    this.bgGraphics.lineStyle(4, 0xdc2626, 0.95);
    this.bgGraphics.lineBetween(rightBoundX, groundY - 10, rightBoundX, height - 6);

    // Update ground zone labels with responsive font sizing for compact mobile canvases
    const labelFontSize = width < 320 ? '9px' : '11px';
    const centerFontSize = width < 320 ? '9px' : '10px';
    this.labels.blueZone.setFontSize(labelFontSize).setPosition(leftBoundX, height - 20);
    this.labels.redZone.setFontSize(labelFontSize).setPosition(rightBoundX, height - 20);
    this.labels.centerLine.setFontSize(centerFontSize).setPosition(centerX, height - 20);

    // Position Clouds proportionally
    this.clouds.forEach((cloud, idx) => {
      cloud.y = Math.max(24, height * (0.12 + idx * 0.04));
    });

    this.applyRigPositions(this.animatedRopePos, width, height, charScale, ropeY, groundY);
  }

  applyRigPositions(ropePosValue, width, height, charScaleOverride, ropeYOverride, groundYOverride) {
    const geom = this.getGeometry(width, height);
    const charScale = charScaleOverride ?? geom.charScale;
    const ropeY = ropeYOverride ?? geom.ropeY;
    const groundY = groundYOverride ?? geom.groundY;
    const threshold = Math.max(1, this.currentState.winThreshold || 5);

    const rigOffsetX = (ropePosValue / threshold) * geom.boundaryDist;
    const rigCenterX = geom.centerX + rigOffsetX;
    const charCenterY = groundY - 32 * charScale;

    if (this.rope) {
      const ropeWidth = (geom.spacing2 + 24) * 2;
      this.rope.setLayout(rigCenterX, ropeY, ropeWidth);
    }

    if (this.centerMarker) {
      this.centerMarker.setPosition(rigCenterX, ropeY);
    }

    if (this.blueTeam.length === 2) {
      this.blueTeam[0].setPosition(rigCenterX - geom.spacing2, charCenterY, charScale);
      this.blueTeam[1].setPosition(rigCenterX - geom.spacing1, charCenterY + 3, charScale);
    }

    if (this.redTeam.length === 2) {
      this.redTeam[0].setPosition(rigCenterX + geom.spacing1, charCenterY + 3, charScale);
      this.redTeam[1].setPosition(rigCenterX + geom.spacing2, charCenterY, charScale);
    }
  }

  applyGameState(nextState) {
    const prev = this.currentState;
    this.currentState = { ...this.currentState, ...nextState };

    if (nextState.player1Avatar && nextState.player1Avatar !== prev.player1Avatar) {
      this.blueTeam.forEach((c) => c.setAvatar(nextState.player1Avatar));
    }
    if (nextState.player2Avatar && nextState.player2Avatar !== prev.player2Avatar) {
      this.redTeam.forEach((c) => c.setAvatar(nextState.player2Avatar));
    }

    // Pause / Resume animations & tweens
    if (nextState.isPaused !== prev.isPaused) {
      const paused = Boolean(nextState.isPaused);
      this.blueTeam.forEach((c) => c.setPaused(paused));
      this.redTeam.forEach((c) => c.setPaused(paused));
      if (this.ropeTween) {
        if (paused) this.ropeTween.pause();
        else this.ropeTween.resume();
      }
    }

    // Pull animations when a player's pull count rises
    if (nextState.player1PullCount > prev.player1PullCount) {
      this.blueTeam.forEach((c) => c.playPull());
      this.emitPullDust('player1');
      if (this.centerMarker) this.centerMarker.pulse();
    }
    if (nextState.player2PullCount > prev.player2PullCount) {
      this.redTeam.forEach((c) => c.playPull());
      this.emitPullDust('player2');
      if (this.centerMarker) this.centerMarker.pulse();
    }

    // Smooth rope movement toward authoritative Redux ropePosition
    if (nextState.ropePosition !== prev.ropePosition || nextState.winThreshold !== prev.winThreshold) {
      this.tweenRopeTo(nextState.ropePosition);
    }

    // Match completion victory/defeat animations
    if (nextState.gameStatus === 'completed' && prev.gameStatus !== 'completed') {
      this.handleVictoryState(nextState.winner);
    } else if (nextState.gameStatus !== 'completed' && prev.gameStatus === 'completed') {
      this.blueTeam.forEach((c) => c.playIdle());
      this.redTeam.forEach((c) => c.playIdle());
    }
  }

  tweenRopeTo(targetRopePos) {
    if (this.ropeTween) {
      this.ropeTween.stop();
    }
    const startObj = { val: this.animatedRopePos };
    this.ropeTween = this.tweens.add({
      targets: startObj,
      val: targetRopePos,
      duration: 380,
      ease: 'Back.easeOut',
      onUpdate: () => {
        this.animatedRopePos = startObj.val;
        this.applyRigPositions(this.animatedRopePos, this.scale.width, this.scale.height);
      },
    });
  }

  emitPullDust(playerKey) {
    if (!this.dustEmitter) return;
    const team = playerKey === 'player1' ? this.blueTeam : this.redTeam;
    team.forEach((c) => {
      this.dustEmitter.emitParticleAt(c.shadow.x, c.shadow.y, 5);
    });
  }

  handleVictoryState(winner) {
    if (winner === 'player1') {
      this.blueTeam.forEach((c) => c.playVictory());
      this.redTeam.forEach((c) => c.playDefeat());
    } else if (winner === 'player2') {
      this.redTeam.forEach((c) => c.playVictory());
      this.blueTeam.forEach((c) => c.playDefeat());
    } else {
      this.blueTeam.forEach((c) => c.playIdle());
      this.redTeam.forEach((c) => c.playIdle());
    }
  }

  cleanupScene() {
    this.scale.off('resize', this.handleResize, this);
    if (this.ropeTween) this.ropeTween.stop();
    if (this.rope) this.rope.destroy();
    if (this.centerMarker) this.centerMarker.destroy();
    this.blueTeam.forEach((c) => c.destroy());
    this.redTeam.forEach((c) => c.destroy());
    this.blueTeam = [];
    this.redTeam = [];
  }
}
