export type Saved<T> = T extends (infer E)[]
  ? Saved<E>[]
  : T extends object
    ? { [K in keyof T]?: Saved<T[K]> }
    : T;
