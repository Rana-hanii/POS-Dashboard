/**
 * ApexCharts color palette mirrored from design tokens in src/styles.css.
 * Charts require literal hex strings; keep in sync with @theme variables.
 */
export const CHART_THEME = {
  light: {
    foreColor: '#817565',
    gridBorder: '#d2c4b2',
    labelColor: '#817565',
    primary: '#7d5800',
    primaryContainer: '#d7a74f',
    accent: '#c88719',
    success: '#0f6e33',
    warning: '#f59e0b',
    onSurfaceVariant: '#4f4537',
  },
  dark: {
    foreColor: '#d2c4b2',
    gridBorder: '#4f4537',
    labelColor: '#d2c4b2',
    primary: '#f1bf64',
    primaryContainer: '#d7a74f',
    accent: '#f59e0b',
    success: '#6dd58c',
    warning: '#f59e0b',
    onSurfaceVariant: '#d2c4b2',
  },
} as const;

export function chartPalette(isDark: boolean) {
  return isDark ? CHART_THEME.dark : CHART_THEME.light;
}
