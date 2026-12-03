import React from 'react';
import {Budi, ink} from './Character';

const O = {stroke: ink, strokeLinejoin:'round', strokeLinecap:'round', strokeWidth:5};
const soft = {stroke:'#aa9073', strokeLinejoin:'round', strokeLinecap:'round', strokeWidth:3};
const jade = '#36796c';

export function Plant({x,y,scale=1}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} {...O}>
    <path d="M -18 -39 Q -31 -82 -55 -101 Q -65 -69 -29 -54 Z M -9 -42 Q -26 -100 -9 -132 Q 13 -104 3 -72 Z
      M 3 -43 Q 15 -104 59 -119 Q 61 -83 24 -65Z M 7 -38 Q 39 -87 68 -80 Q 51 -48 22 -47Z"
      fill="#728d63"/>
    <path d="M 2 -30 Q -7 -77 -10 -110 M -3 -40 Q 10 -75 46 -102 M -12 -40 Q -26 -70 -45 -83"
      fill="none" stroke="#4d6553" strokeWidth="3"/>
    <path d="M -36 -47 H 39 L 27 -4 Q 2 5 -25 -4Z" fill="#cf865e"/>
    <rect x="-40" y="-53" width="83" height="14" rx="5" fill="#e6a373"/>
    <path d="M -26 -33 L -22 -16" stroke="#f1b485" strokeWidth="3" />
  </g>;
}

export function WindowView({x=65,y=106,scale=1,pan=0}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x="-12" y="-8" width="350" height="284" rx="24" fill="#dcae76"/>
    <rect x="0" y="0" width="324" height="266" rx="20" fill="#fff3d1" {...O} />
    <svg x="13" y="13" width="298" height="239" viewBox="0 0 298 239">
      <rect width="298" height="239" fill="#c6ded3"/>
      <circle cx={86-pan} cy="60" r="34" fill="#ffdf9c"/>
      <path d="M -20 170 Q 30 123 76 144 T 163 148 T 240 133 Q 277 108 328 137 V 244 H -20Z" fill="#a1b29c" transform={`translate(${pan} 0)`}/>
      <path d="M -30 204 Q 50 162 101 191 T 219 179 Q 265 155 320 169 V 245 H -30Z" fill="#7f9b7d"/>
      <path d="M 8 203 L 8 165 L 61 165 L 61 198Z M 73 202 L 73 171 L 106 171 L 106 200 Z M 218 197 L 218 154 L 272 154 L 272 196Z" fill="#f2c98d" stroke="#637872" strokeWidth="2.5"/>
      <path d="M 1 166 L 34 139 L 68 166 Z M 68 173 L 90 153 L 113 173 Z M 207 156 L 246 128 L 284 156 Z" fill="#b77964" stroke="#637872" strokeWidth="2.5"/>
      <path d="M 190 56 Q 206 45 222 56 Q 238 47 257 60 M 39 101 Q 59 92 77 102"
        fill="none" stroke="#fffbdf" strokeWidth="4" strokeLinecap="round" opacity=".8"/>
    </svg>
    <path d="M 162 11 V 254 M 12 136 H 312" stroke={ink} strokeWidth="5"/>
    <path d="M 170 12 V 251 M 15 143 H 309" stroke="#fff4d7" strokeWidth="5"/>
    <rect x="-15" y="252" width="358" height="19" rx="7" fill="#f3d6ab" {...O} />
    <path d="M 22 18 L 71 18 L 34 79 L 20 79 Z M 49 149 L 105 149 L 44 240 L 25 240 Z M 211 150 L 247 150 L 181 230 L 181 199 Z"
      fill="#fffef1" opacity=".23"/>
  </g>;
}

export function Clock({x=980,y=138,t=0}) {
  return <g transform={`translate(${x} ${y})`} {...O}>
    <circle r="45" cy="5" cx="3" fill="#dec095" stroke="none"/>
    <circle r="42" fill="#fef3db"/>
    <circle r="33" fill="#fff9e8" stroke="#e6cb9c" strokeWidth="2.5"/>
    {[0,90,180,270].map(r=><path key={r} d="M 0 -27 L 0 -30" transform={`rotate(${r})`} strokeWidth="3.5"/>)}
    <path d="M -14 -15 L 0 0 L 20 -3" fill="none" strokeWidth="3.5"/>
    <path d="M 0 6 L 0 -25" transform={`rotate(${126 + Math.floor(t) * 6})`} stroke="#c77b5c" strokeWidth="1.8"/>
    <circle r="3.5" fill={ink} stroke="none"/>
  </g>;
}

