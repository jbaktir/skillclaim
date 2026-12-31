export function sum(numbers) {
  return numbers.reduce((a, b) => a + b, 0);
}

export function average(numbers) {
  return sum(numbers) / numbers.length;
}
