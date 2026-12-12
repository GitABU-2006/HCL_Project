/** Dark Cinematic Night-Sky ECharts tokens with clear readable font sizes. */

export const NIGHT_PALETTE = [
  '#D6BD91', // Soft champagne
  '#80658E', // Muted purple
  '#672D48', // Wine
  '#5A7BA6', // Dusk steel blue
  '#B67B94', // Dusty rosewood
  '#A89069', // Antique gold
  '#9A7EB0', // Lavender twilight
  '#7D3B59', // Burgundy velvet
  '#435B82', // Midnight slate
  '#E4D4B5', // Warm moonlight
];

export const NIGHT_TOOLTIP = {
  backgroundColor: 'rgba(8, 13, 27, 0.96)',
  borderColor: 'rgba(214, 189, 145, 0.5)',
  borderWidth: 1,
  padding: [12, 15],
  textStyle: {
    color: '#F0EDF5',
    fontSize: 13.5,
    fontFamily: '"Manrope", system-ui, sans-serif',
  },
  extraCssText:
    'box-shadow: 0 16px 36px -8px rgba(0, 0, 0, 0.72); border-radius: 12px;',
} as const;

export const NIGHT_AXIS_LABEL = {
  color: '#D5CFE3',
  fontSize: 13,
  fontFamily: '"Space Grotesk", system-ui, sans-serif',
} as const;

export const NIGHT_AXIS_NAME = {
  color: '#D6BD91',
  fontSize: 13,
  fontWeight: 600,
  fontFamily: '"Space Grotesk", system-ui, sans-serif',
} as const;

export const NIGHT_SPLIT_LINE = {
  lineStyle: {
    color: 'rgba(214, 189, 145, 0.14)',
    type: 'dashed' as const,
  },
} as const;

export const NIGHT_LEGEND_TEXT = {
  color: '#E2DCEE',
  fontSize: 13,
  fontFamily: '"Manrope", system-ui, sans-serif',
} as const;
