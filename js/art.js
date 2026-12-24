/**
 * オリジナルSVGイラスト生成（全151体の相棒＋ウィークリーボス）
 * 種族ベース × 表情バリエーション × 推しアクセサリー × レアリティオーラの組み合わせで
 * 151体それぞれが個性的に輝くオリジナルRPGアートを描画します。
 */

function renderEyes(mood, lx = 39, rx = 61, y = 51) {
  switch (mood) {
    case "sleepy":
      return `
        <path d="M${lx - 4} ${y}Q${lx} ${y + 3.5} ${lx + 4} ${y}" stroke="#1E2722" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M${rx - 4} ${y}Q${rx} ${y + 3.5} ${rx + 4} ${y}" stroke="#1E2722" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      `;
    case "cool":
      return `
        <path d="M${lx - 4.5} ${y - 2.5}L${lx + 4.5} ${y - 0.5}" stroke="#1E2722" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M${rx + 4.5} ${y - 2.5}L${rx - 4.5} ${y - 0.5}" stroke="#1E2722" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="${lx}" cy="${y + 1.5}" r="3.4" fill="#1E2722"/>
        <circle cx="${rx}" cy="${y + 1.5}" r="3.4" fill="#1E2722"/>
        <circle cx="${lx + 1.2}" cy="${y + 0.3}" r="1.2" fill="#FFF"/>
        <circle cx="${rx + 1.2}" cy="${y + 0.3}" r="1.2" fill="#FFF"/>
      `;
    case "smug":
      return `
        <circle cx="${lx}" cy="${y}" r="3.9" fill="#1E2722"/>
        <circle cx="${rx}" cy="${y}" r="3.9" fill="#1E2722"/>
        <circle cx="${lx + 1.3}" cy="${y - 1.2}" r="1.4" fill="#FFF"/>
        <circle cx="${rx + 1.3}" cy="${y - 1.2}" r="1.4" fill="#FFF"/>
        <path d="M${lx - 4} ${y - 5.5}Q${lx} ${y - 7.5} ${lx + 4} ${y - 5}" stroke="#1E2722" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <path d="M${rx - 4} ${y - 5}Q${rx} ${y - 7.5} ${rx + 4} ${y - 5.5}" stroke="#1E2722" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      `;
    case "sparkle":
      return `
        <circle cx="${lx}" cy="${y}" r="4.4" fill="#1E2722"/>
        <circle cx="${rx}" cy="${y}" r="4.4" fill="#1E2722"/>
        <circle cx="${lx + 1.5}" cy="${y - 1.5}" r="1.7" fill="#FFF"/>
        <circle cx="${rx + 1.5}" cy="${y - 1.5}" r="1.7" fill="#FFF"/>
        <circle cx="${lx - 1.4}" cy="${y + 1.4}" r="0.9" fill="#FFF"/>
        <circle cx="${rx - 1.4}" cy="${y + 1.4}" r="0.9" fill="#FFF"/>
      `;
    default:
      return `
        <circle cx="${lx}" cy="${y}" r="3.9" fill="#1E2722"/>
        <circle cx="${rx}" cy="${y}" r="3.9" fill="#1E2722"/>
        <circle cx="${lx + 1.3}" cy="${y - 1.3}" r="1.4" fill="#FFF"/>
        <circle cx="${rx + 1.3}" cy="${y - 1.3}" r="1.4" fill="#FFF"/>
      `;
  }
}

