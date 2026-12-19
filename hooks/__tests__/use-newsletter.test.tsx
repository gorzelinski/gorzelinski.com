import { act, renderHook, waitFor } from '@testing-library/react'
import { startTransition } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useNewsletter } from '../use-newsletter'

const FORM_URL_EN = 'https://app.convertkit.com/forms/3106682/subscriptions'
const FORM_URL_PL = 'https://app.convertkit.com/forms/3084916/subscriptions'
const CONFIRMATION_URL = 'https://example.com/confirm'

function createFormData(entries: Record<string, string> = {}) {
  const formData = new FormData()
  for (const [key, value] of Object.entries(entries)) {
    formData.append(key, value)
  }
  return formData
}

describe('useNewsletter', () => {
  let mockFetch: ReturnType<typeof vi.fn>

  beforeEach(() => {
    mockFetch = vi.fn()
    vi.stubGlobal('fetch', mockFetch)
  })

  afterEach(() => {
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  it('initializes with idle state', () => {
    const { result } = renderHook(() => useNewsletter('en'))

    expect(result.current.state).toEqual({ status: 'idle' })
    expect(result.current.isPending).toBe(false)
  })

  it('returns a formAction function', () => {
    const { result } = renderHook(() => useNewsletter('en'))

    expect(typeof result.current.formAction).toBe('function')
  })

  it('handles successful form submission', async () => {
    const mockResponse = {
      json: vi.fn().mockResolvedValue({ status: 'success' })
    }
    mockFetch.mockResolvedValue(mockResponse)

    const { result } = renderHook(() => useNewsletter('en'))

    const formData = createFormData({ email_address: 'test@example.com' })

    await act(async () => {
      startTransition(() => result.current.formAction(formData))
    })

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'success' })
    })

    expect(mockFetch).toHaveBeenCalledWith(FORM_URL_EN, {
      method: 'post',
      body: expect.any(FormData),
      headers: {
        accept: 'application/json'
      }
    })
  })

  it('handles quarantined status with confirmation URL', async () => {
    const mockResponse = {
      json: vi.fn().mockResolvedValue({
        status: 'quarantined',
        url: CONFIRMATION_URL
      })
    }
    mockFetch.mockResolvedValue(mockResponse)

    const { result } = renderHook(() => useNewsletter('en'))

    const formData = createFormData({ email_address: 'test@example.com' })

    await act(async () => {
      startTransition(() => result.current.formAction(formData))
    })

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'quarantined',
        url: CONFIRMATION_URL
      })
    })
  })

  it('handles error status', async () => {
    const mockResponse = {
      json: vi.fn().mockResolvedValue({ status: 'error' })
    }
    mockFetch.mockResolvedValue(mockResponse)

    const { result } = renderHook(() => useNewsletter('en'))

    const formData = createFormData({ email_address: 'test@example.com' })

    await act(async () => {
      startTransition(() => result.current.formAction(formData))
    })

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'error' })
    })
  })

  it('handles network errors', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'))

    const { result } = renderHook(() => useNewsletter('en'))

    const formData = createFormData({ email_address: 'test@example.com' })

    await act(async () => {
      startTransition(() => result.current.formAction(formData))
    })

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'error' })
    })
  })

  it('uses correct form URL for Polish language', async () => {
    const mockResponse = {
      json: vi.fn().mockResolvedValue({ status: 'success' })
    }
    mockFetch.mockResolvedValue(mockResponse)

    const { result } = renderHook(() => useNewsletter('pl'))

    const formData = createFormData({ email_address: 'test@example.com' })

    await act(async () => {
      startTransition(() => result.current.formAction(formData))
    })

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(FORM_URL_PL, {
        method: 'post',
        body: expect.any(FormData),
        headers: {
          accept: 'application/json'
        }
      })
    })
  })

  it('handles unknown response status', async () => {
    const mockResponse = {
      json: vi.fn().mockResolvedValue({ status: 'unknown' })
    }
    mockFetch.mockResolvedValue(mockResponse)

    const { result } = renderHook(() => useNewsletter('en'))

    const formData = createFormData({ email_address: 'test@example.com' })

    await act(async () => {
      startTransition(() => result.current.formAction(formData))
    })

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'error' })
    })
  })

  it('handles JSON parsing errors', async () => {
    const mockResponse = {
      json: vi.fn().mockRejectedValue(new Error('Invalid JSON'))
    }
    mockFetch.mockResolvedValue(mockResponse)

    const { result } = renderHook(() => useNewsletter('en'))

    const formData = createFormData({ email_address: 'test@example.com' })

    await act(async () => {
      startTransition(() => result.current.formAction(formData))
    })

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'error' })
    })
  })

  it('submits form data correctly', async () => {
    const mockResponse = {
      json: vi.fn().mockResolvedValue({ status: 'success' })
    }
    mockFetch.mockResolvedValue(mockResponse)

    const { result } = renderHook(() => useNewsletter('en'))

    const formData = createFormData({
      email_address: 'test@example.com'
    })

    await act(async () => {
      startTransition(() => result.current.formAction(formData))
    })

    await waitFor(() => {
      const submittedBody = mockFetch.mock.calls[0][1].body as FormData
      expect(submittedBody.get('email_address')).toBe('test@example.com')
    })
  })

  it('is pending while the subscription request is in flight', async () => {
    let resolveFetch!: (value: {
      json: () => Promise<{ status: string }>
    }) => void
    mockFetch.mockReturnValue(
      new Promise((resolve) => {
        resolveFetch = resolve
      })
    )

    const { result } = renderHook(() => useNewsletter('en'))

    act(() => {
      startTransition(() => result.current.formAction(createFormData()))
    })
    expect(result.current.isPending).toBe(true)

    await act(async () => {
      resolveFetch({ json: async () => ({ status: 'success' }) })
    })

    expect(result.current.isPending).toBe(false)
    expect(result.current.state).toEqual({ status: 'success' })
  })
})
