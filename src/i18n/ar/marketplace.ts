import type { Dictionary } from "../core";

/** An agent's page, its activation wizard, and pricing. */
export const marketplace: Dictionary = {
  "What it does": "ماذا يفعل",
  "What it needs from you": "ما يحتاجه منك",
  "Does it work for me": "هل يعمل معي",
  "Requirement": "المتطلَّب",
  "Provided by": "مصدره",
  "Platform · your account allowed": "المنصة · حسابك مسموح",
  "You": "أنت",
  "Ready": "جاهز",
  "Inputs": "المدخلات",
  "Outputs": "المخرجات",
  "Reviews": "التقييمات",
  "· from people who ran it": "· من أشخاص شغّلوه",
  "Your setup status": "حالة إعدادك",
  "Open in My Agents": "فتح في وكلائي",
  "Add to workspace": "إضافة إلى مساحتي",
  "Adding pins you to v{product_version}. You choose when to upgrade.":
    "الإضافة تثبّتك على v{product_version}. وأنت تختار متى تُرقّي.",
  "Trust": "الثقة",
  "Security checked": "فُحص أمنيًا",
  "Compatible": "متوافق",
  "Platform approved": "معتمد من المنصة",
  "Not yet approved": "لم يُعتمد بعد",
  "Creator verified": "المنشئ موثّق",
  "Creator unverified": "المنشئ غير موثّق",
  "Healthy": "سليم",
  "Degraded": "متدهور",
  "Signals belong to this version. A new version is re-checked from scratch.":
    "هذه المؤشرات تخص هذا الإصدار. ويُفحص الإصدار الجديد من الصفر.",
  "Versions": "الإصدارات",
  "Activate {product_title} {span}": "تفعيل {product_title} {span}",
  "Close": "إغلاق",
  "Everything is connected": "كل شيء مربوط",
  "The platform already provides the AI model and file access. Only the connections below are tied to your own account.":
    "توفّر المنصة نموذج الذكاء الاصطناعي والوصول إلى الملفات. والروابط التالية فقط مرتبطة بحسابك.",
  "Provided by the platform — nothing to do": "توفّره المنصة — لا شيء مطلوب",
  "Included in your plan. Picking a specific model would spend credits.":
    "مشمول في باقتك. واختيار نموذج محدد يستهلك رصيدًا.",
  "Platform connection · you can switch to your own account": "ربط من المنصة · يمكنك التحويل إلى حسابك",
  "Platform connection · no action needed": "ربط من المنصة · لا يلزم أي إجراء",
  "Use my account": "استخدم حسابي",
  "Needs your account": "يحتاج حسابك",
  "Used on your behalf while a run needs it. Revoke any time from Connectors.":
    "يُستخدم نيابةً عنك حين يحتاجه التشغيل. ويمكنك سحبه في أي وقت من الموصلات.",
  "Use an access token instead": "استخدم رمز وصول بدلًا من ذلك",
  "This connection needs a sign-in flow that the platform does not offer yet.":
    "يحتاج هذا الربط إلى طريقة تسجيل دخول لا توفّرها المنصة بعد.",
  "Stored encrypted and injected only at the moment a run needs it. Products never contain secrets, and creators can never see yours.":
    "يُحفظ مشفّرًا ولا يُستخدم إلا في اللحظة التي يحتاجه فيها التشغيل. لا تحتوي المنتجات على أي أسرار، ولا يستطيع المنشئون رؤية أسرارك أبدًا.",
  "Your files": "ملفاتك",
  "Pick the Google Drive folder this should answer from. The platform reads it (read-only) and keeps it up to date: a file you add or change shows up here within moments. Subfolders are included.":
    "اختر مجلد Google Drive الذي يجيب منه هذا الوكيل. تقرؤه المنصة (للقراءة فقط) وتُبقيه محدَّثًا: الملف الذي تضيفه أو تغيّره يظهر هنا خلال لحظات. المجلدات الفرعية مشمولة.",
  "You can skip this and choose a folder later from My workspace — until then the assistant will say it has no files to read.":
    "يمكنك تخطي هذه الخطوة واختيار مجلد لاحقًا من وكلائي — وحتى ذلك الحين سيقول المساعد إنه لا يملك ملفات ليقرأها.",
  "Google Suite": "Google Suite",
  "Read access to the folder you choose, for indexing, and access to the Sheets, Docs and Slides you work with. Revoke any time from Connectors.":
    "صلاحية قراءة للمجلد الذي تختاره لأجل الفهرسة، ووصول إلى جداول Sheets ومستندات Docs وعروض Slides التي تعمل عليها. ويمكنك سحبها في أي وقت من الموصلات.",
  "Defaults": "الإعدادات الافتراضية",
  "auto": "تلقائي",
  "Every input this product declares is asked for at run time, so there is nothing to fix up front. The model stays on {span}, which is included in your plan — choosing a specific one spends credits.":
    "تُطلب كل مدخلات هذا المنتج وقت التشغيل، فلا شيء يلزم تثبيته مسبقًا. يبقى النموذج على {span} وهو مشمول في باقتك — واختيار نموذج محدد يستهلك رصيدًا.",
  "Model": "النموذج",
  "Auto · included": "تلقائي · مشمول",
  "Schedule": "الجدولة",
  "A cron expression for when this runs on its own. Leave blank to use the product's own default schedule.":
    "تعبير cron لموعد التشغيل التلقائي. اتركه فارغًا لاستخدام الجدول الافتراضي للمنتج.",
  "Where results go": "وجهة النتائج",
  "Default": "الافتراضي",
  "Only destinations with a working adapter are listed. The rest are not offered until they exist.":
    "تُعرض فقط الوجهات التي لها محوّل يعمل. أما الباقي فلا يُعرض حتى يتوفر.",
  "Review": "المراجعة",
  "Not connected": "غير مربوط",
  "Folder chosen": "تم اختيار المجلد",
  "Choose later": "اختر لاحقًا",
  "You can leave now — it stays in My Agents as Partially ready.":
    "يمكنك المغادرة الآن — يبقى في وكلائي بحالة «جاهز جزئيًا».",
  "Later": "لاحقًا",
  "Next": "التالي",
  "Activating…": "جارٍ التفعيل…",
  "Activate": "تفعيل",
  "Plans": "الباقات",
  "Paid plans open once payments are set up. Until then every account stays on Free.":
    "تُفتح الباقات المدفوعة بعد إعداد الدفع. وحتى ذلك الحين تبقى كل الحسابات على الباقة المجانية.",
  "/ month": "/ شهريًا",
  "Free": "المجانية",
  "Your current plan": "باقتك الحالية",
  "Choose {plan_name}": "اختر {plan_name}",
  "Included": "المشمول",
  "Payments open soon": "الدفع قريبًا",
  "Billing": "الفوترة",
  "Manage or cancel subscription": "إدارة الاشتراك أو إلغاؤه",
  "Runs in background": "يعمل في الخلفية",
  "Save as task": "حفظ كمهمة",
  "Runs that fail because of us are never counted against your plan.":
    "التشغيلات التي تفشل بسببنا لا تُحتسب على باقتك أبدًا.",
};
