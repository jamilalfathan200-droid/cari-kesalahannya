/** A label with three bouncing dots: "Memeriksa" and still busy. */
export function Dots({ children }: { children: string }) {
  return (
    <span className="inline-flex items-baseline gap-1.5">
      {children}
      <span aria-hidden="true" className="dots inline-flex gap-1">
        <i />
        <i />
        <i />
      </span>
    </span>
  )
}
