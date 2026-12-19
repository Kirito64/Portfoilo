import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// Keep a single copy of the graphic so SVG marker IDs stay unique.
export default function IllustrationZoom({ children, label }) {
	const [height, setHeight] = useState(null);
	const dialog = useRef(null);
	const enlarged = height !== null;
	useLayoutEffect(() => {
		if (enlarged) dialog.current.showModal();
	}, [enlarged]);

	return (
		<>
			<button type="button" aria-haspopup="dialog"
				aria-label={label ?? "Enlarge " + (children.props.alt || children.props["aria-label"])}
				style={enlarged ? { height } : undefined}
				onClick={event => setHeight(event.currentTarget.offsetHeight)}>
				{!enlarged && children}
			</button>
			{enlarged && createPortal(
				<dialog ref={dialog} className="illustration" aria-label="Enlarged illustration"
					onClose={() => setHeight(null)} onClick={() => dialog.current.close()}>
					{children}
					<button type="button" aria-label="Close">×</button>
				</dialog>, document.body
			)}
		</>
	);
}
