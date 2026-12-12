export type StandardResponse<T> = {
  code: number;
  message?: string;
  data: T | null;
};
