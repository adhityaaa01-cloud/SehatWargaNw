import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Budi, ink, progress, pulse, mix} from './Character';
import {Room, Sofa, CoffeeTable, PhoneProp, Paper, Street, Signpost, WaitingRoom, StaffOffice, Laptop, Desk, Mug, Burst} from './Art';
import captures from './shots.json';

export function Canvas({children}) {
  return <svg viewBox="0 0 1280 720" width="1280" height="720" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    {children}
  </svg>;
}

function StoryTitle({x,y,kicker,lines,enter=1}) {
  return <g transform={`translate(${x} ${y+16*(1-enter)})`} opacity={enter} fill={ink}>
    <path d="M 3 -63 H 40" stroke="#927254" strokeWidth="3.2" strokeLinecap="round"/>
    <text x="0" y="-35" fontSize="16" fontWeight="800" letterSpacing="3.2">{kicker}</text>
    {lines.map((line,index)=><text key={line} x="0" y={index*70+37} fontFamily="StorySerif" fontSize="61"
      letterSpacing="-1.3" fontWeight="700">{line}</text>)}
  </g>;
}

function Sigh({x,y,t,amount}) {
  const drift = progress(t,12.6,13.7);
  return <g transform={`translate(${x+drift*27} ${y-drift*9})`} fill="none" stroke="#fff1d8"
    strokeLinecap="round" opacity={amount} strokeWidth="4">
    <path d="M 0 1 Q 14 -11 29 -4 M -1 13 Q 12 9 20 13 M 1 20 L 13 23" />
  </g>;
}

export function Morning({t}) {
  const look = pulse(t,5.85,6.35,7.28,7.9);
  const touch = pulse(t,1.85,3.7,5.45,6.63);
  const pick = progress(t,8.37,9.45);
  const reach = pulse(t,7.29,8.43,8.84,9.8);
  const sigh = pulse(t,11.63,12.6,13.2,14.05);
  const tap = pulse(t,9.75,10.02,10.1,10.38);
  const cx = 720;
  const zoom = .075 * progress(t,1.1,5.85) + .055 * progress(t,10.45,14.77);
  return <Canvas>
    <g transform={`translate(${-cx*zoom} ${-400*zoom}) scale(${1+zoom})`}>
      <Room t={t}/>
      <Sofa/>
      <PhoneProp x={979} y={485} opacity={1-progress(t,8.24,8.67)}/>
      <Budi x={805} y={574 + 7*sigh} scale={1.36} t={t} sit={.88} touch={touch} reach={reach}
        phone={pick} tap={tap} gaze={mix(-.21,.8,look)+pick*.5} lookY={pick*.7-look*.85}
        face={t<10.94?'lesu':t<13.75?'khawatir':'bingung'} lean={6 + 5*reach + sigh*4}/>
      <CoffeeTable t={t}/>
      <Sigh x={856} y={306} t={t} amount={sigh*.9} />
    </g>
    <StoryTitle x={76} y={439} kicker="CERITA BUDI" lines={['Pagi yang','pelan']} enter={pulse(t,.12,.96,2.95,4.28)}/>
  </Canvas>;
}

export function Worry({t}) {
  if (t >= 6.25 && t < 11.36) {
    const zoom=.045*progress(t,6.25,11.35);
    return <Canvas><g transform={`translate(${-505*zoom} ${-350*zoom}) scale(${1+zoom})`}><WaitingRoom t={t-5.3}/></g></Canvas>;
  }
  if (t >= 11.36) {
    const shrug = pulse(t,11.41,11.8,12.42,13.45);
    return <Canvas><g transform="translate(-89 -54) scale(1.12)">
      <Room t={t}/><Sofa/><Budi x={806} y={575} scale={1.36} t={t} sit={.87} lean={2 + shrug*5}
        gaze={mix(-.68,.32,progress(t,12.3,13.7))} shrug={shrug*.72} phone={.79} face={t<13.55?'bingung':'penasaran'}/>
      <CoffeeTable t={t}/>
    </g></Canvas>;
  }
  return <Canvas>
    <Street t={t} night/>
    <Signpost x={457} y={536} scale={1.26} t={t}/>
    <Budi x={210} y={600} scale={1.27} t={t} gaze={.9} face="bingung"
      shrug={pulse(t,.65,1.35,2.4,3.8)*.86} lean={-5}/>
    <text x="693" y="115" fill={ink} fontSize="16" letterSpacing="2.8" fontWeight="800">YANG BUDI BAYANGKAN</text>
    <text x="687" y="193" fontFamily="StorySerif" fill={ink} fontSize="57" fontWeight="700">Ke mana dulu?</text>
  </Canvas>;
}

