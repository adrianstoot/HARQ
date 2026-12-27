// The Edinburgh cubemaps use +Z forward. Bolivia's equirectangular images use
// a longitude of zero at the centre, with increasing longitude to the right.
export function panorama(canvas, cube) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  function attach(type, code) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, `
    attribute vec2 pos;
    varying vec2 uv;
    void main() { uv = pos; gl_Position = vec4(pos, 0., 1.); }`);
  attach(gl.FRAGMENT_SHADER, `
    precision highp float;
    varying vec2 uv;
    uniform vec4 view;
    uniform ${cube ? 'samplerCube' : 'sampler2D'} image;
    void main() {
      vec2 p = uv * view.zw;
      float c = cos(view.y), s = sin(view.y);
      vec3 d = normalize(vec3(p.x, p.y*c + s, c - p.y*s));
      ${cube ? `
        c = cos(view.x); s = sin(view.x);
        d.xz = vec2(c*d.x + s*d.z, c*d.z - s*d.x);
        gl_FragColor = textureCube(image, d);` : `
        vec2 st = vec2(fract(0.5 + (atan(d.x, d.z) + view.x) / 6.28318530718),
                       0.5 - asin(clamp(d.y, -1., 1.)) / 3.14159265359);
        gl_FragColor = texture2D(image, st);`}
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const position = gl.getAttribLocation(program, 'pos');
  const view = gl.getUniformLocation(program, 'view');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(position);

  const type = cube ? gl.TEXTURE_CUBE_MAP : gl.TEXTURE_2D;
  const max = gl.getParameter(cube ? gl.MAX_CUBE_MAP_TEXTURE_SIZE : gl.MAX_TEXTURE_SIZE);
  gl.bindTexture(type, gl.createTexture());
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(type, axis, gl.CLAMP_TO_EDGE);
  gl.texParameteri(type, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

  return {
    async set(scene, current) {
      const urls = cube
        ? [...'rludfb'].map(side => './' + scene.cube + '-' + side + '.jpg')
        : ['./' + scene.pano];
      const images = await Promise.all(urls.map(async url => {
        const image = new Image();
        image.src = url;
        await image.decode();
        if (image.width <= max) return image;
        return createImageBitmap(image, {resizeWidth: max, resizeHeight: max / 2});
      }));
      images.forEach((image, i) => {
        if (current()) gl.texImage2D(cube ? gl.TEXTURE_CUBE_MAP_POSITIVE_X + i : type,
          0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        image.close?.();
      });
    },
    draw(yaw, pitch, fov) {
      const aspect = innerWidth / innerHeight;
      const half = Math.tan(fov * Math.PI / 360) / Math.max(.58, Math.min(1.6, aspect)) * .96;
      const density = Math.min(2, devicePixelRatio, 2880 / Math.max(innerWidth, innerHeight));
      const w = Math.round(innerWidth * density), h = Math.round(innerHeight * density);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform4f(view, yaw * Math.PI / 180, pitch * Math.PI / 180, half * aspect, half);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return Math.round(360 / Math.PI * Math.atan(half * aspect));
    }
  };
}
