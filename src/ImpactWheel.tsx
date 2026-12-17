import React, {useEffect,useRef,useState} from 'react';
import './ImpactWheel.css';

export type ImpactKind = 'physical' | 'social' | 'personal';
export type WheelNote = {id:string;kind:ImpactKind;text:string;x?:number;y?:number};
type Props = {
  risk:string;
  notes:WheelNote[];
  onChange:(notes:WheelNote[])=>void;
};
const sectors:Record<ImpactKind,{label:string;angle:number}>={
  physical:{label:'Physical impacts',angle:-90},
  social:{label:'Social impacts',angle:30},
  personal:{label:'Personal impacts & vulnerabilities',angle:150}
};
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));
const rad=(a:number)=>a*Math.PI/180;
function defaultPosition(kind:ImpactKind,index:number){
  const angle=rad(sectors[kind].angle+(index%5-2)*14);
  const radius=29+Math.floor(index/5)*9;
  return {x:50+Math.cos(angle)*radius,y:50+Math.sin(angle)*radius};
}
function classify(x:number,y:number):ImpactKind{
  const a=(Math.atan2(y-50,x-50)*180/Math.PI+360)%360;
  if(a>=210&&a<330)return 'physical';
  if(a>=330||a<90)return 'social';
  return 'personal';
}
export default function ImpactWheel({risk,notes,onChange}:Props){
  const board=useRef<HTMLDivElement>(null);
  const drag=useRef<{id:string;pointer:number;offsetX:number;offsetY:number;startX:number;startY:number}|null>(null);
  const [active,setActive]=useState<string|null>(null);
  const [editing,setEditing]=useState<string|null>(null);
  const [draft,setDraft]=useState('');
  const resolved=notes.map(n=>{
    if(typeof n.x==='number'&&typeof n.y==='number')return n;
    const i=notes.filter(a=>a.kind===n.kind).findIndex(a=>a.id===n.id);
    return {...n,...defaultPosition(n.kind,i)};
  });
  const update=(id:string,patch:Partial<WheelNote>)=>onChange(resolved.map(n=>n.id===id?{...n,...patch}:n));
  const start=(e:React.PointerEvent<HTMLButtonElement>,n:WheelNote)=>{
    if(e.button!==0||!board.current)return;
    const rect=board.current.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width*100;
    const y=(e.clientY-rect.top)/rect.height*100;
    drag.current={id:n.id,pointer:e.pointerId,offsetX:x-(n.x??50),offsetY:y-(n.y??50),startX:e.clientX,startY:e.clientY};
    setActive(n.id);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move=(e:React.PointerEvent<HTMLButtonElement>)=>{
    const d=drag.current;
    if(!d||d.pointer!==e.pointerId||!board.current)return;
    const r=board.current.getBoundingClientRect();
    const x=clamp((e.clientX-r.left)/r.width*100-d.offsetX,13,87);
    const y=clamp((e.clientY-r.top)/r.height*100-d.offsetY,13,87);
    update(d.id,{x,y});
  };
  const finish=(e:React.PointerEvent<HTMLButtonElement>)=>{
    const d=drag.current;
    if(!d||d.pointer!==e.pointerId)return;
    const n=resolved.find(n=>n.id===d.id);
    if(n&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>5)update(n.id,{kind:classify(n.x??50,n.y??50)});
    drag.current=null;setActive(null);
  };
  const edit=(n:WheelNote)=>{setEditing(n.id);setDraft(n.text)};
  const saveEdit=()=>{if(editing&&draft.trim())update(editing,{text:draft.trim()});setEditing(null)};
  useEffect(()=>{if(!editing)return;const fn=(e:KeyboardEvent)=>{if(e.key==='Escape')setEditing(null)};window.addEventListener('keydown',fn);return()=>window.removeEventListener('keydown',fn)},[editing]);
  return <div className="iw-shell">
    <div className="iw-instructions">Drag sticky notes around the wheel. Their impact category updates when moved to another sector. Double-click or use Edit to change a note.</div>
    <div className="iw-board" ref={board} aria-label="Interactive climate impact wheel">
      <svg className="iw-rings" viewBox="0 0 1000 1000" aria-hidden="true">
        <circle cx="500" cy="500" r="475" fill="#f5faf7" stroke="#bad5ca" strokeWidth="3"/>
        <path d="M500 500 L88.64 262.5 A475 475 0 0 1 911.36 262.5 Z" fill="#dff0f8"/>
        <path d="M500 500 L911.36 262.5 A475 475 0 0 1 500 975 Z" fill="#fdf0d9"/>
        <path d="M500 500 L500 975 A475 475 0 0 1 88.64 262.5 Z" fill="#f1e5f3"/>
        <circle cx="500" cy="500" r="475" fill="none" stroke="#aac9be" strokeWidth="3"/>
        <circle cx="500" cy="500" r="140" fill="#205a49" stroke="white" strokeWidth="10"/>
      </svg>
      <span className="iw-sector-title iw-physical-title">PHYSICAL IMPACTS</span>
      <span className="iw-sector-title iw-social-title">SOCIAL IMPACTS</span>
      <span className="iw-sector-title iw-personal-title">PERSONAL IMPACTS &amp; VULNERABILITIES</span>
      <div className="iw-centre"><small>CLIMATE RISK</small><strong>{risk}</strong></div>
      {resolved.map(n=><button type="button" key={n.id}
        className={`iw-note iw-${n.kind} ${active===n.id?'iw-active':''}`}
        style={{left:`${n.x}%`,top:`${n.y}%`}}
        onPointerDown={e=>start(e,n)} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}
        onDoubleClick={()=>edit(n)} title="Drag to move; double-click to edit">
        <span>{n.text}</span><span className="iw-edit" onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();edit(n)}}>Edit</span>
      </button>)}
    </div>
    {editing&&<div className="iw-modal-backdrop" role="presentation" onClick={()=>setEditing(null)}><div className="iw-modal" role="dialog" aria-modal="true" aria-label="Edit impact note" onClick={e=>e.stopPropagation()}><label htmlFor="iw-note-text">Edit impact note</label><textarea id="iw-note-text" autoFocus value={draft} onChange={e=>setDraft(e.target.value)}/><div><button type="button" onClick={()=>setEditing(null)}>Cancel</button><button type="button" onClick={saveEdit} disabled={!draft.trim()}>Save note</button></div></div></div>}
  </div>;
}
