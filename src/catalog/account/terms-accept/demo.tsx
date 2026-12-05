// Showcase stage for TermsAccept: a service's terms in a scroll box. Scroll (wheel, touch or the keys inside the box)
// or press "Sona kaydır": the reading line fills and Kabul et unlocks at the end. The options change the button /
// checkbox mode, whether reading to the end is required, the box height, decline and print / download, and the
// motion; the strip says what the hooks received.
import { TermsAccept } from "march/components/account/terms-accept"
import { later } from "../../demo-util.ts"

export const code = `<TermsAccept title="Kullanım Koşulları" version="3.2" updated="2026-12-01" sections={sections}
  onAccept={(version) => api.acceptTerms(version)} onDownload={() => api.termsPdf()} />`

type V = { mode: string; requireScroll: boolean; height: number; decline: boolean; tools: boolean; motion: string }

const SECTIONS = [
  { title: "1. Taraflar ve kapsam", body: "Bu koşullar, uygulamayı kullanan sen ile hizmeti sunan şirket arasındadır. Uygulamanın web, mobil ve masaüstü sürümlerinin tümünü kapsar." },
  { title: "2. Hesabın", body: "Hesabını oluştururken verdiğin bilgilerin doğru ve güncel olmasından sen sorumlusun. Şifreni kimseyle paylaşma; hesabında olan her şeyden sen sorumlu tutulursun." },
  { title: "3. İçeriğin", body: "Yüklediğin içeriğin hakları sende kalır. Hizmeti sunabilmemiz için içeriğini saklama, yedekleme ve senin seçtiğin kişilere gösterme izni verirsin." },
  { title: "4. Kabul edilebilir kullanım", body: "Başkalarının haklarını ihlal eden, yanıltıcı ya da zararlı içerik paylaşamazsın. Hizmeti otomatik araçlarla aşırı yükleyemezsin." },
  { title: "5. Ücretler", body: "Ücretli planların fiyatı satın almadan önce gösterilir. Abonelikler sen iptal edene kadar dönem sonunda yenilenir; iptal, dönemin sonunda geçerli olur." },
  { title: "6. Kişisel veriler", body: "Kişisel verilerin KVKK ve GDPR'a uygun olarak işlenir. Ayrıntılar Gizlilik Politikası'ndadır; verilerinin bir kopyasını istediğin an indirebilirsin." },
  { title: "7. Hizmetin değişmesi", body: "Hizmeti geliştirmek için özellikleri değiştirebiliriz. Önemli değişiklikleri en az 30 gün önceden e-postayla bildiririz." },
  { title: "8. Hesabın kapatılması", body: "Hesabını istediğin an kapatabilirsin. Koşulların ağır ihlalinde hesabını askıya alabiliriz; bu durumda sana gerekçesini bildiririz." },
  { title: "9. Uygulanacak hukuk", body: "Bu koşullara Türkiye Cumhuriyeti hukuku uygulanır. Uyuşmazlıklarda tüketici hakem heyetlerine ve tüketici mahkemelerine başvurabilirsin." },
]

export default function TermsAcceptDemo(props: { values: V }) {
  let $last = ""
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Metni sonuna kadar kaydır ya da Sona kaydır'a bas"}</span>
    {() => {
      const v = props.values
      return <div style={{ maxWidth: "40rem" }}>
        <TermsAccept title="Kullanım Koşulları" version="3.2" updated="2026-12-01" sections={SECTIONS}
          mode={v.mode as "button"} requireScroll={v.requireScroll} height={`${v.height}rem`} motion={v.motion as "rise"}
          onAccept={(version) => new Promise<void>((done) => later(() => { $last = `Kabul edildi: sürüm ${version}`; done() }, 600))}
          onChange={(on) => { if (!on) $last = "Onay geri alındı" }}
          onDecline={v.decline ? () => { $last = "Reddedildi: kayıt tamamlanmadı" } : undefined}
          onPrint={v.tools ? () => { $last = "Yazdırma penceresi açılacaktı" } : undefined}
          onDownload={v.tools ? () => { $last = "PDF indirilecekti" } : undefined} />
      </div>
    }}
  </div>
}
