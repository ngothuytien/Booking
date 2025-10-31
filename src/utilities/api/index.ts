import { merge } from "lodash-es";
import { createAppFetch } from "src/utilities/api/appFetch";
import {
  ApiRequestConfig,
  Interceptor,
  RequestHeaderContentType,
} from "src/utilities/api/types";
import { formData, urlEncoded } from "src/utilities/api/utils";
import { clearUndefinedProperties } from "src/utilities/object";

export class Api<GlobalResponse = any> {
  private appFetch = createAppFetch();

  private defaultConfig: ApiRequestConfig = {
    contentType: "json",
    cache: "no-cache",
  };

  // Params
  private static globalParams: { [key: string]: string } = {};
  static setGlobalParams(data: { [key: string]: string }) {
    Api.globalParams = {
      ...Api.globalParams,
      ...data,
    };
  }

  // Body data
  private static globalData: { [key: string]: any } = {};
  static setGlobalData(data: { [key: string]: any }) {
    Api.globalData = {
      ...Api.globalData,
      ...data,
    };
  }

  // Headers
  private static globalHeaders: { [key: string]: any } = {};
  static setGlobalHeaders(headers: { [key: string]: string }) {
    Api.globalHeaders = {
      ...Api.globalHeaders,
      ...headers,
    };
  }

  // Interceptors
  private static interceptors: Set<Interceptor<ApiRequestConfig>> = new Set([]);

  static addInterceptor(interceptor: Interceptor<ApiRequestConfig>) {
    this.interceptors.add(interceptor);

    return () => {
      this.interceptors.delete(interceptor);
    };
  }

  constructor(url?: string, config?: ApiRequestConfig) {
    this.setupInterceptor();
    if (config) {
      this.defaultConfig = {
        baseURL: url,
        ...this.defaultConfig,
        ...config,
      };
    }
  }

  /**
   * Set up interceptors
   */
  setupInterceptor() {
    Api.interceptors.forEach((interceptor) =>
      this.appFetch.interceptors.register(interceptor)
    );
    this.appFetch.interceptors.register({
      request: async (config: ApiRequestConfig) => {
        // Merge default config
        config = merge({}, this.defaultConfig, config);

        // Merge global header
        const headers: Record<string, string> = {
          ...Api.globalHeaders,
          ...(config.contentType === "form-data"
            ? {}
            : {
                "Content-Type":
                  config.contentType === "url-encoded"
                    ? RequestHeaderContentType.UrlEncoded
                    : RequestHeaderContentType.Json,
              }),
        };

        if (!config.preparedData) {
          config.params = clearUndefinedProperties({
            ...config.params,
            ...Api.globalParams,
          });

          config.data = {
            ...config.data,
            ...Api.globalData,
          };
          clearUndefinedProperties(config.data);

          if (JSON.stringify(config.data) === "{}") {
            config.data = undefined;
          } else {
            switch (config.contentType) {
              case "form-data":
                config.data = formData(config.data);
                break;
              case "url-encoded":
                config.data = urlEncoded(config.data);
            }
          }

          config.preparedData = true;
        }

        return {
          ...config,
          headers: {
            ...headers,
            ...config.headers,
          },
        };
      },
    });
  }

  /**
   * End setup interceptors
   */

  public request<Response = any>(config: ApiRequestConfig) {
    return this.appFetch<Response>(config);
  }

  public post<Response = GlobalResponse>(
    url: string,
    data: { [key: string]: any },
    config?: ApiRequestConfig
  ) {
    return this.request<Response>({
      ...config,
      method: "POST",
      url,
      data,
    });
  }

  public put<Response = GlobalResponse>(
    url: string,
    data: { [key: string]: any },
    config?: ApiRequestConfig
  ) {
    return this.request<Response>({
      ...config,
      method: "PUT",
      url,
      data,
    });
  }

  public patch<Response = GlobalResponse>(
    url: string,
    data: { [key: string]: any },
    config?: ApiRequestConfig
  ) {
    return this.request<Response>({
      ...config,
      method: "PATCH",
      url,
      data,
    });
  }

  public get<Response = GlobalResponse>(
    url: string,
    data?: any,
    config?: ApiRequestConfig
  ) {
    return this.request<Response>({
      ...config,
      method: "GET",
      url,
      params: data,
    });
  }

  public delete<Response = GlobalResponse>(
    url: string,
    data?: any,
    config?: ApiRequestConfig
  ) {
    return this.request<Response>({
      ...config,
      method: "DELETE",
      url,
      params: data,
    });
  }
}
