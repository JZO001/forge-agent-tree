# Token optimizasyonu

Claude Code'da daha kötü yanıtlar almadan daha az token harcamanın yolları üzerinde çalışıyoruz. Bu sayfa her tekniği açıkça kaydeder; böylece herkes iddialarımızı denetleyebilir:
- ne yaptık;
- ne ölçtük;
- neye mal oldu;
- neyin ters gittiği.

Yöntemler her proje için yazılmıştır. Rakamlar ölçtüğümüz projelerden gelir ve örnek olarak etiketlenmiştir.

| Teknik | Durum |
|---|---|
| [Bilgi tabanı optimizasyonu](#bilgi-tabanı-optimizasyonu) | **0.2.0'dan beri modda.** Dört skill ve panelde bir sayfa, bir projenin bilgi tabanını kurar, denetler, güncel tutar ve optimize eder (bkz. [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.tr.md)). Gerçek kodlama görevleri üzerinde bir davranış testi, bölmeyi kalite için güvenli buldu; tasarrufu ise projeye bağlıydı ([Örnek 4](#örnek-4-gerçek-kodlama-görevlerinde-davranış-testleri-kasım-2026)) ve bu deponun bölmesinden sonraki bir haftalık gerçek iş, maliyetinden %20 tasarruf sağladı ([Örnek 5](#örnek-5-bölmeden-sonra-bir-haftalık-gerçek-iş-kasım-2026)), bu yüzden optimize edici bölmeden önce dengeyi tahmin eder ([Optimize edicinin dengesi](#optimize-edicinin-dengesi)). Aşağıdaki yöntem elle de işler. Token'a mal olan hiçbir şey, sen başlatmadıkça ya da varsayılan olarak kapalı iki seçenekten birini açmadıkça çalışmaz. |
| [Token Diyeti](#token-diyeti) | **0.2.0'dan beri modda.** Panelde bir sayfa, her isteğin taşıdığı ve bir projenin oturumlarının hiç kullanmadığı şeyi ölçer, kullanılmayan araçları ve MCP sunucularını bir basışla çıkarmayı önerir ve aynı hataya tekrar tekrar çarpan bir ajanı işaretler (bkz. [TOKEN_DIET.md](TOKEN_DIET.tr.md)). Hiçbir model çağırmaz ve token harcamaz. |
| [Eşikte sıkıştırma](#eşikte-sıkıştırma) | **0.2.0'dan beri modda.** Bir turun sonunda, bağlamın bir eşiğe (varsayılan olarak %50) ulaştığı ve son tabanın üzerine 200k token büyüdüğü yerde panel kendisi sıkıştırır (0.2.1'den beri varsayılan olarak açık) ya da, o anahtar kapalıyken, sıkıştırmanın karlı olduğunu söyler (bkz. [CONTEXT.md](CONTEXT.tr.md)). Gerçek dökümlerin bir yeniden oynatımı, tasarrufu %50'de ana konuşmaların maliyetinin %15–18'i olarak buldu; bir sıkıştırmanın kaybettiklerinden önce. |
| [Delegasyon ipuçları: alt görevler için model ve effort](#delegasyon-ipuçları-alt-görevler-için-model-ve-effort) | **Araştırma, kapandı.** Üç adım ölçüldü (Kasım 2026). Model devrettiğinde ipucuna uyar, ama nadiren devreder ve tek istemlik görevlerde devretmek hiçbir şey kazandırmadı. Arama sorularında küçük model orta effort ile, büyüğün maliyetinin %3'üyle ölçütümüzün içinde kaldı. Gerçekçi görevlerde bir A/B testinde model 60 oturumda bir kez devretti ve ne ipucu ne de modun yönlendirmesi maliyeti düşürdü ([A/B testinin gösterdikleri](#ab-testinin-gösterdikleri)). Hiçbir şey yapılmadı. |

## Bilgi tabanı optimizasyonu

### Sorun

Claude Code bir projenin talimat dosyasını **her** oturuma yükler: `CLAUDE.md` ve onun aracılığıyla `AGENTS.md`. Her genel amaçlı alt ajan ve her workflow ajanı onu yeniden yükler. Böyle bir dosya, büyük kısmı yalnızca birkaç görevle ilgili olana dek projeyle birlikte büyür. Ölçtüğümüz ilk depoda 91 KB'a, yaklaşık 30 000 token'a ulaşmıştı; her oturuma ve her ajana yükleniyordu.

### Yaklaşım

- **Her görevin ihtiyaç duyduğu küçük bir çekirdek** talimat dosyasında kalır.
- **Konu dosyaları** (`AI/*.md`) geri kalanını alır, dosya başına bir konu.
- Çekirdekteki **bir harita**, her konu dosyası için, okunmasının zorunlu olduğu görevleri belirtir.
- **"Always":** her görevin uyması gereken ve konuları kesen birkaç kural, çekirdekte tek satırlık bir özet ve dosyalarına bir işaretçi alır.

Modun skill'lerinin bunu nasıl kurduğu ve düzgün tuttuğu [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.tr.md) dosyasındadır. Bu bölüm iki şey daha kapsar:
- büyümüş mevcut bir talimat dosyasını hiçbir şey kaybetmeden bu yerleşime taşıma yöntemi;
- taşımanın karşılığını verip vermediğini nasıl anlayacağın.

### Yöntem

1. **Yedekle.** Her çalıştırma önce dokunacağı dosyaları kopyalar. Talimat dosyaları çoğunlukla git tarafından yok sayılır ya da commit edilmemiştir, bu yüzden onları geri getirmek için git'e güvenilemez.
2. **Önce bir envanter çıkar.** Bilgi tabanını atomik öğelere ayır; her biri bir kural, karar, olgu, ders, prosedür ya da başvurudur. Her öğenin şunları vardır:
   - tek cümlelik bir ifade;
   - bir güç: must, should ya da info;
   - kaynaktan, satırıyla birlikte, tam bir alıntı;
   - metin veriyorsa bir tarih, kimin karar verdiği ve nedeni.

   Bir betik, her alıntının kaynakta kelimesi kelimesine var olduğunu ve her başlığın ve paragrafın kapsandığını denetler.
3. **1. aşama: kelimesi kelimesine taşı.** Bölümler değişmeden konu dosyalarına taşınır. Yalnızca çekirdeğin haritası, tek satırlık özetleri ("Always") ve çalışma kuralları yeni metindir. Bir betik sonra eski dosyanın her boş olmayan satırının yeni dosyalarda hâlâ, değişmeden var olduğunu denetler.
4. **Sonra karşılaştır.** Taşıma kelimesi kelimesine olduğundan, her öğenin alıntılanan satırı mekanik olarak bulunabilir. Yükleme koşulu haritadan gelir:
   - **çekirdekte tutuldu:** her zaman yüklü;
   - **aşağı çekildi:** yalnızca tetikleyicisinde yüklenir;
   - **ulaşılamaz:** hiçbir tetikleyici ona götürmez;
   - **kayıp.**
5. **2. aşama: yoğunlaştır, dikkatle.**
   - **Ne gider:** tekrarlar, eskimiş metin, bir bölüme yalnızca başlığıyla başvurular ve gereksiz sözcük bolluğu.
   - **Ne kalır:**
     - bir tasarım kararı, kod onu uyguladığında bile, çünkü kod bunun bir gereksinim olduğunu göstermez;
     - her kural, sayı, koşul, neden ve tarih.
   - **Değişiklik günlüğü:** her değişiklik, türüyle, kelimesi kelimesine eski metniyle, yeni metinle ve nedeniyle oraya girer.
   - **Denetim:** bir betik, eski dosyaların her satırının ya hâlâ orada olduğunu ya da günlükte açıklandığını denetler. Sonra günlüğü yeniden oynatır: eski metne uygulanan her günlüğe alınmış değişiklik yeni metni tam olarak vermelidir.
6. **Bilgi sınavına gir.** Aynı sorular eski ve yeni bilgi tabanına gider; modelin kuralları hâlâ bulup uygulayıp uygulamadığını görmek için (ayrıntılar aşağıda).
   - Bir bölmeden sonra maliyetine değer.
   - Bir yoğunlaştırmadan sonra yalnızca en az %10 küçülen dosyalarda çalıştır.

#### Bilgi sınavı

- **Eski envanterden sorular:** çekirdek ve her konu dosyası hakkında birkaç tane. İlk sınavımızda 60 soru vardı; çekirdek için 8, her konu dosyası için 4.
  - **Senaryo soruları** (60'ın 44'ü): doğru yanıtı bir kurala bağlı olan, onu adlandırmayan gerçekçi küçük bir görev. Örneğin: "bir ajan satırına `started 3m ago` ekliyorsun: `3m` ve `ago` hangi rengi alır?"
  - **Hatırlama soruları** (60'ın 16'sı).
  - Her sorunun bir yanıt anahtarı ve bir "yanlışsa" koşulu vardır.
- **İki kum havuzu.** İkisi de uzak deposu olmayan, deponun yerel klonlarıdır. Biri eski talimat dosyasını, diğeri yeni çekirdeği ve konu dosyalarını tutar.
- **Taze başsız oturumlar.** Her soru, her kum havuzunda yeni bir `claude -p` oturumunda, iki kez çalışır:
  - yalnızca Read, Grep ve Glob araçları kullanılabilir;
  - MCP sunucusu yok ve kayıtlı oturum yok.

  Oturumun günlüğü modelin hangi konu dosyalarını okuduğunu gösterir.
- **Kör puanlama.** Tarafsız bir klasörde ayrı bir oturum, her sorunun dört yanıtını anahtara göre puanlar. Onları karıştırılmış etiketlerle görür ve hangi bilgi tabanının hangisini yazdığını asla öğrenmez.
- **Gerileme:** eski bilgi tabanı, geçti 1, kısmen 0.5 ve kaldı 0 sayılırsa, ortalamada en az yarım puan daha iyi puan alır.

### Tasarrufu tahmin etmek

Tasarruf, bölmeden önce, projenin kendi geçmişinden, bir model çağrısı olmadan tahmin edilebilir. Claude Code her oturumun yerel bir dökümünü tutar (`~/.claude/projects/<project>/`). İçindeki her model isteği token'larını kaydeder:
- istem önbelleğine yazılan;
- ondan okunan;
- önbelleksiz girdi;
- çıktı.

Tahmin, geçmiş işi daha küçük çekirdek yerindeymiş gibi yeniden oynatır.

- **Yükleme başına fark (Δ):** her zaman yüklü kısmın kaç token daha az taşıdığı. Dosya boyutları bedava bir tahmin verir; her yerleşim için biri olmak üzere iki kısa başsız çalıştırma onu ölçer.
- **Hangi istekler talimat dosyasını taşır:**
  - ana oturum, genel amaçlı alt ajanlar ve workflow ajanları onu yükler;
  - yerleşik arama ajanları (Explore ve Plan gibi) ve rehber ajanları yüklemez.
- **Yazılan ya da okunan:**
  - Soğuk bir başlangıçta dosya önbelleğe yazılır. Bu, yeni bir oturumu ya da ajanı, bir sıkıştırmadan sonraki ilk isteği ve süresi dolmuş bir önbelleği kapsar. Bir saatlik ömürle bir yazma giriş fiyatının iki katına mal olur.
  - Diğer her istekte, giriş fiyatının küçük bir kesri karşılığında okunur.
  - Her isteğin kullanımı hangisi olduğunu gösterir.
- **Advisor** iletilen dökümü önbelleksiz okur, bu yüzden her danışma dosyanın bedelini advisor modelinin giriş fiyatıyla öder.
- **Ne geri gelir:**
  - Bir görevin okuduğu konu dosyaları o bağlamın geri kalanında kalır.
  - Onları okumak ek turlar alabilir ve her ek tur tüm bağlamı yeniden okur.

**Geçmişsiz** (yeni bir proje ya da başka bir projeden kopyalanmış bir talimat dosyası) yeniden oynatılacak bir şey yoktur. Denetim bu durumda şunu gösterir:
- olay başına kazanç: önbellekli bir istek, bir soğuk başlangıç, yeni bir ajan, bir advisor danışması;
- örnek olarak etiketlenmiş genel örnek oturumlar.

Ayrıca henüz hiçbir proje verisi olmadığını ve birkaç günlük çalışmadan sonra gerçek bir tahminin çalıştırmaya değeceğini söyler.

#### Örnek: ilk depo

Bu bir projeksiyondur, ölçüm değil. Bölmeden önce depo üzerinde iki günlük işi (API fiyatlarıyla $497) alır ve onu bölmeden sonraki dosya boyutlarıyla yeniden hesaplar.

| Bağlam başına okunan konu dosyaları | Net tasarruf | Okumaların şundan az ek tur eklediği sürece pozitif kalır |
|---|---|---|
| hiçbiri (üst sınır) | %6.0 | %12.8 daha fazla tur |
| 2 | %5.0 | %10.7 daha fazla tur |
| 4 | %4.0 | %8.6 daha fazla tur |
| 13'ünün hepsi | −%0.2 | asla: ek tur olmadan bile kaybeder |

- **Token olarak üst sınır:**
  - önbelleğe %18 daha az yazılan;
  - ondan %6.5 daha az okunan;
  - %6.8 daha az önbelleksiz advisor girdisi.
- **Uzun ana oturumlar az kazanır.** Bağlamları yüzbinlerce token'a ulaşır, bu yüzden 30 000 daha az küçük bir paydır ve önbellek okumaları ucuzdur.
- **Soğuk başlangıçlar en çok kazanır:** yeni ajanlar, başsız çalıştırmalar, süresi dolmuş bir önbellek. Sınavın kısa başsız çalıştırmalarında yeni yerleşim soru başına %44 daha az tuttu.
- **Her konu dosyasını okumak kaybettirir.** Bölme yalnızca tetikleyiciler kesin olduğunda karşılığını verir.
- **Net iki şeye bağlıdır ve bunlar henüz gerçek işte ölçülmedi:**
  - bir bağlamın kaç konu dosyası okuduğu;
  - bunun kaç tur eklediği.

  Yeni yerleşimle gerçek oturumlar üzerinde sonraki bir ölçüm bu varsayımların yerini alır. Buradaki her tahmin gibi, yalnızca sen istediğinde çalışır. Bölmeden bir hafta sonra bu ölçüm yapıldı: [Örnek 5](#örnek-5-bölmeden-sonra-bir-haftalık-gerçek-iş-kasım-2026).

### Ne öğrendik (ve bir araç ne yapmalı)

1. **Önce kelimesi kelimesine taşı, yoğunlaştırmayı sonra yap.** Kelimesi kelimesine bir taşıma bir betikle kayıpsız olduğu kanıtlanabilir: ilk bölmemizde 502 satırın 502'si. Yeniden sözcüklendirme bu şekilde kanıtlanamaz, bu yüzden ikinci gelir, bir değişiklik günlüğüyle, ilk aşama onaylandıktan sonra.
2. **Her zaman yedekle.** İlk projemizde talimat dosyaları git tarafından yok sayılıyordu, bu yüzden git onları geri getirmezdi.
3. **Envanterin puanlayıcılarına tek bir ölçüt ver.**
   - Her biri kendi diliminde çalışan altı puanlayıcımız, benzer betimleyici metnin %12 ile %85'i arasında bir kısmına "must" dedi, bu yüzden sayılar karşılaştırılamadı.
   - Her şeyi tek bir ölçütle ve ortak örneklerle tek geçişte yeniden puanlamak sorunu çözdü: 703 must, 4 should, 254 info.
4. **"0 ulaşılamaz" hiçbir şey kanıtlamaz,** harita ve dosyalar aynı listeden geldiğinde: her dosyaya yapı gereği ulaşılabilir. Bir tetikleyicinin gerçek bir görev için çalışıp çalışmadığını yalnızca davranış testleri gösterir.
5. **Özet satırlarını denetle.** Çekirdeğin tek satırlık özetleri yeni metindir. İlk yedimizden ikisi kaynağa göre yanlıştı. Yanlış ifade ettikleri kurallar:
   - model adları ve işaretler çevrilmez;
   - üç hava işareti, tek hücre kuralının bilinen istisnasıdır.
6. **Bir tetikleyiciyi yalnızca dosyalarla değil, konuyla adlandır.**
   - Sınavımız, dosyaları ama konuyu adlandırmayan iki tetikleyici buldu. Bildirimleri günlüğe kaydetme hakkında bir soru bildirimler dosyasını asla açmadı, bu yüzden model tam olarak o hook'u yasaklayan bir kuralı bilmiyordu.
   - İki tetikleyiciyi genişletmek sorunu çözdü.
   - İhlali pahalıya mal olan, konuları kesen bir kural için çekirdekte tek satırlık bir "Always" özeti, konu dosyası açılmadığında bile işe yaradı.
7. **Tek bir puan bir bilgi boşluğunu gizleyebilir.**
   - Bir soruda her iki sürüm de sıkı anahtarda başarısız oldu. Ama eskisi yasaklayan kuralı alıntıladı ve çatışmayı işaretledi, yenisi ise kuralı hiç bilmiyordu.
   - İki şeyi ayrı puanla: yanıt kuralı **biliyor mu** ve ona **uyuyor mu**.
   - Görev bir kuralla çeliştiğinde, çatışmayı işaretlemek ve sormak doğru sayılır.
8. **Sınav, bilgi tabanı ile kod arasındaki sapmayı da bulur.**
   - Sınavımızda yeni sürüm bir testi açtı ve gerçekte ne yaptığını bildirdi: 7 genişliği test ediyor. Talimat dosyası "36'dan 120'ye her genişlik" diyordu ve eski sürüm bunu tekrarladı.
   - Bir gerilemeye benziyordu. Yanlış bir kuraldı ve metni düzelttik.
   - Bir araç bu tür durumları kendi kategorisi olarak bildirmelidir: bilgi tabanı ve kod aynı fikirde değil.
9. **Puanlama gürültülüdür.** Aynı yanıt, yanında puanlanan yanıtlara bağlı olarak bir kez "geçti", bir kez "kısmen" puanlandı. Her soruyu, sürüm başına en az iki kez tekrarla ve bir gerilemeyi yalnızca tutarlı olduğunda say.
10. **Çalıştırıcı bütçeye tam olarak uymalı.**
    - İlk yeniden çalıştırmamız önceki çalıştırmaların maliyetini iki kez saydı ve bir çalıştırmadan sonra durdu. Düzelttik.
    - Herhangi bir ikinci denemeden önce tüm ilk denemeleri çalıştırmak, bir bütçe durağının yine de her soruyu iki sürümde de bir kez yanıtlanmış bıraktığı anlamına gelir.
11. **Bir kum havuzunda dene.** Hiçbir test oturumunun hiçbir yere push edememesi, göndermemesi ya da yazamaması için uzak deposu olmayan yerel klonlar, MCP sunucusu yok ve salt okunur araçlar kullan.
12. **Alt ajanlar taze oturumların yerini tutamaz.**
    - Bir alt ajan ebeveyninin klasöründe çalışır, talimatları ebeveyninin aldığı gibi alır ve çerçevesini miras alır.
    - Yalnızca ayrı bir başsız oturum, yeni bir oturumun belirli bir bilgi tabanıyla nasıl davrandığını gösterir ve yalnızca o tam token'larını ve maliyetini bildirir.
13. **Tasarruf konusunda dürüst ol.**
    - Ana konuşmada talimat dosyası önbellekten okunur, bu istek başına bir sentin bir kesrine mal olur, bu yüzden oradaki tasarruf küçüktür.
    - Birçok ajanın başladığı ya da önbelleğin soğuduğu yerde daha büyüktür ve her oturum bağlam yeri kazanır.
    - Bir kalite kazancı vaat etmiyoruz.
    - Bir abonelikte limitlerin ne kadar daha yavaş kullanıldığını söyleyemeyiz.
14. **Büyük kazanç bölmedir. Yoğunlaştırma bir düzeltmedir.**
    - Ölçtüğümüz iki projede de bölme, her zaman yüklü metni %86 ve %69 azalttı.
    - Dikkatli yoğunlaştırma %0.6 ve %2.2 kazandırdı.
    - Değeri doğruluktur: eskimiş metin, çelişkiler ve yanlış başvurular gider.
15. **Bu yüzden şu sırayla çalış:**
    1. denetle;
    2. çekirdek boyut sınırının üstünde ve büyük kısmı yalnızca bir konuya ait olduğunda böl;
    3. sonra düzenle, elle ya da yönlendirilmiş.
16. **Bir harita satırının bedeli her oturumda ödenir.** Ona yalnızca dosyayı ve tetikleyicisini ver. Bölmelerimizden birinde her satırdaki bir açıklama yedi satır için 6 KB'a mal oldu.
17. **Değişiklik günlüğünü yeniden oynat.** Bir satır denetimi, satırlar boyunca uzanan bir değişikliği kaçırır. Eski metne uygulanan her günlüğe alınmış değişiklik yeni metni tam olarak vermelidir.
18. **Bölme gerçek kodlama görevlerinde kaliteye zarar vermedi.** İki projede 22 gerçek görevde ve 44 kısa soruda, bölünmüş sürüm bir çalıştırmada en çok 0.25 kural daha ihlal etti ve bir kuralı tutarlı olarak hiç kaçırmadı. Tetikleyicilerinden ikisi kapsaması gereken bir görev için çalışmadı; onları sıkılaştırdık ve bir yeniden çalıştırma ikisini de okudu.
19. **Bölmenin para kazandırıp kazandırmadığı, bir görevin geri okuduğuna bağlıdır.** Tasarruf çekirdekten çıkan şeydir; maliyet, bir görevin geri okuduğu artı okuduğu her dosya için bir turdur. 136 KB'ın çekirdekten çıktığı yerde gerçek görevler %20 daha az tuttu. 35 KB'ın çekirdekten çıktığı ve bunun iki küçük dosyasının her çalıştırmada okunduğu yerde %15 daha fazla tuttular.
20. **Çoğu görevin ihtiyaç duyduğunu çekirdekte tut ve birlikte okunan küçük dosyaları tek bir dosyaya koy.** Her görevin okuduğu küçük bir dosya hiçbir şey tasarruf ettirmez: yine de bağlamda yer alır ve üstüne bir tura mal olur.

### Örnek 1: ilk bölme (bu depo, Kasım 2026)

> Bu depo talimat dosyalarını, konu dosyalarını ve optimizasyonun çalışma klasörünü yerelde tutar (git tarafından yok sayılır), bu yüzden burada adı geçen dosyalar GitHub'da değildir. Bu alışılmadıktır: çoğu proje bilgi tabanını depoda paylaşır ve modun init'i bunu varsayılan olarak yapar.

Tüm rakamlar tek bir depodan, kullanıcının ayarlarında Claude Opus 5.5 ile ve API fiyatlarıyla gelir. Bir abonelikte aynı iş bunun yerine kullanım limitlerine sayılır.

| | Önce | Sonra |
|---|---|---|
| Her zaman yüklü talimat dosyası | 91 340 bayt | 12 740 bayt (çekirdek) ve 3–11 KB'lık 13 konu dosyası |
| Asgari bir başsız çalıştırmanın istem token'ları | 71 962 | 42 031 (**yükleme başına 29 931 daha az**) |
| Sınav puanı, yukarıdaki derslerdeki düzeltmelerden sonra | 0.96 | **1.00** |
| Soru başına sınav maliyeti (ortalama) | $0.214 | **$0.12** (%44 daha az), 3.1 yerine 5.5 turla |

- **İstem token'ı rakamı brüt bir tavandır.** Her taraftan bir çalıştırmadan gelir. Yükleme başına net tasarruf yaklaşık 29 900 token eksi görevin konu dosyalarından okuduğudur.
- **Claude Code istem önbelleğini bir saatlik ömürle yazar.** Opus 5.5'te bu milyon token başına $8'a, yani giriş fiyatının iki katına mal olur. Bir çalıştırmanın maliyeti bununla kuruşu kuruşuna eşleşti. Bu yüzden bir soğuk başlangıç, daha küçük çekirdekle yaklaşık $0.24 daha az tutar.
- **Model, bir sorunun ait olduğu konu dosyasını çalıştırmaların %74–76'sında okudu.** Okumadığı yerde çoğunlukla yine de çekirdekten ya da koddan doğru yanıtladı.
- **Sınavın 60 sorusu kısa soru-yanıt görevleridir.** Uzun bir çalışma oturumu farklı bir oran gösterebilir.

**Öğrenmenin maliyeti:**
- **Envanter:** altı paralel ajan, toplam yaklaşık 796 000 token; bütün bir çalıştırma için önceki tahminimizden fazla.
- **Gücü tek geçişte yeniden puanlamak:** yaklaşık 164 000 token.
- **Sınavı yazmak:** yaklaşık 203 000 token.
- **İki ölçüm çalıştırması:** $0.62.
- **Sınav:** yaklaşık $45; çalıştırmalar, puanlama, bir duman testi ve bir kenara attığımız hatalı bir yeniden çalıştırma denemesi dahil.

**Envanterin ve sınavın tek seferlik maliyeti gerçektir.** Optimizasyonun kendini amorti edip etmediği varsayılmamalı, gerçek işte ölçülmelidir; bir haftalık gerçek iş [Örnek 5'te](#örnek-5-bölmeden-sonra-bir-haftalık-gerçek-iş-kasım-2026) ölçüldü.

### Örnek 2: aynı bilgi tabanını yoğunlaştırmak (Kasım 2026)

Bölmeden iki gün sonra bilgi tabanı 115 KB'a büyümüştü. 2. aşamayı onun üzerinde, [yöntemin](#yöntem) anlattığı gibi dikkatle, bir kum havuzu kopyasında çalıştırdık: dosya başına bir model çağrısı, her biri yeni metni ve değişiklik günlüğünü döndürür.

Ne çıktı:
- **44 değişiklik:** 16 başvuru artık bir dosyayı adlandırıyor, 14 tekrar kuralı tutan dosyaya bir işaretçi oldu, 9 eskimiş pasaj ve 5 gereksiz sözcüklü.
  - Eskimiş pasajlardan biri çekirdekte gerçek bir hataydı: dilleri hâlâ biri eklenmeden önceki hâliyle sayıyordu.
- **Yalnızca %0.6 daha küçük** (114 KB'ın 654 baytı). Çekirdek hiç kısalmadı. Kazanç kalitedir, token değil.
- **Bilgi tabanı denetimi bunu önceden söylemişti.** Bu denetim artık `forge-kb-check` skill'idir (bkz. [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.tr.md)). Çekirdek üzerindeki kararı "böl" ya da "yoğunlaştır" değil, "elle düzenle"ydi.
- **1 162 envanter öğesinden 28'inin ifadesine dokunuldu.** Bağımsız bir geçiş bunların 27'sini yeni metinde, yeniden sözcüklendirilmiş ya da birleştirilmiş olarak buldu. 28'incisi, bilerek kaldırılmış ve günlüğe alınmış bir tarih cümlesiydi. Hiçbir kural zayıflatılmadı.
- **Tam sınavı atladık.** Kendi kuralımıza göre yalnızca en az %10 küçülen dosyalarda çalışır ve hiçbiri küçülmedi.
- **Maliyet:** $7.90 (bölmeden beri eklenenlerin envanteri $1.45, yoğunlaştırma $5.56, bağımsız denetim $0.89).

**Ne öğrendik:** yeni bölünmüş, elle tutulan bir bilgi tabanını yoğunlaştırmak az kazandırır. Uzun süre denetlenmeden büyümüş birinde karşılığını vermesini bekledik. İkinci, daha büyük bir projede de vermedi (aşağıda).

### Örnek 3: ikinci, daha büyük bir proje (Kasım 2026)

Aynı adımları ikinci, daha büyük bir projenin bir kopyasında denedik. Özel bir proje, bu yüzden burada yalnızca sayılar verilir; dosyaları, envanterleri ve raporları kum havuzunda kalır. Çekirdek talimat dosyası 50.8 KB'a, yani 15 KB'lık varsayılan boyut sınırının 3.3 katına büyümüştü. Konu dosyaları 1.56 MB daha tutuyordu.
- **Çekirdek üzerinde 1. aşama** (yeni konu dosyalarına kelimesi kelimesine taşıma):
  - Bölme haritası, bilgi tabanı denetiminin birleştirilmiş ve bir model çağrısıyla karara bağlanmış iki çalıştırmasından geldi. Sonra bir betik metni taşıdı.
  - **Çekirdek 50.8 KB'dan 15.5 KB'a indi (−%69).** Yedi yeni konu dosyası geri kalanı aldı ve bir satır denetimi 368 satırın hepsini buldu.
  - Denetimin kararı "daha da böl"den "düzenle"ye döndü.
- **Yolda bir hata.** İlk denememizde çekirdek 19.3 KB çıktı, çünkü haritanın her yeni satırı uzun bir açıklama taşıyordu: yedi satır için 6 KB. Bir harita satırının bedeli her oturumda ödenir, bu yüzden artık yalnızca başlığı ve tetikleyiciyi taşır.
- **2. aşama, dikkatli, 25 KB'lık bir konu dosyasında: yalnızca %2.2 daha küçük.**
  - 7 değişiklik: 3 tekrar ve 4 eskimiş pasaj. Biri gerçek bir çelişkiydi: sonraki bir karara karşı eski bir kural; denetim de bunu bildirmişti. Sonraki karar kaldı ve değişiklik günlüğe alındı.
  - Dosyanın 216 envanter öğesinden 9'unun ifadesine dokunuldu: 7'si orada, 2'si bilerek kaldırıldı.
- **Daha iyi bir denetim.** Satır denetimimiz 3 satırı günlüğe alınmamış olarak işaretledi. Yalnızca her birinin sonu değişmişti ve günlüğe alınan değişiklik birkaç satıra yayılıyordu. Bu yüzden artık günlüğü de yeniden oynatıyoruz. Burada ve ilk deponun 14 dosyasının hepsi için yeni metni tam olarak verdi.
- **Maliyet:** $4.73 (bölme haritası $1.06, denetim $0.45, 2. aşama $3.22).

**İki projenin gösterdikleri:**
- bölme büyük kazancı getirdi: burada her zaman yüklü metnin −%69'u, ilk depoda −%86;
- dikkatli yoğunlaştırma ikisinde de token olarak az kazandırdı (%0.6 ve %2.2).

Yukarıdaki 14'ten 17'ye kadar dersler bu iki projeden gelir.

### Örnek 4: gerçek kodlama görevlerinde davranış testleri (Kasım 2026)

Örnek 1'deki sınav kısa sorular sordu. Bu test, aynı bilgi tabanının her iki yerleşimine gerçek kodlama görevleri verdi: aynı commit, aynı istem, yüksek effort'ta Claude Opus 5.5, her görev yerleşim başına iki kez, her çalıştırma kendi git worktree'sinde taze bir başsız oturumda.

- **İki yerleşim:**
  - **tek dosya:** her konu dosyasının kelimesi kelimesine eklendiği çekirdek; bir satır denetimi her satırın orada olduğunu kanıtladı;
  - **bölünmüş:** haritasıyla çekirdek ve yanında konu dosyaları.
- **Ne ölçtük:**
  - **İşe yarıyor mu:** projenin kendi denetimleri (burada tür denetimi, doğrulama ve 711+ test; ikinci projede derlemesi ve testleri).
  - **Kurallara uydu mu:** çalıştırmalardan önce yazılmış, görev başına 8 ila 12 kurallık bir liste; farkları rastgele harflerle gören kör bir model çağrısıyla puanlandı.
  - **Neye mal oldu** ve çalıştırmanın en büyük bağlamı.
  - **Hangi konu dosyalarını okudu.**
- **Karar kuralı önceden belirlendi.** Bölme, çalıştırma başına en çok 0.5 kural daha ihlal ederse, bir kuralı tutarlı olarak hiç kaçırmazsa (iki çalıştırmasında da ihlal edilmiş, tek dosyalı sürüm ise ikisinde de etmemişse), daha kötü çalışmazsa ve daha fazlasına mal olmazsa "karşılığını verir".

| | Bu depo | İkinci proje |
|---|---|---|
| Çekirdek, tek dosya / bölünmüş | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Çekirdekten çıkan | 136 KB | 35 KB |
| Kısa sorular (maliyet) | −%44 (sınav, Örnek 1) | −%18; her yerleşim 22 yanıttan 1 zayıf yanıt verdi |
| Gerçek görevler | 3 görev × 2 yerleşim × 2 çalıştırma | 2 görev × 2 yerleşim × 2 çalıştırma |
| Gerçek görevler, maliyet | **−%20** | **+%15** |
| Gerçek görevler, en büyük bağlam | −%29 | +%9 |
| Çalıştırma başına ihlal edilen kural, bölünmüş eksi tek dosya | +0.17 | +0.25 |
| Tutarlı kaçırmalar | yok | yok |
| Çalışır | 12 çalıştırmanın hepsi her denetimi geçti | her çalıştırma "iyi" puanlandı |
| **Karar** | **karşılığını verir** | **yalnızca maliyete göre karşılığını vermez** |

**Maliyetin neden tersine döndüğü:**
- Bu depoda bir görev 4 ya da 5 konu dosyası, 27–46 KB okudu; bölmenin çekirdekten çıkardığı 136 KB'dan çok daha az.
- İkinci projede çekirdekten yalnızca 35 KB çıkmıştı. Bir backend görevi 6 ya da 7 dosyayı, birer birer geri okudu ve 12 ila 22 tur daha gerekti. Her tur önbellekli bağlamı yeniden okur: 1.0 milyon yerine 1.35 milyon önbellekli token.
- Her biri yaklaşık 3 KB olan iki küçük kural dosyası, backend ve frontend fark etmeksizin dört bölünmüş çalıştırmanın hepsinde okundu. Uygulamada her görevin onlara ihtiyacı var; çekirdekte daha az mal olurlardı.
- Kısa sorularda bölme iki projede de daha ucuzdu, çünkü az tur var ve her çağrı daha küçük çekirdeği taşıyor.

**İki tetikleyici kaçırdı, sonra düzeltildi.** Bu depoda iki konu dosyası, ait oldukları görevin iki çalıştırmasında da okunmadı: bir görev yeni bir hook eklemeden mevcut birini değiştirdi, diğeri panelin ikinci görünümünün de çizdiği bir satırı değiştirdi. İkisi de tek dosyalı sürümden daha fazla ihlal edilen kurala yol açmadı. Her iki tetikleyiciyi bu durumları adlandıracak şekilde genişlettik ve her iki görevin bir yeniden çalıştırması iki dosyayı da okudu ($4.10).

**Ölçümdeki hatalar:**
- **Puanlayıcı uzun farkları kesti.** Bir görevin farkları yaklaşık 140 KB'dı, çünkü bir dilin sözcükleri tek uzun bir satırda duruyor ve puanlayıcımız girdisini 60 KB'da kesiyordu. Başta o görevin her çalıştırması 5 ihlal edilen kuralla puanlandı, çünkü fark işi "göstermiyordu". Çalıştırıcı artık uzun bir değişen satırı eski sürümüyle anahtara göre eşleştiriyor ve yalnızca değişen girdileri gösteriyor (yaklaşık 31 KB, hiçbir şey kesilmedi). O görev yeniden puanlandı.
- **Bir makine denetimi fazla katıydı.** Değişen bir dil dosyası bekliyordu. Bir çalıştırma bunun yerine mevcut bir sözcüğü yeniden kullandı ve kör puanlayıcı bunu haklı olarak kabul etti.
- **Bir deneme çalıştırmasının sonucu gerçek sonuçlar klasöründe duruyordu,** bu yüzden gerçek tur o soruyu atlayacaktı. Deneme çalıştırmaları artık kendi klasörlerine yazıyor.
- **Bir süreç hatası, bilgi boşluğu değil:** yeniden çalıştırmada bir çalıştırma son düzenlemesinden sonra tür denetimini çalıştırmadı ve kendi yeni testinde bir tür hatası bıraktı. İhlal ettiği kural, her iki yerleşimde de çekirdektedir.

**Maliyet:** API fiyatlarıyla yaklaşık $65: gerçek görevler ve puanlamaları burada $26.0 ve ikinci projede $19.6, kısa sorular $13.7, tetikleyici yeniden çalıştırması $4.10 ve hazırlık yaklaşık $1.6.

**Bir araç için ne anlama geldiği:** bölmek kalite için güvenlidir, ama tasarrufu bölmeden önce tahmin edilmelidir. Tahmin, çekirdekten çıkan şeyi, projenin görevlerinin geri okuyacağına karşı tartar. Çoğu görevin ihtiyaç duyduğu bir parça çekirdekte kalır ve birlikte okunan küçük parçalar tek bir dosyaya gider.

### Örnek 5: bölmeden sonra bir haftalık gerçek iş (Kasım 2026)

[Tasarrufu tahmin etmek](#tasarrufu-tahmin-etmek) altındaki projeksiyon, bir bağlamın kaç konu dosyası okuduğunu ve bunun kaç tur eklediğini varsaymak zorundaydı. [Örnek 1'deki](#örnek-1-ilk-bölme-bu-depo-kasım-2026) bölmeden bir hafta sonra, o haftanın bu depodaki gerçek işini yerel dökümlerinden, model çağrısı olmadan yeniden oynattık. Her model iterasyonu, bağlamında çekirdek ve o ana dek okunmuş konu dosyalarıyla, çalıştığı gibi sayılır. Karşısında tek dosyalı çekirdek durur: her konu dosyasını her iterasyonda taşır ve o iterasyonun istemi için ödediği fiyatla hesaplanır.

| | Bir haftalık gerçek iş (2026-11-22 ile 2026-11-29 arası) |
|---|---|
| Bilgi tabanını taşıyan bağlamlar | 125: sıkıştırmalar arasında 34 ana oturum, 82 alt ajan, 9 workflow ajanı |
| Model iterasyonları | 5 339 |
| API fiyatlarıyla gerçek maliyetleri | $603.74, ayrıca advisor için $22.78 |
| İstemi önbelleğe yazan iterasyonlar | %6.7 (projeksiyonun yeniden oynattığı iki günde %3.4) |
| Bir ana oturumun okuduğu konu dosyaları | ortalama 2.5, medyanda 1; yarısında hiç yok |
| Bir alt ajanın okuduğu konu dosyaları | en çok 1; 91'in 34'ünde hiç yok |
| Yalnızca konu dosyası okuyan turlar | 29, iterasyonların %0.5'i, $3.20 |
| **Bölmenin net tasarrufu** | **$122.61, gerçek maliyetin %20.3'ü** (her konu dosyası bugünkü boyutunda alınırsa üst sınır olarak %32.6) |

- **Projeksiyonun üç ila beş katı:** projeksiyon %4–6 vermişti. Fark soğuk başlangıçlardır: yeni alt ajanlar ve uzun bir arada süresi dolan bir önbellek, tüm istemi projeksiyonun yeniden oynattığı iki gündekinin iki katı sıklıkta önbelleğe yazdı. Aynı token'lar için bir yazma, bir okumanın 25–40 katına mal olur.
- **Okumalar az kaldı.** Ana oturumların yarısı hiç konu dosyası okumadı ve yalnızca konu dosyası okuyan turlar işin %0.5'iydi. Projeksiyonun saydığı risklerden hiçbiri tam bir haftada ortaya çıkmadı.
- **Pay işe göre değişir.** Altı günden sonra %23.8'di. Son günün uzun ana konuşması, birkaç yüz bin token'lık bağlamıyla, bilgi tabanını isteminin küçük bir parçası olarak taşıdı ve on dört çeviri ajanının her biri bir konu dosyası okudu.
- **Sınırları:** konu dosyaları hafta boyunca büyüdü ve her andaki boyutları, ölçülmüş üç nokta arasında düz bir çizgi üzerinde tahmin edilir; hafta ortalama değildi (çok sayıda alt ajan, canlı denetimler, çeviriler); ve maliyeti ölçer, kaliteyi değil; kaliteyi Örnek 4 ölçtü.

### Optimize edicinin dengesi

`forge-kb-optimize` skill'i (0.2.0) Örnek 4'ün dersini içine kurar. Bir bölme önermeden önce, projenin bir oturumu için dengeyi tahmin eder:
- **Örnek:** projenin en yeni 30 isteği, yerel dökümlerinden. Model, planlanan dosyalardan hangilerini her görevin okuyacağını söyler; metni konusu hakkında hiçbir şey söylemeyen bir görev dışarıda bırakılır. Kayıtlı iş olmadan model 15 tipik görevi kendisi yazar.
- **Kazanç:** taşınan her dosya, onu okumayan bir oturumun her isteğinde token'larını tasarruf ettirir.
- **Maliyet:** onu okuyan bir oturum, her biri oturumun bağlamını yeniden okuyan **4 ek tur** öder; ve her yeni dosyanın harita satırı her oturuma yüklenir.
- **Kurallar:** görevlerin yarısının okuyacağı bir dosya çekirdekte kalır; birlikte okunan küçük dosyalar bir olur.
- **Karar:** bir bölme, çekirdeğin bir oturuma maliyetinin %10'luk net tasarrufundan itibaren önerilir.

**Kalibrasyon, bedava, Örnek 4'ün çalıştırmaları üzerinde.** Her çalıştırma, gerçekte okuduğu dosyalarla örneğin bir görevi olarak sayıldı:

| Okuma başına ek tur | Bu depo | İkinci proje |
|---|---|---|
| 1 | +%66 | +%27 |
| 2 | +%63 | +%17 |
| 3 | +%60 | +%6 |
| **4** | **+%57: böl** | **−%4.7: tut** |
| 6 | +%52 | −%26 |

- 4, her iki projeye de ölçülmüş işaretlerini veren en küçük tam sayıdır. Çalıştırmaların kendileri okuma başına 1.8 ve 2.9 ek tur aldı.
- Kurallar uygulandığında ikinci proje her zaman okunan iki kural dosyasını çekirdekte tuttu ve hiçbir bölme önermedi. Bu deponun üç kodlama görevinin hepsi paneli değiştirdi, bu yüzden her çalıştırmada üç konu dosyası okundu ve kurallar onları çekirdekte tutardı.
- **Gerçek işin bir örneği önemlidir.** Bu deponun kendi kayıtlı oturumlarında (24 tane), hiçbir konu dosyası oturumların %21'inden fazlası tarafından okunmadı. Hepsi aynı alana dokunan üç görev kötü bir örnektir.

**Doğrulama** (başsız çalıştırmalar, $3.23):

| Durum | Sonuç |
|---|---|
| Bu deponun eski tek dosyalı çekirdeği (91 KB) | "böl", +%49.6: çekirdek 89.5 → 10.3 KB, 8 yeni dosya; yazma 509 satırın 509'unu kelimesi kelimesine taşıdı |
| İkinci projenin özgün çekirdeği (50.8 KB) | "olduğu gibi kalsın", +%6.2: her görevin ihtiyaç duyduğu kurallar çekirdekte kaldı; öneri boyut sınırını yükseltmek |
| Küçük, düzenli bir bilgi tabanı (2.9 KB) | bölünecek bir şey yok; tam geçiş düzeltilecek bir şey bulmadı |
| Bu deponun bölünmüş bilgi tabanı | düzenleme, denetimin 4 eskimiş başvurusunu 2 değişiklikle düzeltti; günlük tam olarak yeniden oynatıldı |

Çalıştırmaların gösterdiği dört küçük hata düzeltildi: yanlış kabuk aracıyla başlatılan bir betik, okumak yerine bir kabuk komutu deneyen bir alt ajan, boş bir değişiklik listesi için belirsiz bir mesaj ve uzun bir satırın ilk 80 karakterini gösteren bir liste; bu yüzden ortasındaki bir değişiklik görünmüyordu.

**Boyut sınırını aşan konu dosyaları (0.2.1).** İkinci projede çekirdek bölmeden sonra düzendeydi, ama konu dosyaları 1.7 MB'a büyümüştü, 14'ü 25 KB'lık boyut sınırının üstündeydi ve hiçbir düğme onlara dokunmuyordu. Optimize edici artık onları da tek seviyede ve bölümlere göre böler; bunu ilk olarak bir oturum, kullanıcının isteği üzerine elle yapmıştı. Projenin ve o elle bölmeden önce alınmış bir kopya üzerindeki doğrulamasının ve canlı denetiminin gösterdikleri:
- **Çekirdekteki yer önemlidir.** Kopyada ilk plan elle bölmenin her taşımasını korudu ve çok daha ileri gitti: harita cümleleri çekirdeği boyut sınırının üstüne taşıyacak 62 yeni dosya. Öğelerinden dördü yazıldı. O zamandan beri modele çekirdekte ne kadar yer olduğu söyleniyor ve sonraki plan 7 yeni dosya önerdi: çekirdek 19.1'den 19.6 KB'a büyüdü, 20 KB'lık sınırının içinde. Sınırı aşan 13 dosyadan 5'ini böldü ve 8'ini, her birini nedeniyle birlikte, bütün olarak tuttu (alt bölümü olmayan tek bir bölüm ya da kayıtlı hiçbir oturumun okumadığı bir dosya).
- **Bir konu dosyasının bölünmesi token olarak az kazandırır.** Bir konu dosyasının bedeli yalnızca bir görev onu okuduğunda ödenir. 5 bölmenin her biri, oturum başına 8k ile 128k token arasında ($0.00–0.03) küçük bir kayıp olarak tahmin edildi ve yalnızca boyut sınırı için önerildi. Boyut sınırının yine de bir nedeni var: Claude Code'un Read aracı bir seferde yaklaşık 25k token döndürür, bu yüzden daha büyük bir dosya asla tamamıyla okunmaz.
- **Denetim kısır bir döngüye girdi.** Projede, elle bölmeden sonra 67 tekrar saydı: 42'si bir bölmenin bilerek yerinde bıraktığı başlıklardı, 4'ü yeni dosyaların başlık satırlarıydı, 1'i taşınan bir bölümün göstergesiydi, 19'u düzenlemenin zaten iki kez olduğu gibi tuttuğu aynı biçimdeki kayıtlardı ve 1'i bilerek tutulan gerçek bir tekrardı. Denetim artık başlıkları ve başlık satırlarını dışarıda bırakır; düzenlemenin tuttuğu bir bulgu kaydedilir ve metni değişene kadar kararın dışında bırakılır. Kopyada, düzeltmelerden sonra karar tek bir düzenlemede duruldu.
- **İki kez değil, bir kez.** İlk canlı plan bölmesinden sonra 5 dosyayı sınırın üstünde bıraktı, bu yüzden sonraki denetim başka bir plan istedi. Bir dosyayı sınırın üstünde bırakan bir bölme artık ya daha da bölmeli ya da o dosyanın neden bütün kaldığını söylemelidir; kişinin dışarıda bıraktığı bir bölme de bütün olarak tutulmuş diye kaydedilir.
- **Maliyet:** kopya üzerindeki doğrulama, başsız çalıştırmalarda $11.21; canlı denetim, yaklaşık $5.

### Bu deneyin sınırları

- **Tek model.** Sınav kısa sorular sordu; davranış testi (Örnek 4) gerçek kodlama görevleri verdi, ama proje başına yalnızca 2 ya da 3 görev, her biri yerleşim başına iki kez çalıştırıldı.
- **Sınav yalnızca ilk depoda çalıştı.** İkinci proje makineyle ve bağımsız bir model geçişiyle denetlendi ve davranış testine katıldı.
- **2. aşama çalıştı,** dikkatle, ilk deponun bölünmüş bilgi tabanında ve ikinci projenin bir konu dosyasında.
- **Tasarruf tahmini geçmiş işin bir projeksiyonudur,** yeni yerleşimle yapılan işin bir ölçümü değil.
- **Puanlayıcının kendisi bir modeldir.**
- **Optimize edicinin dengesi iki projede** ve bir avuç çalıştırmada kalibre edildi. Bir bölmeden sonra denetimin "Topic file reads" bölümü gerçek okumaları ölçer.
- **Sıradaki:** yeni yerleşimle gerçek çalışma oturumları, yerel dökümlerden ölçülerek.

### Verinin nereye gittiği

- **Her şey makinende çalışır,** kendi Claude Code'un üzerinden. Model çağrıları Claude Code'un senin için yaptıklarıdır; mod başka hiçbir yere hiçbir şey göndermez.
- **Tasarruf tahmini** yalnızca Claude Code'un projeye ait yerel dökümlerini okur ve hiçbir model çağrısı yapmaz.
- **Yedekler, envanterler, raporlar, tahminler ve sınav sonuçları** projede kalır (`AI/.kb/`).
- **Yöntem tarafından hiçbir şey commit edilmez ya da push edilmez.**
- **Aynısı modun skill'leri için de geçerlidir** (bkz. [PRIVACY.md](../PRIVACY.md)).

## Token Diyeti

### Sorun

Her istek yalnızca konuşmayı değil, oturumun araçlarını da taşır: yerleşik araçların açıklamaları, istenince yüklenebilen her araç için bir satır (çoğu MCP sunucusunun araçları), MCP sunucularının talimatları, skill'lerin listesi, özel ajanlar. İstem önbelleği bunu ilk istekten sonra ucuz yapar, bedava değil: her istekte önbellekten okunur, bir oturum ya da ajan başladığında veya önbellek dolduğunda yeniden yazılır ve her alt ajan kendi kopyasını taşır. Belirli bir projede çoğu hiç kullanılmaz.

### Önce ne ölçtük

Claude Code'un yerel dökümleri, konuşmanın yanında her isteğin biçimini kaydeder: sistem bloklarını, tam araç listesini ve eklediği listeleri. Böylece bir projenin neyi taşıdığı ve neyi kullandığı, API'ye bir istek olmadan bedava ölçülebilir.

Ölçtüğümüz depoda (on günde 30 etkileşimli oturum, yaklaşık 12 900 istek), en yeni istek şunu taşıyordu:

| Her isteğin taşıdığı | Boyut | O oturumlarda hiç kullanılmayan |
|---|---|---|
| Araçların şemaları (21) | ~24.2k token | 4 yerleşik araç, ~3.6k token |
| İstenince yüklenen araçların listesi (366 ad) | ~3.9k token | 15 bütün MCP sunucusu, yaklaşık 110 araç, ~1.2k token |
| MCP sunucularının talimatları (5) | ~2.2k token | hepsi |
| Skill'lerin listesi (47) | ~6.1k token | 42'si |
| Özel ajanların listesi (7) | ~1.1k token | çoğu |

İstek başına yaklaşık 4.8k token güvenle çıkarılabilirdi (kullanılmayan yerleşik araçlar ve kullanılmayan sunucuların satırları), sunucuların talimatlarıyla yaklaşık 7k. Haftada yaklaşık 9 000 istekte ve kullanılan modelin önbellek okuma fiyatıyla bu haftada kabaca $9–13 eder, artı oturum başına bir önbellek yazımı. Bu bir alt sınırdır: alt ajanlar aynı araçları taşır.

Aynı dökümler bir ajanın ne sıklıkla takıldığını gösterir: aynı makinedeki 24 projede 142 etkileşimli oturum boyunca, döngü kuralımızın bir yeniden oynatımı **10 oturumda 0.28 "takılmış görünüyor" penceresi** çıkardı. Dördünden üçü gerçekti (aynı MCP zaman aşımı dört ya da beş kez), biri sınırda bir durumdu. Ve öğrenmeye değer neredeyse hiçbir ortam bilgisi bulmadı (eksik bir program ve işleyen biçimi): hiçbiri üç oturumda doğrulanmadı. Örnek, çoğunlukla büyük bir modelde, dikkatli bir kişinin işidir; başkaları ikisinden de daha fazlasını görebilir.

Bu yüzden, yapmadan önce karar sayıları belirledik: döngü işareti yalnızca 10 oturumda bir takılmış pencerenin üstünde bir ses ve bir bildirim alacaktı ve ortam bilgileri yalnızca beş ya da daha fazla oturumu olan projelerin üçte birinde oluşursa yapılacaktı. İkisi de olmadı: yalnızca döngü işaretinin sayacı yapıldı ve bilgiler bekliyor.

### Bir aracı çıkarmak önbelleğe ne yapar

Küçük bir modelde başsız çalıştırmalarla denetledik, toplam yaklaşık $0.04:

- **Bir mod bir aracı oturumdan çıkarabilir** (`tool.list` hook'u): sonraki istek 3 şema daha az taşır ya da bir MCP sunucusu için, istenince yüklenen listedeki araçlarının satırlarını (111 yerine 92 ad). Sunucuların talimatları kalır: yalnızca ölçülebilirler.
- **Süren bir konuşma, önceden bildirdiği araçları** sonraki sıkıştırmasına kadar korur ve önbelleği yerinde kalır. Yalnızca listelenen araçlar, konuşmaya bir yeniden yazım değil, kısa bir not eklenerek sonraki turda listeden çıkar.
- **Sürdürülen bir konuşma da önbelleğini yeniden yazmaz.**
- **İstenince yüklenen listenin bir satırı 10–11 token'a mal olur** (40–45 karakter).

Bu yüzden araçlar yalnızca bir basışla çıkarılır ve sayfa değişikliğin sonraki oturumdan ya da sıkıştırmadan itibaren geçerli olduğunu söyler.

### Bir araç ne zaman önerilir

Bir araç yalnızca, son kullanımından beri en az 14 günü kapsayan en az 10 etkileşimli oturum onsuz geçtiğinde önerilir; eksikliği pahalı olan seyrek bir araç bunun üç katını ister. Çalışma yüzeyi, kişinin kendi araçları ve web asla önerilmez.

**Yaparken çıkan bir ders:** ölçüm en yeni 30 oturumu tutar ve yoğun bir proje 30 oturumu yaklaşık bir haftada doldurur (bizim depomuzda on gün, bir diğerinde sekiz). Bu yüzden "14 gün" asla karşılanamazdı ve hiçbir şey asla önerilmezdi. Tüm geçmiş tekrar tekrar okunmak için çok büyüktür (bir proje için birkaç yüz megabayttan birkaç gigabayta dökümler). Çözüm bunun yerine küçük bir defter tutar: okunan her oturum, günüyle ve her aracın son kullanım günü, 60 gün boyunca. Aynı artımlı okumayla doldurulur ve kanıtın pencereden daha fazla güne yayılmasına izin verir. Yeni bir kurulumda ilk öneri, iki haftalık geçmiş birikince gelir.

**Canlıda ne gördük:**

- Ölçüm 362 MB dökümü yaklaşık iki saniyede okudu; yeni bir şey olmayan sonraki okuma anlıktı.
- Çıkarılan bir araç yeni bir oturumun araç listesinden kayboldu: motorun günlüğü `6 removed` dedi ve bağlam dökümünün MCP araç sayısı çıkarılan sunucunun beş aracı kadar düştü.
- Bir anahtar hemen etki eder: araçlar çıkarılmışken, bir modun başlangıcı ya da yeniden yüklenmesi motordan oturumun araçlarını yeniden ister; anahtar çevrildikçe sayı iki rakam arasında gidip geldi.
- İki motor davranışı kodu şekillendirdi: motor araç listesini bir turda en çok bir kez ister, bu yüzden çıkarıldıktan hemen sonra geri getirilen bir araç yalnızca sonraki turda döner; ve bir modun araç listesini kendi okuması modun kendi hook'unu atlar, bu yüzden ölçüm çıkarılanı kendi kaydından dışarıda bırakır.

### Bilgi tabanı için kural kanıtı

Bilgi tabanının öğrenmesi artık bir komut ya da ortamla ilgili bir kurala bir dedektör verebilir: kuralın ne zaman önem taşıdığı, ne zaman geçerli kaldığı ve ne zaman kalmadığı için kabuk komutları ve çıktıları üzerinde desenler. Öğrenmenin betiği bir dedektörü yalnızca projenin en az iki oturumunda geçerli kaldığı yerde alır ve denetim her birini en yeni 30 etkileşimli oturumda sayar (bkz. [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.tr.md#kural-kanıtı)).

Bir tuzağı olan küçük bir projede ücretli bir doğrulama (toplam $0.76, Kasım 2026): küçük bir modelde iki oturum testleri orada başarısız olan bir komutla çalıştırdı ve işleyen biçimi buldu; büyük bir modelde öğrenme kaydı kanıtı ve bir dedektörle yazdı ve betik onu dört oturumda aldı. Skill'in ilk ifadesi, dedektörün "çelişti" desenini, kuralı öğreten ve onu doğrulayan başarısızlığın kendisi yaptı; ifade düzeltildi ve bir yeniden çalıştırma doğru bir dedektör verdi. Oturumlar hiçbir tuzakla karşılaşmadığında, ölçütünün dediği gibi öğrenme hiçbir şey yazmadı.

### Ne yapmaz

Hiçbir model çağırmaz, basmadan hiçbir şeyi değiştirmez, süren bir konuşmanın araçlarına asla dokunmaz, onlar için hiçbir dosya yazmaz ve bir ajanı asla durdurmaz. Ne okuduğu ve ne tuttuğu [PRIVACY.md](../PRIVACY.md#the-token-diet) dosyasındadır.

## Eşikte sıkıştırma

### Sorun

Her istek tüm konuşmayı istem önbelleğinden okur. Token başına bu ucuzdur, ama her istekte yeniden ödenir, bu yüzden uzun bir konuşma her turla daha pahalıya gelir. Bir sıkıştırma konuşmanın yerine bir özet koyar ve ondan sonraki her istek daha az taşır. Claude Code yalnızca pencerenin sınırına yakın (dökümlerimizde %93–97'de) ya da yaklaşık bir saat boşta kaldıktan sonra kendiliğinden sıkıştırır. 1M'lik bir pencerede bir konuşma, bundan çok önce birkaç yüz bin token taşıyabilir.

Bir sıkıştırmanın da bir bedeli vardır: bir özet çağrısı, önbelleğe yazılan yeni bir taban, bir bekleme (medyanda 83 saniye) ve kaybolan ayrıntılar; böylece Claude dosyaları yeniden okuyabilir. Soru, daha erken sıkıştırmanın karlı olup olmadığı ve hangi noktadan itibaren olduğuydu.

### Önce ne ölçtük

Claude Code'un yerel dökümleri her isteğin kullanımını ve her sıkıştırmayı, öncesindeki ve sonrasındaki token'larla kaydeder. Böylece kural, hiçbir şey yapılmadan önce ücretsiz olarak yeniden oynatılabildi:

- **Yeniden oynatım:** her ana konuşma, istek istek, kural her turun sonunda denetlenerek. Claude Code'un kendi sıkıştırmaları, gerçek sıfırlamalar olarak oldukları yerde kalır.
- **Araya eklenen bir sıkıştırmanın bedeli:** bağlamı önbellek okuma fiyatıyla okumak, gerçek sıkıştırmaların medyanı boyutunda (25k token) bir özet çıktı fiyatıyla ve yeni tabanı önbelleğe yazmak.
- **Taban**, bir isteğin bir sıkıştırmadan hemen sonra taşıdığı şey (çoğunlukla araçlar ve talimatlar): gerçek sıkıştırmalardan sonra görülen tabanların medyanı, en az oturumun en küçük isteği artı özet. Bu temkinli seçimdir; yalnızca ikincisini saymak sonucu bir yüzde puanından az değiştirdi.
- **Tasarruf:** sonraki her istek, sıkıştırmanın çıkardığı token'lar için, onlara gerçekten ödediği fiyattan (önbellek okuma, önbellek yazımı ya da girdi) ödeme yapmaz; advisor'ın çağrıları da aynı şekilde, kendi girdilerine kadar.

**Ölçtüğümüz depo** (60 gün: 29 ana konuşma, 6 362 istek, advisor ile API fiyatlarıyla $961; 26 gerçek sıkıştırma):

| Eşik | Yeni sıkıştırmalar | Bedelleri | Tasarruf (istekler + advisor) | **Net** | Maliyetteki payı | Eklenen bekleme |
|---|---|---|---|---|---|---|
| %20 (+100k) | 82 | $110 | $292 + $50 | **$231** | %24.1 | 109 dk |
| %30 | 42 | $58 | $241 + $44 | **$227** | %23.6 | 56 dk |
| %40 | 28 | $39 | $204 + $35 | **$201** | %20.9 | 37 dk |
| **%50** | **18** | **$25** | **$149 + $22** | **$146** | **%15.2** | **24 dk** |
| %60 | 11 | $16 | $126 + $17 | **$127** | %13.2 | 15 dk |
| %75 | 9 | $13 | $76 + $16 | **$79** | %8.2 | 12 dk |

**Aynı makinedeki tüm projeler** (131 ana konuşma, 80'i 1M'lik pencerede, 78 778 istek, API fiyatlarıyla $11 811; 252 gerçek sıkıştırma, 231'i Claude Code'un kendisinin), 200k token'lık bir korumayla:

| Eşik | Yeni sıkıştırmalar | **Net** | Maliyetteki payı | Eklenen bekleme |
|---|---|---|---|---|
| %30 | 499 | $2 741 | %23.2 | 665 dk |
| %40 | 347 | $2 481 | %21.0 | 463 dk |
| **%50** | **232** | **$2 062** | **%17.5** | **309 dk** |
| %60 | 176 | $1 762 | %14.9 | 235 dk |
| %75 | 129 | $1 024 | %8.7 | 172 dk |

Karar sayısını yeniden oynatımdan önce belirledik: özellik yalnızca %30 ile %60 arasındaki bir eşik ana konuşmaların maliyetinin %10'undan fazlasını kazandırırsa yapılacaktı. Hepsi kazandırdı. %40'ın altında tasarruf neredeyse büyümez, sıkıştırmalar ve bekleme ise büyür; varsayılan %50 olarak kalır.

**Yeniden oynatımın görmediği:** bir sıkıştırmadan sonra yeniden okunan dosyalar, kaybolan ayrıntılar ve yanıtların kalitesi. İş başındaki alt ajanlar için beklemeler de; bunlar yalnızca sıkıştırma sayısını düşürür. Yani rakamlar para için bir üst sınırdır ve kalite hakkında hiçbir şey söylemez. Bu yüzden panel ilk olarak varsayılan bir ipucuyla çıktı (0.2.0); 0.2.1'den beri varsayılan olarak kendisi sıkıştırır ve tek bir anahtar ipucunu geri getirir.

### Kural

- **Eşik:** bağlam penceresinin bir payı, varsayılan olarak %50, 5'lik adımlarla %20'den %90'a ya da kapalı.
- **Koruma:** bağlam ayrıca son tabanın üzerine 200k token büyümüş olmalıdır. Yeniden oynatımdaki taban 67–139k token'dı, 1M'lik bir pencerenin %7–14'ü, ama 200k'lık bir pencerenin %35–70'i; bu yüzden koruma olmadan düşük bir eşik 200k'lık bir pencereyi her turdan sonra sıkıştırırdı. Onunla, 200k'lık bir pencere neredeyse hiç koşulu sağlamaz ve orada Claude Code'un kendi sıkıştırması yeterlidir. 1M'lik bir pencerede koruma %30'un üstünde nadiren önemlidir.
- **%90'ın üstünde asla:** orada önce Claude Code'un kendi sıkıştırması gelir.
- **Yalnızca bir turun sonunda, ölçülmüş olarak:** bir alt ajan ya da workflow çalışması iş başındayken değil (sonucu zaten özetlenmiş bir konuşmaya gelirdi), bir sıkıştırma beklerken ya da çalışırken değil ve sonuncusundan sonraki 10 dakika içinde değil.
- **Varsayılan olarak kendiliğinden (0.2.1'den beri):** mod `/compact`'ı kendisi çalıştırır, ses ya da toast olmadan. Otomatik anahtar kapalıyken bir ipucu: başlıktaki `▾` nabız gibi atar, bağlamın sayfası şimdi sıkıştırmanın istek başına ne kazandıracağını söyler (tabanın üzerindeki token'lar önbellek okuma fiyatıyla) ve döngüde bir kez bir ses ve bir toast gelir.
- **İki profil:** genel seçenekler ya da oturumun kendi ayarları; 0.2.1'den beri varsayılan olarak bunlar geçerlidir. Bir oturum başlangıcında ikisinin bir kopyasını tutar; böylece başka bir oturumda yapılan bir değişiklik yalnızca yeni oturumlara ulaşır ve bir `/resume` oturumun sahip olduklarıyla devam eder.

### Canlı denetimin gösterdikleri

1M'lik bir pencerede canlı bir denetim toplamda yaklaşık $4.70 tuttu, çoğu bağlamı doldurmak için:

- **Taze bir oturum** 77.8k token'da (%8) başladı, yani tabanı 77.8k idi ve eşik ne olursa olsun yaklaşık %28'in (taban + 200k) altında hiçbir ipucu gelemezdi.
- **Bağlamı doldurmak**, üç büyük kaynak dosyasını okuyarak onu $3.42'ye 452k token'a çıkardı. Yaklaşık 220k token ve $2–2.50 tahmin etmiştik: dosya okuyucu her satırı numaralandırır ve dil dosyalarının metni token bakımından yoğundur, bu yüzden 374k'ya ulaştı.
- **İpucu** bir sonraki turun sonunda geldi, %40'lık bir eşikle %45'te: sıkıştırmanın istek başına yaklaşık $0.07 kazandırdığını söyleyen bir toast (tabanın üzerindeki 374k token, milyon başına $0.20'den), ses, nabız gibi atan `▾` ve sayfadaki sarı satır. Ondan sonraki tur ne toast'u ne de sesi tekrarladı.
- **Kendiliğinden sıkıştırma**, anahtar açıldıktan sonra bir sonraki turun sonunda çalıştı: 452 567 token'dan 17 005'e, 48 saniyede, yaklaşık $0.41'e. Bir sonraki istek yeni tabanı ölçtü: 78.1k.

Bize öğrettiği dört şey, her biri yayından önce düzeltildi:

- **Mod yalnızca bir turun sonunda karar verir**; orada taze bir ölçüm gelir ve Claude boştadır. Otomatik modu açmak bir sonraki yanıt bitene dek hiçbir şey yapmadı ve bu bir hata gibi göründü. Sayfanın `Sonraki` satırı artık bağlam noktayı geçince ne geleceğini söylüyor (`tur sonunda: sıkıştırma`, `tur sonunda: ipucu` ya da ipucu geldiyse `ulaşıldı`), yalnızca noktanın nerede olduğunu değil.
- **Bir sıkıştırma ile bir sonraki istek arasında** henüz bir taban yoktur. Sayfa `henüz yok` diyordu ve bu bir hata gibi okunuyordu; artık `sonraki istekte ölçülür` diyor.
- **Bağlamın `~` işareti** (bir istek onu ölçene dek bir tahmin), bağlamın satırı sayfaya taşındığında kaybolmuştu, bu yüzden sayfa tahmini bir ölçüm gibi gösteriyordu; geri geldi.
- **İpucunun sesi** geçerli profil yerine genel seçeneği izliyordu, bu yüzden bir oturumun kendi profili onu susturamıyordu; artık toast'un yaptığı gibi profili izliyor.

### Ne yapmaz

Hiçbir dosya okumaz ve hiçbir ağ çağrısı yapmaz. Otomatik anahtar olmadan hiçbir şey çalıştırmaz: sıkıştırmayı sen onaylarsın. Onunla, `/compact`'ı sanki yazılmış gibi çalıştırır, yalnızca bir turun sonunda ve bir ajan iş başındayken asla.

## Delegasyon ipuçları: alt görevler için model ve effort

> **Araştırma, kapandı.** Hiçbir şey yapılmadı. Aşağıdaki planın üç adımı çalıştı: taşıyıcı testi ([Taşıyıcı testinin gösterdikleri](#taşıyıcı-testinin-gösterdikleri)), model ve effort merdiveni ([Merdivenin gösterdikleri](#merdivenin-gösterdikleri)) ve gerçekçi görevlerde A/B testi ([A/B testinin gösterdikleri](#ab-testinin-gösterdikleri)). A/B testi bir tasarruf bulmadı, bu yüzden son adım çalışmıyor.

### Fikir

Bir istek bölünebildiğinde model, parçalarını alt ajanlara devredebilir ve her parçaya uyan bir model ve effort düzeyi verebilir. Dosyalar ya da bir veritabanı üzerinde bir arama, en yetenekli modeli en yüksek effort'unda gerektirmez.

İpucu modele üç yoldan biriyle ulaşırdı (aşağıya bak):
- istekle birlikte, modun eklediği kısa bir not olarak;
- projenin talimatlarında;
- ya da mod onu kendisi, ajanın türüne göre uygular.

Bu, "her şey paralel" modunun yalın karşıtıdır:
- yalnızca bölmenin anlamlı olduğu yerde uygulanır;
- az ajan kullanır;
- her ajan, parçasını hâlâ iyi yapan en ucuz ayarı alır.

### Paranın gittiği yer

Rakamlar bu deponun yerel Claude Code günlüklerinden, API fiyatlarıyla, herhangi bir değişiklikten önce gelir:
- **Maliyetin yaklaşık %80'i ana konuşmaydı** ve yaklaşık %20'si alt ajanlardı.
- **Toplam maliyetin yarısından fazlası bağlamı istem önbelleğinden yeniden okumaktı.** Önbelleğe yazmak yaklaşık dörtte biriydi. Düşünme dahil tüm çıktı yaklaşık beşte biriydi.
- **Alt ajanların düşünmesi maliyetin yaklaşık %4'üydü.**
- **Model bir alt ajan için kendiliğinden hiçbir model ya da effort seçmedi.** Her alt ajan ana modeli ve oturumun effort'unu miras aldı.

Olası kazançlar için bunun anlamı:
- **Alt ajanların effort'unu düşürmenin tek başına küçük bir tavanı vardır.** Yalnızca turları ve okumayı da keserse daha büyük bir tavanı vardır ve bunu henüz bilmiyoruz.
- **Arama ve araştırma alt ajanları için daha ucuz bir modelin daha büyük bir tavanı vardır.** Küçük bir modelin token'ları büyüğünkinin bir kesrine mal olur.
- **Ana bağlamı küçük tutan delegasyon en büyük bloğu hedefler,** ama bu bir hipotezdir, bir bulgu değil. Devretmek de bir şeye mal olur: her alt ajan soğuk başlar, sistem istemi ve proje talimatlarıyla.

### İpucunu taşımanın üç yolu

1. **Projenin talimat dosyasında bir satır.**
   - Claude Code'un araç talimatları modelin bir alt ajanın effort'unu yalnızca kullanıcı, proje talimatları ya da bir skill istediğinde ayarlamasına izin verir, bu yüzden bu kabul edilen bir kaynaktır.
   - `AGENTS.md` okuyan diğer araçlar da onu görür.
2. **Modun bir kişinin yazdığı bir isteme eklediği kısa bir not.** Motorun kendi mesajlarına asla eklenmez ve konuşmada kalır, bu yüzden kendi maliyeti de ölçülür.
3. **Modun kendisinin, ajan türüne göre, istemsiz yönlendirmesi:** örneğin arama ajanları daha küçük bir modelde. Modelin yargısına bağlı değildir.

Bir workflow yalnızca kullanıcı kendi sözleriyle bir tane istediğinde başlatılır. Bir ipucu en çok modelin bir tane önermesini sağlayabilir.

### Ne ölçeceğiz

**Hipotezler:**
- Daha küçük bir modelde ya da daha düşük effort'ta arama görevleri, çok daha düşük toplam maliyetle aynı doğrulukta yanıtlanır.
- Üç taşıyıcı, modelin olması gereken yerde bir model ya da effort ayarlama ve olmaması gereken yerde bırakma sıklığında farklılaşır.
- İpucuyla model, bölmeye uygun görevleri devreder, diğerlerini değil, toplam maliyeti yükseltmeden.
- Delegasyon ana bağlamın daha yavaş büyümesini sağlar.
- Kalite düşmez.

**Adımlar:**
1. **Bir taşıyıcı testi** (yapıldı, aşağıya bak): model her taşıyıcıyla bir model ya da effort ayarlıyor mu? Bu adım puanlama gerektirmez.
   - Ayrıca her istemde bir ipucunu, oturumda bir kez bir ipucuyla karşılaştırır.
   - Panelde önceden verilmiş bir iznin bir workflow başlatmaya yetip yetmediğini denetler.
2. **Sıkıştırmanın etkisi** (1. adımdan sonra bırakıldı): konuşma sıkıştırıldıktan sonra model hâlâ bir ipucuna uyuyor mu? Uymuyorsa mod, bir sıkıştırmadan sonra ipucunu tekrarlayabilir.
3. **Bir model ve effort merdiveni** (yapıldı, aşağıya bak):
   - arama görevlerinde bir temel çizgiye karşı birkaç model ve effort düzeyi;
   - basit görevlerde ana konuşmanın effort'u.
4. **Gerçekçi görevlerde bir A/B testi** (yapıldı, aşağıya bak): bölmeye uygun ve uygun olmayan, ipuçlu ve ipuçsuz.
5. **Seçenek açıkken gerçek iş** (4. adımdan sonra bırakıldı: böyle bir seçenek yok).

**Her adım için kurallar:**
- Görev başına toplam maliyet sayılır (turlar ve okuma dahil), yalnızca düşünme token'ları değil.
- Doğruluk kör puanlanır ve her durum iki kez çalışır.
- Her adımın bir durdurma kuralı vardır ve bütçesi çalışmadan önce onaylanır.
- Testler, uzak deposu ve MCP sunucusu olmayan bir kum havuzu kopyasında çalışır.

Ölçümler kalite kaybı olmadan bir kazanç göstermedikçe hiçbir şey yayınlanmaz. Yayınlanırsa bir seçenektir, varsayılan olarak kapalı. Model başına maliyet görünümü bunun parçası değildir.

### Taşıyıcı testinin gösterdikleri

**Nasıl çalıştı.**
- Uzak deposu ve MCP sunucusu olmayan bu deponun bir kopyasında, Claude Code'un komut satırı (`claude -p`) üzerinden, yüksek effort ayarında en büyük modelde, salt okunur araçlarla.
- İpucu kısa bir paragraftı: birkaç dosya üzerindeki bağımsız aramaları alt ajanlara böl; düz arama ve okumayı düşük effort'ta küçük modelde; kodu yargılamayı ya da değiştirmeyi orta effort'ta orta modelde; zor akıl yürütme için büyük model; bölünmeyen bir görevi kendin yap.
- Dört kurulum:
  - ipucu yok;
  - ipucu projenin talimat dosyasında bir satır olarak;
  - ipucu bir kişinin yazdığı her isteme eklenmiş;
  - ipucu oturumda bir kez eklenmiş.
- İki tür görev:
  - altı istemlik oturumlarda küçükler: dosyalar arasında üç arama, bir dosyalık üç soru;
  - dosyaya göre iyi bölünen, her biri kendi oturumunda, ipuçlu ve ipuçsuz, iki kez olmak üzere üç büyük görev. Kaynak klasördeki her dışa aktarılan fonksiyonu listelemek, her test dosyasının neyi kapsadığını haritalamak ve 21 çeviri dosyasını eksik anahtarlar için denetlemekti.
- Bir workflow başlatmak için önceden verilmiş bir izin çeviri görevinde denendi.
- **34 çağrı, API fiyatlarıyla $12.73.**

| Kurulum | Çağrı | Devreden çağrı | Alt ajan | Ayarlanan model ve effort | Maliyet |
|---|---|---|---|---|---|
| küçük görevler, dört kurulumun hepsi | 20 | 0 | 0 | – | $4.00 |
| büyük görevler, ipucu yok | 6 | 0 | 0 | – | $3.39 |
| büyük görevler, her istemde ipucu | 6 | 2 | 9 | 9'un 9'u | $3.15 |
| çeviri görevi, workflow önceden izinli | 2 | 2 | 2 | 2'nin 2'si | $2.20 |

**Ne bulduk.**
- **Model devrettiğinde ipucuna hep uydu.** 11 alt ajanın hepsi, ipucunun dediği gibi küçük modelle ve düşük effort'la başlatıldı. Önceki günlüklerde 346 alt ajan çağrısının hiçbiri bir model ya da effort ayarlamadı.
- **Nadiren devretti.**
  - Küçük görevlerde hiç devretmedi. Bu haklı bir karar: birkaç arama onları yanıtladı.
  - Büyük görevlerde 6'da 2 kez devretti ve aynı görevde değil: ilk çalıştırma fonksiyon listesini böldü, ikincisi çeviri denetimini.
- **Burada devretmek daha çok mal oldu, daha az değil.** İki devreden çağrı, ipucusuz aynı görevden (iki çalıştırmanın ortalaması) %4 ve %22 daha pahalı ve daha yavaştı.
  - Yerleşik bir arama ajanı zaten küçük modelde çalışıyor, bu yüzden onu ayarlamak hiçbir şeyi değiştirmedi.
  - Her alt ajan soğuk başlar ve bu, daha küçük ana bağlamın tasarruf ettirdiğinden fazlasına mal oldu.
- **İpucunun maliyete etkisi gürültünün içindeydi.**
  - Büyük görevlerin ilk çalıştırması ipucuyla %27 daha ucuzdu ve tekrarı %17 daha pahalıydı; ikisi birlikte %7 daha ucuz.
  - Aynı kurulum iki çalıştırma arasında %25–40 değişti.
- **Önceden izin verilen bir workflow hiç başlatılmadı.** Model bunun yerine tek bir alt ajan başlattı. Bu yüzden varsayılan bir öneri olarak kalır: model bir workflow önerebilir ve kişi onu başlatır.
- **Yanıtlar** her çiftte eşleşti. Doğruluk bu adımda puanlanmadı.

**Ne anlama geldiği.**
- Bir ipucu alt ajanlara bir model ve bir effort taşır; bunu daha önce hiçbir şey yapmıyordu.
- Tek bir isteme sığan görevlerde maliyeti düşürmedi. Daha küçük bir ana bağlam yalnızca uzun bir oturumda karşılığını verebilir.
- Gerçekçi görevlerde A/B testinin (4. adım) sorusu budur. Sıkıştırma adımı (2. adım) bırakıldı: delegasyon bu kadar nadirken, sönen bir ipucu ölçülemezdi.

**Hatalar.**
- **Maliyet sayımı.** Test çalıştırıcımız önce her sürdürülen çağrının maliyetini bildirildiği gibi saydı. Bu rakam oturumun çalışan toplamıdır, bu yüzden bütçe $4'da harcanmış göründü ve çalıştırıcı erken durdu. Bir kurulum altı küçük isteminden yalnızca ikisini çalıştırdı. Düzeltildi: her çağrı artık farkı sayıyor.
- **Erken bir sonuç.** İlk çalıştırmanın %27'sini bir eğilim olarak okuduk; tekrar bunun gürültü olduğunu gösterdi.

### Merdivenin gösterdikleri

**Nasıl çalıştı.**
- Aynı kum havuzu kopyasında, her soru belirli bir model ve effort'ta (`--model`, `--effort`), salt okunur araçlarla taze bir başsız oturumda. Modeller: Claude Haiku 5.5 (küçük), Sonnet 5.5 (orta) ve Opus 5.5 (büyük).
- Bu depo hakkında 20 arama sorusu (bir fonksiyonun nerede olduğu, bir değerin ne olduğu, bir listenin neyi tuttuğu), her biri koda karşı denetlenmiş bir yanıt anahtarıyla.
- 10 basit ana konuşma görevi (bir fonksiyonun bir girdi için değeri, bir dosyanın özeti, küçük bir düzenli ifade ya da fonksiyon).
- Her soru her ayarda iki kez; yanıtlar kör puanlandı, bir sorunun tüm yanıtları birlikte karıştırılarak.
- **360 çalıştırma ve 32 puanlama, yaklaşık $12.40.**

| Arama soruları | Puan | Çalıştırma başına maliyet | Süre |
|---|---|---|---|
| Küçük model, düşük effort | 0.90 | $0.002 | 6 sn |
| **Küçük model, orta effort** | **0.95** | **$0.002** | 6 sn |
| Orta model, düşük effort | 0.95 | $0.024 | 6 sn |
| Orta model, orta effort | 0.95 | $0.015 | 6 sn |
| Büyük model, düşük effort | 1.00 | $0.051 | 8 sn |
| Büyük model, orta effort | 1.00 | $0.043 | 10 sn |
| Büyük model, çok yüksek effort (temel çizgi) | 1.00 | $0.053 | 12 sn |

Basit ana konuşma görevlerinde büyük model düşük, orta ve yüksek effort'ta 1.00, çok yüksek effort'ta 0.95 puan aldı; orada gerçek bir hata yaptı. Orta en ucuzuydu, çok yüksek effort'un %27 altında.

**Ne bulduk.**
- **Ölçütümüz, temel çizginin 0.05 içindeki en ucuz ayardır.** Arama için bu, orta effort'ta küçük modeldir: %97 daha ucuz ve iki kat hızlı.
- **Küçük model yanlış olduğunda, kendinden emin bir şekilde yanlıştı.** Dolaylı bir soru sorulduğunda (panelin bir komutu yazılmış gibi nerede çalıştırdığı), bunu asla yapmadığını iki kez yanıtladı. Orta modelin kaçırmaları hata değil, boşluklardı: eksik bir fonksiyon, yanlış bir sayı. Kendinden emin bir hatanın çok mal olduğu yerde orta model daha güvenli seçimdir, yine de %55–73 daha ucuz.
- **Effort, aramada büyük model için fark yaratmadı.** Düşük ve orta, çok yüksek kadar doğruydu, daha az tur ve daha az zamanla. Aralarındaki maliyet farkları (%4–18) gürültünün içindedir: hangi ayar önce çalışırsa istem önbelleğini yazmanın bedelini öder.
- **Basit ana konuşma görevlerinde çok yüksek effort yardımcı olmadı.**

**Ne anlama geldiği.** Arama alt ajanları için daha ucuz bir model ve daha düşük bir effort, bu sorularda kaliteyi korudu. Sonraki adım, gerçekçi görevlerde A/B testi için gerekçe budur. O da geçerli olursa modun yönlendirme seçeneği bu ayarlardan başlardı. Buradaki her şey gibi varsayılan olarak kapalı olurdu. A/B testi bir tasarruf bulmadı: model neredeyse hiç devretmedi ([A/B testinin gösterdikleri](#ab-testinin-gösterdikleri)).

**Hatalar.**
- **İki yanıt anahtarı fazla katıydı.** Daha ayrıntılı yanıtları cezalandırdılar: biri kararda haklı olarak yer alan ikinci bir fonksiyonu adlandırdı, diğeri kodda tutulan bir varsayılanı da listeledi. İlk puanlamada bu, temel çizgiyi orta modelin altında 0.93'e koydu. Her iki anahtarı yeniden koda karşı denetledik, düzelttik (eskiler saklanıyor) ve bu iki soruyu yaklaşık $0.20'ye yeniden puanladık. Bir anahtar başka bir doğru yanıtı dışlamamalıdır; "yanlışsa" yalnızca gerçek bir hatayı adlandırmalıdır.

**Sınırlar.** Tek küçük depo, kısa sorular, ayar başına iki çalıştırma. Bir alt ajanı başlatmanın maliyeti bu sayılarda yok; taşıyıcı testi onu ölçtü.

### A/B testinin gösterdikleri

**Nasıl çalıştı.**
- Her oturum, bu deponun bilgi tabanıyla birlikte taze bir kopyasında, uzak depo ve MCP sunucusu olmadan, `claude -p` üzerinden, çok yüksek effort'ta büyük modelde: bu çalışmanın ucuzlatmayı amaçladığı ayar. Araçlar: okuma, yazma, testler için kabuk ve alt ajanlar; workflow yok.
- Üç kol:
  - **ipucu yok ve yönlendirme yok** (temel çizgi);
  - **bir kişinin yazdığı her istemde ipucu,** merdivenin ayarlarıyla: arama ve okuma orta effort'ta küçük modelde; kendinden emin bir hatanın çok mal olduğu yerde, kodu yargılama ya da okuma orta effort'ta orta modelde; bölünmeyen bir görev ana konuşmada yapılır;
  - **ipucu olmadan modun yönlendirmesi:** model kendiliğinden bir alt ajan başlatırsa, bir test modu onun modelini ve effort'unu türüne göre ayarlar (arama ajanları: küçük model, genel amaçlı ajanlar: orta model, ikisi de orta effort'ta); diğer ajanlar devralır.
- Bu deponun gerçek isteklerine göre biçimlendirilmiş 10 görev, her biri iki ya da üç istemlik bir oturum:
  - iyi bölünen 5 görev, kod genelinde incelemeler: mod bir komutu ya da süreci nerede çalıştırıyor ve biri başarısız olunca ne oluyor; 24 dilin kuralları; bilgi tabanı araçlarının ne yazdığı; testlerin neyi kapsadığı; renkler ve hareket. Yanıtları yanıt anahtarlarına karşı kör puanlandı.
  - tek bir şeyi değiştiren 5 görev: README'nin bir bölümünü taşımak, İngilizce bir etiketi değiştirmek, zamanlayıcının aralığını değiştirmek, bir test eklemek, Macarca bir etiketi değiştirmek. Her oturumdan sonra bir betik değişikliği, tür denetimini ve her testi denetledi.
- Her görev her kolda iki kez: **60 oturum.** Kollar sırayla çalıştı, böylece istem önbelleği hiçbirini kayırmadı. Bir sorunun altı yanıtının hepsi birlikte, karıştırılıp harfle etiketlenerek puanlandı: 17 sorunun bir anahtarı vardı.
- **Oturumlar için $44.88 ve puanlama için yaklaşık $2.67, toplamda yaklaşık $47.60,** $80'lik kesin bir üst sınırın altında.

| Kol | Maliyet | Oturum başına | Temel çizgiye göre | Daha ucuz görevler | Puan | Alt ajanlar | Zirvede ana bağlam |
|---|---|---|---|---|---|---|---|
| İpucu yok, yönlendirme yok | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Her istemde ipucu | $15.14 | $0.76 | %4 daha pahalı | 10'un 5'i | 0.97 | 1 | 59k |
| Modun yönlendirmesi | $15.20 | $0.76 | %5 daha pahalı | 10'un 4'ü | 0.97 | 0 | 59k |

Puan, kör puanları ve makine denetimlerini birlikte sayar; 1.00 her şeyin doğru olduğu anlamına gelir.

**Ne bulduk.**
- **Model 60 oturumda bir kez devretti.** İpucuyla, renkler ve hareket incelemesinin üçüncü isteminde, ipucunun dediği gibi orta effort'ta orta modelle bir alt ajan başlattı; maliyeti $0.18 oldu. İpucu olmadan hiç devretmedi, bu yüzden yönlendirmenin yönlendireceği bir şey yoktu.
- **Hiçbir kol daha ucuz değildi.** İkisi de temel çizgiden %4–5 daha pahalıya geldi ve her biri 10 görevin yalnızca 4 ya da 5'inde daha ucuzdu. Görev görev fark, %23 daha ucuzdan %33 daha pahalıya kadar uzandı; iki kolda da iki yönde. Bu, taşıyıcı testinin gördüğü iki çalıştırma arasındaki yayılımdır (%25–40), kolun bir etkisi değil.
- **Kalite korundu.** 60 oturumun hepsinde her makine denetimi geçti. Kör puanlar kollar arasında bir ya da iki eksik yanıt kadar farklıydı; bu, puanlayıcının kendi tutarsızlığının içindedir (Hatalar'a bak).
- **Ana bağlam küçük kaldı,** her kolda zirvesinde 58–59k token. Delegasyonun uzun bir oturumun bağlamını daha küçük tutup tutmadığı görülemedi: ne büyük bir bağlam vardı ne de delegasyon.

**Ne anlama geldiği.**
- Durdurma kuralımıza göre (toplamda en az %10 daha ucuz ve 10 görevin en az 6'sında daha ucuz, puan en fazla 0.05 daha düşük, hiçbir makine denetimi bozulmamış) ne ipucu ne de yönlendirme kazanıyor. **Hiçbir şey yapılmıyor** ve 5. adım, seçenek açıkken gerçek iş, çalışmıyor: açılacak bir seçenek yok.
- Bu tür işte büyük model işi kendi bağlamında yapmayı seçti ve yanıtlar bunun doğru olduğunu gösteriyor. Delegasyon yoluyla bir tasarruf delegasyon gerektirir ve kısa bir ipucu bunu sağlamadı.
- Merdivenin bulgusu, bilerek devreden herkes için geçerli: orta effort'ta küçük modeldeki arama alt ajanları, maliyetin küçük bir kısmıyla neredeyse aynı iyilikte yanıt verdi.

**Hatalar.**
- **Puanlayıcının biçimi.** 17 puanlama çağrısından dördü kullanılabilir bir puan vermedi: puanlayıcı istenen yapı yerine düz metinle yanıtladı ve yanıtları "A" yerine "Answer A" diye etiketledi. Çalıştırıcımız ikisini de okumadı, bu yüzden ilk rapor 13 soruya dayanıyordu. Çalıştırıcı artık ikisini de kabul ediyor ve o dördünü yeniden puanladık; boşa giden çağrılar yaklaşık $1 tuttu.
- **Puanlayıcının tutarlılığı.** Aynı soruya verilen iki yanıt, biri temel çizgiden, biri ipuçlu koldan, aynı kaymayı yaptı: ilk kurulum ona bir satır eklediği hâlde, `.gitignore` dosyasına hiçbir şeyin yazmadığını söylediler. Son puanlama birini eksik saydı, diğerini geçirdi; attığımız önceki bir deneme bunlardan birini başarısız saymıştı. Kollar arasında bir ya da iki yanıtlık bir fark bu gürültünün içindedir.
- **Ana konuşma ile alt ajanlar arasındaki bölüşüm.** Bir deneme çalıştırması, ön planda çalışan bir alt ajanın kendi mesajlarını her zaman oturumun günlüğüne yazmadığını gösterdi, bu yüzden günlük tek başına alt ajanları eksik sayabilir. Toplam doğruydu. Çalıştırıcı artık Claude Code'un sonda bildirdiği model başına maliyeti de saklıyor.

**Sınırlar.** Tek depo, on görev, her biri iki çalıştırma, tek effort'ta tek model. İki ya da üç istemlik oturumlar uzun değildir; uzun bir oturum ya da daha büyük görevler daha sık devredebilir (taşıyıcı testinde büyük görevler 6'da 2 kez devretti). İpucu her istemle gitti; oturumda bir kez bir ipucu denenmedi, çünkü bu ipucu zaten neredeyse hiç delegasyon getirmedi.
