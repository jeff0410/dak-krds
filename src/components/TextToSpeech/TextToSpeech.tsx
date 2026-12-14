import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { VisuallyHidden } from "../VisuallyHidden";
import styles from "./TextToSpeech.module.css";
import type { TextToSpeechProps } from "./TextToSpeech.type";

const getSynthesis = () =>
	typeof window !== "undefined" && "speechSynthesis" in window
		? window.speechSynthesis
		: null;

const ICON_PATHS = {
	volume:
		"M13.9805 3.12958C14.5004 2.79015 15.1904 3.16017 15.1904 3.77997V20.2995C15.1904 20.9194 14.5004 21.2896 13.9805 20.9499L7.44043 16.6804C7.03045 16.4104 6.56005 16.2702 6.08008 16.2702H2.75977C2.34003 16.2701 2.00025 15.9301 2 15.5104V8.57001C2 8.15009 2.33987 7.81037 2.75977 7.81024H6.08008C6.56005 7.81023 7.04045 7.67007 7.44043 7.40009L13.9805 3.12958ZM19.0703 7.08954C19.3503 6.80999 19.7897 6.8203 20.0596 7.11005C21.1996 8.34004 21.9102 10.0699 21.9102 11.9899C21.9102 13.9099 21.1996 15.6298 20.0596 16.8698C19.7897 17.1596 19.3503 17.1699 19.0703 16.8903C18.7903 16.6103 18.7698 16.1395 19.0498 15.8395C19.9397 14.8795 20.5 13.5098 20.5 11.9899C20.5 10.47 19.9397 9.11031 19.0498 8.14032C18.7798 7.85032 18.7903 7.36954 19.0703 7.08954ZM16.8242 8.82587C17.1543 8.52039 17.6705 8.56159 17.9395 8.91962C18.6095 9.81962 19 10.8602 19 11.9802C19 13.1 18.62 14.1399 17.9502 15.0397C17.6802 15.3997 17.1501 15.4496 16.8301 15.1296C16.5502 14.8596 16.52 14.43 16.75 14.11C17.2199 13.4702 17.4901 12.7502 17.4902 11.9704C17.4902 11.1904 17.22 10.4698 16.75 9.82977C16.5217 9.522 16.5498 9.08653 16.8242 8.82587ZM16.8301 8.82001L16.8203 8.82977V8.82001H16.8301Z",
	play: "M7.64955 4.08082C7.92463 3.94681 8.25205 3.98143 8.49301 4.17001L17.693 11.3702C17.8868 11.5218 18 11.7542 18 12.0002C17.9999 12.2462 17.8867 12.4786 17.693 12.6302L8.493 19.8302C8.25204 20.0188 7.92462 20.0534 7.64955 19.9194C7.37448 19.7854 7.19995 19.5062 7.19995 19.2002V4.80001C7.19995 4.49402 7.37448 4.21484 7.64955 4.08082Z",
	pause:
		"M7.79922 4.8C7.79922 4.35817 7.44105 4 6.99922 4C6.55739 4 6.19922 4.35817 6.19922 4.8V19.2002C6.19922 19.642 6.55739 20.0002 6.99922 20.0002C7.44105 20.0002 7.79922 19.642 7.79922 19.2002V4.8ZM17.7992 4.8C17.7992 4.35817 17.441 4 16.9992 4C16.5574 4 16.1992 4.35817 16.1992 4.8V19.2002C16.1992 19.642 16.5574 20.0002 16.9992 20.0002C17.441 20.0002 17.7992 19.642 17.7992 19.2002V4.8Z",
	stop: "M6 5h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z",
};

function TtsIcon({ name }: { name: keyof typeof ICON_PATHS }) {
	return (
		<span className={styles.icon} aria-hidden="true">
			<svg viewBox="0 0 24 24">
				<path fillRule="evenodd" clipRule="evenodd" d={ICON_PATHS[name]} />
			</svg>
		</span>
	);
}

const subscribeToNothing = () => () => {};

export function TextToSpeech({
	targetSelector,
	text,
	lang = "ko-KR",
	rate = 1,
	size = "medium",
	label = "음성으로 듣기",
	playLabel = "재생",
	pauseLabel = "일시정지",
	stopLabel = "정지",
	className = "",
	...props
}: TextToSpeechProps) {
	const [isSpeaking, setIsSpeaking] = useState(false);
	const [isPaused, setIsPaused] = useState(false);
	const isSupported = useSyncExternalStore(
		subscribeToNothing,
		() => Boolean(getSynthesis()),
		() => false,
	);

	useEffect(() => () => getSynthesis()?.cancel(), []);

	const resolveText = useCallback(() => {
		if (text) return text;
		if (!targetSelector) return "";
		return document.querySelector(targetSelector)?.textContent?.trim() ?? "";
	}, [text, targetSelector]);

	const play = () => {
		const synthesis = getSynthesis();
		if (!synthesis) return;

		if (isPaused) {
			synthesis.resume();
			setIsPaused(false);
			return;
		}

		const content = resolveText();
		if (!content) return;

		synthesis.cancel();
		const utterance = new SpeechSynthesisUtterance(content);
		utterance.lang = lang;
		utterance.rate = rate;
		utterance.onend = () => {
			setIsSpeaking(false);
			setIsPaused(false);
		};
		synthesis.speak(utterance);
		setIsSpeaking(true);
	};

	const pause = () => {
		getSynthesis()?.pause();
		setIsPaused(true);
	};

	const stop = () => {
		getSynthesis()?.cancel();
		setIsSpeaking(false);
		setIsPaused(false);
	};

	if (!isSupported) return null;

	const isPlaying = isSpeaking && !isPaused;
	const sizeClass = size === "medium" ? "" : styles[size];

	return (
		<div
			className={`${styles.textToSpeech} ${sizeClass} ${className}`.trim()}
			{...props}
		>
			<button
				type="button"
				className={`${styles.button} ${isPlaying ? styles.playing : ""}`.trim()}
				onClick={isPlaying ? pause : play}
			>
				<TtsIcon name={isPlaying ? "pause" : isPaused ? "play" : "volume"} />
				{isPlaying ? pauseLabel : isPaused ? playLabel : label}
			</button>
			{isSpeaking && (
				<button type="button" className={styles.button} onClick={stop}>
					<TtsIcon name="stop" />
					{stopLabel}
				</button>
			)}
			<VisuallyHidden as="span" aria-live="polite">
				{isSpeaking ? (isPaused ? "일시정지됨" : "음성 재생 중") : ""}
			</VisuallyHidden>
		</div>
	);
}
