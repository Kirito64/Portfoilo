import { Link as RouterLink } from "react-router-dom";

export const resumePdf = "/Jatin_Chhangani_Resume.pdf";

export function Link({ href, ...props }) {
	if (href.startsWith("#writing/")) href = "/" + href.slice(1);
	if (href.endsWith(".pdf")) return <a href={href} target="_blank" rel="noopener" {...props} />;
	if (href.startsWith("/") || href.startsWith("#")) return <RouterLink to={href} {...props} />;
	return <a href={href} {...props} />;
}
