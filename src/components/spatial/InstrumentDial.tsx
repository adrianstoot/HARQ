import React, { useId, useRef } from 'react';
import './instrument.css';

type Props = {
  label: string; value: number; onChange: (value: number) => void; min?:number; max?: number;
  step?: number; size?: number; unit?:string; display?:string; disabled?:boolean;
};

/** A 280° instrument. Pick a mark, drag the knob vertically, or use the keyboard. */
export function InstrumentDial({label,value,onChange,min=0,max=100,step=1,unit='',size=94,display,disabled=false}:Props){
  const uid=useId();
  const drag=useRef<{pointer:number;start:number;y:number;radial:boolean}|null>(null);
  const limit=(v:number)=>Math.min(max,Math.max(min,v));
  const span=Math.max(step,max-min);
  const angle=(limit(value)-min)/span*280-140;
  const set=(v:number)=>{if(!disabled)onChange(limit(+(min+Math.round((v-min)/step)*step).toFixed(5)))};
  const text=display??(Number(value.toFixed(2))+unit);
  function radial(e:React.PointerEvent<HTMLDivElement>){
    const bounds=e.currentTarget.getBoundingClientRect();
    const x=e.clientX-bounds.left-bounds.width/2, y=e.clientY-bounds.top-bounds.height/2;
    const a=Math.atan2(x,-y)*180/Math.PI;
    if(Math.abs(a)<=156) set(min+span*(a+140)/280);
  }
  return <div className="v7-instrument" data-disabled={disabled} style={{'--diameter':size+'px'} as React.CSSProperties}>
    <div role="slider" aria-labelledby={uid} aria-disabled={disabled} aria-valuetext={text}
      aria-valuenow={limit(value)} aria-valuemin={min} aria-valuemax={max} tabIndex={disabled?-1:0}
      className="v7-dial" onPointerDown={e=>{
        if(disabled||e.button!==0||drag.current)return;
        const el=e.currentTarget, r=el.getBoundingClientRect();
        const outer=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>r.width*.32;
        drag.current={pointer:e.pointerId,start:value,y:e.clientY,radial:outer};
        el.setPointerCapture(e.pointerId);el.focus({preventScroll:true});
        if(outer)radial(e);
      }}
      onPointerMove={e=>{
        const state=drag.current;
        if(!state||e.pointerId!==state.pointer)return;
        if(state.radial)radial(e);
        else set(state.start+(state.y-e.clientY)*span/(e.shiftKey?760:154));
      }}
      onLostPointerCapture={e=>{if(drag.current?.pointer===e.pointerId)drag.current=null}}
      onKeyDown={e=>{
        const keys: Record<string,number>={ArrowUp:value+step,ArrowRight:value+step,ArrowDown:value-step,ArrowLeft:value-step,Home:min,End:max,PageUp:value+10*step,PageDown:value-10*step};
        if(Object.prototype.hasOwnProperty.call(keys,e.key)){e.preventDefault();e.stopPropagation();set(keys[e.key]);}
      }}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {Array.from({length:41},(_,i)=><path key={i} d={i%5===0?'M50 4V11':'M50 5V8'} strokeWidth={i%5===0?1.5:1}
          stroke={-140+i*7<=angle?'var(--v7-accent)':'currentColor'} opacity={-140+i*7<=angle?1:.52} transform={'rotate('+(-140+i*7)+' 50 50)'}/>)}
        <g transform={'rotate('+angle+' 50 50)'}><path d="M47.7 14L50 9L52.3 14Z" fill="var(--v7-accent)"/></g>
      </svg>
      <span className="v7-knob"><i style={{transform:'rotate('+angle+'deg)'}}/><b style={{fontSize:size*Math.min(.184,.96/Math.max(1,text.length))}}>{text}</b></span>
    </div>
    <div id={uid} className="v7-instrument-label">{label}</div>
  </div>
}
