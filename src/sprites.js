const SPRITES = {
  cake: `
<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
  <ellipse cx="100" cy="169" rx="82" ry="14" fill="#b99968" stroke="#211711" stroke-width="5"/>
  <ellipse cx="100" cy="167" rx="63" ry="7" fill="#d6bf96" opacity=".7"/>
  <path d="M50 95 Q100 68 150 95 L144 108 Q100 85 56 108 Z" fill="#f3e8d2" stroke="#211711" stroke-width="5" stroke-linejoin="round"/>
  <path d="M58 108 Q100 86 142 108 L136 156 Q100 165 64 156 Z" fill="#c99652" stroke="#211711" stroke-width="5" stroke-linejoin="round"/>
  <path d="M62 129 Q100 140 138 129 L136 143 Q100 154 64 143 Z" fill="#f3e8d2" stroke="#211711" stroke-width="4" stroke-linejoin="round"/>
  <path d="M61 120 Q100 132 139 120" fill="none" stroke="#9c3024" stroke-width="6" stroke-linecap="round"/>
  <path d="M50 95 Q55 116 62 110 Q68 127 77 115 Q84 128 91 116 Q100 128 107 116 Q115 129 123 114 Q131 125 138 111 Q145 117 150 95 Z" fill="#f6eddb" stroke="#211711" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M100 64 C86 64 80 76 86 87 C91 96 100 103 100 103 C100 103 109 96 114 87 C120 76 114 64 100 64 Z" fill="#a63225" stroke="#211711" stroke-width="4"/>
  <path d="M100 67 L91 53 L99 60 L100 49 L104 60 L112 55 L105 67 Z" fill="#617947" stroke="#211711" stroke-width="3.5" stroke-linejoin="round"/>
  <circle cx="93" cy="79" r="2" fill="#f6eddb"/>
  <circle cx="106" cy="82" r="1.8" fill="#f6eddb"/>
  <circle cx="100" cy="90" r="1.6" fill="#f6eddb"/>
  <path d="M138 112 L134 151 L108 156 Q126 143 128 112 Z" fill="url(#dotInk)" opacity=".55"/>
  <path d="M70 150 L80 145 M76 158 L88 152 M130 116 L136 110" stroke="#7c5c33" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <path d="M36 169 Q40 160 48 159 M164 169 Q160 160 152 159" fill="none" stroke="#7c5c33" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>
</svg>`,
  candy: `
<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
  <g transform="translate(200 0) scale(-1 1)">
    <path d="M60 102 L22 78 Q33 94 19 106 Q33 118 24 136 L60 117 Z" fill="#c99b4b" stroke="#211711" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M55 105 L31 91 M54 111 L27 109 M55 116 L31 125" stroke="#7e5a2b" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="60" cy="109" rx="7" ry="12" fill="#d2a85a" stroke="#211711" stroke-width="4"/>
  </g>
  <ellipse cx="100" cy="106" rx="43" ry="35" fill="#a83226" stroke="#211711" stroke-width="5"/>
  <g clip-path="url(#candyClip)">
    <path d="M78 68 Q96 101 82 143" fill="none" stroke="#f3e4c5" stroke-width="11"/>
    <path d="M104 63 Q118 102 98 148" fill="none" stroke="#f3e4c5" stroke-width="10"/>
    <path d="M128 73 Q139 101 122 140" fill="none" stroke="#f3e4c5" stroke-width="9"/>
    <path d="M118 77 Q134 98 128 124" fill="none" stroke="#f3e4c5" stroke-width="3" opacity=".65"/>
  </g>
  <path d="M69 95 Q75 83 89 77" fill="none" stroke="#f6eddb" stroke-width="5" stroke-linecap="round" opacity=".85"/>
  <ellipse cx="100" cy="106" rx="43" ry="35" fill="none" stroke="#211711" stroke-width="5"/>
  <path d="M122 131 Q135 121 139 108" fill="none" stroke="#7d241b" stroke-width="5" stroke-linecap="round" opacity=".45"/>
  <path d="M47 85 l-8 -8 M41 103 l-11 0 M45 123 l-8 8" stroke="#b98a42" stroke-width="4" stroke-linecap="round"/>
</svg>`,
  veg: `
<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
  <ellipse cx="100" cy="170" rx="64" ry="11" fill="#a78356" opacity=".85"/>
  <path d="M75 101 Q90 102 95 114 L58 170 Q53 177 50 168 L50 104 Q62 94 75 101 Z" fill="#c57a39" stroke="#211711" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M57 124 L82 127 M54 145 L70 146" stroke="#8b4f25" stroke-width="3" stroke-linecap="round"/>
  <path d="M60 96 Q46 74 54 60 Q68 70 72 92 Q80 68 92 60 Q98 80 84 96 Z" fill="#647d49" stroke="#211711" stroke-width="4" stroke-linejoin="round"/>
  <path d="M64 95 Q59 78 58 68 M79 95 Q83 77 88 67" stroke="#384c31" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M85 110 Q80 138 82 161 Q100 171 120 161 Q119 137 114 110 Z" fill="#cbb27c" stroke="#211711" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M95 125 L94 158 M105 126 L107 157" stroke="#8d7148" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M62 105 C47 92 55 69 72 67 C74 47 100 39 112 57 C130 45 150 61 145 81 C160 91 154 112 136 114 C131 128 109 131 98 118 C84 131 62 124 62 105 Z" fill="#5d7548" stroke="#211711" stroke-width="5" stroke-linejoin="round"/>
  <path d="M76 83 q8 -12 18 -3 q10 -11 19 1 q9 -6 14 5" fill="none" stroke="#33482d" stroke-width="4" stroke-linecap="round"/>
  <path d="M78 99 q9 8 18 1 q8 9 18 1 q9 8 17 0" fill="none" stroke="#3b5234" stroke-width="4" stroke-linecap="round"/>
  <path d="M132 90 q10 3 13 10" fill="none" stroke="#b7c497" stroke-width="4" stroke-linecap="round" opacity=".65"/>
  <path d="M118 112 Q138 110 144 95 Q146 118 126 124 Z" fill="url(#dotInk)" opacity=".55"/>
</svg>`,
  fruit: `
<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
  <ellipse cx="100" cy="171" rx="67" ry="12" fill="#a78356" opacity=".85"/>
  <path d="M140 95 C133 95 128 103 129 113 C116 121 112 142 126 154 C138 164 160 160 166 145 C170 131 155 123 152 113 C151 103 147 95 140 95 Z" fill="#c7b265" stroke="#211711" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M140 95 C140 86 143 80 147 76" fill="none" stroke="#211711" stroke-width="5" stroke-linecap="round"/>
  <path d="M147 80 Q160 72 170 80 Q160 89 147 84 Z" fill="#617947" stroke="#211711" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M160 127 Q169 135 163 148" fill="none" stroke="#8e7c3e" stroke-width="3" stroke-linecap="round"/>
  <path d="M96 92 C82 74 52 84 52 118 C52 150 78 170 96 164 C114 170 140 150 140 118 C140 84 110 74 96 92 Z" fill="#7f9252" stroke="#211711" stroke-width="5" stroke-linejoin="round"/>
  <path d="M96 92 C95 81 99 72 105 67" fill="none" stroke="#211711" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M104 73 Q120 60 133 68 Q122 82 104 78 Z" fill="#5d7544" stroke="#211711" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M73 103 Q67 115 70 128" fill="none" stroke="#d2d9ad" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  <path d="M97 91 Q96 106 96 123" fill="none" stroke="#566a3e" stroke-width="3" stroke-linecap="round" opacity=".65"/>
  <path d="M124 98 Q140 112 135 139 Q127 156 108 162 Q124 142 122 112 Z" fill="url(#dotInk)" opacity=".5"/>
  <ellipse cx="100" cy="170" rx="58" ry="6" fill="none" stroke="#7c5c33" stroke-width="3" opacity=".65"/>
</svg>`,
  doctor: `
<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
  <circle cx="141" cy="54" r="19" fill="#3b2b22" stroke="#211711" stroke-width="4.5"/>
  <path d="M133 70 Q142 60 151 68" fill="none" stroke="#7d6551" stroke-width="3" stroke-linecap="round"/>
  <path d="M27 190 C31 160 55 143 80 136 L120 136 C145 143 169 160 173 190 Z" fill="#eadcc3" stroke="#211711" stroke-width="5" stroke-linejoin="round"/>
  <path d="M80 136 L93 171 L82 190 M120 136 L107 171 L118 190" fill="none" stroke="#211711" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M80 136 L96 165 L100 159 L104 165 L120 136" fill="#f4ebdc" stroke="#211711" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M112 166 L112 190 M146 154 L158 162 M40 158 L52 148" fill="none" stroke="#a38e6d" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
  <path d="M86 119 L86 139 Q100 150 114 139 L114 119 Z" fill="#d7b287" stroke="#211711" stroke-width="4" stroke-linejoin="round"/>
  <path d="M66 84 C60 60 74 36 100 36 C126 36 140 60 134 84 L134 96 Q132 118 115 126 L85 126 Q68 118 66 96 Z" fill="#3b2b22" stroke="#211711" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M72 79 C72 56 84 45 100 45 C116 45 128 56 128 79 C128 104 116 121 100 121 C84 121 72 104 72 79 Z" fill="#e7c59c" stroke="#211711" stroke-width="4.5"/>
  <path d="M70 83 C66 62 78 42 100 42 C122 42 134 62 130 83 C126 67 116 59 100 59 C84 59 74 67 70 83 Z" fill="#3b2b22" stroke="#211711" stroke-width="4" stroke-linejoin="round"/>
  <path d="M74 72 C80 64 87 61 94 60 M126 72 C120 64 113 61 106 60" fill="none" stroke="#7d6551" stroke-width="3" stroke-linecap="round"/>
  <path d="M72 57 Q100 48 128 57" fill="none" stroke="#2a211b" stroke-width="4" stroke-linecap="round"/>
  <circle cx="100" cy="48" r="17" fill="#d7cfbe" stroke="#211711" stroke-width="4"/>
  <circle cx="100" cy="48" r="10" fill="#f2ebdc" stroke="#211711" stroke-width="3"/>
  <path d="M95 45 Q98 41 103 43" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
  <circle cx="86" cy="85" r="14" fill="rgba(244,236,218,.28)" stroke="#211711" stroke-width="4"/>
  <circle cx="114" cy="85" r="14" fill="rgba(244,236,218,.28)" stroke="#211711" stroke-width="4"/>
  <path d="M100 84 L100 88 M72 83 L64 86 M128 83 L136 86" fill="none" stroke="#211711" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="87" cy="86" r="2.8" fill="#211711"/>
  <circle cx="113" cy="86" r="2.8" fill="#211711"/>
  <path d="M100 94 Q99 99 100 101 Q102 102 104 100" fill="none" stroke="#211711" stroke-width="3" stroke-linecap="round"/>
  <path d="M91 108 Q100 115 109 108" fill="none" stroke="#211711" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M76 104 Q78 112 84 116 M124 104 Q122 112 116 116" fill="none" stroke="#b0855f" stroke-width="3" stroke-linecap="round" opacity=".65"/>
  <path d="M78 138 C73 161 83 177 98 179 C116 181 122 162 122 139" fill="none" stroke="#243b35" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M122 139 C128 151 129 161 138 166" fill="none" stroke="#243b35" stroke-width="5.5" stroke-linecap="round"/>
  <circle cx="140" cy="169" r="11" fill="#c6b17b" stroke="#211711" stroke-width="3.5"/>
  <circle cx="140" cy="169" r="5" fill="#8f764d" stroke="#211711" stroke-width="2"/>
  <path d="M86 140 L86 159 M100 140 L100 150" stroke="#a38e6d" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
  <rect x="148" y="151" width="19" height="24" rx="2" fill="#d9c49d" stroke="#211711" stroke-width="2.5"/>
  <path d="M157.5 157 V169 M151.5 163 H163.5" stroke="#40593e" stroke-width="4.5" stroke-linecap="round"/>
</svg>`
};

const CURSOR_SVG = `
<svg viewBox="0 0 110 110" aria-hidden="true" focusable="false">
  <path d="M64 64 L100 102" fill="none" stroke="#211711" stroke-width="17" stroke-linecap="round"/>
  <path d="M64 64 L98 100" fill="none" stroke="#7a4a25" stroke-width="10" stroke-linecap="round"/>
  <path d="M80 81 L87 88" fill="none" stroke="#c79d56" stroke-width="10" stroke-linecap="round"/>
  <circle cx="44" cy="44" r="27" fill="rgba(245,233,211,.32)" stroke="#211711" stroke-width="11"/>
  <circle cx="44" cy="44" r="27" fill="none" stroke="#c49a55" stroke-width="4"/>
  <circle cx="44" cy="44" r="21" fill="rgba(218,231,207,.2)"/>
  <path d="M28 37 Q32 28 43 26" fill="none" stroke="#f8efe0" stroke-width="4" stroke-linecap="round" opacity=".9"/>
  <path d="M52 53 Q57 57 61 57" fill="none" stroke="#f8efe0" stroke-width="3" stroke-linecap="round" opacity=".65"/>
</svg>`;
