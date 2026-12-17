import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";
import "./portfolio.css";

const element = document.getElementById("root");
const { page, root } = element.dataset;
const app = (
	<StrictMode>
		<App
			page={page}
			root={root}
			single={import.meta.env.MODE === "standalone"}
		/>
	</StrictMode>
);

// Built pages arrive already written. Development and the offline copy don't.
if (element.hasChildNodes()) hydrateRoot(element, app);
else createRoot(element).render(app);
