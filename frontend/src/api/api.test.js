import { describe, expect, it } from 'vitest'
import { readError, readMessage } from './api'

describe('API feedback helpers', () => {
  it('uses the server status and text for HTTP errors', () => {
    expect(readError({
      response: { status: 409, data: 'That team is already assigned' },
    })).toBe('409: That team is already assigned')
  })

  it('reports an unavailable backend for network errors', () => {
    expect(readError(new Error('Network Error')))
      .toBe('Cannot reach the server. Is Spring Boot running?')
  })

  it('keeps server success messages as text', () => {
    expect(readMessage('Leave request saved successfully'))
      .toBe('Leave request saved successfully')
  })
})
