export const PASS_MARK = 50;
export const MAX_SCORE = 100;

export function isLow(score: number): boolean {
  return score < PASS_MARK;
}

export function average(scores: number[]): number | null {
  if (scores.length === 0) return null;

  const sum = scores.reduce((total, score) => total + score, 0);

  return Math.round((sum / scores.length) * 10) / 10;
}

export function attestationAverage(
  first: number | null,
  second: number | null,
): number | null {
  if (first === null || second === null) {
    return null;
  }

  return Math.round(((first + second) / 2) * 100) / 100;
}

export function courseComponentMax(number: number): number {
  switch (number) {
    case 1:
    case 2:
      return 30;
    case 3:
      return 40;
    case 4:
      return 100;
    default:
      return 0;
  }
}

export function courseTotal(
  first: number | null,
  second: number | null,
  final: number | null,
  bonus: number = 0,
): number | null {
  if (first === null || second === null || final === null) {
    return null;
  }

  const points =
    Math.round(first * 100) +
    Math.round(second * 100) +
    Math.round(final * 100) +
    Math.round(bonus * 100);

  return Math.min(points, 10000) / 100;
}