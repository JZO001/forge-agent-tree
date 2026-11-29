# Sürüm notları

## 0.2.0 (2026-11-29)

Bilgi tabanı skill'leri, optimizasyonlar sayfası, Token Diyeti ve panelden sıkıştırma.

- **Bilgi tabanı skill'leri:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` ve `/forge-kb-optimize`, Claude Code'un her oturuma yüklediği talimat dosyalarını kurar, denetler, büyütür ve böler (bkz. [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.tr.md)).
- **Optimizasyonlar sayfası** (`t`): her teknik için bir satır; bilgi tabanı, bağlam ve Token Diyeti, her biri kendi sayfasını açar.
- **Bilgi tabanı sayfası:** her oturumun yüklediği, son denetimin kararı, her skill için bir düğme, yeni bir bilgi tabanı için yönlendirmeli başlangıç, her projenin kendi boyut sınırları ve denetimi ya da öğrenmeyi kendiliğinden çalıştıran seçenekler (token harcadıkları için varsayılan olarak kapalı).
- **Token Diyeti:** her isteğin taşıdığı ama projenin hiç kullanmadığı yükü ölçer; kullanılmayan araçları ve MCP sunucularını tek basışta çıkarır (`► çıkar`, `↺ geri getir`). Aynı hataya tekrar tekrar düşen bir ajan sarı bir `↻` ve sayıyı alır (bkz. [TOKEN_DIET.md](TOKEN_DIET.tr.md)).
- **Kural kanıtı:** öğrenme eklediği her kural için küçük bir algılayıcı yazar; denetim de son oturumların çiğnediği kuralları bildirir.
- **Panelden sıkıştırma:** bağlam payının önündeki `▾` bir onay açar, `► şimdi sıkıştır`.
- **Eşikte sıkıştırma:** bağlam sayfası sıkıştırmanın ne zaman karlı olduğunu gösterir. Varsayılan olarak panel bir ipucu verir (`▾` atar, bir kez ses ve toast); bir anahtar açıksa mod, turun sonunda kendiliğinden sıkıştırır. Ayarlar genel ya da bu oturuma özel olabilir.
- **Her sayfanın kendi yardımı vardır;** panelden uzun her yardım ve sayfa `j` ve `k` ile sayfalanır.
- **Sayfaların renkleri:** basılabilen şey işaretiyle birlikte camgöbeğidir; bir sonuç, ne anlama geldiğinin rengini alır.
- **Çubukların akan ışığı,** çubuğun kendi renginin çok açık bir tonudur; daha kolay görülür.
- **Sıkıştırma `session.compact` yakalanmadan fark edilir;** böylece başka bir eklentinin o olaydaki kancası artık her sıkıştırmada bir bildirim getirmez.
- **Kılavuzlar** `docs/` klasörüne taşındı ve panelin 24 dilinin hepsine çevrildi; README de, en üstünde bir dil satırıyla; bir sayfanın yardımı kılavuzuna panelin dilinde bağlanır.

## 0.1.1 (2026-11-23)

İlk sürümün canlı testinden çıkan düzeltmeler ve yeni bir dil.

- **Tema değişiklikleri HUD'a hemen yansır.** Görünüm (tema, azaltılmış hareket) her saniye okunur; böylece `/theme` Forge HUD'u 10 saniyeye kadar beklemeden bir saniye içinde yeniden renklendirir.
- **İstemin üstündeki satır** (panel kapalıyken) token-weather'ın satırından sonra yeniden yazılır: hava durumu sözcüğü, bağlam payı, sparkline ve son turun değişimi; bağlam çubuğu token-weather'ın çizgilerinin yerini alır. token-weather'ın kendi satırı ekrandayken bizimki kenara çekilir; ajanlar bölümü yalnızca bir şey çalışırken ya da beklerken görünür.
- **Klavyeyle sayfalamada odak halkası sayfalama düğmelerinde kalır.** `▼` tuşuna art arda basmak sayfaları ilerletir, `+ n daha` satırı `▼` üzerine iner ve halka artık bir satırın `✎` düğmesine ya da tuşlar satırına sıçramaz.
- **Yeni bir seçenek: Aralık** (bildirimler sayfası ve `/config`): aynı türden iki bildirim arasındaki süre; `0`, `5`, `10` (varsayılan), `20`, `30` veya `60` sn. Eskiden sabit 30 sn'ydi ve ikinci bir "Tur bitti" bildirimini gereğinden uzun tutuyordu. Ana bilgisayarın beklemesi bu aralığı izler.
- **Ana turun bitişi yalnızca senin başlattığın tur için bildirim yapar ve ses çıkarır.** Esc'ye basmak ya da bir arka plan görevinin veya zamanlanmış bir isteminin uyanması bir turu sessizce bitirir.
- **`/clear` ya da `/resume` boyunca süren iş artık kaybolmaz.** Çalışan workflow çalışmaları (biten ajanlarıyla birlikte bütün olarak) ve çalışan ajanlar yeni ağaca taşınır.
- **İznini bekleyen bir ajan artık bekliyor olarak görünür.** Motorun listesi böyle bir ajanı tüm diyalog boyunca çalışıyor olarak bildirir; bu yüzden satır dönen işaretini koruyordu. Şimdi satır, diyalog açıldıktan yaklaşık bir saniye sonra sarı, yanıp sönen `‖` işaretini; günlük kaydını, sonar sesini ve "Ajan bekliyor" bildirimini gösterir, sen yanıtlayınca da işe döner. Auto modda sınıflandırıcının kararları bekleme göstermez.
- **Hırvatça** (`hr`) dillere katılır: toplam 24.
- Sürüm notları (bu dosya) ve yardımdaki sürüm satırı.

## 0.1.0 (2026-11-20)

İlk sürüm.

- **Agent Tree // Forge** yan paneli: oturumun ajanları canlı bir ağaç olarak; başlık (model, effort, bağlam, limitler, advisor, ekip), günlük ve tuşlar satırıyla birlikte.
- Ana model, effort ve advisor için, yeni alt ajanlar için ve çalışan bir alt ajan için seçim panelleri; bir alt ajana mesajlar.
- Her biri tek satır olarak workflow çalışmaları, kapalı ya da açık; bütün ağaç bir seferde bir sayfa.
- Hareketiyle Forge HUD görünümü ve bilimkurgu sesleri.
- Bildirimler (kişinin kendi kanalı, Claude Code'un kanalı olmayan yerde bir Windows bildirimi), her olay kendi anahtarıyla.
- 23 dil, açık ve koyu temalar, azaltılmış hareket anahtarı.
- Daha yeni bir sürüm için isteğe bağlı günlük denetim; Otomatik güncelleme seçeneğiyle kapatılır.
