import React from 'react';
import {AbsoluteFill, Audio, Composition, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Scene} from './Scenes';
import {progress} from './Character';
import timing from './timing.json';

const FPS=30;
const WIDTH=1280;
const HEIGHT=720;
const total=timing.reduce((sum, scene)=>sum+scene.frames,0);

function Captions({cue}) {
  if(!cue) return null;
  return <div style={{position:'absolute',bottom:28,left:62,right:62,display:'flex',justifyContent:'center',pointerEvents:'none'}}>
    <div style={{background:'#123238',color:'#fffdfa',padding:'9px 22px 11px',borderRadius:12,textAlign:'center',
      fontSize:27,lineHeight:1.18,fontWeight:700,maxWidth:1000,boxShadow:'0 2px 1px #16323826'}}>
      {cue.lines.map((line,index)=><div key={index}>{line}</div>)}
    </div>
  </div>;
}

function Video() {
  const frame=useCurrentFrame();
  const {width}=useVideoConfig();
  const scene=timing.findLast(item=>frame>=item.start);
  const local=frame-scene.start;
  const t=local/FPS;
  const fadeStart=progress(local,0,9);
  const fadeEnd=scene.id==="berangkat" ? 1 : 1-progress(local,scene.frames-9,scene.frames-1);
  const veilOpacity=.96*(1-Math.min(fadeStart,fadeEnd));
  const caption=scene.captions.findLast(cue=>local>=cue.in && local<cue.out);
  return <AbsoluteFill style={{background:'#f6deb0',fontFamily:'Jakarta, sans-serif'}}>
    <style>{`
      @font-face { font-family: Jakarta; src: url('${staticFile('fonts/jakarta.woff2')}'); font-weight: 200 800; }
      @font-face { font-family: StorySerif; src: url('${staticFile('fonts/serif.ttf')}'); font-weight: 700; }
    `}</style>
    <div style={{width:WIDTH,height:HEIGHT,position:'absolute',inset:0,overflow:'hidden',
      transformOrigin:'top left',transform:`scale(${width/WIDTH})`}}>
      <Scene id={scene.id} t={t}/>
      <AbsoluteFill style={{background:'#f7e9c8',opacity:veilOpacity,pointerEvents:'none'}}/>
      <Captions cue={caption}/>
    </div>
    <Audio src={staticFile('audio/mix.wav')}/>
  </AbsoluteFill>;
}

function Root() {
  return <Composition id="CeritaBudi1080" component={Video} durationInFrames={total} fps={FPS} width={1920} height={1080}/>;
}

registerRoot(Root);
