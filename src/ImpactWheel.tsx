import React, {useRef, useState} from 'react';
import './ImpactWheel.css';
import './ImpactExampleCards.css';

export type ImpactKind = 'physical' | 'social' | 'personal';
export type WheelNote = {id:string; kind:ImpactKind; text:string; x?:number; y?:number};
export type WheelLink = {id:string; from:string; to:string; description:string; effect:'positive'|'negative'|'uncertain'};
type Props = {risk:string; notes:WheelNote[]; links:WheelLink[]; onChange:(notes:WheelNote[])=>void; onLinksChange:(links:WheelLink[])=>void};
const angle:Record<ImpactKind,number>={physical:-90,social:30,personal:150};
const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
const position=(kind:ImpactKind,i:number)=>({x:50+Math.cos((angle[kind]+(i%5-2)*14)*Math.PI/180)*(29+Math.floor(i/5)*9),y:50+Math.sin((angle[kind]+(i%5-2)*14)*Math.PI/180)*(29+Math.floor(i/5)*9)});
const category=(x:number,y:number):ImpactKind=>{const a=(Math.atan2(y-50,x-50)*180/Math.PI+360)%360;return a>=210&&a<330?'physical':a>=330||a<90?'social':'personal'};
const colour:Record<WheelLink['effect'],string>={positive:'#237f62',negative:'#c45e52',uncertain:'#687b88'};
export default function ImpactWheel({risk,notes,links,onChange,onLinksChange}:Props){
 const board=useRef<HTMLDivElement>(null);
 const drag=useRef<{id:string;pointer:number;dx:number;dy:number;startX:number;startY:number;moving:boolean}|null>(null);
 const [active,setActive]=useState<string|null>(null);
 const [editing,setEditing]=useState<string|null>(null);
 const [draft,setDraft]=useState('');
 const [linkMode,setLinkMode]=useState(false);
 const [source,setSource]=useState<string|null>(null);
 const [effect,setEffect]=useState<WheelLink['effect']>('uncertain');
 const [description,setDescription]=useState('');
 const [selected,setSelected]=useState<string|null>(null);
 const resolved=notes.map(n=>typeof n.x==='number'&&typeof n.y==='number'?n:{...n,...position(n.kind,notes.filter(a=>a.kind===n.kind).findIndex(a=>a.id===n.id))});
 const update=(id:string,patch:Partial<WheelNote>)=>onChange(resolved.map(n=>n.id===id?{...n,...patch}:n));
 const note=(id:string)=>resolved.find(n=>n.id===id);
 const begin=(e:React.PointerEvent<HTMLButtonElement>,n:WheelNote)=>{if(linkMode||e.button!==0||!board.current)return;const r=board.current.getBoundingClientRect();drag.current={id:n.id,pointer:e.pointerId,dx:(e.clientX-r.left)/r.width*100-(n.x??50),dy:(e.clientY-r.top)/r.height*100-(n.y??50),startX:e.clientX,startY:e.clientY,moving:false};e.currentTarget.setPointerCapture(e.pointerId);setActive(n.id)};
 const move=(e:React.PointerEvent<HTMLButtonElement>)=>{const d=drag.current;if(!d||d.pointer!==e.pointerId||!board.current)return;if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>4)d.moving=true;if(!d.moving)return;const r=board.current.getBoundingClientRect();const x=clamp((e.clientX-r.left)/r.width*100-d.dx,13,87),y=clamp((e.clientY-r.top)/r.height*100-d.dy,13,87);update(d.id,{x,y,kind:category(x,y)})};
 const end=(e:React.PointerEvent<HTMLButtonElement>)=>{if(drag.current?.pointer!==e.pointerId)return;drag.current=null;setActive(null)};
 const clickNote=(n:WheelNote)=>{if(!linkMode)return;if(!source){setSource(n.id);return}if(source===n.id){setSource(null);return}if(!links.some(l=>l.from===source&&l.to===n.id)){onLinksChange([...links,{id:crypto.randomUUID(),from:source,to:n.id,description:description.trim(),effect}])}setSource(null);setDescription('')};
 const edit=(n:WheelNote)=>{if(linkMode)return;setEditing(n.id);setDraft(n.text)};
 const save=()=>{if(editing&&draft.trim())update(editing,{text:draft.trim()});setEditing(null)};
 return <div className="iw-shell">
 <div className="iw-toolbar"><button type="button" className={linkMode?'iw-on':''} onClick={()=>{setLinkMode(!linkMode);setSource(null)}}>{linkMode?'✓ Finish connecting':'↗ Connect impacts'}</button>{linkMode&&<><label>Relationship <select value={effect} onChange={e=>setEffect(e.target.value as WheelLink['effect'])}><option value="positive">Positive</option><option value="negative">Negative</option><option value="uncertain">Uncertain</option></select></label><label>Explanation <input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Optional explanation"/></label></>}</div>
 <p className="iw-help">{linkMode?(source?`Now select the destination note for “${note(source)?.text||'impact'}”. Select it again to cancel.`:'Select the first impact note, then the second to connect them.'):'Drag notes to position them. Double-click a note to edit it. Connections move with the notes.'}</p>
 <div className="iw-board" ref={board} aria-label="Interactive impact wheel">
 <svg className="iw-background" viewBox="0 0 1000 1000" aria-hidden="true"><circle cx="500" cy="500" r="475" fill="#f5faf7"/><path d="M500 500 L88.64 262.5 A475 475 0 0 1 911.36 262.5 Z" fill="#dff0f8"/><path d="M500 500 L911.36 262.5 A475 475 0 0 1 500 975 Z" fill="#fdf0d9"/><path d="M500 500 L500 975 A475 475 0 0 1 88.64 262.5 Z" fill="#f1e5f3"/><circle cx="500" cy="500" r="475" fill="none" stroke="#aac9be" strokeWidth="3"/><circle cx="500" cy="500" r="140" fill="#205a49" stroke="white" strokeWidth="10"/></svg>
 <span className="iw-label iw-physical">PHYSICAL IMPACTS</span><span className="iw-label iw-social">SOCIAL IMPACTS</span><span className="iw-label iw-personal">PERSONAL IMPACTS &amp; VULNERABILITIES</span>
 <div className="iw-centre"><small>CLIMATE RISK</small><strong>{risk}</strong></div>
 <svg className="iw-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Connections between impact notes"><defs>{Object.entries(colour).map(([key,value])=><marker key={key} id={`iw-arrow-${key}`} markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L5 2.5 L0 5 Z" fill={value}/></marker>)}</defs>{links.map(l=>{const a=note(l.from),b=note(l.to);if(!a||!b)return null;return <g key={l.id} className="iw-line" onClick={()=>setSelected(l.id)}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={colour[l.effect]} strokeWidth={selected===l.id?'.65':'.4'} strokeDasharray={l.effect==='uncertain'?'1 1':undefined} markerEnd={`url(#iw-arrow-${l.effect})`}/><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth="3"/></g>})}</svg>
 {resolved.map(n=><button key={n.id} type="button" className={`iw-note iw-${n.kind} ${linkMode?'iw-connect':''} ${source===n.id?'iw-source':''} ${active===n.id?'iw-active':''}`} style={{left:`${n.x}%`,top:`${n.y}%`}} onPointerDown={e=>begin(e,n)} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onClick={()=>clickNote(n)} onDoubleClick={()=>edit(n)} title={linkMode?'Select impact to connect':'Drag to move; double-click to edit'}>{n.text}</button>)}
 </div>
 <div className="iw-legend"><span><i style={{background:colour.positive}}/> Positive</span><span><i style={{background:colour.negative}}/> Negative</span><span><i style={{background:colour.uncertain}}/> Uncertain (dashed)</span></div>
 {selected&&links.some(l=>l.id===selected)&&<div className="iw-detail"><strong>Selected connection</strong><p>{note(links.find(l=>l.id===selected)!.from)?.text} → {note(links.find(l=>l.id===selected)!.to)?.text}</p><p>{links.find(l=>l.id===selected)?.description||'No explanation recorded'}</p><button type="button" onClick={()=>{onLinksChange(links.filter(l=>l.id!==selected));setSelected(null)}}>Delete connection</button><button type="button" onClick={()=>setSelected(null)}>Close</button></div>}
 {editing&&<div className="iw-overlay" onClick={()=>setEditing(null)}><div className="iw-dialog" role="dialog" aria-modal="true" aria-label="Edit impact" onClick={e=>e.stopPropagation()}><label>Edit impact<textarea autoFocus value={draft} onChange={e=>setDraft(e.target.value)}/></label><button onClick={()=>setEditing(null)}>Cancel</button><button disabled={!draft.trim()} onClick={save}>Save note</button></div></div>}
 </div>;
}
