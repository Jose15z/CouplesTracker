import { useSyncExternalStore } from 'react'

/** Device sounds: synthesised, short, and off until the person turns them on. */
const KEY = 'ct.sound'
const listeners = new Set<() => void>()
let ctx: AudioContext | null = null

export function soundEnabled(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function setSoundEnabled(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? '1' : '0')
  } catch {
    // ignore
  }
  listeners.forEach((l) => l())
  if (on) play('key')
}

export function useSoundEnabled() {
  return useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, soundEnabled)
}

const SOUNDS = {
  key: [[520, 0, 0.05]],
  scan: [[380, 0, 0.09], [570, 0.09, 0.09], [760, 0.18, 0.12]],
  unlock: [[523, 0, 0.12], [659, 0.11, 0.12], [784, 0.22, 0.12], [1047, 0.33, 0.28]],
} as const

export function play(name: keyof typeof SOUNDS) {
  if (!soundEnabled() || typeof AudioContext === 'undefined') return
  ctx ??= new AudioContext()
  const audio = ctx
  void audio.resume()
  for (const [freq, at, length] of SOUNDS[name]) {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    const start = audio.currentTime + at
    osc.type = 'triangle'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    osc.connect(gain).connect(audio.destination)
    osc.start(start)
    osc.stop(start + length + 0.02)
  }
}
