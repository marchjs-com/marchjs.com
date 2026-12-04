import { definePlayground } from "../../spec.ts";
import type { Video360Values } from "./demo.tsx";

const off = (key: keyof Video360Values & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of Video360
export default definePlayground<Video360Values>({
  options: [
    { key: "source", label: "Kaynak (src / image)", default: "image", kind: "segmented", options: [{ value: "image", label: "görsel" }, { value: "video", label: "video" }],
      toCode: { image: { image: '"/media/dusk.jpg"' }, video: { src: '"/media/hadi-waves.webm"' } }, toProps: (v) => (v === "video" ? { src: "/media/hadi-waves.webm" } : { image: "/media/dusk.jpg" }) },
    { key: "autoRotate", label: "Kendiliğinden dönüş (autoRotate, °/sn)", default: 6, min: 0, max: 30, step: 1, toCode: (v) => `{${v}}` },
    { key: "fov", label: "Görüş açısı (fov)", default: 75, min: 30, max: 110, step: 5, unit: "°", toCode: (v) => (v === 75 ? null : `{${v}}`) },
    off("controls", "Denetimler (controls)"),
    off("compass", "Pusula (compass)"),
    off("keyboard", "Klavye (keyboard)"),
    off("gyro", "Cihazla bak (gyro)"),
    { key: "motion", label: "Yumuşak hareket (motion)", default: true, toCode: { true: null, false: "{false}" }, toProp: (v) => (v ? undefined : false) },
  ],
});
