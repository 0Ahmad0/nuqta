/** Prefix a site path with the deploy base (e.g. /nuqta on GitHub Pages, / locally). */
export const url = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;
