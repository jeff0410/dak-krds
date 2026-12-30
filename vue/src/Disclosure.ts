import { defineComponent, h, useId, useModel } from "vue";
import styles from "../../src/components/Disclosure/Disclosure.module.css";

export const Disclosure = defineComponent({
	props: {
		title: { type: String, required: true },
		open: Boolean,
	},
	emits: { "update:open": (_value: boolean) => true },
	setup(props, { slots }) {
		const id = useId();
		const open = useModel(props, "open");
		return () => h("div", { class: styles.disclosure }, [
			h("button", {
				type: "button", class: styles.trigger, "aria-expanded": open.value,
				"aria-controls": id, onClick: () => { open.value = !open.value; },
			}, [
				h("span", { class: styles.chevron, "aria-hidden": true }),
				h("span", { class: styles.title }, props.title),
			]),
			h("div", { id, class: styles.panel, hidden: !open.value }, slots.default?.()),
		]);
	},
});

export type DisclosureProps = InstanceType<typeof Disclosure>["$props"];
