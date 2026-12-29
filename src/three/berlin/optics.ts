import * as T from 'three'

// Resolve the colour and depth of the same view. Contact shading is in metres,
// so the size of the shadows does not change between the tour and a still.
export function museumOptics(renderer:T.WebGLRenderer,ultra:boolean){
  if(!renderer.extensions.has('EXT_color_buffer_float'))return
  const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
  depth.minFilter=depth.magFilter=T.NearestFilter
  const hdr=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:depth,samples:Math.min(4,renderer.capabilities.maxSamples)})
  const glow=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
  const size=new T.Vector2(),lens=new T.Vector2(),planes=new T.Vector2()
  const triangle=new T.BufferGeometry()
  triangle.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  const flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const vertexShader='varying vec2 vUV;void main(){vUV=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}'
  const uniforms={radiance:{value:hdr.texture},raster:{value:size},lens:{value:lens},rangeZ:{value:planes},depthTex:{value:depth},veil:{value:glow.texture}}
  const pre=new T.ShaderMaterial({uniforms:{radiance:uniforms.radiance,raster:uniforms.raster},depthTest:false,depthWrite:false,vertexShader,fragmentShader:`
    varying vec2 vUV;
    uniform sampler2D radiance;
    uniform vec2 raster;
    void main(){
      vec3 lum=vec3(0.);
      for(int i=0;i<4;i++)for(int j=0;j<4;j++){
        vec3 c=texture2D(radiance,vUV+(vec2(float(i),float(j))-1.5)*1.5/raster).rgb;
        lum+=max(vec3(0.),min(c,vec3(6.))-.93);
      }
      gl_FragColor=vec4(lum/16.,1.);
    }`})
  const finish=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader,
    defines:{SAMPLES:ultra?20:12},fragmentShader:`
    varying vec2 vUV;
    uniform sampler2D radiance,veil,depthTex;
    uniform vec2 raster,rangeZ,lens;
    float eyeZ(vec2 uv){
      float z=texture2D(depthTex,uv).r;
      return rangeZ.x*rangeZ.y/(rangeZ.y-z*(rangeZ.y-rangeZ.x));
    }
    vec3 at(vec2 st,float z){return vec3((st*2.-1.)*lens,-1.)*z;}
    float noise(vec2 p){return fract(52.982*.9999*fract(dot(p,vec2(.06711056,.00583715))));}
    float occlusion(float seed){
      float z=eyeZ(vUV);
      vec3 p=at(vUV,z),dx=dFdx(p),dy=dFdy(p);
      vec3 n=normalize(cross(dx,dy));
      if(z>96.||abs(dx.z)+abs(dy.z)>max(.26,z*.17))return 1.;
      float reach=clamp(.17+.023*z,.17,1.15);
      float pixels=clamp(.5*raster.y*reach/(z*lens.y),3.,raster.y*.075);
      float a=seed*6.283;
      vec2 dir=vec2(cos(a),sin(a));
      float ao=0.;
      for(int i=0;i<SAMPLES;i++){
        float f=(float(i)+.55)/float(SAMPLES);
        vec2 st=vUV+floor(dir*(1.+f*f*pixels)+.5)/raster;
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
        if(min(st.x,st.y)<0.||max(st.x,st.y)>1.)continue;
        vec3 v=at(st,eyeZ(st))-p;
        float len=length(v);
        float weight=1.-smoothstep(.0,reach,len);
        ao+=max(0.,dot(n,v)/max(.001,len)-.092)*weight*smoothstep(.002,.021,len);
      }
      return exp(-4.3*ao/float(SAMPLES));
    }
    void main(){
      vec2 stepUV=1./raster;
      vec3 src=texture2D(radiance,vUV).rgb;
      vec3 avg=texture2D(radiance,vUV+vec2(stepUV.x,0.)).rgb+texture2D(radiance,vUV-vec2(stepUV.x,0.)).rgb+
               texture2D(radiance,vUV+vec2(0.,stepUV.y)).rgb+texture2D(radiance,vUV-vec2(0.,stepUV.y)).rgb;
      float grain=noise(gl_FragCoord.xy);
      vec3 c=src+clamp(src-avg*.25,-src*.34,src*.34)*.29;
      c*=occlusion(grain);
      vec3 flare=vec3(0.);
      for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
        vec2 d=vec2(float(i),float(j));
        flare+=texture2D(veil,vUV+d*stepUV*(raster.y*.008)).rgb*exp(-dot(d,d)*.34);
      }
      c+=flare*.017;
      vec2 edge=(vUV-.5)*1.42;
      c*=1.-.185*dot(edge,edge);
      gl_FragColor=vec4(max(c,vec3(0.)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=vec3((grain-.5)/192.);
    }`})
  const quad=new T.Mesh(triangle,pre)
  quad.frustumCulled=false
  return {
    render(scene:T.Scene,camera:T.PerspectiveCamera){
      renderer.getDrawingBufferSize(size)
      if(size.x*size.y>5900000){renderer.render(scene,camera);return}
      hdr.setSize(size.x,size.y)
      glow.setSize(Math.ceil(size.x/6),Math.ceil(size.y/6))
      lens.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
      planes.set(camera.near,camera.far)
      const old=renderer.getRenderTarget()
      try{
        renderer.setRenderTarget(hdr)
        renderer.render(scene,camera)
        renderer.setRenderTarget(glow)
        quad.material=pre
        renderer.render(quad,flat)
      }finally{renderer.setRenderTarget(old)}
      quad.material=finish
      renderer.render(quad,flat)
    },
    dispose(){hdr.dispose();glow.dispose();depth.dispose();triangle.dispose();pre.dispose();finish.dispose()}
  }
}
