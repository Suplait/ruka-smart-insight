declare module "*/chart.mjs" {
  export function ticks(low: number, high: number): number[];
  export function drawChart(input: { points: [number, number][]; band?: [day: number, low: number, high: number, usual: number][]; start: number; end: number }): {
    line: string;
    band: string;
    usual: string;
    x: (day: number) => number;
    y: (price: number) => number;
    yTicks: { value: number; at: number }[];
    xTicks: { label: string; at: number }[];
  };
}
