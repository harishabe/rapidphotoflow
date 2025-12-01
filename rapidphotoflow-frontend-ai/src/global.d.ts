export interface StatusMessage<T> {
  responseType: number;
  message: string | null;
  data: T;
}
