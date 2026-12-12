import type { SVGProps } from 'react'

function SplitMapPinsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={30}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.4"
      viewBox="0 0 24 24"
      width={30}
      {...props}
    >
      <path d="m3.5 5 4.7-2 7.6 2 4.7-2v16l-4.7 2-7.6-2-4.7 2z" />
      <path d="M19 5 5 19" />
      <path d="M8.5 5.8a2.2 2.2 0 0 0-2.2 2.2c0 1.7 2.2 4.5 2.2 4.5s2.2-2.8 2.2-4.5a2.2 2.2 0 0 0-2.2-2.2Z" />
      <circle cx="8.5" cy="8" r=".5" fill="currentColor" stroke="none" />
      <path d="M16.4 11.5a2.2 2.2 0 0 0-2.2 2.2c0 1.7 2.2 4.5 2.2 4.5s2.2-2.8 2.2-4.5a2.2 2.2 0 0 0-2.2-2.2Z" />
      <circle cx="16.4" cy="13.7" r=".5" fill="currentColor" stroke="none" />
    </svg>
  )
}

export { SplitMapPinsIcon }
