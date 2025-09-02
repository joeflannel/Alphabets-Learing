const ONBOARDING_KEY = 'alphabet_clicker_onboarding_v1'

interface OnboardingState {
  done: boolean
  step?: number
}

function read(): OnboardingState {
  try {
    const raw = localStorage.getItem(ONBOARDING_KEY)
    if (!raw) return { done: false }
    return JSON.parse(raw) as OnboardingState
  } catch {
    return { done: false }
  }
}

function write(state: OnboardingState) {
  localStorage.setItem(ONBOARDING_KEY, JSON.stringify(state))
  try {
    window.dispatchEvent(new Event('onboarding:changed'))
  } catch {}
}

export function isOnboardingDone(): boolean {
  // Disable automatic guide by default
  return true
}

export function setOnboardingDone(): void {
  write({ done: true })
}

export function getOnboardingStep(): number {
  return read().step ?? 0
}

export function setOnboardingStep(step: number): void {
  const current = read()
  write({ ...current, step })
}

export function resetOnboarding(): void {
  write({ done: false, step: 0 })
}


