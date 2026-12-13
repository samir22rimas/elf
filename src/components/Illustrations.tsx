import type { ElfId } from '../../shared/personas'

export function WorkshopLogoMark({ className = 'size-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      <circle
        cx="20"
        cy="20"
        r="18.5"
        fill="#9e242b"
        stroke="#c6a15b"
        strokeWidth="1.5"
      />
      <circle
        cx="20"
        cy="20"
        r="14.5"
        stroke="#e6cd93"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeDasharray="2 2.5"
      />
      <path
        d="M20 8.5L22.1 15.6L29.2 17.7L22.1 19.8L20 26.9L17.9 19.8L10.8 17.7L17.9 15.6L20 8.5Z"
        fill="#fbf8f0"
      />
      <circle cx="20" cy="30.5" r="1.4" fill="#e6cd93" />
    </svg>
  )
}

export function SantaPortrait({ className = 'size-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
      <circle cx="44" cy="44" r="42" fill="#173d2c" stroke="#c6a15b" strokeWidth="1.5" />
      <circle
        cx="44"
        cy="44"
        r="37"
        stroke="#e6cd93"
        strokeOpacity="0.24"
        strokeWidth="1"
      />
      {/* Coat shoulders */}
      <path d="M17 77C20 64.5 30.5 59 44 59C57.5 59 68 64.5 71 77" fill="#9e242b" />
      <path
        d="M27 62.5C32 60 37.8 59 44 59C50.2 59 56 60 61 62.5"
        stroke="#e6cd93"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Face */}
      <circle cx="44" cy="41" r="14" fill="#f3d8c4" />
      {/* Rosy cheeks */}
      <circle cx="36.5" cy="44.5" r="2.3" fill="#d9897c" fillOpacity="0.45" />
      <circle cx="51.5" cy="44.5" r="2.3" fill="#d9897c" fillOpacity="0.45" />
      {/* Eyes & spectacles */}
      <circle cx="39" cy="40.5" r="3.6" stroke="#c6a15b" strokeWidth="1.3" />
      <circle cx="49" cy="40.5" r="3.6" stroke="#c6a15b" strokeWidth="1.3" />
      <path d="M42.6 40.5H45.4" stroke="#c6a15b" strokeWidth="1.3" />
      <circle cx="39" cy="40.5" r="1" fill="#16231b" />
      <circle cx="49" cy="40.5" r="1" fill="#16231b" />
      {/* Brows */}
      <path
        d="M35.5 35.5C37 34.4 39.2 34.4 40.8 35.2M47.2 35.2C48.8 34.4 51 34.4 52.5 35.5"
        stroke="#fbf8f0"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Full beard & mustache */}
      <path
        d="M29 44C29 56 35 66 44 66C53 66 59 56 59 44C56.2 46.5 52.8 48 49 48.2C46.8 46.2 41.2 46.2 39 48.2C35.2 48 31.8 46.5 29 44Z"
        fill="#fbf8f0"
      />
      <path
        d="M35 47.2C38.5 44.8 41.8 45.2 44 47.4C46.2 45.2 49.5 44.8 53 47.2C50.6 49.6 47.2 50 44 48.6C40.8 50 37.4 49.6 35 47.2Z"
        fill="#f5eedc"
        stroke="#e6dac0"
        strokeWidth="0.9"
      />
      {/* Hat */}
      <path
        d="M29 31.5C31 20 39 14.5 50.5 16.5C57 17.7 61.5 22 63.5 27.5L58.5 30.5L29 31.5Z"
        fill="#9e242b"
      />
      <rect x="27" y="29" width="34" height="5.5" rx="2.75" fill="#fbf8f0" />
      <circle cx="64" cy="27.5" r="3.4" fill="#fbf8f0" />
    </svg>
  )
}

