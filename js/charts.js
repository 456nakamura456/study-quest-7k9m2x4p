/**
 * レスポンシブSVGグラフ描画（年5回定期考査推移・科目別バー・直近7日間学習グラフ）
 */

export function renderExamTrendChart(exams, subjectFilter, subjects) {
  const W = 460;
  const H = 220;
  const padL = 38;
  const padR = 20;
  const padT = 22;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const points = exams.map((exam) => {
    const scores = exam.scores || {};
    if (subjectFilter === "AVG") {
      const targetVals = [];
      const actualVals = [];
      subjects.forEach((s) => {
        const sc = scores[s.id];
        if (sc) {
          if (sc.target !== "" && sc.target != null) targetVals.push(Number(sc.target));
          if (sc.actual !== "" && sc.actual != null) actualVals.push(Number(sc.actual));
        }
      });
      return {
        label: exam.name.replace("考査", ""),
        target: targetVals.length ? Math.round((targetVals.reduce((a, b) => a + b, 0) / targetVals.length) * 10) / 10 : null,
        actual: actualVals.length ? Math.round((actualVals.reduce((a, b) => a + b, 0) / actualVals.length) * 10) / 10 : null,
      };
    } else {
      const sc = scores[subjectFilter] || {};
      return {
        label: exam.name.replace("考査", ""),
        target: sc.target !== "" && sc.target != null ? Number(sc.target) : null,
        actual: sc.actual !== "" && sc.actual != null ? Number(sc.actual) : null,
      };
    }
  });

  const hasData = points.some((p) => p.target !== null || p.actual !== null);
  if (!hasData) {
    return `<div class="empty-state" style="width:100%">目標点や結果を入力すると、年5回の推移グラフがここに描かれます📈</div>`;
  }

  const xAt = (i) => padL + (exams.length <= 1 ? plotW / 2 : (plotW / (exams.length - 1)) * i);
  const yAt = (v) => padT + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;

  const gridLines = [0, 25, 50, 75, 100]
    .map((v) => {
      const y = yAt(v);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#E5DEC9" stroke-dasharray="${v === 0 ? "0" : "3 3"}"/>
              <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="#7C8780" font-family="Outfit, sans-serif">${v}</text>`;
    })
    .join("");

  const buildPath = (key) => {
    let d = "";
    points.forEach((pt, i) => {
      if (pt[key] !== null) {
        d += (d === "" ? "M" : "L") + `${xAt(i).toFixed(1)},${yAt(pt[key]).toFixed(1)} `;
      }
    });
    return d;
  };

  const targetPath = buildPath("target");
  const actualPath = buildPath("actual");

  const dots = points
    .map((pt, i) => {
      const x = xAt(i);
      let out = `<text x="${x}" y="${H - 12}" text-anchor="middle" font-size="10" fill="#536058">${pt.label.slice(0, 6)}</text>`;
      if (pt.target !== null) {
        const yt = yAt(pt.target);
        out += `<circle cx="${x}" cy="${yt}" r="4" fill="#FFFDF8" stroke="#D48B1B" stroke-width="2.2"/>`;
      }
      if (pt.actual !== null) {
        const ya = yAt(pt.actual);
        out += `<circle cx="${x}" cy="${ya}" r="5" fill="#1E6B52" stroke="#FFFDF8" stroke-width="2"/>
                <text x="${x}" y="${ya - 9}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#165540" font-family="Outfit, sans-serif">${pt.actual}</text>`;
      }
      return out;
    })
    .join("");

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="年間5回の考査推移グラフ">
      ${gridLines}
      ${targetPath ? `<path d="${targetPath}" fill="none" stroke="#D48B1B" stroke-width="2.2" stroke-dasharray="5 4"/>` : ""}
      ${actualPath ? `<path d="${actualPath}" fill="none" stroke="#1E6B52" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
      ${dots}
      <g transform="translate(${padL}, 8)">
        <line x1="0" y1="0" x2="16" y2="0" stroke="#1E6B52" stroke-width="3"/>
        <text x="21" y="4" font-size="10" fill="#536058">結果</text>
        <line x1="60" y1="0" x2="76" y2="0" stroke="#D48B1B" stroke-width="2.2" stroke-dasharray="4 3"/>
        <text x="81" y="4" font-size="10" fill="#536058">目標</text>
      </g>
    </svg>`;
}

export function renderExamBarChart(exam, subjects) {
  const scores = exam.scores || {};
  const hasAny = subjects.some((s) => {
    const sc = scores[s.id];
    return sc && ((sc.target !== "" && sc.target != null) || (sc.actual !== "" && sc.actual != null));
  });

  if (!hasAny) {
    return `<div class="empty-state" style="width:100%">この考査の目標や結果を入力すると、科目別グラフが表示されます🧭</div>`;
  }

  const W = 460;
  const H = 220;
  const padL = 34;
  const padR = 14;
  const padT = 20;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const colW = plotW / Math.max(1, subjects.length);
  const barW = Math.min(28, colW * 0.56);

  const yAt = (v) => padT + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;

  const grid = [0, 50, 100]
    .map((v) => {
      const y = yAt(v);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#E5DEC9" stroke-dasharray="${v === 0 ? "0" : "3 3"}"/>
              <text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#7C8780" font-family="Outfit, sans-serif">${v}</text>`;
    })
    .join("");

  const bars = subjects
    .map((s, i) => {
      const sc = scores[s.id] || {};
      const target = sc.target !== "" && sc.target != null ? Number(sc.target) : null;
      const actual = sc.actual !== "" && sc.actual != null ? Number(sc.actual) : null;
      const cx = padL + colW * i + colW / 2;
      let parts = `<text x="${cx}" y="${H - 12}" text-anchor="middle" font-size="10" fill="#536058">${s.name.slice(0, 4)}</text>`;

      if (actual !== null) {
        const y = yAt(actual);
        const h = padT + plotH - y;
        const fill = target !== null && actual >= target ? "#1E6B52" : s.color;
        const targetClose = target !== null && Math.abs(yAt(target) - (y - 6)) < 14;
        const labelY = targetClose && h > 22 ? y + 14 : targetClose ? Math.min(y, yAt(target)) - 7 : y - 5;
        const labelFill = targetClose && h > 22 ? "#FFFDF8" : "#1E2722";
        parts += `<rect x="${cx - barW / 2}" y="${y}" width="${barW}" height="${h}" rx="5" fill="${fill}" opacity="0.92"/>
                  <text x="${cx}" y="${labelY}" text-anchor="middle" font-size="10" font-weight="700" fill="${labelFill}" font-family="Outfit, sans-serif">${actual}</text>`;
      }
      if (target !== null) {
        const yt = yAt(target);
        parts += `<line x1="${cx - barW / 2 - 4}" y1="${yt}" x2="${cx + barW / 2 + 4}" y2="${yt}" stroke="#D48B1B" stroke-width="2.6" stroke-linecap="round"/>`;
      }
      return parts;
    })
    .join("");

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="科目別の目標と結果グラフ">
      ${grid}
      ${bars}
      <g transform="translate(${padL}, 8)">
        <rect x="0" y="-5" width="10" height="8" rx="2" fill="#1E6B52"/>
        <text x="14" y="3" font-size="10" fill="#536058">結果（棒）</text>
        <line x1="80" y1="-1" x2="94" y2="-1" stroke="#D48B1B" stroke-width="2.6" stroke-linecap="round"/>
        <text x="99" y="3" font-size="10" fill="#536058">目標ライン</text>
      </g>
    </svg>`;
}

export function renderWeeklyActivityChart(daysData) {
  const W = 420;
  const H = 165;
  const padL = 32;
  const padR = 12;
  const padT = 22;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(30, ...daysData.map((d) => d.minutes));
  const colW = plotW / daysData.length;
  const barW = Math.min(28, colW * 0.52);

  const bars = daysData
    .map((d, i) => {
      const cx = padL + colW * i + colW / 2;
      const h = (d.minutes / maxVal) * plotH;
      const y = padT + plotH - h;
      const fill = d.isToday ? "#D95B43" : "#1E6B52";
      return `
        <rect x="${cx - barW / 2}" y="${y}" width="${barW}" height="${Math.max(3, h)}" rx="6" fill="${d.minutes > 0 ? fill : "#E5DEC9"}"/>
        ${d.minutes > 0 ? `<text x="${cx}" y="${y - 5}" text-anchor="middle" font-size="10" font-weight="700" fill="#1E2722" font-family="Outfit, sans-serif">${d.minutes}m</text>` : ""}
        <text x="${cx}" y="${H - 10}" text-anchor="middle" font-size="10" font-weight="${d.isToday ? "700" : "500"}" fill="${d.isToday ? "#C04A34" : "#536058"}">${d.label}</text>
      `;
    })
    .join("");

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="直近7日間の学習時間グラフ">
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#D2C8AE"/>
      <text x="${padL - 5}" y="${padT + 4}" text-anchor="end" font-size="9.5" fill="#7C8780" font-family="Outfit, sans-serif">${maxVal}m</text>
      <text x="${padL - 5}" y="${padT + plotH + 3}" text-anchor="end" font-size="9.5" fill="#7C8780" font-family="Outfit, sans-serif">0</text>
      ${bars}
    </svg>`;
}
