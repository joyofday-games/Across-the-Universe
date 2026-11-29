/**
 * ИГРА: «Сквозь вселенную» (HTML5 Canvas 2D космический шутер)
 * МОДУЛЬ: js/audio.js
 * НАЗНАЧЕНИЕ: Программный звуковой движок (ZzFX).
 */

export const GAME_SOUNDS = {
  click:             [0.45, 0.04, 520, 0.008, 0.015, 0.04, 0, 0.8, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0, 0],
  laser:             [0.1, 0.05, 620, 0.005, 0.02, 0.06, 1, 1.5, -18, 0, 0, 0, 0, 0.1],

  // Звуки попадания пули (когда цель ещё не уничтожена)
  hitAsteroid:       [0.35, 0.08, 190, 0.002, 0.015, 0.045, 4, 1.6, -12, 0, 0, 0, 0, 0.6],
  hitEnemy:          [0.4, 0.05, 280, 0.002, 0.02, 0.055, 2, 1.4, -16],
  hitBase:           [0.5, 0.04, 145, 0.005, 0.03, 0.09, 3, 1.8, -8, 0, 0, 0, 0, 0.3],

  // Раздельные звуки взрывов
  explosionAsteroid: [0.75, 0.08, 165, 0.005, 0.04, 0.17, 4, 2.2, -7, 0, 0, 0, 0, 1.5, 0, 0.28],
  explosionEnemy:    [0.95, 0.05, 110, 0.01, 0.09, 0.32, 4, 1.5, -3, 0, 0, 0, 0, 1.1, 0, 0.14],
  explosionBig:      [1.25, 0.05, 85, 0.02, 0.18, 0.55, 4, 2.2, -2, 0, 0, 0, 0, 1.6, 0, 0.35],
  explosionFinal:    [1.35, 0.08, 68, 0.02, 0.25, 0.65, 4, 2.4, -1.5, 0, 0, 0, 0, 1.9, 0, 0.42],


  // События и интерфейс
  fuel:              [0.65, 0, 340, 0.01, 0.06, 0.18, 2, 1.1, 14, 0, 180, 0.06],
  upgrade:           [0.45, 0, 987, 0.005, 0.04, 0.14, 1, 1.2, 0, 0, 330, 0.05],
  damage:            [1.0, 0.05, 160, 0.005, 0.05, 0.18, 3, 2.0, -14, 0, 0, 0, 0, 0.8],
  crash:             [1.25, 0.08, 92, 0.01, 0.12, 0.34, 4, 2.3, -6, 0, 0, 0, 0, 1.4, 0, 0.3],

  victory:           new Array(0.75, 0, 523, 0.01, 0.08, 0.25, 1, 1.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8)

};

export const SOUND_TEST_LIST = [
  { key: 'click',             label: 'Клик по кнопке меню' },
  { key: 'laser',             label: 'Выстрел лазера' },
  { key: 'hitAsteroid',       label: 'Попадание по метеориту' },
  { key: 'hitEnemy',          label: 'Попадание по вражескому кораблю' },
  { key: 'hitBase',           label: 'Попадание по вражеской базе' },
  { key: 'explosionAsteroid', label: 'Разрушение метеорита (любого)' },
  { key: 'explosionEnemy',    label: 'Взрыв вражеского корабля' },
  { key: 'explosionBig',      label: 'Взрыв Космической базы / корабля' },
  { key: 'explosionFinal',    label: 'Взрыв 5-й финальной базы («Левиафан»)' },
  { key: 'fuel',              label: 'Пополнение топлива' },
  { key: 'upgrade',           label: 'Покупка улучшения в Ангаре' },
  { key: 'damage',            label: 'Получение урона кораблём' },
  { key: 'victory',           label: 'Победа над 5-й базой' }
];

export class AudioManager {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = localStorage.getItem('ttu_sfx_enabled') !== 'false';
    this.musicEnabled = localStorage.getItem('ttu_music_enabled') !== 'false';
    this.isFlightActive = false;

