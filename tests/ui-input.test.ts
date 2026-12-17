import { afterEach, describe, expect, it, vi } from 'vitest'
import { Ui } from '../src/ui/ui'

afterEach(() => vi.unstubAllGlobals())
describe('menu confirmation', () => {
  it('confirms the new focus when direction and confirm arrive together', () => {
    const previous = { click: vi.fn() }
    const next = { click: vi.fn() }
    const document = { activeElement: previous }
    vi.stubGlobal('document', document)
    const ui = Object.assign(Object.create(Ui.prototype), {
      screen: 'settings', lastMethod: 'gamepad', navRepeat: 0,
      input: { method: 'gamepad', move: { x: 0, y: -1 }, consume: (action: string) => action === 'confirm' },
      moveFocus: () => { document.activeElement = next },
    }) as Ui
    ui.frame(1 / 60)
    expect(previous.click).not.toHaveBeenCalled()
    expect(next.click).toHaveBeenCalledOnce()
  })
})

describe('opening briefing', () => {
  it('advances three dialogue beats before opening the title screen', () => {
    const renderBriefing = vi.fn()
    const show = vi.fn(function (this: { screen: string }, screen: string) { this.screen = screen })
    const audio = { unlock: vi.fn(), play: vi.fn() }
    const ui = Object.assign(Object.create(Ui.prototype), {
      screen: 'briefing', briefingBeat: 0, renderBriefing, show, audio,
    }) as Ui
    const advance = (ui as unknown as { advanceBriefing(): void }).advanceBriefing.bind(ui)

    advance()
    expect((ui as unknown as { briefingBeat: number }).briefingBeat).toBe(1)
    expect(renderBriefing).toHaveBeenCalledOnce()
    advance()
    expect((ui as unknown as { briefingBeat: number }).briefingBeat).toBe(2)
    advance()
    expect(show).toHaveBeenCalledWith('title')
    expect(ui.screen).toBe('title')
    expect(audio.play).toHaveBeenCalledTimes(3)
  })
})