function renderAccessory(accessory, a, p) {
  switch (accessory) {
    case "headphones":
      return `
        <path d="M21 50C21 27 33 17 50 17C67 17 79 27 79 50" stroke="${a}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        <rect x="16" y="45" width="9" height="17" rx="4.5" fill="${a}" stroke="#FFFDF8" stroke-width="1.5"/>
        <rect x="75" y="45" width="9" height="17" rx="4.5" fill="${a}" stroke="#FFFDF8" stroke-width="1.5"/>
      `;
    case "glasses":
      return `
        <circle cx="39" cy="51" r="7.5" fill="#FFFFFF" fill-opacity="0.28" stroke="#1E2722" stroke-width="2"/>
        <circle cx="61" cy="51" r="7.5" fill="#FFFFFF" fill-opacity="0.28" stroke="#1E2722" stroke-width="2"/>
        <line x1="46.5" y1="51" x2="53.5" y2="51" stroke="#1E2722" stroke-width="2"/>
      `;
    case "cyber_visor":
      return `
        <rect x="27" y="44" width="46" height="13" rx="6.5" fill="${a}" fill-opacity="0.82" stroke="#FFFDF8" stroke-width="1.6"/>
        <line x1="33" y1="50.5" x2="45" y2="50.5" stroke="#FFFDF8" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="55" y1="50.5" x2="67" y2="50.5" stroke="#FFFDF8" stroke-width="2.2" stroke-linecap="round"/>
      `;
    case "crown":
      return `
        <path d="M35 28L38 15L45 22L50 13L55 22L62 15L65 28Z" fill="#F4C768" stroke="#B57311" stroke-width="1.4" stroke-linejoin="round"/>
        <circle cx="50" cy="23" r="2.2" fill="${a}"/>
      `;
    case "star_crown":
      return `
        <path d="M50 7L53.5 16L63 17L56 23L58 32L50 27.5L42 32L44 23L37 17L46.5 16Z" fill="#F4C768" stroke="#FFFDF8" stroke-width="1.2"/>
        <circle cx="24" cy="23" r="2.4" fill="#F4C768"/>
        <circle cx="77" cy="21" r="2.8" fill="#F4C768"/>
      `;
    case "wizard_hat":
      return `
        <path d="M24 33Q50 25 76 33Q50 39 24 33Z" fill="${p}" stroke="${a}" stroke-width="1.6"/>
        <path d="M33 31L51 7L67 31Z" fill="${p}" stroke="${a}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M36 27Q50 24 64 27" stroke="${a}" stroke-width="3" fill="none"/>
        <circle cx="50" cy="18" r="2.3" fill="#F4C768"/>
      `;
    case "beret":
      return `
        <ellipse cx="52" cy="26" rx="22" ry="9" fill="${a}" transform="rotate(-8 52 26)"/>
        <path d="M50 17L53 12" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
      `;
    case "scarf":
      return `
        <path d="M29 73Q50 81 71 73L69 81Q50 88 31 81Z" fill="${a}"/>
        <path d="M57 77L65 92L55 93L52 79Z" fill="${a}" opacity="0.92"/>
      `;
    case "ribbon":
      return `
        <path d="M50 27L38 20L40 31Z" fill="${a}"/>
        <path d="M50 27L62 20L60 31Z" fill="${a}"/>
        <circle cx="50" cy="26.5" r="3.4" fill="#FFFDF8" stroke="${a}" stroke-width="1.6"/>
      `;
    case "headband":
      return `
        <path d="M26 39Q50 32 74 39" stroke="${a}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="35.5" r="3.5" fill="#FFFDF8"/>
      `;
    case "halo":
      return `
        <ellipse cx="50" cy="14" rx="18" ry="5" fill="none" stroke="#F4C768" stroke-width="3"/>
      `;
    case "sakura":
      return `
        <g transform="translate(74, 24)">
          <circle cx="0" cy="-4" r="3.5" fill="#F7B2C4"/>
          <circle cx="4" cy="0" r="3.5" fill="#F7B2C4"/>
          <circle cx="0" cy="4" r="3.5" fill="#F7B2C4"/>
          <circle cx="-4" cy="0" r="3.5" fill="#F7B2C4"/>
          <circle cx="0" cy="0" r="2" fill="#F4C768"/>
        </g>
        <circle cx="22" cy="30" r="3" fill="#F7B2C4" opacity="0.85"/>
      `;
    case "sword":
      return `
        <path d="M79 20L85 20L83 68L81 68Z" fill="#E6EEF5" stroke="#5C6B73" stroke-width="1.2"/>
        <rect x="75" y="65" width="14" height="4" rx="2" fill="${a}"/>
        <rect x="80" y="69" width="4" height="10" rx="1.5" fill="#5D4037"/>
      `;
    case "guitar":
      return `
        <line x1="78" y1="26" x2="78" y2="62" stroke="#5D4037" stroke-width="3.2" stroke-linecap="round"/>
        <ellipse cx="78" cy="70" rx="9" ry="11" fill="${a}" stroke="#FFFDF8" stroke-width="1.3"/>
        <circle cx="78" cy="69" r="3" fill="#3B2F2F"/>
      `;
    case "soda":
      return `
        <rect x="72" y="56" width="14" height="22" rx="3" fill="#2BB673" stroke="#FFFDF8" stroke-width="1.5"/>
        <circle cx="79" cy="56" r="5" fill="#FFFDF8"/>
        <circle cx="81" cy="52" r="2.6" fill="#E63946"/>
        <line x1="76" y1="53" x2="73" y2="44" stroke="#E63946" stroke-width="2" stroke-linecap="round"/>
      `;
    case "coffee":
      return `
        <rect x="70" y="60" width="15" height="18" rx="3" fill="#FFFDF8" stroke="#8C5E3C" stroke-width="1.6"/>
        <rect x="70" y="66" width="15" height="6" fill="${a}"/>
        <path d="M74 56Q75 52 74 49M80 56Q81 52 80 49" stroke="#B08968" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      `;
    case "book":
      return `
        <rect x="68" y="60" width="18" height="20" rx="3" fill="${a}" stroke="#FFFDF8" stroke-width="1.5"/>
        <line x1="73" y1="60" x2="73" y2="80" stroke="#FFFDF8" stroke-width="1.6"/>
        <line x1="76" y1="67" x2="83" y2="67" stroke="#FFFDF8" stroke-width="1.6"/>
      `;
    case "note":
      return `
        <g fill="${a}">
          <circle cx="76" cy="30" r="3.5"/>
          <rect x="78.5" y="18" width="2.4" height="12"/>
          <path d="M79 18L87 21V24L79 21Z"/>
        </g>
      `;
    default:
      return "";
  }
}

