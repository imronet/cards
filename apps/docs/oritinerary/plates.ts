export interface GalleryPlate {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  sector: string;
  dayLabel: string;
  alt: string;
  src: string;
}

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    svg.replace(/\s+/g, " ").trim(),
  )}`;
}

function buildPlateSvg(
  kicker: string,
  coords: string,
  artwork: string,
): string {
  return encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
      <defs>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1e2736" stroke-width="1"/>
        </pattern>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0b0f17"/>
          <stop offset="100%" stop-color="#111827"/>
        </linearGradient>
      </defs>
      <rect width="640" height="400" fill="url(#bg)"/>
      <rect width="640" height="400" fill="url(#grid)" opacity="0.65"/>
      <rect x="20" y="20" width="600" height="360" fill="none" stroke="#2c394f" stroke-width="1"/>
      <line x1="20" y1="54" x2="620" y2="54" stroke="#2c394f" stroke-width="1"/>
      <text x="36" y="42" fill="#e86f3a" font-family="monospace" font-size="13" letter-spacing="2">${kicker}</text>
      <text x="604" y="42" text-anchor="end" fill="#8b9ab2" font-family="monospace" font-size="12" letter-spacing="1">${coords}</text>
      ${artwork}
    </svg>
  `);
}

export const GALLERY_PLATES: readonly GalleryPlate[] = [
  {
    id: "candelaria-botero",
    index: "01",
    title: "La Candelaria y Museo Botero",
    subtitle: "Arquitectura colonial y salas de arte",
    sector: "Centro Histórico",
    dayLabel: "MIÉ 16 DIC",
    alt: "Ilustración arquitectónica de fachadas coloniales y arcos de La Candelaria y Museo Botero",
    src: buildPlateSvg(
      "01 // CENTRO HISTÓRICO",
      "4.5968 N · 74.0731 W",
      `
        <g stroke="#94a3b8" stroke-width="1.5" fill="none">
          <path d="M90 320 L90 190 L220 150 L350 190 L350 320"/>
          <path d="M350 320 L350 210 L540 170 L540 320"/>
          <line x1="60" y1="320" x2="580" y2="320" stroke="#e86f3a" stroke-width="2"/>
          <path d="M125 320 L125 255 A28 28 0 0 1 181 255 L181 320"/>
          <path d="M210 320 L210 255 A28 28 0 0 1 266 255 L266 320"/>
          <path d="M295 320 L295 255 A28 28 0 0 1 351 255 L351 320"/>
          <rect x="400" y="220" width="44" height="56"/>
          <rect x="468" y="220" width="44" height="56"/>
          <circle cx="480" cy="118" r="32" stroke="#e86f3a" stroke-width="1.5"/>
          <circle cx="480" cy="118" r="18" stroke="#e86f3a" stroke-width="1" stroke-dasharray="4 4"/>
        </g>
      `,
    ),
  },
  {
    id: "colpatria-ph",
    index: "02",
    title: "Mirador Colpatria PH",
    subtitle: "Horizonte 2.600 m + pista en helipuerto",
    sector: "Centro Internacional",
    dayLabel: "VIE 18 DIC",
    alt: "Ilustración de la silueta de la Torre Colpatria y su helipuerto panorámico al atardecer",
    src: buildPlateSvg(
      "02 // CENTRO INTERNACIONAL",
      "2.600 M · HELIPUERTO",
      `
        <g stroke="#94a3b8" stroke-width="1.5" fill="none">
          <path d="M60 320 L160 250 L260 278 L390 215 L510 265 L580 230" stroke="#334155"/>
          <rect x="255" y="108" width="130" height="212" fill="#0f172a" stroke="#cbd5e1"/>
          <line x1="278" y1="108" x2="278" y2="320" stroke="#475569"/>
          <line x1="302" y1="108" x2="302" y2="320" stroke="#475569"/>
          <line x1="326" y1="108" x2="326" y2="320" stroke="#475569"/>
          <line x1="350" y1="108" x2="350" y2="320" stroke="#475569"/>
          <line x1="374" y1="108" x2="374" y2="320" stroke="#475569"/>
          <ellipse cx="320" cy="108" rx="68" ry="14" stroke="#e86f3a" stroke-width="2"/>
          <line x1="296" y1="108" x2="344" y2="108" stroke="#e86f3a" stroke-width="1.5"/>
          <line x1="60" y1="320" x2="580" y2="320" stroke="#e86f3a" stroke-width="2"/>
        </g>
      `,
    ),
  },
  {
    id: "mad-radio",
    index: "03",
    title: "Mad Radio Bogotá",
    subtitle: "Bar-estudio de electrónica y house",
    sector: "Chapinero",
    dayLabel: "VIE 18 DIC",
    alt: "Ilustración técnica de consola de radio y ondas de audio representando Mad Radio Bogotá",
    src: buildPlateSvg(
      "03 // CHAPINERO · BAR-ESTUDIO",
      "DESDE 20:00 · HOUSE",
      `
        <g stroke="#94a3b8" stroke-width="1.5" fill="none">
          <rect x="86" y="128" width="468" height="176" stroke="#cbd5e1"/>
          <path d="M110 216 Q145 148 180 216 T250 216 T320 216 T390 216 T460 216 T530 216" stroke="#e86f3a" stroke-width="2.2"/>
          <path d="M110 216 Q145 268 180 216 T250 216 T320 216 T390 216 T460 216 T530 216" stroke="#38bdf8" stroke-width="1.2" opacity="0.8"/>
          <circle cx="150" cy="274" r="14"/>
          <circle cx="205" cy="274" r="14"/>
          <line x1="260" y1="274" x2="510" y2="274" stroke="#475569"/>
          <rect x="330" y="264" width="18" height="20" fill="#e86f3a" stroke="none"/>
        </g>
      `,
    ),
  },
  {
    id: "tornamesa",
    index: "04",
    title: "Tornamesa",
    subtitle: "Librería independiente, vinilos y café",
    sector: "Zona G / Av. Chile",
    dayLabel: "SÁB 19 DIC",
    alt: "Ilustración minimalista de un disco de vinilo y estantería de libros para Tornamesa",
    src: buildPlateSvg(
      "04 // LIBRERÍA + VINILOS",
      "ZONA G / SECTOR 72",
      `
        <g stroke="#94a3b8" stroke-width="1.5" fill="none">
          <circle cx="240" cy="218" r="96" stroke="#cbd5e1" stroke-width="2"/>
          <circle cx="240" cy="218" r="74" stroke="#475569"/>
          <circle cx="240" cy="218" r="52" stroke="#475569"/>
          <circle cx="240" cy="218" r="28" stroke="#e86f3a" stroke-width="2"/>
          <circle cx="240" cy="218" r="6" fill="#e86f3a" stroke="none"/>
          <path d="M350 132 L322 232 L292 252" stroke="#e86f3a" stroke-width="2"/>
          <rect x="410" y="138" width="28" height="162"/>
          <rect x="444" y="154" width="26" height="146"/>
          <rect x="476" y="128" width="32" height="172"/>
          <rect x="514" y="162" width="26" height="138"/>
          <line x1="395" y1="300" x2="560" y2="300" stroke="#e86f3a" stroke-width="2"/>
        </g>
      `,
    ),
  },
  {
    id: "video-club",
    index: "05",
    title: "Video Club",
    subtitle: "Dos salas + terraza nocturna",
    sector: "Chapinero",
    dayLabel: "SÁB 19 DIC",
    alt: "Ilustración geométrica de luces de club y terraza nocturna para Video Club",
    src: buildPlateSvg(
      "05 // CHAPINERO · CLUB",
      "DESDE 21:00 · 2 SALAS",
      `
        <g stroke="#94a3b8" stroke-width="1.5" fill="none">
          <rect x="92" y="114" width="214" height="196" stroke="#cbd5e1"/>
          <rect x="334" y="114" width="214" height="196" stroke="#cbd5e1"/>
          <polygon points="199,134 122,292 276,292" stroke="#e86f3a" stroke-width="1.8"/>
          <circle cx="441" cy="212" r="58" stroke="#38bdf8" stroke-width="1.8"/>
          <circle cx="441" cy="212" r="24" stroke="#e86f3a" stroke-width="1.5"/>
          <line x1="92" y1="310" x2="548" y2="310" stroke="#e86f3a" stroke-width="2"/>
        </g>
      `,
    ),
  },
  {
    id: "calle-8-sur",
    index: "06",
    title: "Calle 8 Sur",
    subtitle: "Universos literarios: Alicia y El Principito",
    sector: "Calle 8 Sur",
    dayLabel: "LUN 21 · MIÉ 23",
    alt: "Ilustración editorial combinando elementos literarios de Alicia y El Principito en la Calle 8 Sur",
    src: buildPlateSvg(
      "06 // CALLE 8 SUR · TEMÁTICOS",
      "RESERVAR MESA · 4.9",
      `
        <g stroke="#94a3b8" stroke-width="1.5" fill="none">
          <rect x="110" y="138" width="170" height="164" stroke="#cbd5e1"/>
          <line x1="110" y1="192" x2="280" y2="192"/>
          <line x1="110" y1="248" x2="280" y2="248"/>
          <line x1="166" y1="138" x2="166" y2="302"/>
          <line x1="224" y1="138" x2="224" y2="302"/>
          <rect x="166" y="192" width="58" height="56" fill="#e86f3a" fill-opacity="0.22" stroke="#e86f3a"/>
          <circle cx="452" cy="220" r="64" stroke="#cbd5e1" stroke-width="2"/>
          <ellipse cx="452" cy="220" rx="102" ry="22" transform="rotate(-18 452 220)" stroke="#e86f3a" stroke-width="1.8"/>
          <circle cx="520" cy="138" r="4" fill="#e86f3a" stroke="none"/>
          <circle cx="384" cy="130" r="3" fill="#cbd5e1" stroke="none"/>
        </g>
      `,
    ),
  },
];
