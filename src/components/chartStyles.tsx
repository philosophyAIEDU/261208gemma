/** 차트 공통 스타일 — 텍스트는 시리즈 색이 아닌 텍스트 색을 사용합니다 */
export const tooltipProps = {
  contentStyle: { background: 'var(--chart-tooltip-bg)', border: '1px solid var(--chart-grid)', borderRadius: 12, color: 'var(--chart-tooltip-text)' },
  itemStyle: { color: 'var(--chart-tooltip-text)' },
  labelStyle: { color: 'var(--chart-tooltip-text)', fontWeight: 700 },
  cursor: { fill: 'rgba(127,127,127,0.08)' },
};
export const legendFormatter = (value: string) => <span style={{ color: 'var(--chart-axis)' }}>{value}</span>;
