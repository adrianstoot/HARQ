// Local metres. +Z points toward the curved entrance. Diagrammatic reconstruction,
// after the ground, residential and roof plans in drawings 35–37 of
// https://sarahadeel.wordpress.com/wp-content/uploads/2011/02/3-2.pdf
export const floors = [0.08, 3.45, 6.7] as const;
export const start = 3.05, end = -6.6, turn = -8.1;
export const eye = 1.59;

export function incline(level: number, x: number, z: number) {
  const phase = Math.max(0, Math.min(1, (start - z) / (start - end)));
  const fraction = x > 0 ? phase * .5 : 1 - phase * .5;
  return floors[level] + (floors[level + 1] - floors[level]) * fraction;
}

// All slots are real breaks in partitions. Angle is the local rotation of the
// closed leaf about Y. Travel is in radians, except for the sliding salon pane.
export const doors = [
  { id:'main-entry', label:'Entrada principal', x:-.83, z:6.96, y:0, w:1.66, angle:0, travel:-1.52 },
  { id:'salon-terrace', label:'Salón · gran corredera', x:1.6, z:4.7, y:1, w:3.72, angle:0, travel:3.72 },
  { id:'kitchen', label:'Cocina', x:-6.2, z:4.75, y:1, w:.97, angle:0, travel:-1.55 },
  { id:'bath', label:'Baño de mosaico', x:-4.7, z:-2.24, y:1, w:1, angle:0, travel:1.55 },
  { id:'child', label:'Habitación del hijo', x:-5.72, z:-1.5, y:1, w:1, angle:Math.PI/2, travel:1.54 },
  { id:'guest', label:'Habitación de invitados', x:-5.72, z:-6.25, y:1, w:1, angle:Math.PI/2, travel:1.54 },
  { id:'suite', label:'Dormitorio principal', x:-5.72, z:-5.65, y:1, w:.95, angle:0, travel:1.54 },
  { id:'laundry', label:'Lavandería', x:-3.8, z:-5.5, y:0, w:1, angle:0, travel:1.54 },
  ...[0,1,2].map(i=>({id:'garage-'+i,label:'Garaje · hoja '+(i+1),x:6.92,z:1.78-i*1.95,y:0,w:1.94,angle:Math.PI/2,travel:1.56}))
];

// Eased hairpins stay on the landings. Camera and slab share the slope equation.
export const route = [
  [1.75,14.4,0],[1.3,10.6,0],[0,8.4,0],[0,6.35,0],[.75,4.2,0],
  ...[0,1].flatMap(level => [
    [.75,start,level],[.75,end,level],[.62,-7.12,level],[0,-7.4,level],
    [-.62,-7.12,level],[-.75,end,level],[-.75,start,level],
    ...(level===0 ? [[-.6,3.8,1],[0,4.02,1],[.6,3.8,1]] : [[-.75,4.5,2],[-.75,7.85,2]])
  ])
];

export function routeHeight(x:number,z:number,level:number){
  return z < start && level < 2 ? incline(level,x,z) : floors[level];
}
