import { expect, it } from 'vitest'
import { ensureStyles } from '../../src/gateway/client/styles.ts'

it('keeps the gateway records host tabs intact and scrolls only their narrow filter row', () => {
  // The host primitive is runtime-injected. Model its tablist and an adjacent
  // range control; JSDOM can match selectors, but cannot measure wrapped rows.
  const fixture = document.createElement('section')
  const control = `<div role="tablist">
    <span aria-hidden="true"></span>
    <button role="tab" aria-selected="true" tabindex="0">全部</button>
    <button role="tab" aria-selected="false" tabindex="-1">异常</button>
    <button role="tab" aria-selected="false" tabindex="-1">未知占位符</button>
    <button role="tab" aria-selected="false" tabindex="-1">外带风险</button>
    <button role="tab" aria-selected="false" tabindex="-1">脱敏失败</button>
  </div>`
  fixture.innerHTML = `${control}<div class="pgw-recs__head"><div class="pgw-recs__controls">${control}</div></div>`
  document.body.append(fixture)
  ensureStyles()
  const style = document.querySelector<HTMLStyleElement>('#dsh-glassgate-styles')!

  try {
    const rules = Array.from(style.sheet!.cssRules)
    const compact = rules.find((rule): rule is CSSContainerRule =>
      rule instanceof CSSContainerRule && rule.conditionText === 'pgw-records (max-width: 430px)')
    expect(compact, 'records rules at 430px of available width').toBeDefined()
    const matches = (node: Element, source: readonly CSSRule[]) => source
      .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule && node.matches(rule.selectorText))
    const readStyles = (node: Element, source: readonly CSSRule[], ...properties: string[]) => Object.fromEntries(
      properties.map((property) => [property, matches(node, source).at(-1)?.style.getPropertyValue(property) ?? '']),
    )
    const compactRules = Array.from(compact!.cssRules)
    const head = fixture.querySelector('.pgw-recs__head')!
    const controls = head.firstElementChild!
    const tablist = controls.firstElementChild!
    const indicator = tablist.firstElementChild!
    const active = tablist.querySelector<HTMLButtonElement>('[aria-selected=true]')!
    const inactive = tablist.querySelector('[aria-selected=false]')!

    expect(readStyles(head, rules, 'container-name', 'container-type')).toEqual({ 'container-name': 'pgw-records', 'container-type': 'inline-size' })
    expect(readStyles(controls, compactRules, 'min-width', 'max-width', 'overflow-x')).toEqual({
      'min-width': '0px',
      'max-width': '100%',
      'overflow-x': 'auto',
    })
    expect(readStyles(tablist, compactRules, 'display', 'flex-wrap', 'grid-template-columns', 'grid-auto-flow', 'min-width')).toEqual({
      display: '',
      'flex-wrap': '',
      'grid-template-columns': '',
      'grid-auto-flow': '',
      'min-width': 'max-content',
    })
    expect(readStyles(indicator, compactRules, 'display')).toEqual({ display: '' })
    expect(readStyles(active, compactRules, 'background', 'box-shadow', 'font-size', 'line-height', 'padding-inline', 'min-height', 'outline')).toEqual({
      background: '',
      'box-shadow': '',
      'font-size': '',
      'line-height': '',
      'padding-inline': '',
      'min-height': '',
      outline: '',
    })
    expect(readStyles(inactive, compactRules, 'background', 'font-size', 'line-height', 'padding-inline', 'min-height', 'outline')).toEqual({
      background: '',
      'font-size': '',
      'line-height': '',
      'padding-inline': '',
      'min-height': '',
      outline: '',
    })
    const range = fixture.firstElementChild!
    for (const element of [range, ...range.querySelectorAll('*')]) expect(matches(element, compactRules)).toHaveLength(0)

    active.focus()
    expect(document.activeElement).toBe(active)
    for (const rule of compactRules) {
      if (rule instanceof CSSStyleRule) {
        // Selection styling must not replace the host's keyboard focus ring.
        expect(Array.from(rule.style).some((property) => property === 'all' || property.startsWith('outline') || property.startsWith('font'))).toBe(false)
      }
    }
  } finally {
    fixture.remove()
    style.remove()
  }
})
