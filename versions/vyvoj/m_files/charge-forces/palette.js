'use strict';
  const magnitudePalette = [[0,18,120],[0,92,255],[0,226,255],[0,210,74],[255,245,0],[255,125,0],[244,0,0]];
  const potentialPalette=[[6,43,185],[0,105,255],[102,193,255],[248,250,255],[255,182,117],[255,76,30],[201,0,17]];
  function paletteTone(palette, value, channel) {
    const position = Math.max(0, Math.min(1, value)) * (palette.length - 1);
    const i = Math.min(palette.length - 2, Math.floor(position));
    return palette[i][channel] + (position - i) * (palette[i + 1][channel] - palette[i][channel]);
  }