export function Room({t=0}) {
  return <g>
    <rect width="1280" height="720" fill="#f6deb0"/>
    <path d="M 0 0 H 1280 V 86 Q 920 60 786 125 Q 348 221 0 156Z" fill="#fbe9c6"/>
    <path d="M 0 480 H 1280 V 720 H 0Z" fill="#d9b18a"/>
    <path d="M 0 482 H 1280 M 0 501 H 1280" stroke="#a8856e" strokeWidth="3"/>
    <path d="M 89 720 L 203 500 M 440 720 L 475 500 M 747 720 L 718 500 M 1056 720 L 950 500"
      stroke="#bc9778" strokeWidth="2.6" opacity=".73"/>
    <path d="M 388 314 L 830 480 L 1052 720 L 699 720 L 177 478 Z" fill="#fff0bd" opacity=".40"/>
    <WindowView x={106} y={101} scale={1.03} pan={Math.sin(t *.18) * 2}/>
    <g {...soft} fill="#f9e8ca">
      <rect x="547" y="105" width="100" height="128" rx="5" transform="rotate(-4 597 170)" />
      <rect x="664" y="77" width="117" height="87" rx="5" transform="rotate(4 711 102)" />
      <path d="M 563 190 Q 581 158 600 184 Q 619 145 635 183V211H566Z" fill="#adc5a4" stroke="none"/>
      <path d="M 685 145 Q 715 123 733 132 Q 745 110 769 117 L 769 151H685Z" fill="#d4a77e" stroke="none"/>
      <circle cx="595" cy="140" r="16" fill="#f1c882" stroke="none"/>
    </g>
    <Clock x={1004} y={137} t={t}/>
    <ellipse cx="716" cy="646" rx="504" ry="81" fill="#c98d77" opacity=".26"/>
    <ellipse cx="711" cy="644" rx="456" ry="72" fill="#e8c888"/>
    <ellipse cx="711" cy="644" rx="428" ry="60" fill="none" stroke="#f6ddb0" strokeWidth="4"/>
    <Plant x={1188} y={596} scale={1.24}/>
  </g>;
}

export function Sofa() {
  return <g {...O}>
    <path d="M 470 543 L 453 582 H 479 L 502 545 M 1061 545 L 1077 581 H 1103 L 1092 540" fill="#91664c"/>
    <path d="M 431 505 L 447 371 Q 452 318 501 313 Q 728 301 1037 312 Q 1084 319 1094 369 L 1115 511Z" fill="#cf846f"/>
    <path d="M 477 467 L 492 359 Q 500 338 515 337 Q 615 334 735 333 Q 751 334 757 355 L 763 467 M 763 467 L 772 352 Q 779 332 797 332 Q 932 332 1035 340 Q 1054 341 1062 359 L 1079 465"
      fill="none" stroke="#9e584e" strokeWidth="4"/>
    <path d="M 513 332 Q 710 322 1030 330" fill="none" stroke="#f2ad8b" strokeWidth="4"/>
    <path d="M 478 502 Q 489 462 531 463 L 1053 463 Q 1093 470 1102 498 L 1071 526 H 480Z" fill="#eaa585"/>
    <path d="M 468 506 Q 661 509 757 509 Q 938 505 1091 507" fill="none" stroke="#9d655b" strokeWidth="3"/>
    <path d="M 435 436 Q 445 411 473 413 Q 500 416 506 443 L 510 509 H 1044 L 1054 444 Q 1061 416 1095 419 Q 1130 418 1133 449
      L 1133 529 Q 1130 559 1107 562 H 459 Q 431 557 431 528Z" fill="#d78771"/>
    <path d="M 452 462 Q 459 441 475 444 Q 487 447 488 467 M 1076 456 Q 1084 440 1103 445" fill="none" stroke="#f0aa8f" strokeWidth="4"/>
    <path d="M 451 537 Q 727 545 1111 535" fill="none" stroke="#b46e61" strokeWidth="3"/>
    <g transform="translate(1008 422) rotate(10)">
      <path d="M -46 -43 Q 3 -51 42 -43 L 53 29 Q 19 43 -43 42 Q -59 -5 -46 -43Z" fill="#eac485"/>
      <path d="M -33 -30 L 39 28 M -41 -1 L 4 35 M -7 -37 L 43 3" stroke="#f7dda1" strokeWidth="5" opacity=".8"/>
    </g>
  </g>;
}

