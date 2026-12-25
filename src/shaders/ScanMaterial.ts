import * as THREE from 'three';

export interface ArchitecturalScanUniforms {
  uTime: { value: number };
  uColor: { value: THREE.Color };
  uScanSpeed: { value: number };
  uMinY: { value: number };
  uMaxY: { value: number };
}

/**
 * Architectural CAD / Precision Game Scanner Shader (GLSL):
 * Combines Fresnel edge emphasis, a sweeping vertical scan plane, and a 2-meter metric grid
 * without duplicating geometry. Update `material.uniforms.uTime.value` in the render loop.
 */
export function createArchitecturalScanMaterial(
  color = '#c48a5a',
  scanSpeed = 0.65,
  minY = 0.0,
  maxY = 45.0,
  side: THREE.Side = THREE.FrontSide,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uScanSpeed: { value: scanSpeed },
      uMinY: { value: minY },
      uMaxY: { value: maxY },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uScanSpeed;
      uniform float uMinY;
      uniform float uMaxY;

      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        // Fresnel edge highlight (architectural contours & coffers)
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.4);

        // Sweeping horizontal scan plane across building height
        float span = max(0.001, uMaxY - uMinY);
        float heightNorm = clamp((vWorldPos.y - uMinY) / span, 0.0, 1.0);
        float scanPos = fract(uTime * uScanSpeed * 0.22);
        float scanLine = smoothstep(0.065, 0.0, abs(heightNorm - scanPos));

        // Subtle 2-meter horizontal metric grid + secondary 10m datum
        float grid2m = step(0.955, fract(vWorldPos.y * 0.5)) * 0.22;
        float datum10m = step(0.985, fract(vWorldPos.y * 0.1)) * 0.34;

        float alpha = clamp(fresnel * 0.62 + scanLine * 0.9 + grid2m + datum10m, 0.0, 1.0);
        vec3 finalColor = uColor * (0.85 + scanLine * 1.45 + datum10m * 0.6);

        gl_FragColor = vec4(finalColor, alpha * 0.8);
      }
    `,
  });
}
