// The topics of /time (one page each, /time/<slug>): timers, booking grids, time zones and recurrence on march/time.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "countdown", title: "Geri sayım", name: "Countdown", desc: "Bir ana kadar geri sayar: çevrilen kartlar, yuvarlanan rakamlar, halkalar ya da düz metin; bitince kutlar.", group: "Zamanlayıcılar" },
  { slug: "stage-timer", title: "Sahne zamanlayıcısı", name: "StageTimer", desc: "Konuşmacı zamanlayıcısı: geri sayım ya da turlu kronometre; uyarı ve son dakika renkleri, süre aşımında kırmızı nabız.", group: "Zamanlayıcılar" },
  { slug: "pomodoro", title: "Pomodoro sayacı", name: "Pomodoro", desc: "Odak / kısa mola / uzun mola döngüsü; evre değişince renk değiştiren, molada soluyan büyük halka.", group: "Zamanlayıcılar" },
  { slug: "time-tracker", title: "Zaman takibi", name: "TimeTracker", desc: "İş ve projeye zaman tut: canlı süre, haftanın çubukları, güne göre kayıtlar, yerinde düzenleme ve geri al.", group: "Zamanlayıcılar" },
  { slug: "availability-grid", title: "Uygunluk ızgarası", name: "AvailabilityGrid", desc: "Gün × saat ızgarası: müsait saatleri sürükleyerek boya, grubun ortak boş saatlerini gör ya da kapasiteli bir aralık rezerve et.", group: "Rezervasyon" },
  { slug: "free-slot-finder", title: "Ortak boş saat bulucu", name: "FreeSlotFinder", desc: "Katılımcıların meşgul saatleri tek zaman çizelgesinde; herkesin boş olduğu saatler sıralı öneriler olarak.", group: "Rezervasyon" },
  { slug: "time-zone-converter", title: "Saat dilimi çevirici", name: "TimeZoneConverter", desc: "Saat dilimleri tek cetvelde: imleci kaydır, her şehrin saati, farkı ve +1 günü.", group: "Takvim ve saat" },
  { slug: "recurrence-editor", title: "Tekrar kuralı düzenleyici", name: "RecurrenceEditor", desc: "Tekrar kuralı (RRULE): hazır kalıplar, günler, bitiş, Türkçe cümle ve sıradaki tarihler.", group: "Takvim ve saat" },
  { slug: "month-picker", title: "Ay seçici", name: "MonthPicker", desc: "Ay ya da yıl seçimi: yıl başlığı, on iki ay ızgarası, en erken / en geç ay, klavyeyle yıl değiştirme ve kayan ızgara.", group: "Tarih seçiciler" },
  { slug: "week-picker", title: "Hafta seçici", name: "WeekPicker", desc: "Bütün bir haftayı seçen takvim: satır tek bant olur, hafta numaraları, ISO hafta değeri ve alanda \"24. hafta · 8–14 Haz\".", group: "Tarih seçiciler" },
  { slug: "time-zone-picker", title: "Saat dilimi seçici", name: "TimeZonePicker", desc: "Bölgelere göre gruplanmış her saat dilimi: şehir, ülke bayrağı, UTC farkı ve şimdiki saat; şehir, ülke, kısaltma ya da farkla arama, Bul düğmesi.", group: "Tarih seçiciler" },
  { slug: "relative-time", title: "Göreli zaman", name: "RelativeTime", desc: "Kendini güncel tutan \"3 dakika önce\": tüm sayfa için tek ortak saat, sekme gizliyken durur, eşikten sonra tarih, tam tarih ipucu ve dönen sayı.", group: "Canlı zaman" },
  { slug: "world-clock", title: "Dünya saati", name: "WorldClock", desc: "Birden çok şehrin saati: analog kadran, çevrilen kart ya da rakam; gündüz / gece, tarih ve size göre fark; şehir ekleme ve kaldırma.", group: "Saat dilimleri" },
];