export function PhoneProp({x,y,opacity=1}) {
  return <g transform={`translate(${x} ${y}) rotate(-11)`} opacity={opacity} {...O}>
    <rect x="-23" y="-10" width="46" height="20" rx="5" fill="#334a56" strokeWidth="3"/>
    <rect x="-19" y="-7" width="39" height="13" rx="3" fill="#a7d9cc" strokeWidth="1.5"/>
    <path d="M -12 -2 H 10" stroke="#5c9e91" strokeWidth="1.5"/>
  </g>;
}

export function Mug({x,y,scale=1,t=0}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} {...O}>
    <path d="M 11 -32 Q 43 -45 38 -19 Q 34 -8 15 -13" fill="none" strokeWidth="4"/>
    <path d="M -23 -36 H 23 L 19 -9 Q 0 1 -18 -9Z" fill="#f1c16f" strokeWidth="3.5"/>
    <ellipse cx="0" cy="-35" rx="23" ry="6" fill="#fff4d2" strokeWidth="3.5"/>
    <path d="M -6 -46 Q -16 -58 -5 -73 M 9 -47 Q 20 -58 12 -71" transform={`translate(${Math.sin(t*2)} 0)`}
      stroke="#fff7e5" fill="none" opacity=".75" strokeWidth="3"/>
  </g>;
}

export function CoffeeTable({t=0}) {
  return <g {...O}>
    <ellipse cx="577" cy="634" rx="151" ry="21" fill="#432e2c" opacity=".10" stroke="none"/>
    <path d="M 484 530 L 468 623 H 483 L 512 534Z M 651 530 L 675 616 H 691 L 681 530Z" fill="#a67858"/>
    <path d="M 434 517 Q 459 475 564 477 Q 691 475 731 511 L 729 528 Q 670 548 557 547 Q 471 546 431 529Z" fill="#b77b59"/>
    <path d="M 435 515 Q 457 482 558 480 Q 674 478 730 511 Q 699 532 565 534 Q 468 533 435 515Z" fill="#ecc391"/>
    <path d="M 471 510 Q 521 490 588 494 M 619 526 Q 677 520 701 511" stroke="#dba773" fill="none" strokeWidth="2.5"/>
    <Mug x={530} y={512} scale={.85} t={t}/>
  </g>;
}

export function Laptop({x,y,scale=1,closed=0,t=0,glow=false}) {
  const h = 112 * (1 - .92 * closed);
  return <g transform={`translate(${x} ${y}) scale(${scale})`} {...O}>
    <path d={`M -93 0 L -75 ${-h} Q -75 ${-h-8} -63 ${-h-8} H 73 Q 82 ${-h-8} 85 ${-h}
      L 93 0 Z`} fill={glow ? '#759d9c' : '#395864'}/>
    {closed < .75 && <path d={`M -81 -10 L -68 ${-h+3} H 73 L 82 -10Z`} fill={glow ? '#cae8dd' : '#50717a'} stroke={ink} strokeWidth="3"/>}
    <path d="M -104 0 H 105 L 129 15 Q 126 22 107 23 H -107 Q -123 22 -127 15Z" fill="#819d9c"/>
    <path d="M -43 3 H 36 L 45 12 H -53Z" fill="#638586" strokeWidth="2.3"/>
    {glow && closed < .5 && <g fill="#527f7e" strokeWidth="0" opacity={1-closed}>
      <rect x="-56" y={-h+16} width="78" height="8" rx="4"/>
      <rect x="-55" y={-h+38} width={91+Math.sin(t)*4} height="6" rx="3" opacity=".5"/>
      <rect x="-55" y={-h+51} width="66" height="6" rx="3" opacity=".5"/>
    </g>}
  </g>;
}

