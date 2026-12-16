import type { Dictionary } from "../core";

/**
 * What the server says back: form errors, limits, file problems. The server keeps writing
 * English; the screen that shows the message looks it up here. A key with {placeholders}
 * also matches the sentence the server built, so "in {n} minute{s}" covers "in 3 minutes".
 */
export const messages: Dictionary = {
  // accounts and sign-in
  "Pick a service to connect.": "اختر خدمة لربطها.",
  "Connect this one with the Google sign-in button.": "اربط هذه الخدمة بزر تسجيل الدخول عبر Google.",
  "Fill in the connection details.": "املأ بيانات الربط.",
  "Google Suite was disconnected.": "تم فصل Google Suite.",
  "Enter a valid email address.": "أدخل بريدًا إلكترونيًا صالحًا.",
  "Enter a name.": "أدخل اسمًا.",
  "Password must be at least {n} characters.": "يجب ألا تقل كلمة المرور عن {n} أحرف.",
  "Choose a plan.": "اختر باقة.",
  "That plan no longer exists.": "هذه الباقة لم تعد موجودة.",
  "Enter an email and a password.": "أدخل بريدًا إلكترونيًا وكلمة مرور.",
  "Too many sign-in attempts. Try again in {n} minute{s}.": "محاولات تسجيل دخول كثيرة. حاول مجددًا بعد {n} دقيقة.",
  "That email and password do not match.": "البريد الإلكتروني وكلمة المرور لا يتطابقان.",
  "Enter your name.": "أدخل اسمك.",
  "Use a password of at least {n} characters.": "استخدم كلمة مرور من {n} أحرف على الأقل.",
  "Too many attempts. Try again in {n} minute{s}.": "محاولات كثيرة. حاول مجددًا بعد {n} دقيقة.",
  "That email already has an account. Sign in instead.": "هذا البريد لديه حساب بالفعل. سجّل الدخول بدلًا من ذلك.",
  "Too many codes. Try again in {n} min.": "رموز كثيرة. حاول مجددًا بعد {n} دقيقة.",
  // creator
  "Attach the exported agent JSON.": "أرفق ملف JSON المُصدَّر للوكيل.",
  "Your {name} account.": "حسابك على {name}.",
  "Nothing. Everything this needs is provided by the platform.": "لا شيء. كل ما يحتاجه توفّره المنصة.",
  // installing
  "That product no longer exists.": "هذا المنتج لم يعد موجودًا.",
  "This product is restricted to existing users while the creator fixes a failure.":
    "هذا المنتج مقصور على المستخدمين الحاليين بينما يصلح المنشئ خللًا.",
  "This product is not available to add right now.": "هذا المنتج غير متاح للإضافة الآن.",
  "Storage destination \"{name}\" is not enabled yet.": "وجهة التخزين «{name}» غير مفعّلة بعد.",
  "Connect your Google Suite to choose a folder.": "اربط Google Suite لاختيار مجلد.",
  "That folder could not be opened with your Google account.": "تعذّر فتح ذلك المجلد بحساب Google الخاص بك.",
  "The folder was not connected: {reason}": "لم يُربط المجلد: {reason}",
  "Setting this up failed, and nothing was installed. If you just connected an account, remove it from Connectors and connect it again, then retry.":
    "فشل الإعداد ولم يُثبَّت شيء. إن كنت قد ربطت حسابًا للتو، فأزله من الموصلات واربطه مجددًا ثم أعد المحاولة.",
  "Setting this up failed, and nothing was installed. If you just connected an account, remove it from Connected accounts and connect it again, then retry.":
    "فشل الإعداد ولم يُثبَّت شيء. إن كنت قد ربطت حسابًا للتو، فأزله من الحسابات المربوطة واربطه مجددًا ثم أعد المحاولة.",
  // files and folders
  "Choose a folder first.": "اختر مجلدًا أولًا.",
  "Connect your Google Suite first.": "اربط Google Suite أولًا.",
  "The folder is no longer accessible.": "لم يعد المجلد متاحًا.",
  "Your {plan} plan allows {max} files, so {n} new file{were} not added. Remove files or upgrade to index more.":
    "تتيح باقتك {plan} حتى {max} ملف، لذا لم تُضَف الملفات الجديدة ({n}). أزل ملفات أو رقِّ باقتك لفهرسة المزيد.",
  "Only the first {n} files are indexed.": "تُفهرس أول {n} ملف فقط.",
  "Retrying after a temporary problem.": "إعادة المحاولة بعد مشكلة مؤقتة.",
  "Knowledge search is not available on this platform yet.": "البحث في المعرفة غير متاح على هذه المنصة بعد.",
  "That installation no longer exists.": "هذا التثبيت لم يعد موجودًا.",
  "That folder could not be opened with this Google account.": "تعذّر فتح ذلك المجلد بحساب Google هذا.",
  "Your {plan} plan includes {n} folder{s}. Remove one, or upgrade, to add another.":
    "تتضمن باقتك {plan} {n} مجلدًا. أزل أحدها أو رقِّ باقتك لإضافة مجلد آخر.",
  "That is not a folder.": "هذا ليس مجلدًا.",
  "The file is larger than 25 MB.": "حجم الملف أكبر من 25 ميغابايت.",
  "The PDF has no text layer (a scan?).": "لا تحتوي ملف PDF على طبقة نصية (ربما صورة ممسوحة؟).",
  "The file has no text in it.": "لا يوجد نص في الملف.",
  "The file is empty.": "الملف فارغ.",
  "The file is larger than 10 MB.": "حجم الملف أكبر من 10 ميغابايت.",
  "This file type cannot be read. Send a PDF, Word, Excel, PowerPoint, text, Markdown, JSON, CSV or image file.":
    "لا يمكن قراءة هذا النوع من الملفات. أرسل ملف PDF أو Word أو Excel أو PowerPoint أو نصًا أو Markdown أو JSON أو CSV أو صورة.",
  "Your file space is full. Remove some files on the Files page first.": "مساحة ملفاتك ممتلئة. أزل بعض الملفات من صفحة الملفات أولًا.",
  "No text could be read from the file.": "تعذّرت قراءة أي نص من الملف.",
  "The file could not be read.": "تعذّرت قراءة الملف.",
  "The PDF has no text layer and could not be read.": "لا تحتوي ملف PDF على طبقة نصية وتعذّرت قراءته.",
  "No text could be read from the image.": "تعذّرت قراءة أي نص من الصورة.",
  "The text in this file is unreadable (a scan or an unusual font). Use a copy that has real text, such as an OCR version.":
    "النص في هذا الملف غير مقروء (صورة ممسوحة أو خط غير معتاد). استخدم نسخة تحتوي نصًا حقيقيًا، مثل نسخة معالَجة بالتعرف الضوئي.",
  "Not a valid Office file.": "ليس ملف Office صالحًا.",
  "This archive is too large to read.": "هذا الأرشيف أكبر من أن يُقرأ.",
  "This archive holds too many parts.": "يحتوي هذا الأرشيف على أجزاء كثيرة جدًا.",
  "This file is password protected.": "هذا الملف محميّ بكلمة مرور.",
  "This file uses a compression that is not supported.": "يستخدم هذا الملف ضغطًا غير مدعوم.",
  "This file is too large to read.": "هذا الملف أكبر من أن يُقرأ.",
  "Not an Office file type.": "ليس من أنواع ملفات Office.",
  // connecting accounts
  "This tool is not set up on the server yet, so it cannot be connected.": "لم تُعدّ هذه الأداة على الخادم بعد، لذا لا يمكن ربطها.",
  "That sign-in link expired or was not started here. Try connecting again.":
    "انتهت صلاحية رابط تسجيل الدخول هذا أو لم يبدأ من هنا. حاول الربط مجددًا.",
  "The tool's sign-in was declined, so nothing was connected.": "رُفض تسجيل الدخول إلى الأداة، فلم يُربط شيء.",
  "The tool did not issue a connection. Try again in a moment.": "لم تُصدر الأداة ربطًا. حاول مجددًا بعد قليل.",
  "The tool did not confirm which account this is. Try connecting again.": "لم تؤكد الأداة أي حساب هذا. حاول الربط مجددًا.",
  "The tool could not complete the connection. Try again in a moment.": "تعذّر على الأداة إكمال الربط. حاول مجددًا بعد قليل.",
  "Facebook sign-in is not set up on the server yet. You can paste an access token instead.":
    "لم يُعدّ تسجيل الدخول عبر فيسبوك على الخادم بعد. يمكنك لصق رمز وصول بدلًا من ذلك.",
  "Facebook sign-in could not be started. Try again in a moment.": "تعذّر بدء تسجيل الدخول عبر فيسبوك. حاول مجددًا بعد قليل.",
  "Facebook access was declined, so nothing was connected.": "رُفض الوصول عبر فيسبوك، فلم يُربط شيء.",
  "Facebook did not grant permission to post to your Pages. Tick every permission on Facebook's screen and choose a Page, then try again.":
    "لم يمنح فيسبوك إذن النشر على صفحاتك. حدّد كل الأذونات في شاشة فيسبوك واختر صفحة ثم حاول مجددًا.",
  "No Facebook Page came back for this account. Sign in again and select the Page you want to post to.":
    "لم تُرجع أي صفحة فيسبوك لهذا الحساب. سجّل الدخول مجددًا واختر الصفحة التي تريد النشر عليها.",
  "Facebook did not confirm which account this is. Try connecting again.": "لم يؤكد فيسبوك أي حساب هذا. حاول الربط مجددًا.",
  "Facebook could not complete the connection. Try again in a moment.": "تعذّر على فيسبوك إكمال الربط. حاول مجددًا بعد قليل.",
  "Google sign-in is not set up on the server yet.": "لم يُعدّ تسجيل الدخول عبر Google على الخادم بعد.",
  "Google access was declined, so nothing was connected.": "رُفض الوصول عبر Google، فلم يُربط شيء.",
  "Drive access was not granted. Tick the Drive permission on Google's screen and try again.":
    "لم يُمنح الوصول إلى Drive. حدّد إذن Drive في شاشة Google وحاول مجددًا.",
  "Google did not issue a lasting connection. Remove this app at myaccount.google.com/permissions, then connect again.":
    "لم تُصدر Google ربطًا دائمًا. أزل هذا التطبيق من myaccount.google.com/permissions ثم اربط مجددًا.",
  "Google did not confirm which account this is. Try connecting again.": "لم تؤكد Google أي حساب هذا. حاول الربط مجددًا.",
  "Google could not complete the connection. Try again in a moment.": "تعذّر على Google إكمال الربط. حاول مجددًا بعد قليل.",
  // runs and limits
  "It needs a few details first.": "يحتاج بعض التفاصيل أولًا.",
  "It could not run.": "تعذّر تشغيله.",
  "Done.": "تم.",
  "Thanks — that was everything it needed. The run is done.": "شكرًا — كان هذا كل ما يحتاجه. اكتمل التشغيل.",
  "Still missing something. Have a look below.": "ما زال ينقص شيء. ألقِ نظرة في الأسفل.",
  "Check connections": "فحص الروابط",
  "Check storage": "فحص التخزين",
  "Check plan": "فحص الباقة",
  "Deliver the result": "تسليم النتيجة",
  "Run {name}": "تشغيل {name}",
  "Produce {name}": "إنتاج {name}",
  "Need {name}": "يحتاج {name}",
  "You have used {used} of {limit} runs on {plan}. This run was stopped before anything was spent.":
    "استخدمتَ {used} من {limit} تشغيلًا على باقة {plan}. أُوقف هذا التشغيل قبل أن يُصرف أي شيء.",
  "Your saved results take {used} of the {quota} on {plan}. Remove old results or upgrade before running again. This run was stopped before anything was spent.":
    "تشغل نتائجك المحفوظة {used} من أصل {quota} على باقة {plan}. أزل النتائج القديمة أو رقِّ باقتك قبل التشغيل مجددًا. أُوقف هذا التشغيل قبل أن يُصرف أي شيء.",
  "Disabled automatically after five failures in a row.": "عُطّل تلقائيًا بعد خمس إخفاقات متتالية.",
  "Something went wrong reaching the assistant. Please try again in a moment.": "حدث خطأ أثناء الوصول إلى المساعد. حاول مجددًا بعد قليل.",
  "Pick how often it should run.": "اختر عدد مرات التشغيل.",
  "Give a time as HH:MM, on the 24-hour clock.": "أدخل الوقت بصيغة HH:MM بنظام 24 ساعة.",
  "Pick a day of the week.": "اختر يومًا من الأسبوع.",
  "Pick something from your workspace.": "اختر شيئًا من مساحتك.",
  "That schedule cannot run.": "لا يمكن تشغيل هذا الجدول.",
  "Enter a full address, for example https://shop.example.com/login": "أدخل عنوانًا كاملًا، مثل https://shop.example.com/login",
  "Only https:// addresses can be saved.": "يمكن حفظ عناوين https:// فقط.",
  "Only the standard https port can be saved.": "يمكن حفظ منفذ https القياسي فقط.",
  "Do not put a login in the address.": "لا تضع بيانات الدخول في العنوان.",
  "That address is not a public website.": "هذا العنوان ليس موقعًا عامًا.",
  "Instagram posts need an image: mediaUrl is required": "منشورات إنستغرام تحتاج إلى صورة: الرابط mediaUrl مطلوب",
  "Instagram only accepts JPEG images. Attach a JPEG, or post to Facebook only.": "يقبل إنستغرام صور JPEG فقط. أرفق صورة JPEG أو انشر على فيسبوك فقط.",
  "Interrupted while publishing — check the page before posting again.": "انقطع أثناء النشر — تحقق من الصفحة قبل النشر مجددًا.",
  "Installation no longer exists": "التثبيت لم يعد موجودًا",
  // ads
  "That campaign was not found.": "لم يُعثر على تلك الحملة.",
  "This campaign's end date has passed. Create a new campaign with future dates.": "انتهى تاريخ هذه الحملة. أنشئ حملة جديدة بتواريخ مستقبلية.",
  "Connect Facebook & Instagram with ads permission first.": "اربط فيسبوك وإنستغرام بإذن الإعلانات أولًا.",
  "Your Facebook connection has no usable token. Sign in again.": "ربط فيسبوك لديك بلا رمز صالح. سجّل الدخول مجددًا.",
  "Your Facebook connection has expired. Sign in with Facebook again.": "انتهت صلاحية ربط فيسبوك. سجّل الدخول عبر فيسبوك مجددًا.",
  "This campaign is already being switched on.": "هذه الحملة قيد التفعيل بالفعل.",
  "This campaign is already being created.": "هذه الحملة قيد الإنشاء بالفعل.",
  "Switching the campaign on failed. Try again in a moment.": "فشل تفعيل الحملة. حاول مجددًا بعد قليل.",
  "Creating the campaign failed. Try again in a moment.": "فشل إنشاء الحملة. حاول مجددًا بعد قليل.",
};
