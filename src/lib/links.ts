/** For links that leave the site: they open beside it. */
export const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const;

/** The same, only for addresses of other sites. */
export const outside = (href: string) => (href.startsWith("http") ? NEW_TAB : {});
