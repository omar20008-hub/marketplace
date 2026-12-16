import type { Dictionary } from "../core";

/** Connected accounts, chat-app links, saved logins. */
export const connectors: Dictionary = {
  "Connect an account": "ربط حساب",
  "What this allows": "ما يسمح به هذا الربط",
  "This service needs a sign-in flow the platform does not offer yet, so it cannot be connected here.":
    "تحتاج هذه الخدمة إلى طريقة تسجيل دخول لا توفّرها المنصة بعد، لذا لا يمكن ربطها من هنا.",
  "Sign in on {option_displayName}'s own page and choose the Page to post to. The platform never sees your password. If you already have an access token, you can paste it below instead.":
    "سجّل الدخول من صفحة {option_displayName} نفسها واختر الصفحة التي ستنشر عليها. لا ترى المنصة كلمة مرورك أبدًا. وإن كان لديك رمز وصول فيمكنك لصقه في الأسفل بدلًا من ذلك.",
  "Label this account": "سمِّ هذا الحساب",
  "name@company.com": "name@company.com",
  "· required": "· مطلوب",
  "Your keys are stored in an encrypted vault and injected only at the moment a run needs them. Products never contain secrets, and creators can never see yours.":
    "تُحفظ مفاتيحك في خزنة مشفّرة ولا تُستخدم إلا في اللحظة التي يحتاجها فيها التشغيل. لا تحتوي المنتجات على أي أسرار، ولا يستطيع المنشئون رؤية مفاتيحك أبدًا.",
  "Use for": "استخدمه مع",
  "This product only": "هذا المنتج فقط",
  "Every product that asks": "كل منتج يطلبه",
  "Connected.": "تم الربط.",
  "Cancel": "إلغاء",
  "Connecting…": "جارٍ الربط…",
  "Connect with access token": "الربط برمز وصول",
  "Continue with Facebook": "المتابعة عبر فيسبوك",
  "Reconnect with Facebook": "إعادة الربط عبر فيسبوك",
  "All connectors": "كل الموصلات",
  "Search connectors": "ابحث في الموصلات",
  "No connector matches “{q}”.": "لا يوجد موصل يطابق «{q}».",
  "by {entry_by}": "من {entry_by}",
  "Connected": "مربوط",
  "Soon": "قريبًا",
  "Saved logins": "تسجيلات الدخول المحفوظة",
  "Add a login": "إضافة تسجيل دخول",
  "Websites your assistant can sign in to for you. Passwords are stored encrypted and are never shown.":
    "مواقع يستطيع مساعدك تسجيل الدخول إليها نيابةً عنك. تُحفظ كلمات المرور مشفّرة ولا تُعرض أبدًا.",
  "No saved logins yet. When a site asks for a login, your assistant will send you a secure link to add it here.":
    "لا توجد تسجيلات دخول محفوظة بعد. عندما يطلب موقعٌ تسجيل الدخول، سيرسل لك مساعدك رابطًا آمنًا لإضافته هنا.",
  "Remove": "إزالة",
  "Telegram": "تيليجرام",
  "Not linked. Chat with your assistant from Telegram.": "غير مربوط. تحدّث مع مساعدك من تيليجرام.",
  "Linked": "مربوط",
  "Not linked": "غير مربوط",
  "Unlink Telegram": "إلغاء ربط تيليجرام",
  "Your code": "رمزك",
  "/link {code}": "/link {code}",
  "New code": "رمز جديد",
  "Get a link code": "احصل على رمز الربط",
  "WhatsApp": "واتساب",
  "Not linked. Chat with your assistant from WhatsApp.": "غير مربوط. تحدّث مع مساعدك من واتساب.",
  "Unlink WhatsApp": "إلغاء ربط واتساب",
  "Open WhatsApp": "فتح واتساب",
  "Add a website login": "إضافة تسجيل دخول لموقع",
  "Your assistant needs a login for {span}. It is stored encrypted, and used only for sign-ins you ask for.":
    "يحتاج مساعدك إلى تسجيل دخول لموقع {span}. يُحفظ مشفّرًا ولا يُستخدم إلا في عمليات الدخول التي تطلبها.",
  "Username or email": "اسم المستخدم أو البريد الإلكتروني",
  "Password": "كلمة المرور",
  "Save login": "حفظ تسجيل الدخول",
  "You can remove this login from Saved logins at any time.":
    "يمكنك إزالة تسجيل الدخول هذا من «تسجيلات الدخول المحفوظة» في أي وقت.",
  "Enter the address of the website. The login is stored encrypted and used only for sign-ins you ask for.":
    "أدخل عنوان الموقع. يُحفظ تسجيل الدخول مشفّرًا ولا يُستخدم إلا في عمليات الدخول التي تطلبها.",
  "https://www.linkedin.com/login": "https://www.linkedin.com/login",
  "Website address": "عنوان الموقع",
  "Continue": "متابعة",
  "You can remove any saved login from Saved logins at any time.":
    "يمكنك إزالة أي تسجيل دخول محفوظ من «تسجيلات الدخول المحفوظة» في أي وقت.",
  "{connected} connected": "{connected} مربوط",
  "Login saved.": "تم حفظ تسجيل الدخول.",
  "Access expired. Scheduled runs that need it are blocked.":
    "انتهت صلاحية الوصول. التشغيلات المجدولة التي تحتاجه موقوفة.",
  "Platform connection · no action needed": "ربط من المنصة · لا يلزم أي إجراء",
  "Not connected.": "غير مربوط.",
  "Reconnect": "إعادة الربط",
  "Platform": "المنصة",
  "Connect": "ربط",
  "Active": "نشط",
  "Revoke": "إلغاء الصلاحية",
  "Connect Google Suite to choose a folder.": "اربط Google Suite لاختيار مجلد.",
};
