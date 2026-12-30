import {
	defineComponent, h, mergeProps, useId, useModel, vModelText, withDirectives,
	type PropType,
} from "vue";
import input from "../../src/components/TextInput/TextInput.module.css";
import area from "../../src/components/TextArea/TextArea.module.css";
import select from "../../src/components/Select/Select.module.css";
import checkbox from "../../src/components/Checkbox/Checkbox.module.css";
import toggle from "../../src/components/Switch/Switch.module.css";
import radio from "../../src/components/RadioButton/RadioButton.module.css";

const fieldProps = {
	id: String,
	label: { type: String, required: true },
	disabled: Boolean,
} as const;

const textProps = { ...fieldProps, modelValue: { type: String, default: "" }, error: String };
const textEvents = { "update:modelValue": (_value: string) => true };

const textField = (tag: "input" | "textarea") => defineComponent({
	inheritAttrs: false,
	props: textProps,
	emits: textEvents,
	setup(props, { attrs }) {
		const autoId = useId();
		const model = useModel(props, "modelValue");
		const styles = tag === "input" ? input : area;
		return () => {
			const id = props.id ?? autoId;
			const field = h(tag, mergeProps({
				title: props.label,
				class: [
					styles[tag], props.disabled && styles[`${tag}Disabled`],
					props.error && styles.error,
				],
			}, attrs, {
				id, disabled: props.disabled,
				"aria-invalid": props.error ? true : attrs["aria-invalid"],
				"aria-describedby": [attrs["aria-describedby"], props.error && `${id}-error`].filter(Boolean).join(" ") || undefined,
				"onUpdate:modelValue": (value: string) => { model.value = String(value); },
			}));
			return h("div", { class: styles.wrapper }, [
				h("label", { for: id }, props.label),
				withDirectives(field, [[vModelText, model.value]]),
				props.error && h("span", { id: `${id}-error`, class: input.errorText, role: "alert" }, props.error),
			]);
		};
	},
});

export const TextInput = textField("input");
export const TextArea = textField("textarea");

export type SelectOption = { value: string; label: string; disabled?: boolean };

export const Select = defineComponent({
	inheritAttrs: false,
	props: {
		...fieldProps,
		modelValue: { type: String, default: "" },
		options: { type: Array as PropType<readonly SelectOption[]>, required: true },
	},
	emits: textEvents,
	setup(props, { attrs }) {
		const autoId = useId();
		const model = useModel(props, "modelValue");
		return () => {
			const id = props.id ?? autoId;
			return h("div", { class: select.selectContent }, [
				h("label", { for: id, class: select.label }, props.label),
				h("select", mergeProps({
					title: props.label, class: [select.selectBox, select.variantBox, select.sizeM],
				}, attrs, {
					id, disabled: props.disabled,
					onChange: (event: Event) => { model.value = (event.target as HTMLSelectElement).value; },
				}), props.options.map(({ value, label, disabled }) =>
					h("option", { key: value, value, disabled, selected: value === model.value }, label))),
			]);
		};
	},
});

const booleanField = (isSwitch: boolean) => defineComponent({
	inheritAttrs: false,
	props: { ...fieldProps, modelValue: Boolean },
	emits: { "update:modelValue": (_value: boolean) => true },
	setup(props, { attrs }) {
		const autoId = useId();
		const model = useModel(props, "modelValue");
		return () => {
			const id = props.id ?? autoId;
			const styles = isSwitch ? toggle : checkbox;
			return h("label", {
				for: id,
				class: [isSwitch ? toggle.switchContainer : checkbox.checkboxContainer, isSwitch && props.disabled && toggle.disabled],
			}, [
				h("input", mergeProps({
					title: props.label, class: isSwitch ? toggle.srOnly : checkbox.checkboxInput,
				}, attrs, {
					id, type: "checkbox", role: isSwitch ? "switch" : undefined,
					checked: model.value, disabled: props.disabled,
					onChange: (event: Event) => { model.value = (event.target as HTMLInputElement).checked; },
				})),
				isSwitch ? h("span", {
					class: toggle.switchTrack, style: { width: "32px", height: "20px" },
				}, [h("span", { class: toggle.switchThumb, style: { left: model.value ? "14px" : "2px", width: "16px", height: "16px" } })])
				: h("span", {
					"aria-hidden": true,
					class: [checkbox.checkboxBox, checkbox.checkbox_m, model.value ? checkbox.on : checkbox.off, props.disabled && checkbox.disabled],
				}, model.value ? "✓" : ""),
				h("span", { class: isSwitch ? styles.labelMarginLeft : styles.checkboxLabel }, props.label),
			]);
		};
	},
});

export const Checkbox = booleanField(false);
export const Switch = booleanField(true);

export const RadioButton = defineComponent({
	inheritAttrs: false,
	props: {
		...fieldProps,
		name: { type: String, required: true },
		value: { type: String, required: true },
		modelValue: String,
	},
	emits: textEvents,
	setup(props, { attrs, emit }) {
		const autoId = useId();
		return () => h("label", { class: radio.radioContainer, for: props.id ?? autoId }, [
			h("input", mergeProps({ title: props.label, style: { accentColor: "var(--krds-color-primary-50)" } }, attrs, {
				id: props.id ?? autoId, type: "radio", name: props.name, value: props.value,
				checked: props.modelValue === props.value, disabled: props.disabled,
				onChange: () => emit("update:modelValue", props.value),
			})),
			props.label,
		]);
	},
});

export type TextInputProps = InstanceType<typeof TextInput>["$props"];
export type TextAreaProps = InstanceType<typeof TextArea>["$props"];
export type CheckboxProps = InstanceType<typeof Checkbox>["$props"];
export type SwitchProps = InstanceType<typeof Switch>["$props"];
export type SelectProps = InstanceType<typeof Select>["$props"];
export type RadioButtonProps = InstanceType<typeof RadioButton>["$props"];
