export default function HeroVisual() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <div className="hero-visual__atmosphere hero-visual__atmosphere--outer" />
      <div className="hero-visual__atmosphere hero-visual__atmosphere--inner" />
      <div className="hero-visual__halo" />
      <div className="hero-visual__frame hero-visual__frame--back" />
      <div className="hero-visual__frame hero-visual__frame--front" />

      <svg className="hero-visual__art" viewBox="0 0 640 560" focusable="false">
        <defs>
          <linearGradient id="heroLine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#DCFCE7" stopOpacity="0.15" />
            <stop offset="0.48" stopColor="#15803D" stopOpacity="0.95" />
            <stop offset="1" stopColor="#DCFCE7" stopOpacity="0.38" />
          </linearGradient>
          <linearGradient id="heroGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#DCFCE7" stopOpacity="0.42" />
            <stop offset="0.4" stopColor="#15803D" stopOpacity="0.18" />
            <stop offset="1" stopColor="#0B3D2E" stopOpacity="0.84" />
          </linearGradient>
          <radialGradient id="heroCore" cx="50%" cy="42%" r="65%">
            <stop offset="0" stopColor="#DCFCE7" stopOpacity="0.95" />
            <stop offset="0.16" stopColor="#15803D" stopOpacity="0.8" />
            <stop offset="1" stopColor="#0B3D2E" stopOpacity="0.08" />
          </radialGradient>
        </defs>

        <g className="hero-visual__orbit" fill="none" stroke="url(#heroLine)" strokeWidth="1.25" strokeOpacity="0.7">
          <ellipse cx="318" cy="280" rx="229" ry="167" transform="rotate(-23 318 280)" />
          <ellipse cx="318" cy="280" rx="189" ry="234" transform="rotate(39 318 280)" />
          <path d="M88 340c88-105 173-157 256-156 85 1 154 50 209 148" />
          <path d="M133 145c50 142 121 222 212 241 60 13 120-4 180-51" />
          <path d="M125 408c93-52 163-74 210-66 48 8 93 47 138 117" />
        </g>

        <g className="hero-visual__routes" fill="none" stroke="#15803D" strokeWidth="1.35" strokeOpacity="0.78">
          <path d="M81 280h107l43-42h78" />
          <path d="M415 149h72l55 55v54h42" />
          <path d="M104 410h97l48-48h65" />
          <path d="M407 395h80l53-53h44" />
          <path d="M313 79v63l-38 38v49" />
          <path d="M344 384v63l52 52" />
          <circle cx="81" cy="280" r="4" fill="#15803D" stroke="#DCFCE7" strokeWidth="1.2" />
          <circle cx="188" cy="280" r="4" fill="#15803D" stroke="#DCFCE7" strokeWidth="1.2" />
          <circle cx="558" cy="204" r="4" fill="#15803D" stroke="#DCFCE7" strokeWidth="1.2" />
          <circle cx="104" cy="410" r="4" fill="#15803D" stroke="#DCFCE7" strokeWidth="1.2" />
          <circle cx="584" cy="342" r="4" fill="#15803D" stroke="#DCFCE7" strokeWidth="1.2" />
          <circle cx="313" cy="79" r="4" fill="#15803D" stroke="#DCFCE7" strokeWidth="1.2" />
          <circle cx="396" cy="499" r="4" fill="#15803D" stroke="#DCFCE7" strokeWidth="1.2" />
        </g>

        <g className="hero-visual__satellites" fill="none">
          <circle className="hero-visual__node" cx="176" cy="164" r="8" fill="#15803D" stroke="#DCFCE7" strokeWidth="1.4" />
          <circle className="hero-visual__node" cx="489" cy="319" r="7" fill="#15803D" stroke="#DCFCE7" strokeWidth="1.4" />
          <circle className="hero-visual__node" cx="224" cy="445" r="6" fill="#15803D" stroke="#DCFCE7" strokeWidth="1.4" />
          <circle className="hero-visual__node" cx="428" cy="117" r="5" fill="#15803D" stroke="#DCFCE7" strokeWidth="1.4" />
          <circle className="hero-visual__node-core" cx="176" cy="164" r="2.4" fill="#DCFCE7" />
          <circle className="hero-visual__node-core" cx="489" cy="319" r="2.2" fill="#DCFCE7" />
          <circle className="hero-visual__node-core" cx="224" cy="445" r="2" fill="#DCFCE7" />
          <circle className="hero-visual__node-core" cx="428" cy="117" r="1.8" fill="#DCFCE7" />
        </g>

        <g className="hero-visual__core">
          <path
            className="hero-visual__core-shadow"
            fill="#0B3D2E"
            fillOpacity="0.94"
            stroke="#116B33"
            strokeWidth="1.2"
            d="m320 134 105 39v91c0 84-53 144-105 170-52-26-105-86-105-170v-91l105-39Z"
          />
          <path
            className="hero-visual__core-glass"
            fill="url(#heroGlass)"
            stroke="#15803D"
            strokeWidth="1.4"
            d="m320 134 105 39v91c0 84-53 144-105 170-52-26-105-86-105-170v-91l105-39Z"
          />
          <path
            className="hero-visual__core-facet"
            fill="#15803D"
            fillOpacity="0.2"
            stroke="#DCFCE7"
            strokeOpacity="0.62"
            strokeWidth="1"
            d="m320 164 75 28v70c0 60-34 105-75 128-41-23-75-68-75-128v-70l75-28Z"
          />
          <path className="hero-visual__core-cut" fill="url(#heroCore)" stroke="#DCFCE7" strokeOpacity="0.42" strokeWidth="1" d="m320 197 49 18v48c0 42-19 74-49 94-30-20-49-52-49-94v-48l49-18Z" />
          <path className="hero-visual__core-line" fill="none" stroke="#DCFCE7" strokeOpacity="0.76" strokeWidth="1.2" d="m320 134 105 39v91c0 84-53 144-105 170-52-26-105-86-105-170v-91l105-39Z" />
          <text className="hero-visual__monogram" fill="#DCFCE7" x="320" y="283" textAnchor="middle">BL</text>
          <circle className="hero-visual__core-point" cx="320" cy="316" r="4" fill="#DCFCE7" />
        </g>

        <g className="hero-visual__data-points" fill="none">
          <circle className="hero-visual__point" cx="136" cy="280" r="3.2" fill="#DCFCE7" />
          <circle className="hero-visual__point" cx="455" cy="149" r="2.8" fill="#DCFCE7" />
          <circle className="hero-visual__point" cx="152" cy="410" r="2.6" fill="#DCFCE7" />
        </g>
      </svg>

      <div className="hero-visual__base" />
    </div>
  );
}
