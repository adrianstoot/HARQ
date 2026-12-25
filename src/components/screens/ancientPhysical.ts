import type { LayerSpecification, StyleSpecification } from 'maplibre-gl';

// The ancient atlas only asks for elevation. Both colour and light are derived
// from that single grid, without ever loading an imagery, road or label layer.
export function ancientPhysical(baseUrl: string): {sources: StyleSpecification['sources']; layers: LayerSpecification[]} {
  return {
    sources: {
      'antique-elevation': {
        type: 'raster-dem',
        tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
        encoding: 'terrarium',
        tileSize: 256,
        maxzoom: 13,
        attribution: '<a href="' + baseUrl + 'assets/geo/terrain-credits.txt">Mapzen Terrain Tiles</a>',
      },
    },
    layers: [
      {
        id: 'bg-antique',
        type: 'background',
        paint: { 'background-color': '#20485b' },
      },
      {
        id: 'antique-physical-layer',
        type: 'color-relief',
        source: 'antique-elevation',
        paint: {
          'color-relief-color': [
            'interpolate', ['linear'], ['elevation'],
            // Deep ancient Mediterranean seas
            -6500, '#0d2238', -2500, '#14324c', -500, '#1b4760',
            -80, '#22566a', 0, '#2b677c', 0.6, '#438a89',
            // Real arid Sahara & Arabian deserts across coastal plains and plateaus (600 BCE)
            1.5, '#dec895', 15, '#d5b982', 80, '#caa76e',
            220, '#be9860', 480, '#b38b54', 820, '#9f7b4c',
            1350, '#947047', 1950, '#aa8e69', 2700, '#cfc0a3', 4400, '#ebe5d6',
          ],
          resampling: 'linear',
        },
      },
      {
        id: 'antique-hillshade',
        type: 'hillshade',
        source: 'antique-elevation',
        paint: {
          'hillshade-illumination-anchor': 'map',
          'hillshade-illumination-direction': 325,
          'hillshade-shadow-color': '#17292c',
          'hillshade-highlight-color': '#ffedca',
          'hillshade-accent-color': '#273633',
          'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], 3, 0.81, 8, 0.54, 13, 0.32, 17, 0.19],
          resampling: 'linear',
        },
      },
    ],
  };
}
