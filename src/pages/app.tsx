// App and assistant: app states (offline, errors, updates, quotas), the AI assistant's UI and the accessibility panel
// and pickers on march/app: one MarchIDE page per component (src/topics/app.ts); each draw function shows the
// component's card (src/catalog/app/<name>/).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/app.ts";

export default function AppPage(props: { params?: { rest?: string } }) {
  // the app components are their own entries (march/app, outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "offline-band": () => <ComponentDemo folder="app/offline-band" title="OfflineBand: bağlantısız not uygulaması" desc="'Çevrimdışı ol' ile şerit gelir, eklediğiniz notlar sıraya girer; 'Yeniden bağlan' ile 'yeniden çevrimiçi' olup gider."
      view={lazy(() => import("../catalog/app/offline-band/demo.tsx"), { placeholder: "card" })} />,
    "error-page": () => <ComponentDemo folder="app/error-page" title="ErrorPage: beş durum, beş çizim" desc="Durumu değiştirin: 404'te arama, 500'de ayrıntılar ve istek kimliği, bakımda geri sayım."
      view={lazy(() => import("../catalog/app/error-page/demo.tsx"), { placeholder: "card" })} />,
    "update-prompt": () => <ComponentDemo folder="app/update-prompt" title="UpdatePrompt: yeni sürüm hazır" desc="'Yeni sürüm' indirmeyi başlatır; bitince istem gelir. 'Sonra' onu bir süre kaldırır."
      view={lazy(() => import("../catalog/app/update-prompt/demo.tsx"), { placeholder: "card" })} />,
    "usage-meter": () => <ComponentDemo folder="app/usage-meter" title="UsageMeter: fotoğraf uygulamasının planı" desc="'Fotoğraf yükle' ile çubuklar kayar, eşikleri geçince renk ve rozet değişir."
      view={lazy(() => import("../catalog/app/usage-meter/demo.tsx"), { placeholder: "card" })} />,
    "ai-chat": () => <ComponentDemo folder="app/ai-chat" title="AiChat: gezi asistanı Rota" desc="Bir öneri seçin ya da yazın: yanıt kelime kelime akar, araç kartı döner, kaynaklar parlar. Model yok, yerel bir demo akışı."
      view={lazy(() => import("../catalog/app/ai-chat/demo.tsx"), { placeholder: "card" })} />,
    "prompt-editor": () => <ComponentDemo folder="app/prompt-editor" title="PromptEditor: ürün açıklaması istemi" desc="İsteme çift süslü parantezle bir değişken yazın, çip ve alan gelsin; 'Çalıştır' ile sütunlar yan yana akar, farklar işaretlenir."
      view={lazy(() => import("../catalog/app/prompt-editor/demo.tsx"), { placeholder: "card" })} />,
    "ghost-text": () => <ComponentDemo folder="app/ghost-text" title="GhostText: destek yanıtı" desc="'Merhaba' ya da 'Siparişiniz' yazın: kayıtlı yanıt soluk gelir, Tab ile alın."
      view={lazy(() => import("../catalog/app/ghost-text/demo.tsx"), { placeholder: "card" })} />,
    "action-approval": () => <ComponentDemo folder="app/action-approval" title="ActionApproval: indirim e-postası" desc="Asistan 3 müşteriye e-posta göndermek istiyor: farkı görün, konuyu düzenleyin, onaylayın ya da reddedin."
      view={lazy(() => import("../catalog/app/action-approval/demo.tsx"), { placeholder: "card" })} />,
    "accessibility-panel": () => <ComponentDemo folder="app/accessibility-panel" title="AccessibilityPanel: bu sitenin ayarları" desc="Yazıyı büyütün, okuma cetvelini ya da bir renk filtresini açın: tüm sayfa değişir; 'Tümünü sıfırla' geri alır."
      view={lazy(() => import("../catalog/app/accessibility-panel/demo.tsx"), { placeholder: "card" })} />,
    "unit-picker": () => <ComponentDemo folder="app/unit-picker" title="UnitPicker: tarif kartı" desc="Unun birimini, fırının ölçeğini ya da fiyatın para birimini seçin; düğme miktarı çevirir."
      view={lazy(() => import("../catalog/app/unit-picker/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/app" topics={TOPICS} kicker="Hazır yapılar" title="Uygulama ve asistan" lead="Uygulamanın çevresi: çevrimdışı şeridi, hata sayfaları, güncelleme istemi ve kota göstergesi; yapay zekâ asistanının arayüzü: sohbet, istem düzenleyici, hayalet metin ve eylem onayı; erişilebilirlik paneli ve birim seçiciler. Hepsi march/app üstünde: model ya da sunucu yok, yalnız kancalar; her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}
