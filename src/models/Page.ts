export interface BasePageProps<T extends object = {}> {
  params: {
    locale: string;
  } & T;
}
