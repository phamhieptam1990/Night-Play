/* Tiếng của bài 9: máy tiếng chung, bản phổ riêng ở cues.js. */
import { createAudio } from "../core/story-audio.js";
import { CUES } from "./cues.js";

export const { initAudio, cue, ping, stopCue, audioState } = createAudio(CUES);
