// Studio: video and audio editing, the mixer and music tools on march/studio, march/vfx (GPU video filters) and march/afx (Web Audio effects): one MarchIDE
// page per component (src/topics/studio.ts); each draw function shows the component's card
// (src/catalog/studio/<name>/: demo.tsx, playground.ts). The demos play sounds and scenes made in code (no files).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/studio.ts";

export default function StudioPage(props: { params?: { rest?: string } }) {
  // the studio components are their own entries (march/studio, outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "media-timeline": () => <ComponentDemo folder="studio/media-timeline" title="MediaTimeline: çok izli zaman çizelgesi" desc="Bir klibi sürükleyip mıknatısla kenara yapıştırın, B ile bıçağı seçip tıklayarak kesin, Ctrl+Z ile geri alın. Oynat'a basınca oynatma başı ilerler; Araç, Yakınlaştırma ve parça seçenekleri çizelgeyi hemen değiştirir."
      view={lazy(() => import("../catalog/studio/media-timeline/demo.tsx"), { placeholder: "card" })} />,
    "video-viewer": () => <ComponentDemo folder="studio/video-viewer" title="VideoViewer: program monitörü" desc="Oynat'a basın ya da monitöre odaklanıp Boşluk, J / K / L ve ok tuşlarıyla kare kare gezin. Klip efekti, sahne oranı ve kılavuz seçenekleri resmi hemen değiştirir."
      view={lazy(() => import("../catalog/studio/video-viewer/demo.tsx"), { placeholder: "card" })} />,
    "video-editor": () => <ComponentDemo folder="studio/video-editor" title="VideoEditor: hızlı video düzenleyici" desc="Medya kutusundan bir kutucuğa basın ya da onu bir şeride sürükleyin, Metin panelinden bir başlık ekleyin, bir klibi seçip Denetçi ve Efektler'de değiştirin. 9:16 düğmesi tuvali dikey yapar; Dışa aktar penceresini açar."
      view={lazy(() => import("../catalog/studio/video-editor/demo.tsx"), { placeholder: "card" })} />,
    "mixer": () => <ComponentDemo folder="studio/mixer" title="Mixer: stüdyonun karıştırma masası" desc="Çal'a basın: davul, melodi, vokal ve pad izleri döngüde çalar, LED ölçerler canlı oynar. Faderi, panı ve gönderme düğmelerini sürükleyin; sürüklerken duyulur, bırakınca tek geri alma adımı olur (Geri al). Boş araya ekleme yuvasına basınca kompresör eklenir, dolu yuvaya basınca kaldırılır; Ctrl + ok tuşları komşu şeridin aynı denetimine atlar."
      view={lazy(() => import("../catalog/studio/mixer/demo.tsx"), { placeholder: "card" })} />,
    "mixer-strip": () => <ComponentDemo folder="studio/mixer-strip" title="MixerStrip: bir mikser kanalı" desc="Çal'a basın ve faderi sürükleyin: ölçer ve tepe göstergesi sesi izler, çift tıklama faderi 0 dB'e döndürür. Sessiz / solo / kayıt düğmeleri tek Tab durağıdır, oklarla gezilir; pan ve gönderme düğmeleri sürüklenir. Yanındaki ana şeritte sınırlayıcı anahtarı var."
      view={lazy(() => import("../catalog/studio/mixer-strip/demo.tsx"), { placeholder: "card" })} />,
    "ambient-mixer": () => <ComponentDemo folder="studio/ambient-mixer" title="AmbientMixer: ortam sesi karıştırıcı" desc="Bir kutucuğa basın: yağmur, orman, kafe ya da gürültü tarayıcıda üretilip çalar, çizimi kıpırdar. Hazır karışımlardan birini seçin, her katmanın sesini ayarlayın; uyku zamanlayıcısı sonda sesi yavaşça kısar. Binaural odak vuruşları için kulaklık takın."
      view={lazy(() => import("../catalog/studio/ambient-mixer/demo.tsx"), { placeholder: "card" })} />,
    "sound-pad": () => <ComponentDemo folder="studio/sound-pad" title="SoundPad: ses tasarım pedi" desc="Bir pede basın: ses kodla üretilip çalar, dalga biçimi görünür. Düğmelerle uzunluğu, perdeyi, parlaklığı ve gücü değiştirin; WAV indir sesi dosya olarak verir. Arayüz sesleri anahtarı March'ın arayüz ses setini tüm uygulamada açar."
      view={lazy(() => import("../catalog/studio/sound-pad/demo.tsx"), { placeholder: "card" })} />,
    "synth": () => <ComponentDemo folder="studio/synth" title="Synth: çalınabilir ses tasarımcısı" desc="Bir hazır ses seçin ve alttaki tuşlara basın (ya da odaktayken A W S E D…): ses ilk basışta başlar. Düğmeleri çevirin, zarf tutamaklarını sürükleyin; alttaki satır yamanın JSON'unu okur."
      view={lazy(() => import("../catalog/studio/synth/demo.tsx"), { placeholder: "card" })} />,
    "piano-keys": () => <ComponentDemo folder="studio/piano-keys" title="PianoKeys: çalınabilir klavye" desc="Tuşlara basın ya da üzerlerinde sürükleyin: ön kenara yakın basmak daha yüksek çalar. Odaktayken A W S E D… çalar, Z / X oktav değiştirir, Boşluk sürdürür; gam ya da akor işaretleyin."
      view={lazy(() => import("../catalog/studio/piano-keys/demo.tsx"), { placeholder: "card" })} />,
    "sampler": () => <ComponentDemo folder="studio/sampler" title="Sampler: 4×4 ped örnekleyici" desc="Pedlere vurun ya da 1–4 / Q–R / A–F / Z–V tuşlarına basın; set kodla üretilir, ses ilk vuruşta başlar. Seçili pedi alttan kırpın, kazancını ve perdesini değiştirin; pede bir ses dosyası bırakın ya da klavye kipinde kromatik çalın."
      view={lazy(() => import("../catalog/studio/sampler/demo.tsx"), { placeholder: "card" })} />,
    "step-sequencer": () => <ComponentDemo folder="studio/step-sequencer" title="StepSequencer: adım sıralayıcı" desc="Çal'a basın ve adımlara tıklayın ya da sürükleyerek boyayın; Shift+Enter vurgu yapar. Hazır desenlerden Halay, Çiftetelli ya da Aksak 9/8'i deneyin; şeritlerde hız, olasılık ve tekrar çizilir."
      view={lazy(() => import("../catalog/studio/step-sequencer/demo.tsx"), { placeholder: "card" })} />,
    "metronome": () => <ComponentDemo folder="studio/metronome" title="Metronome: ses saatinde tempo" desc="Başlat'a basın; ölçüyü 9/8 yapıp aksak vurguları duyun, alt bölümü üçleme yapın. Hız antrenörünü açın: her iki ölçüde tempo 5 artar; Vur ile tempoyu elle verin."
      view={lazy(() => import("../catalog/studio/metronome/demo.tsx"), { placeholder: "card" })} />,
    "tuner": () => <ComponentDemo folder="studio/tuner" title="Tuner: nota, sent ve strobe" desc="Mikrofon gerekmez: sayfaya tıklayın, test tonu dinlenir ve tele kayarak akort olur. Sapmayı kaydırın, enstrümanı bağlama yapın ya da kaynağı mikrofona çevirip kendi telinizi çalın."
      view={lazy(() => import("../catalog/studio/tuner/demo.tsx"), { placeholder: "card" })} />,
    "granular-pad": () => <ComponentDemo folder="studio/granular-pad" title="GranularPad: sesten tane bulutu" desc="Çal'a basıp pedi sürükleyin: yatayda sesin neresi, dikeyde saniyede kaç tane. Kaynağı melodiye çevirin, perdeyi bir oktav düşürüp dondurun; ok tuşları da pedi gezdirir."
      view={lazy(() => import("../catalog/studio/granular-pad/demo.tsx"), { placeholder: "card" })} />,
    "effect-chain": () => <ComponentDemo folder="studio/effect-chain" title="EffectChain: efekt zinciri" desc="Çal'a basın ve satırları değiştirin: tutamaktan sürükleyerek sıralayın, anahtarla kapatın, kuru/ıslak kaydırıcısıyla karıştırın; satırın adına tıklayınca paneli açılır. Ekle menüsü efektleri ailelerine göre listeler; hazır ayarlar menüsü ses zincirlerini uygular ve kendi zincirinizi kaydeder; A / B iki sürümü karşılaştırır. Video seçeneğinde aynı raf süzgeçli videoyu düzenler."
      view={lazy(() => import("../catalog/studio/effect-chain/demo.tsx"), { placeholder: "card" })} />,
    "effect-panel": () => <ComponentDemo folder="studio/effect-panel" title="EffectPanel: bir efektin denetimleri" desc="Efekti seçin: kaydırıcılar, seçimler, anahtarlar ve renkler tanımından kurulur, değer birimiyle yazılır. Varsayılandan ayrılan parametrenin yanında bir nokta yanar; satıra çift tıklamak (ya da Hepsini sıfırla) onu kayarak varsayılana döndürür. Ses efektleri çalarken, video süzgeçleri önce/sonra bölmesinde görülür."
      view={lazy(() => import("../catalog/studio/effect-panel/demo.tsx"), { placeholder: "card" })} />,
    "video-fx": () => <ComponentDemo folder="studio/video-fx" title="VideoFx: GPU'da süzgeçli video" desc="Bir görünüm seçin; ortadaki tutamağı sürükleyerek önce ve sonrayı karşılaştırın. Stroboskop yanıp söner: koruma açıkken bir uyarı belirir ve süzgeç yumuşatılır (WCAG 2.3.1); azaltılmış hareket de yanıp sönen süzgeçleri her zaman yumuşatır. Kaynak, sitenin kendi videosu ya da kodla çizilen bir sahnedir."
      view={lazy(() => import("../catalog/studio/video-fx/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/studio" topics={TOPICS} kicker="Bileşenler" title="Stüdyo" lead="Video ve ses düzenleme, mikser ve müzik araçları: çok izli zaman çizelgesi ve hızlı video düzenleyici, ses efektleri ve video süzgeçlerinden zincirler, GPU'da canlı süzgeçli video, karıştırma masası, synth, örnekleyici, davul makinesi, metronom ve akort aleti. Proje ve zincir düz JSON'dur: kaydedilir, paylaşılır, geri alınır. Her efekt ve motor parçası kendi modülüdür, sayfa yalnız kullandığını yükler; sesler ve sahneler kodla üretilir. Klavye, ekran okuyucu, azaltılmış hareket ve ışığa duyarlılık koruması dahil." render={RENDER} params={props.params} />
}
