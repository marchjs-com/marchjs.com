import { definePlayground } from "../../spec.ts";

interface Values { look: string; animation: string; breaks: string; translation: boolean; romanization: boolean; size: string; contrast: boolean; motion: boolean; plain: boolean; duet: boolean; beat: boolean }

// MarchIDE's raw LyricsView needs lyrics to draw: the first lines of the card's song as LRC (the card itself uses its track)
const SAMPLE = "[00:01.00]F: Gece mavi, şehir susar\n[00:05.00]M: Pencerede bir ışık yanar\n[00:09.00]F: Sen bir şarkı söyle bana\n[00:13.00]M: Ben eşlik ederim yavaşça";
const motionOn = (v: Values) => v.motion && !v.plain;

export default definePlayground<Values>({
  code: { props: { track: "{track}", time: "{$t}", onSeek: "{(s) => ($t = s)}" } },
  options: [
    { key: "look", label: "Görünüm (look)", default: "stage", options: [{ value: "stage", label: "sahne" }, { value: "scroll", label: "renkli blok" }, { value: "single", label: "tek satır" }, { value: "strip", label: "şerit" }],
      toCode: { stage: null }, toProps: (x) => ({ look: x, text: SAMPLE }) },
    { key: "animation", label: "Animasyon (animation)", default: "fill", visibleWhen: motionOn,
      options: [{ value: "fill", label: "karaoke dolgu" }, { value: "fill-up", label: "aşağıdan dolgu" }, { value: "gradient", label: "renk geçişli dolgu" }, { value: "ball", label: "zıplayan top" },
        { value: "glow", label: "parıltı" }, { value: "grow", label: "büyüme" }, { value: "blur", label: "bulanıktan" }, { value: "rise", label: "yükselme" }, { value: "drum", label: "3B çark" },
        { value: "typewriter", label: "daktilo" }, { value: "scramble", label: "karışık harf" }, { value: "wave", label: "dalga" }, { value: "none", label: "yok" }],
      toCode: { fill: null } },
    { key: "breaks", label: "Enstrümantal ara (breaks)", default: "notes", options: [{ value: "notes", label: "♪ notalar" }, { value: "countdown", label: "geri sayım" }, { value: "off", label: "yok" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { notes: null, off: "{false}" } },
    { key: "translation", label: "Çeviri satırı (translation)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "romanization", label: "Okunuş satırı (romanization)", default: false, toCode: { true: "", false: null } },
    { key: "duet", label: "Düet renkleri ve yanları (speakers)", default: true, prop: "speakers",
      toProp: (v) => (v ? { F: { color: "brand-pink" }, M: { color: "brand-blue", side: "end" } } : undefined),
      toCode: { true: '{{ F: { color: "brand-pink" }, M: { color: "brand-blue", side: "end" } }}', false: null } },
    { key: "size", label: "Yazı boyutu (size)", default: "md", options: ["sm", "md", "lg", "xl"], toCode: { md: null } },
    { key: "beat", label: "Vuruşla nabız (beat)", default: false, visibleWhen: motionOn, toProp: (v) => (v ? () => 0.6 : undefined), toCode: { true: "{() => $level}", false: null } },
    { key: "contrast", label: "Yüksek karşıtlık (contrast)", default: false, toCode: { true: "", false: null } },
    { key: "motion", label: "Hareket (motion)", default: true, visibleWhen: (v) => !v.plain, toCode: { true: null, false: "{false}" } },
    { key: "plain", label: "Sade liste (plain)", default: false, toCode: { true: "", false: null } },
  ],
});
