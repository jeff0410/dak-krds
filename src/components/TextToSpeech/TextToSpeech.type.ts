import type React from "react";

export type TextToSpeechSize = "xsmall" | "small" | "medium";

export type TextToSpeechProps = {
	targetSelector?: string;
	text?: string;
	lang?: string;
	rate?: number;
	size?: TextToSpeechSize;
	label?: string;
	playLabel?: string;
	pauseLabel?: string;
	stopLabel?: string;
	className?: string;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "lang">;
