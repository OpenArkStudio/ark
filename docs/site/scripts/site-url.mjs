// GitHub supplies an empty base path when the Pages site uses a custom domain.
export const pagesOrigin = process.env.PAGES_ORIGIN ?? "https://openarkstudio.github.io";
export const pagesBase = (process.env.PAGES_BASE_PATH ?? "/ark").replace(/\/$/, "");
export const docsBase = pagesBase + "/docs";
