import IllustrationZoom from "../v2/IllustrationZoom.jsx";
// A screenshot from the product, with the caption that says what to look at.
export default function Shot({ src, alt, children }) {
	return (
		<figure className="shot">
			<IllustrationZoom><img src={src} alt={alt} /></IllustrationZoom>
			<figcaption>{children}</figcaption>
		</figure>
	);
}
