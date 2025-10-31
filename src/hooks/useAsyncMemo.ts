import { useEffect, useState } from "react";

export default function useAsyncMemo<T>(
  fn: () => PromiseLike<T>,
  deps?: any[]
): T | undefined {
  const [data, setData] = useState<T>();
  useEffect(() => {
    fn().then(setData);
  }, deps);

  return data;
}
