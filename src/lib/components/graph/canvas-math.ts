export interface Coord {
  x: number;
  y: number;
}

interface GraphInfo {
  origin: Coord;
  width: number;
  height: number;
}

interface ChartInfo {
  canvasWidth: number;
  canvasHeight: number;
  xAxisHeight: number;
  yAxisWidth: number;
  yAxisMargin: number;
  unitsSectionHeight: number;
}

export const getGraphInfo = (info: ChartInfo): GraphInfo => {
  const {
    canvasWidth,
    canvasHeight,
    xAxisHeight,
    yAxisWidth,
    yAxisMargin,
    unitsSectionHeight,
  } = info;
  return {
    origin: { x: yAxisWidth + yAxisMargin, y: unitsSectionHeight },
    width: canvasWidth - yAxisWidth - yAxisMargin,
    height: canvasHeight - xAxisHeight - unitsSectionHeight,
  };
};
