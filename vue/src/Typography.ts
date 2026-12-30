import { defineComponent, h, type PropType } from "vue";
import body from "../../src/components/Body/Body.module.css";
import heading from "../../src/components/Heading/Heading.module.css";
import label from "../../src/components/Label/Label.module.css";
import badge from "../../src/components/Badge/Badge.module.css";
import hidden from "../../src/components/VisuallyHidden/VisuallyHidden.module.css";

export const Heading = defineComponent({
	props: {
		size: { type: Number as PropType<1 | 2 | 3 | 4 | 5>, default: 1 },
		color: String,
	},
	setup(props, { slots }) {
		return () => h(`h${props.size}`, {
			class: [heading.heading, heading[`h${props.size}`]],
			style: { color: props.color },
		}, slots.default?.());
	},
});

export const Body = defineComponent({
	props: {
		size: { type: Number as PropType<1 | 2>, default: 1 },
		weight: { type: String as PropType<"regular" | "semibold" | "bold">, default: "regular" },
		color: String,
	},
	setup(props, { slots }) {
		return () => h("p", {
			class: [body.body, body[`size_${props.size}`], body[`weight_${props.weight}`]],
			style: { color: props.color },
		}, slots.default?.());
	},
});

export const Label = defineComponent({
	props: {
		size: { type: String as PropType<"xs" | "s" | "m" | "l">, default: "m" },
		weight: { type: String as PropType<"regular" | "bold">, default: "regular" },
	},
	setup(props, { slots }) {
		return () => h("label", {
			class: [label.label, label[`size_${props.size}`], label[`weight_${props.weight}`]],
		}, slots.default?.());
	},
});

const appearances = { stroke: "Stroke", "fill-strong": "FillStrong", "fill-soft": "FillSoft" };
type Variant = "default" | "primary" | "secondary" | "information" | "success"
	| "warning" | "point" | "danger" | "error";

export const Badge = defineComponent({
	props: {
		label: String,
		variant: { type: String as PropType<Variant>, default: "default" },
		appearance: { type: String as PropType<keyof typeof appearances>, default: "fill-strong" },
	},
	setup(props, { slots }) {
		return () => h("output", {
			class: [badge.badge, badge.normalWeight, badge[props.variant + appearances[props.appearance]]],
			style: { borderRadius: "4px" },
		}, slots.default?.() ?? props.label);
	},
});

export const VisuallyHidden = defineComponent({
	props: { focusable: Boolean },
	setup(props, { slots }) {
		return () => h("span", { class: [hidden.visuallyHidden, props.focusable && hidden.focusable] }, slots.default?.());
	},
});

export type HeadingProps = InstanceType<typeof Heading>["$props"];
export type BodyProps = InstanceType<typeof Body>["$props"];
export type LabelProps = InstanceType<typeof Label>["$props"];
export type BadgeProps = InstanceType<typeof Badge>["$props"];
export type VisuallyHiddenProps = InstanceType<typeof VisuallyHidden>["$props"];
