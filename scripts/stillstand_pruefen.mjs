// Findet vor dem Render Stellen, an denen sich 8 Bilder lang fast nichts bewegt (Dinge, Kamera, Figuren unter 0,25 Bildpunkten). Ab 12 Bildern hält die QA den Film auf.
//   node scripts/stillstand_pruefen.mjs <name> [vonBild bisBild]
import { buehneVon } from "./bewegungsbogen.mjs";
const X=await buehneVon(`projects/${process.argv[2]}/shots.json`),T=X.M.THREE;const [A,B]=process.argv.slice(3).map(Number);let pr=null,lauf=0,L=[];
const probe=[[-.5,-.5],[.5,.5],[0,0]];
for(const sh of X.M.SHOTS)for(let f=sh.a;f<sh.b;f++){if(f<(A||0)||f>=(B||Infinity))continue;const s=X.stand(f);try{s.w.update(s.id,f,s.cam,new T.Scene())}catch{};s.w.root.updateMatrixWorld(true);s.cam.updateMatrixWorld(true);
 const m=[];s.w.root.traverse(o=>{if(o.isMesh&&o.visible){const p=new T.Vector3(.1,.1,.1).applyMatrix4(o.matrixWorld).project(s.cam);if(Math.abs(p.x)<1.1&&Math.abs(p.y)<1.1&&p.z<1)m.push(p.x*540,p.y*960)}});for(const{h}of s.figuren)m.push(...JSON.stringify(h).match(/-?\d+\.?\d*/g).map(Number));
 let d=99;if(pr&&pr.length===m.length){d=0;for(let i=0;i<m.length;i++)d=Math.max(d,Math.abs(m[i]-pr[i]))}pr=m;
 if(d<0.25){lauf++}else{if(lauf>=8)L.push([f-lauf,f-1,X.M.SHOTS.find((x)=>f-1<x.b).id]);lauf=0}}
if(lauf>=8)L.push(["bis Ende",lauf]);console.log(L.length?L.map((x)=>`HINWEIS fast Stillstand: ${x.length>2?`Einstellung ${x[2]}, Bild ${x[0]} bis ${x[1]}`:`letzte ${x[1]} Bilder`}`).join("\n"):"kein Stillstand ab 8 Bildern");
