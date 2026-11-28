# Sürüm notları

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
