// Metres relative to the entrance bridge. The site falls west towards the
// valley. Ease the final bank into the level road along the east frontage.
function ease(t:number){
  return t<=0?0:t>=1?1:t*t*(3-2*t)
}

export function grade(x:number,z:number){
  if(x>=31)return 0
  let y=-6.7+.195*x-.08*ease((x-18.4)/6)
  if(x>24.4){
    const t=(x-24.4)/6.6
    y=-2.022*(1-ease(t))+.195*6.6*t*(1-t)*(1-t)
  }
  // Cut back the hillside around the church, the lower chapels and the
  // covered passage. Round the banks outside each floor's footprint.
  const nave=Math.max(x-18.5,-34.2-z,z+21.7)
  const crypt=Math.max(x-19,-45.5-z,z+33)
  const tunnel=Math.max(x-11,-34-z,z+15.7)
  const passage=Math.max(x-17.5,-8.5-z,z-5.5)
  y-=Math.max(0,y+5.23)*(1-ease(nave/8))
  y-=Math.max(0,y+8.13)*(1-ease(crypt/10))
  y-=Math.max(0,y+7.48)*(1-ease(tunnel/8))
  y-=Math.max(0,y+5.26)*(1-ease(passage/7))
  return y
}
