const focusable = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'

const usable = (one: Element | null): one is HTMLElement =>
  one instanceof HTMLElement &&
  one.isConnected &&
  !one.closest('[inert]') &&
  one.checkVisibility?.({ visibilityProperty: true }) !== false

// Focus goes back where it came from, or, where that is gone, to the last that can take it before the place it leaves.
export function focusBack(to: Element | null, place: Element, scroll: boolean) {
  const back = usable(to)
    ? to
    : [...document.querySelectorAll(focusable)]
        .reverse()
        .find(
          (one): one is HTMLElement =>
            usable(one) &&
            !one.contains(place) &&
            Boolean(one.compareDocumentPosition(place) & Node.DOCUMENT_POSITION_FOLLOWING),
        )
  back?.focus({ preventScroll: !scroll })
}
