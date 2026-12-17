# BirIz AI · MVP 2.0

[GitHub Pages demosini ochish](https://javohirbek12122-svg.github.io/biriz-ai/)

Meva ulgurji savdosi uchun brauzerda ishlaydigan o‘zbekcha prototip. Xomashyo partiyasi, xaridor talabi, sifat namunasi, qaytim va to‘lovlar o‘zaro bog‘langan. Demo namunaviy ma’lumotlardan boshlanadi. Bu yerda haqiqiy pul o‘tkazmalari bajarilmaydi.

## Ekotizimni sinash

Bosh sahifadagi **Bepul boshlash** tugmasi SavdoPilot’ni ochadi. **Ish maydoni** orqali ombor va buyurtmalarga o‘ting. Avvalgi bazadagi yozuvlar saqlanadi.

1. Yangi demo omborida “1 tonna Gala olmasi kerak, diametri kamida 70 mm” deb yozing. A13 dan 820 kg va A17 dan 180 kg olinadi. Saralash uchun 15 foiz zaxira kiritsangiz, taqsimot 697 va 303 kg bo‘ladi. Zaxirani sotuvchi belgilaydi. Tizim namuna donalaridan mos vaznni hisoblamaydi.
2. **Narxchi**da 20 kg sig‘imli qutini 3 000 so‘mdan, yetkazishni 50 000 so‘m va ustamani 10% qilib ko‘ring. 50 ta quti bilan jami 9 020 000 so‘m chiqadi. **TenderMind**da 9 000 so‘m/kg chegara belgilansa, bu taklifni saqlash to‘xtaydi. Boshqa tender talablari qo‘lda tekshiriladi.
3. Xaridor nomini yozib taklifni saqlang. Har bir partiyaga alohida buyurtma bir tranzaksiyada yoziladi. **BirIz Studio**da bog‘langan takliflarni bitta PNG rasmga birlashtirish mumkin. Tahrirlangan, jo‘natilgan yoki bekor qilingan taklif guruhdan chiqadi.
4. **PulOqim** ochiq hisoblarni ko‘rsatadi. **AquaMind** partiyaga sug‘orish rejasi, amaldagi sarf va kuzatuvlarni biriktiradi. **MentorMind** uchta mashq bilan savdo hisobini tushuntiradi.

**SavdoPilot** o‘zbekcha va ruscha qisqa misollardan tuzilgan mahalliy TF-IDF klassifikatori va kalit so‘zlar orqali yo‘nalishni aniqlaydi. Nav, miqdor va diametr qoidalar bilan ajratiladi. Bir so‘rovda bitta navdan foydalaning. Aniq yozilmagan qiymatlarni tekshiring. Javoblar ombor yozuvlariga asoslanadi. Tashqi AI, tender portali, bank yoki messenjer API’lari ulanmagan.

## BirIz Vision

1. Bosh sahifadan **BirIz Vision**ni oching. Dastur chizilgan suratdagi olti olmaga raqam qo‘yadi.
2. Telefon kamerasi bilan suratga oling yoki rasm tanlang. Olmalar orasida bo‘shliq qoldirib, bir tusli oq fonda yuqoridan oling.
3. Rang va minimal o‘lchamni tanlang. Suratdagi nuqtani bosib belgi qo‘shing yoki mavjud belgini bosing va olib tashlang. Rang yoki o‘lchamni almashtirish qo‘lda qo‘yilgan belgilarni yangidan hisoblaydi.
4. Partiyani tanlab natijani saqlang. Rasm, dastlabki va tekshirilgan sanoq saqlanadi. Dona soni ombordagi kilogrammni o‘zgartirmaydi.

Algoritm rang niqobi va masofa maksimumlari orqali yumaloq shakllarni topadi. Bu tajriba uchun klassik kompyuter ko‘rishi usuli. U nav, vazn, haqiqiy diametr yoki ichki sifatni aniqlamaydi. Rangli fon, soya, ustma-ust mevalar va o‘xshash rangli boshqa buyumlar xato berishi mumkin. 200 tagacha belgi qo‘yiladi. Sinov natijalarini haqiqiy suratlar bo‘yicha aniqlik bahosi deb qabul qilmang.

## Savdo sinovi

Demo rejimida **#BZ-1018** taklifini tanlang. A17 partiyasida 20 namunadan 17 tasi 70 mm talabiga mos keladi. Saralash va jo‘natishni tasdiqlang. 620 kg dan 120 kg qoladi. 10 kg qaytim kiriting. Sotiladigan qoldiq avtomatik ko‘paymaydi. 3 000 000 so‘m to‘lovni qayd eting. Yakuniy hisob 3 920 000, qarz 920 000 so‘m bo‘ladi. Xato to‘lov yoki qaytimni sababi bilan oxirgi amaldan boshlab bekor qiling.

## Ma’lumotlar bazasi

- **IndexedDB** bazasi `biriz-ai-v1`, obyektlar ombori `workspaces`. Har bir rejimga alohida hujjat ajratiladi. O‘zgarishlar bitta tranzaksiyada versiya tekshiruvi bilan yoziladi. Brauzer bazani ocholmasa, sahifa vaqtincha xotira haqida ogohlantiradi.
- Demo va shaxsiy ombor bo‘lingan. Qurilmalar, brauzer profillari va domenlar o‘rtasida avtomatik sinxronlash yo‘q. Surat va kirimlar serverga yuborilmaydi. Sayt ochilganda statik kod va shriftlar GitHub Pages’dan olinadi.
- V1 nusxasidan ko‘chirish uchun oldingi ilovada **Sozlamalar → Zaxira yuklash**ni tanlang. Yangi nusxada mos rejimni tanlab **Sozlamalar → Zaxiradan tiklash** orqali faylni oching. Tiklash joriy rejim yozuvlarini almashtiradi. Avval ularni saqlang.
- Umumiy qurilmada, ommaviy demoda va boshqa loyihalar bilan bir domenni ishlatadigan sahifada maxfiy ma’lumotlarni saqlamang. Foydalanuvchi autentifikatsiyasi va server bazasi ulanmagan. Brauzer ma’lumotlari tozalansa, lokal yozuvlar o‘chadi.
- Git’ga haqiqiy mijoz yozuvlari, kalitlar yoki zaxiralarni qo‘shmang. GitHub Pages faqat namoyish uchun.

## Mahalliy ishga tushirish

Qo‘shimcha paketlar kerak emas. `index.html` ni oching yoki mahalliy serverda sinang.

```sh
git clone https://github.com/javohirbek12122-svg/biriz-ai.git
cd biriz-ai
python -m http.server 8000 --bind 127.0.0.1
```

Bir faylli oflayn nusxani yaratish va testlarni bajarish uchun Python 3 va Node.js 20+ yetarli.

```sh
python build.py
node test.cjs
node vision.test.cjs
node engine.test.cjs
```

Natija `dist/index.html` ichida. Hisoblar butun so‘mda, vazn grammlarda. `src/model.js` biznes qoidalarini, `src/storage.js` IndexedDB yozuvlarini, `src/detect.js` tasvir tahlilini, `src/vision.js` sanash oynasini boshqaradi. Yangi sahifa va navigatsiya `src/site.js`, so‘rov tasnifi va partiya taqsimoti `src/engine.js`, narx muharriri `src/pilot.js`, qolgan vositalar `src/modules.js` ichida. Inter litsenziyasi `src/OFL.txt` ichida.

GitHub Pages `main` shoxining ildizidan avtomatik nashr qiladi. Testlardan so‘ng o‘zgargan manba fayllarini commit qilib, `git push origin main` bilan jo‘nating.
