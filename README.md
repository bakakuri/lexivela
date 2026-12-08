# LexiVela — Mobile PWA

ქართული ინტერფეისი, გერმანული A1–C2, 6 871 ლექსიკური ჩანაწერი და 16 978 მაგალითი. სიტყვების ქარდები ტექსტურია; PNG იკონები მხოლოდ ინტერფეისისთვის.

## სტატუსი

სრული V1 პროექტი მომზადებულია `LexiVela-V1.zip` არქივში. ამ რეპოზიტორში ჯერ მხოლოდ დოკუმენტაციაა; აპლიკაციის ფაილები, JSON და PNG რესურსები ჯერ არ ატვირთულა.

## არქივის ავტომატური იმპორტი (GitHub)

[ატვირთეთ უცვლელი `LexiVela-V1.zip` არქივი](https://github.com/bakakuri/lexivela/upload/main) პირდაპირ `main` ბრენჩის ძირეულ საქაღალდეში და დაადასტურეთ commit. `.github/workflows/import-lexivela.yml` ავტომატურად ამოწმებს SHA-256-ს, ამოარქივებს კოდსა და რესურსებს, გაუშვებს `npm test`-ს და მხოლოდ წარმატების შემთხვევაში შეინახავს ფაილებს `main` ბრენჩზე. პროცესის შედეგი გამოჩნდება [Actions](https://github.com/bakakuri/lexivela/actions) გვერდზე. საჭიროა GitHub Actions-ის ჩართული მდგომარეობა და workflow-ის ჩაწერის ნებართვა.

Vercel პროექტის შექმნის მცდელობა დასრულდა HTTP 403 (წვდომა აკრძალულია). საიტი ჯერ გამოქვეყნებული არ არის.

## არქივის იმპორტი (Termux)

არქივი მოათავსეთ Downloads საქაღალდეში და გაუშვით:

```sh
cd ~ && gh repo clone bakakuri/lexivela && unzip -o ~/storage/downloads/LexiVela-V1.zip -d ~ && cd ~/lexivela && npm test && git add . && git commit -m 'Import LexiVela V1' && git push origin main
```

## გაშვება იმპორტის შემდეგ

```sh
npm start
```

http://localhost:8080

## V1 შეზღუდვები

პროგრესი ლოკალურად ინახება. რეალური ანგარიშები, სინქრონიზაცია, AI API და სერვერული ადმინისტრაცია ჯერ არ არის განხორციელებული. Vercel-ზე განთავსება ჯერ არ შესრულებულა.
