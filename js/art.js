/**
 * オリジナルSVGイラスト生成（相棒24種・ウィークリーボス）
 * 外部画像不要で高速・高精細に表示されるRPGキャラクターアート
 */

export function renderCompanionSVG(comp) {
  const p = comp.primary;
  const s = comp.secondary;
  const a = comp.accent;
  const isSSR = comp.rarity === "SSR";
  const isSR = comp.rarity === "SR";

  const aura = isSSR
    ? `<circle cx="50" cy="52" r="44" fill="${a}" fill-opacity="0.16" />
       <path d="M50 5L53 13L61 14L55 19L57 27L50 23L43 27L45 19L39 14L47 13Z" fill="${a}" opacity="0.9"/>`
    : isSR
    ? `<circle cx="50" cy="54" r="41" fill="${a}" fill-opacity="0.12" />
       <circle cx="19" cy="24" r="3" fill="${a}" opacity="0.75"/>
       <circle cx="82" cy="22" r="2.5" fill="${a}" opacity="0.75"/>`
    : `<circle cx="50" cy="56" r="38" fill="${s}" fill-opacity="0.55" />`;

  let body = "";
  switch (comp.species) {
    case "owl":
      body = `
        <path d="M26 30L35 20L42 29Z" fill="${p}"/>
        <path d="M74 30L65 20L58 29Z" fill="${p}"/>
        <ellipse cx="50" cy="56" rx="27" ry="29" fill="${p}"/>
        <ellipse cx="50" cy="64" rx="18" ry="18" fill="${s}"/>
        <circle cx="39" cy="46" r="9.5" fill="#FFFDF8"/>
        <circle cx="61" cy="46" r="9.5" fill="#FFFDF8"/>
        <circle cx="40" cy="46" r="4.5" fill="#1E2722"/>
        <circle cx="60" cy="46" r="4.5" fill="#1E2722"/>
        <circle cx="41.5" cy="44" r="1.6" fill="#FFFFFF"/>
        <circle cx="61.5" cy="44" r="1.6" fill="#FFFFFF"/>
        <path d="M46 52L54 52L50 58Z" fill="${a}"/>
        <path d="M38 69Q44 73 50 69Q56 73 62 69" stroke="${p}" stroke-width="2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "cat":
      body = `
        <path d="M26 42L24 20L43 32Z" fill="${p}"/>
        <path d="M74 42L76 20L57 32Z" fill="${p}"/>
        <path d="M29 36L28 25L39 32Z" fill="${s}"/>
        <path d="M71 36L72 25L61 32Z" fill="${s}"/>
        <ellipse cx="50" cy="58" rx="28" ry="25" fill="${p}"/>
        <ellipse cx="50" cy="65" rx="17" ry="14" fill="${s}"/>
        <circle cx="38" cy="52" r="4.2" fill="#1E2722"/>
        <circle cx="62" cy="52" r="4.2" fill="#1E2722"/>
        <circle cx="39.5" cy="50.5" r="1.5" fill="#FFF"/>
        <circle cx="63.5" cy="50.5" r="1.5" fill="#FFF"/>
        <path d="M46 58Q50 62 54 58" stroke="#1E2722" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <ellipse cx="30" cy="59" rx="4" ry="2.2" fill="#F29B8F" opacity="0.65"/>
        <ellipse cx="70" cy="59" rx="4" ry="2.2" fill="#F29B8F" opacity="0.65"/>
        <circle cx="50" cy="76" r="4.5" fill="${a}"/>
      `;
      break;
    case "capy":
      body = `
        <circle cx="30" cy="37" r="7" fill="${p}"/>
        <circle cx="70" cy="37" r="7" fill="${p}"/>
        <rect x="23" y="34" width="54" height="46" rx="23" fill="${p}"/>
        <ellipse cx="50" cy="61" rx="19" ry="13" fill="${s}"/>
        <path d="M34 49Q38 46 42 49" stroke="#1E2722" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M58 49Q62 46 66 49" stroke="#1E2722" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <ellipse cx="50" cy="57" rx="4" ry="2.6" fill="#3B2F2F"/>
        <path d="M46 63Q50 66 54 63" stroke="#3B2F2F" stroke-width="2" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="27" r="7.5" fill="#F29E38"/>
        <path d="M50 20L53 16" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
      `;
      break;
    case "penguin":
      body = `
        <ellipse cx="50" cy="57" rx="26" ry="29" fill="${p}"/>
        <ellipse cx="50" cy="63" rx="18" ry="21" fill="${s}"/>
        <path d="M24 53Q15 62 24 70Z" fill="${p}"/>
        <path d="M76 53Q85 62 76 70Z" fill="${p}"/>
        <circle cx="40" cy="46" r="4" fill="#1E2722"/>
        <circle cx="60" cy="46" r="4" fill="#1E2722"/>
        <circle cx="41.2" cy="44.8" r="1.4" fill="#FFF"/>
        <circle cx="61.2" cy="44.8" r="1.4" fill="#FFF"/>
        <ellipse cx="50" cy="54" rx="7" ry="4.5" fill="${a}"/>
        <ellipse cx="38" cy="84" rx="7" ry="3.5" fill="${a}"/>
        <ellipse cx="62" cy="84" rx="7" ry="3.5" fill="${a}"/>
      `;
      break;
    case "dragon":
      body = `
        <path d="M16 45Q28 32 34 52Q22 60 16 45Z" fill="${a}" opacity="0.9"/>
        <path d="M84 45Q72 32 66 52Q78 60 84 45Z" fill="${a}" opacity="0.9"/>
        <path d="M35 30L30 16L44 26Z" fill="${a}"/>
        <path d="M65 30L70 16L56 26Z" fill="${a}"/>
        <ellipse cx="50" cy="56" rx="25" ry="26" fill="${p}"/>
        <ellipse cx="50" cy="65" rx="15" ry="15" fill="${s}"/>
        <circle cx="40" cy="48" r="4.3" fill="#FFFDF8"/>
        <circle cx="60" cy="48" r="4.3" fill="#FFFDF8"/>
        <circle cx="40.5" cy="48" r="2.3" fill="#1E2722"/>
        <circle cx="59.5" cy="48" r="2.3" fill="#1E2722"/>
        <path d="M44 58Q50 63 56 58" stroke="#FFFDF8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "fox":
    case "wolf":
      body = `
        <path d="M24 44L22 18L44 33Z" fill="${p}"/>
        <path d="M76 44L78 18L56 33Z" fill="${p}"/>
        <path d="M27 38L26 24L39 33Z" fill="${s}"/>
        <path d="M73 38L74 24L61 33Z" fill="${s}"/>
        <ellipse cx="50" cy="57" rx="27" ry="24" fill="${p}"/>
        <path d="M24 60Q38 56 50 78Q62 56 76 60Q70 81 50 81Q30 81 24 60Z" fill="${s}"/>
        <circle cx="38" cy="51" r="4" fill="#1E2722"/>
        <circle cx="62" cy="51" r="4" fill="#1E2722"/>
        <circle cx="39.3" cy="49.7" r="1.4" fill="#FFF"/>
        <circle cx="63.3" cy="49.7" r="1.4" fill="#FFF"/>
        <circle cx="50" cy="61" r="3.4" fill="#1E2722"/>
        <circle cx="50" cy="36" r="4" fill="${a}" opacity="0.85"/>
      `;
      break;
    case "unicorn":
      body = `
        <path d="M50 11L56 34H44Z" fill="#F4C768"/>
        <path d="M32 34L27 21L41 30Z" fill="${p}"/>
        <path d="M68 34L73 21L59 30Z" fill="${p}"/>
        <ellipse cx="50" cy="57" rx="26" ry="25" fill="${s}" stroke="${p}" stroke-width="2.5"/>
        <path d="M26 42Q36 28 50 34Q64 28 74 42" stroke="${a}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <circle cx="39" cy="53" r="4" fill="#1E2722"/>
        <circle cx="61" cy="53" r="4" fill="#1E2722"/>
        <circle cx="40.3" cy="51.7" r="1.5" fill="#FFF"/>
        <circle cx="62.3" cy="51.7" r="1.5" fill="#FFF"/>
        <ellipse cx="32" cy="60" rx="4.2" ry="2.2" fill="#F29B8F" opacity="0.6"/>
        <ellipse cx="68" cy="60" rx="4.2" ry="2.2" fill="#F29B8F" opacity="0.6"/>
        <path d="M45 64Q50 68 55 64" stroke="${p}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      `;
      break;
    case "rabbit":
      body = `
        <ellipse cx="37" cy="25" rx="7" ry="18" fill="${p}"/>
        <ellipse cx="63" cy="25" rx="7" ry="18" fill="${p}"/>
        <ellipse cx="37" cy="26" rx="3.5" ry="12" fill="${s}"/>
        <ellipse cx="63" cy="26" rx="3.5" ry="12" fill="${s}"/>
        <ellipse cx="50" cy="59" rx="26" ry="24" fill="${p}"/>
        <ellipse cx="50" cy="65" rx="16" ry="13" fill="${s}"/>
        <circle cx="39" cy="54" r="3.8" fill="#1E2722"/>
        <circle cx="61" cy="54" r="3.8" fill="#1E2722"/>
        <circle cx="40.2" cy="52.7" r="1.3" fill="#FFF"/>
        <circle cx="62.2" cy="52.7" r="1.3" fill="#FFF"/>
        <path d="M46 61Q50 65 54 61" stroke="#1E2722" stroke-width="2" fill="none" stroke-linecap="round"/>
        <rect x="64" y="42" width="11" height="8" rx="2" fill="${a}"/>
      `;
      break;
    case "slime":
    case "spirit":
      body = `
        <path d="M22 65C22 42 35 26 50 26C65 26 78 42 78 65C78 78 66 83 50 83C34 83 22 78 22 65Z" fill="${p}"/>
        <ellipse cx="38" cy="42" rx="7" ry="4" fill="#FFFFFF" opacity="0.45" transform="rotate(-20 38 42)"/>
        <circle cx="40" cy="57" r="4.2" fill="#1E2722"/>
        <circle cx="60" cy="57" r="4.2" fill="#1E2722"/>
        <circle cx="41.4" cy="55.6" r="1.5" fill="#FFF"/>
        <circle cx="61.4" cy="55.6" r="1.5" fill="#FFF"/>
        <path d="M45 66Q50 70 55 66" stroke="#1E2722" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="23" r="6" fill="${a}"/>
      `;
      break;
    case "panda":
      body = `
        <circle cx="30" cy="34" r="9" fill="${p}"/>
        <circle cx="70" cy="34" r="9" fill="${p}"/>
        <ellipse cx="50" cy="57" rx="27" ry="25" fill="${s}" stroke="${p}" stroke-width="2.2"/>
        <ellipse cx="38" cy="53" rx="7.5" ry="6" fill="${p}" transform="rotate(-15 38 53)"/>
        <ellipse cx="62" cy="53" rx="7.5" ry="6" fill="${p}" transform="rotate(15 62 53)"/>
        <circle cx="39" cy="52" r="2.6" fill="#FFFFFF"/>
        <circle cx="61" cy="52" r="2.6" fill="#FFFFFF"/>
        <ellipse cx="50" cy="61" rx="4" ry="2.5" fill="${p}"/>
        <path d="M46 66Q50 69 54 66" stroke="${p}" stroke-width="2" fill="none" stroke-linecap="round"/>
        <rect x="44" y="75" width="12" height="7" rx="2" fill="${a}"/>
      `;
      break;
    case "phoenix":
    case "griffin":
    case "bird":
      body = `
        <path d="M50 18L56 32L44 32Z" fill="${a}"/>
        <path d="M18 52Q28 38 34 58Q24 68 18 52Z" fill="${a}"/>
        <path d="M82 52Q72 38 66 58Q76 68 82 52Z" fill="${a}"/>
        <ellipse cx="50" cy="57" rx="24" ry="26" fill="${p}"/>
        <ellipse cx="50" cy="65" rx="15" ry="15" fill="${s}"/>
        <circle cx="40" cy="49" r="4" fill="#1E2722"/>
        <circle cx="60" cy="49" r="4" fill="#1E2722"/>
        <circle cx="41.2" cy="47.8" r="1.4" fill="#FFF"/>
        <circle cx="61.2" cy="47.8" r="1.4" fill="#FFF"/>
        <path d="M45 55L55 55L50 62Z" fill="${a}"/>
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
        <circle cx="39" cy="52" r="4" fill="#1E2722"/>
        <circle cx="61" cy="52" r="4" fill="#1E2722"/>
        <circle cx="40.3" cy="50.7" r="1.4" fill="#FFF"/>
        <circle cx="62.3" cy="50.7" r="1.4" fill="#FFF"/>
        <ellipse cx="50" cy="59" rx="3.5" ry="2.4" fill="#1E2722"/>
        <path d="M46 65Q50 68 54 65" stroke="#1E2722" stroke-width="2" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="30" r="4.5" fill="${a}"/>
      `;
      break;
  }

  return `<svg viewBox="0 0 100 100" role="img" aria-label="${comp.name}">${aura}${body}</svg>`;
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
