const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function downloadCertificate(subjectTitle: string, userName: string, subjectId: string) {
  const sanitizedSubject = escapeHtml(subjectTitle);
  const sanitizedName = escapeHtml(userName);
  const date = new Date().toLocaleDateString('ar-EG');
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1100" viewBox="0 0 1600 1100">
  <defs>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#d4b453" />
      <stop offset="60%" stop-color="#f7d67b" />
      <stop offset="100%" stop-color="#ffffff" />
    </linearGradient>
    <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f9f0d8" stop-opacity="0.9" />
      <stop offset="100%" stop-color="#f0e2b7" stop-opacity="0.6" />
    </linearGradient>
    <radialGradient id="radialGlow" cx="50%" cy="30%" r="55%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55" />
      <stop offset="100%" stop-color="#f4ecd0" stop-opacity="0" />
    </radialGradient>
    <pattern id="pattern" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
      <circle cx="0" cy="0" r="2" fill="#d4b453" opacity="0.25" />
      <circle cx="40" cy="40" r="2" fill="#d4b453" opacity="0.25" />
    </pattern>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="20" flood-color="#000000" flood-opacity="0.08" />
    </filter>
    <style>
      .background { fill: #f9f2dc; }
      .pattern-fill { fill: url(#pattern); }
      .outer-frame { fill: none; stroke: #a97b2f; stroke-width: 28; }
      .inner-frame { fill: none; stroke: url(#goldGrad); stroke-width: 16; }
      .line { fill: none; stroke: #c39a38; stroke-width: 6; stroke-linecap: round; }
      .main-title { fill: #7b4e18; font-family: 'Amiri', 'Tahoma', 'Segoe UI', sans-serif; font-size: 92px; font-weight: 800; }
      .subtitle { fill: #5b431f; font-family: 'Segoe UI', sans-serif; font-size: 34px; letter-spacing: 0.02em; }
      .name { fill: #1f2937; font-family: 'Amiri', 'Segoe UI', sans-serif; font-size: 82px; font-weight: 700; }
      .subject { fill: #3e3c3a; font-family: 'Segoe UI', sans-serif; font-size: 46px; font-weight: 700; }
      .body { fill: #4b4b4b; font-family: 'Segoe UI', sans-serif; font-size: 30px; line-height: 1.5; }
      .footer { fill: #5f4723; font-family: 'Segoe UI', sans-serif; font-size: 30px; }
      .minor { fill: #7f6a45; font-family: 'Segoe UI', sans-serif; font-size: 24px; }
      .signature { fill: #4f3f29; font-family: 'Segoe UI', sans-serif; font-size: 26px; font-weight: 700; }
    </style>
  </defs>

  <rect class="background" x="0" y="0" width="1600" height="1100" />
  <rect class="pattern-fill" x="0" y="0" width="1600" height="1100" opacity="0.18" />
  <rect x="40" y="40" width="1520" height="1020" rx="70" fill="url(#glowGrad)" opacity="0.95" />
  <rect class="outer-frame" x="60" y="60" width="1480" height="980" rx="60" />
  <rect class="inner-frame" x="90" y="90" width="1420" height="920" rx="50" />

  <g filter="url(#softShadow)">
    <rect x="130" y="130" width="1340" height="850" rx="44" fill="rgba(255,255,255,0.92)" />
  </g>

  <path d="M160 120 Q 100 180 160 240" fill="none" stroke="#b6912d" stroke-width="12" />
  <path d="M1440 120 Q 1500 180 1440 240" fill="none" stroke="#b6912d" stroke-width="12" />
  <path d="M160 980 Q 100 920 160 860" fill="none" stroke="#b6912d" stroke-width="12" />
  <path d="M1440 980 Q 1500 920 1440 860" fill="none" stroke="#b6912d" stroke-width="12" />

  <circle cx="800" cy="210" r="90" fill="url(#goldGrad)" opacity="0.15" />
  <circle cx="800" cy="210" r="42" fill="#ffffff" />
  <circle cx="800" cy="210" r="22" fill="#d4b453" />
  <text x="800" y="220" text-anchor="middle" class="subtitle">شهادة</text>

  <text x="800" y="320" text-anchor="middle" class="main-title">شهادة إتمام</text>
  <text x="800" y="375" text-anchor="middle" class="subtitle">تُمنح هذه الشهادة بكل فخر واعتزاز إلى</text>

  <text x="800" y="470" text-anchor="middle" class="name">${sanitizedName}</text>
  <text x="800" y="525" text-anchor="middle" class="subtitle">بسبب إكماله/إكمالها بنجاح مادة</text>
  <text x="800" y="585" text-anchor="middle" class="subject">${sanitizedSubject}</text>

  <text x="800" y="680" text-anchor="middle" class="body">
    تُشهد هذه الشهادة بأن حاملها أظهر التزاماً رائعاً وتفوقاً متميزاً في مساره التعليمي.
  </text>
  <text x="800" y="725" text-anchor="middle" class="body">
    ونأمل له دوام النجاح والتقدم في كل مرحلة قادمة.
  </text>

  <line class="line" x1="220" y1="760" x2="1380" y2="760" />

  <text x="280" y="820" class="footer">التاريخ: ${date}</text>
  <text x="1320" y="820" text-anchor="end" class="footer">أكاديمية المعرفة</text>
  <text x="800" y="745" text-anchor="middle" class="minor">شهادة معتمدة من منصة التعلم العربي</text>

  <g>
    <line x1="260" y1="860" x2="520" y2="860" stroke="#b6912d" stroke-width="3" />
    <text x="260" y="900" class="signature">المدرِّب</text>
  </g>
  <g>
    <line x1="1080" y1="860" x2="1340" y2="860" stroke="#b6912d" stroke-width="3" />
    <text x="1340" y="900" text-anchor="end" class="signature">ختم الأكاديمية</text>
  </g>

  <text x="800" y="980" text-anchor="middle" class="minor">نبارك لك إنجازك ونتمنى لك المزيد من الإنجازات</text>
</svg>`;

  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${subjectId}_certificate.svg`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
