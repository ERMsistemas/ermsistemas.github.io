import React, { useId } from 'react';

interface BrotinhoMascotProps {
  width?: number;
  talking?: boolean;
  className?: string;
}

export const BrotinhoMascot: React.FC<BrotinhoMascotProps> = ({
  width,
  talking = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const gc = `brCorpo-${uid}`;
  const gf = `brFolha-${uid}`;

  return (
    <svg
      className={`brot ${talking ? 'falando' : ''} ${className}`.trim()}
      viewBox="0 0 120 132"
      width={width}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={gc} cx="42%" cy="34%" r="72%">
          <stop offset="0" stopColor="#FFF09A" />
          <stop offset="0.55" stopColor="#FFD84A" />
          <stop offset="1" stopColor="#F2B22C" />
        </radialGradient>
        <linearGradient id={gf} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#5DBB4A" />
          <stop offset="1" stopColor="#9BE07A" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="127" rx="30" ry="4.5" fill="#2D2A4A" opacity="0.08" />
      <g className="b-pulo">
        <g className="b-pernas">
          <ellipse cx="47" cy="116" rx="9" ry="8.5" fill={`url(#${gc})`} stroke="#E3A126" strokeWidth="2.5" />
          <ellipse cx="73" cy="116" rx="9" ry="8.5" fill={`url(#${gc})`} stroke="#E3A126" strokeWidth="2.5" />
        </g>
        <g className="b-corpo">
          <g className="b-bracos">
            <ellipse
              cx="19"
              cy="86"
              rx="7"
              ry="11.5"
              transform="rotate(32 19 86)"
              fill={`url(#${gc})`}
              stroke="#E3A126"
              strokeWidth="2.5"
            />
            <ellipse
              cx="101"
              cy="86"
              rx="7"
              ry="11.5"
              transform="rotate(-32 101 86)"
              fill={`url(#${gc})`}
              stroke="#E3A126"
              strokeWidth="2.5"
            />
          </g>
          <g className="b-folhas">
            <path d="M60 42 Q59 35 60 29" stroke="#4FA63E" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path
              d="M60 30 C52 15 36 14 30 21 C37 31 51 34 60 30Z"
              fill={`url(#${gf})`}
              stroke="#4FA63E"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M60 30 C68 13 85 12 91 19 C84 30 69 34 60 30Z"
              fill={`url(#${gf})`}
              stroke="#4FA63E"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M37 21 Q47 24 56 29 M84 19 Q74 23 64 29"
              stroke="#4FA63E"
              strokeWidth="1.1"
              fill="none"
              opacity="0.55"
            />
          </g>
          <circle cx="60" cy="78" r="40" fill={`url(#${gc})`} stroke="#E3A126" strokeWidth="3" />
          <ellipse cx="44" cy="56" rx="12" ry="6.5" fill="#fff" opacity="0.38" transform="rotate(-24 44 56)" />
          <g className="b-olhos">
            <ellipse cx="45" cy="74" rx="10" ry="11.5" fill="#fff" />
            <ellipse cx="75" cy="74" rx="10" ry="11.5" fill="#fff" />
            <circle cx="46.5" cy="76" r="6.2" fill="#3B2A20" />
            <circle cx="76.5" cy="76" r="6.2" fill="#3B2A20" />
            <circle cx="49" cy="72.8" r="2.3" fill="#fff" />
            <circle cx="79" cy="72.8" r="2.3" fill="#fff" />
          </g>
          <ellipse cx="31" cy="90" rx="7.5" ry="4.5" fill="#FF8FA3" opacity="0.55" />
          <ellipse cx="89" cy="90" rx="7.5" ry="4.5" fill="#FF8FA3" opacity="0.55" />
          <g className="b-boca">
            <path
              className="b-sorriso"
              d="M50 91 Q60 101 70 91"
              stroke="#3B2A20"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
            <ellipse
              className="b-aberta"
              cx="60"
              cy="95"
              rx="6.5"
              ry="2"
              fill="#8A3B2E"
              stroke="#3B2A20"
              strokeWidth="2"
            />
          </g>
        </g>
      </g>
    </svg>
  );
};
