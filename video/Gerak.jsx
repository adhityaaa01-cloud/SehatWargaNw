import React from "react";
import {spring, useCurrentFrame} from "remotion";

export function arrive(frame, delay = 0) {
  return spring({frame:Math.max(0, frame-delay), fps:24, config:{damping:21, stiffness:135, mass:.82}});
}

const paths = {
  people: ["M32 87 Q33 63 51 62 Q69 61 74 83", "M68 69 Q83 55 97 66 Q105 71 105 86"],
  map: ["M20 83 Q41 98 56 79 T99 74", "M62 29 C46 29 42 42 46 54 Q50 64 62 75 Q80 58 80 47 Q80 29 62 29Z"],
  calendar: ["M28 39 H98 V92 Q98 98 92 98 H33 Q27 98 27 91Z", "M28 54 H98 M43 31 V45 M80 31 V45","M47 76 L57 85 L78 64"],
  card: ["M21 40 Q21 34 28 34 H100 Q106 34 106 41 V85 Q106 90 99 90 H27 Q21 90 21 83Z","M32 75 Q43 60 54 75 M66 54 H93 M66 66 H84"],
  form: ["M33 27 H79 L93 42 V96 H33Z M78 28 V43 H92","M45 54 H76 M45 66 H68","M54 84 L64 91 L85 70"],
  chat: ["M22 37 Q22 31 28 31 H97 Q105 31 105 40 V73 Q105 80 97 80 H58 L37 95 L39 79 H29 Q22 79 22 72Z"],
  receipt: ["M36 24 L45 29 L53 24 L61 29 L70 24 L78 29 L87 24 V101 L79 96 L70 101 L62 96 L53 101 L45 96 L36 101Z","M46 44 H77 M46 55 H71 M45 69 H78","M49 81 L56 87 L72 73"],
  bell: ["M31 82 Q42 72 42 52 Q43 34 64 34 Q84 35 85 53 Q85 73 96 82Z","M55 90 Q63 101 73 90 M62 27 V33"],
  home: ["M22 60 L62 27 L104 60 M33 55 V94 H91 V55","M52 94 V68 H72 V94"],
};
const groups = {
  home:"home",login:"card",dashboard:"home",card:"card",family:"people",map:"map",facility:"map",
  choose:"people",form:"form",date:"calendar",slot:"calendar",submitted:"form",admin:"form",
  review:"people",verifybtn:"form",verified:"form",scheduleform:"calendar",scheduled:"calendar",
  history:"calendar",bills:"receipt",pay:"receipt",receipt:"receipt",question:"chat",ticket:"chat",
  respond:"chat",reply:"chat",ask:"chat",answer:"chat",notices:"bell",
};
export function Illustration({scene}) {
  const f=useCurrentFrame();
  const kind=groups[scene] || "calendar";
  const ink="#174c51";
  const fill=kind==="receipt"?"#ffdf96":kind==="chat"?"#e5ddff":"#c8efe1";
  const tilt=4*(1-arrive(f,3))+(kind==="bell"?Math.sin(f*.32)*6*Math.exp(-Math.max(0,f-6)/17):0);
  return <svg viewBox="0 0 128 128" width="144" height="144" aria-hidden style={{transform:'rotate('+tilt+'deg)'}}>
    <ellipse cx="64" cy="105" rx={35*arrive(f)} ry="4" fill="#184b4415"/>
    <g transform={'translate(0 '+((1-arrive(f,2))*19)+')'} stroke={ink} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[kind].map((d,i)=><path key={d} d={d} fill={i===0 && kind!=="map"?fill:kind==="map" && i===1?"#ffc774":"none"} pathLength="1" strokeDasharray="1" strokeDashoffset={1-arrive(f,2+i*4)}/>)}
      {kind==="people" && <><circle cx="51" cy="46" r="13" fill="#ffcf94"/><circle cx="83" cy="49" r="10" fill="#ffdcad"/></>}
      {kind==="card" && <circle cx="43" cy="55" r="7" fill="#ffcf94"/>}
      {kind==="map" && <circle cx="62" cy="47" r="6" fill="#fff"/>}
      {kind==="chat" && [44,63,82].map((cx,i)=><circle key={cx} cx={cx} cy={55-3*Math.sin(Math.max(0,f-i*4)*.23)*Math.exp(-f/50)} r="3.8" fill={ink}/>)}
    </g>
  </svg>;
}

// Coordinates are measured on the original 1280 × 720 application captures.
const clicks = {
  login:[690,448], dashboard:[831,236], slot:[486,623], verifybtn:[503,322],
  scheduleform:[475,346], pay:[895,518], ticket:[1191,597], notices:[153,497],
};
export function ClickGuide({scene}) {
  const f=useCurrentFrame(), point=clicks[scene.key];
  if(!point)return null;
  const time=Math.round((scene.cues.at(-1)[1]-.35)*24);
  const t=f-time;
  if(t < -28 || t>21)return null;
  const travel=arrive(t+28);
  const ring=Math.min(1,Math.max(0,t/17));
  return <div style={{position:"absolute",left:(point[0]+(1-travel)*40)*1386/1280,top:(point[1]+(1-travel)*25)*1386/1280,opacity:Math.min(1,(t+28)/7,(21-t)/7)}}>
    {t>=0 && <div style={{position:"absolute",left:-8-ring*24,top:-8-ring*24,width:16+ring*48,height:16+ring*48,border:"3px solid #078c78",borderRadius:"50%",opacity:1-ring}}/>}
    <svg width="34" height="40" viewBox="0 0 34 40"><path d="M3 2 L28 19 L18 21 L25 33 L19 37 L12 24 L5 31Z" fill="#144751" stroke="white" strokeWidth="2.8" strokeLinejoin="round"/></svg>
  </div>;
}

export function Journey({closing}) {
  const f=useCurrentFrame(), p=arrive(f,15);
  const shift=Math.max(0,Math.min(1,(f-19)/94));
  const second=shift>=.5, t=second?2*shift-1:2*shift;
  const cubic=(a,b,c,d)=>(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d;
  const x=second?cubic(301,382,460,540):cubic(65,145,220,301);
  const y=second?cubic(105,134,188,105):cubic(105,15,76,105);
  return <svg width="640" height="195" viewBox="0 0 640 195" style={{position:"absolute",top:490,left:65}}>
    <path d="M65 105 C145 15 220 76 301 105 S460 188 540 105" fill="none" stroke="#79c9b6" strokeWidth="3" strokeDasharray="5 10"/>
    <circle cx="65" cy="105" r="27" fill="#f2cb90"/><path d="M50 116 Q65 99 80 116 M59 99 A7 7 0 1 1 72 99 A7 7 0 1 1 59 99" fill="none" stroke="#193e47" strokeWidth="3"/>
    <circle cx="540" cy="105" r={31*p} fill="#9de5c9"/>
    <path d={closing?"M524 105 L535 116 L557 91":"M524 103 L540 89 L557 103 M529 100 V120 H551 V100 M535 110 H546 M540 105 V116"} fill="none" stroke="#184d4f" strokeWidth="3.5" opacity={p} strokeLinecap="round" strokeLinejoin="round"/>
    {shift>0 && shift<1 && <circle cx={x} cy={y} r="6" fill="#ffe1a2"/>}
  </svg>;
}
