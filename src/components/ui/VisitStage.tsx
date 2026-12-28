import { lazy, Suspense, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { visitModel } from '@/data/visits';
import type { Language } from '@/types/harq';
import type { V5WalkableCity } from '@/data/v5Data';

const Walk = lazy(() => import('./V5CityWalkOverlay').then(m=>({default:m.V5CityWalkOverlay})));
const Viewer = lazy(() => import('./V5ModelViewer').then(m=>({default:m.V5ModelViewer})));

export function VisitStage({ city, lang, close, returnLabel }: {
  city:V5WalkableCity; lang:Language; close:()=>void; returnLabel?:string;
}) {
  const model = visitModel(city,lang==='es');
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){ e.stopImmediatePropagation(); close(); }
    };
    window.addEventListener('keydown',key,true);
    return ()=>window.removeEventListener('keydown',key,true);
  },[close]);
  return createPortal(<Suspense fallback={<button className="atlas-wait" onClick={close}>3D … ×</button>}>
    {model ? <Viewer lang={lang} landmark={model} onClose={close}/> :
      <Walk city={city} lang={lang} onExit={close} returnLabel={returnLabel}/>}
  </Suspense>,document.body);
}
