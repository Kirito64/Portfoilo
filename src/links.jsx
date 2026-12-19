import { Link as RouterLink } from "react-router-dom";

export function Link({ href, ...props }) {
	if (href.startsWith("#writing/")) href = "/" + href.slice(1);
	if (href.startsWith("/") || href.startsWith("#")) return <RouterLink to={href} {...props} />;
	return <a href={href} {...props} />;
}
