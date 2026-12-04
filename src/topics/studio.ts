// The topics of /studio (one page each, /studio/<slug>): video and audio editing on the march/studio engine, march/vfx
// and march/afx: the editing timeline and video editor, effect chains, filtered video, the mixer, and music tools.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "media-timeline", title: "Zaman çizelgesi", name: "MediaTimeline", desc: "Çok izli düzenleme zaman çizelgesi: klipleri sürükle, kes, kırp, yapıştır; her düzenleme tek geri alma adımı.", group: "Düzenleme" },
  { slug: "video-viewer", title: "Program monitörü", name: "VideoViewer", desc: "Düzenleyicinin program monitörü: proje oynatma başında, sinematik sahnede, kılavuzlar, zaman kodu ve cam denetimlerle.", group: "Düzenleme" },
  { slug: "video-editor", title: "Video düzenleyici", name: "VideoEditor", desc: "Telefonda ve masaüstünde hızlı video düzenleyici: monitör, zaman çizelgesi, medya kutusu, metin, denetçi, efektler ve dışa aktarma.", group: "Düzenleme" },
  { slug: "effect-chain", title: "Efekt zinciri", name: "EffectChain", desc: "Ses efektleri ya da video süzgeçleri sırayla: sürükle, kapat, kuru/ıslak, hazır ayarlar, A/B.", group: "Efektler" },
  { slug: "effect-panel", title: "Efekt paneli", name: "EffectPanel", desc: "Bir efektin denetimleri tanımından kurulur: kaydırıcı, seçim, anahtar, renk; çift tıkla sıfırla.", group: "Efektler" },
  { slug: "video-fx", title: "Süzgeçli video", name: "VideoFx", desc: "Video ya da kamera, GPU'da canlı süzgeçler: önce/sonra, ışığa duyarlılık koruması.", group: "Video" },
  { slug: "mixer", title: "Karıştırıcı", name: "Mixer", desc: "Stüdyonun karıştırma masası: iz başına şerit, veri yolları ve ana çıkış; canlı ölçerler, her sürükleme tek geri alma adımı.", group: "Mikser" },
  { slug: "mixer-strip", title: "Mikser kanalı", name: "MixerStrip", desc: "Karıştırma masasının tek kanalı: LED ölçer, dB fader, pan, sessiz/solo/kayıt, gönderme ve araya ekleme yuvaları.", group: "Mikser" },
  { slug: "ambient-mixer", title: "Ortam sesi karıştırıcı", name: "AmbientMixer", desc: "Sakinleştirici ses manzarası: yağmur, orman, kafe, gürültüler; hazır karışımlar ve uyku zamanlayıcısı, hepsi kodla üretilir.", group: "Mikser" },
  { slug: "sound-pad", title: "Ses pedi", name: "SoundPad", desc: "Kodla üretilen kısa sesler için tasarım tahtası: pede bas, düğmelerle biçimlendir, dalgasını gör, WAV indir.", group: "Mikser" },
  { slug: "synth", title: "Sentezleyici", name: "Synth", desc: "Üç osilatör, filtre, sürüklenen zarflar, LFO ve hazır seslerle çalınabilir synth; ses düz JSON.", group: "Müzik araçları" },
  { slug: "piano-keys", title: "Piyano klavyesi", name: "PianoKeys", desc: "Gerçek oranlı çalınabilir klavye: basılan yerden hız, glissando, bilgisayar tuşları, işaretli notalar.", group: "Müzik araçları" },
  { slug: "sampler", title: "Ped örnekleyici", name: "Sampler", desc: "4×4 ped: kodla üretilen davul seti ya da kendi dosyan; kırp, kazanç, perde, döngü, susturma grubu.", group: "Müzik araçları" },
  { slug: "step-sequencer", title: "Adım sıralayıcı", name: "StepSequencer", desc: "Davul makinesi: satırlar, 8–32 adım, A–D desenleri, hız, olasılık ve tekrar; ses saatinde tam zamanında.", group: "Müzik araçları" },
  { slug: "metronome", title: "Metronom", name: "Metronome", desc: "Ses saatinde tempo: düğme ve vurarak tempo, 2/4'ten aksak 9/8'e ölçüler, alt bölümler, sarkaç, hız antrenörü.", group: "Müzik araçları" },
  { slug: "tuner", title: "Akort aleti", name: "Tuner", desc: "Mikrofonu ya da bir sesi dinleyen akort aleti: nota, sent sapması ibresi, strobe, gitar, bağlama, La4 referansı.", group: "Müzik araçları" },
  { slug: "granular-pad", title: "Taneli ped", name: "GranularPad", desc: "Bir sesi minik tanelerden bir buluta çevirir: XY ped konum ve yoğunluk, dondur, tane boyu, perde, parçacıklar.", group: "Müzik araçları" },
];
