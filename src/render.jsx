import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App.jsx";
export { pages, aliases, canonicalPath } from "./App.jsx";

export function render(path) {
	return renderToString(
		<StaticRouter location={path}>
			<App />
		</StaticRouter>,
	);
}
