import { defineComponent, h, mergeProps, useId, type PropType } from "vue";
import styles from "../../src/components/Button/Button.module.css";
import spinner from "../../src/components/Spinner/Spinner.module.css";

export const Spinner = defineComponent({
	props: {
		size: { type: String as PropType<"s" | "m" | "l">, default: "m" },
		label: { type: String, default: "로딩 중" },
	},
	setup(props) {
		return () => h("span", {
			class: [spinner.spinner, spinner[props.size]],
			role: "status",
			"aria-label": props.label,
		}, [
			h("svg", { class: spinner.svg, viewBox: "0 0 24 24", fill: "none", "aria-hidden": true }, [
				h("circle", { class: spinner.circle, cx: 12, cy: 12, r: 9, stroke: "#CDD1D5", "stroke-width": 2 }),
				h("path", { class: spinner.path, fill: "#256EF4", d: "M12 2a10 10 0 0110 10 10 10 0 01-5 8.66l-1-1.73a8 8 0 004-6.93 8 8 0 00-8-8V2z" }),
			]),
		]);
	},
});

type Variant = "primary" | "secondary" | "teriary" | "text" | "gray" | "danger"
	| "danger-secondary" | "black" | "success" | "success-secondary" | "warning"
	| "outline" | "transparent";

export const Button = defineComponent({
	inheritAttrs: false,
	props: {
		label: String,
		variant: { type: String as PropType<Variant>, default: "primary" },
		size: { type: String as PropType<"xs" | "s" | "m" | "l" | "xl">, default: "m" },
		disabled: Boolean,
		loading: Boolean,
		loadingText: String,
		width: { type: String, default: "100%" },
		rounded: { type: String, default: "6px" },
	},
	emits: { click: (_event: MouseEvent) => true },
	setup(props, { slots, attrs, emit }) {
		const id = useId();
		return () => {
			const disabled = props.disabled || props.loading;
			return h("button", mergeProps({
				id, title: props.label,
				class: [styles.button, styles[props.variant], styles[props.size], disabled && styles.disabled],
				style: { width: props.width, borderRadius: props.rounded },
			}, attrs, {
				type: "button", disabled, "aria-busy": props.loading,
				onClick: (event: MouseEvent) => {
					if (!disabled) emit("click", event);
				},
			}), [
				props.loading ? h(Spinner, { size: "s" }) : slots.icon?.(),
				h("span", { class: styles.content }, (props.loading && props.loadingText) || slots.default?.() || props.label),
			]);
		};
	},
});

export type ButtonProps = InstanceType<typeof Button>["$props"];
export type SpinnerProps = InstanceType<typeof Spinner>["$props"];