export function renderCompanionSVG(comp) {
  const p = comp.primary;
  const s = comp.secondary;
  const a = comp.accent;
  const mood = comp.mood || "happy";
  const isSSR = comp.rarity === "SSR";
  const isSR = comp.rarity === "SR";

  const aura = isSSR
    ? `<circle cx="50" cy="54" r="44" fill="${a}" fill-opacity="0.18" />
       <circle cx="50" cy="54" r="38" fill="none" stroke="${a}" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.7"/>
       <circle cx="16" cy="24" r="2.6" fill="${a}" opacity="0.85"/>
       <circle cx="84" cy="26" r="2.2" fill="${a}" opacity="0.85"/>
       <circle cx="20" cy="82" r="2" fill="${a}" opacity="0.75"/>`
    : isSR
    ? `<circle cx="50" cy="54" r="41" fill="${a}" fill-opacity="0.13" />
       <circle cx="19" cy="24" r="2.8" fill="${a}" opacity="0.75"/>
       <circle cx="82" cy="22" r="2.4" fill="${a}" opacity="0.75"/>`
    : `<circle cx="50" cy="56" r="38" fill="${s}" fill-opacity="0.6" />`;

  let body = "";
  switch (comp.species) {
    case "owl":
      body = `
        <path d="M26 32L35 20L42 30Z" fill="${p}"/>
        <path d="M74 32L65 20L58 30Z" fill="${p}"/>
        <ellipse cx="50" cy="57" rx="27" ry="28" fill="${p}"/>
        <ellipse cx="50" cy="65" rx="18" ry="17" fill="${s}"/>
        <circle cx="39" cy="49" r="9" fill="#FFFDF8"/>
        <circle cx="61" cy="49" r="9" fill="#FFFDF8"/>
        ${renderEyes(mood, 39, 61, 49)}
        <path d="M46 54L54 54L50 60Z" fill="${a}"/>
        <path d="M39 70Q44.5 74 50 70Q55.5 74 61 70" stroke="${p}" stroke-width="2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "cat":
      body = `
        <path d="M25 43L23 20L43 33Z" fill="${p}"/>
        <path d="M75 43L77 20L57 33Z" fill="${p}"/>
        <path d="M28 37L27 25L39 33Z" fill="${s}"/>
        <path d="M72 37L73 25L61 33Z" fill="${s}"/>
        <ellipse cx="50" cy="58" rx="27" ry="24" fill="${p}"/>
        <ellipse cx="50" cy="66" rx="17" ry="13" fill="${s}"/>
        ${renderEyes(mood, 38, 62, 52)}
        <path d="M46 59Q50 63 54 59" stroke="#1E2722" stroke-width="2.1" fill="none" stroke-linecap="round"/>
        <ellipse cx="30" cy="59" rx="4" ry="2.2" fill="#F29B8F" opacity="0.6"/>
        <ellipse cx="70" cy="59" rx="4" ry="2.2" fill="#F29B8F" opacity="0.6"/>
      `;
      break;
    case "shiba":
      body = `
        <path d="M26 42L24 21L43 34Z" fill="${p}"/>
        <path d="M74 42L76 21L57 34Z" fill="${p}"/>
        <path d="M29 37L28 26L39 34Z" fill="${s}"/>
        <path d="M71 37L72 26L61 34Z" fill="${s}"/>
        <ellipse cx="50" cy="58" rx="28" ry="24" fill="${p}"/>
        <path d="M25 60Q38 55 50 64Q62 55 75 60Q71 82 50 82Q29 82 25 60Z" fill="${s}"/>
        <ellipse cx="42" cy="44" rx="2.6" ry="1.8" fill="${s}"/>
        <ellipse cx="58" cy="44" rx="2.6" ry="1.8" fill="${s}"/>
        ${renderEyes(mood, 39, 61, 52)}
        <ellipse cx="50" cy="58" rx="3.8" ry="2.6" fill="#1E2722"/>
        <path d="M45 63Q50 67 55 63" stroke="#1E2722" stroke-width="2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "bear":
      body = `
        <circle cx="29" cy="34" r="9.5" fill="${p}"/>
        <circle cx="71" cy="34" r="9.5" fill="${p}"/>
        <circle cx="29" cy="34" r="5" fill="${s}"/>
        <circle cx="71" cy="34" r="5" fill="${s}"/>
        <ellipse cx="50" cy="58" rx="28" ry="25" fill="${p}"/>
        <ellipse cx="50" cy="63" rx="14" ry="11" fill="${s}"/>
        ${renderEyes(mood, 38, 62, 51)}
        <ellipse cx="50" cy="58" rx="4.2" ry="3" fill="#2F241D"/>
        <path d="M45 64Q50 68 55 64" stroke="#2F241D" stroke-width="2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "seal":
      body = `
        <ellipse cx="50" cy="61" rx="30" ry="23" fill="${s}" stroke="${p}" stroke-width="2.4"/>
        <path d="M20 65Q12 72 22 76Z" fill="${p}"/>
        <path d="M80 65Q88 72 78 76Z" fill="${p}"/>
        ${renderEyes(mood, 39, 61, 54)}
        <ellipse cx="50" cy="60" rx="3.6" ry="2.4" fill="#1E2722"/>
        <path d="M45 65Q50 69 55 65" stroke="#1E2722" stroke-width="2" fill="none" stroke-linecap="round"/>
        <ellipse cx="31" cy="61" rx="4.5" ry="2.3" fill="#F29B8F" opacity="0.55"/>
        <ellipse cx="69" cy="61" rx="4.5" ry="2.3" fill="#F29B8F" opacity="0.55"/>
      `;
      break;
    case "hamster":
      body = `
        <circle cx="30" cy="36" r="7.5" fill="${p}"/>
        <circle cx="70" cy="36" r="7.5" fill="${p}"/>
        <ellipse cx="50" cy="59" rx="29" ry="24" fill="${p}"/>
        <ellipse cx="50" cy="66" rx="21" ry="15" fill="${s}"/>
        <circle cx="30" cy="61" r="6" fill="#F4A896" opacity="0.55"/>
        <circle cx="70" cy="61" r="6" fill="#F4A896" opacity="0.55"/>
        ${renderEyes(mood, 39, 61, 52)}
        <path d="M47 59Q50 63 53 59" stroke="#1E2722" stroke-width="2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "capy":
      body = `
        <circle cx="30" cy="37" r="7" fill="${p}"/>
        <circle cx="70" cy="37" r="7" fill="${p}"/>
        <rect x="23" y="35" width="54" height="45" rx="22" fill="${p}"/>
        <ellipse cx="50" cy="62" rx="19" ry="13" fill="${s}"/>
        ${renderEyes(mood, 38, 62, 50)}
        <ellipse cx="50" cy="58" rx="4" ry="2.6" fill="#3B2F2F"/>
        <path d="M46 64Q50 67 54 64" stroke="#3B2F2F" stroke-width="2" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="27" r="7" fill="#F29E38"/>
        <path d="M50 20L53 16" stroke="${a}" stroke-width="2.4" stroke-linecap="round"/>
      `;
      break;
    case "penguin":
      body = `
        <ellipse cx="50" cy="58" rx="26" ry="28" fill="${p}"/>
        <ellipse cx="50" cy="64" rx="18" ry="20" fill="${s}"/>
        <path d="M24 54Q15 62 24 70Z" fill="${p}"/>
        <path d="M76 54Q85 62 76 70Z" fill="${p}"/>
        ${renderEyes(mood, 40, 60, 48)}
        <ellipse cx="50" cy="55" rx="6.8" ry="4.2" fill="${a}"/>
        <ellipse cx="38" cy="84" rx="7" ry="3.4" fill="${a}"/>
        <ellipse cx="62" cy="84" rx="7" ry="3.4" fill="${a}"/>
      `;
      break;
    case "dragon":
      body = `
        <path d="M14 46Q27 32 34 53Q21 62 14 46Z" fill="${a}" opacity="0.92"/>
        <path d="M86 46Q73 32 66 53Q79 62 86 46Z" fill="${a}" opacity="0.92"/>
        <path d="M35 32L29 17L44 27Z" fill="${a}"/>
        <path d="M65 32L71 17L56 27Z" fill="${a}"/>
        <ellipse cx="50" cy="57" rx="25" ry="25" fill="${p}"/>
        <ellipse cx="50" cy="66" rx="15" ry="14" fill="${s}"/>
        <circle cx="40" cy="49" r="4.8" fill="#FFFDF8"/>
        <circle cx="60" cy="49" r="4.8" fill="#FFFDF8"/>
        ${renderEyes(mood, 40, 60, 49)}
        <path d="M44 59Q50 64 56 59" stroke="#FFFDF8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "fox":
    case "wolf":
      body = `
        <path d="M24 44L22 18L44 33Z" fill="${p}"/>
        <path d="M76 44L78 18L56 33Z" fill="${p}"/>
        <path d="M27 38L26 24L39 33Z" fill="${s}"/>
        <path d="M73 38L74 24L61 33Z" fill="${s}"/>
        <ellipse cx="50" cy="58" rx="27" ry="23" fill="${p}"/>
        <path d="M24 61Q38 57 50 79Q62 57 76 61Q70 82 50 82Q30 82 24 61Z" fill="${s}"/>
        ${renderEyes(mood, 38, 62, 51)}
        <circle cx="50" cy="61" r="3.3" fill="#1E2722"/>
      `;
      break;
    case "unicorn":
      body = `
        <path d="M50 11L56 34H44Z" fill="#F4C768"/>
        <path d="M32 34L27 21L41 30Z" fill="${p}"/>
        <path d="M68 34L73 21L59 30Z" fill="${p}"/>
        <ellipse cx="50" cy="58" rx="26" ry="24" fill="${s}" stroke="${p}" stroke-width="2.5"/>
        <path d="M26 43Q36 29 50 35Q64 29 74 43" stroke="${a}" stroke-width="4.8" fill="none" stroke-linecap="round"/>
        ${renderEyes(mood, 39, 61, 53)}
        <ellipse cx="32" cy="61" rx="4.2" ry="2.2" fill="#F29B8F" opacity="0.6"/>
        <ellipse cx="68" cy="61" rx="4.2" ry="2.2" fill="#F29B8F" opacity="0.6"/>
        <path d="M45 65Q50 69 55 65" stroke="${p}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "rabbit":
      body = `
        <ellipse cx="37" cy="25" rx="6.8" ry="17" fill="${p}"/>
        <ellipse cx="63" cy="25" rx="6.8" ry="17" fill="${p}"/>
        <ellipse cx="37" cy="26" rx="3.4" ry="11" fill="${s}"/>
        <ellipse cx="63" cy="26" rx="3.4" ry="11" fill="${s}"/>
        <ellipse cx="50" cy="60" rx="26" ry="23" fill="${p}"/>
        <ellipse cx="50" cy="66" rx="16" ry="13" fill="${s}"/>
        ${renderEyes(mood, 39, 61, 54)}
        <path d="M46 62Q50 66 54 62" stroke="#1E2722" stroke-width="2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "slime":
    case "spirit":
      body = `
        <path d="M22 65C22 42 35 27 50 27C65 27 78 42 78 65C78 78 66 83 50 83C34 83 22 78 22 65Z" fill="${p}"/>
        <ellipse cx="38" cy="43" rx="7" ry="3.8" fill="#FFFFFF" opacity="0.45" transform="rotate(-20 38 43)"/>
        ${renderEyes(mood, 40, 60, 57)}
        <path d="M45 66Q50 70 55 66" stroke="#1E2722" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "ghost":
      body = `
        <path d="M24 62C24 38 35 26 50 26C65 26 76 38 76 62L76 80Q69 74 63 80Q56 74 50 80Q44 74 37 80Q31 74 24 80Z" fill="${s}" stroke="${p}" stroke-width="2.5"/>
        ${renderEyes(mood, 40, 60, 52)}
        <ellipse cx="50" cy="61" rx="3.8" ry="4.5" fill="${a}" opacity="0.8"/>
      `;
      break;
    case "mecha":
      body = `
        <line x1="50" y1="16" x2="50" y2="28" stroke="${a}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="50" cy="14" r="3.5" fill="${a}"/>
        <rect x="23" y="28" width="54" height="50" rx="14" fill="${p}" stroke="${a}" stroke-width="2.2"/>
        <rect x="30" y="38" width="40" height="24" rx="8" fill="${s}"/>
        ${renderEyes(mood, 40, 60, 50)}
        <rect x="38" y="68" width="24" height="4" rx="2" fill="${a}"/>
      `;
      break;
    case "whale":
      body = `
        <path d="M18 62C18 40 32 30 52 30C70 30 82 42 82 60C82 75 68 82 48 82C28 82 18 74 18 62Z" fill="${p}"/>
        <path d="M22 66Q48 75 78 65Q70 81 48 81Q28 81 22 66Z" fill="${s}"/>
        <path d="M76 54Q89 45 90 56Q86 64 76 61Z" fill="${p}"/>
        ${renderEyes(mood, 38, 58, 53)}
        <path d="M44 62Q48 66 52 62" stroke="#1E2722" stroke-width="2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "bat":
      body = `
        <path d="M10 46Q22 32 32 52Q22 62 15 58Q14 52 10 46Z" fill="${p}"/>
        <path d="M90 46Q78 32 68 52Q78 62 85 58Q86 52 90 46Z" fill="${p}"/>
        <path d="M32 36L28 19L43 32Z" fill="${p}"/>
        <path d="M68 36L72 19L57 32Z" fill="${p}"/>
        <ellipse cx="50" cy="58" rx="23" ry="23" fill="${p}"/>
        <ellipse cx="50" cy="65" rx="14" ry="12" fill="${s}"/>
        ${renderEyes(mood, 40, 60, 52)}
        <path d="M45 60L47 64L49 60M51 60L53 64L55 60" stroke="#FFFDF8" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "panda":
      body = `
        <circle cx="30" cy="34" r="9" fill="${p}"/>
        <circle cx="70" cy="34" r="9" fill="${p}"/>
        <ellipse cx="50" cy="58" rx="27" ry="24" fill="${s}" stroke="${p}" stroke-width="2.2"/>
        <ellipse cx="38" cy="53" rx="7.5" ry="6" fill="${p}" transform="rotate(-15 38 53)"/>
        <ellipse cx="62" cy="53" rx="7.5" ry="6" fill="${p}" transform="rotate(15 62 53)"/>
        <circle cx="39" cy="52" r="2.6" fill="#FFFFFF"/>
        <circle cx="61" cy="52" r="2.6" fill="#FFFFFF"/>
        <ellipse cx="50" cy="61" rx="4" ry="2.5" fill="${p}"/>
        <path d="M46 66Q50 69 54 66" stroke="${p}" stroke-width="2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "phoenix":
    case "griffin":
    case "bird":
      body = `
        <path d="M50 18L56 32L44 32Z" fill="${a}"/>
        <path d="M16 52Q27 38 34 58Q24 68 16 52Z" fill="${a}"/>
        <path d="M84 52Q73 38 66 58Q76 68 84 52Z" fill="${a}"/>
        <ellipse cx="50" cy="58" rx="24" ry="25" fill="${p}"/>
        <ellipse cx="50" cy="66" rx="15" ry="14" fill="${s}"/>
        ${renderEyes(mood, 40, 60, 50)}
        <path d="M45 56L55 56L50 63Z" fill="${a}"/>
      `;
      break;
    default:
      // deer, tanuki, hedgehog, squirrel, otter
      body = `
        <circle cx="31" cy="35" r="8" fill="${p}"/>
        <circle cx="69" cy="35" r="8" fill="${p}"/>
        <circle cx="31" cy="35" r="4" fill="${s}"/>
        <circle cx="69" cy="35" r="4" fill="${s}"/>
        <ellipse cx="50" cy="58" rx="27" ry="24" fill="${p}"/>
        <ellipse cx="50" cy="65" rx="18" ry="14" fill="${s}"/>
        ${renderEyes(mood, 39, 61, 52)}
        <ellipse cx="50" cy="59" rx="3.5" ry="2.4" fill="#1E2722"/>
        <path d="M46 65Q50 68 54 65" stroke="#1E2722" stroke-width="2" fill="none" stroke-linecap="round"/>
      `;
      break;
  }

  const acc = renderAccessory(comp.accessory, a, p);
  return `<svg viewBox="0 0 100 100" role="img" aria-label="${comp.name}">${aura}${body}${acc}</svg>`;
}

export function renderBossSVG(boss, defeated = false) {
  const op = defeated ? "0.42" : "1";
  const eyes = defeated
    ? `<path d="M35 46L43 54M43 46L35 54M57 46L65 54M65 46L57 54" stroke="#FFFDF8" stroke-width="3" stroke-linecap="round"/>`
    : `<circle cx="39" cy="50" r="5" fill="#FFFDF8"/><circle cx="61" cy="50" r="5" fill="#FFFDF8"/>
       <circle cx="40" cy="50" r="2.5" fill="#1E2722"/><circle cx="60" cy="50" r="2.5" fill="#1E2722"/>
       <path d="M32 42L44 46M68 42L56 46" stroke="#1E2722" stroke-width="2.5" stroke-linecap="round"/>`;

  return `<svg viewBox="0 0 100 100" role="img" aria-label="${boss.name}" opacity="${op}">
    <path d="M28 32L20 14L40 26Z" fill="${boss.accent}"/>
    <path d="M72 32L80 14L60 26Z" fill="${boss.accent}"/>
    <path d="M18 66C18 38 32 24 50 24C68 24 82 38 82 66C82 81 70 86 50 86C30 86 18 81 18 66Z" fill="${boss.color}"/>
    ${eyes}
    <path d="M38 66Q50 74 62 66" stroke="#FFFDF8" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}
