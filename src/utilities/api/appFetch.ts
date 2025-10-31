import {
  AppFetchRequestConfig,
  FetchResponse,
  Interceptor,
} from "src/utilities/api/types";
import { urlEncoded } from "src/utilities/api/utils";

export function createAppFetch() {
  const interceptors = new Set<Interceptor>();

  const appFetch = <D>(
    config: AppFetchRequestConfig
  ): Promise<FetchResponse<D>> => {
    let requestPromise = Promise.resolve(config);

    interceptors.forEach(({ request }) => {
      requestPromise = requestPromise.then(request);
    });

    let responsePromise = requestPromise.then((request) => {
      return fetch(createFetchRequest(request))
        .then((res: FetchResponse) => {
          res.request = request;
          if (res.ok) {
            return res;
          }

          return Promise.reject(res);
        })
        .catch((error) => {
          error.request = request;
          return Promise.reject(error);
        });
    });

    interceptors.forEach(({ response }) => {
      responsePromise = responsePromise.then(
        (res) => {
          if (response?.success) {
            return response.success(res);
          }

          return res;
        },
        (error) => {
          if (response?.error) {
            return response.error(error, appFetch);
          }

          return Promise.reject(error);
        }
      );
    });

    return responsePromise;
  };

  appFetch.interceptors = {
    register: (interceptor: Interceptor) => {
      interceptors.add(interceptor);

      return () => {
        interceptors.delete(interceptor);
      };
    },
    clear: () => {
      interceptors.clear();
    },
  };

  return appFetch;
}

export default createAppFetch();

function createFetchRequest(config: AppFetchRequestConfig) {
  // Handle url
  const url = config.baseURL
    ? `${config.baseURL}${config.url}`
    : config.url ?? "";
  const searchParams = config.params
    ? `?${urlEncoded(config.params).toString()}`
    : "";

  // handle body
  const body = config.data
    ? typeof config.data === "string" || config.data instanceof FormData
      ? config.data
      : JSON.stringify(config.data)
    : undefined;

  const request = new Request(`${url}${searchParams}`, {
    body,
    method: config.method,
    headers: config.headers,
    cache: config.cache,
    credentials: config.credentials,
  });

  return request;
}
