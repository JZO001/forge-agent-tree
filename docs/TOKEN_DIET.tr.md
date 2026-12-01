# Token Diyeti

> **0.2.0'da yeni.** Panelde, bir projenin her isteğinin kullanmadan taşıdığı yükü ölçen, projenin hiç kullanmadığı araçları dışarıda bırakmayı öneren ve aynı hataya tekrar tekrar çarpan bir ajanı işaretleyen bir sayfa. Yalnızca makinendeki dosyaları okur, hiçbir model çağırmaz ve token harcamaz. Bir şeyi yalnızca sayfasındaki bir düğmeye bastığında değiştirir. Henüz yapılmamış kısımlar [Henüz olmayanlar](#henüz-olmayanlar) bölümünde sıralanmıştır.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: Token Diyeti, 1 dakika 34 saniye"></a><br>1:34 uzunluğunda, İngilizce anlatımlı bir video.</p>

Claude Code'un gönderdiği her istek konuşmandan fazlasını taşır: araçlarının açıklamalarını, istenince yüklenebilen araçların listesini, MCP sunucularının talimatlarını, skill listesini. Bunların çoğu gerekirse diye oradadır. Belirli bir projede ise çoğu hiç gerekmez.

Token Diyeti, bir projenin oturumlarının gerçekte neyi kullandığına bakar, bunu her isteğin taşıdığıyla karşılaştırır ve farkı gösterir: istek başına token olarak ve bir haftanın maliyeti olarak. Kanıtın güçlü olduğu yerde, bir aracı ya da MCP sunucusunu o projenin oturumlarından çıkarmayı önerir.

