import { loadVisit } from '../visit/model'

export function loadFallingwater(signal?:AbortSignal) {
  return loadVisit('Fallingwater · Bear Run','assets/fallingwater/house.bin',[
    ['acropolis/rock_boulder_dry_Diffuse.jpg',.57,.61],
    ['savoye/white_plaster_02_Diffuse.jpg',.43,.43],
    ['ronchamp/datos/wood.jpg',.65,1.22],
    ['acropolis/rock_boulder_dry_nor_gl.jpg',.57,.61],
    ['savoye/concrete_wall_006_Diffuse.jpg',.47,.53]
  ],([rock,plaster,wood,normal,slate])=>({
    sandstone:{map:rock,bumpMap:rock,bumpScale:.042,color:0xffe6c6,roughness:.82},
    rock:{map:rock,normalMap:normal,roughness:.76},
    mortar:{color:0x493e32,roughness:.85},
    ochre:{map:plaster,color:0xffe0b0,bumpMap:plaster,bumpScale:.004,roughness:.66},
    flag:{map:slate,color:0xb6aea7,bumpMap:rock,bumpScale:.016,roughness:.26},
    red:{color:0x953929,metalness:.27,roughness:.31},
    glass:{color:0x82a8aa,transparent:true,opacity:.23,depthWrite:false,roughness:.085,metalness:.26},
    wood:{color:0xd9ad8a,map:wood,roughness:.41},brass:{color:0xc49152,metalness:.79,roughness:.34},
    black:{color:0x201c1a},cream:{color:0xf7e4c4},orange:{color:0xd2682e},green:{color:0x455b38},
    leather:{color:0xa84825,roughness:.45},book:{color:0xc6a571},blue:{color:0x264857},
    bronze:{color:0x896945,roughness:.39,metalness:.74},
    glow:{color:0xffdc9e,emissive:0xffbf65,emissiveIntensity:2},
    rug:{color:0xaa4823,bumpMap:plaster,bumpScale:.016,roughness:1}
  }),signal)
}
