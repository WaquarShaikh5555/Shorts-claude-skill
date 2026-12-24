import React from "react";
import {Composition, registerRoot, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";

// Asset-free, deterministic render test. All motion is driven by the timeline.
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const Beacon = () => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  const t = frame * 2 * Math.PI / durationInFrames;
  return <ThreeCanvas width={width} height={height} flat gl={{antialias:true}} camera={{position:[0,0,10], fov:44}}>
    <color attach="background" args={["#172045"]}/>
    <ambientLight intensity={1.15}/>
    <directionalLight position={[4,6,2]} intensity={2.3} color="#ffe6c6"/>
    <directionalLight position={[-5,2,-3]} intensity={2.8} color="#78caff"/>
    {range(95).map(i => <mesh key={i} position={[7*Math.sin(i*431), 1+5*(i*47%97)/97, -7]}>
      <sphereGeometry args={[.016+.007*Math.cos(t*2+i),6,4]}/><meshBasicMaterial color="#f8efe0"/>
    </mesh>)}
    <mesh position={[1.7,4,-5]}><sphereGeometry args={[.72,48,32]}/><meshBasicMaterial color="#ffe2a5"/></mesh>
    <group rotation={[.21, .36*Math.sin(t), 0]} position={[-.27,-.9,0]}>
      {range(11).map(i => <mesh key={i} position={[Math.cos(i*2.4)*.93,-.36,Math.sin(i*2.4)*.8]} rotation={[i,i*.6,0]}>
        <dodecahedronGeometry args={[.57+.12*Math.sin(i)]}/><meshStandardMaterial flatShading color={i%2?"#53567c":"#39486a"}/>
      </mesh>)}
      <mesh><cylinderGeometry args={[1,1.25,.32,12]}/><meshStandardMaterial color="#509583" flatShading/></mesh>
      {range(5).map(i => <mesh key={i} position={[0,.33+i*.38,0]}>
        <cylinderGeometry args={[.57-.046*(i+1),.57-.046*i,.38,16]}/>
        <meshStandardMaterial color={i%2?"#f14d42":"#fff0cf"} flatShading/>
      </mesh>)}
      <mesh position={[0,.38,.55]}><boxGeometry args={[.22,.44,.07]}/><meshStandardMaterial color="#21243c"/></mesh>
      <mesh position={[0,2.08,0]}><cylinderGeometry args={[.52,.46,.12,16]}/><meshStandardMaterial color="#222444"/></mesh>
      <mesh position={[0,2.39,0]}><cylinderGeometry args={[.3,.3,.5,12]}/><meshBasicMaterial color="#ffe28a"/></mesh>
      {range(6).map(i => <mesh key={i} position={[.31*Math.cos(i*Math.PI/3),2.4,.31*Math.sin(i*Math.PI/3)]}>
        <boxGeometry args={[.04,.52,.04]}/><meshStandardMaterial color="#242344"/>
      </mesh>)}
      <mesh position={[0,2.81,0]}><coneGeometry args={[.49,.38,12]}/><meshStandardMaterial color="#e43f3d" flatShading/></mesh>
      <group rotation={[0,t,0]}>
        <mesh position={[2.49,2.39,0]} rotation={[0,0,Math.PI/2]}>
          <cylinderGeometry args={[.08,.72,5,32,1,true]}/><meshBasicMaterial color="#ffdd85" transparent opacity={.19} depthWrite={false}/>
        </mesh>
      </group>
      {range(32).map(i => <mesh key={i} position={[0,-.69+.05*Math.sin(i+t*3),(i-16)*.48]}>
        <boxGeometry args={[18,.27,.51]}/><meshStandardMaterial color={i%3?"#19769a":"#19608b"}/>
      </mesh>)}
      {range(70).map(i => <mesh key={i} position={[4*Math.sin(i*54)+.12*Math.sin(t*2+i),-.49, (i%22-11)*.48]}>
        <boxGeometry args={[.16+.12*Math.cos(i+t*2),.018,.052]}/><meshBasicMaterial color="#73d9de"/>
      </mesh>)}
    </group>
  </ThreeCanvas>;
};
registerRoot(() => <Composition id="Beacon" component={Beacon} width={720} height={1280} fps={30} durationInFrames={180}/>);
