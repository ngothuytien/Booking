"use client";

import { CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { Select, SelectProps } from "antd";
import { DefaultOptionType } from "antd/es/select";
import { uniqBy } from "lodash-es";
import { useMergedState } from "rc-util";
import {
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import AppConfigProvider from "src/components/base/AppConfigProvider";
import ChevronRight from "src/components/icons/ChevronRight";
import tw, { styled, theme } from "twin.macro";

export interface AppSelectProps<
  ValueType = any,
  OptionType extends DefaultOptionType = DefaultOptionType
> extends SelectProps<ValueType, OptionType> {}

export default function AppSelect<
  ValueType = any,
  OptionType extends DefaultOptionType = DefaultOptionType
>({
  open,
  defaultOpen,
  onDropdownVisibleChange,
  value,
  options,
  loading,
  ...props
}: AppSelectProps<ValueType, OptionType>) {
  const [mergedOpen, setMergedOpen] = useMergedState(() => open ?? false, {
    defaultValue: defaultOpen,
    value: open,
    onChange: (value) => {
      onDropdownVisibleChange?.(value);
    },
  });

  const toShowValue =
    (Array.isArray(options) && options.length === 0) || loading
      ? undefined
      : value;

  const toShowPlaceholder = loading ? "Loading..." : props.placeholder;

  return (
    <AppConfigProvider
      theme={{
        token: {
          colorPrimaryBg: theme`colors.primary-green.400`,
        },
      }}
    >
      <StyledSelect<any, any>
        {...props}
        placeholder={toShowPlaceholder}
        loading={loading}
        options={options}
        value={toShowValue}
        open={mergedOpen}
        onDropdownVisibleChange={setMergedOpen}
        optionLabelProp="label"
        menuItemSelectedIcon={<CheckOutlined />}
        clearIcon={<CloseOutlined className="text-xs" />}
        suffixIcon={
          <ChevronRight
            color="black"
            className="rotate-90 pointer-events-none"
            onClick={() => setMergedOpen((current) => !current)}
          />
        }
        // Styled in global style
        popupClassName="app-select-dropdown"
        virtual={false}
      ></StyledSelect>
    </AppConfigProvider>
  );
}

export const AppSelectOption = Select.Option;

const StyledSelect = styled(Select)`
  ${tw`!h-auto`}

  .ant-select-selection-search {
    ${tw`!top-2 !bottom-2 inset-x-4`}
    inset-inline-start: ${theme`spacing.4`} !important;
    inset-inline-end: ${theme`spacing.4`} !important;
  }
  .ant-select-selector {
    ${tw`!py-2 !px-4 !h-auto`}
  }
  &.ant-select-sm {
    .ant-select-selector {
      ${tw`!px-3 rounded-lg`}
    }
  }

  .ant-select-selection-item {
    ${tw`text-base font-bold !text-neutral-100`}
  }

  .ant-select-arrow {
    ${tw`!text-neutral-100`}
    inset-inline-end: ${theme`spacing.4`} !important;
  }

  .ant-select-clear {
    visibility: hidden;
    inset-inline-end: ${theme`spacing.9`} !important;
  }

  &.ant-select-focused .ant-select-clear {
    visibility: visible;
    opacity: 1 !important;
  }

  &:not(.ant-select-focused):hover .ant-select-clear {
    opacity: 0 !important;
  }

  &.s-small {
    .ant-select-selector {
      padding: 2px 11px !important;
      .ant-select-selection-search {
        top: 0 !important;
        inset-inline-start: 11px !important;
        inset-inline-end: 25px !important;
      }
    }
  }
`;

export type OptionType = {
  value: string | number;
  label: string;
  additionalData?: any;
};

export interface SelectFetchResponse {
  hasMore?: boolean;
  page?: number;
  options: OptionType[];
}

export interface SelectFetchFunc {
  (
    searchText: string,
    page: number,
    extra: any,
    dependencies: any[]
  ): Promise<SelectFetchResponse>;
}

interface AjaxSelectProps<
  Mode extends "multiple" | "tags" | undefined = undefined
> extends Omit<SelectProps, "onChange" | "mode"> {
  fetchFunc: SelectFetchFunc;
  renderOption?: (record: OptionType, index: number) => ReactNode;
  extra?: any;
  dependencies?: any[];
  dependenciesWait?: number;
  onFetched?: (
    response: SelectFetchResponse,
    page: number,
    extra: any,
    dependencies: any[]
  ) => void;
  onDependenciesChanged?: () => void;
  onChange?: Mode extends "multiple"
    ? (value: any[], options: OptionType[]) => void
    : (value: any, option: OptionType) => void;
  mode?: Mode;
  disabledOptions?: (string | number)[];
}

export const SelectAjax = ({
  fetchFunc,
  renderOption,
  dependencies = [],
  extra,
  onFetched,
  onChange,
  onDependenciesChanged,
  mode,
  disabledOptions,
  ...props
}: AjaxSelectProps) => {
  const [options, setOptions] = useState<OptionType[]>([]);
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState("");
  const [hasMore, setHasMore] = useState(true);
  const queryKey = useId();

  const updateStatesFromFetchResponse = useCallback(
    (fetchResponse: SelectFetchResponse) => {
      setOptions((state) => {
        if (page === 1) {
          return fetchResponse.options;
        }
        return [...state, ...fetchResponse.options];
      });
      setHasMore(fetchResponse.hasMore || false);
      fetchResponse.page !== undefined && setPage(fetchResponse.page);

      onFetched && onFetched(fetchResponse, page, extra, dependencies);
    },
    [page, extra, dependencies, onFetched]
  );

  const { isFetching: loading } = useQuery({
    queryKey: [queryKey, searchText, page, extra, dependencies],
    enabled: hasMore,
    refetchOnWindowFocus: false,
    queryFn: () => {
      return fetchFunc(searchText, page, extra, dependencies)
        .then((selectFetchResponse) => {
          updateStatesFromFetchResponse(selectFetchResponse);

          return selectFetchResponse;
        })
        .catch((error) => {
          updateStatesFromFetchResponse({
            hasMore: false,
            options: [],
          });

          return error;
        });
    },
  });

  const onSearch = useCallback(async (text: string) => {
    setSearchText(text);
    setPage(1);
    setHasMore(true);
  }, []);

  const onPopupScroll = useCallback(
    async (e: React.UIEvent<HTMLDivElement, UIEvent>) => {
      if (loading) {
        return;
      }

      const target = e.nativeEvent.target as HTMLDListElement;
      if (target.scrollHeight - target.scrollTop <= target.clientHeight * 2) {
        setPage((state) => state + 1);
      }
    },
    [loading, options, fetchFunc]
  );

  useEffect(() => {
    onDependenciesChanged && onDependenciesChanged();
    setHasMore(true);
    setPage(1);
  }, [...(dependencies || [])]);

  // Handle change
  const handleChange = useCallback(
    (value: any) => {
      if (!onChange) {
        return;
      }

      if (mode === "multiple" && Array.isArray(value)) {
        const foundOptions = options.filter((opt) => value.includes(opt.value));

        onChange(value, foundOptions as any);
        return;
      }

      const option = options.find((opt) => opt.value === value);

      if (!option) {
        return;
      }

      onChange(value, option as any);
    },
    [options, onChange, mode]
  );

  // Handle disabled options
  const optionsWithDisabled = useMemo(() => {
    return options.map((option) => ({
      ...option,
      disabled: disabledOptions?.includes(option.value),
    }));
  }, [options, disabledOptions]);

  return (
    <Select
      filterOption={false}
      {...props}
      options={renderOption ? undefined : optionsWithDisabled}
      loading={loading}
      onPopupScroll={onPopupScroll}
      onSearch={onSearch}
      onChange={handleChange}
      showSearch={props.showSearch ?? true}
    >
      {renderOption
        ? uniqBy(options, "value").map((option, index) => (
            <Select.Option key={index} value={option.value}>
              {renderOption(option, index)}
            </Select.Option>
          ))
        : null}
    </Select>
  );
};
