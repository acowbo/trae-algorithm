import { Howl } from 'howler'
import * as Tone from 'tone'

export class AudioManager {
  private sounds: Map<string, Howl>
  private bgm: Tone.Player | null = null
  private isMuted: boolean = false
  private volume: number = 0.5

  constructor() {
    this.sounds = new Map()
    this.initSounds()
    this.initBGM()
  }

  private initSounds() {
    // 碰撞音效
    this.sounds.set('brick-hit', new Howl({
      src: ['/sounds/brick-hit.mp3'],
      volume: 0.3
    }))

    this.sounds.set('paddle-hit', new Howl({
      src: ['/sounds/paddle-hit.mp3'],
      volume: 0.4
    }))

    this.sounds.set('wall-hit', new Howl({
      src: ['/sounds/wall-hit.mp3'],
      volume: 0.2
    }))

    this.sounds.set('lose-life', new Howl({
      src: ['/sounds/lose-life.mp3'],
      volume: 0.6
    }))

    this.sounds.set('level-complete', new Howl({
      src: ['/sounds/level-complete.mp3'],
      volume: 0.7
    }))

    this.sounds.set('game-over', new Howl({
      src: ['/sounds/game-over.mp3'],
      volume: 0.8
    }))

    this.sounds.set('game-won', new Howl({
      src: ['/sounds/game-won.mp3'],
      volume: 0.9
    }))
  }

  private async initBGM() {
    try {
      await Tone.start()
      this.bgm = new Tone.Player({
        url: '/music/bgm.mp3',
        loop: true,
        volume: 0.3
      }).toDestination()
    } catch (error) {
      console.error('Failed to initialize BGM:', error)
    }
  }

  playSound(key: string) {
    if (this.isMuted) return
    const sound = this.sounds.get(key)
    if (sound) {
      sound.play()
    }
  }

  async playBGM() {
    if (this.isMuted || !this.bgm) return
    try {
      await Tone.start()
      this.bgm.start()
    } catch (error) {
      console.error('Failed to play BGM:', error)
    }
  }

  stopBGM() {
    if (this.bgm) {
      this.bgm.stop()
    }
  }

  setMuted(muted: boolean) {
    this.isMuted = muted
    Howler.mute(muted)
    if (this.bgm) {
      this.bgm.mute = muted
    }
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume))
    Howler.volume(this.volume)
    if (this.bgm) {
      this.bgm.volume.value = this.volume * 0.3
    }
  }

  getMuted(): boolean {
    return this.isMuted
  }

  getVolume(): number {
    return this.volume
  }
}

export const audioManager = new AudioManager()