function AtLaptop({t,ending=false}) {
  const close = ending ? progress(t,.5,2.25) : 1-progress(t,.52,2.7);
  const reach = ending ? pulse(t,.27,.85,1.7,2.4) : pulse(t,.38,1.15,2.38,3.05);
  const sit = ending ? 1-progress(t,1.52,3.75) : 1;
  const x = ending ? mix(744,520,progress(t,1.85,4.05)) : 746;
  const zoom = (ending ? .025 : .07)*progress(t,.3,4.15);
  return <Canvas>
    <g transform={`translate(${-770*zoom} ${-370*zoom}) scale(${1+zoom})`}>
      <Room t={t}/>
      <path d="M 677 414 Q 674 350 711 334 H 796 Q 820 350 823 380 V 547 H 683 Z"
        fill="#608e83" stroke={ink} strokeWidth="5"/>
      <Budi x={x} y={609-8*(1-sit)} scale={1.40} t={t} sit={sit} gaze={.58} reach={reach * .78}
        lean={ending ? -6*progress(t,1.3,3.65) : 7*reach} face={ending?'lega':'penasaran'}
        bag={ending ? progress(t,2.48,3.88) : 0}/>
      <Desk/><Laptop x={905} y={501} scale={1.17} closed={close} glow t={t}/>
      <Mug x={1086} y={513} scale={.82} t={t}/>
    </g>
    {!ending && <g transform="translate(85 405)">
      <text fontSize="16" fontWeight="800" letterSpacing="3" fill={ink}>DI RUMAH BUDI</text>
      <text fontFamily="StorySerif" fontSize="56" fontWeight="700" fill={ink} y="76">Satu tab baru.</text>
      <Burst x={355} y={49} weight={.56*progress(t,2.45,3.13)} color="#b98345"/>
    </g>}
  </Canvas>;
}

const shotLists = {
  portal: [[4.45,'home','Beranda SehatWarga','Portal layanan warga',1.005]],
  fasilitas: [
    [0,'map-search','Direktori fasilitas','Rekaman uji Mapbox',1.04,[.119,.192,.3,.054]],
    [4.2,'map-search','Saring jenis fasilitas','Rekaman uji Mapbox',1.055,[.47,.192,.473,.054]],
    [9.18,'map-pin','Lokasi dan penanda peta','Rekaman uji Mapbox',1.02,[.565,.33,.034,.066]],
    [14.65,'facility','Detail fasilitas','Katalog simulasi',1.13],
  ],
  akun: [
    [0,'login','Masuk ke akun warga','Akun demo',1.185],
    [3.48,'dashboard','Dasbor warga','Akun demo',1.07],
    [5.95,'profile','Profil peserta','Akun demo',1.07,[.19,.30,.36,.092]],
    [8.10,'card','Kartu peserta digital','Akun demo',1.15],
    [10.55,'family','Anggota keluarga','Akun demo',1.07],
  ],
  pengajuan: [
    [0,'request-who','Siapa yang menerima layanan?','Pengajuan simulasi',1.245],
    [4.46,'request-when','Jenis dan tanggal kunjungan','Pengajuan simulasi',1.245],
    [11.92,'request-send','Tinjau dan kirim','Pengajuan simulasi',1.245],
    [14.95,'submitted','Nomor pengajuan diterbitkan','Pengajuan simulasi',1.085],
  ],
  status: [
    [3.70,'admin','Dasbor petugas','Akun demo · Petugas',1.075],
    [5.9,'admin-verify','Periksa pengajuan','Akun demo · Petugas',1.12],
    [8.35,'admin-schedule','Tetapkan jadwal','Akun demo · Petugas',1.12],
    [11.4,'history','Riwayat layanan Budi','Akun demo · Warga',1.075],
    [14.47,'scheduled','Status dijadwalkan','Akun demo · Warga',1.11],
  ],
  administrasi: [
    [0,'bills','Tagihan iuran','Administrasi warga',1.085],
    [4.65,'pay','Pilih metode pembayaran','Pembayaran simulasi',1.235],
    [7.45,'receipt','Buka bukti bayar','Pembayaran simulasi',1.135],
    [10.20,'complaint','Tulis pengaduan','Akun demo',1.2],
    [14.38,'reply','Baca tanggapan pada tiket','Akun demo',1.11],
  ],
  asisten: [
    [0,'assistant-ask','Tanya cara melihat iuran','Asisten lokal',1.08],
    [5.53,'assistant-answer','Baca panduan dari asisten','Asisten lokal',1.095],
    [10.05,'assistant-ask2','Tanya cara memantau pengajuan','Asisten lokal',1.11],
    [14.54,'assistant-answer2','Buka panduan Riwayat Layanan','Asisten lokal',1.12],
    [18.51,'assistant-history','Buka percakapan tersimpan','Asisten lokal · Akun demo',1.11],
  ],
};

