import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import RouteScrollFocus from './RouteScrollFocus.jsx'

function GoButton({ to }) {
  const navigate = useNavigate()
  return <button onClick={() => navigate(to)}>go</button>
}

function Page({ title }) {
  return (
    <main id="main">
      <h1>{title}</h1>
    </main>
  )
}

describe('RouteScrollFocus', () => {
  it('scrolls to top and focuses the page h1 on navigation', async () => {
    const scrollSpy = vi.fn()
    window.scrollTo = scrollSpy

    render(
      <MemoryRouter initialEntries={['/a']}>
        <Routes>
          <Route
            path="/a"
            element={
              <>
                <RouteScrollFocus />
                <Page title="Page A" />
                <GoButton to="/b" />
              </>
            }
          />
          <Route
            path="/b"
            element={
              <>
                <RouteScrollFocus />
                <Page title="Page B" />
              </>
            }
          />
        </Routes>
      </MemoryRouter>,
    )

    // Initial mount focuses h1 of page A (after rAF).
    await vi.waitFor(() => {
      expect(document.activeElement).toHaveTextContent('Page A')
    })

    screen.getByText('go').click()

    await vi.waitFor(() => {
      expect(document.activeElement).toHaveTextContent('Page B')
    })
    expect(scrollSpy).toHaveBeenCalled()
  })
})
