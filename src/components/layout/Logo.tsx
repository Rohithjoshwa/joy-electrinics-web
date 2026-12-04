export function JoyLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* TV outer frame */}
      <rect
        x="3"
        y="5.5"
        width="26"
        height="18"
        rx="4"
        stroke="currentColor"
        strokeWidth="2"
      />
      {/* Stand neck & base */}
      <path
        d="M16 23.5V27M11 27H21"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Lightning bolt inside TV */}
      <path
        d="M17.4 9.5L12.6 15.2H16.2L14.6 19.8L19.4 14.1H15.8L17.4 9.5Z"
        fill="currentColor"
      />
    </svg>
  );
}
