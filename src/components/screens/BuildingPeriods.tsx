import React from 'react'
import {ArrowLeftRight} from 'lucide-react'
import './buildingPeriods.css'

type Props<K extends string>={
  options:readonly {id:K;year?:string;name:string;title?:string}[]
  selected:K
  select:(id:K)=>void
  label:string
  jump?:{label:string;go:()=>void}
}

// Only the selected state is changed. The host retains its camera and visit.
export function BuildingPeriods<K extends string>({options,selected,select,label,jump}:Props<K>){
  return <div className="building-periods" role="group" aria-label={label}>
    {options.map(({id,year,name,title})=><button type="button" key={id}
      aria-pressed={selected===id} title={title??name} aria-label={year?year+' · '+name:name}
      onClick={()=>select(id)}>{year&&<b>{year}</b>}<span>{name}</span></button>)}
    {jump&&<button type="button" className="period-jump" title={jump.label} aria-label={jump.label}
      onClick={jump.go}><ArrowLeftRight/><span>{jump.label}</span></button>}
  </div>
}
