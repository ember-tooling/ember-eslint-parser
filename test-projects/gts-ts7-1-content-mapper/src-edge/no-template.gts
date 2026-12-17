export async function later(): Promise<number> {
  return 1;
}

export function run(): void {
  later();
}