export function Desk({palette='home'}) {
  return <g {...O}>
    <rect x="594" y="503" width="560" height="108" rx="11" fill={palette === 'home' ? '#cd906e' : '#8aad9f'}/>
    <path d="M 608 553 H 1141 M 630 607 V 663 M 1101 609 V 663" fill="none" strokeWidth="6"/>
    <rect x="571" y="503" width="606" height="24" rx="9" fill={palette === 'home' ? '#f2c999' : '#bdd8c7'}/>
  </g>;
}

export function StaffOffice({t}) {
  return <g>
    <rect width="1280" height="720" fill="#dbe9d7"/>
    <path d="M 0 483 H 1280 V 720 H 0Z" fill="#bdccbb"/>
    <path d="M 0 486 H 1280" stroke="#9eb4a7" strokeWidth="4"/>
    <WindowView x={96} y={105} scale={.94}/>
    <rect x="594" y="107" width="339" height="149" rx="13" fill="#ecf2db" stroke="#66867b" strokeWidth="4"/>
    <path d="M 627 148 H 850 M 628 179 H 749 M 627 212 H 808" stroke="#8aaca0" strokeWidth="8" strokeLinecap="round"/>
    <rect x="1053" y="338" width="141" height="188" rx="10" fill="#a2bbaa" {...O}/>
    <path d="M 1055 396 H 1192 M 1055 461 H 1192 M 1109 372 H 1136 M 1109 429 H 1136 M 1109 493 H 1136"
      {...O} fill="none" strokeWidth="3"/>
    <Plant x={1112} y={338} scale={.79}/>
    <ellipse cx="765" cy="655" rx="414" ry="49" fill="#8db5a6" opacity=".35"/>
    <path d="M 591 437 Q 584 333 621 315 H 789 Q 818 318 818 349 V 549 H 592Z" fill="#6b8b86" {...O}/>
    <Budi kind="petugas" x={735} y={576} scale={1.41} t={t} sit={.8} lean={5} gaze={.83} typing={.65 + Math.sin(t*2)*.17}/>
    <Desk palette="office"/>
    <Laptop x={912} y={507} scale={1.1} glow t={t} />
    <Mug x={1077} y={510} scale={.77} t={t}/>
    <g transform="translate(667 493) scale(.88)" {...O}>
      <path d="M -52 -15 L 34 -20 L 58 -4 L 52 9 H -44 L -59 0Z" fill="#e7e8c2" strokeWidth="3"/>
      <path d="M -35 -10 H 21 M -28 -3 H 30" stroke="#82998a" strokeWidth="2.4"/>
    </g>
  </g>;
}

function House({x,y,scale=1,paint='#f4d3a4',roof='#ae6c61'}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} {...O}>
    <rect x="-101" y="-124" width="190" height="128" rx="3" fill={paint}/>
    <path d="M -124 -117 L -52 -196 L 57 -196 L 112 -118Z" fill={roof}/>
    <path d="M -97 -144 H 94 M -82 -162 H 79 M -65 -179 H 63" opacity=".31" fill="none" stroke="#f4ba94" strokeWidth="3"/>
    <path d="M -89 -10 L -89 -83 H 84" fill="none" stroke="#d3aa80" strokeWidth="3"/>
    <rect x="-34" y="-78" width="63" height="82" rx="4" fill="#617d72"/>
    <rect x="-82" y="-82" width="35" height="39" rx="3" fill="#bad4b9" strokeWidth="3.5"/>
    <rect x="41" y="-82" width="35" height="39" rx="3" fill="#bad4b9" strokeWidth="3.5"/>
    <path d="M -65 -81 V -44 M 58 -80 V -43 M -81 -62 H -48 M 41 -62 H 75" strokeWidth="2.5"/>
    <circle cx="16" cy="-31" r="3" fill="#f4d49b" stroke="none"/>
  </g>;
}

function Tree({x,y,scale=1}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} {...O}>
    <path d="M -8 1 L -10 -101 L -34 -123 L -29 -133 L -8 -116 L 0 -154 L 11 -153 L 10 -117 L 30 -136 L 37 -131 L 13 -103 L 9 1Z"
      fill="#946b53"/>
    <path d="M -58 -101 Q -99 -115 -82 -151 Q -96 -193 -47 -205 Q -27 -244 14 -225 Q 58 -239 71 -199 Q 111 -184 84 -148
      Q 93 -108 48 -102 Q 14 -78 -18 -97 Q -42 -88 -58 -101Z" fill="#7c9b6d"/>
    <path d="M -72 -174 Q -60 -205 -33 -192 M 18 -213 Q 36 -212 49 -199 M 47 -144 Q 61 -140 66 -153"
      fill="none" stroke="#a6b67e" strokeWidth="5"/>
  </g>;
}

