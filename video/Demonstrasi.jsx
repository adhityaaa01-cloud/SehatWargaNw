import React from "react";
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, useCurrentFrame} from "remotion";
import logo from "../frontend/static/images/sehatwarga-logo.svg";
import sound from "./media/sound.m4a";
import {arrive, ClickGuide, Illustration, Journey} from "./Gerak";
import story from "./media/story.json";

const assets = require.context("./media", false, /\.(jpg|mp4)$/);
const source = (file) => assets("./" + file);
const navy = "#103744", teal = "#067c70", mint = "#9fe6cc", paper = "#f7f7ef";
const request = "SWR-20261124-U0RXQAWP";
const chapters = ["Pembuka", "Kepesertaan", "Pengajuan layanan", "Verifikasi dan jadwal", "Iuran dan pengaduan", "Bantuan dan notifikasi", "Teknologi dan penutup"];
const fps = 24;
export const duration = story.reduce((sum, scene) => sum + scene.duration * fps, 0);
const box = (left, top, width, height) => ({position:"absolute", left, top, width, height});
const ease = (frame, from, to) => {
  const v = interpolate(frame, [from, to], [0, 1], {extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return v * v * (3 - 2 * v);
};
const mono = {fontFamily:"DejaVu Sans Mono, monospace",fontVariantNumeric:"tabular-nums"};
const eyebrow = {fontSize:23,fontWeight:700,letterSpacing:2,textTransform:"uppercase",color:teal};
const card = {borderRadius:22,backgroundColor:"white",overflow:"hidden",border:"2px solid #cee1d9"};
const movieSeconds = {map:8, choose:11, question:13, ask:11};

function Brand({x,y,w}) {
  return <Img src={logo} style={{...box(x,y,w,w/3),objectFit:"contain"}}/>;
}
function TitleCard({closing=false}) {
  const frame=useCurrentFrame();
  return <AbsoluteFill style={{background:paper}}>
    <div style={{...box(0,0,790,940),background:navy,overflow:"hidden",color:"white"}}>
      <Journey closing={closing}/>
      {[0,1,2,3].map(i=><div key={i} style={{...box(-415-i*55,520-i*55,840+i*110,840+i*110),border:"2px solid #28605e",borderRadius:"50%"}}/>)}
      <div style={{...box(75,83,650,42),...eyebrow,color:mint}}>Laporan akhir · Kelompok 14</div>
      <div style={{...box(70,245,660,380),transform:"translateY("+((1-arrive(frame,4))*24)+"px)",fontSize:77,fontWeight:700,lineHeight:1.13,letterSpacing:-3}}>{closing?"Kunjungan sudah dijadwalkan.":"Satu kunjungan keluarga."}</div>
      <div style={{...box(76,763,635,110),fontSize:32,lineHeight:1.4,color:"#e0f4ec"}}>Workshop Pemrograman Framework<br/>2 D3 IT B</div>
    </div>
    <div style={{...box(790,0,1130,940),transform:'translateY('+((1-ease(frame,0,16))*12)+'px)'}}>
      <Brand x={70} y={56} w={470}/>
      {closing ? <>
        <div style={{...box(88,315,930,45),...eyebrow}}>Poli Jantung · Antrean 001</div>
        <div style={{...box(82,388,980,230),fontSize:76,fontWeight:700,lineHeight:1.17,letterSpacing:-3}}>30 November 2026<br/>09.00 WIB</div>
        <div style={{...box(88,663,936,42),...mono,fontSize:30,color:teal}}>{request}</div>
        <div style={{...box(88,792,986,56),fontSize:33}}>github.com/adhityaaa01-cloud/SehatWargaNw</div>
      </> : <>
        <div style={{...box(88,285,900,50),...eyebrow}}>Anggota kelompok</div>
        {["Adhitya Ramadhan","Moh. Zainul Bagus Salam"].map((name,i)=><div key={name} style={{...box(88,360+i*120,965,90),opacity:arrive(frame,7+i*4),transform:"translateX("+((1-arrive(frame,7+i*4))*22)+"px)",borderBottom:"2px solid #d0dfda",display:"flex",alignItems:"center",justifyContent:"space-between"}}><b style={{fontSize:42}}>{name}</b><span style={{...mono,fontSize:30,color:teal}}>{["3125521047","3125521048"][i]}</span></div>)}
        <div style={{...box(88,682,900,42),...eyebrow}}>Dosen pengampu</div>
        <div style={{...box(88,746,1000,100),fontSize:37,lineHeight:1.4}}>Evianita Dewi Fajrianti, S.Tr.T., M.Tr.T., Ph.D.</div>
      </>}
    </div>
  </AbsoluteFill>;
}

const highlights = {
  family:[244,362,825,60], verifybtn:[288,291,277,54],
  scheduled:[368,404,291,68], receipt:[649,396,320,96],
  answer:[360,247,237,29],
};
function Screen({s}) {
  const f=useCurrentFrame();
  const [x,y,z]=s.focus || [.5,.5,1];
  const zoom=1+(z-1)*ease(f,8,64);
  const highlight=highlights[s.key];
  const roleColor=s.role==="Petugas"?"#40538d":teal;
  const entrance=arrive(f);
  const petugas=s.role==="Petugas";
  const tracked=s.key==="submitted" || s.chapter===3;
  return <>
    <div style={{...box(56,30,1250,48),...eyebrow}}>{chapters[s.chapter]}</div>
    <div style={{...box(54,75,1400,70),transform:"translateX("+((1-entrance)*16)+"px)",fontSize:54,fontWeight:750,letterSpacing:-2}}>{s.title}</div>
    <div style={{...box(54,155,1386,780),...card,transform:"translateY("+((1-entrance)*12)+"px)",boxShadow:"0 5px 18px #224f4020"}}>
      <div style={{...box(0,0,1386,780),transformOrigin:(x*100)+'% '+(y*100)+'%',transform:'scale('+zoom+')'}}>
        {movieSeconds[s.key] ? <OffthreadVideo playbackRate={movieSeconds[s.key]/s.duration} src={source(s.key+".mp4")} muted style={{width:"100%",height:"100%"}}/> :
          <Img src={source(s.key+".jpg")} style={{width:"100%",height:"100%"}}/>}
        <ClickGuide scene={s}/>
        {highlight && <div style={{...box(...highlight.map(v=>v*1386/1280)),border:"3px solid #008779",borderRadius:9,boxShadow:"0 0 0 4px rgba(0,135,121,.12)",opacity:ease(f,26,46)}}/>}
      </div>
    </div>
    <div style={{...box(1480,155,388,780),borderRadius:34,overflow:"hidden",color:navy,background:petugas?"#edeaf7":"#e1f0e6",transform:"translateY("+((1-entrance)*16)+"px)"}}>
      <div style={{...box(31,30,275,48),display:"flex",alignItems:"center",gap:12,fontSize:26,fontWeight:700,color:roleColor}}>
        <span style={{width:13,height:13,borderRadius:"50%",background:roleColor}}/>{s.role}
      </div>
      <div style={{...box(31,111,150,150),background:"#ffffffbc",borderRadius:"43% 55% 46% 52%",transform:"rotate(-5deg) scale("+(.9+.1*entrance)+")"}}>
        <Illustration scene={s.key}/>
      </div>
      <div style={{...box(30,299,328,60),fontSize:25,color:roleColor,fontWeight:600}}>{s.label}</div>
      <div style={{...box(30,369,328,285),fontSize:s.value.length>65?31:s.value.length>40?37:44,fontWeight:700,lineHeight:1.17,letterSpacing:-1.5,whiteSpace:"pre-line",overflowWrap:"anywhere",transform:"translateY("+((1-arrive(f,7))*14)+"px)"}}>{s.key==="receipt"?<span style={{fontSize:35}}>SWP-20261124-<br/>REBZCUYR</span>:s.value}</div>
      {tracked && <div style={{...box(30,648,328,108),borderTop:"2px dashed #9dbeb4",paddingTop:17,fontSize:21,color:navy}}>Nomor pengajuan<div style={{...mono,fontSize:21,marginTop:8}}>{request}</div></div>}
    </div>
  </>;
}

function Handoff() {
  const f=useCurrentFrame(), p=ease(f,12,65);
  return <>
    <div style={{...box(74,54,1600,45),...eyebrow}}>Verifikasi dan jadwal</div>
    <div style={{...box(70,120,1780,100),fontSize:68,fontWeight:720,letterSpacing:-2}}>Satu permohonan, dua akun</div>
    {["Warga","Petugas"].map((role,i)=><div key={role} style={{...box(54+i*750,281,634,464),...card,opacity:i?0.35+0.65*p:1}}>
      <div style={{padding:"22px 29px",background:i?"#605d88":teal,color:"white",fontSize:31,fontWeight:700}}>{role}</div>
      <div style={{height:281,overflow:"hidden",position:"relative"}}>
        <Img src={source((i?"pending-admin":"submitted")+".jpg")} style={{width:1000,position:"absolute",top:-48,left:i?-195:-21}}/>
      </div>
      <div style={{padding:"20px 29px",...mono,fontSize:27,color:teal}}>{request}</div>
    </div>)}
    <div style={{...box(687,692,117*p,7),background:teal}}/>
    <div style={{...box(676+117*p,684,23,23),background:teal,borderRadius:"50%"}}/>
    <div style={{...box(1480,155,388,780),background:"#e6efea",borderRadius:34,color:navy}}>
      <div style={{...box(30,40,320,60),fontSize:28,color:teal}}>Warga → Petugas</div>
      <div style={{...box(30,115,150,150)}}><Illustration scene="form"/></div>
      <div style={{...box(30,365,328,220),fontSize:46,fontWeight:650,lineHeight:1.18}}>Permohonan yang sama</div>
      <div style={{...box(30,648,328,108),borderTop:"1px solid #62918e",paddingTop:17,fontSize:21,color:navy}}>Nomor pengajuan<div style={{...mono,fontSize:21,color:navy,marginTop:8}}>{request}</div></div>
    </div>
  </>;
}
function Technology() {
  const f=useCurrentFrame();
  const nodes=[["Formulir warga","Penerima dan tujuan"],["Modul Flask","Verifikasi petugas"],["Basis data","Status dan riwayat"],["Detail warga","Jadwal terkonfirmasi"]];
  const p=ease(f,15,343);
  return <>
    <div style={{...box(72,62,1600,42),...eyebrow}}>Teknologi</div>
    <div style={{...box(68,134,1770,116),fontSize:74,fontWeight:700,letterSpacing:-3}}>Di balik satu verifikasi</div>
    <div style={{...box(73,278,1700,85),...mono,fontSize:32,color:teal}}>{request}</div>
    <div style={{...box(225,517,1450,7),background:"#b9d3cb"}}/><div style={{...box(225,517,1450*p,7),background:teal}}/>
    {nodes.map(([name,detail],i)=>{
      const active=p*3+.08>=i;
      return <div key={name} style={{...box(67+i*455,432,398,240),transform:"translateY("+((1-arrive(f,i*5))*18)+"px)",borderRadius:28,background:active?navy:"white",color:active?"white":navy,border:"2px solid #bbd6cd",padding:"53px 27px",boxSizing:"border-box"}}><b style={{fontSize:42,letterSpacing:-1}}>{name}</b><div style={{fontSize:26,marginTop:24,color:active?mint:teal}}>{detail}</div></div>;
    })}
    <div style={{...box(225+1450*p,700,28,28),background:teal,borderRadius:"50%",border:"4px solid white",boxShadow:"0 2px 7px #16484238"}}/>
    <div style={{...box(74,777,1700,60),fontSize:29,color:teal}}>Flask &nbsp; / &nbsp; SQLAlchemy &nbsp; / &nbsp; Jinja</div>
  </>;
}
function Scene({s}) {
  const f=useCurrentFrame();
  const cue=s.cues.find(([a,b])=>f/fps>=a && f/fps<b);
  let body;
  switch(s.key){
    case "intro": case "end": body=<TitleCard closing={s.key==="end"}/>;break;
    case "bridge": body=<Handoff/>;break;
    case "tech": body=<Technology/>;break;
    default: body=<Screen s={s}/>;
  }
  return <AbsoluteFill style={{background:paper,color:navy,fontFamily:"Noto Sans, sans-serif"}}>
    {body}
    {s.key!=="intro" && s.key!=="end" && <div style={{...box(1480,80,388,12),display:"flex",gap:7}}>{chapters.map((c,i)=><div key={c} style={{height:i===s.chapter?9:5,flex:1,borderRadius:8,background:i<=s.chapter?teal:"#cadbd2"}}/>)}</div>}
    <div style={{...box(54,953,1812,111),borderRadius:26,background:"#173e48",color:"white",padding:"0 62px",boxSizing:"border-box",display:"flex",alignItems:"center",justifyContent:"center",textAlign:"center",fontSize:33,lineHeight:1.28}}>{cue?.[2]}</div>
  </AbsoluteFill>;
}
export function Demonstrasi() {
  let start=0;
  return <AbsoluteFill><Audio src={sound}/>{story.map(s=>{
    const from=start; start+=s.duration*fps;
    return <Sequence key={s.key} from={from} durationInFrames={s.duration*fps}><Scene s={s}/></Sequence>;
  })}</AbsoluteFill>;
}
