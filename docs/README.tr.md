# Agent Tree // Forge

**Her şeyi gör. Her ajanı yönet. Daha az token harca.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#kurulum)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#kurulum)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#kurulum)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#i̇ş-başında-gör)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#kullanım)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#nasıl-davranır)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#i̇ş-başında-gör)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#kullanım)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#bilgi-tabanı)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#token-diyeti)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Claude Code için kontrol merkezin.*

Gerçek zamanlı gözlemlenebilirlik · Etkileşimli ajan yönetimi · Yerel terminal entegrasyonu

**Agent Tree // Forge**, [Claude Code](https://claude.com/claude-code)'un terminaline canlı bir yan panel ekleyen bir mod (eklenti). Panel, geçerli oturumun çalıştırdığı her şeyi tek bir ağaç olarak gösterir: ana konuşmayı, her alt ajanı ve workflow çalışmasını, ve advisor'ın çağrılarını. Her biri, oturumun bağlamını, kullanım limitlerini ve maliyetini gösteren bir başlığın altında, modeli, effort'u, durumu, geçerli aracı ve bağlam kullanımıyla gelir.

**Ne işe yarar**

**Token'larının nereye gittiğini gör. Sonra daha azını harca.**

Uzun bir Claude Code oturumunda her istek, taşıdığı her şey için yeniden öder: projenin talimatları, araç listesi ve konuşmanın tamamı. Agent Tree // Forge paranın nereye gittiğini gösterir ve gerekmeyeni keser.