function Pointer({x,y,p,click=false}) {
  return <g transform={`translate(${x} ${y}) rotate(-12) scale(${1-.12*click})`}
    opacity={p} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="3" cy="3" r={9+17*click} fill="none" stroke="#fbe1aa" strokeWidth="3"
      opacity={click ? .3+.65*click : 0}/>
    <path d="M 0 0 L 0 26 L 7 19 L 13 30 L 19 27 L 13 16 L 24 15Z"
      fill="#fff6df" stroke={ink} strokeWidth="2.7"/>
  </g>;
}

function Desktop({shot,t}) {
  const [start, key, title, label, zoom, manual] = shot;
  const local=t-start;
  const meta=captures[key];
  const focus=manual || meta?.target;
  const W=1140;
  const H=584.19;
  const SH=489;
  const screenTop=111;
  const scale = zoom + .022*progress(local,.3,5.2);
  const px=focus ? Math.min(.9,Math.max(.10,focus[0]+focus[2]*.57)) : .5;
  const py=focus ? Math.min(.85,Math.max(.14,focus[1]+focus[3]*.50)) : .45;
  const x=(W-W*scale)*px;
  const y=key==="home" ? 0 : Math.min(0,Math.max(SH-H*scale,(SH-H*scale)*py));
  const selected=focus && pulse(local,.15,.55,3.07,3.6);
  const click=focus && pulse(local,1.24,1.43,1.53,1.90);
  const offset=1-progress(local,.18,1.26);
  const show=progress(local,-.02,.22);
  return <AbsoluteFill>
    <Canvas><Paper type="green"/></Canvas>
    <div style={{position:'absolute',left:70,top:34,right:70,display:'flex',justifyContent:'space-between',
      alignItems:'flex-end',color:ink,opacity:.78+.22*show}}>
      <span style={{fontFamily:'StorySerif',fontSize:37,letterSpacing:-.85,fontWeight:700,lineHeight:1.13}}>{title}</span>
      <span style={{fontSize:16,fontWeight:800,letterSpacing:.7,paddingBottom:3}}>{label}</span>
    </div>
    <div style={{position:'absolute',left:70,top:91,width:W,height:SH+20,borderRadius:16,
      background:'#f6f3e5',outline:'3px solid #39574e',overflow:'hidden',boxShadow:'0 8px 0 #64847838'}}>
      <div style={{height:21,background:'#325b55',display:'flex',gap:6,alignItems:'center',paddingLeft:14}}>
        {['#ecc38b','#f5dfad','#a7cab8'].map(color=><span key={color} style={{width:6,height:6,background:color,borderRadius:'50%'}}/>)}
      </div>
      <div style={{position:'absolute',top:screenTop-91,left:0,right:0,height:SH,overflow:'hidden'}}>
        <div style={{position:'absolute',width:W,height:H,transformOrigin:'top left',transform:`translate(${x}px,${y}px) scale(${scale})`}}>
          <Img src={staticFile(`ui/${key}.jpg`)} style={{display:'block',width:W,height:H}} />
        </div>
        {focus && <svg width={W} height={SH} viewBox={`0 0 ${W} ${SH}`} style={{position:'absolute',inset:0}}>
          <rect x={focus[0]*W*scale+x-3} y={focus[1]*H*scale+y-3}
            width={Math.max(15,focus[2]*W*scale+6)} height={Math.max(14,focus[3]*H*scale+6)} rx="9"
            fill="none" stroke="#e1b163" strokeWidth="3.8" opacity={selected*.91}/>
          <Pointer x={x+W*scale*px+58*offset} y={y+H*scale*py+63*offset} p={selected} click={click}/>
        </svg>}
      </div>
    </div>
  </AbsoluteFill>;
}

