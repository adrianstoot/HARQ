import * as THREE from 'three';

/**
 * Lightweight Standards-Compliant IFC4 (ISO-10303-21 STEP) Exporter for
 * ARCHITOOL's Acropolis of Athens + Parthenon scene.
 *
 * Emits:
 *   IfcProject -> IfcSite ("Acropolis of Athens" WGS84 37°58'17"N, 23°43'36"E, 150.0 m)
 *              -> IfcBuilding / IfcWall / IfcCivilElement / IfcGeographicElement
 *              -> IfcShapeRepresentation / IfcTriangulatedFaceSet
 */

function f(n: number): string {
  return Number.isFinite(n) ? n.toFixed(3) : '0.000';
}

function escapeStep(s: string): string {
  return s.replace(/'/g, "''").slice(0, 120);
}

function guid(seed: number): string {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$';
  let out = '';
  let x = (seed * 2654435761) >>> 0;
  for (let i = 0; i < 22; i++) {
    x = (x * 1664525 + 1013904223) >>> 0;
    out += chars[x % chars.length];
  }
  return out;
}

export function exportAcropolisToIFC4(
  roots: { group: THREE.Object3D; ifcClass: string; label: string }[],
  filename = 'ARCHITOOL-Acropolis-Parthenon-IFC4.ifc',
): { entities: number; triangles: number } {
  const lines: string[] = [];
  let nextId = 1;
  const add = (body: string) => {
    const id = nextId++;
    lines.push(`#${id}=${body};`);
    return id;
  };

  const nowIso = new Date().toISOString().split('.')[0];
  const org = add(`IFCORGANIZATION($,'ARCHITOOL',$,$,$)`);
  const app = add(`IFCAPPLICATION(${'#' + org},'1.0','ARCHITOOL Acropolis Studio','ARCHITOOL')`);
  const person = add(`IFCPERSON($,'Architect',$,$,$,$,$,$)`);
  const po = add(`IFCPERSONANDORGANIZATION(#${person},#${org},$)`);
  const owner = add(`IFCOWNERHISTORY(#${po},#${app},$,.NOCHANGE.,$,$,$,${Math.floor(Date.now() / 1000)})`);

  const lenUnit = add(`IFCSIUNIT(*,.LENGTHUNIT.,$,.METRE.)`);
  const areaUnit = add(`IFCSIUNIT(*,.AREAUNIT.,$,.SQUARE_METRE.)`);
  const volUnit = add(`IFCSIUNIT(*,.VOLUMEUNIT.,$,.CUBIC_METRE.)`);
  const angUnit = add(`IFCSIUNIT(*,.PLANEANGLEUNIT.,$,.RADIAN.)`);
  const units = add(`IFCUNITASSIGNMENT((#${lenUnit},#${areaUnit},#${volUnit},#${angUnit}))`);

  const origin = add(`IFCCARTESIANPOINT((0.,0.,0.))`);
  const dirZ = add(`IFCDIRECTION((0.,0.,1.))`);
  const dirX = add(`IFCDIRECTION((1.,0.,0.))`);
  const wcs = add(`IFCAXIS2PLACEMENT3D(#${origin},#${dirZ},#${dirX})`);
  const ctx = add(`IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,1.E-05,#${wcs},$)`);
  const subCtx = add(`IFCGEOMETRICREPRESENTATIONSUBCONTEXT('Body','Model',*,*,*,*,#${ctx},$,.MODEL_VIEW.,$)`);

  const proj = add(`IFCPROJECT('${guid(1)}',#${owner},'Acropolis of Athens & Parthenon','Georeferenced Classical Ensemble',$,$,$,(#${ctx}),#${units})`);
  const sitePlace = add(`IFCLOCALPLACEMENT($,#${wcs})`);
  const site = add(
    `IFCSITE('${guid(2)}',#${owner},'Acropolis of Athens','WGS84 37.97153N 23.72672E · EPSG:3857',$,#${sitePlace},$,$,.ELEMENT.,(37,58,17,500000),(23,43,36,200000),150.,$,$)`,
  );
  add(`IFCRELAGGREGATES('${guid(3)}',#${owner},$,$,#${proj},(#${site}))`);

  const buildingIds: number[] = [];
  let totalTris = 0;

  roots.forEach(({ group, ifcClass, label }, rIdx) => {
    group.updateWorldMatrix(true, true);
    const bPlace = add(`IFCLOCALPLACEMENT(#${sitePlace},#${wcs})`);
    const bId = add(`IFCBUILDING('${guid(10 + rIdx)}',#${owner},'${escapeStep(label)}','${ifcClass} semantic layer',$,#${bPlace},$,$,.ELEMENT.,$,$,$)`);
    buildingIds.push(bId);

    const elemIds: number[] = [];
    const maxTrisPerGroup = 18000; // keep exported IFC4 fast & compact in Archicad/Revit/BlenderBIM!
    let groupTris = 0;

    group.traverse((node) => {
      if (!(node instanceof THREE.Mesh) || !node.visible) return;
      if (groupTris >= maxTrisPerGroup) return;
      const geo = node.geometry;
      const pos = geo.attributes?.position as THREE.BufferAttribute | undefined;
      if (!pos || pos.count < 3) return;
      // Skip InstancedMesh huge leaf quads for clean architectural BIM geometry
      if (node instanceof THREE.InstancedMesh) return;

      const idx = geo.index;
      const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
      if (triCount <= 0 || groupTris + triCount > maxTrisPerGroup) return;

      const v = new THREE.Vector3();
      const coordParts: string[] = [];
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld);
        // Convert Three.js Y-up (X, Y, Z) -> IFC Z-up (X, -Z, Y)
        coordParts.push(`(${f(v.x)},${f(-v.z)},${f(v.y)})`);
      }
      const ptList = add(`IFCCARTESIANPOINTLIST3D((${coordParts.join(',')}))`);

      const faceParts: string[] = [];
      for (let t = 0; t < triCount; t++) {
        const a = (idx ? idx.getX(t * 3) : t * 3) + 1;
        const b = (idx ? idx.getX(t * 3 + 1) : t * 3 + 1) + 1;
        const c = (idx ? idx.getX(t * 3 + 2) : t * 3 + 2) + 1;
        faceParts.push(`(${a},${b},${c})`);
      }
      const tfs = add(`IFCTRIANGULATEDFACESET(#${ptList},$,.F.,(${faceParts.join(',')}),$)`);
      const rep = add(`IFCSHAPEREPRESENTATION(#${subCtx},'Body','Tessellation',(#${tfs}))`);
      const prodShape = add(`IFCPRODUCTDEFINITIONSHAPE($,$,(#${rep}))`);
      const ePlace = add(`IFCLOCALPLACEMENT(#${bPlace},#${wcs})`);

      const entityType =
        ifcClass === 'IfcWall' ? 'IFCWALL' :
        ifcClass === 'IfcGeographicElement' ? 'IFCGEOGRAPHICELEMENT' :
        'IFCBUILDINGELEMENTPROXY';

      const eId = add(
        `${entityType}('${guid(1000 + nextId)}',#${owner},'${escapeStep(node.name || label)}',$,$,#${ePlace},#${prodShape},$,$)`,
      );
      elemIds.push(eId);
      groupTris += triCount;
      totalTris += triCount;
    });

    if (elemIds.length > 0) {
      add(`IFCRELCONTAINEDINSPATIALSTRUCTURE('${guid(5000 + rIdx)}',#${owner},$,$,(${elemIds.map((i) => `#${i}`).join(',')}),#${bId})`);
    }
  });

  if (buildingIds.length > 0) {
    add(`IFCRELAGGREGATES('${guid(4)}',#${owner},$,$,#${site},(${buildingIds.map((i) => `#${i}`).join(',')}))`);
  }

  const header = [
    'ISO-10303-21;',
    'HEADER;',
    `FILE_DESCRIPTION(('ViewDefinition [ReferenceView_V1.2]'),'2;1');`,
    `FILE_NAME('${filename}','${nowIso}',('ARCHITOOL'),('ARCHITOOL'),'IFC4-Export','ARCHITOOL','');`,
    `FILE_SCHEMA(('IFC4'));`,
    'ENDSEC;',
    'DATA;',
  ];
  const footer = ['ENDSEC;', 'END-ISO-10303-21;'];
  const content = [...header, ...lines, ...footer].join('\n');
  const blob = new Blob([content], { type: 'application/x-step;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1500);
  return { entities: lines.length, triangles: totalTris };
}
