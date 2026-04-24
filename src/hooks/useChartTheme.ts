import { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

export type ChartTheme = {
  grid: string;
  axis: string;
  tooltipBg: string;
  tooltipBorder: string;
  brand: string;
  accent: string;
  accent2: string;
  success: string;
  danger: string;
  textColor: string;
};

function read(): ChartTheme {
  const s = getComputedStyle(document.documentElement);
  return {
    grid: s.getPropertyValue('--chart-grid').trim() || '#2d2f5a',
    axis: s.getPropertyValue('--chart-axis').trim() || '#9ea1d4',
    tooltipBg: s.getPropertyValue('--chart-tooltip-bg').trim() || '#1e1f3b',
    tooltipBorder: s.getPropertyValue('--chart-tooltip-border').trim() || '#2d2f5a',
    brand: s.getPropertyValue('--color-brand').trim() || '#6c5dd3',
    accent: s.getPropertyValue('--color-accent').trim() || '#ffb547',
    accent2: s.getPropertyValue('--color-accent-2').trim() || '#ff7a59',
    success: s.getPropertyValue('--color-success').trim() || '#4ade80',
    danger: s.getPropertyValue('--color-danger').trim() || '#f87171',
    textColor: s.getPropertyValue('--color-text').trim() || '#ffffff',
  };
}

export function useChartTheme(): ChartTheme {
  const { theme } = useTheme();
  const [vals, setVals] = useState<ChartTheme>(() =>
    typeof window === 'undefined'
      ? { grid: '#2d2f5a', axis: '#9ea1d4', tooltipBg: '#1e1f3b', tooltipBorder: '#2d2f5a', brand: '#6c5dd3', accent: '#ffb547', accent2: '#ff7a59', success: '#4ade80', danger: '#f87171', textColor: '#fff' }
      : read()
  );
  useEffect(() => {
    // Wait a frame for CSS vars to flip
    const id = requestAnimationFrame(() => setVals(read()));
    return () => cancelAnimationFrame(id);
  }, [theme]);
  return vals;
}
