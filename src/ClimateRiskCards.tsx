import React from 'react';
import './ClimateRiskCards.css';

export type ClimateRiskName = 'Flooding' | 'Heat and Drought' | 'Coastal Erosion' | 'Extreme Storms';
export type RiskDetails = Record<string,string>;
type Props = {value:string;onChange:(risk:string)=>void;customRisk:string;onCustomRiskChange:(value:string)=>void;details:RiskDetails;onDetailsChange:(details:RiskDetails)=>void};
const risks = [
 {name:'Flooding',symbol:'≋',description:'When water cannot drain away quickly enough, land can become flooded. This can be caused by heavy rainfall, strong ocean waves, snow melting, or breaking dams.'},
 {name:'Heat and Drought',symbol:'☀',description:'Heat and drought are considered significant risks when they occur over a long, unbroken period, usually three days or more.'},
 {name:'Coastal Erosion',symbol:'≈',description:'The loss of land along a coastline, caused by strong waves and winds. Impacts can vary greatly based on the level of human interaction with the area at risk.'},
 {name:'Extreme Storms',symbol:'☁',description:'Associated with strong winds, heavy rain or hail, wildfires and more, extreme storms can mean severe weather but also weather that is unseasonal and unprepared for at particular times of year.'}
] as const;
export default function ClimateRiskCards({value,onChange,customRisk,onCustomRiskChange,details,onDetailsChange}:Props){
 return <div className="crc-wrapper"><div className="crc-grid">{risks.map(r=><article key={r.name} className={`crc-card ${value===r.name?'crc-selected':''}`}>
 <div className="crc-icon" aria-hidden="true">{r.symbol}</div><h3 className="crc-title">{r.name}</h3><p className="crc-description">{r.description}</p>
 <label className="crc-writing-label" htmlFor={`crc-details-${r.name.replaceAll(' ','-')}`}>Local observations and details</label>
 <textarea id={`crc-details-${r.name.replaceAll(' ','-')}`} className="crc-writing" value={details?.[r.name]??''} onChange={e=>onDetailsChange({...details,[r.name]:e.target.value})} placeholder="Write details..." aria-label={`Details for ${r.name}`}/>
 <button type="button" className="crc-select" onClick={()=>onChange(r.name)} aria-pressed={value===r.name}>{value===r.name?'✓ Selected':'Select this risk'}</button>
 </article>)}</div><div className="crc-custom"><label><input type="radio" checked={value==='Other'} onChange={()=>onChange('Other')}/> Use a custom climate risk</label>{value==='Other'&&<input aria-label="Custom climate risk" value={customRisk} onChange={e=>onCustomRiskChange(e.target.value)} placeholder="Name your climate risk"/>}</div></div>;
}
