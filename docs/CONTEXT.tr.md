# Bağlam

> **0.2.0'da yeni.** Paneldeki bağlam sayfası: konuşmanın bağlamı bir bakışta, bir basışla bir sıkıştırma ve bağlam sıkıştırmanın karlı olduğu noktaya büyüdüğünde sıkıştırmanın kendisi ya da, bir anahtarla, yalnızca bir ipucu. Claude Code'un oturum hakkında bildirdiklerini okur. 0.2.1'den beri otomatik modu varsayılan olarak açıktır: token harcayan bir özet çağrısı olan `/compact`'ı çalıştırır. Kapatıldığında sayfa, bir sıkıştırmayı onaylamadıkça token harcayan hiçbir şey çalıştırmaz.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Video: bağlam sayfası, 1 dakika 4 saniye"></a><br>1:04 uzunluğunda, İngilizce anlatımlı bir video.</p>

Claude Code'un gönderdiği her istek tüm konuşmayı taşır. İstem önbelleği her token'ı ucuz kılar, ama konuşma her istekte yeniden okunur, bu yüzden uzun bir konuşma her turla daha pahalıya gelir. Bir sıkıştırma konuşmanın yerine bir özet koyar ve ondan sonraki her istek daha az taşır. Claude Code yalnızca bağlam penceresinin sınırına yakın ya da yaklaşık bir saat boşta kaldıktan sonra kendiliğinden sıkıştırır. 1M'lik bir pencerede bu, her isteğin birkaç yüz bin token için ödeme yaptığı uzun bir aralık bırakır.

