/** True for undefined, null, '' and whitespace-only strings. */
export const isBlank = (str: string | null | undefined) => !str?.trim();

export const isNotBlank = (str: string | null | undefined) => !isBlank(str);
