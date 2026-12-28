import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Aperture, Box, BookOpen, Building2, Globe2, History, Landmark, Library, Trophy, X } from 'lucide-react';
import type { AppScreen } from '@/types/harq';

const items = [
  ['globe', Globe2, 'Globo', 'Globe'],
  ['ancient-globe', Landmark, 'Antiguo', 'Ancient'],
  ['cities', Building2, 'Ciudades', 'Cities'],
  ['catalog', Library, 'Obras', 'Works'],
  ['atelier', Box, 'Atelier 3D', 'Atelier 3D'],
  ['codex', BookOpen, 'Códex', 'Codex'],
  ['timeline', History, 'Épocas', 'Eras'],
  ['quizz', Trophy, 'Quiz', 'Quiz'],
] as const;

export function SpatialMenu({ es, page, go }: { es:boolean; page:AppScreen; go:(page:AppScreen)=>void }) {
  const panel = useRef<HTMLDialogElement>(null);
  const [open,setOpen] = useState(false);
  const title = es ? 'Menú radial · Explorar HARQ' : 'Radial menu · Explore HARQ';
  return <>
    <button className="v7-launch" type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={title} title={title}
      onClick={()=>{ panel.current?.showModal();setOpen(true); }}><Aperture size={18}/></button>
    {createPortal(<dialog className="v7-wheel" ref={panel} aria-label={title}
        onClose={()=>setOpen(false)} onKeyDown={e=>e.stopPropagation()}
        onClick={e=>{ if(e.target===panel.current)panel.current?.close(); }}>
      <button type="button" className="v7-hub" aria-label={es?'Cerrar':'Close'} onClick={()=>panel.current?.close()}>
        <X size={20}/><span>HARQ</span>
      </button>
      {items.map(([dest,Icon,spanish,english],i)=>{
        const angle=i*Math.PI/4;
        return <button key={dest} type="button" aria-current={page===dest?'page':undefined}
          style={{'--n':i,top:(50-32*Math.cos(angle))+'%',left:(50+32*Math.sin(angle))+'%'} as React.CSSProperties}
          onClick={()=>{panel.current?.close();go(dest)}}>
          <i className="v7-metal"><Icon size={20} strokeWidth={1.6}/></i>
          <span>{es?spanish:english}</span>
        </button>
      })}
    </dialog>,document.body)}
  </>;
}