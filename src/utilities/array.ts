export function findFirstIndexAndCount<T>(
  arr: T[],
  compare: (item: T, index: number) => boolean
): [firstIndex: number, count: number] {
  let firstIndex = -1;
  let count = 0;

  for (let index = 0; index < arr.length; index++) {
    const item = arr[index];
    if (compare(item, index)) {
      firstIndex = firstIndex === -1 ? index : firstIndex;
      count++;
    }
  }

  return [firstIndex, count];
}
