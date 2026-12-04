// The topics of /capture (one page each, /capture/<slug>): the camera, screen recording and live broadcast components
// on march/capture: the full apps (camera, story camera, photo booth, screen recorder, broadcast studio, teleprompter)
// and the viewfinder parts they are built from.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "camera", title: "Kamera", name: "Camera", desc: "Telefon kamerası gibi: fotoğraf, video, portre, seri, zamanlayıcı, QR ve belge kipleri; görünümler, yakınlaştırma, dokunarak odak.", group: "Kamera ve yayın" },
  { slug: "story-camera", title: "Hikâye kamerası", name: "StoryCamera", desc: "Dikey 9:16 kamera: fotoğraf için dokun, video için basılı tut, kaydırarak süzgeç, müzik ve gözden geçirme.", group: "Kamera ve yayın" },
  { slug: "photo-booth", title: "Fotoğraf kabini", name: "PhotoBooth", desc: "Etkinlik kabini: tek basışla geri sayımlı fotoğraflar, şerit ya da polaroid baskı, çerçeve ve paylaşım.", group: "Kamera ve yayın" },
  { slug: "screen-recorder", title: "Ekran kaydedici", name: "ScreenRecorder", desc: "Ekranı köşedeki kamera balonu ve sesinle kaydet: 3-2-1, duraklat, sustur, sonra izle ve indir.", group: "Kamera ve yayın" },
  { slug: "broadcast-studio", title: "Yayın stüdyosu", name: "BroadcastStudio", desc: "Canlı yayın masası: sahneler, önizleme ve program, geçişler, alt bant, kayan yazı, kayıt ve yayına geç.", group: "Kamera ve yayın" },
  { slug: "teleprompter", title: "Okuma ekranı", name: "Teleprompter", desc: "Okuma çizgisinin önünden kendiliğinden kayan metin: sahne notları, hız, yazı boyutu ve aynalama.", group: "Kamera ve yayın" },
  { slug: "capture-button", title: "Deklanşör", name: "CaptureButton", desc: "Fotoğraf, video, basılı tut ve seri kipleri; kayıtta kareye dönen disk ve dolan halka.", group: "Vizör parçaları" },
  { slug: "countdown-overlay", title: "Geri sayım", name: "CountdownOverlay", desc: "Vizör üstünde büyük, hareketli 3-2-1: halka, flaş ve kendi metin animasyonun.", group: "Vizör parçaları" },
  { slug: "focus-reticle", title: "Odak karesi", name: "FocusReticle", desc: "Dokunulan yere inen odak karesi, pozlama kaydırıcısı ve AE/AF kilidi.", group: "Vizör parçaları" },
  { slug: "level-indicator", title: "Su terazisi", name: "LevelIndicator", desc: "Eğimle dönen ufuk çizgisi; düzleşince parlar, cihazın algılayıcılarını da okur.", group: "Vizör parçaları" },
  { slug: "mode-dial", title: "Kip kadranı", name: "ModeDial", desc: "FOTOĞRAF · VİDEO · PORTRE: etkin kipi ortaya kaydıran etiket sırası, dokun, kaydır ya da oklar.", group: "Vizör parçaları" },
  { slug: "viewfinder-grid", title: "Vizör ızgarası", name: "ViewfinderGrid", desc: "Üçler kuralı, altın oran, kare, artı ve köşegen kılavuzları; türler arasında solar.", group: "Vizör parçaları" },
  { slug: "zoom-control", title: "Yakınlaştırma", name: "ZoomControl", desc: "Yakınlaştırma hapları; basılı tutup sürükleyince ince ayar kadranı, iki parmakla sıkıştırma.", group: "Vizör parçaları" },
];