    this.bgm = new Audio('assets/audio/foxsynergy.mp3');
    this.bgm.loop = true;
    this.bgm.volume = 0.35;
  }


  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleSfx() {
    this.unlock();
    this.sfxEnabled = !this.sfxEnabled;
    localStorage.setItem('ttu_sfx_enabled', String(this.sfxEnabled));
    if (this.sfxEnabled) {
      this.playClick();
    }
    return this.sfxEnabled;
  }

  playZzfx(params, ignoreMute = false) {
    if (!this.sfxEnabled && !ignoreMute) return;
    this.unlock();
    if (!this.ctx || !params) return;

    const runSynthesis = () => {
      const [
        volume = 1, randomness = 0.05, frequency = 220, attack = 0, sustain = 0,
        release = 0.1, shape = 0, shapeCurve = 1, slide = 0, deltaSlide = 0,
        pitchJump = 0, pitchJumpTime = 0, repeatTime = 0, noise = 0, modulation = 0,
        bitCrush = 0, delay = 0, sustainVolume = 1, decay = 0, tremolo = 0
      ] = params;

      const sampleRate = this.ctx.sampleRate;
      const startFreq = frequency * (1 + randomness * (Math.random() * 2 - 1));
      let freq = startFreq * (Math.PI * 2) / sampleRate;
      let slideStep = slide * 500 * (Math.PI * 2) / (sampleRate * sampleRate);
      const deltaSlideStep = deltaSlide * 500 * (Math.PI * 2) / Math.pow(sampleRate, 3);
      const jumpFreq = pitchJump * (Math.PI * 2) / sampleRate;

      const attackSamples = Math.max(1, Math.floor(attack * sampleRate));
      const decaySamples = Math.floor(decay * sampleRate);
      const sustainSamples = Math.floor(sustain * sampleRate);
      const releaseSamples = Math.max(1, Math.floor(release * sampleRate));
      const delaySamples = Math.floor(delay * sampleRate);
      const jumpSample = Math.floor(pitchJumpTime * sampleRate);
      const repeatSamples = Math.floor(repeatTime * sampleRate);

      const totalSamples = attackSamples + decaySamples + sustainSamples + releaseSamples + delaySamples;
      const buffer = this.ctx.createBuffer(1, totalSamples, sampleRate);
      const data = buffer.getChannelData(0);

      let phase = 0;
      let modPhase = 0;
      let noiseSeed = 0;
      let crushSample = 0;
      let jumped = false;

      for (let i = 0; i < totalSamples; i++) {
        if (repeatSamples > 0 && i > 0 && i % repeatSamples === 0) {
          freq = startFreq * (Math.PI * 2) / sampleRate;
          jumped = false;
        }

        if (!jumped && jumpSample > 0 && i >= jumpSample) {
          freq += jumpFreq;
          jumped = true;
        }

        freq += slideStep;
        slideStep += deltaSlideStep;

        const modOffset = modulation ? Math.sin(modPhase) * modulation * 0.05 : 0;
        modPhase += (Math.PI * 2 * 30) / sampleRate;
        phase += freq + modOffset;

        let sample = 0;
        const normPhase = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

        if (shape === 0) {
          sample = Math.sin(phase);
        } else if (shape === 1) {
          sample = normPhase < Math.PI ? 1 : -1;
        } else if (shape === 2) {
          sample = 1 - (2 * normPhase) / (Math.PI * 2);
        } else if (shape === 3) {
          sample = Math.abs((2 * normPhase) / Math.PI - 2) - 1;
        } else {
          if (i % Math.max(1, Math.floor(1 + bitCrush * 16)) === 0) {
            noiseSeed = Math.random() * 2 - 1;
          }
          sample = noiseSeed;
        }

        if (noise > 0 && shape !== 4) {
          if (i % Math.max(1, Math.floor(1 + bitCrush * 12)) === 0) {
            noiseSeed = Math.random() * 2 - 1;
          }
          sample = sample * (1 - noise * 0.4) + noiseSeed * (noise * 0.4);
        }

        sample = Math.sign(sample) * Math.pow(Math.abs(sample), shapeCurve);

        let env = 1;
        if (i < attackSamples) {
          env = i / attackSamples;
        } else if (i < attackSamples + decaySamples) {
          env = 1 - ((i - attackSamples) / decaySamples) * (1 - sustainVolume);
        } else if (i < attackSamples + decaySamples + sustainSamples) {
          env = sustainVolume;
        } else {
          const relPos = (i - attackSamples - decaySamples - sustainSamples) / releaseSamples;
          env = sustainVolume * Math.max(0, 1 - relPos);
        }

        if (tremolo > 0) {
          env *= 1 - tremolo * 0.5 * (1 + Math.sin((i / sampleRate) * Math.PI * 20));
        }

        const crushStep = Math.max(1, Math.floor(bitCrush * 20));
        if (i % crushStep === 0) {
          crushSample = sample * env * volume * 0.25;
        }

        data[i] = crushSample;
      }

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.ctx.destination);
      source.start();
    };

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(runSynthesis).catch(() => {});
    } else {
      runSynthesis();
    }
  }

  playByKey(key, ignoreMute = false) {
    if (key === 'explosionFinal') {
      this.playExplosionFinal(ignoreMute);
      return;
    }
    if (key === 'victory') {
      this.playVictory(ignoreMute);
      return;
    }
    this.playZzfx(GAME_SOUNDS[key], ignoreMute);
  }



  playClick() { this.playByKey('click'); }
  playLaser() { this.playByKey('laser'); }
  playHitAsteroid() { this.playByKey('hitAsteroid'); }
  playHitEnemy() { this.playByKey('hitEnemy'); }
  playHitBase() { this.playByKey('hitBase'); }
  playExplosionAsteroid() { this.playByKey('explosionAsteroid'); }
  playExplosionEnemy() { this.playByKey('explosionEnemy'); }

    playExplosionBig() { this.playByKey('explosionBig'); }
  playExplosionFinal(ignoreMute = false) {
    this.playZzfx(GAME_SOUNDS.explosionEnemy, ignoreMute);
    setTimeout(() => this.playZzfx(GAME_SOUNDS.explosionBig, ignoreMute), 160);
    setTimeout(() => this.playZzfx(GAME_SOUNDS.explosionEnemy, ignoreMute), 340);
    setTimeout(() => this.playZzfx(GAME_SOUNDS.explosionFinal, ignoreMute), 520);
  }

  
  playFuel() { this.playByKey('fuel'); }
  playUpgrade() { this.playByKey('upgrade'); }
  playHit() { this.playByKey('damage'); }
  playCrash() { this.playByKey('crash'); }


  playVictory(ignoreMute = false) {
    const base = GAME_SOUNDS.victory;
    const notes = new Array(523, 659, 784, 1046);
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        const noteParams = base.slice();
        noteParams[2] = freq;
        if (idx === 3) noteParams[5] = 0.55;
        this.playZzfx(noteParams, ignoreMute);
      }, idx * 130);
    });
  }
 


  toggleMusic() {
    this.unlock();
    this.musicEnabled = !this.musicEnabled;
    localStorage.setItem('ttu_music_enabled', String(this.musicEnabled));
    this.playClick();

    if (this.musicEnabled && this.isFlightActive && !document.hidden) {
      this.bgm.play().catch(() => {});
    } else {
      this.bgm.pause();
    }
    return this.musicEnabled;
  }

  startMusic() {
    this.isFlightActive = true;
    if (this.musicEnabled && !document.hidden) {
      this.bgm.play().catch(() => {});
    }
  }

  stopMusic() {
    this.isFlightActive = false;
    this.bgm.pause();
    this.bgm.currentTime = 0;
  }

  handleVisibilityChange() {
    if (document.hidden) {
      this.bgm.pause();
    } else if (this.musicEnabled && this.isFlightActive) {
      this.bgm.play().catch(() => {});
    }
  }
}
