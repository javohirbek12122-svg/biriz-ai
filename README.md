# BirIz AI · 8.0

[Onlayn sayt](https://biriz-savdo.javohir-javo-1585.chatgpt.site) · [GitHub Pages demosini ochish](https://javohirbek12122-svg.github.io/biriz-ai/)

BirIz AI meva ulgurji savdosi uchun o‘zbekcha ilova. Sotuvchi partiya kiritadi, xaridor so‘roviga mos taklif tuzadi va jo‘natishdan keyin to‘lovni qayd etadi. SavdoPilot matnni qurilmada lug‘at va qoidalar yordamida ajratadi. Ilova haqiqiy pul o‘tkazmaydi.

## Ovoz, matn va surat

[BirIz AI 8.0](https://biriz-savdo.javohir-javo-1585.chatgpt.site) bosh sahifasida **Uchalasini sinash**ni tanlang. Tugma demo omboriga o‘tadi. Yozilgan 500 kg Gala talabiga qurilmada tanilgan sun’iy ovoz va oltita olma chizilgan namuna birikadi. Audio ochilmasa yoki tanilmasa, tayyor transkript aniq belgilanadi. **Tahlil qilish**ni bosing. Yangi demo omboridagi narx 4 000 000 so‘m. Audio orqali berilgan talab 70 mm va namunada kamida uchta qizil olma. Rasmda ikkita qizil belgi bor. Bitta yetishmaydi.

1. O‘z so‘rovingiz uchun navni yozing. Masalan, “Golden”. **Ovoz** tugmasi bilan ovoz kiriting. “Ikki yuz kilo” desangiz, Golden uchun vazn 200 kg bo‘ladi. Tanish natijasini tekshirib, **So‘rovga qo‘shish**ni bosing.
2. **Surat** orqali kamera yoki JPG, PNG, WebP faylini tanlang. Chegara 16 MB. Oq fonda alohida turgan olmalarni qo‘llang. Xato belgini o‘chirish uchun uni bosing. Rangni tanlab, yetishmagan olma ustiga bosing. **Ortga** oxirgi tahrirni bekor qiladi. **Suratni qo‘shish** orqali tasdiqlang.
3. “Namunada kamida 3 ta qizil olma”, “kamida 50% yashil” yoki “faqat sariq” shartini sinang. **Tahlil qilish**dan so‘ng **Tuzatish** rang va sanoqni qayta hisoblaydi. Rang va kontur algoritmi adashishi mumkin. Bir surat barcha navlar uchun umumiy namuna. Undan kg, haqiqiy diametr, nav yoki ichki sifat hisoblanmaydi.
4. **Talab manbalari** orqali yozuv va nutqdan olingan qiymatlarni tekshiring. Masalan, “Gala 200 kg” ortidan “Gala 300 kg” kelsa, tizim miqdorlarni o‘zi qo‘shmaydi. “300 kg qil” yoki “300 kg qo‘sh” deb aniqlik kiriting. Rang mos kelmasa, saqlashdan oldin ogohlantirishni tasdiqlang.
5. SavdoPilot taklif saqlanganda omborga hisob va suratdagi sanoq xulosasini yozadi. Asl matn, transkript, audio va rasm shu jarayonda saqlanmaydi. Alohida **BirIz Vision** bo‘limi suratni partiyaga saqlash imkonini beradi.

### Ovoz rejimlari

- **O‘zbekcha · qurilmada** mikrofon yoki fayldagi 12 soniyagacha qisqa ovozni tahlil qiladi. 37 ibora ro‘yxati oynada ko‘rinadi. Har bir iborani alohida va ravon ayting. Audio qurilmadan chiqmaydi. Model 16 kHz tovushdan 12 ta spektral koeffitsiyent olib, eSpeak NG sun’iy ovoz namunalari bilan dinamik vaqt moslashtirish (DTW) orqali solishtiradi. Natija eng yaqin ibora bo‘lib, xato tanilishi mumkin. Turli odamlarning jonli ovozidagi aniqlik o‘lchanmagan.
- **Erkin nutq** o‘zbekcha va ruscha Web Speech API orqali ishlaydi. Qo‘llaydigan brauzer, mikrofon ruxsati va nutq xizmati kerak. Brauzer ovozni tashqi xizmatiga yuborishi mumkin. Maxfiy ma’lumot ishlatmang. Mos Chrome brauzerlarida fayldan tanish 45 soniyagacha. Ikkala rejimda fayl chegarasi 8 MB. Dekodlash brauzerdagi formatlarga bog‘liq. Muammo bo‘lsa, transkriptni qo‘lda kiriting.
- Demo ovozi **Sinov audiosi · qurilmada** bo‘limida tinglanadi. Namuna eSpeak NG o‘zbekcha ovozi bilan alohida yaratilgan. Akustik namunalarni qayta tayyorlash uchun ixtiyoriy muhitda NumPy va espeakng-loader 0.2.4 o‘rnatib, python tools/speech.py buyrug‘ini bajaring. Kundalik foydalanishda bu paketlar va API kaliti kerak emas.

## Onlayn savdo

1. [Serverli sayt](https://biriz-savdo.javohir-javo-1585.chatgpt.site)da **Savdoni boshlash**ni tanlab, ChatGPT hisobingiz orqali kiring. Birinchi partiyaga 500 kg Gala olmasini 8 000 so‘mdan kiritsangiz, hisob 4 000 000 so‘m bo‘ladi.
2. **Katalog yaratish** oynasida nav, eng ko‘p miqdor, eng kichik diametr va muddatni tanlang. Havolani xaridorga yuboring. Faqat ulashishga tayyor nom va narxlarni kiriting. Bo‘shagan yoki narxi o‘zgargan partiya bo‘yicha eski narxda so‘rov yuborib bo‘lmaydi.
3. Xaridor ro‘yxatdan o‘tmaydi. Masalan, 80 kg tanlasa, 640 000 so‘m hisoblanadi. Ismi va aloqa ma’lumotini yozib, rozilik bildiradi va so‘rov yuboradi. Shaxsiy holat havolasini saqlab qo‘yadi.
4. Sotuvchi **Ish maydoni → So‘rovlar** oynasida vazn, narx, xaridor izohi va namuna mosligini tekshiradi. **Taklif yaratish** orqali qabul qiladi yoki rad etadi. Javobni xaridor o‘z havolasidan tekshiradi. Havola egasi izohingizni ko‘ra oladi. Unga maxfiy ma’lumot yozmang.
5. Taklif mahsulotni band qilmaydi. **Buyurtmalar** orqali jo‘natishni alohida tasdiqlang. Misolda qoldiq 420 kg bo‘ladi. 480 000 so‘m to‘lov qayd etilsa, qarz 160 000 so‘m bo‘ladi.

Faol katalogni **So‘rovlar → Havolalar** bo‘limida yopish mumkin. Qabul qilingan va rad etilgan so‘rovlar **Ko‘rilgan** sahifasida. Onlayn saytda sotuvchining ish maydoni va xaridorning javob sahifasi ochiq turganda har 30 soniyada yangiliklar tekshiriladi. Brauzerdagi sahifa yashirilsa yoki sotuvchi javob yozayotgan bo‘lsa, fon tekshiruvi to‘xtaydi. Boshqa qurilmada ombor o‘zgarganida tugma orqali yangilang. Yangi ma’lumotni darhol olish uchun **Yangilash**ni tanlang.

So‘rovlar va ularning javoblari 30 kun ko‘rinadi. Eski so‘rovlar sotuvchi ro‘yxatni qayta ochganda tozalanadi. Taklifga aylangan buyurtma yozuvi va xaridor nomi omborda qoladi. Havolalar va so‘rovlar JSON zaxirasiga kirmaydi. Bitta katalogda 12 tagacha nav, 1, 3 yoki 7 kunlik muddat, daqiqasiga 10 ta va jami 100 ta so‘rov chegarasi bor. Sotuvchining 30 kunlik chegarasi 100 ta katalog va 1 000 ta so‘rov.

GitHub Pages, demo rejimi va bir faylli nusxada **So‘rovni sinash** orqali mahalliy mashq qilish mumkin. Demo so‘rovi sahifa qayta ochilganda yangilanadi. Bu nusxalardagi katalog va alohida taklif havolalari narx nusxasi bo‘lib, javob qo‘lda yuboriladi. Nusxadagi raqamlar o‘zgarishi mumkin. Har bir taklifni sotuvchi bilan tekshiring.

## Suhbat tahlili

**SavdoPilot → Suhbat tahlili** tayyor misolni ochadi. Xabarlarni alohida qatorlarda yozing. Rollarni “Xaridor” va “Sotuvchi” deb belgilang. “Qaysi xabardan olindi?” bo‘limida tahlilni tekshiring. Dastur sotuvchi gapini talabga qo‘shmaydi. Bir nav takrorlansa, “qil” bilan almashtiring yoki “qo‘sh” bilan miqdorni oshiring. Mos kelmagan shartlarni qo‘lda tekshiring.

Misolda xaridor 500 kg Gala va 100 kg Golden so‘raydi, Golden miqdorini 200 kg ga o‘zgartiradi. 7 800 so‘m/kg chegarasida Gala bo‘yicha farq 100 000 so‘m. Arzonroq Golden bu farqni yashirmaydi. Nisbiy vaqt xabarda qanday yozilgan bo‘lsa shunday ko‘rsatiladi. Sana va yetkazishni alohida kelishib oling. Suhbatning to‘liq matni omborga avtomatik yozilmaydi.

## Ma’lumotni saqlash

- GitHub Pages va bir faylli nusxa yozuvlarni shu brauzerning IndexedDB bazasida saqlaydi. **Sozlamalar** orqali JSON zaxira nusxasi olish mumkin.
- Alohida serverli nusxada **Mening omborim** yozuvlari va saqlangan suratlar hisobga bog‘langan D1 bazasiga yoziladi. Demo brauzerda qoladi. Boshqa qurilmada shu hisobga kiring va **Yangilash** tugmasini bosing. Ikki qurilmada o‘zgarish bo‘lsa, eskirgan nusxani yozish rad etiladi. Oxirgi ma’lumotni ko‘rib, amalingizni qaytadan bajaring.
- Serverli ombor har safar bir butun yoziladi. Hozirgi chegara 8 MiB, 1 500 partiya, 5 000 buyurtma va 30 000 tarix yozuvi. Ko‘p suratlar joyni tezroq to‘ldiradi. Serverda saqlash internet talab qiladi.
- Serverli nusxani yangilash uchun DB bog‘lanmasi, ishonchli kirish tekshiruvi va app/chatgpt-auth.ts mavjud bo‘lgan Vinext loyihasida backend/0000_store.sql va backend/0001_sales.sql migratsiyalarini shu tartibda qo‘llang. Ushbu ombor ildizidan python3 backend/sync.py /path/to/checkout buyrug‘ini bajaring va o‘sha loyihani yig‘ing. Foydalanuvchi identifikatori faqat ishonchli server vositachisidan olinishi kerak. Mijoz yuborgan identifikatorni autentifikatsiya sifatida ishlatmang.

## Bog‘, vitrina va hikoya

- [Bog‘ xaritasi](https://javohirbek12122-svg.github.io/biriz-ai/#bog) qoldiqli partiyalarni uchtadan ko‘rsatadi. Tasvir shartli, joylashuv GPS orqali o‘lchanmaydi. **Qoldiq**, **Saralash** va **Suv sarfi** orasidan qatlam tanlang. Belgini bosib saralashni boshlang va tugagach qayd eting. Holat va ishlar tarixi tanlangan omborda saqlanadi. Bu qayd namuna, qoldiq yoki jo‘natish tasdig‘ini o‘zgartirmaydi.
- [Meva vitrinasi](https://javohirbek12122-svg.github.io/biriz-ai/#vitrina) va 3D sayrdagi rasta bir sahifa ichida umumiy savatdan foydalanadi. **To‘rt nav** tugmasi Gala, Golden, Granny Smith va Fuji navlaridan bittadan 20 kg quti qo‘shadi. Yangi demo omborida jami 80 kg va 680 000 so‘m. Narx keyingi quti yoki to‘plam uchun joriy partiyalardan hisoblanadi. Quti yetmasa to‘plam qo‘shilmaydi. Savat sahifa yangilanganda bo‘shaydi.
- [Bog‘dan xaridorgacha](https://javohirbek12122-svg.github.io/biriz-ai/#hikoya) A17 partiyasining namunaviy savdosini besh bosqichda tushuntiradi. Ekranni suring yoki yo‘nalish tugmalarini bosing. Hikoya ombordagi yozuvlarni o‘zgartirmaydi. Animatsiya brauzerda chiziladi va qurilmaning harakatni kamaytirish sozlamasiga moslashadi.

## SavdoPilot

Bosh sahifada xaridor xabarini kiriting. Telefonda natija kartasi birinchi ko‘rinadi. Kompyuterda talab va tayyor javob yonma-yon turadi.

1. **Ikki xil olma** misolini bosing yoki “Bir tonna Gala va ikki yuz kilo Golden, kamida yetmish millimetr” deb yozing. Yangi demo omborida 1 200 kg uchun 9 500 000 so‘m chiqadi. **Hisob asoslari**da narx, tanlangan partiyalar va namuna natijalari ko‘rinadi.
2. Keyingi xabarda “Goldenni 350 kg qil” deb yozing. Gala 1 000 kg bo‘lib qoladi, jami 10 625 000 so‘mga o‘zgaradi. “2 quti Fuji qo‘sh” yoki “75 mm qil” kabi qisqa buyruqlarni ham sinang. Quti 20 kg deb olinadi. Diametr berilmasa, 65 mm taklif qilinadi. Ikkala qiymatni ham vazn yoki diametr maydonida tahrirlash mumkin.
3. **Русский** yoki **O‘zbekcha** tugmasi tayyor javob tilini o‘zgartiradi. Javobni nusxalang yoki xaridor nomini kiritib saqlang. Alohida navlar bo‘yicha yozuvlar bir tranzaksiyada saqlanadi. Qoldiq yetmasa, hajmni tekshiring. Taklifni saqlash omborni kamaytirmaydi.
4. “Gala necha pul?”, “Omborda qancha olma bor?” va “Kim qarzdor?” so‘rovlarini sinang. Natija joriy ombordagi yozuvlardan olinadi.

**Ovoz** tugmasida o‘zbekcha yoki ruscha nutqni tanlang va tinglashni boshlang. Ovoz faqat tasdiqdan keyin yoqiladi. Brauzer nutqni tanish uchun ovozni o‘z xizmatiga uzatishi mumkin. Maxfiy ma’lumot aytmang. BirIz audio yozuvni saqlamaydi. Brauzer, til yoki internet ovozli kiritishga mos kelmasa, xabarni yozing. Matn tahlildan oldin tekshiriladi.

**Fayl** belgisi UTF-8 formatidagi TXT, SRT yoki VTT matnlarini qurilmada ochadi. Fayl chegarasi 1 MB. Kerakli parchani belgilang yoki tahrirlang. Xabar chegarasi 1 200 belgi. Bu funksiya tayyor transkript bilan ishlaydi. Audio uchun **Ovoz** tugmasini tanlang.

## Meva markazi

Bosh sahifadagi [3D sayr](https://javohirbek12122-svg.github.io/biriz-ai/#sayr) havolasini oching. Maketdagi belgi yoki pastki qatordan xonani tanlang. **Reja** markazni yuqoridan ko‘rsatadi. **Sayr** oxirgi tashrif buyurilgan xonaga olib boradi.

- **Kirish** orqali SavdoPilot va AquaMind ochiladi. **Rasta**da olmalar va tarozi, **Saralash**da BirIz Vision va namuna mashqi bor. **Qadoqlash**da narx, taklif rasmi va tender vositalari ishlaydi. **Ombor**da qoldiq va hisob-kitoblarni ko‘rish mumkin.
- W va S bilan oldinga va orqaga yuring. A va D bilan yoki ekranni surib atrofga qarang. Yo‘nalish tugmalari va sichqoncha g‘ildiragi ham ishlaydi. Esc ochiq oynani yopadi yoki maketga qaytaradi. Telefonda pastki qatorlarni yon tomonga suring.
- **Rasta**da meva ustidagi nuqtadan yoki telefon ekranidagi nav nomidan tanlang. Bir quti 20 kg. Yangi demo omborida ikki quti Gala va bir quti Golden jami 60 kg va 470 000 so‘m turadi. Narx va qoldiq tanlangan omborga bog‘liq.
- **Savatim → Taklif tayyorlash** orqali xaridor va diametrni kiriting. Yetarli mahsulot bo‘lsa, barcha navlar bo‘yicha takliflarni birga saqlang. Har bir partiya uchun alohida yozuv yaratiladi. Taklif mahsulotni band qilmaydi. Mijozga xabar yuborilmaydi. Saqlanmagan savat sahifa qayta yuklanganda yoki boshqa omborga o‘tilganda tozalanadi.

Markaz BirIz AI uchun yaratilgan tasvirlardan tuzilgan virtual sayr. Kamera va yoritish brauzerda WebGL yoki Canvas 2D orqali chiziladi. Xonalar orasida harakat oldindan belgilangan yo‘l bo‘ylab kechadi. Qurilmada harakatni kamaytirish sozlamasi yoqilsa, xonalar darhol almashadi.

## Ekotizimni sinash

[Ekotizim](https://javohirbek12122-svg.github.io/biriz-ai/#ekotizim) sahifasida to‘qqizta vosita bor. **Ish maydoni** orqali ombor va buyurtmalarga o‘ting. Avvalgi bazadagi yozuvlar saqlanadi.

1. **Narxchi**ni oching. Yangi demo omborida “1 tonna Gala olmasi kerak, diametri kamida 70 mm” deb yozing. A13 dan 820 kg va A17 dan 180 kg olinadi. Saralash uchun 15 foiz zaxira kiritsangiz, taqsimot 697 va 303 kg bo‘ladi. Zaxirani sotuvchi belgilaydi. Tizim namuna donalaridan mos vaznni hisoblamaydi.
2. **Narxchi**da 20 kg sig‘imli qutini 3 000 so‘mdan, yetkazishni 50 000 so‘m va ustamani 10% qilib ko‘ring. 50 ta quti bilan jami 9 020 000 so‘m chiqadi. **TenderMind**da 9 000 so‘m/kg chegara belgilansa, bu taklifni saqlash to‘xtaydi. Boshqa tender talablari qo‘lda tekshiriladi.
3. Xaridor nomini yozib taklifni saqlang. Har bir partiyaga alohida buyurtma bir tranzaksiyada yoziladi. **BirIz Studio**da bog‘langan takliflarni bitta PNG rasmga birlashtirish mumkin. Tahrirlangan, jo‘natilgan yoki bekor qilingan taklif guruhdan chiqadi.
4. **PulOqim** ochiq hisoblarni ko‘rsatadi. **AquaMind** partiyaga sug‘orish rejasi, amaldagi sarf va kuzatuvlarni biriktiradi. **MentorMind** uchta mashq bilan savdo hisobini tushuntiradi.

**SavdoPilot** o‘zbekcha va ruscha qisqa misollardan tuzilgan mahalliy TF-IDF klassifikatori va kalit so‘zlar orqali yo‘nalishni aniqlaydi. Nav, miqdor va diametr qoidalar bilan ajratiladi. Yordamchi har bir nav uchun bitta vazn va barcha navlar uchun umumiy eng kichik diametrni qabul qiladi. Narxchi va TenderMind’da bir martada bitta navni hisoblang. Aniq yozilmagan qiymatlarni tekshiring. Javoblar ombor yozuvlariga asoslanadi. Matn uchun tashqi generativ model, tender portali, bank yoki messenjer API’lari ulanmagan. Saytga maxfiy kalit yozilmaydi.

## BirIz Vision

1. Saralash xonasidagi skaner nuqtasini yoki [BirIz Vision](https://javohirbek12122-svg.github.io/biriz-ai/#sanash) havolasini oching. Dastur chizilgan suratdagi olti olmaga raqam qo‘yadi.
2. Telefon kamerasi bilan suratga oling yoki rasm tanlang. Olmalar orasida bo‘shliq qoldirib, bir tusli oq fonda yuqoridan oling.
3. Rang va minimal o‘lchamni tanlang. Suratdagi nuqtani bosib belgi qo‘shing yoki mavjud belgini bosing va olib tashlang. Rang yoki o‘lchamni almashtirish qo‘lda qo‘yilgan belgilarni yangidan hisoblaydi.
4. Partiyani tanlab natijani saqlang. Rasm, dastlabki va tekshirilgan sanoq saqlanadi. Dona soni ombordagi kilogrammni o‘zgartirmaydi.

Algoritm rang niqobi va masofa maksimumlari orqali yumaloq shakllarni topadi. Bu tajriba uchun klassik kompyuter ko‘rishi usuli. U nav, vazn, haqiqiy diametr yoki ichki sifatni aniqlamaydi. Rangli fon, soya, ustma-ust mevalar va o‘xshash rangli boshqa buyumlar xato berishi mumkin. 200 tagacha belgi qo‘yiladi. Sinov natijalarini haqiqiy suratlar bo‘yicha aniqlik bahosi deb qabul qilmang.

## Savdo sinovi

Demo rejimida **#BZ-1018** taklifini tanlang. A17 partiyasida 20 namunadan 17 tasi 70 mm talabiga mos keladi. Saralash va jo‘natishni tasdiqlang. 620 kg dan 120 kg qoladi. 10 kg qaytim kiriting. Sotiladigan qoldiq avtomatik ko‘paymaydi. 3 000 000 so‘m to‘lovni qayd eting. Yakuniy hisob 3 920 000, qarz 920 000 so‘m bo‘ladi. Xato to‘lov yoki qaytimni sababi bilan oxirgi amaldan boshlab bekor qiling.

## Ma’lumotlar bazasi

- **IndexedDB** bazasi `biriz-ai-v1`, obyektlar ombori `workspaces`. Har bir rejimga alohida hujjat ajratiladi. O‘zgarishlar bitta tranzaksiyada versiya tekshiruvi bilan yoziladi. Brauzer bazani ocholmasa, sahifa vaqtincha xotira haqida ogohlantiradi.
- GitHub Pages’da demo va shaxsiy ombor bo‘lingan. Qurilmalar, brauzer profillari va domenlar o‘rtasida avtomatik sinxronlash yo‘q. Surat va kirimlar serverga yuborilmaydi. Sayt ochilganda statik kod va shriftlar GitHub Pages’dan olinadi.
- V1 nusxasidan ko‘chirish uchun oldingi ilovada **Sozlamalar → Zaxira yuklash**ni tanlang. Yangi nusxada mos rejimni tanlab **Sozlamalar → Zaxiradan tiklash** orqali faylni oching. Tiklash joriy rejim yozuvlarini almashtiradi. Avval ularni saqlang.
- Umumiy qurilmada, ommaviy demoda va boshqa loyihalar bilan bir domenni ishlatadigan sahifada maxfiy ma’lumotlarni saqlamang. Ommaviy GitHub Pages nusxasida autentifikatsiya va server bazasi yo‘q. Brauzer ma’lumotlari tozalansa, lokal yozuvlar o‘chadi.
- Git’ga haqiqiy mijoz yozuvlari, kalitlar yoki zaxiralarni qo‘shmang. GitHub Pages faqat namoyish uchun.

## Mahalliy ishga tushirish

Qo‘shimcha paketlar kerak emas. `index.html` ni oching yoki mahalliy serverda sinang.

```sh
git clone https://github.com/javohirbek12122-svg/biriz-ai.git
cd biriz-ai
python -m http.server 8000 --bind 127.0.0.1
```

Bir faylli oflayn nusxani yaratish va testlarni bajarish uchun Python 3 va Node.js 22.13+ yetarli.

```sh
python build.py
node test.cjs
node vision.test.cjs
node engine.test.cjs
node market.test.cjs
node brief.test.cjs
node journey.test.cjs
node seller.test.cjs
node conversation.test.cjs
node watch.test.cjs
node fusion.test.cjs
node acoustic.test.cjs
node backend/test.mjs
```

Natija `dist/index.html` ichida. Hisoblar butun so‘mda, vazn grammlarda. `src/model.js` biznes qoidalarini, `src/storage.js` IndexedDB yozuvlarini, `src/detect.js` tasvir tahlilini, `src/vision.js` sanash oynasini boshqaradi. Yangi sahifa va navigatsiya `src/site.js`, so‘rov tasnifi va partiya taqsimoti `src/engine.js`, narx muharriri `src/pilot.js`, qolgan vositalar `src/modules.js` ichida. So‘rov tahlili va keyingi xabarlar `src/brief.js`, yordamchi ekrani `src/desk.js` va `src/desk.css` ichida. Kamera va yoritishni `src/scene.js`, sayr boshqaruvi va savatni `src/market.js`, ko‘rinishni `src/market.css` boshqaradi. Xarita, vitrina va hikoya uchun kodlar `src/journey.js`, `src/journey.css` va `src/crate.js` ichida. Inter, Archivo va Figtree litsenziyalari `src/OFL.txt`, `src/archivo-OFL.txt` va `src/figtree-OFL.txt` ichida.

GitHub Pages `main` shoxining ildizidan avtomatik nashr qiladi. Testlardan so‘ng o‘zgargan manba fayllarini commit qilib, `git push origin main` bilan jo‘nating.
