export default function Circuit(){
  return <svg className="track" viewBox="0 0 620 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#231448"/><stop offset=".55" stopColor="#884195"/><stop offset="1" stopColor="#ff815c"/></linearGradient>
      <linearGradient id="sun" x2="0" y2="1"><stop stopColor="#fff0a0"/><stop offset="1" stopColor="#ff526d"/></linearGradient>
      <linearGradient id="paint" x2="0" y2="1"><stop stopColor="#fff5c8"/><stop offset=".18" stopColor="#ff9942"/><stop offset=".7" stopColor="#fb4a25"/><stop offset="1" stopColor="#921b50"/></linearGradient>
      <radialGradient id="halo"><stop stopColor="#ff7844" stopOpacity=".9"/><stop offset="1" stopColor="#ff7444" stopOpacity="0"/></radialGradient>
      <pattern id="lit" width="10" height="13" patternUnits="userSpaceOnUse"><path stroke="#a678fe" strokeWidth="3" d="M2 3h4"/></pattern>
      <clipPath id="disc"><circle cx="370" cy="131" r="99"/></clipPath>
    </defs>
    <path fill="url(#sky)" d="M0 0h620v340H0z"/>
    <circle cx="370" cy="135" r="225" fill="url(#halo)"/>
    {Array.from({length:50},(_,i)=><circle key={i} cx={i*173%620} cy={i*49%144} r={i%3*.55+.35} fill="#ffeae7"/>)}
    <g clipPath="url(#disc)">
      <path fill="url(#sun)" d="M260 20h220v90H260z M260 113h220v13H260z M260 130h220v12H260z M260 147h220v10H260z M260 163h220v9H260z M260 179h220v7H260z"/>
    </g>
    <g className="comet" stroke="#ffd6bb" strokeWidth="2"><path d="M200 38l72 -22m210 58 92 -29"/></g>
    <path fill="#5c326e" d="M0 102l130 48 40 -30 125 56 43 -14 60 14 111 -54 43 14 68 -51v155H0Z"/>
    {Array.from({length:32},(_,i)=>{
      const h=18+Math.floor(Math.abs(i-17)*(i*37%9));
      return <g key={i} transform={`translate(${i*20} ${216-h})`}>
        <path fill="#281b4b" d={`M0 0h22v${h}H0Z`}/>
        {i%3!==1 && <rect x="3" y="4" width="16" height={h-6} fill="url(#lit)" opacity=".55"/>}
        {i%4===0 && <path stroke="#30214e" strokeWidth="3" d="M10 0v-22"/>}
      </g>
    })}
    <path fill="#181630" d="M0 210h620v130H0z"/>
    <path fill="#332454" d="M310 210h90l260 130H-120z"/>
    <path fill="#f87171" d="M0 220l320 -10L0 229zm620 0-227 -10 227 22z"/>
    <g stroke="#e9b6ff" strokeWidth="4" strokeDasharray="30 38" className="rush">
      <path d="M318 212L-55 356M395 212l283 152"/>
    </g>
    <path stroke="#bb6af7" strokeWidth="2" d="M0 300l312 -89m308 94-217 -94"/>
    <ellipse cx="365" cy="284" rx="165" ry="16" fill="#100d22"/>
    <g className="coupe" stroke="#170f29" strokeWidth="3" strokeLinejoin="round">
      <path fill="#100e22" d="M240 237h44v51h-44zM446 237h44v51h-44z"/>
      <path fill="url(#paint)" d="M215 224l35 -12 27 -38q7 -9 24 -10h126q20 1 26 10l27 38 35 12 -9 45 -18 12H242l-18 -12Z"/>
      <path fill="#272044" d="M266 209l26 -36h146l26 36Z"/>
      <path stroke="#7665ab" d="M290 180h149m-154 8h160m-166 8h172m-179 8h186"/>
      <path fill="#161227" d="M219 222l60 8h172l60 -8 -10 29H229Z"/>
      <path fill="#ff3746" stroke="#ffb285" strokeWidth="2" d="M233 229l81 7 8 9 -83 -4zm264 0-81 7 -8 9 83 -4z"/>
      <path fill="#151124" d="M248 281l19 -18h196l19 18Z"/>
      <path fill="#ffe1ac" d="M338 242h54v20h-54z"/>
      <text x="365" y="256" fontSize="11" fontWeight="900" textAnchor="middle" stroke="none" fill="#190e30">CH-01</text>
      <path stroke="#ffce71" d="M230 220h270"/>
      <path fill="#100e22" d="M253 206l-19 -9 -11 8 28 7zm224 0 19 -9 11 8 -28 7z"/>
    </g>
  </svg>;
}
