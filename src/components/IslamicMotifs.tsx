interface IconProps {
  className?: string;
}

/**
 * Classical 8-pointed Islamic geometric star (Rub el Hizb / ربع الحزب)
 */
export function RubElHizbIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="11"
        y="11"
        width="26"
        height="26"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <rect
        x="11"
        y="11"
        width="26"
        height="26"
        rx="1.5"
        transform="rotate(45 24 24)"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <circle cx="24" cy="24" r="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="24" cy="24" r="1.6" fill="currentColor" />
    </svg>
  );
}

/**
 * Crescent & 8-point star emblem for Islamic visual identity
 */
export function CrescentStarIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M19.5 6.2A9.8 9.8 0 1 0 25.8 21.8 7.8 7.8 0 1 1 19.5 6.2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 10.5L22 12.7L24.2 13.7L22 14.7L21 16.9L20 14.7L17.8 13.7L20 12.7L21 10.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Delicate Islamic geometric corner ornament
 */
export function GirihCorner({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2 26V8C2 4.686 4.686 2 8 2H26"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M6.5 20V10.5C6.5 8.29 8.29 6.5 10.5 6.5H20"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.65"
      />
      <rect
        x="4.5"
        y="4.5"
        width="4"
        height="4"
        transform="rotate(45 6.5 6.5)"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

/**
 * Subtle geometric 8-pointed star halo framing the central counter ring
 */
export function GirihCounterHalo({ className = '' }: IconProps) {
  return (
    <svg
      viewBox="0 0 280 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="44"
        y="44"
        width="192"
        height="192"
        rx="4"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="4 4"
      />
      <rect
        x="44"
        y="44"
        width="192"
        height="192"
        rx="4"
        transform="rotate(45 140 140)"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="4 4"
      />
    </svg>
  );
}

/**
 * Ultra-subtle architectural Islamic girih tessellation background
 */
export function IslamicPatternBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden opacity-[0.04] dark:opacity-[0.055]"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="islamic-girih-pattern"
            width="80"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            <g fill="none" stroke="currentColor" strokeWidth="1">
              <rect x="22" y="22" width="36" height="36" />
              <rect
                x="22"
                y="22"
                width="36"
                height="36"
                transform="rotate(45 40 40)"
              />
              <circle cx="40" cy="40" r="8" />
              <path d="M0 40H14M66 40H80M40 0V14M40 66V80" />
            </g>
          </pattern>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="url(#islamic-girih-pattern)"
          className="text-teal-900 dark:text-teal-300"
        />
      </svg>
    </div>
  );
}
