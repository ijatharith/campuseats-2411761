// Adds matchers such as toBeInTheDocument() and toBeDisabled() to expect().
import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// After every test: remove what it rendered and forget anything it saved.
afterEach(() => {
  cleanup()
  localStorage.clear()
})
