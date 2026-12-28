/** A drawing of the Dubai coast and creek with one route on it. Wide screens only. */
export function CityMap() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 800 900"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 hidden size-full fill-none lg:block"
    >
      <path
        d="M0 720C90 650 150 600 210 540S330 420 390 350 500 210 560 150 660 50 720 0H800V900H0Z"
        className="fill-sidebar-accent"
      />
      <path
        d="M548 162c30 40 70 44 84 84s-20 70 6 108 74 40 84 84-24 62-14 100"
        className="stroke-sidebar"
        strokeWidth="26"
        strokeLinecap="round"
      />
      <g className="stroke-sidebar-muted/25" strokeWidth="7">
        <path d="M0 800C120 700 200 640 270 560S430 370 500 290 660 120 800 20" />
        <path d="M60 900C190 780 300 690 380 600S560 400 640 320 740 220 800 180" />
        <path d="M280 900C380 800 480 720 560 640S720 480 800 410" />
      </g>
      <g className="stroke-sidebar-muted/25" strokeWidth="3">
        <path d="m120 640 330 260M210 540l360 300M300 455l380 320M390 350l400 340M480 240l320 270" />
        <path d="M500 900C600 800 700 720 800 640" />
      </g>
      <path
        d="m216 622 54-62C340 480 370 440 420 382l84 71 60-58 76-75"
        className="stroke-sidebar-mark"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle
        cx="216"
        cy="622"
        r="11"
        className="fill-sidebar stroke-sidebar-mark"
        strokeWidth="5"
      />
      <circle cx="640" cy="320" r="13" className="fill-sidebar-mark" />
      <g className="fill-sidebar-muted/50">
        <circle cx="380" cy="600" r="8" />
        <circle cx="560" cy="640" r="8" />
        <circle cx="690" cy="112" r="8" />
        <circle cx="150" cy="818" r="8" />
      </g>
    </svg>
  );
}
