export type DtoFor<T, K extends keyof T = never> = Omit<T, K>;
