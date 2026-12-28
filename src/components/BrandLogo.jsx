export function BrandLogo({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#1D5A9E" />
      <path
        d="M9 22L13.5 9.5H18.5L23 22"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.6 17.5H20.4"
        stroke="#93C5FD"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="16" cy="9.5" r="1.6" fill="#FFFFFF" />
    </svg>
  );
}
