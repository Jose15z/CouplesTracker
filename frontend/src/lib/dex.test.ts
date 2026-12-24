import { describe, expect, it } from 'vitest'
import { completeness, dexNumber, dexOrder, entryStats, SEALS, sealProgress, sealUnlocked } from './dex'
import type { CheckIn, Partner, Progress } from './types'
import es from '../i18n/es.json'
import en from '../i18n/en.json'

const partner = (over: Partial<Partner>): Partner => ({
  id: 'a', name: 'A', nickname: null, notes: null, avatarEmoji: null, birthDate: null, age: null, weightKg: null,
  linked: false, linkedUsername: null, deleted: false, relationship: null, createdAt: '2026-01-01T00:00:00Z', ...over,
})
const checkIn = (over: Partial<CheckIn>): CheckIn => ({
  id: 'c', partnerId: 'a', mine: true, mood: 'CALM', energyLevel: 4, stressLevel: 2, affectionLevel: null,
  relationshipSatisfaction: null, note: null, date: '2026-03-01', ...over,
})
const progress: Progress = {
  currentStreak: 0, longestStreak: 7, checkInDays: 12, checkedInToday: false, recentDays: [], answers: 5,
  plans: 0, milestones: 0, encounters: 0, linkedPartners: 0, longestTogetherDays: 0,
}

describe('dex', () => {
  it('numbers entries by registration order', () => {
    const list = [partner({ id: 'b', createdAt: '2026-02-01T00:00:00Z' }), partner({})]
    expect(dexOrder(list).map((p) => p.id)).toEqual(['a', 'b'])
    expect(dexNumber(0)).toBe('001')
  })

  it('measures how complete an entry is', () => {
    expect(completeness(partner({}))).toBe(0)
    expect(completeness(partner({ nickname: 'x', notes: 'y', linked: true }))).toBe(50)
  })

  it('averages only my check-ins and leaves unknown stats empty', () => {
    const stats = entryStats([checkIn({}), checkIn({ energyLevel: 2 }), checkIn({ mine: false, energyLevel: 1 })], new Date(2026, 2, 2))
    const value = (key: string) => stats.find((s) => s.key === key)!.value
    expect(value('energy')).toBe(3)
    expect(value('calm')).toBe(4)
    expect(value('affection')).toBeNull()
    expect(entryStats([], new Date()).every((s) => s.value === null)).toBe(true)
  })

  it('unlocks seals from real counters', () => {
    const find = (id: string) => SEALS.find((s) => s.id === id)!
    expect(sealUnlocked(find('longestStreak-7'), progress)).toBe(true)
    expect(sealUnlocked(find('answers-10'), progress)).toBe(false)
    expect(sealProgress(find('answers-10'), progress)).toBe(0.5)
  })

  it('has a translated question for every index the backend can send', () => {
    expect(Object.keys(es.question.items)).toEqual(Array.from({ length: 60 }, (_, i) => String(i)))
    expect(Object.keys(en.question.items)).toHaveLength(60)
    for (const s of SEALS) {
      expect(es.seal.names).toHaveProperty(s.id)
      expect(en.seal.names).toHaveProperty(s.id)
    }
  })
})
