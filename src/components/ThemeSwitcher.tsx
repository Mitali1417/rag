import { useEffect, useState } from 'react'

const themes = ['system', 'light', 'dark'] as const
type Theme = (typeof themes)[number]

const themeLabels: Record<Theme, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
}

function isTheme(value: string | null): value is Theme {
  return themes.some((theme) => theme === value)
}

function getInitialTheme(): Theme {
  const savedTheme = localStorage.getItem('theme')
  return isTheme(savedTheme) ? savedTheme : 'system'
}

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    localStorage.setItem('theme', theme)

    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
    const applyTheme = () => {
      document.documentElement.dataset.theme =
        theme === 'system' ? (systemTheme.matches ? 'dark' : 'light') : theme
    }

    applyTheme()
    if (theme === 'system') {
      systemTheme.addEventListener('change', applyTheme)
      return () => systemTheme.removeEventListener('change', applyTheme)
    }
  }, [theme])

  function cycleTheme() {
    setTheme((currentTheme) => {
      if (currentTheme === 'system') return 'light'
      if (currentTheme === 'light') return 'dark'
      return 'system'
    })
  }

  return (
    <button
      type="button"
      aria-label={`Color theme: ${themeLabels[theme]}. Click to switch theme.`}
      title={`Color theme: ${themeLabels[theme]}`}
      onClick={cycleTheme}
      className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-line bg-page text-muted transition hover:bg-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[18px]"
      >
        {theme === 'system' ? (
          <>
            <rect x="3" y="4" width="18" height="13" rx="2" />
            <path d="M8 21h8M12 17v4" />
          </>
        ) : theme === 'light' ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
          </>
        ) : (
          <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" />
        )}
      </svg>
    </button>
  )
}
