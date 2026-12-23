import {
	useCallback,
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import styles from "./Tooltip.module.css";
import type { TooltipProps } from "./Tooltip.type";

function kebabToPascal(str: string) {
	return str
		.split("-")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join("");
}

const VIEWPORT_MARGIN = 8;
const ARROW_INSET = 12;

const FOCUSABLE = [
	"a[href]",
	"button:not([disabled])",
	"input:not([disabled])",
	"select:not([disabled])",
	"textarea:not([disabled])",
	"summary",
	"[tabindex]:not([tabindex='-1'])",
].join(",");

export function Tooltip({
	content,
	children,
	placement = "bottom-left",
	className,
	showShadow = true,
}: TooltipProps) {
	const [visible, setVisible] = useState(false);
	const [needsFocusTarget, setNeedsFocusTarget] = useState(false);
	const [sideOverflows, setSideOverflows] = useState(false);
	const triggerRef = useRef<HTMLDivElement>(null);
	const boxRef = useRef<HTMLDivElement>(null);
	const arrowRef = useRef<HTMLSpanElement>(null);
	const tooltipId = useId();

	// 안에 초점을 받는 요소가 이미 있으면 감싸는 쪽은 탭 순서에서 빠진다.
	// 없을 때만 대신 초점을 받아야 키보드로도 툴팁을 열 수 있다.
	useEffect(() => {
		const trigger = triggerRef.current;
		if (!trigger) return;
		setNeedsFocusTarget(!trigger.querySelector(FOCUSABLE));
	}, []);

	const isSide = placement.startsWith("left") || placement.startsWith("right");
	const fittedPlacement = isSide && sideOverflows ? "bottom-center" : placement;

	const hide = useCallback(() => {
		setVisible(false);
		setSideOverflows(false);
	}, []);

	useLayoutEffect(() => {
		const box = boxRef.current;
		const arrow = arrowRef.current;
		if (!visible || !box || !arrow) return;

		box.style.translate = "";
		arrow.style.translate = "";
		const { left, right } = box.getBoundingClientRect();
		const maxRight = document.documentElement.clientWidth - VIEWPORT_MARGIN;
		const overflows = left < VIEWPORT_MARGIN || right > maxRight;

		if (isSide && !sideOverflows) {
			setSideOverflows(overflows);
			return;
		}
		if (!overflows) return;

		const shift =
			left < VIEWPORT_MARGIN ? VIEWPORT_MARGIN - left : maxRight - right;
		box.style.translate = `${shift}px`;
		const arrowBox = arrow.getBoundingClientRect();
		const arrowLeft = Math.min(
			Math.max(arrowBox.left - shift, left + shift + ARROW_INSET),
			right + shift - ARROW_INSET - arrowBox.width,
		);
		arrow.style.translate = `${arrowLeft - arrowBox.left}px`;
	}, [visible, content, isSide, sideOverflows]);

	useEffect(() => {
		if (!visible) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") hide();
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [visible, hide]);

	const tooltipClass = styles[`tooltipBox${kebabToPascal(fittedPlacement)}`] || "";
	const arrowClass = styles[`arrow${kebabToPascal(fittedPlacement)}`] || "";
	const shadowClass = showShadow ? styles.shadow : "";

	return (
		<div
			className={styles.tooltipWrap}
			onMouseEnter={() => setVisible(true)}
			onMouseLeave={hide}
			onFocus={() => setVisible(true)}
			onBlur={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget)) hide();
			}}
		>
			<div
				ref={triggerRef}
				className={styles.trigger}
				aria-describedby={visible ? tooltipId : undefined}
				tabIndex={needsFocusTarget ? 0 : undefined}
			>
				{children}
			</div>
			{visible && (
				<div
					ref={boxRef}
					id={tooltipId}
					role="tooltip"
					className={`${styles.tooltipBox} ${tooltipClass} ${shadowClass} ${className || ""}`}
				>
					<span ref={arrowRef} className={`${styles.arrow} ${arrowClass}`} />
					<div className={styles.tooltipContent}>{content}</div>
				</div>
			)}
		</div>
	);
}
