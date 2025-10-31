export interface BaseResponse<T> {
  data: T;
  meta: {
    code: number;
    message: string;
  };
}
