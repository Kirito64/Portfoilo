// A screenshot from the product, with the caption that says what to look at.
export default function Shot({ src, alt, children }) {
	return (
		<figure className="shot">
			<img src={src} alt={alt} />
			<figcaption>{children}</figcaption>
		</figure>
	);
}
