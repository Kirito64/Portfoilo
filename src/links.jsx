import { createContext, useContext } from "react";

// Where the current page sits. `single` is the offline copy, which is one file
// and so keeps every address after a #.
export const Place = createContext({ page: "", root: "./", single: false });

// Links are written one way everywhere: "#stack" for a section of the home
// page, "#writing/<slug>" for a case study. This turns them into real addresses.
export function resolve(href, { page, root, single }) {
	if (!href.startsWith("#") || single) return href;
	if (href.startsWith("#writing/")) return root + href.slice(1) + "/";
	if (!page) return href;
	return href === "#top" ? root : root + href;
}

export function Link({ href, ...rest }) {
	return <a href={resolve(href, useContext(Place))} {...rest} />;
}
