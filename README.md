# BirIz AI · MVP 1.1

[GitHub Pages demosini ochish](https://javohirbek12122-svg.github.io/biriz-ai/)

Meva ulgurji savdosi uchun brauzerda ishlaydigan o‘zbekcha prototip. Xomashyo partiyasi, xaridor talabi, sifat namunasi, qaytim va to‘lovlar o‘zaro bog‘langan. Demo namunaviy ma’lumotlardan boshlanadi. Bu yerda haqiqiy pul o‘tkazmalari bajarilmaydi.

## BirIz Vision

1. Chap menyudan **BirIz Vision**ni oching. Dastur chizilgan suratdagi olti olmaga raqam qo‘yadi.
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
```

Natija `dist/index.html` ichida. Hisoblar butun so‘mda, vazn grammlarda. `src/model.js` biznes qoidalarini, `src/storage.js` IndexedDB yozuvlarini, `src/detect.js` tasvir tahlilini, `src/vision.js` sanash oynasini boshqaradi. Inter litsenziyasi `src/OFL.txt` ichida.

GitHub Pages `main` shoxining ildizidan avtomatik nashr qiladi. Testlardan so‘ng o‘zgargan manba fayllarini commit qilib, `git push origin main` bilan jo‘nating.
