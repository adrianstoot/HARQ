import * as T from 'three'
import type {VisitModel} from '../visit/model'

// Share one reflected camera between three levels. Only the reflecting
// plane closest to the visitor is sampled. No reflection pass in plan views.
export function museumReflections(model:VisitModel,villa=false){
  const target=new T.WebGLRenderTarget(720,456,{depthBuffer:true})
  const eye=new T.PerspectiveCamera(),dir=new T.Vector3(),size=new T.Vector2()
  const image:{value:T.Texture|null}={value:null}
  const active={value:-20}
  const last=new T.Matrix4(),projection=new T.Matrix4()
  const primary=villa?'lino':'polished'
  for(const name of villa?['lino','pvc']:['polished','pond']){
    const material=model.materials.get(name)!
    const before=material.onBeforeCompile.bind(material)
    const key=material.customProgramCacheKey()
    material.customProgramCacheKey=()=>key+'-bounced'
    material.onBeforeCompile=(shader,renderer)=>{
      before(shader,renderer)
      shader.uniforms.bounce=image
      shader.uniforms.planeY=active
      shader.uniforms.viewportSize={value:size}
      shader.vertexShader='varying float localHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nlocalHeight=position.y;')
      shader.fragmentShader='varying float localHeight;uniform sampler2D bounce;uniform float planeY;uniform vec2 viewportSize;\n'+shader.fragmentShader
        .replace('#include <opaque_fragment>',`
          if(abs(localHeight-planeY)<.006){
            float wet=1.-step(.008,abs(planeY+5.57));
            vec2 uv=gl_FragCoord.xy/viewportSize;
            uv.y=1.-uv.y;
            vec2 grain=texture2D(normalMap,vNormalMapUv).xy-.5;
            uv+=vec2(.008,.045)*grain;
            vec2 jitter=vec2(.0025,.006)*(1.+grain);
            vec3 bounceLight=texture2D(bounce,uv).rgb*.36;
            bounceLight+=.16*(texture2D(bounce,uv+jitter).rgb+texture2D(bounce,uv-jitter).rgb+
              texture2D(bounce,uv+vec2(-jitter.x,jitter.y)).rgb+texture2D(bounce,uv+vec2(jitter.x,-jitter.y)).rgb);
            float fresnel=1.-abs(dot(normal,normalize(vViewPosition)));
            outgoingLight=mix(outgoingLight,bounceLight,mix(.032+.28*pow(fresnel,2.),.38+.45*fresnel,wet));
          }
          #include <opaque_fragment>
        `)
    }
  }
  return {
    update(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,refresh:boolean){
      const {x,y,z}=camera.position
      const old=active.value
      active.value=-20
      if(renderer.clippingPlanes.length||y>10||!model.root.visible||!model.pieces.some(p=>(p.finish.name===primary||villa&&p.finish.name==='pvc')&&p.node.visible&&p.node.material===p.finish&&p.node.position.y===0))return
      const plane=villa?(x>-10&&x<14.5&&z>-8&&z<7.4&&y>.1&&y<3.16?0:null):y>0&&Math.max(Math.abs(x),Math.abs(z))<29?0:
        y<-.22&&Math.abs(z)<27?(x< -54?-5.57:x> -5&&x<33?-5.6:null):null
      if(plane===null||y<=plane)return
      renderer.getDrawingBufferSize(size)
      camera.updateMatrixWorld()
      if(old!==plane||refresh||!last.equals(camera.matrixWorld)||!projection.equals(camera.projectionMatrix)){
        last.copy(camera.matrixWorld)
        projection.copy(camera.projectionMatrix)
        eye.projectionMatrix.copy(projection)
        eye.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
        camera.getWorldDirection(dir)
        dir.y*=-1
        eye.position.set(x,2*plane-y,z)
        eye.lookAt(dir.add(eye.position))
        const original=renderer.getRenderTarget(),planes=renderer.clippingPlanes
        try{
          image.value=null
          renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),-plane-.002)]
          renderer.setRenderTarget(target)
          renderer.render(scene,eye)
        }finally{
          image.value=target.texture
          renderer.clippingPlanes=planes
          renderer.setRenderTarget(original)
        }
      }
      active.value=plane
    },
    dispose(){target.dispose()}
  }
}
