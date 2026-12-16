const focusable = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'

const usable = (one: Element | null): one is HTMLElement =>
  one instanceof HTMLElement &&
  one.isConnected &&
  !one.closest('[inert]') &&
  one.checkVisibility?.({ visibilityProperty: true }) !== false

// Focus left inside what closes would be lost, so it goes back where it came from, or near it.
export function focusBack(to: Element | null, place: Element) {
  const back = usable(to)
    ? to
    : [...document.querySelectorAll(focusable)]
        .reverse()
        .find(
          (one): one is HTMLElement =>
            usable(one) &&
            one.tabIndex >= 0 &&
            !one.matches(':disabled') &&
            !one.contains(place) &&
            Boolean(one.compareDocumentPosition(place) & Node.DOCUMENT_POSITION_FOLLOWING),
        )
  back?.focus()
}
