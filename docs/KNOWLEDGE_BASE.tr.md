# Bilgi tabanı

> **0.2.0'da yeni.** Dört skill ve panelde bir sayfa, Claude Code'un bir projenin her oturumuna yüklediği talimatları kurar, denetler, büyütür ve optimize eder. Yalnızca sen başlattığında ya da varsayılan olarak kapalı iki seçenekten birini açtığında çalışırlar. Henüz yapılmamış kısımlar [Henüz olmayanlar](#henüz-olmayanlar) bölümünde sıralanmıştır.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: bilgi tabanı, 1 dakika 19 saniye"></a><br>1:19 uzunluğunda, İngilizce anlatımlı bir video.</p>

Claude Code, bir projenin talimat dosyasını her oturuma yükler. Bu, `CLAUDE.md` ile içe aktardığı tüm dosyalardır. Her genel amaçlı alt ajan ve her workflow ajanı onu yeniden yükler. Böyle bir dosya, büyük kısmı eldeki görevden başka görevlerle ilgili olana dek büyümeye eğilimlidir.

Bir bilgi tabanı onu küçük tutar. İki parçası vardır:
- her görevin ihtiyaç duyduğu bir **çekirdek**;
- bir görevin yalnızca gerektiğinde okuduğu **konu dosyaları**.

Çekirdek, her konu dosyasını hangi görevlerin okuması gerektiğini adlandıran bir **harita** taşır.

Arkasındaki yöntem, ölçümler ve maliyetleri [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.tr.md#bilgi-tabanı-optimizasyonu) dosyasındadır.

## İçindekiler

- [Yerleşim](#yerleşim)
- [Çekirdek neden küçük tutulur](#çekirdek-neden-küçük-tutulur)
- [Başlarken](#başlarken)
- [Skill'ler](#skilller)
  - [forge-kb-init: kur](#forge-kb-init-kur)
  - [forge-kb-check: düzgün mü?](#forge-kb-check-düzgün-mü)
  - [forge-kb-learn: büyümeye devam etsin](#forge-kb-learn-büyümeye-devam-etsin)
  - [forge-kb-optimize: değdiği yerde böl, düzenle](#forge-kb-optimize-değdiği-yerde-böl-düzenle)
- [Kural kanıtı](#kural-kanıtı)
- [Politikanın iki ayarı](#politikanın-iki-ayarı)
- [Panelin sayfası](#panelin-sayfası)
- [Güvenlik](#güvenlik)
- [Gereksinimler](#gereksinimler)
- [Maliyet ve veri](#maliyet-ve-veri)
- [Henüz olmayanlar](#henüz-olmayanlar)

## Yerleşim

```text
CLAUDE.md          imports AGENTS.md, nothing else
AGENTS.md          the core, loaded into every session:
                     what the project is; the map of topic files and their triggers;
                     "Always", one-line rules every task keeps; the rules for keeping
                     the knowledge base and for learning; the way of working; what
                     will not be built; a minimal project map
AI/
  README.md        the policy: what is worth writing down, where it goes, the form
                   of an entry, the learning mode and the size limits
  <topic>.md       one topic a file, read when a task matches its trigger
  .kb/             the tools' working folder: backups, reports, state, the learning log
```

- **Çekirdek `AGENTS.md` dosyasıdır** ve `CLAUDE.md` yalnızca onu içe aktarır; çünkü başka kodlama araçları da `AGENTS.md` okur.
- **Haritayı işleyen şey odur.** Her satır bir konu dosyasını ve onu önce okuması gereken görevleri adlandırır, örneğin "ödeme akışına dokunmak ya da bir iade". Yalnızca dosyaları değil, görevleri ve konuyu adlandır: testlerimizde yalnızca dosyaları adlandıran bir tetikleyici, konusu o olan bir görev için çalışmadı.
- **"Always"** her görevin uyması gereken birkaç tek satırlık kural taşır, her biri ayrıntıların bulunduğu dosyayı gösterir. İhlali pahalıya mal olan ve konuları kesen bir kural buraya aittir. Böyle bir satır, konu dosyası açılmasa bile işe yaradı.
- **Paylaş.** `CLAUDE.md`, `AGENTS.md` ve `AI/` dosyalarını commit et; böylece projede çalışan herkes aynı talimatları alır. Yalnızca `AI/.kb/` sürüm denetiminin dışında kalır. Aksini istemedikçe init'in kurduğu budur.

## Çekirdek neden küçük tutulur

- **Çekirdeğin her satırının bedeli tekrar tekrar ödenir.**
  - Bir oturum ya da ajan başladığında veya istem önbelleğinin süresi dolduğunda çekirdek önbelleğe yazılır. Claude Code bir saatlik önbellek ömrünü kullanır ve ona yazmak giriş fiyatının iki katına mal olur.
  - Diğer her istekte çekirdek, giriş fiyatının küçük bir kesri karşılığında önbellekten okunur.
- **Kazanç, birçok bağlamın soğuk başladığı yerde en büyüktür:** alt ajanlar, workflow ajanları, başsız çalıştırmalar, süresi dolmuş bir önbellek. Uzun bir konuşmada çekirdek önbellekten okunur ki bu ucuzdur; dolayısıyla oradaki tasarruf küçüktür. Her oturum yine de bağlamında yer kazanır.
- **Konu dosyalarını okumak da maliyetlidir.** Bir görevin okuduğu konu dosyası bağlamında kalır ve okuma ek turlar alabilir. Bölme ancak tetikleyiciler kesin olduğunda karşılığını verir. Her görev her konu dosyasını okursa hiçbir şey tasarruf edilmez.
- **Söz yok.**
  - Daha iyi yanıtlar vaat etmiyoruz.
  - Bir abonelikte kullanım limitlerinin ne kadar daha yavaş tükendiğini söyleyemeyiz.

## Başlarken

1. **Modu kur** (bkz. [README](../README.md#install)). Skill'ler onunla birlikte gelir.
2. **Sayfayı aç.** Projenin klasöründe paneli aç ve `t` tuşuna bas (optimizasyonlar sayfası). Bilgi tabanı kurulana dek satırı `kurulmadı · ← buradan başla ▸` der. Ona bas.
   - Ya da `/forge-agent-tree:forge-kb-init` yaz: Claude Code skill'leri eklentinin adı altında listeler.
3. **`Başlarken` bloğunu izle.** Adımları numaralar ve atılacak olanı işaretler: adım atar ve yanındaki bir ipucu bunu söyler (`← buradan başla`). Denetim, Öğrenme ve Optimize, Init çerçeveyi yazınca açılır: politikası olan bir çekirdek. Öğrenme kuralı olmayan bir çekirdek de sayılır; sayfa o zaman Claude'un yalnızca istenince öğrendiğini söyler.
4. **`► Init` düğmesine bas.**
   - Projeyi inceler ve tek bir mesajda birkaç soru sorar. Her soru atlanabilir ve "varsayılanlar" da bir yanıttır.
   - Sonra dosyaları önerir: ağaçlarını, her dosyanın amacını ve tetikleyicisini ve çekirdeğin bir taslağını. Henüz hiçbir şey yazmaz.
5. **Onayla.** Öneriyi oku, sonra `► yaz` düğmesine bas (atar, `← Claude önerdiğinde`) ya da skill'i `write` ile yeniden çalıştır.
   - `► yaz`, init'in turu biter bitmez, soruları sorduktan sonra da belirir: sayfa soruları bir öneriden ayıramaz. Claude dosyaları önerdikten sonra bas.
   - Bir `write` hiçbir şey yazmadıysa, Claude bunun yerine öneri yapmış olabileceği için `► yaz` bir kez geri gelir. Hiçbir şey yazmayan ikinci bir `write`, yazılacak bir şey olmadığı anlamına gelir ve düğme geri gelmez.
   - Neden ikinci bir basış: bir skill'in izinleri yalnızca başlatıldığı tur boyunca sürer.
   - Düz bir "evet" de işe yarar, ama o zaman Claude Code her yazımdan önce senden izin ister.
6. **Bundan sonra** sayfanın tamamı görünür:
   - `► hızlı` atar, `← sıradaki: ilk karar` ile, ilk denetime kadar. Bilgi tabanını denetler ve bir karar verir;
   - öğrenme onu güncel tutar (bkz. [aşağısı](#forge-kb-learn-büyümeye-devam-etsin)).

## Skill'ler

Her skill, oturumunun sıradan bir turu olarak, onun modeliyle, sanki sen yazmışsın gibi çalışır. Panelin düğmeleri onu senin yerine yazar. Claude meşgulken Claude Code çalıştırmayı tur bitene dek sıraya alır.

### forge-kb-init: kur

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Bir bilgi tabanının eklediği şey kodun özeti değildir: kod kendini anlatır ve bir kopya ondan sapar. Init üç şey yazar:
1. **Çerçeve:**
   - haritasıyla çekirdek, onu korumanın kuralları ve öğrenme kuralı;
   - yalnızca çekirdeği içe aktaran bir `CLAUDE.md`;
   - politika;
   - projenin alanları için konu dosyaları.
2. **Yalnızca insanların bildikleri:** projenin ne için olduğu, kararlar ve nedenleri, ve neyin yapılmaması gerektiği. Bu, tahminden değil, yanıtlarından gelir.
3. **En küçük bir proje haritası:** yalnızca öğrenmesi yavaş olan şey. Yani projenin nasıl derleneceği, test edileceği ve çalıştırılacağı, giriş noktaları ve üst klasörlerin kısa bir tablosu.

**Adımlar:**
1. **Bir inceleme.** Claude Code'un yüklediğini, konu dosyalarını, politikayı, başka araçların talimat dosyalarını, manifestoları, CI'ı, belgeleri ve klasörleri, ve geçmişin boyutunu ve yaşını okur.
2. **Bir görüşme,** her soru atlanabilir:
   - projenin ne için ve kimin için olduğu;
   - seninle konuşulacak dil (varsayılan olarak yazdığın dil) ve bilgi tabanının dili (varsayılan olarak İngilizce);
   - şimdiye dek alınan kararlar, neyin yapılmaması gerektiği ve neyin yapılmayacağı;
   - çalışma biçimi;
   - kodun göstermediği gelenekler;
   - bilgi tabanının sürüm denetiminin dışında tutulup tutulmayacağı (varsayılan olarak hayır);
   - öğrenme modu (varsayılan olarak kendisi yazar).
3. **Bir öneri** ve sen onaylayana kadar bir duraklama.
4. **Yazma:** önce bir yedek, sonra dosyalar, sonra koruma (bkz. [Güvenlik](#güvenlik)).

**Zaten talimatları olan bir projede:**
- **Asla üzerine yazmaz.** Eklediği, mevcut metnin yanına gider ve koruma, orada olan her satırın hâlâ orada olduğunu denetler. Bir satır başka bir dosyaya da taşınmış olabilir.
- **İçeriği olan bir `CLAUDE.md`** metni kelimesi kelimesine `AGENTS.md` içine taşınır ve içe aktarım olur.
- **Mevcut bir `AGENTS.md` ya da politika kalır.** Yalnızca çerçevede eksik olan parçalar, kendi seslerinde önerilir.
- **Başka araçların talimat dosyaları** (Copilot, Cursor, Gemini) okunur: proje kuralları kaynaklarıyla birlikte çekirdek için önerilir. Hiçbiri silinmez.
- **Bölmez ya da düzenlemez.** Denetimi önerir; denetim hangisinin gerektiğini söyler.

**Başka bir dilde,** her dosya o dilde yazılır, tek bir istisnayla: politikanın boyut sınırları satırı İngilizce kalır, çünkü araçlar onu okur.

### forge-kb-check: düzgün mü?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Çekirdeği ve konu dosyalarını denetler ve bir karar verir.

**Ne denetler:**
- **Bir betikle sayılır,** kesin ve bedava:
  - boyutlar, projenin boyut sınırlarına göre;
  - tekrarlar, kelimesi kelimesine;
  - var olmayan dosyalara ve yollara ölü başvurular, ve bir bölme bıraktığı gibi, bölümü başka bir dosyada duran yalnızca başlığıyla bir bölüme başvurular (`see "Sounds"`);
  - `AI/.kb/` klasörünün sürüm denetimince yok sayılıp sayılmadığı;
  - bilgi tabanı kaydedildiğinden beri ne değişti, örneğin çekirdeğin sonuna eklenen yeni bir bölüm.
- **Model tarafından değerlendirilir:**
  - başka sözcüklerle tekrarlar;
  - eskimiş metin;
  - çelişkiler;
  - çekirdeğin hangi parçalarının yalnızca bir konuya ait olduğu: çekirdeğin bölünebilir payı.
- **`thorough` ile** ayrıca 10'a kadar ifadeyi koda karşı denetler.

**Yalnızca okur.** Raporunu yazar ve başka hiçbir şey, `AI/.kb/` altında: yanında bir `.json` ile `check-<time>.md` ve panel için `check-latest.json`.

**Kararlar:**

| Karar | Ne zaman | Ne yapmalı |
|---|---|---|
| ▲ **Böl** | Çekirdek boyut sınırının üstünde ve yarısı ya da fazlası bölünebilir. Bu karar diğerlerinden önce gelir. | [Optimize edicisini](#forge-kb-optimize-değdiği-yerde-böl-düzenle) çalıştır: önce dengeyi tahmin eder ve metni kelimesi kelimesine yalnızca bunun karşılığını verdiği yerde taşır. |
| ▲ **Daha da böl** | Aynısı, konu dosyalarının zaten var olduğu yerde. | Aynısı. |
| ✓ **Olduğu gibi bırak** | Çekirdek boyut sınırı içinde, en çok 5 tekrar ya da eskimiş bulgu ve hata yok. | Hiçbir şey. İstersen düzeltmen için rapor bulguları listeler. |
| ✓ **Olduğu gibi bırak, sınırın üstünde** | Aynısı, ama çekirdek sınırının üstünde. | Çekirdeğin boyut sınırını raporun önerdiği değere çıkar: çekirdeğin boyutu artı onda biri, 5 KB'a yuvarlanmış. Sayfanın `Çekirdek boyut sınırı` satırını kullan ya da politikanın satırını düzenle. |
| ▲ **Elle düzenle** | 5'ten fazla bulgu ya da bir hata, ama toplam en çok 10. | Listelenen bulguları düzelt (her biri `file:line` ile gelir) ya da Claude'dan düzeltmesini iste. |
| ▲ **Düzenle** | Toplam 10'dan fazla. | Optimize ediciyi `tidy` ile çalıştır: her bulgu için bir değişiklik önerir ve tuttuklarını uygular. |

- **Boyut ne olursa olsun bir hata sayılır:** ölü bir başvuru, bir çelişki ya da kodun çürüttüğü bir ifade.
- **Son dört karar,** çekirdek boyut sınırı içindeyken ya da sınırın üstündeyken ama bölünebilir olan yarıdan azken geçerlidir.
- **Eşikler** (5, 10 ve bir yarı) yargı değerleridir. Bir avuç projede belirlendiler ve her proje için aynıdırlar.

**Kararın dışında bıraktıkları** (0.2.1'de yeni):
- **Başlıklar ve bölünmüş bir dosyanın başlık satırı** tekrar sayılmaz: bir bölme, taşınan bir bölümün başlığını bilerek eski yerinde bırakır.
- **Bilerek tutulan bir bulgu:** optimize edicinin düzenlemesinin nedeniyle birlikte olduğu gibi tuttuğu bir bulgu `AI/.kb/kept.json` içine kaydedilir. Rapor onu "Kept on purpose" altında listeler ve karar, metni değişene kadar onu dışarıda bırakır. Böylece karar tek bir düzenlemeden sonra durulur.
- **Taşınan bir bölümün eski yeri üzerinden giden bir başvuru,** o yerde bırakılan gösterge sayesinde hâlâ oraya götürür. Rapor onu düzenleme için listeler; düzenleme onu yeni dosyaya yöneltebilir.
- **Boyut sınırını aşan konu dosyaları,** onları bölen adımla (optimize edicinin `plan` adımı) listelenir. Bir planın bütün olarak tuttuğu bir dosya, nedeniyle birlikte ayrıca listelenir.

**Tahmini tasarruf.** Rapor ayrıca bir bölmenin neyi tasarruf edeceğini tahmin eder. Projenin kaydedilmiş etkileşimli işini Claude Code'un yerel dökümlerinden, çekirdeğin bölünebilir kısmı zaten konu dosyalarında olsaydı varsayımıyla yeniden oynatır.
- Bu bir projeksiyondur, ölçüm değil ve karar ona bağlı değildir.
- Geçmişi olmayan bir proje, olay başına kazancı (önbellekli bir istek, bir soğuk başlangıç, yeni bir ajan) ve bir örnek günü, öyle etiketlenmiş olarak alır.

**Konu dosyası okumaları.** Konu dosyalarının var olduğu yerde rapor ayrıca, aynı yerel dökümlerden, en yeni etkileşimli oturumların (30'a kadar) kaçının her konu dosyasını okuduğunu sayar. 10 oturum olduktan sonra, bunların en az yarısında okunan bir dosya adlandırılır: çekirdeğe ait olabilir. Bu bir ölçümdür, yalnızca listelenir ve karar ona bağlı değildir. Yalnızca ana iş parçacığının okumaları sayılır, bir alt ajanınki değil.

**Saymanın iki yolu:**
- **`betik`** (varsayılan): Node sayar. Kesindir ve daha az token kullanır.
- **`model`**: model kendisi sayar, Node gerekmez. Daha çok token harcar ve daha az kesindir.
- Node'un olmadığı yerde skill bunu söyler ve model modunu önerir. Kendiliğinden asla geçmez.

### forge-kb-learn: büyümeye devam etsin

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Ölçüt.** Bir kayıt yalnızca, gelecekteki bir oturum onu koddan beş dakikada bulamayacaksa ve o oturuma saatler kazandıracaksa girer. Örnekler: bir ölçüm, çarpılan bir duvar, reddedilen bir alternatif (ve nedeni) ya da bir tuzak. "Tutmaya değer bir şey yok" geçerli ve yaygın bir yanıttır.

**Öğrenme iki yolla olur:**
1. **Bir görevin sonunda, init'in yazdığı çekirdeğin öğrenme kuralıyla.** Claude, görevin ölçütü geçen bir şey öğretip öğretmediğini kendine sorar. Öğrettiyse Claude onu ait olduğu yere kanıtıyla birlikte yazar, günlüğe işler ve yanıtını neyi yazdığını söyleyen tek bir satırla bitirir. Önce önerir modunda bunun yerine adayları listeler. Hiçbir şey ölçütü geçmezse hiçbir şey söylemez. Bunun ayrı bir çalıştırmaya ihtiyacı yoktur.
2. **Bilinçli bir hasat için skill:**
   - bu oturumun son hasadından beri, son sıkıştırmaya kadar (sonrası hâlâ Claude'un bağlamındadır);
   - ya da projenin geçmiş bir oturumunun (`session <id>`).

**Skill nasıl çalışır:**
- **Oturumun dökümünün bir özetini okur:** iki tarafın sözleri, her araç çağrısı için bir satır, bir hatanın ilk satırları ve alt ajanların yanıtları. Düşünmeyi ve araç sonuçlarını dışarıda bırakır. Uzun bir oturum parçalar halinde okunur.
- **Eklemeden önce düzeltir.** Çalışmanın yanlış ya da eskimiş çıkardığı şey önce gelir, her düzeltme kendi kaydı olarak.
- **Her adayı yönlendirir:**
  - çekirdek, yalnızca her görevi şekillendiren şey için;
  - bir konu dosyası, okuyucunun ona ihtiyaç duyduğunda bulunacağı yer;
  - bir kod yorumu;
  - asistanın kişisel belleği, bir kişinin nasıl çalışmayı sevdiği için. Bunları yalnızca listeler, yazmaz;
  - ya da hiçbir yere.

**İki mod,** politikada ayarlanır:
- **Kendisi yazar** (varsayılan): kayıtları yazar ve her birini `AI/.kb/learn-log.md` içinde, en yeni önde, günlüğe işler. Bir düzeltme eski metni günlükte tutar.
- **Önce önerir:** adayları kanıtlarıyla numaralı olarak listeler ve durur. `► yaz` ya da skill'in `write 1 3` ile çalıştırılması, tuttuklarını yazar.
- **`propose`** mod ne olursa olsun her zaman önce listeler.

**Yazdığını izler** (0.2.0'da yeni):
- **Bir komut ya da ortamla ilgili bir kural için bir dedektör** (eksik bir program, bir komutun gerektirdiği bir biçim ya da bayrak, bir yol, bir sürüm), asla bir tasarım kararı için değil. Bkz. [Kural kanıtı](#kural-kanıtı).
- **Kaldırdığını asla geri eklemez.** Günlüğün eklediğini söylediği bir kayıt bilgi tabanından gitmişse ve optimize edici onu taşımamış ya da yeniden yazmamışsa, öğrenme bunu senin kaldırdığın olarak alır ve bir daha eklemez.

**Asla yapmadığı:**
- **Bir kişinin kararını asla kaldırmaz ya da tersine çevirmez,** koyduğun bir kural ya da bir "yapılmayacak" gibi. Bunun yerine kararı senin için listeler.
- **Asla commit yapmaz.**

### forge-kb-optimize: değdiği yerde böl, düzenle

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

İki şey yapar ve yalnızca sen onayladıktan sonra yazar:
1. **Böl:** yalnızca bazı görevlerin ihtiyaç duyduğu şeyi çekirdekten konu dosyalarına, kelimesi kelimesine, dengenin karşılığını verdiği yerde taşır. Ayrıca boyut sınırını aşan konu dosyalarını da böler.
2. **Düzenle:** denetimin bulduğunu (tekrarlar, eskimiş metin, ölü başvurular) düzeltir ya da, istenirse, her satırı gözden geçirir.

**Neden önce tahmin eder.** Metni çekirdekten çıkarmak, onu okumayan bir oturumun her isteğinde o metnin token'larını tasarruf ettirir. Okuyan bir oturum dosyanın token'larını geri öder ve her okuma ek turlar alır; her tur tüm bağlamı yeniden okur. Testlerimizde bir bölme bir projede %20 tasarruf ettirdi, bir başkasında %15 daha pahalıya mal oldu: orada çekirdekten az şey çıktı ve görevlerin çoğu yeni dosyaları tek tek geri okudu. Bu yüzden optimize edici bir şey önermeden önce dengeyi tahmin eder ve karşılığını vermediğinde hiçbir şey önermez.

**`plan`** (varsayılan) yalnızca okur:
1. **Projenin kendi görevlerinden bir örnek:** projenin Claude Code'un yerel dökümlerinden en yeni 30 isteği (bir oturumun ilk gerçek isteği ve `/clear` ya da uzun bir aradan sonra gelen her biri). 10'dan azsa model 15 tipik görevi kendisi yazar ve rapor bunu söyler.
2. **Modelin geçişi:** çekirdeğin her bloğu için bir hedef (kal, yeni bir konu dosyası, mevcut biri), her yeni dosyanın adı ve tetikleyicisi, ve örneğin her görevi için okuyacağı dosyalar. Metni neyle ilgili olduğunu söylemeyen bir görev (bir onay, bir "devam et") belirsiz olarak işaretlenir ve dışarıda bırakılır.
3. **Kurallar, bir betikle:**
   - görevlerin yarısının ya da fazlasının okuyacağı bir dosya çekirdekte kalır;
   - ikisinden birini okuyan görevlerin en az %70'inin birlikte okuduğu iki dosya, biri 3 KB'ın altında, bir olur;
   - 2 KB'ın altındaki bir dosya, en çok birlikte okunduğu dosyaya katılır ya da çekirdekte kalır;
   - her yeni dosyanın haritadaki satırı da sayılır: her oturuma yüklenir.
4. **Denge:** her yeni dosya için, onu okumayan bir oturumun her isteğindeki token'ları, okunduğu yerde oturumun bağlamının 4 ek turuna karşı. Oturumun uzunluğu ve bağlamı projenin kendi medyanlarıdır, dökümlerinden; 3'ten az kayıtlı oturumla varsayılanlar (40 istek, 80k token'lık bir bağlam) ve rapor bunu söyler. Okuma başına 4 tur, iki projenin ölçülmüş çalıştırmalarında kalibre edildi. Konu dosyalarının zaten var olduğu ve yeterli oturumun kayıtlı olduğu yerde, ölçülmüş okuma payları kullanılır.
5. **Karar:** net tasarruf, çekirdeğin bir oturuma maliyetinin %10'una ulaştığında "böl"; aksi halde "olduğu gibi kalsın" ve çekirdeğin boyut sınırının üstünde olduğu yerde, sınırı yükseltme önerisi.

Rapor (`AI/.kb/optimize-<time>.md`) çekirdeğin öncesini ve sonrasını, yeni dosyaları tetikleyicileri ve paylarıyla, çekirdekte ne kaldığını ve nedenini ve dengeyi verir. Hiçbir görevin metnini göstermez, yalnızca sayıları ve payları.

**Boyut sınırını aşan konu dosyaları** (0.2.1'de yeni). `plan`, boyut sınırını aşan her konu dosyasını da alır; bir planın bütün olarak tuttuğu dosyalar hariç:
- **Model dosyanın ana hatlarından çalışır:** bölümleri ve sınırı aşan bir bölüm için açılış kısmı ile alt bölümleri. Bir kısmı yalnızca bir başlığın yeterince şey söylemediği yerde okur, asla dosyanın tamamını değil.
- **Tek seviye, ağaç yok.** Yeni bir dosya üst dosyasının yanında durur ve çekirdeğin haritası onu, ne zaman okunacağıyla birlikte, üst dosyanın satırında anar: "Before a dialog read `AI/FRONTEND_DIALOGS.md` as well." Taşınan bir bölümün başlığı eski yerinde kalır ve altında "Moved word for word to `FRONTEND_DIALOGS.md` on …" durur; böylece eski başvurular hâlâ oraya götürür.
- **Neyin önerileceğine boyut sınırı karar verir; tahmin yalnızca bilgi verir.** Her öğe, bölmenin oturum başına token olarak ne kazandıracağını ya da neye mal olacağını, önbellekten okuma fiyatıyla söyler. Bir konu dosyasının bedeli yalnızca bir görev onu okuduğunda ödenir; bu yüzden büyük bir bilgi tabanında bir bölme çoğu zaman az kazandırır ve rapor bunu söyler: "proposed for the size limit".
- **Çekirdekteki yer.** Her yeni dosya, her istekte, çekirdeğin haritasına bir cümle ekler. Modele çekirdekte ne kadar yer kaldığı söylenir ve model birçok dar dosya yerine birkaç geniş dosyayı tercih eder. Rapor, çekirdeğin boyutunu tüm öğelerle birlikte söyler: "The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB".
- **Bütün olarak tutulanlar:** bölünemeyen bir dosya (alt bölümü olmayan tek bir bölüm ya da hiçbir görevin okumadığı bir arşiv) nedeniyle birlikte bütün olarak tutulur. Bir dosyayı sınırın üstünde bırakacak bir bölme ya daha da böler ya da o dosyanın neden bütün kaldığını söyler. Numaraların dışında bıraktığın bir bölme de senin sözünle bütün olarak tutulur. Her biri `AI/.kb/kept.json` içine kaydedilir ve onda bir büyüyene kadar yeniden önerilmez. Birini yeniden planlamak için adını ver: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Raporlar bu komutu bütün olarak tutulan her dosyanın yanına yazar.

**`write`** onaydır: skill'i `write` ile yeniden çalıştır ya da `► yaz` düğmesine bas. Yalnızca bazı öğeleri tutmak için numaralarını ver: `write 2,4` ya da `write 1-5`. Numara ya da aralık olmayan her şey reddedilir ve hiçbir şey yazılmaz. İşi bir betik yapar, model olmadan:
- önce bir yedek;
- bloklar, altında durdukları başlıklar altında kelimesi kelimesine taşınır; her yeni dosya başlığı ve ne zaman okunacağını söyleyen bir satırla açılır; harita dosya başına bir satır alır, yalnızca dosya ve tetikleyicisiyle;
- her dosya satır sonlarını korur;
- **satır denetimi:** eski çekirdeğin her satırı yeni dosyalarda kelimesi kelimesine bulunmalıdır. Bir eksiklikte ya da korumanın bir hatasında yazma geri alınır ve yedek geri yüklenir;
- bilgi tabanı plandan beri değiştiyse hiçbir şey yazmaz;
- bir konu dosyasının bölünmesinden sonra, taşınan bir bölüme eski yeri üzerinden ulaşan başvuruları (sonraki düzenleme onları yeni dosyaya yöneltmeyi önerir) ve bilgi tabanı dışında, bölünen bir dosyayı anan, bir komut ya da bir ajan gibi dosyaları elle kontrol edilmek üzere listeler.

**`tidy`** son denetimin bulgularından çalışır. Denetim, bilgi tabanının son değişikliğinden eskiyse önce bir denetim ister.
- Model her bulgu için bir değişiklik önerir: kesin eski metin, yeni metin, türü ve nedeni.
- **Asla** bir kural uydurmaz, bir zorunluluğu zayıflatmaz, bir kişinin kararını ya da bir "yapılmayacak" satırını kaldırmaz. Bir tasarım kararı, kod onu uyguladığında bile kalır. Bir çelişki senin için listelenir, asla çözülmez. Bir tarafı politikanın öğrenme satırı olduğunda, sayfanın `Öğrenme` satırı onu tek basışta çözer.
- **Bir bulguyu nedeniyle birlikte olduğu gibi tutabilir:** örneğin farklı şeyleri kaydeden aynı biçimde iki kayıt. `tidy write` bunu kaydeder ve denetim, metni değişene kadar onu dışarıda bırakır.
- Numaralı bir liste alırsın. `tidy write`, tutulacak numaralarla (hiçbiri: hepsi) ya da `► yaz`, bunları uygular: bir yedek, her değişiklik yalnızca eski metni tam olarak bir kez durduğu yerde, günlüğün yeniden oynatımı (eski metne uygulanan değişiklikler yeni metni tam olarak vermelidir), koruma ve bir değişiklik günlüğü (`AI/.kb/changes-<time>.md`).

**`tidy full`** her dosyanın her satırı üzerinde, yalnızca istenirse yapılan dikkatli geçiştir: dosya başına bir alt ajan, aynı kurallarla ve bir denetim daha: her eski satır ya tutulmuş ya da bir değişiklikle açıklanmış olmalıdır.
- **Ne zaman değer:** yalnızca büyük bir yeniden yapılanmadan sonra, örneğin birçok belgenin birleşmesi, eski bir projenin ilk düzenlemesi ya da büyük bir bölme. Elle güncel tutulan bir bilgi tabanında az kazandırır: ölçümümüzde birini %0.6 küçülttü ve değeri birkaç düzeltmeydi, biri denetimin görmediği gerçek bir hataydı.
- **Maliyeti:** 115 KB'lık bir bilgi tabanı için yaklaşık $3–6, daha büyüğü için daha fazla. 200 KB üstünde önce tahminiyle durur ve `tidy full go` (ya da sayfada `► başlat`) onu çalıştırır.
- **Nelere dikkat etmeli:** onaylamadan önce numaralı listeyi oku. Metni yeniden yazar ve çelişkilere karar vermek sana düşer.

**Yapmadıkları:** ağaç kurmaz (her konu dosyası çekirdeğin haritasının bir seviye altında kalır), commit yapmaz ve kendiliğinden çalışmaz: hiçbir seçenek onu başlatmaz. Tam geçiş yalnızca metni yeniden ifade eder: hiçbir şeyi bölmez.

## Kural kanıtı

Bir komut ya da ortamla ilgili bir kural, oturumlarının yaptıklarına karşı denetlenebilir. Öğrenme böyle bir kurala bir **dedektör** verir ve denetim, oturumlarında kuralın ne sıklıkla ortaya çıktığını, geçerli kaldığını ya da çelişkiye düştüğünü sayar.

- **Bir dedektör** kuralını (dosyayı ve kuralın orada durduğu hâliyle ilk sözcüklerini) ve üç deseni adlandırır:
  - komutlar üzerinde `scope`: kuralın ne zaman önem taşıdığı (`pytest`);
  - böyle bir komut ve çıktısı üzerinde `confirm`: kural geçerli kaldı (`python -m pytest` ve testleri geçti);
  - isteğe bağlı `contradict`: kural geçerli kalmadı, örneğin karşı uyardığı yol işe yaradı. Kuralı öğreten başarısızlık onu doğrular, bu yüzden asla `contradict` olmaz.
- **Yalnızca kanıtla alınır.** Öğrenmenin betiği bir dedektörü yalnızca `confirm`'inin projenin en yeni oturumlarından en az ikisinde geçerli kaldığı yerde tutar ve bu oturumları kendisi adlandırır. Bir desen derlenmeli, 200 karakterin altında kalmalı ve içinde tekrar olan tekrarlanan bir grup içermemelidir (sonsuza dek çalışabilir). Bunlarda başarısız olan bir dedektör dışarıda bırakılır ve kural yazıldığı gibi kalır.
- **Alındığında sabittir.** Daha sonra yalnızca `contradict`'i değişebilir: bir düzeltme bir kuralı yalnızca kanıttan çıkarabilir, onu asla uyduramaz. Yeni bir dedektör yeni bir kimlik gerektirir.
- **Denetim sayar,** betikle, en yeni 30 etkileşimli oturum üzerinde: raporunda bir **Rule evidence** bölümü, her kuralın kaç oturumda ortaya çıktığını, geçerli kaldığını ve çelişkiye düştüğünü gösteren bir tablo ve hiç ortaya çıkmayan kurallar. Geçerli kaldığından daha yakın zamanda çelişkiye düşen bir kural bir bulgudur, 10 oturumdan itibaren: eskimiş olabilir. Karar ona bağlı değildir.
- **Panel** bunu `Son denetim` altında gösterir: `kurallar  12 izleniyor · ▲ 1 çelişkili`.
- **Dedektörler yereldir,** `AI/.kb/detectors.json` içinde, diğer araçların durumunun yanında. Denetimin model modu (Node olmadan) hiçbirini saymaz.

## Politikanın iki ayarı

Politika (`AI/README.md`) projeye aittir. Şunları söyler:
- neyin yazılmaya değer olduğu ve nereye gideceği;
- bir kaydın aldığı biçim: kural ya da olgu, neden ve nasıl bildiğimiz (ölçüldü, okundu ya da çıkarıldı);
- eklemeden önce düzeltmek;
- nasıl yazılacağı.

Satırlarından ikisi, araçların okuduğu ayarlardır:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Öğrenme modu** `kendisi yazar` ya da `önce önerir` olur.
- **Boyut sınırları:**
  - **Varsayılanlar çekirdek için 15 KB, bir konu dosyası için 25 KB'dır.** Bunlar yargı değerleridir, ölçüm değil.
  - **İyi organize edilmiş büyük bir proje kalıcı olarak daha büyük bir çekirdeğe ihtiyaç duyabilir.** Denetim o zaman "olduğu gibi bırak, sınırın üstünde" der ve yeni bir değer önerir.
  - **Satır yoksa varsayılanlar geçerlidir.** `► Init` satırı mevcut metnin yanına ekler.
- **Değiştirmek:**
  - Sayfa her iki ayarı bir basışla değiştirir ve önce politikayı yedekler.
  - Boyut sınırları 5 KB'lık adımlarla değişir; çekirdek için 5–100 KB, bir konu dosyası için 10–100 KB içinde.
  - Ya da satırı elle düzenle.
- **Her iki satır da yalnızca yukarıda yazıldığı gibi İngilizce tanınır.** Başka bir dilde yazılmış bir bilgi tabanında bu iki satır İngilizce kalır.

## Panelin sayfası

`t` optimizasyonlar sayfasını açar; daha az token harcamanın her yolu için bir satır. Onun `Bilgi tabanı` satırı bu sayfayı açar. `h` sayfanın kendi yardımını gösterir.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Forge HUD'da bilgi tabanı sayfası: hızlı bir denetim turu bekler, çalışır ve kararı elle düzenleden olduğu gibi bırağa çevirir"></p>

| Satır | Ne gösterir |
|---|---|
| `Her zaman yüklü` | Çekirdeğin dosyaları, boyutları ve token'larının bir tahmini. Altında, çekirdek sınırının üstündeyken `▲ 15 KB boyut sınırının üstünde`. |
| `Konu dosyaları` | Kaç tane olduğu, nerede olduğu ve boyutları. Bir dosya sınırının üstündeyken `▲ 1 dosya 25 KB üstünde`; bir planın bütün olarak tuttuğu bir dosya, onda bir büyüyene kadar sayılmaz. |
| `Son denetim` | İşaretiyle karar ve ne zaman çalıştığı. Altında, tahmini tasarruf, modun denetimi kendisinin başlattığı durumda `kendiliğinden · ≈$0.31` ve öğrenmenin dedektör yazdığı yerde [kural kanıtı](#kural-kanıtı) (`kurallar  12 izleniyor · ▲ 1 çelişkili`). Bir çelişki altında `▲ 1 çelişki · karar senin` olarak durur; bir tarafı politikanın öğrenme satırı olduğunda, bir satır `Öğrenme` satırının onu tek basışta çözdüğünü söyler. Bir çelişki durdukça karar asla yapıldı olarak işaretlenmez. |
| `Sonra değişen` | Bilgi tabanı kaydedildiğinden beri düzenlenen dosyalar ve yeniler (`+AI/x.md`). Çekirdek sonunda büyüdüğünde `▲ sonda yeni bölüm: …`; yeni bilginin gideceği yer burası değildir. |
| `Denetim  ► hızlı  ► kapsamlı` | Denetimi çalıştırır. |
| `Öğrenme  ► şimdi  ► öner` | Öğrenmeyi çalıştırır. `► şimdi` projenin modunun dediği gibi yazar ya da listeler. Altında öğrenme günlüğünün son kaydı (`son: ✓ 3 kayıt` ya da `son: hiçbir şey tutulmadı`). |
| `► Init` | Init'i çalıştırır. Yanında `✓ çerçeve tamam` ya da çerçevede eksik olan (`eksik: politika, …`). Öğrenme kuralı olmayan bir çekirdek bunu altında mavi renkle söyler: Claude o zaman yalnızca istenince öğrenir ve `► Init` kuralı ekler. |
| `► yaz` | `► Init` ya da `► öner` bu oturumda bittiğinde belirir ve önerdiğini onaylar. |
| `Optimize  ► plan  ► düzenle  ► tam` | Optimize ediciyi çalıştırır: çekirdeği ve sınırını aşan konu dosyalarını bölen bir plan, son denetimden bir düzenleme ya da yalnızca metni yeniden ifade eden tam geçiş. Altında, bilgi tabanının boyutundan tam geçişin tahmini ve son adım (`son: ▲ plan: böl · 89.5 KB → 10.3 KB · ≈ +50%`, `son: ▲ plan: 5 konu dosyasını böl · 7 yeni`, `son: ✓ yazılan değişiklik: 2`, `son: ▲ 31 olduğu gibi kalıyor, onay bekliyor`, `son: düzeltilecek bir şey yok · 1 çelişki senin`). Düğmeleri ilk bir denetimi bekler. |
| `► yaz`, `► başlat` (Optimize) | Optimize edicinin son adımının beklediği onay: bölmeyi söyleyen bir plandan, bir değişiklik listesinden ya da olduğu gibi tutulan bulgulardan sonra `► yaz`; tahmininde duran tam geçiş için `► başlat`. Atar. |
| `Öğrenme  ● kendisi yazar  ○ önce önerir` | Öğrenme modu. Bir basış politikanın satırını değiştirir. Projenin bir politikası olunca gösterilir. |
| `Çekirdek boyut sınırı  − 15 KB +` | Çekirdeğin boyut sınırı. Bir basış politikanın satırını değiştirir. Politikada böyle bir satır olmadığı sürece soluk ve düğme değil. |
| `Konu dosyası boyut sınırı  − 25 KB +` | Aynısı, bir konu dosyası için. |

- **Bir skill'in düğmesine basmak:**
  - Claude çalışırken satır `‖ sırada` gösterir.
  - Çalıştırma başladığında satır, sonucu görünene dek bir döner işaret gösterir.
- **İşaretler:**
  - basılabilen şey camgöbeğidir;
  - `●` kullanılan değeri, `○` başka bir değeri işaretler;
  - `▲` bir şeye bakmak gerektiği anlamına gelir.
- **Her skill'in altında** dosyalara ne yaptığını söyleyen bir satır vardır: `yalnızca okur: …` (Denetim), `AGENTS.md veya AI/ içine yazar; ► öner önce sorar` (Öğrenme), `sınırı aşan dosyaları böler ya da düzenler; ► yaz` ve `► tam: yalnızca üslup · ≈ $… · nadiren değer` (Optimize), `önerir, ► yaz ile yazar; asla üzerine yazmaz` (Init).
- **Ne atar**, her seferinde biri: optimize edicinin son adımı seni beklerken onun `► yaz` ya da `► başlat` düğmesi; yoksa "böl" kararında `► plan`, "düzenle" kararında `► düzenle` (geriye yalnızca senin çözebileceğin çelişkiler kalmadıysa), sonra bir konu dosyası boyut sınırını aştığında `► plan`. Optimize edici denetime yanıt verdikten sonra bir sonraki denetime kadar dinlenir. Claude'un turu sürerken hiçbir şey atmaz: bir basış yalnızca sırada bekler. `► tam` asla atmaz: nadiren karşılığını verir.
- **Bilgi tabanı kurulana kadar** (politikası olan bir çekirdek), skill'lerin yerine bir `Başlarken` bloğu durur:
  - numaralı adımlar: `► Init`, sonra Denetim, Öğrenme ve Optimize, soluk ve `Init sonrası` olarak işaretli, init çerçeveyi yazana dek düğmesiz;
  - atılacak adım atar ve yanındaki sözlü bir ipucu bunu söyler: `► Init` yanında `← buradan başla`, sonra `► yaz` yanında `← Claude önerdiğinde`;
  - `► Init` altında çerçevede eksik olan (`eksik: …`); hiç bilgi tabanı olmayan bir proje bloğun üstünde "Henüz her oturuma yüklenen bir şey yok." der;
  - öğrenme modu ve boyut sınırları, init politikayı yazınca görünür.
  - Yazıldığında her skill yine çalışır: blok yalnızca yol gösterir.
  - Çerçeve kurulunca sayfa tam görünür ve `► hızlı`, ilk denetime kadar `← sıradaki: ilk karar` ile atar.
  - Hareket seçeneği kapalıyken hiçbir şey atmaz; ipuçları kalır.

**Seçenekleri** sayfanın dibinde durur. Ayrıca `/config` içinde de, "Bilgi tabanı: …" olarak bulunurlar.

| Seçenek | Varsayılan | |
|---|---|---|
| Denetim yolu | `betik` | Bir düğme başlattığında denetimin nasıl saydığı: `betik` (Node; kesin, daha az token) ya da `model` (Node yok; daha çok token, daha az kesin). `kapalı` sayfada canlı sayı göstermez, yalnızca son raporunkini, ve hiçbir otomasyon çalıştırmaz. |
| Otomasyon | açık | Sayfanın sayılarını bir oturum başladığında, bir bilgi tabanı dosyasını düzenleyen bir turdan sonra ve zamanlayıcısında bir kez yeniden sayar. Bir sorun `t` yanına sarı bir `▲` koyar. Yalnızca dosyaları okur ve token harcamaz. |
| Zamanlayıcı | 10 dakika | Otomasyon açıkken ayrıca her bu kadar dakikada bir sayar (0, 5, 10 ya da 30), böylece başka bir düzenleyicide yapılan bir düzenleme de görünür. |
| Oto denetim | kapalı | Otomasyon açıkken, yeni bir sorun bulduğunda mod `► hızlı` düğmesini kendisi başlatır. Bunu bilgi tabanının her durumu için bir kez, Claude boştayken yapar. **Token harcar**: API fiyatlarıyla Claude Opus 5.5 üzerinde yaklaşık $0.2–0.6. |
| Oto öğrenme | kapalı | Konuşma sıkıştırıldıktan sonra mod öğrenmeyi turun sonunda başlatır, bir sıkıştırmada bir kez. **Token harcar.** Kapalıyken, bir sıkıştırmadan sonraki `▲` öğrenmeyi çalıştırmaya değebileceğini söyler. |

## Güvenlik

- **Her yazmadan önce bir yedek.** Init, öğrenme, optimize edici ve sayfanın iki ayarı, değiştirecekleri dosyaları önce `AI/.kb/backup-<time>/` içine yedekler. Talimat dosyaları çoğunlukla commit edilmemiş ya da yok sayılmıştır, bu yüzden onları geri getirmek için git'e güvenilemez. Hiçbir şeyi değiştirmeyen bir çalıştırma yedeğini kaldırır.
- **Her yazmadan sonra bir koruma.** Init ve öğrenme, dosyaların satırlarını önce ve sonra karşılaştırır.
  - **Init için şunlar hatadır:**
    - kaldırılan ya da değiştirilen bir satır (başka bir dosyaya taşınan bir satır sorun değil);
    - metinde kalan bir yer tutucu;
    - haritada eksik bir konu dosyası;
    - bir parçası eksik bir çerçeve.
  - **Öğrenme için şunlar hatadır:**
    - kaldırılan bir kişinin kararı;
    - haritada satırı olmayan bir konu dosyası.
  - **Bir düzeltmeye izin verilir** ve günlük için listelenir.
  - **Optimize edicinin bölmesi** init gibi tutulur (bir satır taşınabilir, asla gitmez) ve düzenlemesi öğrenme gibi. Bir hatada yazmayı kendisi geri alır.
  - **Bir hataya ne olur:** skill onu yedekten düzeltir ve korumayı yeniden çalıştırır.
- **Dar izinler.** Her skill yalnızca şu dosyaları yazabilir:
  - denetim: `AI/.kb/`;
  - init ve öğrenme: `CLAUDE.md`, `AGENTS.md` ve `AI/`;
  - ve init ayrıca `.gitignore`;
  - optimize edici: `AI/.kb/` (yanıtları); betiği bilgi tabanını yalnızca senin istediğin bir `write` adımında değiştirir.
  - Başka her şey önceden onaylı değildir: Claude Code'un olağan izin kuralları ona uygulanır.
- **Sayfa tek bir dosya yazar:** politikanın iki satırı, bir basışla, bir yedekten sonra.
- **Asla:** bir commit, bir push, koda bir değişiklik ya da bir derleme ya da testin çalıştırılması.

## Gereksinimler

- **Claude Code 2.1.328 ya da daha yeni,** mod kurulu olarak.
- **Node.js 22.18 ya da daha yeni,** TypeScript'i doğrudan çalıştıran skill'lerin betikleri için. Olmadan:
  - denetim model modunu önerir;
  - init ve öğrenme betiksiz devam eder. Yine de her dosyayı önce yedekler, ama koruma ve kayıtlı bir durum yoktur ve bunu söylerler.
- Skill'ler sıradan ajan skill'leridir. GitHub Copilot CLI onları bir testte yükledi, ama yalnızca Claude Code desteklenir.

## Maliyet ve veri

- **Bir çalıştırma, oturumunun sıradan bir turudur, onun modeliyle.** API fiyatlarıyla token'a mal olur ya da bir abonelikte planının kullanım limitlerine sayılır.
- **Çalıştırmaların testlerimizde maliyeti.** Bunlar ölçülmüş örneklerdir, söz değil: Kasım 2026, Claude Opus 5.5, API fiyatları, bir avuç proje.
  - bir init: $0.6–1.0;
  - bir öğrenme: $0.25–0.8;
  - hızlı bir denetim: $0.2–0.6;
  - bir optimize edicinin planı: $0.6–0.75; bir düzenleme: yaklaşık $0.25; bir `write` adımı: $0.15–0.45 (tur; taşıma kendisi bir betiktir);
  - tam bir geçiş: 115 KB için yaklaşık $3–6.
- **Otomasyon ve zamanlayıcısı yalnızca dosyaları okur ve token harcamaz.** Çalıştırmaları kendiliğinden yalnızca Oto denetim ve Oto öğrenme başlatır ve ikisi de varsayılan olarak kapalıdır.
- **Ne okunur:**
  - projenin dosyaları;
  - öğrenme ve tahmini tasarruf için, bu projenin Claude Code'un yerel dökümleri (`~/.claude/projects/<project>/`);
  - optimize edicinin planı için, bu dökümlerdeki en yeni isteklerin metni (en çok 30, her biri 400 karaktere kesilmiş), örneği olarak. Claude'un okuduğu herhangi bir dosya gibi oturumunun modeline gider; raporu yalnızca sayıları tutar.
- **Makinenden ne çıkar:** Claude Code oturumunun kendi model çağrılarının ötesinde hiçbir şey. Bkz. [PRIVACY.md](../PRIVACY.md).

## Henüz olmayanlar

- **Optimize edicinin dengesi bir tahmindir.** Okuma başına 4 turu iki projede kalibre edildi ve örneği, her görevin hangi dosyaları okuyacağına dair modelin yargısıdır. Bir bölmeden sonra denetimin "Topic file reads" bölümü gerçek okumaları gösterir.
- **Bir konu dosyası yalnızca başlıklarından bölünür.** Boyut sınırını aşan ve alt bölümü olmayan bir bölüm bölünemez ve bütün olarak tutulur; onu elle alt bölümler altında gruplamak, sonraki bir planın onu bölmesini sağlar.
- **Bir konu dosyasının bölünmesi token'dan çok boyut sınırı içindir.** Bir konu dosyasının bedeli yalnızca bir görev onu okuduğunda ödenir; bu yüzden tahmini yalnızca bir yol göstericidir: ikinci projemizde, önerilen her bölmenin tahmini küçük bir kayıptı.
- **Eşikler ve varsayılan boyut sınırları yargı değerleridir.** Bir avuç projeden, boş birinden çekirdeği 50 KB'ı aşmış birine kadar gelirler.
- **Bir denetimin modele ait kısmı çalıştırmalar arasında farklı olabilir.** Betiğin kısmı kesindir.
