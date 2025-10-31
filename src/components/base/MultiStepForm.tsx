import { clone } from "lodash-es";
import { useMergedState } from "rc-util";
import {
  ForwardedRef,
  ReactElement,
  cloneElement,
  forwardRef,
  memo,
  useCallback,
  useImperativeHandle,
  useState,
} from "react";

export interface MultiStepFormInstance<Values, StepValues = any> {
  next: (value: StepValues) => void;
  save: (value: StepValues) => void;
  prev: () => void;
  goTo: (step: number, value?: StepValues) => void;
  finish: () => void;
  getValues: () => Values;
  getCurrentStep: () => number;
}

export interface StepFormProps<Values, StepValues>
  extends Omit<
    Partial<MultiStepFormInstance<Values, StepValues>>,
    "getCurrentStep" | "getValues"
  > {
  values?: Values;
  initialValues?: StepValues;
}

export interface MultiStepFormProps<Values extends any[]> {
  step?: number;
  steps: ReactElement<StepFormProps<Values, any>>[];
  initialValues?: Values;
  onFinish?: (values: Values) => void;
  onStepChange?: (step: number) => void;
}

function UnMemoMultiStepForm<Values extends any[]>(
  {
    step,
    steps,
    initialValues,
    onFinish,
    onStepChange,
  }: MultiStepFormProps<Values>,
  ref: ForwardedRef<MultiStepFormInstance<Values>>
) {
  const [values, setValues] = useState<Values>(initialValues ?? ([] as any));
  const [currentStep, setCurrentStep] = useMergedState<number>(
    () => step ?? 0,
    {
      value: step,
      onChange: onStepChange,
    }
  );

  const finish = useCallback(() => {
    setValues((current) => {
      onFinish?.(current);

      return current;
    });
  }, [onFinish]);

  const save = useCallback((value: any) => {
    setCurrentStep((currentStep) => {
      setValues((current) => {
        const newValues = clone(current);
        newValues[currentStep] = value;

        return newValues;
      });

      return currentStep;
    });
  }, []);

  const prev = useCallback(() => {
    setCurrentStep((currentStep) => (currentStep <= 1 ? 0 : currentStep - 1));
  }, []);

  const next = useCallback(
    (value: any) => {
      setCurrentStep((currentStep) => {
        setValues((current) => {
          const newValues = clone(current);
          newValues[currentStep] = value;

          return newValues;
        });

        const isDone = currentStep + 1 >= steps.length;

        if (isDone) {
          finish();

          return steps.length - 1;
        }

        return currentStep + 1;
      });
    },
    [finish]
  );

  const goTo = useCallback((index: number, value?: any) => {
    if (index < 0) {
      return;
    }

    setCurrentStep((currentStep) => {
      if (value !== undefined) {
        setValues((current) => {
          const newValues = clone(current);
          newValues[currentStep] = value;

          return newValues;
        });
      }

      const isDone = index >= steps.length;

      if (isDone) {
        finish();

        return currentStep;
      }

      return index;
    });
  }, []);

  // Handle ref
  useImperativeHandle(
    ref,
    () => ({
      getValues: () => values,
      getCurrentStep: () => currentStep,
      save,
      prev,
      next,
      goTo,
      finish,
    }),
    [values, prev, next, goTo, finish, currentStep]
  );

  return steps[currentStep]
    ? cloneElement(steps[currentStep], {
        values,
        initialValues: values[currentStep],
        save,
        next,
        prev,
        goTo,
        finish,
      })
    : null;
}

const MultiStepForm = memo(forwardRef(UnMemoMultiStepForm)) as <
  T extends any[]
>(
  props: MultiStepFormProps<T> & {
    ref?: React.ForwardedRef<MultiStepFormInstance<T>>;
  }
) => ReturnType<typeof UnMemoMultiStepForm>;

export default MultiStepForm;
