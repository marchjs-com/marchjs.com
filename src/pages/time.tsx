// Time: timers, booking grids, time zones and recurrence on march/time: one MarchIDE page per component
// (src/topics/time.ts); each draw function shows the component's card (src/catalog/time/<name>/).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/time.ts";

export default function TimePage(props: { params?: { rest?: string } }) {
  // the time components are their own entries (march/time, outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "countdown": () => <ComponentDemo folder="time/countdown" title="Countdown: Kordon'da gün batımı yürüyüşü" desc="HADİ etkinliğine kalan süre; 'Son 10 saniye' ile bitiş kutlamasını görün."
      view={lazy(() => import("../catalog/time/countdown/demo.tsx"), { placeholder: "card" })} />,
    "stage-timer": () => <ComponentDemo folder="time/stage-timer" title="StageTimer: HADİ Sahne konuşma zamanlayıcısı" desc="20 dakikalık konuşma, 5 dakika kala uyarı; 'Son 5 dakikaya atla' ile uyarı, son dakika ve süre aşımı evrelerini görün."
      view={lazy(() => import("../catalog/time/stage-timer/demo.tsx"), { placeholder: "card" })} />,
    "pomodoro": () => <ComponentDemo folder="time/pomodoro" title="Pomodoro: HADİ odak odası" desc="Başlatın, atlayın ya da Boşluk / S kullanın: evre değişince halka kırılıp yeni renge döner, molada soluk alır."
      view={lazy(() => import("../catalog/time/pomodoro/demo.tsx"), { placeholder: "card" })} />,
    "time-tracker": () => <ComponentDemo folder="time/time-tracker" title="TimeTracker: ekibin haftası" desc="Başlatın, durdurun, saati yerinde düzeltin, kayıt ekleyin ya da silin (geri al): hafta çubukları anında değişir."
      view={lazy(() => import("../catalog/time/time-tracker/demo.tsx"), { placeholder: "card" })} />,
    "availability-grid": () => <ComponentDemo folder="time/availability-grid" title="AvailabilityGrid: Koç Deniz'in padel takvimi" desc="Öğrenciler grup dersine yer ayırır, Deniz müsait saatlerini boyar, grup kipinde ortak saatler parlar."
      view={lazy(() => import("../catalog/time/availability-grid/demo.tsx"), { placeholder: "card" })} />,
    "free-slot-finder": () => <ComponentDemo folder="time/free-slot-finder" title="FreeSlotFinder: HADİ İzmir buluşması" desc="Organizatörlerin takvimleri tek çizelgede; en iyi saat önde, seçilen saat tüm satırların üstünde bant olur."
      view={lazy(() => import("../catalog/time/free-slot-finder/demo.tsx"), { placeholder: "card" })} />,
    "time-zone-converter": () => <ComponentDemo folder="time/time-zone-converter" title="TimeZoneConverter: Kordon'da Gece Koşusu canlı yayını" desc="İzmir'deki yayın saatini Berlin, New York ve Tokyo'daki takipçiler için bulun; imleci sürükleyin ya da düğmelerle kaydırın."
      view={lazy(() => import("../catalog/time/time-zone-converter/demo.tsx"), { placeholder: "card" })} />,
    "recurrence-editor": () => <ComponentDemo folder="time/recurrence-editor" title="RecurrenceEditor: Kordon'da Pazar Koşusu serisi" desc="Etkinliğin ne sıklıkla tekrarlanacağını seçin; cümle ve sıradaki tarihler anında değişir."
      view={lazy(() => import("../catalog/time/recurrence-editor/demo.tsx"), { placeholder: "card" })} />,
    "month-picker": () => <ComponentDemo folder="time/month-picker" title="MonthPicker: ekstre ayı" desc="Ekstre ayını seçin; kapanmış aylar seçilmez. Başlıktaki yıla basınca yıllar açılır; oklar yılın sınırını aşar, PageUp / PageDown yılı değiştirir. Seçeneklerden yalnız yıl görünümüne, satır içine ya da başka dile geçin."
      view={lazy(() => import("../catalog/time/month-picker/demo.tsx"), { placeholder: "card" })} />,
    "week-picker": () => <ComponentDemo folder="time/week-picker" title="WeekPicker: vardiya haftası" desc="Alanı açıp bir satırın üstüne gelin: bütün hafta yanar, bir güne basmak haftayı seçer ve altında o haftanın vardiyaları çıkar. Haftanın ilk gününü, numara sütununu, aralığı ve kilitli haftayı seçeneklerden değiştirin."
      view={lazy(() => import("../catalog/time/week-picker/demo.tsx"), { placeholder: "card" })} />,
    "time-zone-picker": () => <ComponentDemo folder="time/time-zone-picker" title="TimeZonePicker: canlı yayın daveti" desc="Konuğun nerede olduğunu seçin: \"Tokyo\", \"Almanya\", \"PST\" ya da \"+9\" yazın veya iğneye basıp bu cihazın dilimini alın; kart etkinliğin oradaki saatini söyler."
      view={lazy(() => import("../catalog/time/time-zone-picker/demo.tsx"), { placeholder: "card" })} />,
    "relative-time": () => <ComponentDemo folder="time/relative-time" title="RelativeTime: topluluk akışı" desc="Akıştaki zamanlar kendi kendine yaşlanır. \"Zamanı ileri sar\" ile saati ilerletin: sayılar döner, \"59 dakika\" \"1 saat\" olur, eskiler tarihe dönüşür. Üzerine gelince tam tarih görünür."
      view={lazy(() => import("../catalog/time/relative-time/demo.tsx"), { placeholder: "card" })} />,
    "world-clock": () => <ComponentDemo folder="time/world-clock" title="WorldClock: destek masası" desc="Yüzü, yerleşimi ve saat biçimini değiştirin; \"Şehir ekle / kaldır\" açıkken bir şehir ekleyin ya da × ile kaldırın."
      view={lazy(() => import("../catalog/time/world-clock/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/time" topics={TOPICS} kicker="Bileşenler" title="Zaman ve rezervasyon" lead="Geri sayım, sahne zamanlayıcısı, pomodoro ve zaman takibi; uygunluk ızgarası, ortak boş saat bulucu, saat dilimi çevirici ve tekrar kuralı düzenleyici. Hepsi march/time üstünde: saat dilimleri tarayıcının kendi Intl verisiyle, her hareket March motorunda ve kapatılabilir. Her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}