function LogoMoment({t}) {
  const entry = progress(t,3.25,3.82);
  return <AbsoluteFill style={{opacity:entry,alignItems:'center',justifyContent:'center',background:'#fbefcf'}}>
    <Canvas><Paper/><Burst x={911} y={246} weight={.75*entry} color="#d2a263"/><Burst x={374} y={389} weight={.51*entry} color="#91ad8f"/></Canvas>
    <Img src={staticFile('logo.svg')} style={{position:'absolute',width:560,transform:`scale(${.91+entry*.09})`}}/>
  </AbsoluteFill>;
}

export function Closing({t}) {
  if (t < 4.05) return <AtLaptop t={t} ending/>;
  if (t < 10.1) {
    const p=progress(t,4.05,9.84);
    return <Canvas>
      <Street t={t-4.05}/>
      <Budi x={mix(228,804,p)} y={564} scale={1.23} t={t} walk={pulse(t,4.02,4.65,8.9,9.78)} bag={1}
        face={t>7.8?'senang':'lega'} lean={mix(5,-2,p)} gaze={t>8.7?.38:.81}/>
    </Canvas>;
  }
  const enter=progress(t,10.1,10.78);
  return <AbsoluteFill style={{alignItems:'center',justifyContent:'center',background:'#e2ead7'}}>
    <Canvas>
      <Paper type="green"/>
      <Burst x={379} y={347} weight={enter*.65} color="#849f7f"/>
      <Burst x={918} y={220} weight={enter*.65} color="#bb9760"/>
    </Canvas>
    <Img src={staticFile('logo.svg')} style={{position:'absolute',top:169,width:494,opacity:enter,
      transform:`translateY(${(1-enter)*15}px)`}}/>
    <div style={{position:'absolute',top:389,textAlign:'center',color:ink,opacity:enter}}>
      <div style={{fontFamily:'StorySerif',fontWeight:700,fontSize:34,marginBottom:22}}>Cari fasilitas · Ajukan layanan · Pantau status</div>
      <div style={{fontWeight:700,fontSize:23}}>Prototipe akademik. Pengajuan dan pembayaran merupakan simulasi.</div>
    </div>
  </AbsoluteFill>;
}

function ReviewCut({t, relieved=false}) {
  const clock = t + 4.1;
  const push = .115 + .10*progress(t,0,1.45);
  const lean = relieved ? mix(6,-7,progress(t,.05,1.15)) : mix(2,9,progress(t,.1,1.35));
  return <Canvas>
    <g transform={`translate(${-735*push} ${-380*push}) scale(${1+push})`}>
      <Room t={clock}/>
      <path d="M 671 438 Q 671 341 716 337 H 798 Q 827 345 827 394 V 550 H 680Z"
        fill="#6b9987" stroke={ink} strokeWidth="5"/>
      <Budi x={748} y={614} scale={1.40} t={clock} sit={.94} face={relieved ? 'lega':'fokus'} gaze={relieved?.38:.88}
        lookY={.38} lean={lean} typing={pulse(t,0,.28,.59,1.4)*.45}/>
      <Desk/><Laptop x={903} y={501} scale={1.17} glow t={clock}/>
      <Mug x={1084} y={514} scale={.82} t={clock}/>
    </g>
  </Canvas>;
}

export function Scene({id,t}) {
  if(id==='pagi') return <Morning t={t}/>;
  if(id==='bingung') return <Worry t={t}/>;
  if(id==='berangkat') return <Closing t={t}/>;
  if(id==='portal' && t<4.45) return <><AtLaptop t={t}/>{t>3.25 && <LogoMoment t={t}/>}</>;
  if(id==='pengajuan' && t>=10.3 && t<11.92) return <ReviewCut t={t-10.3}/>;
  if(id==='status' && t<3.70) return <Canvas><StaffOffice t={t}/></Canvas>;
  if(id==='status' && t>=13.4 && t<14.76) return <ReviewCut t={t-13.4} relieved/>;
  const shot = shotLists[id].findLast(([start])=>t>=start);
  return <Desktop shot={shot} t={t}/>;
}
