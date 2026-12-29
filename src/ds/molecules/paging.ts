// Moves the row of slides before a pager. Where the row is scrolled to is the only truth about which slide shows, so a
// finger, the keyboard and the arrows never disagree. It is written into the page as text, so it uses nothing from
// outside itself.
const page = (pager: HTMLElement) => {
  const row = pager.previousElementSibling as HTMLElement
  const slides = row.children
  const [count, back, on] = pager.children as HTMLCollectionOf<HTMLElement>
  // Close enough to the way from slide to slide, as the row comes to rest at the nearest one.
  const step = () => row.scrollWidth / slides.length
  let at = -1
  // The slide the row is still gliding to, so a second quick press counts from there.
  let goal = -1
  const show = (next: number) => {
    if (next === goal) goal = -1
    if (next === at) return
    at = next
    count.textContent = `${at + 1} / ${slides.length}`
    // Off, an arrow still holds the focus: whoever reaches the end with the keyboard is not thrown out of the row.
    back.ariaDisabled = at ? null : 'true'
    on.ariaDisabled = slides[at + 1] ? null : 'true'
    // Only the slide that shows is on the way of the Tab key, and a link that moves away hands its focus to the row, so
    // the focus is never where nobody looks.
    for (const link of row.querySelectorAll('a')) {
      link.tabIndex = slides[at].contains(link) ? 0 : -1
      if (link.tabIndex && link.matches(':focus')) row.focus({ preventScroll: true })
    }
  }
  const move = (by: number) => {
    const next = (goal < 0 ? at : goal) + by
    if (!slides[next]) return
    goal = next
    row.scrollTo({ left: next * step() })
  }
  back.onclick = () => move(-1)
  on.onclick = () => move(1)
  row.onkeydown = (event) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!by || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    move(by)
  }
  row.onscroll = () => show(Math.round(row.scrollLeft / step()))
  row.onscrollend = () => {
    goal = -1
  }
  show(0)
}

// Only a page with a row of slides carries this script, and it runs as soon as the row is there.
export const paging = `(${page})(document.currentScript.parentElement)`