Bağlam sayfası konuşmanın nerede durduğunu gösterir ve bir sıkıştırmanın ne zaman maliyetinden fazlasını kazandıracağını söyler. Onu gerçek dökümler üzerinde nasıl fiyatlandırdığımız [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.tr.md#eşikte-sıkıştırma) dosyasındadır.

## İçindekiler

- [Bir sıkıştırma ne yapar](#bir-sıkıştırma-ne-yapar)
- [Başlarken](#başlarken)
- [Nasıl çalışır](#nasıl-çalışır)
  - [Eşik ve taban](#eşik-ve-taban)
  - [Ne zaman bekler](#ne-zaman-bekler)
  - [İpucu](#i̇pucu)
  - [Kendiliğinden](#kendiliğinden)
- [Ayarlar](#ayarlar)
  - [Genel ya da bu oturum](#genel-ya-da-bu-oturum)
- [Ne kazanırsın ve ne zaman](#ne-kazanırsın-ve-ne-zaman)
- [Panelin sayfası](#panelin-sayfası)
- [Riskler](#riskler)
- [Ne yapmaz](#ne-yapmaz)
- [Maliyet ve veri](#maliyet-ve-veri)

## Bir sıkıştırma ne yapar

- **Her istek tüm konuşmayı** istem önbelleğinden okur. Claude Opus 5.5'te bir önbellek okuması milyon token başına $0.20 tutar, bu yüzden 450k token'lık bir konuşma, daha hiçbir iş yapılmadan, yalnızca okunmak için istek başına yaklaşık $0.09 tutar.
- **`/compact` konuşmayı bir kez modele gönderir ve bir özet ister.** Konuşma özetten devam eder. Canlı denetimimizde 452 567 token 48 saniyede, yaklaşık $0.41'e 17 005'e indi.
- **Bir isteğin hemen ardından taşıdığı şey tabandır:** araçlar, talimatlar ve özet. Dökümlerimizde 67–139k token'dı.
- **Bir sıkıştırmanın bir bedeli vardır:** özet çağrısı, önbelleğe yazılan yeni taban, bir bekleme (dökümlerimizin medyanında 83 saniye) ve kaybolan ayrıntılar; böylece Claude dosyaları yeniden okuyabilir.
- **Claude Code kendiliğinden sıkıştırır**: pencerenin sınırına yakın (dökümlerimizde %93–97'de) ve yaklaşık bir saat boşta kaldıktan sonra, önbelleğin süresi dolmadan hemen önce.

## Başlarken

Panelde `t`'ye, sonra `Bağlam`'a bas. Kurulacak bir şey yok: varsayılan olarak panel %50'de, bu oturumun kendi ayarlarıyla, kendiliğinden sıkıştırır.

1. Sayfanın ilk satırı, `Bağlam`, payı ve token'ları gösterir. Şimdi sıkıştırmak için ona bas: bir panel onay ister (`► şimdi sıkıştır`).
2. Eşikte panel turun sonunda `/compact`'ı çalıştırır; günlük bunu not eder.
3. Kararı kendin vermek için `Kendiliğinden`'i kapat: bunun yerine bir ipucu gelir (bir toast, alçalan bir çan, başlıktaki `▾`'nin nabız gibi atması), sen de sayfayı açıp karar verirsin.

Başlıkta bağlam payından önceki `▾`, aynı onayı ağaçtan açar.

## Nasıl çalışır

### Eşik ve taban

Her ana turun sonunda panel, Claude Code'un o tur için ölçtüğü bağlamı okur ve onu bir noktayla karşılaştırır:

- **Nokta**, ikisinden büyük olanıdır: eşiğin pencereden payı (varsayılan olarak %50) ve son taban artı 200k token.
- **Asla %90'ın üstünde değil:** orada önce Claude Code'un kendi sıkıştırması gelir, bu yüzden panel işi ona bırakır.

Taban 78k token iken üç örnek:

| Pencere | Eşik | Nokta |
|---|---|---|
| 1M | %50 | 500k token (eşik) |
| 1M | %20 | 278k token (taban + 200k) |
| 200k | herhangi | yok: taban + 200k %90'ın üstünde kalır, bu yüzden Claude Code'un kendi sıkıştırması yeterlidir |

**Taban**, bir sıkıştırmadan sonraki ilk ölçülen istektir. Bir sıkıştırma görülene dek oturumun ilk ölçümüdür, en fazla 100k token (devam ettirilen ya da yeniden yüklenen bir oturum önce tüm konuşmayı ölçer). Bir sıkıştırma ile bir sonraki istek arasında henüz taban yoktur: sayfa `sonraki istekte ölçülür` der.

### Ne zaman bekler

Panel yalnızca bir turun sonunda ve yalnızca şunların hepsi geçerliyken karar verir:

- bağlam ölçülmüştür, Claude Code'un bir yanıttan önce verdiği `~` tahmini değildir;
- hiçbir alt ajan ya da workflow çalışması iş başında değildir: sonucu zaten özetlenmiş bir konuşmaya gelirdi;
- bekleyen ya da çalışan bir sıkıştırma yoktur;
- son sıkıştırma en az 10 dakika önceydi.

Yani `Kendiliğinden`'i açmak tek başına hiçbir şey başlatmaz: bir sonraki yanıtın sonu karar verir. Bağlam noktayı geçtiğinde sayfanın `Sonraki` satırı ne geleceğini söyler: `tur sonunda: sıkıştırma`, `tur sonunda: ipucu` ya da ipucu zaten geldiyse `ulaşıldı`.

### İpucu

`Kendiliğinden` kapalıyken, döngüde bir kez, yani bir sonraki sıkıştırmaya dek, panel sıkıştırmanın karlı olduğunu söyler:

- **bir toast:** `Bağlam %52: şimdi sıkıştırmak istek başına ~$0.08 kazandırır · ▾ başlıkta`;
- **alçalan bir çan** (sesler sayfasında `Sıkıştırma`);
- **başlıktaki `▾`**, bağlam payından önce, bir sıkıştırmaya dek nabız gibi atar;
- **bağlam sayfası** `Bağlam` satırının payını `▲` ile sarı gösterir ve altında `▲ sıkıştırmaya değer: istek başına ~$0.08 daha az`; optimizasyonlar sayfasının `Bağlam` satırı ve tuşlar satırındaki `t` de bir `▲` gösterir.

Tasarruf, tabanın üzerindeki token'ların modelin önbellek okuma fiyatıyla değeridir. Bir sıkıştırmanın kaybettiklerinden önceki bir tahmindir.

### Kendiliğinden

`Kendiliğinden` açıkken (varsayılan) panel, noktada, turun sonunda `/compact`'ı kendisi çalıştırır, sanki sen yazmışsın gibi. Toast ya da ses gelmez; günlük bunu not eder (`sıkıştırıldı (otomatik · %45)`). Komut çalışmazsa bir toast nedenini söyler.

## Ayarlar

Bağlam sayfasında, durumunun altında:

| Ayar | Varsayılan | |
|---|---|---|
| `Eşik` | %50 | Pencerenin, sıkıştırmanın karlı olduğu payı: 5'lik adımlarla %20'den %90'a ya da kapalı. |
| `Kendiliğinden` | açık | Noktada panel, ipucu yerine turun sonunda `/compact`'ı kendisi çalıştırır. Bir özet çağrısına mal olur. |
| `Ses` | açık | İpucunun çanı, döngüde bir kez. Sesler sayfası da onu açıp kapatır (`Sıkıştırma`). |
| `Toast` | açık | İpucunun toast'u, döngüde bir kez. |

Eşik kapalıyken diğer üçü bekler: soluk görünürler ve değerlerini korurlar. `Kendiliğinden` açıkken ses ve toast bekler. `/config`'te seçenekler `compactAt`, `compactAuto`, `soundCompact` ve `compactToast`'tır.

### Genel ya da bu oturum

Üstlerindeki satır, `Ayarlar  ○ Genel  ● Bu oturum`, bu oturumda hangi ayarların geçerli olduğunu seçer:

- **Genel:** yukarıdaki seçenekler, `/config`'in tuttuğu gibi her oturumda aynı. Burada yapılan bir değişiklik `/config`'e gider.
- **Bu oturum:** oturumun kendi ayarları, `/config`'ten ayrı. Varsayılan olarak geçerlidir (0.2.1'den beri), bu yüzden burada yapılan bir değişiklik bu oturumda kalır.
- **Bir oturum ikisi aynıyken başlar**, o anki halleriyle genel seçeneklerden alınmış olarak ve kendi ayarları geçerli olarak, ve onları kendi kaydında tutar: bir `/resume` onlarla devam eder. Başka bir oturumda yapılan bir değişiklik yeni oturumlara yalnızca genel ayarlara gittiyse ulaşır.

## Ne kazanırsın ve ne zaman

Kendi yerel dökümlerimizin bir yeniden oynatımı, kuralı yapılmadan önce fiyatlandırdı (yöntem ve tablolar [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.tr.md#eşikte-sıkıştırma) dosyasında):

- **%50'de** ölçtüğümüz depoda ana konuşmaların maliyetinin %15.2'sini kazandırdı ve 60 günde 18 sıkıştırma ile 24 dakika bekleme ekledi; aynı makinedeki tüm projelerde %17.5.
- **%40'ta** yaklaşık beş yüzde puanı daha fazla kazandırdı, ama yaklaşık bir buçuk kat sıkıştırma ve bekleme ile (18 yerine 28 sıkıştırma). %40'ın altında tasarruf neredeyse büyümez.
- **Uzun bir konuşmada tek bir sıkıştırma kendini çabuk öder.** Canlı denetimimizde 452k token'daki bir isteğin okunması yaklaşık $0.09, 78k'lık yeni tabandaki bir isteğinki yaklaşık $0.016 tuttu. Yaklaşık $0.41'lik sıkıştırma, yaklaşık altı istekten sonra kendini ödedi.

En çok, sıkıştırmadan sonra devam eden, 1M'lik bir penceredeki uzun konuşmalarda kazandırır. Kısa bir konuşmada, bitmek üzere olan bir oturumda ya da korumanın onu kapalı tuttuğu 200k'lık bir pencerede az kazandırır ya da hiç kazandırmaz. Ve işin az önce konuşulan ayrıntılara ihtiyaç duyduğu yerde kazandırdığından fazlasına mal olabilir: uzun bir hata ayıklama dizisi, birçok dosyaya yayılan yarım kalmış bir düzenleme.

Yeniden oynatımın rakamları para için bir üst sınırdır: bir sıkıştırmadan sonra yeniden okunan dosyaları, kaybolan ayrıntıları ya da yanıtların kalitesini görmez. Bunların daha önemli olduğu yerde `Kendiliğinden`'i kapat: panel o zaman yalnızca bir ipucu verir.

## Panelin sayfası

`t`'ye, sonra `Bağlam`'a bas. Sayfa, yukarıdan aşağıya:

| Satır | Ne gösterir |
|---|---|
| `Bağlam` | Pencereye göre pay ve token'lar (tahminken `~`), %75'ten itibaren ya da ipucuyla `▲` ve sarı bir pay. Bir onaydan sonra sıkıştırmak için ona bas. Bir sıkıştırma beklerken ya da çalışırken: `‖ sırada`, sonra `sıkıştırılıyor`. |
| `▲ sıkıştırmaya değer` | İpucuyla: şimdi sıkıştırmanın istek başına ne kazandıracağı. |
| `Taban` | Bir isteğin son sıkıştırmadan hemen sonra taşıdığı ya da `sonraki istekte ölçülür`. |
| `Sonraki` | Noktanın nerede olduğu (`~500.0k üstünden`); bağlam onu geçtiğinde, turun sonunda ne geleceği; nokta %90'ın üstündeyse `Claude Code’un kendisi, sınıra yakın`. |
| `Son sıkıştırma` | Ne kadar önce, onu kim başlatmış olursa olsun. |
| `Ayarlar` | Hangi ayarların geçerli olduğu: `Genel` ya da `Bu oturum`. |
| `Eşik`, `Kendiliğinden`, `Ses`, `Toast` | Geçerli ayarlar, her biri kendisi hakkında bir satırla. |

`h` sayfanın her satırını açıklayan yardımını açar; `t` optimizasyonlar sayfasına geri döner.

## Riskler

- **Bir sıkıştırma ayrıntıları siler.** Model dosyaları yeniden okuyabilir, yeniden sorabilir ve bazen bir hata yapabilir. Panel varsayılan olarak kendiliğinden sıkıştırır ve yardımı bunun neye mal olduğunu söyler; işin ayrıntılara ihtiyaç duyduğu yerde, bunun yerine bir ipucu için `Kendiliğinden`'i kapat.
- **Bekleme.** Bir sıkıştırma yaklaşık 80 saniye sürer. Bir turun sonunda başlar ve bu arada yazdığın bir mesaj sırada bekler.
- **İpucu sık gelseydi** rahatsız edebilirdi. Tabanın üzerindeki koruma ve 10 dakikalık ara onu seyreltir ve döngüde bir kez gelir.
- **Claude Code kendi sıkıştırmasını değiştirebilir.** %90 tavanı ve tabanın ölçümü, onun nasıl sıkıştırdığına bağlı değildir.

## Ne yapmaz

- **Birkaç sabit seviye.** Onların yerini, her pencerede, son tabanın üzerindeki koruma alır.
- **Alt ajanları sıkıştırmak.** Yalnızca ana konuşmayı.
- **Bir tur sırasında sıkıştırmak.** Yalnızca bir turun sonunda.
- **Claude Code'un ayarlarını ya da ortam değişkenlerini değiştirmek.** Kendi seçenekleri modun seçenekleridir, `/config`'te.
- **Boştayken sıkıştırmak.** Bunu Claude Code yaklaşık bir saat sonra kendisi yapar.

## Maliyet ve veri

- **Sayfa hiçbir şeye mal olmaz.** Claude Code'un oturum için bildirdiği kullanımı okur; model çağrısı yok, ağ çağrısı yok.
- **Bir sıkıştırma bir özet çağrısına mal olur**, oturumunda sanki yazılmış gibi çalışır: canlı denetimimizde Claude Opus 5.5'te 452k token'da yaklaşık $0.41 (API fiyatlarıyla).
- **Ne tutar:** genel seçenekleri Claude Code'un kullanıcı ayarlarında (`/config`) ve bu oturumun iki ayar takımını, modun kendi deposundaki oturum kaydında. Konuşmanın hiçbir metni yok.