export function ElfPortrait({
  elf,
  className = 'size-14',
}: {
  elf: ElfId
  className?: string
}) {
  const palette: Record<ElfId, { bg: string; cap: string; accent: string }> = {
    pip: { bg: '#133727', cap: '#2d684a', accent: '#c6a15b' },
    noelle: { bg: '#26181c', cap: '#9e242b', accent: '#e6cd93' },
    jinx: { bg: '#1e2719', cap: '#b86c25', accent: '#e6cd93' },
  }
  const { bg, cap, accent } = palette[elf]

  return (
    <svg viewBox="0 0 72 72" fill="none" aria-hidden="true" className={className}>
      <circle
        cx="36"
        cy="36"
        r="34.5"
        fill={bg}
        stroke="#c6a15b"
        strokeOpacity="0.65"
        strokeWidth="1.25"
      />
      {/* Shoulders / tunic */}
      <path d="M15 64C18 54 25.5 50 36 50C46.5 50 54 54 57 64" fill={cap} />
      {/* Collar */}
      <path
        d="M27 51L31.5 56L36 52L40.5 56L45 51"
        stroke="#fbf8f0"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* Pointed ears */}
      <path d="M23.5 36.5L17 33.5L22.5 40.5Z" fill="#efd0ba" />
      <path d="M48.5 36.5L55 33.5L49.5 40.5Z" fill="#efd0ba" />
      {/* Face */}
      <circle cx="36" cy="37" r="11.5" fill="#f5d9c5" />
      {/* Eyes */}
      <circle cx="31.8" cy="36.5" r="1.2" fill="#16231b" />
      <circle cx="40.2" cy="36.5" r="1.2" fill="#16231b" />

      {elf === 'pip' && (
        <>
          {/* Practical spectacles & neat bangs */}
          <circle cx="31.8" cy="36.5" r="3.1" stroke={accent} strokeWidth="1.25" />
          <circle cx="40.2" cy="36.5" r="3.1" stroke={accent} strokeWidth="1.25" />
          <path d="M34.9 36.5H37.1" stroke={accent} strokeWidth="1.25" />
          <path
            d="M32.5 42.5C34.8 43.7 37.2 43.7 39.5 42.5"
            stroke="#8a5a44"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path d="M24.5 29C27 21 31.5 14 36 11C40.5 14 45 21 47.5 29H24.5Z" fill={cap} />
          <rect x="23" y="27.5" width="26" height="4.5" rx="2.25" fill="#f5eedc" />
          <circle cx="36" cy="21" r="2" fill={accent} />
        </>
      )}

      {elf === 'noelle' && (
        <>
          {/* Sentimental warm smile, rosy cheeks & holly berry cap */}
          <circle cx="28.5" cy="39.5" r="1.8" fill="#d9807c" fillOpacity="0.45" />
          <circle cx="43.5" cy="39.5" r="1.8" fill="#d9807c" fillOpacity="0.45" />
          <path
            d="M32 41.8C34.2 44.2 37.8 44.2 40 41.8"
            stroke="#8a4c44"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M25 32C25.5 28 28.5 26 32 26.5C35 24.5 39 24.8 42.5 27C45.5 27.5 47 29.5 47 32"
            stroke="#4d3227"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M24.5 28.5C27.5 19.5 34.5 13 43.5 12.5C44.5 17.5 46.5 23 47.5 28.5H24.5Z"
            fill={cap}
          />
          <rect x="23" y="27.5" width="26" height="4.5" rx="2.25" fill="#fbf8f0" />
          {/* Tiny holly accent */}
          <circle cx="43.5" cy="29.5" r="1.6" fill="#9e242b" />
          <circle cx="46" cy="28" r="1.3" fill="#4a8b67" />
        </>
      )}

      {elf === 'jinx' && (
        <>
          {/* Chaotic playful smirk & tilted cap with bell */}
          <path
            d="M29.8 33.4L33.6 34.2M38.4 34.2L42.2 32.8"
            stroke="#5a3c28"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M32 42.2C35.2 44.2 38.8 43 40.5 40.8"
            stroke="#8a5a44"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M24 29C25.5 20.5 30 14.5 35.5 12.5C38.5 11.4 45 14 51 19.5C47.5 21 46 24.5 47.5 29H24Z"
            fill={cap}
          />
          <rect x="23" y="27.5" width="26" height="4.5" rx="2.25" fill="#f5eedc" />
          {/* Gold bell at tip */}
          <circle cx="51.5" cy="20" r="2.6" fill={accent} />
        </>
      )}
    </svg>
  )
}

export function PineSprig({ className = 'h-4 w-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 18" fill="none" aria-hidden="true" className={className}>
      <path
        d="M6 9H48M72 9H114"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M60 2.5L61.6 7.4L66.5 9L61.6 10.6L60 15.5L58.4 10.6L53.5 9L58.4 7.4L60 2.5Z"
        fill="currentColor"
        fillOpacity="0.8"
      />
    </svg>
  )
}
