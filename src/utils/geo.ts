import type { Point } from "@/types";

const segLen = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

export const routeLength = (route: Point[]) =>
  route.slice(1).reduce((sum, p, i) => sum + segLen(route[i], p), 0);

/** Returns the point at normalised progress t (0..1) along a polyline. */
export const pointAtProgress = (route: Point[], t: number): Point => {
  const total = routeLength(route);
  let target = Math.min(Math.max(t, 0), 1) * total;
  for (let i = 1; i < route.length; i++) {
    const len = segLen(route[i - 1], route[i]);
    if (target <= len || i === route.length - 1) {
      const k = len === 0 ? 0 : Math.min(target / len, 1);
      return {
        x: route[i - 1].x + (route[i].x - route[i - 1].x) * k,
        y: route[i - 1].y + (route[i].y - route[i - 1].y) * k,
      };
    }
    target -= len;
  }
  return route[route.length - 1];
};

/** Returns remaining and travelled sub-polylines at progress t. */
export const splitRoute = (route: Point[], t: number) => {
  const total = routeLength(route);
  const target = Math.min(Math.max(t, 0), 1) * total;
  const current = pointAtProgress(route, t);
  const travelled: Point[] = [route[0]];
  const remaining: Point[] = [current];
  let acc = 0;
  for (let i = 1; i < route.length; i++) {
    const len = segLen(route[i - 1], route[i]);
    if (acc + len <= target) {
      travelled.push(route[i]);
    } else {
      remaining.push(route[i]);
    }
    acc += len;
  }
  travelled.push(current);
  return { travelled, remaining, current };
};