Nasıl ölçtüğümüz ve token tasarrufu için başka hangi yolları denediğimiz [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.tr.md#token-diyeti) dosyasındadır.

## İçindekiler

- [Token'lar nereye gidiyor](#tokenlar-nereye-gidiyor)
- [Başlarken](#başlarken)
- [Araçlar](#araçlar)
  - [Ölçüm](#ölçüm)
  - [Bir araç ne zaman önerilir](#bir-araç-ne-zaman-önerilir)
  - [Çıkar, tut, geri getir](#çıkar-tut-geri-getir)
  - [Çıkarılan bir araç sonradan gerekirse](#çıkarılan-bir-araç-sonradan-gerekirse)
- [Döngü işareti](#döngü-işareti)
- [Ayarlar](#ayarlar)
- [Yararlar ve sakıncalar](#yararlar-ve-sakıncalar)
- [Panelin sayfası](#panelin-sayfası)
- [Kural kanıtı](#kural-kanıtı)
- [Güvenlik](#güvenlik)
- [Maliyet ve veri](#maliyet-ve-veri)
- [Bir örnek](#bir-örnek)
- [Henüz olmayanlar](#henüz-olmayanlar)

## Token'lar nereye gidiyor

- **Her istek oturumun araçlarını taşır.** Yerleşik bir aracın açıklaması ya da istenince yüklenen bir araç için bu tür araçların listesindeki bir satır; her MCP sunucusunun araçları için aynısı; MCP sunucularının talimatları; skill listesi; özel ajanların açıklamaları.
- **İstem önbelleği bunu ucuz yapar, bedava değil.** Bir oturumun ilk isteğinden sonra bu parçalar önbellekten giriş fiyatının bir kesri karşılığında okunur. Yine de her istekte ödenirler; bir oturum ya da ajan her başladığında veya önbellek süresi dolduğunda da yeniden önbelleğe yazılırlar. Her alt ajan kendi kopyasını taşır.
- **Panel, süren bir konuşmanın araçlarına asla dokunmaz.** Bir konuşmanın ortasında araçları değiştirmek önbelleğini bozar, bu da kazandırdığından fazlasına mal olur. Çıkarılan bir araç sonraki oturumdan ya da konuşmanın sonraki sıkıştırmasından itibaren gider; önbellek zaten o zaman yeniden kurulur.
- **İkinci, daha küçük bir kaynak takılmış bir turdur:** aynı başarısız komutu tekrar tekrar çalıştıran bir ajan. Panel onu işaretler, böylece sen devreye girebilirsin. Kendiliğinden bu konuda hiçbir şey yapmaz.

## Başlarken

1. `t` ile panelin optimizasyonlar sayfasını aç. **Token Diyeti** satırı kullanılmayan kısmı gösterir, örneğin `istek başına ~2.4k kullanılmıyor ▸`.
2. Sayfasını açmak için satıra bas. Açılırken yeniden ölçer; ilk ölçüm birkaç saniye sürer.
3. Hepsi bu. Sayfa günde bir kez kendiliğinden, etkileşimli bir başlangıçtan biraz sonra ölçer ve bir şeye bakmaya değdiğinde bunu söyler: satırda sarı bir `▲ 2 yeni` ve ağaçta `t` yanında bir `▲`.

Yeni bir proje, üç etkileşimli oturum kaydedilene dek `henüz az oturum var: 1/3` gösterir ve aşağıdaki kanıt oluşana kadar hiçbir şey önermez.

## Araçlar

### Ölçüm

- **Oturumun yüklediği** Claude Code'un kendisinden gelir: oturumun araç listesi ve bağlam dökümü, ikisi de yerelde okunur, API'ye hiçbir istek gitmez.
- **Projenin kullandığı** Claude Code'un bu makinedeki bu projeye ait kendi dökümlerinden gelir: hangi araçlar çalıştı (ana konuşmada ve her alt ajanda), hangi skill'ler başlatıldı, hangi ajan türleri.
- **Kullanılmayan,** oturumun yüklediği ve en yeni 30 etkileşimli oturumun hiçbirinin kullanmadığı şeydir. Sayfa bunu gruplara göre, araçları ve MCP sunucularını tek tek, en ağırı önde göstererek sunar:
  - **yerleşik araçlar** ve **MCP sunucuları** (bir sunucu yalnızca araçlarından hiçbiri çalışmadıysa sayılır): bunlar çıkarılabilir;
  - **MCP talimatları**, **skill'ler** ve **ajan türleri**: şimdilik yalnızca ölçülür.
- **Haftanın maliyeti,** kullanılmayan kısmın son yedi günün ana konuşma isteklerine çarpımıdır; önbelleğin okuma fiyatıyla, artı oturum başına bir önbellek yazımı. Yalnızca ana konuşmayı sayar, dolayısıyla bir alt sınırdır ve sayfa bunu söyler (`haftada ≥ $1.20 · tahmin`).
- Claude Code'un ayrıntılandırmadığı bir boyut aracın adından tahmin edilir ve `~` ile işaretlenir.

### Bir araç ne zaman önerilir

Bir araç yalnızca güçlü kanıtla dışarıda bırakılmak üzere önerilir:

- **son kullanımından beri, en az 14 günü kapsayan en az 10 etkileşimli oturum** onsuz geçti;
- seyrek kullanılan ama eksikliği pahalı bir araç bunun üç katını ister (`NotebookEdit`: 42 günde 30 oturum);
- bir MCP sunucusu bütün olarak önerilir ve yalnızca araçlarından hiçbiri çalışmadıysa.

Sayfa, okuduğu her oturumun ve her aracın son kullanım gününün küçük bir kaydını 60 gün tutar. Böylece kanıt, ölçtüğü 30 oturumdan daha fazla güne yayılabilir ve hiçbir döküm iki kez okunmaz. Yeni bir kurulumda ilk öneri, 14 günlük geçmiş birikince gelir.

**Asla önerilmez,** kanıt ne olursa olsun: çalışma yüzeyi (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), kendi araçların (`AskUserQuestion`, plan modu, görev listesi, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) ve web (`WebFetch`, `WebSearch`). Bunlardan birinin eksikliği bir oturumu hemen kötüleştirir.

### Çıkar, tut, geri getir

Her önerinin altında:

- **`► çıkar`** aracı ya da MCP sunucusunun tüm araçlarını bu projenin oturumlarından çıkarır. Proje için panelin kendi deposunda tutulur; hiçbir dosya yazılmaz, git'te hiçbir şey değişmez.
- **`✕ tut`** onu tutar ve sayfa onu bir daha asla önermez. Fikrini değiştirirsen diye `► çıkar` düğmesi kalır.
- **`► tümünü çıkar`,** bir grubun adının yanında, o grubun tüm önerilerini bir kerede çıkarır.

Çıkarılanlar **Çıkarılanlar** altında, bir istekte kazandırdıklarıyla görünür; her birinin altında bir **`↺ geri getir`** vardır; bu başlığın yanındaki **`↺ tümünü geri getir`** hepsini geri getirir. Geri getirilen araç döner ve bundan sonra tutulur.

**Ne zaman etkili olur:** oturumun araç listesi hemen değişir; sayfadaki bir anahtar da öyle. Süren bir konuşma, sonraki sıkıştırmasına kadar önceden bildirdiği araçları korur, böylece önbelleği yerinde kalır; yalnızca listelediği bir araç, modele kısa bir notla listeden çıkar. Yeni bir oturum onlarsız başlar.

### Çıkarılan bir araç sonradan gerekirse

Oturum artık onu sunmaz ve çağrısı bir gerekçeyle reddedilir. Sayfayı aç ve `↺ geri getir` düğmesine bas: sonraki oturumda yine vardır. **Araçları çıkar** anahtarını ya da tüm Token Diyetini kapatmak her aracı bir kerede geri getirir. Modu kapatmak ya da kaldırmak da öyle: çıkardıkları yalnızca o çalışırken yaşar.

## Döngü işareti

- **Neyi sayar:** her ajanın son 40 araç çağrısı, ana konuşmanınki de. Başarısızlık, bir hatayla biten çağrıdır; ilk anlamlı satırına göre, yollar, sayılar ve adresler maskelenerek, böylece aynı başarısızlık tanınır.
- **Neyin başarısızlık olmadığı:** reddettiğin bir izin, bir kesme (Esc) ve hiçbir şey bulamayan bir arama (`grep`, `rg`, `findstr`, `diff`, çıktısı olmayan `test`).
- **`↻3`,** sarı, bir ajanın adının yanında: aynı başarısızlık son çağrılarında üç kez geri geldi. Adın altındaki satır bunu sözcüklerle söyler: `aynı hata 3×`.
- **`takılmış görünüyor`**: daha katı bir okuma; pencere uzun olduğunda, birçok dosya tekrar tekrar düzenlendiğinde, başarısızlıklar sık olduğunda ve bunların hatırı sayılır bir kısmı tekrar ettiğinde.
- Ana konuşmanın işareti bir sonraki isteminle yeniden başlar.
- **Yalnızca izler.** Bir turu ya da ajanı asla durdurmaz ve hiçbir mesaj göndermez. Ajanın dökümüne bakıp devreye girmen için bir işarettir.

## Ayarlar

Üçü de varsayılan olarak açıktır; üçü de Token Diyeti sayfasının üstündedir ve `/config` içindedir.

| Ayar | Varsayılan | Ne yapar |
|---|---|---|
| Token Diyeti (`tokenDiet`) | açık | Sayfanın tamamı: ölçüm, öneriler, döngü işareti. Kapalı: hiçbir şey okunmaz ya da ölçülmez. |
| Döngü işareti (`dietLoops`) | açık | Bir ajanın yanındaki `↻`. |
| Araçları çıkar (`dietTools`) | açık | Öneriler ve düğmeleri, ve çıkarılanlar. Kapalı: hiçbir şey önerilmez ya da çıkarılmaz, çıkarılanlar geri gelir. |

- **Döngü işaretini kapat,** işin bilerek başarısız bir komutu tekrarlıyorsa; örneğin aynı testi tekrar tekrar çalıştıran uzun bir hata ayıklama oturumunda.
- **Araçları çıkar'ı kapat,** kuruluşun oturumun araçlarını yönetiyorsa ya da onları hiç değiştirmek istemiyorsan. Ölçüm kalır.
- **Token Diyetini kapat,** panelin dökümlerini hiç okumasını istemiyorsan.

## Yararlar ve sakıncalar

| Ne kazanırsın | Neye mal olabilir |
|---|---|
| Bir projenin hiç kullanmadığı araçlar için her istekte ve her alt ajanda daha az token | Çıkarılmış, ama sonraki bir görevin kullanacağı bir araç: sen onu geri getirene kadar oturum çağrısını reddeder |
| Oturumun taşıdığı şey için kendi işinden, gruplara göre bir sayı | Dökümler makinende okunur (adlar ve sayılar tutulur, işin metni asla) |
| Bir ajan aynı duvara tekrar tekrar çarptığında bir işaret | Başarısızlığı bilerek tekrarladığın yerde bir işaret (kapat) |
| Model çağrısı yok, token yok, basmadan hiçbir şey değişmez | İlk öneri ancak iki haftalık geçmişten sonra |

## Panelin sayfası

<p align="center"><img src="hud-diet.gif" width="440" alt="Forge HUD'da Token Diyeti: optimizasyonlar sayfasında dört yeni öneri, sonra kendi sayfası; bir sunucu ve bir araç çıkarılır, araç geri getirilir"></p>

- **Optimizasyonlar sayfasının satırı:** `Token Diyeti   istek başına ~2.4k kullanılmıyor ▸`; ölçerken bir döner işaret; henüz görmediğin öneriler için sarı `▲ 2 yeni`, ve sayfada başka hiçbir şey atmadığında onun `▸` işareti atar.
- **Token Diyeti sayfası,** yukarıdan:
  - üç anahtar, her birinin hakkında bir satırla;
  - **Araçlar:** istek başına token olarak `Burada kullanılmayan`, haftanın tahmini, araçların ve sunucuların tek tek göründüğü gruplar, her öneri `► çıkar   ✕ tut` ile, tutulan ise `tutuluyor` ile, öneri içeren bir grubun yanında da `► tümünü çıkar`;
  - **Çıkarılanlar,** yanında `↺ tümünü geri getir` ile, her birinin altında da `↺ geri getir` ile;
  - **Ölçüm kapsamı:** dayandığı oturumlar ve günler, ve ne zaman ölçtüğü;
  - bir not.
- **Ağaçta:** bir ajanın yanında `↻n`, ve yeni öneriler beklerken `t` yanında bir `▲`.
- **Sayfada `h`** yardımını açar; her satırı, işareti ve düğmeyi açıklar.

## Kural kanıtı

Bilgi tabanının öğrenmesi artık bir komut ya da ortamla ilgili bir kurala bir **dedektör** verebilir ve bilgi tabanı denetimi, böyle kuralların oturumlarında ne sıklıkla ortaya çıktığını, geçerli kaldığını ya da çelişkiye düştüğünü sayar. Oturumların son zamanlarda çeliştiği bir kural, bilgi tabanı sayfasında `▲` ile işaretlenir. Bu, bilgi tabanı araçlarının bir parçasıdır: bkz. [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.tr.md#kural-kanıtı).

## Güvenlik

Token Diyetinin asla yapmadıkları:

- **bir model çağırmak** ya da bir token harcamak;
- **basmadan bir şeyi değiştirmek:** kendiliğinden asla bir aracı çıkarmaz;
- **süren bir konuşmanın araçlarına dokunmak,** bu önbelleğini bozardı;
- **araçlar için bir dosya yazmak,** ya da kendi izin kurallarına ya da git'e dokunmak;
- **bir turu ya da ajanı durdurmak,** ya da birine mesaj göndermek;
- **çalışma yüzeyini, kendi araçlarını ya da webi çıkarmak.**

## Maliyet ve veri

- **Bedavadır.** Hiçbir model çağırmaz.
- **Ne okur:** içinde bulunduğun projenin Claude Code dökümlerini, `~/.claude/projects/` altında (ya da `CLAUDE_CONFIG_DIR`), her birinin yalnızca son okumasından beri gelen yeni kısmını; oturumun araç listesini ve bağlam dökümünü, ikisi de yerel.
- **Ne tutar,** bu makinede panelin kendi deposunda (`~/.claude/plugins/store/`): en yeni 30 oturumun her biri için kullandığı araçların, skill'lerin ve ajan türlerinin adlarını ve günlük isteklerini; son 60 günün kaydını (her oturumun günü, her aracın son kullanım günü); son ölçümü; çıkardığını, tuttuğunu ve gördüğünü. İşinin metnini asla.
- **Hiçbir şey makinenden çıkmaz.**
- **Kaldırmak için:** Token Diyetini kapat; tuttukları modun deposuyla birlikte silinir.

## Bir örnek

Geliştirildiği makinede, bir proje ilk canlı çalıştırmada şunu ölçtü:

- kullanılmayan, bir istekte: **~15.6k token**: 21 yerleşik araç (~3.6k), 15 MCP sunucusu (~2.1k), 5 MCP sunucusunun talimatları (~2.2k), 46 skill (~7.7k);
- bir haftanın maliyeti, önbelleğin okuma fiyatıyla, yalnızca ana konuşmanın: **en az $13**;
- ölçüm 362 MB dökümü yaklaşık iki saniyede okudu.

Bunlar bir makinenin sayılarıdır, örnek olarak verilmiştir: seninkiler kurulu araçlarına, MCP sunucularına ve skill'lerine, ve nasıl çalıştığına bağlıdır. Token Diyetinin arkasındaki ölçümler [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.tr.md#token-diyeti) dosyasındadır.

## Henüz olmayanlar

- **Skill'lerin, MCP talimatlarının ya da ajan türlerinin çıkarılması:** yalnızca ölçülür.
- **Döngü işareti için bir ses ya da bildirim,** ve takılmış bir ajana hazır bir mesaj: kendi oturumlarımızın yeniden oynatımı bunları haklı çıkaracak kadar takılmış tur bulmadı; bu yüzden yalnızca işaret yapıldı.
- **Başarısızlıklardan öğrenilen ortam bilgileri** (örneğin eksik bir program ve işleyen biçimi): planlandı, ama kendi oturumlarımızda şimdilik yapmaya değmeyecek kadar nadir.
- **Basmadan bir aracı çıkaran otomatik bir mod:** planlanmadı.
