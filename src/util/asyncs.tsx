export async function delayWithCallback<T = void>(
  ms: number,
  callback?: () => T | Promise<T>
): Promise<T> {
  await new Promise<void>((resolve) => setTimeout(resolve, ms));

  if (callback) {
    return await callback();
  }

  return undefined as T;
}