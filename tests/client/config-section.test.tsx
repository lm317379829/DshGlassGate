import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { ConfigSection } from '../../src/gateway/client/ConfigSection.ts'
import type { ClientCtx } from '../../src/gateway/client/rpc.ts'
import type { FieldOp, RowForm } from '../../src/gateway/client/useGatewayConfig.ts'

afterEach(cleanup)

const t = (key: string): string => key

function ctx(): ClientCtx {
  return {
    get: () => undefined,
    effect: () => undefined,
    slots: { inject: () => undefined, register: () => undefined },
    locale: { register: () => undefined, bind: () => t },
  } as unknown as ClientCtx
}

function formWith(value: Record<string, unknown>, status: string): RowForm {
  return {
    state: { status, value, revision: 1, writable: false },
    mutate: async (_ops: readonly FieldOp[]) => false,
  }
}

it('does not show defaults from a pending bundle form', () => {
  render(<ConfigSection ctx={ctx()} t={t as never} form={formWith({ restoreLog: true }, 'loading')} />)

  expect(screen.getByRole('status').textContent).toBe('cfg.loading')
  expect(screen.queryByText('cfg.f.restoreLog')).toBeNull()
})

it('shows values from a ready but read-only bundle form', () => {
  const { container } = render(<ConfigSection ctx={ctx()} t={t as never} form={formWith({ enabled: false }, 'ready')} />)

  expect(screen.getByText('cfg.f.enabled')).toBeTruthy()
  const field = container.querySelector('button[label="cfg.f.enabled"]') as HTMLButtonElement | null
  expect(field?.disabled).toBe(true)
})
