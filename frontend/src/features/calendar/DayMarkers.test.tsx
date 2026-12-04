import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EncounterMarker, OvulationMarker } from './DayMarkers'

describe('day markers', () => {
  it('announces an encounter with its title and an icon, not an emoji', () => {
    render(<EncounterMarker title="Encuentro" />)
    const marker = screen.getByRole('img', { name: 'Encuentro' })
    expect(marker.querySelector('svg')).not.toBeNull()
    expect(marker.textContent).toBe('')
  })

  it('announces ovulation with its title', () => {
    render(<OvulationMarker title="Ovulación" />)
    expect(screen.getByRole('img', { name: 'Ovulación' }).querySelector('svg')).not.toBeNull()
  })

  it('is decorative without a title', () => {
    const { container } = render(<EncounterMarker />)
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
  })
})