| Özellik | Bize ne kazandırdı | Bedeli |
|---|---|---|
| [Bilgi tabanı](#bilgi-tabanı): küçük bir çekirdek; gerisini yalnızca ona ihtiyaç duyan görev okur | bir haftalık gerçek işte **maliyetin %20'si** ($604'ün $123'ü) | skill'lerin çalıştırmaları, onları sen başlattığında |
| [Eşikte sıkıştırma](#eşikte-sıkıştırma): 1M'lik bir pencerede %50'de kendiliğinden sıkıştırır | gerçek dökümlerin bir yeniden oynatımında **ana konuşmaların maliyetinin %15–18'i** (bir üst sınır) | bir özet çağrısı (bizde yaklaşık $0.41, 452k token'dan 17k'ya) |
| [Token Diyeti](#token-diyeti): bir basışla projenin hiç kullanmadığını çıkarır | **her istekten yaklaşık 4.8k token**, bizde haftada yaklaşık $9 | hiçbir şey: hiçbir model çağırmaz |

Üçü bir isteğin farklı kısımlarını keser (talimatları, konuşmayı, araç listesini), bu yüzden yan yana çalışırlar; ama payları farklı toplamlara göredir ve toplanmazlar. Rakamlar kendi işimizden geliyor ve seninkiler farklı olabilir: bilgi tabanı optimize edicisi bu yüzden önce, projenin kendi işinden, bir bölmenin karşılığını verip vermediğini hesaplar. Her ölçüm; yöntemi, maliyeti ve hatalarıyla birlikte herkese açıktır: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.tr.md).

**Gör ve yönlendir**
- **Claude ne yapıyor, canlı olarak:** her ajan, alt ajan ve workflow çalışması tek bir ağaçta; modeli, effort'u, durumu ve şu an çalıştırdığı araçla.
- **Bir bakışta kullanım:** bağlam penceresi, sıfırlanma zamanlarıyla 5 saatlik ve 7 günlük kullanım limitleri, tahmini maliyet ve advisor'ın çağrıları.
- **Panelden yönlendirme:** oturumun modelini, effort'unu ya da advisor'ını değiştirmek, yeni alt ajanların neyi alacağını seçmek, çalışan bir ajanı başka bir modele taşımak, bir ajana mesaj göndermek ya da bir basışla sıkıştırmak.
- **Takılıp kalan bir ajan:** aynı başarısızlık üç kez geri geldiğinde ajanın yanında `↻3`; böylece daha fazla token yakmadan önce onu görürsün.
- **Güncel tutulan proje talimatları:** Claude Code'un her oturuma yüklediği bilgi tabanını işin kendisinden kuran, denetleyen ve büyüten skill'ler.

**Nerede ve neyle**
- Claude Code 2.1.328 ya da daha yeni, terminal arayüzünde, Windows, macOS veya Linux üzerinde. Claude Code'un mods API'si üzerinde çalışır; bu API erken erişimdedir ve sürümler arasında değişebilir.
- Terminal yeterince genişse (yaklaşık 110 sütun) panel, tam ekran modunda sohbetin yanına yerleşir; aksi halde `/tree` onu açar (bkz. [Panel görünmüyor mu?](#panel-görünmüyor-mu-tree-yaz)).
- Arayüzü 24 dil konuşur. Bilimkurgu görünümlü Forge HUD ya da klasik bir görünümle, isteğe bağlı seslerle ve bildirimlerle gelir.

Yalnızca izler ve panelde bir şey seçmedikçe hiçbir şeyi değiştirmez (Token Diyetinin çıkardığı bir araç da yalnızca senin basışınla). Kendi başına hiçbir model çağrısı yapmaz: bilgi tabanı skill'leri ve `/compact` oturumunda çalışır: onlara bastığında, mod eşikte sıkıştırdığında (varsayılan olarak açık; tek bir anahtar bunu kapatır) ya da varsayılan olarak kapalı iki seçenekten biriyle mod bir skill'i başlattığında. Tek ağ çağrısı kendi güncellemesi için günlük bir denetimdir ve bunu kapatabilirsin (bkz. [Güncellemeler](#güncellemeler) ve [PRIVACY.md](../PRIVACY.md)).

---

## İçindekiler

- [Yenilikler](#yenilikler)
- [İş başında gör](#i̇ş-başında-gör)
- [Kurulum](#kurulum)
  - [Panel görünmüyor mu? `/tree` yaz](#panel-görünmüyor-mu-tree-yaz)
- [Nasıl davranır](#nasıl-davranır)
- [Görünüm ve ses](#görünüm-ve-ses)
- [Windows'ta bildirimler](#windowsta-bildirimler)
- [Kullanım](#kullanım)
- [Seçenekler](#seçenekler)
  - [Genel ya da yalnızca bu oturum](#genel-ya-da-yalnızca-bu-oturum)
- [Güncellemeler](#güncellemeler)
- [Bilgi tabanı](#bilgi-tabanı)
- [Token Diyeti](#token-diyeti)
- [Eşikte sıkıştırma](#eşikte-sıkıştırma)
- [Token optimizasyonu](#token-optimizasyonu)
- [Geliştirme](#geliştirme)
- [Anahtar sözcükler](#anahtar-sözcükler)
- [Projeyi destekle](#projeyi-destekle)
- [Lisans](#lisans)

---

## Yenilikler

Her sürümde neyin değiştiği, en yenisi önde, [RELEASE_NOTES.md](RELEASE_NOTES.tr.md) dosyasındadır. Bilgi tabanı skill'lerinin, Token Diyetinin ve bağlam sayfasının kılavuzları da [`docs/`](./) içindedir: [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.tr.md), [TOKEN_DIET.md](TOKEN_DIET.tr.md), [CONTEXT.md](CONTEXT.tr.md) ve neyi tasarruf ettirdiklerini nasıl ölçtüğümüz, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.tr.md).

## İş başında gör

**Video.** İngilizce anlatımlı kısa bir video ajan ağacını iş başında gösterir. YouTube'da izlemek için resme tıkla. Bilgi tabanının, Token Diyetinin ve bağlam sayfasının her birinin videosu aşağıda kendi bölümündedir.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: ajan ağacı, 1 dakika 24 saniye"></a></p>

**Ağaç** (1:24). Her ajan tek bir ağaçta, başlık, onay bekleyen ya da bir hatada takılıp kalan bir ajan, panelden yönetim, bir workflow çalışması.

<p align="center"><img src="hud-working.gif" width="588" alt="Claude çalışırken Forge HUD: model, bağlam, limitler ve advisor ile başlık; çizgileri boyunca bir kuyruklu yıldızın koştuğu ajan ağacı; en yeni satırını yazan günlük"></p>

**Claude çalışırken.** Başlık oturumu özetler: model ve effort, bağlamın doluluğu, kullanım limitleri ve advisor. Altında her ajan, modeli, geçerli aracı ve bağlam kullanımıyla bir satırdır ve ağacın çizgileri boyunca bir kuyruklu yıldız koşar. Aynı hataya tekrar tekrar çarpan bir ajan sarı bir `↻` ve sayıyı alır (burada gezgin, `↻4 · aynı hata 4×`). Alttaki günlük az önce olanı yazar.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Başlığın altında açılan bir seçim paneli: oturumun modeli, kullanımdaki ışıklı"><br><b>Seçim panelleri.</b> Bir <code>▾</code> başlığın altında bir panel açar: oturumun modeli, effort'u ya da advisor'ı, ya da yeni alt ajanların alacağı. Birini seçmek, yazacağın komutun aynısını çalıştırır (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>) ve başlık, etkili olana dek onu bekliyor olarak gösterir.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Panelin dibinde mesaj paneli: bir effort satırı ve bir ajana yazılan mesaj"><br><b>Bir ajana mesaj.</b> Bir ajanın satırındaki <code>✎</code> panelin dibinde bir mesaj paneli açar. Çalışan bir ajan mesajı bir sonraki adımında okur, biten bir ajan ise alanın üstünde seçilen effort ile onunla sürdürülür.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Altında ajanları ve durumlarının bir mürettebat çubuğu olan, tek satır bir workflow çalışması"><br><b>Workflow çalışmaları.</b> Bir workflow çalışması tek bir satırdır: adı, duruma göre sayılan ajanları, süresi ve durumlarının bir mürettebat çubuğu. İş başındaki ajanları altında asılı durur ve satıra basmak hepsini gösterir.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Henüz alt ajan yok sözlerinin yanında tarama yapan bir radar ile boş bir ağaç"><br><b>Boş bir ağaç.</b> İlk alt ajan başlayana dek bir radar “Henüz alt ajan yok.” sözünün yanında tarar. Başlık ve günlük her zamanki gibi çalışır.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Bilgi tabanı sayfası: her oturumun yüklediği, son denetimin kararı, skill'lerin düğmeleri ve seçenekler; hızlı bir denetim turu bekler, çalışır ve kararı olduğu gibi bırağa çevirir"><br><b>Bilgi tabanı sayfası.</b> <code>t</code>, sonra <code>Bilgi tabanı</code>: her oturumun yüklediği, son denetimin kararı ve sonra neyin değiştiği, her skill için bir düğmeyle. Burada <code>► hızlı</code> Claude'un turunun bitmesini bekler, çalışır ve kararı “elle düzenle”den “olduğu gibi bırak”a döner.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Token Diyeti: optimizasyonlar sayfasında dört yeni öneri, sonra kendi sayfası; bir sunucu ve bir araç çıkarılır, araç geri getirilir"><br><b>Token Diyeti.</b> <code>t</code>, sonra <code>Token Diyeti</code>: her isteğin taşıdığı, projenin hiç kullanmadığı. Burada optimizasyonlar sayfası <code>▲ 4 yeni</code> gösterir; sayfada bir MCP sunucusu ve bir yerleşik araç <code>► çıkar</code> ile çıkarılır ve araç <code>↺ geri getir</code> ile geri getirilir.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Açılış dizisi: başlık yazılır, sistemler tamam der, sonra panel kendini çizer"><br><b>Açılış.</b> Panel ilk açıldığında Forge HUD açılır: başlık yazılır, sistemler rapor verir, sonra panel kendini çizer. Hareket seçeneği ya da Claude Code'un azaltılmış hareket ayarı bunu ve diğer her efekti durdurur.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Kurulum

Bir terminalden:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Bir oturumun içinden:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Panel görünmüyor mu? `/tree` yaz

Panel kendiliğinden yalnızca bir oturum başladığında, Claude Code'un tam ekran modunda, yaklaşık 110 sütun ya da daha geniş bir terminalde açılır. Başka her yerde başta hiçbir şey görünmez ve bu beklenen bir durumdur:

- **İstemde `/tree` yaz.** Paneli açar: geniş bir tam ekran terminalde sohbetin yanında, aksi halde istemin üstünde satır içi. `/tree close` onu kapatır ve `/tree` geri getirir.
- **Çalışan bir oturumda yeni mi kurdun?** Önce `/reload-plugins` çalıştır ya da Claude Code'u yeniden başlat; böylece mod yüklenir.
- **`/tree` komutu yok mu?** Başka bir eklenti adı zaten kullanıyorsa, modun komutu `/forge-tree` olur.
- **Başlangıçta aç** (bir seçenek, varsayılan olarak açık; panelde `o` ya da `/config`) onun kendiliğinden açılıp açılmayacağına karar verir.

## Nasıl davranır

Mod izler. Bir şeyi yalnızca panelde seçtiğinde değiştirir:
- oturumun modeli, effort'u ya da advisor'ı (senin için `/model`, `/effort` ya da `/advisor` çalıştırır, sanki yazılmış gibi);
- yeni alt ajanların aldığı model ve effort, oturum için;
- çalışan bir alt ajanın modeli, bir sonraki isteğinden;
- panelden bir ajana gönderdiğin mesaj ve onunla giden effort;
- modun kendi seçenekleri, seçenekler sayfasında (`/config`'in ayarladığı gibi);
- konuşmanın bir sıkıştırması, panelinde onayladığında (`/compact` çalıştırır, sanki yazılmış gibi; süren bir tur onu bitişine dek tutar);
- belirlediğin eşikte bir sıkıştırma, `Kendiliğinden` anahtarı açıkken (varsayılan olarak açık; kapatıldığında bunun yerine bir ipucu gelir; bkz. [Eşikte sıkıştırma](#eşikte-sıkıştırma));
- bir bilgi tabanı skill'i, sayfasının `►` düğmesinden (skill'i çalıştırır, sanki yazılmış gibi);
- bir projenin bilgi tabanı politikasının (`AI/README.md`) iki ayarı: öğrenme modu ve boyut sınırları, her biri önce bir yedekle.

Yalnızca üç seçenek modun bir şeyi kendiliğinden başlatmasına izin verir: ikisi bir bilgi tabanı skill'ini, ikisi de varsayılan olarak kapalı (bkz. [Bilgi tabanı](#bilgi-tabanı)), biri ise bir sıkıştırmayı, varsayılan olarak açık (bkz. [Eşikte sıkıştırma](#eşikte-sıkıştırma)). Diğer her hook olayını değiştirmeden iletir ve modun bir hatası da öyle.

## Görünüm ve ses

Bilimkurgu görünümlü **Forge HUD** ile gelir: bir durum lambalı başlık çubuğu, gruplar arasında etiketli raylar, LED çubuklar, ağacın kökünde mor bir çekirdek olarak ana oturum, köşe parantezli paneller, bir neon palet ve koyu temada lacivert bir plaka. Ve hareket eder: ağacın her çizgisi boyunca bir kuyruklu yıldız koşar, Claude çalışırken çekirdek atar, yeni günlük satırları kendilerini yazar, yeni bir ajanın adı belirir, biten biri parlar, başarısız olan biri bozulur, paneller açılır, bir tarama çizgisi geçer, boş bir ağacı bir radar tarar ve panel ilk açıldığında açılır. Klasik görünüm bir seçenek uzaklığındadır ve Hareket seçeneği hepsini durdurur. Olanlar için **bilimkurgu sesleri** de çalabilir: bir advisor çağrısı, bir ajanın başlaması, bitmesi, başarısız olması ya da beklemesi, bir turun sonu, kırmızı bir alarm, bağlamın sıkıştırma eşiğine ulaşması, panelin çalışmaya başlaması. Advisor çağrısı ve yeni bir ajanın başlaması dışında varsayılan olarak açıktırlar; her birinin kendi anahtarı vardır.

Ayrıca Claude Code'un kendi bildirim kanalı üzerinden **bildirimler** gönderir, böylece terminalden uzakta da sana ulaşırlar: bir ajan seni beklediğinde, bir ajan ya da workflow çalışması başarısız olduğunda, bir workflow çalışması bittiğinde, isteminin ana yanıtı hazır olduğunda (sen Esc ile durdurduğunda ya da bir arka plan görevinin uyandırdığı bir tur için değil) ya da kırmızı bir alarm yükseldiğinde. Bir tür en çok her 10 saniyede bir gelir (bildirimler sayfasındaki Aralık ayarı: kapalı, 5, 10, 20, 30 ya da 60 saniye); bu arada gelenler bir sonrakine birleştirilir. Claude masaüstü uygulamasında bir bildirim yalnızca 20 saniye içinde oturuma dönmediysen görünür (ya da aralık daha kısaysa aralık); bir terminal, bildirim kanalının izin verdiği gibi onu hemen gösterir. Claude Code'un terminalde kanalı olmadığı yerde (örneğin Windows Terminal), Windows'ta mod onu kendisi bir Windows bildirimi olarak gösterir (bkz. [Windows'ta bildirimler](#windowsta-bildirimler)). Varsayılan olarak açıktırlar ve her birinin kendi anahtarı vardır; bildirimler sayfası sonuncusunun akıbetini gösterir.

## Windows'ta bildirimler

Claude Code bir bildirimi ayarlarının adlandırdığı kanaldan gönderir (`/config` → Bildirimler). `auto` üzerinde bırakıldığında bu kanal Windows Terminal'de hiçbir şey bulamaz; yani kendi başına orada hiçbir bildirim görünmez. Bu durumda mod bildirimlerini kendisi gösterir:

- **Bir Windows bildirimi olarak,** Windows 10 ve 11 ile gelen Windows PowerShell üzerinden (kurulacak modül yok). Windows onu **Windows PowerShell** altında, `Agent Tree // Forge` başlığıyla listeler.
- **Sessiz,** modun kendi sesleri onun yerine konuştuğundan (Ses açıkken).
- **Tür başına bir tane** bildirim merkezinde: yenisi eskisinin yerini alır, böylece birikmezler.
- **Hemen:** bir terminalde "yalnızca uzaktayken" yoktur; bu yüzden varsayılan anahtarlarla her ana yanıtın sonu da bir tane getirir. Her olay bildirimler sayfasında kapatılabilir (`o`, sonra `Bildirim olayları`).
- **Yalnızca Claude Code'un kanalı olmayan yerde:** Claude Code'da bildirimleri kapattığında ya da orada terminal zili gibi bir kanal seçtiğinde asla.
- **Afişin görünüp görünmeyeceğine Windows karar verir:** Rahatsız Etmeyin'de ya da Windows PowerShell için bildirimler kapalıyken yalnızca bildirim merkezine düşer.

Bildirimler sayfası, sonuncusunun akıbetini başlığının altında gösterir (`son: ✓ Windows bildirimi olarak gönderildi` ya da hiçbir şey neden gösterilmedi) ve oradaki `►` herhangi bir olayın bir testini şimdi gönderir.

## Kullanım

- Tam ekran modunda, terminal yeterince genişse (yaklaşık 110 sütun ya da daha fazla), bir oturum başladığında panel sohbetin yanında açılır.
- Aksi halde ya da kapattıktan sonra `/tree` ile aç. `/tree close` ile kapat.
- Panele odaklanmak için `ctrl+x tab` bas. Sonra:
  - `↑` / `↓` panelin düğmeleri arasında gezinir (bir ajanın satırında iki ya da üç tane vardır: satır, `✎` ve çalışan bir ajanın modeli).
  - `Enter` ya da bir tık, bir ajanın dökümünü ana görünümde açar.
  - `main` satırı sohbete geri döner.
  - `f` biten ajanları gösterir ya da gizler.
  - `l` günlüğü gösterir ya da gizler. `f` ve `l`'nin ikisi de sonraki oturumlar için hatırlanır.
  - `o` seçenekler sayfasını açar: modun her seçeneği, bir basışla çevrilir ya da adımlanır (`açık`/`kapalı`, `− 5 +`) ve dil. Seçimler, `/config`'in kaydettiği gibi, her oturum için Claude Code'un ayarlarına gider. Onun `Ses olayları ▸` satırı sesler sayfasını açar: her ses, şimdi duymak için `►` ve kendi anahtarıyla. Onun `Bildirim olayları ▸` satırı bildirimler sayfasını açar: her bildirim, şimdi bir test göndermek için `►` (bir toast bunun gidip gitmediğini ve hangi kanaldan gittiğini söyler) ve kendi anahtarıyla.
  - `t` optimizasyonlar sayfasını açar; daha az token harcamanın her yolu için bir satır. `Bilgi tabanı` bilgi tabanı sayfasını açar (bkz. [Bilgi tabanı](#bilgi-tabanı)) ve `Bağlam` bağlamın sayfasını: şimdi sıkıştır ve panelin sıkıştırmanın karlı olduğunu söylediği eşik (bkz. [Eşikte sıkıştırma](#eşikte-sıkıştırma)). `t` yanındaki sarı bir `▲`, bunlardan birinin bir bakışa ihtiyacı olduğunu söyler.
  - `h` açıklamayı açar; ayrıca paneli nasıl kapatacağını (`/tree close`) ve yeniden açacağını (`/tree`) söyler. Bir sayfada (seçenekler, sesler, bildirimler, optimizasyonlar, bilgi tabanı, bağlam) `h`, o sayfanın her satırını ve düğmesini açıklayan kendi yardımını açar.
  - Panelden uzun bir yardım ya da sayfa sayfalanır: `j` bir sayfa aşağı, `k` bir sayfa yukarı gider ve tuşların üstündeki `▲  ▼  9–16 / 34` satırı aynısını yapar. Hiçbir şey dışarıda bırakılmaz.
  - Sayfalarda basılabilen şey camgöbeğidir: `►` şimdi bir şey çalıştırır, `●` kullanılan değeri işaretler ve `○` bir basışın seçtiği başka bir değeri.
- İkinci satırdaki `▾Opus 5.5 · ▾xhigh`: başlığın altındaki bir panelde başka birini seçmek için modele ya da effort'a bas. Panel senin için `/model` ya da `/effort` çalıştırır; böylece Claude Code, onları yazdığında yaptığı gibi, seçimi yeni oturumlar için varsayılan olarak da kaydeder. Etkili olana dek satır onu bekliyor olarak gösterir (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: advisor'ı seçmek (Fable, Opus, Sonnet) ya da kapatmak için bas; panel senin için `/advisor` çalıştırır.
- Bağlam satırındaki `▾47%`: konuşmayı sıkıştırmak için bas. Başlığın altındaki bir panel, sıkıştırmanın neyi okuduğunu söyler ve onaylamanı ister (`► şimdi sıkıştır`); panel sonra senin için `/compact` çalıştırır. Claude çalışırken turun bitişini bekler (`‖ sırada`), sonra satır `sıkıştırılıyor` der. Bağlamın sıkıştırma eşiğine ulaştığı yerde `▾` nabız gibi atar (bkz. [Eşikte sıkıştırma](#eşikte-sıkıştırma)).
- `ajanlar  model: ▾auto   effort: ▾auto`: yeni alt ajanların aldığı, yalnızca bu oturum. Burada seçilen bir model, Claude başka birini istediği yerde bile geçerlidir (fork'lara, sürdürülen çalışmalara ya da workflow ajanlarına değil). Burada seçilen bir effort, sonradan başlayan alt ajanların her isteğiyle gider; zaten iş başındaki ajanlar kendininkini tutar. Bir `/resume` oturumun seçimini geri getirir.
- Çalışan bir alt ajanın satırındaki `▾Haiku 5.5 · low`: o ajanı bir sonraki isteğinden itibaren başka bir modele geçirmek için modele bas (`auto` ona kendi modelini geri verir). Yeni bir model ajanın bağlamını kendi fiyatıyla yeniden okur. Satırın geri kalanı hâlâ ajanın dökümünü açar. Çalışan bir ajanın effort'u değiştirilemez: Claude Code çalışmasının başladığı düzeyi korur.
- Bir ajanın satırındaki `✎`: o ajana bir mesaj yaz. Panelin dibinde çerçeveli bir panel açılır; mesajın gönderileceği effort ile (`auto` ajanın kendi düzeyini korur) ve altında üç satırlık, kayan bir alan (`↑` / `↓` onun içinde gezinir); `Enter` gönderir, `Shift+Enter` yeni bir satır başlatır, `×` kapatır. Çalışan bir ajan onu bir sonraki isteğinde okur; biten bir ajan onunla sürdürülür. Günlük gönderilen her mesajı not eder; iletilmeyen bir mesaj paneli açık tutar ve nedenini söyler. Yazdığın, panel kapalıyken korunur.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` bir workflow çalışmasıdır: tüm çalışma için tek bir satır; adıyla, ne zaman başladığıyla (yer olan yerde), kaç ajan başlattığıyla ve nerede durduklarıyla, ve süresiyle. Altında iş başındaki, bekleyen ya da başarısız ajanlar vardır; bitenler yalnızca sayılır. Tüm ajanlarını göstermek için satıra bas ve katlamak için yine bas (`f` her çalışmanınkini gösterir). Workflow betiğinin açıklaması alt satırdadır. Günlük, bir çalışmanın ne zaman başladığını ve nasıl bittiğini not eder, ajanlarının her birini değil. Bir çalışmanın ajanları mesaj ya da model geçişi almaz: bir testte birine gönderilen bir mesaj workflow'a ulaşmadı, ama sonradan o ajanın ikinci bir çalışmasını başlattı.
- Ağacın dibindeki `+ n daha`, panelin her ajanı tutamadığı yerde: tüm ağacı sayfa sayfa gezmek için bas; ajan başına bir satır, başlık ve tuşlar yerinde kalır. `▲` ve `▼` sayfayı çevirir (her sayfa öncekinin son satırını korur), `×` geri döner. Her şey yeniden sığdığında (daha uzun bir panel, biten ajanlar), panel kendiliğinden geri döner.
- Üst satırın sonundaki `▾en` panelin dilidir. Ona bas (bir tık ya da `ctrl+x tab`, oklar ve `Enter`) ve başlığın altında açılan panelde 24 dilden birini seç: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Seçim her oturum için korunur. Sen seçene dek panel Claude Code'un `language` ayarını, sonra sistemin görüntü dilini, o da yoksa İngilizceyi izler.

| İşaret | Anlamı |
|---|---|
| `⠹` | çalışıyor (döner işaret modelin renginde çizilir) |
| `✓` | bitti (yeşil) |
| `✗` | başarısız |
| `■` | durduruldu (sarı) |
| `◌` | başlıyor (modelin renginde) |
| `‖` | bekliyor |
| `○` | boşta (modelin renginde) |
| `◆` | advisor çağrısı (sunucu tarafı bir araç; ne zaman çağıracağına Claude karar verir). Bağlam satırının hemen altında advisor'ın bloğu modelini, ana oturumun ve ajanların kaç çağrı yaptığını, son çağrıyı (kim, ne kadar önce, ne kadar sürdü) ve çağrıların ortalama uzunluğunu gösterir |
| `◆2` | bir ajanın yanında: advisor'a iki kez sordu |
| `ctx` | bağlam penceresinin payı, hava olarak, token-weather ölçeği: ☀ <%25 sarı, ☁ <%50 camgöbeği, ☂ <%75 mavi, ☇ <%90 macenta, ↯ %90+ kırmızı |
| `643.6k / 1M` | bağlam satırı: kullanımdaki token'lar pencerenin üzerinde, token-weather bandının yazdığı gibi |
| `▾47%` | bağlamın payı; konuşmayı sıkıştırmak için bas (onayladığında `/compact` çalıştırır); sıkıştırmanın karlı olduğu yerde nabız gibi atar (sıkıştırmanın ipucu) |
| `‖ sırada` / `sıkıştırılıyor` | istediğin bir sıkıştırma, turun bitişini bekler, sonra çalışır; bir bilgi tabanı skill'i `‖ sırada`, sonra bir döner işaret gösterir, aynı şekilde |
| `▲ +23.7k` / `▼` | bağlamın son ana tur boyunca nasıl büyüdüğü ya da küçüldüğü (bir sıkıştırma onu küçültür) |
| `~` | bağlam payı yerel bir tahmindir: bir başlangıçtan, bir `/resume`, bir `/clear` ya da bir sıkıştırmadan hemen sonra, ilk yanıt onu ölçene dek |
| `≈$` | istemci tarafı maliyet tahmini, fatura değil |
| `oturum` / `tümü` | planın kullanımı, pencere başına bir satır (oturumun 5 saati; haftanınki, her modelin kullanımını sayar): bir çubuk ve kullanılan pay (yeşil, %60'tan sarı, %90'dan kırmızı; ikisi de seçenektir), sonra ne zaman sıfırlandığı, yerel saat (başka bir gün adıyla: `Cuma 18:12`) ve ona ne kadar kaldığı (`sıfırlanır 16:24 · 2sa12dk sonra`). Dar paneller bunları `5sa` ve `7g` diye adlandırır. Satırlar bir yanıt limitleri bildirdikten sonra görünür ve yalnızca bir abonelikte; bir oturumun başlangıcından, bir yanıt onları doğrulayana dek, son bilinenler `~` ile işaretli gösterilir (zaten sıfırlanmış pencereler dışarıda bırakılır). Bir /resume ya da /clear onları korur: onlar hesabındır, oturumun değil |
| `▾en` | panelin dili; 24 taneden birini seçmek için bas |
| `▾Opus 5.5` / `▾xhigh` | oturumun modeli ve effort'u; değiştirmek için bas (`/model` / `/effort` çalıştırır) |
| `→ Sonnet` | panelin istediği bir model ya da effort, etkili olana dek |
| `◆ ▾Fable 5.2` | advisor; değiştirmek ya da kapatmak için bas (`/advisor` çalıştırır) |
| `ajanlar ▾auto` | yeni alt ajanların aldığı, bu oturum: modelleri ve effort'ları |
| `▾Haiku 5.5` | çalışan bir ajanın satırında: modelini bir sonraki isteğinden itibaren değiştir |
| `▾→Sonnet` | çalışan bir ajan için bir geçiş, bir istek onunla gidene dek |
| `✎` | bir ajanın modelinin yanında: ona bir mesaj gönder (biten sürdürülür) |
| `▣` | bir workflow çalışması, ajanları altında, ağacın çizgi renginde (başarısız olduğunda kırmızı); tüm ajanlarını göstermek için bas |
| `× 6  4✓ 1⠹ 1✗` | bir workflow çalışmasının ajanları: kaç tane başlattığı, sonra kaçının bittiği (yeşil), çalıştığı (modelin rengi), başarısız olduğu (kırmızı); bekleyen `‖` ve durdurulan `■` sarı |
| `▲  ▼  9–16 / 34  ×` | `+ n daha` düğmesine bastıktan sonra bir seferde bir sayfa olarak tüm ağaç: sayfayı çevir, kaç satırdan hangileri görünüyor, geri |
| `▲  ▼  9–16 / 34` | panelden uzun bir yardım ya da sayfa; `j` ve `k` de sayfayı çevirir |
| `►` | bir sayfada: şimdi bir şey çalıştırır (bir skill, bir ses, bir test bildirimi, bir sıkıştırma) |
| `●` / `○` | bir sayfada: kullanılan değer / bir basışın seçtiği başka bir değer |
| `t` yanında `▲` | optimizasyon sayfalarından birinin bir bakışa ihtiyacı var: bilgi tabanı (aşılan bir boyut sınırı, iş isteyen bir karar, öğrenilecek bir sıkıştırma), Token Diyeti (yeni öneriler) ya da bağlam (sıkıştırmanın ipucu) |
| bir ajanın yanında `↻3` | aynı başarısızlık son çağrılarında 3 kez geri geldi (Token Diyetinin döngü işareti; yalnızca izler) |
| `· high` | effort, oturumun ve her ajanın modelinin yanında: low, med, high, xhigh, max (dar panel: lo, md, hi, xh, mx) |

## Seçenekler

Bunlar panelin seçenekler sayfasında (`o`) ya da `/config` üzerinden ayarlanır; ikisi de onları aynı şekilde kaydeder. **Geneldirler**: Claude Code onları kullanıcı ayarlarında (`~/.claude/settings.json`, `pluginConfigs` altında), her oturum ve her proje için tutar. `--plugin-dir` ile çalıştırılan bir kopya, kurulu olandan ayrı, kendininkini (`forge-agent-tree@inline`) tutar.

| Seçenek | Varsayılan | |
|---|---|---|
| Başlangıçta aç | açık | Etkileşimli bir oturum başladığında paneli aç |
| Forge HUD | açık | Bilimkurgu görünümü; kapalı: klasik görünüm. Açık ya da ANSI bir temada Claude Code'un adlandırılmış renklerini korur ve plaka çizmez |
| Hareket | açık | Claude çalışırken döner işaret; üç hücre ya da daha uzun çubuklar boyunca koşan bir ışık ve ağacın her çizgisi boyunca, boştayken de bir nabız. Claude Code'un azaltılmış hareket ayarı da onu kapatır |
| Genişlik | 56 | Sabitlenmiş panelin istediği sütunlar; elle sürüklenen bir genişlik kazanır |
| Günlük satırları | 5 | Panelin gösterdiği günlük satırı sayısı (0 ila 20; dar görünümde en çok bir); 0 günlüğü gizler |
| Limitler: sarı eşiği | 60 | Oturum ya da tüm modeller çubuğunun sarıya döndüğü ve HUD'un lambasının CAUTION gösterdiği pay (%) |
| Limitler: kırmızı eşiği | 90 | Kırmızıya döndüğü ve lambanın CRITICAL gösterdiği pay (%); sarıdan yüksek |
| Ses | açık | Panelin her sesi bir arada; her olayın sesler sayfasında kendi anahtarı vardır: ajan bitti, ajan hatası, ajan bekliyor, tur bitti, kırmızı alarm, sıkıştırma ve açılış açık; advisor çağrısı ve ajan başladı kapalı. macOS onları kendisi çalar, Windows PowerShell üzerinden, Linux `paplay` ya da `aplay` üzerinden |
| Bildirimler | açık | Her bildirim bir arada, Claude Code'un bildirim kanalı üzerinden (`/config`); her olayın bildirimler sayfasında kendi anahtarı vardır, hepsi açık: ajan bekliyor, hata, workflow bitti, tur bitti, kırmızı alarm; ve oradaki Aralık, varsayılan olarak 10 saniye, bir türün en çok ne sıklıkla geleceğidir. Metin ajanın, workflow çalışmasının ya da isteminin başlangıcının adını verir. Windows'ta, Claude Code'un terminalde kanalı olmadığı yerde, mod onu PowerShell üzerinden bir Windows bildirimi olarak gösterir (bkz. [Windows'ta bildirimler](#windowsta-bildirimler)) |
| İstemin üstündeki satır | açık | Panel kapalıyken, istemin üstündeki bir satır token-weather'ınki gibi okunur; token-weather'ın grafiğini çizdiği yerde panelin kendi bağlam çubuğuyla ve ardından iş başındaki ajanlarla: `☁ Bulutlu  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k son tur  ⠹ 2 çalışıyor · 1 bekliyor`. token-weather'ın kendi satırının da orada olduğu yerde, bu yalnızca iş başındaki ajanları tutar |
| Otomatik güncelleme | açık | Günde bir kez, marketplace'ten kurulmuş bir kopya GitHub'da daha yeni bir sürüm olup olmadığına bakar ve onu kurar (bkz. [Güncellemeler](#güncellemeler)) |
| Bilgi tabanı: Denetim yolu | betik | Sayfası başlattığında bilgi tabanı denetiminin nasıl saydığı: `betik` (Node; kesin, daha az token) ya da `model` (Node yok; daha çok token, daha az kesin). `kapalı` sayfada canlı sayı göstermez, yalnızca son raporunkini, ve otomasyon yok (bkz. [Bilgi tabanı](#bilgi-tabanı)) |
| Bilgi tabanı: Otomasyon | açık | Bilgi tabanı sayfasının sayılarını bir başlangıçta, bir bilgi tabanı dosyasını düzenleyen bir turdan sonra ve zamanlayıcısında yeniden sayar; bir sorun `t` yanına sarı bir `▲` koyar. Yalnızca dosyaları okur ve token harcamaz |
| Bilgi tabanı: Zamanlayıcı | 10 | Otomasyon açıkken ayrıca her bu kadar dakikada bir sayar (0, 5, 10 ya da 30), böylece başka bir düzenleyicide yapılan bir düzenleme de görünür |
| Bilgi tabanı: Oto denetim | kapalı | Otomasyon açıkken, yeni bir sorunda mod hızlı denetimi kendisi başlatır, bilgi tabanının her durumu için bir kez, Claude boştayken. Token harcar |
| Bilgi tabanı: Oto öğrenme | kapalı | Konuşma sıkıştırıldıktan sonra mod öğrenmeyi turun sonunda kendisi başlatır, bir sıkıştırmada bir kez. Token harcar |
| Token Diyeti | açık | Her isteğin taşıdığı, bu projenin hiç kullanmadığı şeyi, projenin yerel dökümlerinden ölçer; token yok (bkz. [Token Diyeti](#token-diyeti)) |
| Token Diyeti: Döngü işareti | açık | Aynı başarısızlık son 40 çağrısında n kez geri geldiğinde bir ajanın yanında `↻n`; yalnızca izler |
| Token Diyeti: Araçları çıkar | açık | Projenin hiç kullanmadığı araçları ve MCP sunucularını önerir; `► çıkar` birini bu projenin oturumlarından çıkarır, `↺ geri getir` geri getirir. Kapalı: hiçbir şey önerilmez ya da çıkarılmaz |
| Sıkıştırma: Eşik | 50 | Bir turun sonunda, bağlam penceresinin bu payından (%) itibaren panel sıkıştırmanın karlı olduğunu söyler: başlıktaki `▾` nabız gibi atar, bir kez bir ses ve bir toast gelir. 5'lik adımlarla 20 ila 90 ya da kapalı; bağlam son tabanın üzerine 200k token büyümeden asla (bkz. [Eşikte sıkıştırma](#eşikte-sıkıştırma)) |
| Sıkıştırma: Kendiliğinden | açık | Eşikte mod, ipucu yerine turun sonunda `/compact`'ı kendisi çalıştırır; bir alt ajan ya da workflow çalışması iş başındayken asla. Bir özet çağrısına mal olur ve ayrıntılar kaybolur |
| Sıkıştırma: Toast | açık | İpucunun toast'u, döngüde bir kez; mod kendiliğinden sıkıştırırken yok. Sesi sesler sayfasındadır (`Sıkıştırma`) |

### Genel ya da yalnızca bu oturum

Panelin ayarladığı ve ne kadar sürdüğü:

| Tutulan | Ne | Nerede |
|---|---|---|
| **Genel**, her oturum | yukarıdaki seçenekler | Claude Code'un kullanıcı ayarları (`pluginConfigs`) |
| | panelin dili (`▾en`) | modun kendi deposu |
| | oturumun modeli (`▾Opus 5.5`), effort'u (`▾xhigh`) ve advisor'ı (`◆ ▾Fable`) | Claude Code'un ayarları: panel `/model`, `/effort` ve `/advisor` çalıştırır, bunlar onları yeni oturumlar için varsayılan olarak kaydeder |
| | biten ajanların (`f`) ve günlüğün (`l`) gösterilip gösterilmediği | modun kendi deposu |
| | son güncelleme denetiminin ne zaman çalıştığı (günde bir kez, bkz. [Güncellemeler](#güncellemeler)) | modun kendi deposu |
| **Bu proje** | bilgi tabanının öğrenme modu ve boyut sınırları | projenin politikası, `AI/README.md`; bilgi tabanı sayfası onu değiştirir (`AI/.kb/` altında bir yedekle); commit edildiğinde projede çalışan herkes onu paylaşır |
| | modun bilgi tabanının hangi durumunu kendiliğinden denetlediği (Bilgi tabanı: Oto denetim) | modun kendi deposu, proje klasörüne göre |
| | Token Diyetinin ölçümü, çıkardığın ya da tuttuğun araçlar | modun kendi deposu, proje klasörüne göre |
| **Yalnızca bu oturum** | yeni alt ajanların aldığı model ve effort (`ajanlar  model: ▾auto   effort: ▾auto`) | modun kendi deposu, oturuma göre: bir `/resume` onları geri getirir, yeni bir oturum `auto` ile başlar |
| | başka bir modele geçirilen çalışan bir alt ajan | o ajan, çalıştığı sürece |
| | bir alt ajana bir mesajla gönderilen effort | o ajanın sonraki istekleri |
| | sıkıştırmanın ayarları, bağlam sayfasında `Bu oturum` geçerli olduğunda (varsayılan) | oturumun kaydı: bir `/resume` onları geri getirir; yeni bir oturum genel olanların bir kopyasıyla başlar |
| | açılan ya da katlanan workflow çalışmaları, gösterilen görünüm (ağaç, bir yardım, bir sayfa) | oturum bitene dek |

## Güncellemeler

Claude Code, bir marketplace'in eklentilerini yalnızca o marketplace'te otomatik güncelleme açıkken günceller ve resmi olanlar dışındaki marketplace'ler için kapalıdır. Bu yüzden mod kendisi denetler:

- **Ne zaman:** günde bir kez, etkileşimli bir oturum başladığında; başlangıcı asla geciktirmez.
- **Nasıl:**
  1. `claude plugin list --json` ona kurulu sürümü ve bir marketplace'ten gelip gelmediğini söyler. Bir klasörden (`--plugin-dir`) çalıştırılan bir kopya asla güncellenmez.
  2. Bir istek, GitHub'daki deponun `plugin.json` dosyasındaki sürümü okur.
  3. Yalnızca o daha yüksek olduğunda `claude plugin update forge-agent-tree@<marketplace>` çalıştırır.
- **Sonrasında:** bir bildirim yeni sürümün kurulduğunu söyler; `/reload-plugins` ya da bir yeniden başlatma onu yükler. Güncelleme başarısız olursa bildirim elle çalıştırılacak komutu verir ve o sürüm yeniden denenmez.
- **Kapalı:** Otomatik güncelleme seçeneği (seçenekler sayfası ya da `/config`) ya da şunlardan herhangi birinin ayarlanması: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Gizlilik:** denetimin ne gönderdiği ve kime gönderdiği [PRIVACY.md](../PRIVACY.md) dosyasındadır.

Claude Code'un kendi otomatik güncellemesi bu marketplace için de açılabilir: `/plugin` → Marketplaces → `forge-agent-tree` → otomatik güncellemeyi etkinleştir.

## Bilgi tabanı

Claude Code, bir projenin talimat dosyasını (`CLAUDE.md` ve içe aktardığını) her oturuma ve başlattığı her ajana yükler. Mod, o dosyayı küçük ve güncel tutan dört skill getirir:

- **`forge-kb-init`** küçük bir çekirdek (`AGENTS.md`) kurar: bir görevin yalnızca ihtiyaç duyduğunda okuduğu konu dosyalarının bir haritasıyla, bir politika ve bir öğrenme kuralıyla. Birkaç soru sorar, dosyaları önerir ve onları yalnızca sen onayladıktan sonra yazar. Asla üzerine yazmaz.
- **`forge-kb-check`** boyutu, tekrarları, eskimiş metni, çelişkileri ve ölü başvuruları denetler ve olduğu gibi bırakmayı, düzenlemeyi ya da bölmeyi söyler. Yalnızca okur.
- **`forge-kb-learn`** bir oturumun öğrettiğini sıkı bir ölçütle ve kanıtla tutar. Projenin politikasının dediği gibi, kendiliğinden yazar ve günlüğe işler ya da önce önerir.
- **`forge-kb-optimize`** çekirdeği değdiği yerde böler: önce projenin kendi son görevlerinden, çekirdekten neyin çıktığını görevlerin neyi geri okuyacağına karşı tahmin eder ve metni yalnızca denge karşılığını verdiği yerde kelimesi kelimesine taşır. Ayrıca boyut sınırını aşan konu dosyalarını tek seviyede ve bölümlere göre böler, denetimin bulduğunu düzenler ve istenirse her satırı gözden geçirir. Yalnızca sen onayladıktan sonra, bir yedekle yazar.

`t`'ye, sonra `Bilgi tabanı`'na bas. Sayfa her oturumun yüklediğini, son denetimin kararını ve sonra neyin değiştiğini, her skill için bir düğmeyle ve politikanın öğrenme modunu ve boyut sınırlarını gösterir. Bilgi tabanı kurulana kadar, onun yerinde bir `Başlarken` bloğu adımları numaralar ve atılacak olanı işaretler. Bir çalıştırma, oturumunun sıradan bir turudur ve token'a mal olur. İki seçenekten birini açmadıkça hiçbir şey kendiliğinden çalışmaz.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: bilgi tabanı, 1 dakika 19 saniye"></a></p>

**Bilgi tabanı** (1:19). Init sorar ve önerir, bir denetim kararını verir, iş onu genişletir ve optimize edici bir bölme planlar.

İlk kurulumdan kararlara kadar her şey [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.tr.md) dosyasındadır.

## Token Diyeti

Her istek, iş bunları kullansın ya da kullanmasın, oturumun araçlarını, istenince yüklenebilen araçların listesini, MCP sunucularının talimatlarını ve skill'lerin listesini taşır. Token Diyeti, makinendeki projenin kendi oturumlarından, her isteğin taşıdığı ve projenin hiç kullanmadığı şeyi, istek başına token olarak ve bir haftanın maliyeti olarak ölçer.

- **İki hafta boyunca en az 10 oturumda hiçbir oturumun kullanmadığı araçlar ve MCP sunucuları** önerilir: `► çıkar` birini bu projenin oturumlarından çıkarır, `✕ tut` öneriyi durdurur, `↺ geri getir` birini geri getirir. Süren bir konuşma, sonraki sıkıştırmasına kadar araçlarını korur, böylece önbelleği yerinde kalır.
- **Döngü işareti:** aynı başarısızlık son çağrılarında üç kez geri geldiğinde bir ajanın yanında `↻3`. Yalnızca izler.
- **Model çağrısı yok, token yok, yazılan dosya yok.** Çalışma yüzeyi, kendi araçların ve web asla önerilmez.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: Token Diyeti, 1 dakika 34 saniye"></a></p>

**Token Diyeti** (1:34). Her isteğin taşıdığı ama projenin hiç kullanmadığı şey: tek basışla çıkarılır ve aynı kolaylıkla geri verilir.

`t`'ye, sonra `Token Diyeti`'ne bas. Onunla ilgili her şey [TOKEN_DIET.md](TOKEN_DIET.tr.md) dosyasındadır.

## Eşikte sıkıştırma

Her istek tüm konuşmayı istem önbelleğinden okur. 1M'lik bir pencerede bir konuşma, Claude Code onu kendiliğinden sıkıştırmadan önce (pencerenin sınırına yakın ya da yaklaşık bir saat boşta kaldıktan sonra) yüz binlerce token'a büyüyebilir ve her istek bunun tamamı için ödeme yapar. Bir sıkıştırma onun yerine bir özet bırakır, böylece ondan sonraki istekler daha az taşır.

- **Varsayılan olarak kendiliğinden:** bir turun sonunda, bağlamın eşiğe (varsayılan olarak %50) ulaştığı yerde mod `/compact`'ı kendisi çalıştırır, ses ya da toast olmadan; günlük bunu kaydeder.
- **Bir anahtarla ipucu:** `Kendiliğinden` kapalıyken bunun yerine başlıktaki `▾` nabız gibi atar, bağlamın sayfası şimdi sıkıştırmanın istek başına ne kazandıracağını söyler ve bir kez bir ses ve bir toast gelir. Kararı sen verirsin: sayfanın `Bağlam` satırı bir onaydan sonra sıkıştırır.
- **Yalnızca karlı olduğu yerde:** bağlam son tabanın (son sıkıştırmadan hemen sonra bir isteğin taşıdığı) üzerine 200k token büyümeden asla, %90'ın üstünde asla (önce Claude Code'un kendi sıkıştırması gelir), bir alt ajan ya da workflow çalışması iş başındayken değil ve son sıkıştırmadan sonraki 10 dakika içinde değil. 200k'lık bir pencerede bu neredeyse hiç gerçekleşmez ve orada Claude Code'un kendi sıkıştırması yeterlidir.
- **Genel ya da bu oturum:** ayarlar bu oturumun kendi ayarlarıdır (varsayılan) ya da genel seçeneklerdir (`/config`). Bir oturum ikisi aynıyken başlar ve onları bir `/resume` boyunca korur. Sayfada yapılan bir değişiklik bu oturumda kalır; onları yeni oturumlar için değiştirmek istersen önce `Genel` seçeneğini seç ya da onları `/config`'te ayarla.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: bağlam sayfası, 1 dakika 4 saniye"></a></p>

**Bağlam sayfası** (1:04). Konuşmanın nerede durduğu, bir turun sonunda eşikte bir sıkıştırma ya da yalnızca bir ipucu.

Bir sıkıştırma bir özet çağrısına mal olur ve ayrıntılar kaybolur: Claude dosyaları yeniden okuyabilir. `t`'ye, sonra `Bağlam`'a bas. Onunla ilgili her şey [CONTEXT.md](CONTEXT.tr.md) dosyasında; onu gerçek dökümler üzerinde nasıl fiyatlandırdığımız [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.tr.md#eşikte-sıkıştırma) dosyasındadır.

## Token optimizasyonu

Daha kötü yanıtlar almadan daha az token harcamanın yolları üzerinde çalışıyoruz.

- **Bilgi tabanı optimizasyonu** her oturumun yüklediğini küçük tutar: bir çekirdek ve yalnızca bir görev gerektirdiğinde okunan konu dosyaları. Kurulum, denetim, öğrenme ve optimize edici modla birlikte gelir (bkz. [Bilgi tabanı](#bilgi-tabanı)); yöntem elle de işler.
- **Token Diyeti** her isteğin taşıdığı, bir projenin hiç kullanmadığı şeyi ölçer ve kullanılmayan araçları bir basışla çıkarır (bkz. [Token Diyeti](#token-diyeti)).
- **Eşikte sıkıştırma**, sıkıştırma karlı olur olmaz konuşmayı sıkıştırır (varsayılan olarak açık) ya da, o anahtar kapalıyken, ne zaman karlı olduğunu söyler (bkz. [Eşikte sıkıştırma](#eşikte-sıkıştırma)).
- **Delegasyon ipuçları** hâlâ araştırma aşamasındadır. Bir görev bölünebildiğinde model, parçalarını her biri parçaya uyan bir model ve effort düzeyinde alt ajanlara devredecekti.

Bunu açıkça belgeliyoruz: yöntem, ölçümler, maliyetler ve hatalar [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.tr.md) dosyasındadır.

## Geliştirme

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Dosyalar:
- `hooks/register.tsx`: hook'lar.
- `hooks/model.ts`: saf fonksiyonlar olarak durum değişiklikleri.
- `hooks/layout.ts`: sütunlarına ve satırlarına göre boyutlanmış satırlar olarak panel.
- `hooks/format.ts`: adlar, sayılar ve genişlikler; panelin dilinde zamanlar.
- `hooks/words.ts` ve `hooks/langs-*.ts`: panelin 24 dilinin her birinde sözcükleri.
- `hooks/update.ts`: günlük güncelleme denetimi, saf kararlar olarak.
- `hooks/kb/`: bilgi tabanının kararları saf fonksiyonlar olarak, skill'lerin betikleri ve panel tarafından paylaşılır.
- `scripts/`: skill'lerin Node girişi (Node 22.18 ya da daha yeni); yalnızca dosyaları okur ve yazar.
- `skills/forge-kb-*/`: bilgi tabanı skill'leri.
- `types/index.d.ts`: `$.state` sözleşmesi.

## Anahtar sözcükler

Agent Tree // Forge, forge-agent-tree, Forge, Claude Code plugin, Claude Code mod,
Claude Code mods API, Claude Code marketplace, TypeScript, Claude Code agent monitor,
Claude Code usage monitor, Claude Code real-time dashboard, Claude Code subagent visualization,
Claude Code token usage tracker, Claude Code cost tracker, Claude Code context window monitor,
Claude Code agent observability, Claude Code terminal dashboard, Claude Code rate limit monitor,
Claude Code agent management, Claude Code HUD, AI coding assistant, AI agent monitoring,
AI agent observability, multi-agent workflows, real-time agent tree, interactive subagent control,
Claude Code workflow visualization, Claude Code model switching, Claude Code effort control,
Claude Code advisor monitoring, Claude Code agent messaging, Claude Code usage limits,
Claude Code 5-hour and 7-day limits, LLM token usage tracking, LLM cost estimation,
context window visualization, terminal UI, TUI, cross-platform developer tools, Windows, macOS,
Linux, multilingual interface, desktop notifications,
CLAUDE.md, AGENTS.md, Claude Code knowledge base, project instructions, Claude Code skills,
context engineering, token optimization, Claude Code compact.

---

## Projeyi destekle

**Agent Tree // Forge** bağımsız olarak geliştirilir, sürdürülür ve ücretsiz sunulur.

Bu eklenti sana geliştirme zamanı kazandırıyorsa, işine yardımcı oluyorsa ya da günlük işini kolaylaştırıyorsa, lütfen GitHub'da depoya bir ⭐ vermeyi düşün.

- ⭐ [Depoya yıldız ver](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Geri bildirimlerini ve deneyimlerini paylaş
- 🐛 [Hataları bildir ve iyileştirme öner](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Eklentiyi diğer geliştiricilere öner
- ☕ Süren geliştirmesine sponsor olmayı düşün

Basit bir GitHub yıldızı bile teşekkür etmenin anlamlı bir yoludur.

**Açık kaynak kullanması ücretsizdir, ama oluşturması ve sürdürmesi ücretsiz değildir.**

---

## Lisans

Apache-2.0
