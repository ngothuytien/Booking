import appFetch from "src/utilities/api/appFetch";

export interface AppFetchRequestConfig
  extends Pick<RequestInit, "cache" | "credentials" | "signal"> {
  baseURL?: string;
  url?: string;
  headers?: Record<string, string>;
  data?: any;
  params?: Record<string, any>;
  method?: "POST" | "PUT" | "GET" | "DELETE" | "PATCH" | "OPTIONS";
}

export interface ApiRequestConfig extends AppFetchRequestConfig {
  contentType?: "form-data" | "json" | "url-encoded";
  preparedData?: boolean;
  tokenType?: TokenTypes | null;
}

export interface FetchResponse<D = any> extends Response {
  json: () => Promise<D>;
  request?: AppFetchRequestConfig;
}

export interface Interceptor<
  C extends AppFetchRequestConfig = AppFetchRequestConfig
> {
  request?: (config: C) => C | Promise<C>;
  response?: {
    success?: (
      response: FetchResponse
    ) => FetchResponse<any> | Promise<FetchResponse<any>>;

    error?: (error: any, fetch: typeof appFetch) => any;
  };
}

export enum RequestHeaderContentType {
  Json = "application/json",
  UrlEncoded = "application/x-www-form-urlencoded",
}
