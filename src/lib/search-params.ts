export type SearchParams = Record<string, string | string[] | undefined>;

/** A query value as a single string (`?a=1&a=2` gives "1"). */
export const firstParam = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;