export function Clinic({x,y,scale=1}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} {...O}>
    <rect x="-148" y="-155" width="286" height="157" rx="6" fill="#e6ead0"/>
    <path d="M -168 -151 L -143 -189 H 137 L 158 -151Z" fill="#6c9a85"/>
    <path d="M -129 -124 H 120 V -98 H -129Z" fill="#fcf4d2"/>
    <text x="-5" y="-105" textAnchor="middle" stroke="none" fill={ink} fontWeight="800" fontSize="17" letterSpacing="1.2">FASILITAS KESEHATAN</text>
    <rect x="-35" y="-81" width="65" height="84" rx="4" fill="#9fc4b2"/>
    <path d="M -2 -80 V 3 M -16 -44 V -32 M 12 -44 V -32" fill="none" strokeWidth="3"/>
    <rect x="-121" y="-74" width="54" height="48" rx="8" fill="#bad9c6" strokeWidth="4"/>
    <rect x="66" y="-74" width="54" height="48" rx="8" fill="#bad9c6" strokeWidth="4"/>
    <path d="M -94 -74 V -26 M 93 -74 V -26" strokeWidth="3"/>
    <circle cx="-4" cy="-155" r="25" fill="#fcf4d2" strokeWidth="4"/>
    <path d="M -4 -167 V -143 M -16 -155 H 8" stroke="#53917a" strokeWidth="8"/>
    <path d="M -54 9 H 50" strokeWidth="4"/>
  </g>;
}

export function Street({t=0,night=false}) {
  return <g>
    <rect width="1280" height="720" fill={night ? '#d8e5df' : '#e6ecce'}/>
    <circle cx="1093" cy="125" r="76" fill="#f8d590"/>
    <path d="M -20 353 Q 114 244 251 299 T 514 305 T 796 290 T 1097 305 T 1318 292 V 590 H -20Z"
      fill="#bfd0a8" transform={`translate(${-Math.min(t,10)*1.5} 0)`}/>
    <path d="M -12 430 Q 182 346 355 393 T 670 380 Q 837 338 1024 381 T 1310 387 V 596 H -12Z" fill="#a9be96"/>
    <path d="M 83 132 Q 118 105 159 131 Q 182 113 209 134 M 628 154 Q 654 133 686 154 Q 710 143 731 158"
      fill="none" stroke="#fbf5d7" strokeWidth="13" strokeLinecap="round"/>
    <path d="M 0 537 H 1280 V 720 H 0Z" fill="#b7bda9"/>
    <path d="M 0 525 H 1280 V 563 H 0Z" fill="#eddbaf"/>
    <path d="M 0 525 H 1280 M 0 563 H 1280" stroke="#a3a485" strokeWidth="3"/>
    <path d="M 0 677 H 1280" stroke="#f4e9c6" strokeWidth="5" strokeDasharray="46 38"/>
    <House x={323} y={525} scale={1.21}/>
    <House x={68} y={526} scale={.96} paint="#e0cba6" roof="#99726a"/>
    <Tree x={517} y={531} scale={1.13}/>
    <Tree x={1221} y={526} scale={1.18}/>
    <Clinic x={960} y={523} scale={1.17}/>
    <Plant x={165} y={536} scale={.54}/>
    <Plant x={1143} y={534} scale={.63}/>
  </g>;
}

