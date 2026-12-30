import { useId } from 'react'
import './witness.css'

/** Manrope ExtraBold, "f ureyes": the o is the app icon's eye. */
const letters = 'M23 149V41.4Q23 37.3 23.2 32.1Q23.4 26.9 24.9 21.6Q26.3 16.3 30.2 12Q35.2 6.4 41.1 4.3Q46.9 2.3 52.4 2.1Q57.9 2 61.8 2H75.2V24H62.8Q56.4 24 53.3 27.2Q50.2 30.5 50.2 35V149ZM6 62V41H75.2V62ZM251.4 152.2Q238.7 152.2 230.7 147.9Q222.7 143.6 218.2 137Q213.8 130.4 211.9 123.2Q210 116.1 209.6 110.2Q209.2 104.3 209.2 101.6V41H236.8V92Q236.8 95.7 237.2 101.4Q237.6 107.2 239.7 113Q241.8 118.8 246.6 122.7Q251.3 126.6 260 126.6Q263.5 126.6 267.5 125.5Q271.5 124.4 275 121.2Q278.5 118.1 280.8 111.9Q283 105.8 283 95.8L298.6 103.2Q298.6 116 293.4 127.2Q288.2 138.4 277.8 145.3Q267.3 152.2 251.4 152.2ZM286.4 149V113.2H283V41H310.4V149ZM325.4 149V41H349.4V67.4L346.8 64Q348.9 58.4 352.4 53.8Q355.9 49.2 361 46.2Q364.9 43.8 369.5 42.4Q374.1 41.1 379 40.7Q383.9 40.4 388.8 41V66.4Q384.3 65 378.4 65.4Q372.4 65.9 367.6 68.2Q362.8 70.4 359.5 74Q356.2 77.7 354.5 82.7Q352.8 87.6 352.8 93.8V149ZM445 152Q428.4 152 415.8 144.8Q403.1 137.7 396 125.1Q388.8 112.6 388.8 96.4Q388.8 78.7 395.8 65.6Q402.8 52.5 415.1 45.2Q427.4 38 443.4 38Q460.4 38 472.3 46Q484.2 54 489.9 68.5Q495.6 83 493.9 102.6H467V92.6Q467 76.1 461.8 68.8Q456.5 61.6 444.6 61.6Q430.7 61.6 424.2 70Q417.6 78.5 417.6 95Q417.6 110.1 424.2 118.3Q430.7 126.6 443.4 126.6Q451.4 126.6 457.1 123.1Q462.8 119.6 465.8 113L493 120.8Q486.9 135.6 473.8 143.8Q460.6 152 445 152ZM409.2 102.6V82.4H480.8V102.6ZM517.2 197 538 139.8 538.4 156.6 491.4 41H519.6L551.2 122.8H544.8L576.2 41H603.4L542.4 197ZM654.6 152Q638 152 625.3 144.8Q612.7 137.7 605.5 125.1Q598.4 112.6 598.4 96.4Q598.4 78.7 605.4 65.6Q612.4 52.5 624.7 45.2Q637 38 653 38Q670 38 681.9 46Q693.8 54 699.5 68.5Q705.2 83 703.5 102.6H676.6V92.6Q676.6 76.1 671.4 68.8Q666.1 61.6 654.2 61.6Q640.3 61.6 633.8 70Q627.2 78.5 627.2 95Q627.2 110.1 633.8 118.3Q640.3 126.6 653 126.6Q661 126.6 666.7 123.1Q672.4 119.6 675.4 113L702.6 120.8Q696.5 135.6 683.4 143.8Q670.2 152 654.6 152ZM618.8 102.6V82.4H690.4V102.6ZM755.2 152Q734.8 152 722.2 142.8Q709.7 133.5 707 116.6L734.8 112.4Q736.5 120 742.4 124.3Q748.2 128.6 757.2 128.6Q764.6 128.6 768.6 125.8Q772.6 122.9 772.6 117.8Q772.6 114.6 771 112.6Q769.4 110.7 763.8 108.8Q758.3 106.9 746.6 103.8Q733.4 100.4 725.5 96.2Q717.6 92 714.1 86.2Q710.6 80.3 710.6 72Q710.6 61.6 715.9 53.9Q721.2 46.3 730.9 42.1Q740.5 38 753.6 38Q766.3 38 776.1 41.9Q785.9 45.8 792 53Q798 60.2 799.4 70L771.6 75Q770.9 69 766.4 65.5Q761.9 62 754.2 61.4Q746.7 60.9 742.2 63.4Q737.6 65.9 737.6 70.6Q737.6 73.4 739.5 75.3Q741.5 77.2 747.6 79.2Q753.8 81.2 766.4 84.4Q778.7 87.6 786.2 91.8Q793.6 96.1 797 102Q800.4 108 800.4 116.4Q800.4 133 788.4 142.5Q776.4 152 755.2 152Z'
const eye = 'M28 67C28 47 40 35 64 35S100 46 100 64 88 93 63 93 28 84 28 67Z'

export function Wordmark({ reading, asleep, className = '' }: { reading: boolean; asleep?: boolean; className?: string }) {
  const id = useId()
  return (
    <svg
      viewBox="0 0 804 199"
      className={`wordmark block h-[22px] w-auto shrink-0 text-accent ${className}`}
      data-state={reading ? 'reading' : asleep ? 'asleep' : 'awake'}
      role="img"
      aria-label={reading ? 'Foureyes, reading' : 'Foureyes'}
    >
      <path d={letters} fill="currentColor" />
      <g transform="translate(138.7 95) scale(1.43) rotate(-13) translate(-64 -64)" stroke="currentColor" strokeWidth="14.8">
        <clipPath id={id}><path d={eye} /></clipPath>
        <g className="witness-awake">
          <path d={eye} fill="var(--shine)" />
          <g clipPath={`url(#${id})`} stroke="none">
            {/* The gaze moves in the readers' units; this eye is a third larger than theirs. */}
            <g transform="scale(1.33)">
              <g className="witness-gaze">
                <ellipse cx="47" cy="47.4" rx="10.5" ry="13.5" fill="var(--ink)" />
                <circle cx="50.7" cy="40.6" r="3.5" fill="var(--shine)" />
              </g>
            </g>
          </g>
          <path d={eye} fill="none" />
        </g>
        <g className="witness-sleep">
          <path d={eye} fill="currentColor" />
          <path d="M38 69Q64 83 91 67" fill="none" stroke="var(--color-bg)" strokeWidth="6" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  )
}

/** The four dots on their own: the reader's signature wherever it speaks. */
export function Dots({ reading = false, className = '', label }: { reading?: boolean; className?: string; label?: string }) {
  return (
    <span
      className={`stet-dots flex gap-[3px] ${reading ? 'stet-dots-reading' : ''} ${className}`}
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i} className="size-[4px] rounded-full bg-accent" style={{ animationDelay: `${i * 160}ms` }} />
      ))}
    </span>
  )
}
