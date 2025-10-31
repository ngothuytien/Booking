import { useMergedState } from "rc-util";
import { Dispatch, useCallback, useMemo } from "react";

export interface UseSelectAllProps<T> {
  allValues: T[];
  selectedValues?: T[];
  defaultSelectedValues?: T[];
  onChange?: (selectedValues: T[]) => void;
}

export interface UseSelectAllResult<T> {
  indeterminate: boolean;
  selectedAll: boolean;
  selectedValues: T[];
  selectAll: () => void;
  toggle: (value: T) => void;
  setSelectedValues: T[] | Dispatch<T[]>;
}

export default function useSelectAll<T>({
  allValues,
  selectedValues,
  defaultSelectedValues,
  onChange,
}: UseSelectAllProps<T>): UseSelectAllResult<T> {
  const [mergedSelectedValues, setMergedSelectedValues] = useMergedState(
    defaultSelectedValues ?? [],
    {
      value: selectedValues,
      onChange,
    }
  );

  const indeterminate = useMemo(() => {
    return (
      mergedSelectedValues.length > 0 &&
      mergedSelectedValues.length < allValues.length
    );
  }, [mergedSelectedValues.length, allValues.length]);

  const selectedAll = useMemo(
    () =>
      allValues.length > 0 && mergedSelectedValues.length >= allValues.length,
    [mergedSelectedValues.length, allValues.length]
  );

  const toggle = useCallback((value: T) => {
    setMergedSelectedValues((current) => {
      const valueIndex = current.findIndex((val) => val === value);
      if (valueIndex > -1) {
        const newValues = [...current];
        newValues.splice(valueIndex, 1);

        return newValues;
      }

      return [...current, value];
    });
  }, []);

  const selectAll = useCallback(() => {
    setMergedSelectedValues(allValues);
  }, [allValues]);

  return {
    indeterminate,
    selectedAll,
    selectedValues: mergedSelectedValues,
    toggle,
    selectAll,
    setSelectedValues: setMergedSelectedValues,
  };
}