export function Signpost({x,y,scale=1,t=0}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} {...O}>
    <ellipse cx="0" cy="8" rx="69" ry="10" fill="#425a50" opacity=".17" stroke="none"/>
    <path d="M -11 -224 Q 0 -237 11 -225V 0 Q 0 7 -11 1Z" fill="#b08663"/>
    <g transform={`rotate(${-3 + Math.sin(t*2.4) * 1.3} 0 -188)`}>
      <path d="M -118 -214 H 83 L 116 -189 L 83 -166 H -118Z" fill="#fff2ce"/>
      <text x="-19" y="-180" fontSize="22" fill={ink} stroke="none" textAnchor="middle" fontWeight="800">RUMAH SAKIT</text>
    </g>
    <g transform={`rotate(${5 + Math.sin(t*2.1) * 1.05} 0 -135)`}>
      <path d="M 100 -158 H -78 L -114 -134 L -78 -111 H 100Z" fill="#abcead"/>
      <text x="-4" y="-126" fontSize="22" fill={ink} stroke="none" textAnchor="middle" fontWeight="800">PUSKESMAS</text>
    </g>
    <g transform="rotate(-4 0 -76)">
      <path d="M -82 -95 H 59 L 85 -75 L 60 -55 H -82Z" fill="#e8b68a"/>
      <text x="-3" y="-68" fontSize="20" fill={ink} stroke="none" textAnchor="middle" fontWeight="800">KLINIK</text>
    </g>
  </g>;
}

export function WaitingRoom({t}) {
  return <g>
    <rect width="1280" height="720" fill="#e3e4d1"/>
    <path d="M 0 466 H 1280 V 720 H 0Z" fill="#c6c8b3"/>
    <path d="M 0 469 H 1280 M 0 618 H 1280 M 445 470 L 339 720 M 829 470 L 914 720" stroke="#a0ad9d" strokeWidth="3"/>
    <WindowView x={98} y={89} scale={.76}/>
    <g transform="translate(797 82)" {...O}>
      <rect width="329" height="80" rx="12" fill="#40675f"/>
      <text x="164" y="49" fill="#fff2cf" stroke="none" textAnchor="middle" fontWeight="800" fontSize="26" letterSpacing="2">RUANG TUNGGU</text>
    </g>
    <Clock x={576} y={112} t={t}/>
    <path d="M 287 505 H 974 L 984 523 H 272Z" fill="#78948e" {...O}/>
    {[345,496,648,799,947].map(x=>
      <g key={x} {...O}>
        <rect x={x-71} y="389" width="126" height="113" rx="16" fill="#8faaa0"/>
        <path d={`M ${x-58} 414 Q ${x-51} 405 ${x-42} 405 H ${x+26}`} fill="none" stroke="#bed0bc" strokeWidth="4"/>
        <path d={`M ${x-53} 521 L ${x-56} 572 H ${x-44} L ${x-37} 525 M ${x+32} 524 L ${x+38} 572 H ${x+51} L ${x+49} 521`} fill="#607e77"/>
      </g>)}
    <Budi kind="ibu" x={354} y={562} scale={.93} sit={.85} t={t} gaze={.63} face="fokus"/>
    <Budi x={505} y={570} scale={1.09} sit={.8} t={t} gaze={-.61} face="khawatir" phone={.94} lean={5}/>
    <Budi kind="warga" x={810} y={567} scale={.91} sit={.85} t={t+.23} gaze={-.52} face="fokus"/>
    <Plant x={1095} y={572} scale={.93}/>
  </g>;
}

export function Burst({x,y,weight=1,color='#fff0bd'}) {
  return <g transform={`translate(${x} ${y}) scale(${weight})`} stroke={color} strokeWidth="5" strokeLinecap="round" fill="none">
    <path d="M 0 -17 V -29 M 0 17 V 29 M 17 0 H 29 M -17 0 H -29 M -12 -12 L -20 -20 M 12 12 L 20 20"/>
  </g>;
}

export function Paper({type='cream'}) {
  return <g>
    <rect width="1280" height="720" fill={type==='green' ? '#e2ead7' : '#fbefcf'}/>
    <path d="M -47 607 Q 169 397 329 481 Q 466 546 493 720 H -47Z" fill={type==='green' ? '#c0d2b8' : '#eddbb5'} opacity=".59"/>
    <path d="M 938 -32 Q 1003 128 1278 144 V -32Z" fill={type==='green' ? '#b0cdba' : '#f3d7a4'} opacity=".55"/>
    <path d="M 0 649 Q 200 499 336 540 Q 434 573 463 720 M 988 -26 Q 1085 113 1286 103" stroke={type==='green' ? '#a7c2a9' : '#d9b884'} strokeWidth="2.5" fill="none" opacity=".51"/>
  </g>;
}
