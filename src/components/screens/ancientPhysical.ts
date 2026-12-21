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
            -6500, '#0f253e', -2500, '#15344e', -500, '#1b4760',
            -80, '#215467', 0, '#286378', 0.6, '#428887',
            1.5, '#d6c48e', 7, '#c3ae77', 24, '#a59c68',
            160, '#7b854e', 450, '#687448', 820, '#8e8159',
            1550, '#aa9170', 2600, '#cec0a4', 4400, '#ebe6d7',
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
