declare module "*/chart.mjs" {
  export function drawChart(input: { points: [number, number][]; band?: [number, number, number][]; start: number; end: number }): {
    line: string;
    band: string;
    x: (day: number) => number;
    y: (price: number) => number;
    yTicks: { value: number; at: number }[];
    xTicks: { label: string; at: number }[];
  };
}
