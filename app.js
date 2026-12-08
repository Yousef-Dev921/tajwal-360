const $ = id => document.getElementById(id),
  PI = Math.PI,
  SPHERE_R = 500,
  SHELL = $('root').innerHTML;
const esc = s =>
  String(s ?? '').replace(
    /[&<>"]/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]
  );
// A hotspot label can run over several lines; lists and titles show it on one.
const oneLine = s =>
  String(s ?? '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .join(' ');
const uid = () => Math.random().toString(36).slice(2, 9),
  EMBED = window.__TOUR__,
  textures = {};
// ───────────── theme, language, strings ─────────────
// localStorage and sessionStorage throw outright in some private-browsing modes, so every
// access is guarded.
const lsGet = k => {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  lsSet = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  },
  ssGet = k => {
    try {
      return sessionStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  ssSet = (k, v) => {
    try {
      sessionStorage.setItem(k, v);
    } catch (e) {}
  };
// Every interface string, in Arabic and English. Static markup refers to these keys through
// data-i18n attributes; a value can be an object of plural forms (see t() below).
// In Arabic, "360°" sits between U+2066 and U+2069 (left-to-right isolate). Without them the
// bidi algorithm puts the degree sign on the wrong side of the number; percentages get the
// same treatment, and file names sit in a first-strong isolate (U+2068) so Latin names keep
// their own order.
const I18N = {
  ar: {
    'doc.title': 'Tajwal 360 — استوديو الجولات الافتراضية',
    'nav.library': 'المكتبة',
    'theme.auto': 'المظهر: تلقائي',
    'theme.light': 'المظهر: فاتح',
    'theme.dark': 'المظهر: داكن',
    'lang.to.ar': 'التبديل إلى العربية',
    'lang.to.en': 'التبديل إلى الإنجليزية',
    'f.tourTitle': 'عنوان الجولة',
    'f.shortDesc': 'وصف قصير',
    'f.tourDesc': 'وصف الجولة',
    'f.descPh': 'يظهر في شاشة البداية',
    'f.sceneName': 'اسم المشهد',
    'f.note': 'ملاحظات المشهد',
    'f.notePh': 'مثال: الإيوان الشرقي، تلف في أخشاب السقف',
    'hint.note': 'يقرؤها الزوار في الجولة من زر «ملاحظات». نص عادي، حتى \u20662000\u2069 حرف.',
    'f.size': 'الحجم',
    'f.tourUrl': 'رابط الجولة بعد نشرها',
    'f.embedPh': 'أدخل رابط الجولة ليظهر كود التضمين',
    'f.label': 'العنوان',
    'f.target': 'الوجهة',
    'f.text': 'النص',
    'f.shape': 'الشكل',
    'f.color': 'اللون',
    'act.addImages': 'إضافة صور \u2066360°\u2069',
    'act.undo': 'تراجع',
    'act.undoTitle': 'تراجع (Ctrl+Z)',
    'act.dismiss': 'إغلاق التنبيه',
    'act.applyLook': 'تطبيق المظهر على…',
    'act.apply': 'تطبيق',
    'act.cancel': 'إلغاء',
    'look.scene': 'كل نقاط الانتقال في هذا المشهد',
    'look.tour': 'كل نقاط الانتقال في الجولة',
    'look.sceneInfo': 'كل نقاط المعلومات في هذا المشهد',
    'look.tourInfo': 'كل نقاط المعلومات في الجولة',
    'look.sceneNote': 'كل النصوص في هذا المشهد',
    'look.tourNote': 'كل النصوص في الجولة',
    'look.sameIcon': 'النقاط ذات الأيقونة نفسها',
    'hint.look':
      'يُنسخ الشكل واللون والحجم وإعدادات العنوان، ولا يتغير العنوان ولا النص ولا الوجهة ولا الموضع ولا الاتجاه.',
    'look.confirm': {
      one: 'تغيير نقطة واحدة؟',
      two: 'تغيير نقطتين؟',
      few: 'تغيير \u2066{n}\u2069 نقاط؟',
      many: 'تغيير \u2066{n}\u2069 نقطة؟',
      other: 'تغيير \u2066{n}\u2069 نقطة؟',
    },
    'look.none': 'لها كلها هذا المظهر من قبل.',
    'msg.lookApplied': {
      one: 'طُبّق المظهر على نقطة واحدة.',
      two: 'طُبّق المظهر على نقطتين.',
      few: 'طُبّق المظهر على \u2066{n}\u2069 نقاط.',
      many: 'طُبّق المظهر على \u2066{n}\u2069 نقطة.',
      other: 'طُبّق المظهر على \u2066{n}\u2069 نقطة.',
    },
    'look.moved': 'ونُقل بعضها ليبقى على الأرض أو ضمن نطاق الجدار.',
    'msg.sceneDel': 'حُذف المشهد «\u2068{name}\u2069».',
    'msg.hsDel': 'حُذفت النقطة.',
    'act.redo': 'إعادة',
    'act.redoTitle': 'إعادة (Ctrl+Shift+Z)',
    'act.preview': 'معاينة',
    'act.previewTitle': 'الجولة كما يراها الزائر، من شاشة البداية (Shift مع النقر لتخطّيها)',
    'act.export': 'تصدير HTML',
    'act.exportTitle':
      'ملف HTML واحد يُفتح في أي مكان، حتى من الجهاز مباشرة. يناسب الجولات الصغيرة.',
    'act.exportZip': 'تصدير كمجلد (ZIP)',
    'act.exportZipTitle':
      'مجلد ملفات تنشره على استضافة ويب مثل GitHub Pages أو Netlify. يُفتح أسرع ويناسب الجولات الكبيرة.',
    'act.saveCopy': 'حفظ نسخة',
    'act.import': 'استيراد',
    'act.startAngle': 'زاوية البداية',
    'act.startAngleTitle': 'اجعل المنظر الحالي، بما فيه التكبير، بداية هذا المشهد',
    'act.north': 'اتجاه الشمال',
    'act.northTitle':
      'اجعل الاتجاه الحالي هو الشمال، ليبقى الاتجاه ثابتاً عند الانتقال بين المشاهد',
    'act.moveFwd': 'تقديم',
    'act.moveBack': 'تأخير',
    'act.delScene': 'حذف المشهد',
    'act.confirmDel': 'اضغط مجدداً للتأكيد',
    'act.upImage': 'رفع صورة',
    'act.upAudio': 'رفع ملف صوتي',
    'act.upPlan': 'رفع مخطط',
    'act.remove': 'إزالة',
    'act.placeScene': 'حدّد موقع المشهد على المخطط',
    'act.copyCode': 'نسخ الكود',
    'act.vr': 'وضع VR',
    'act.gyro': 'جيروسكوب',
    'act.backEdit': 'العودة إلى التحرير',
    'act.muteAria': 'كتم الصوت',
    'act.unmuteAria': 'تشغيل الصوت',
    'act.planBtn': 'المخطط',
    'act.close': 'إغلاق',
    'act.delete': 'حذف',
    'act.delHs': 'حذف النقطة',
    'sec.scenes': 'المشاهد',
    'sec.sceneSet': 'إعدادات المشهد',
    'sec.hotspots': 'النقاط التفاعلية',
    'sec.view': 'خيارات العرض',
    'sec.logo': 'الشعار',
    'hint.logo':
      'ارفع شعاراً بخلفية شفافة (PNG أو SVG أو WebP). يظهر في زاوية الجولة فوق كل المشاهد، ويمكنك سحبه داخل البانوراما إلى أي زاوية.',
    'act.upLogo': 'رفع شعار',
    'act.replaceLogo': 'تغيير الشعار',
    'f.position': 'الموضع',
    'f.opacity': 'درجة الظهور',
    'logo.tl': 'أعلى اليسار',
    'logo.tr': 'أعلى اليمين',
    'logo.bl': 'أسفل اليسار',
    'logo.br': 'أسفل اليمين',
    'logo.dragTitle': 'اسحب الشعار إلى أي زاوية',
    'sec.nadir': 'غطاء الحامل',
    'sec.audio': 'موسيقى خلفية',
    'sec.plan': 'مخطط الموقع',
    'sec.embed': 'كود التضمين',
    'opt.autorotate': 'دوران تلقائي',
    'f.autoSpeed': 'السرعة',
    'spd.slow': 'بطيئة',
    'spd.normal': 'عادية',
    'spd.fast': 'سريعة',
    'hint.autoReduced': 'معطّل لأن نظامك يطلب تقليل الحركة.',
    'opt.tr': 'الانتقال بين المشاهد',
    'tr.walk': 'مشي',
    'tr.fade': 'تلاشٍ',
    'tr.none': 'بلا انتقال',
    'opt.meta': 'إظهار تاريخ التصوير وموقعه',
    'opt.click': 'النقر في أي مكان للانتقال',
    'hint.click':
      'في الجولة، تنقل النقرة التي لا تصيب أي نقطة إلى نقطة الانتقال الأقرب إلى اتجاهها. تكبر تلك النقطة تحت المؤشر قبل النقر، فيرى الزائر إلى أين سيذهب.',
    'opt.snap': 'السماح للزوار بحفظ المنظر صورة',
    'hint.snap':
      'زر «حفظ المنظر صورة» متاح دائماً في المحرر والمعاينة، ولا يظهر في الجولة المصدَّرة إلا عند تفعيل هذا الخيار. تُحفظ الصورة بصيغة JPEG، وضلعها الأطول \u20662400\u2069 بكسل.',
    'act.noteOpen': 'ملاحظات',
    'note.scene': 'المشهد \u2066{i}\u2069 من \u2066{n}\u2069',
    'act.snap': 'حفظ المنظر صورة',
    'snap.hs': 'مع النقاط التفاعلية',
    'snap.save': 'حفظ الصورة',
    'msg.snapSaved': 'حُفظت الصورة «\u2068{name}\u2069».',
    'msg.snapFail': 'تعذّر حفظ الصورة.',
    'nav.bar': 'التنقّل بين المشاهد',
    'nav.all': 'كل المشاهد',
    'nav.gridAria': 'كل المشاهد. أنت في المشهد {i} من {n}',
    'nav.prev': 'المشهد السابق',
    'nav.next': 'المشهد التالي',
    'nav.filterPh': 'ابحث بالاسم أو الملاحظات',
    'nav.filterAria': 'تصفية المشاهد بالاسم أو الملاحظات',
    'nav.none': 'لا يوجد مشهد يطابق البحث.',
    'nav.matches': '{n} من {t}',
    'smg.open': 'إدارة المشاهد',
    'smg.openTitle': 'رتّب المشاهد وحدّدها واحذفها على شاشة كاملة (Ctrl+Shift+M)',
    'smg.selected': {
      zero: 'لا مشهد محدّد',
      one: 'مشهد واحد محدّد',
      two: 'مشهدان محدّدان',
      few: '⁦{n}⁩ مشاهد محدّدة',
      many: '⁦{n}⁩ مشهداً محدّداً',
      other: '⁦{n}⁩ مشهد محدّد',
    },
    'smg.sort': 'ترتيب العرض',
    'smg.sortTour': 'ترتيب الجولة',
    'smg.nameAsc': 'الاسم: من أ إلى ي',
    'smg.nameDesc': 'الاسم: من ي إلى أ',
    'smg.dateAsc': 'تاريخ الالتقاط: الأقدم أولاً',
    'smg.dateDesc': 'تاريخ الالتقاط: الأحدث أولاً',
    'smg.applyOrder': 'اعتمد هذا الترتيب للجولة',
    'smg.ordered': 'صار ترتيب الجولة كما في العرض.',
    'smg.density': 'حجم البطاقات',
    'smg.large': 'كبيرة',
    'smg.small': 'صغيرة',
    'smg.list': 'قائمة',
    'smg.selectAll': 'تحديد الكل',
    'smg.clear': 'إلغاء التحديد',
    'smg.bulk': 'إجراءات المشاهد المحدّدة',
    'smg.del': {
      one: 'حذف مشهد واحد',
      two: 'حذف مشهدين',
      few: 'حذف ⁦{n}⁩ مشاهد',
      many: 'حذف ⁦{n}⁩ مشهداً',
      other: 'حذف ⁦{n}⁩ مشهد',
    },
    'smg.delAsk': {
      one: 'اضغط مجدداً لحذف المشهد',
      two: 'اضغط مجدداً لحذف المشهدين',
      few: 'اضغط مجدداً لحذف ⁦{n}⁩ مشاهد',
      many: 'اضغط مجدداً لحذف ⁦{n}⁩ مشهداً',
      other: 'اضغط مجدداً لحذف ⁦{n}⁩ مشهد',
    },
    'smg.delDone': {
      one: 'حُذف مشهد واحد.',
      two: 'حُذف مشهدان.',
      few: 'حُذفت ⁦{n}⁩ مشاهد.',
      many: 'حُذف ⁦{n}⁩ مشهداً.',
      other: 'حُذف ⁦{n}⁩ مشهد.',
    },
    'smg.delLinks': 'وأُزيلت الروابط التي كانت تؤدّي إلى ما حُذف: ⁦{n}⁩.',
    'smg.toStart': 'إلى البداية',
    'smg.toEnd': 'إلى النهاية',
    'smg.hide': 'إخفاء من شريط المشاهد',
    'smg.show': 'إظهار في شريط المشاهد',
    'smg.hidden': 'مخفي',
    'smg.start': 'البداية',
    'smg.links': 'روابط خارجة: ⁦{o}⁩، وداخلة: ⁦{i}⁩',
    'smg.rename': 'إعادة تسمية المشهد',
    'smg.keys': 'المسافة تحدّد المشهد، وEnter يفتحه، وF2 يعيد تسميته، وDelete يحذف المحدّد.',
    'smg.touch': 'المس البطاقة مطوّلاً لتحديدها، أو المسها لحظة ثم اسحبها لنقلها.',
    'act.fs': 'ملء الشاشة',
    'act.fsExit': 'الخروج من ملء الشاشة',
    'nav.strip': 'المشاهد',
    'nav.cell': '\u2066{n}\u2069. {name}',
    'nav.hideBar': 'إخفاء المشاهد',
    'nav.showBar': 'إظهار المشاهد',
    'opt.bar': 'شريط المشاهد',
    'bar.thumbs': 'صور مصغّرة',
    'bar.names': 'أسماء',
    'bar.none': 'مخفي',
    'hint.bar':
      'في الجولة والمعاينة. تُظهر الأسماء كل مشهد باسمه حتى \u206612\u2069 مشهداً، وزرّي السابق والتالي لما يزيد. عند الإخفاء لا يتنقّل الزائر إلا عبر النقاط التفاعلية والمخطط.',
    'dest.title': 'اختر وجهة الانتقال',
    'dest.back': 'أضف رابط عودة في المشهد المختار',
    'dest.change': 'تغيير الوجهة',
    'dest.hasBack': 'فيه رابط عودة إلى هذا المشهد.',
    'dest.addBack': 'أضف رابط عودة',
    'msg.backAdded': 'أُضيف رابط عودة في «\u2068{name}\u2069». تأكّد من مكانه.',
    'msg.backExists': 'في «\u2068{name}\u2069» رابط عودة إلى هذا المشهد من قبل.',
    'act.goThere': 'اذهب إليه',
    'hint.meta':
      'يُقرأ التاريخ والموقع من بيانات الكاميرا داخل الصورة، ولا تتضمّنهما الجولة المصدَّرة إلا عند تفعيل هذا الخيار.',
    'opt.hd': 'الاحتفاظ بنسخة عالية الدقة (\u20668192\u2069 بكسل)',
    'hint.hd':
      'يسري على الصور التي تُضاف بعد تفعيله. تُحفظ لكل بانوراما أعرض من \u20664096\u2069 بكسل نسختان: حتى \u20668192\u2069 لأجهزة الكمبيوتر، و\u20664096\u2069 للهواتف والأجهزة اللوحية. يحمل التصدير كمجلد النسختين، أما ملف HTML فيحمل نسخة \u20664096\u2069 وحدها.',
    'msg.hdLeft':
      'تُركت النسخ عالية الدقة خارج الملف لأنه كان سيتجاوز حجماً يمكن استيراده مرة أخرى، وبقيت في هذا المتصفح.',
    'msg.exportedHd':
      'يحمل الملف نسخ \u20664096\u2069 بكسل وحدها، فالنسخ عالية الدقة في التصدير كمجلد.',
    'f.captured': 'التُقطت:',
    'f.imgInfo': 'معلومات الصورة',
    'f.original': 'الملف الأصلي',
    'f.stored': 'النسخة المحفوظة',
    'f.hdCopy': 'النسخة عالية الدقة',
    'f.takenAt': 'تاريخ التصوير',
    'f.place': 'الموقع',
    'f.camera': 'الكاميرا',
    'f.unknown': 'غير معروف',
    'f.none': 'لا يوجد',
    'f.px': '\u2066{w} × {h}\u2069',
    'f.mb': '\u2066{n}\u2069 ميجابايت',
    'msg.lowRes': 'دقة منخفضة: قد تبدو التفاصيل ناعمة عند التكبير.',
    'act.replaceImg': 'استبدال الصورة',
    'act.replacing': 'جارٍ الاستبدال…',
    'hint.replaceImg': 'تبقى النقاط التفاعلية وزاوية البداية واتجاه الشمال كما هي.',
    'msg.replaced':
      'استُبدلت صورة المشهد «\u2068{name}\u2069». تأكّد من أن النقاط ما زالت في أماكنها.',
    'act.dlImg': 'تنزيل الصورة',
    'hint.dlImg': 'لا يُحتفظ بالملف الأصلي، فالتنزيل هو أفضل نسخة محفوظة منه.',
    'msg.dlImg': 'نُزّلت الصورة «\u2068{name}\u2069».',
    'msg.unreplaced': 'أُعيدت الصورة السابقة للمشهد «\u2068{name}\u2069».',
    'f.thumb': 'صورة المشهد المصغّرة',
    'act.thumbView': 'استخدم المنظر الحالي',
    'act.thumbReset': 'من زاوية البداية',
    'hint.thumbStart':
      'تُلتقط من زاوية البداية بلا نقاط تفاعلية، وتتبعها إذا تغيّرت. تظهر في قائمة المشاهد وشبكة الجولة والمكتبة.',
    'hint.thumbPinned': 'مثبّتة على منظر اخترته، فلا تتغيّر مع زاوية البداية.',
    'msg.thumbSet': 'حُدّثت الصورة المصغّرة.',
    'act.openMap': 'فتح الموقع على الخريطة',
    'act.planBig': 'تكبير المخطط',
    'act.planSmall': 'تصغير المخطط',
    'act.zoomIn': 'تكبير',
    'act.zoomOut': 'تصغير',
    'hint.reorder': 'اسحب المشهد لتغيير ترتيبه، وعلى الهاتف المسه لحظة قبل السحب.',
    'hint.nadir': 'صورة تغطّي الحامل الثلاثي في أسفل البانوراما.',
    'hint.audio': 'يبدأ التشغيل بعد أول لمسة من الزائر. الحد الأقصى 8 ميجابايت.',
    'hint.plan': 'ارفع صورة المخطط، ثم حدّد موقع كل مشهد عليه.',
    'hint.clickPano': 'اضغط على البانوراما لتحديد مكان النقطة.',
    'hint.dragHs': 'اسحب النقطة داخل البانوراما لتغيير مكانها.',
    'hs.link': 'انتقال',
    'hs.info': 'معلومات',
    'hs.note': 'نص',
    'f.noteText': 'النص الذي يظهر عند الإشارة إليه',
    'f.notePhTxt': 'مثال: شرخ إنشائي بعرض 3 مم',
    'act.hideNote': 'إخفاء النص',
    'act.showNote': 'إظهار النص',
    'msg.noteHidden': 'أُخفي النص. تجده في شاشة «النصوص».',
    'txt.open': 'النصوص',
    'txt.title': 'نصوص الجولة',
    'txt.count': {
      zero: 'لا نصوص',
      one: 'نص واحد',
      two: 'نصّان',
      few: '{n} نصوص',
      many: '{n} نصاً',
      other: '{n} نص',
    },
    'txt.hiddenN': {
      one: 'نص مخفي',
      two: 'نصّان مخفيّان',
      few: '{n} نصوص مخفية',
      many: '{n} نصاً مخفياً',
      other: '{n} نص مخفي',
    },
    'txt.all': 'الكل',
    'txt.hidden': 'المخفية',
    'txt.showAll': 'إظهار كل المخفية',
    'txt.none': 'لا توجد نصوص بعد. اضغط «نص» ثم انقر على البانوراما لإضافة واحد.',
    'txt.noneHidden': 'لا توجد نصوص مخفية.',
    'txt.empty': 'نص فارغ',
    'txt.isHidden': 'مخفي',
    'txt.filter': 'عرض',
    'txt.search': 'ابحث في النصوص أو أسماء المشاهد',
    'shape.arrow': 'سهم',
    'shape.ring': 'حلقة',
    'shape.dot': 'نقطة',
    'shape.pin': 'دبوس',
    'shape.star': 'نجمة',
    'shape.info': 'معلومات',
    'shape.none': 'نص فقط',
    'shape.txt': 'علامة نص',
    'shape.spot': 'بقعة أرضية',
    'shape.img': 'أيقونة',
    'act.upIcon': 'رفع أيقونة خاصة',
    'msg.iconBig': 'حجم ملف الأيقونة أكبر من 2 ميجابايت. اختر ملفاً أصغر.',
    'f.level': 'تصحيح الميلان',
    'act.tiltCcw': 'تدوير عكس عقارب الساعة',
    'act.tiltCw': 'تدوير مع عقارب الساعة',
    'act.reset': 'إعادة الضبط',
    'hint.level':
      'انظر إلى خط عمودي في المشهد، كحافة باب أو عمود، ودوّر حتى يوازي الخطوط الإرشادية. كرّر ذلك بعد الالتفات ربع دورة. تبقى النقاط في أماكنها.',
    'sec.cover': 'صورة الغلاف',
    'hint.cover':
      'تظهر خلف عنوان الجولة في شاشة البداية، وفي مكتبة المشاريع. وجّه المشهد إلى المنظر الذي تريده ثم التقطه.',
    'act.coverSet': 'التقط المنظر الحالي',
    'msg.coverSet': 'أصبح المنظر الحالي صورة الغلاف.',
    'f.labelPh': 'اضغط Enter لبدء سطر جديد',
    'f.textSize': 'حجم النص',
    'f.labelBox': 'خلفية داكنة خلف النص',
    'f.rotation': 'اتجاه السهم',
    'f.keepSize': 'حجم ثابت على الشاشة عند التكبير',
    'f.labelPos': 'موضع العنوان',
    'lp.b': 'تحت الأيقونة',
    'lp.t': 'فوق الأيقونة',
    'lp.l': 'يسار الأيقونة',
    'lp.r': 'يمين الأيقونة',
    'f.labelHover': 'إظهار العنوان عند الإشارة إلى النقطة فقط',
    'hint.labelHover':
      'يبقى ظاهراً في المحرر. في الجولة يظهر عند مرور المؤشر، وعلى شاشات اللمس تُظهره اللمسة الأولى وتفتح الثانية النقطة.',
    'f.floor': 'ممدّدة على الأرض',
    'msg.floorClamp': 'نُقلت النقطة إلى ما تحت الأفق، فالنقطة الممدّدة على الأرض لا تعلوه.',
    'f.wall': 'ملصقة على الجدار',
    'msg.wallClamp': 'نُقلت النقطة لتبقى ضمن نطاق الجدار.',
    'act.copy': 'نسخ',
    'act.copyTitle': 'انسخ النقطة لتلصقها في مشهد آخر (Ctrl+C)',
    'act.dup': 'تكرار',
    'act.dupTitle': 'أضف نسخة من النقطة بجانبها (Ctrl+D)',
    'act.paste': 'لصق النقطة',
    'act.pasteTitle': 'ألصق النقطة المنسوخة حيث تنظر (Ctrl+V)',
    'msg.hsCopied': 'نُسخت النقطة. انتقل إلى مشهد آخر واضغط «لصق النقطة» أو Ctrl+V لتظهر حيث تنظر.',
    'lib.title': 'مكتبة المشاريع',
    'lib.new': 'مشروع جديد',
    'lib.open': 'فتح',
    'lib.current': 'مفتوح الآن',
    'lib.dup': 'تكرار',
    'lib.empty': 'لا توجد مشاريع بعد.',
    'lib.scenes': {
      zero: 'بلا مشاهد',
      one: 'مشهد واحد',
      two: 'مشهدان',
      few: '{n} مشاهد',
      many: '{n} مشهداً',
      other: '{n} مشهد',
    },
    'def.title': 'جولتي الافتراضية',
    'def.newProj': 'مشروع جديد',
    'def.imported': 'مشروع مستورد',
    'def.untitled': 'بلا عنوان',
    'def.copySuffix': ' (نسخة)',
    'view.start': 'ابدأ الجولة',
    'view.loading': 'جارٍ التحميل…',
    'empty': 'أضف صورة بانوراما \u2066360°\u2069 للبدء، أو اسحب الصور وأفلتها هنا.',
    'aria.loading': 'جارٍ التحميل',
    'aria.canvas': 'بانوراما \u2066360°\u2069. استخدم الأسهم للتلفّت، و+ أو − للتكبير والتصغير.',
    'cmp.title': 'اضغط للتوجّه نحو الشمال',
    'cmp.aria': 'البوصلة: اضغط للتوجّه نحو الشمال',
    'msg.quotaFull':
      'امتلأت مساحة التخزين في المتصفح ولم يُحفظ عملك. اضغط «حفظ نسخة» الآن لتنزيله على جهازك قبل إغلاق الصفحة.',
    'msg.noAutosave':
      'تعذّر الحفظ التلقائي في هذا المتصفح، وقد يكون السبب وضع التصفّح الخاص. اضغط «حفظ نسخة» لتنزيل عملك.',
    'msg.quotaWarn':
      'استُهلك \u2066{p}%\u2069 من مساحة التخزين في المتصفح. احفظ نسخاً من مشاريعك المهمة على جهازك.',
    'msg.autosaveBack': 'عاد الحفظ التلقائي إلى العمل.',
    'iq.title': 'إضافة الصور \u2066{i}\u2069 من \u2066{n}\u2069',
    'iq.finished': {
      zero: 'لم تُضف أي صورة.',
      one: 'أُضيفت صورة واحدة.',
      two: 'أُضيفت صورتان.',
      few: 'أُضيفت \u2066{n}\u2069 صور.',
      many: 'أُضيفت \u2066{n}\u2069 صورة.',
      other: 'أُضيفت \u2066{n}\u2069 صورة.',
    },
    'iq.wait': 'في الانتظار',
    'iq.read': 'قراءة الصورة…',
    'iq.scale': 'تجهيز النسخ…',
    'iq.done': 'أُضيفت',
    'iq.fail': 'تعذّرت قراءة الملف',
    'iq.cancel': 'إيقاف',
    'iq.close': 'إغلاق',
    'iq.stopped': {
      zero: 'توقفت الإضافة قبل إضافة أي صورة.',
      one: 'توقفت الإضافة بعد صورة واحدة.',
      two: 'توقفت الإضافة بعد صورتين.',
      few: 'توقفت الإضافة بعد \u2066{n}\u2069 صور.',
      many: 'توقفت الإضافة بعد \u2066{n}\u2069 صورة.',
      other: 'توقفت الإضافة بعد \u2066{n}\u2069 صورة.',
    },
    'iq.dup': 'هذه الصورة موجودة في المشهد «\u2068{name}\u2069».',
    'iq.dupMaybe': 'قد تكون مكرّرة مع المشهد «\u2068{name}\u2069».',
    'iq.skip': 'تخطٍّ',
    'iq.addAnyway': 'أضفها على أي حال',
    'iq.skipAll': 'تخطّي كل المكرّرات',
    'iq.flat': 'هذه ليست صورة بانوراما \u2066360°\u2069 (النسبة \u2066{r}\u2069).',
    'iq.asFlat': 'اعرضها صورة مسطّحة',
    'iq.stretch': 'مدّها لتملأ البانوراما',
    'drop.here': 'أفلت الصور هنا لإضافتها مشاهد',
    'msg.imgFail': 'تعذّرت قراءة الصورة.',
    'msg.sceneFail': 'تعذّر تحميل هذا المشهد.',
    'msg.startSaved': 'حُفظت زاوية البداية لهذا المشهد.',
    'msg.needTwoScenes': 'أضف مشهداً ثانياً قبل إنشاء نقطة انتقال.',
    'msg.needOneScene': 'أضف مشهداً واحداً على الأقل قبل التصدير.',
    'msg.preparing': 'جارٍ تجهيز الملف…',
    'msg.exported': 'نُزّلت الجولة كملف مستقل ({mb} ميجابايت).',
    'msg.exportBig':
      'سيبلغ حجم الملف نحو {mb} ميجابايت. الملف الواحد بهذا الحجم بطيء التحميل وقد يُغلق الصفحة على الهواتف، و«تصدير كمجلد (ZIP)» أنسب له. اضغط «تصدير HTML» مرة أخرى للمتابعة رغم ذلك.',
    'msg.zipProgress': 'جارٍ تجهيز المجلد… \u2066{p}%\u2069',
    'msg.zipDone':
      'نُزّلت الجولة كمجلد مضغوط ({mb} ميجابايت). فكّ الضغط وارفع المجلد إلى استضافة ويب، فهو لا يعمل عند فتحه من الجهاز مباشرة.',
    'msg.zipLimit':
      'الجولة أكبر من أن تُحفظ في ملف ZIP واحد، إذ تتجاوز 4 جيجابايت. قسّمها إلى مشروعين.',
    'view.fileProto':
      'هذه الجولة مجلد ملفات، ولا تعمل عند فتحها من الجهاز مباشرة لأن المتصفح يمنع عرض الصور من الملفات المحلية. ارفع المجلد كما هو إلى استضافة ويب مثل GitHub Pages أو Netlify، أو شغّل خادماً محلياً داخله بالأمر \u2066python3 -m http.server\u2069 ثم افتح \u2066http://localhost:8000\u2069',
    'zip.readme':
      'جولة افتراضية من Tajwal 360\n\nافتح index.html من خادم ويب، لا من الجهاز مباشرة، لأن المتصفح يمنع عرض الصور من الملفات المحلية.\n\nللنشر: ارفع هذا المجلد كما هو إلى أي استضافة ملفات ثابتة، مثل GitHub Pages أو Netlify أو Cloudflare Pages، مع الإبقاء على ترتيب المجلدات.\n\nللمعاينة على هذا الجهاز: افتح الطرفية داخل هذا المجلد وشغّل\n    python3 -m http.server 8000\nثم افتح http://localhost:8000 في المتصفح.',
    'msg.exportFail':
      'تعذّر التصدير. افتح الموقع عبر https (مثل GitHub Pages) أو من خادم محلي، فالتصدير لا يعمل عند فتح الملف مباشرةً من الجهاز.',
    'msg.northSet': 'حُدّد اتجاه الشمال لهذا المشهد، وظهرت البوصلة في الزاوية.',
    'msg.nothingToSave': 'لا يوجد ما يُحفظ بعد.',
    'msg.preparingProj': 'جارٍ تجهيز ملف المشروع…',
    'msg.projSaved': 'نُزّل ملف المشروع على جهازك. احتفظ به نسخةً احتياطية.',
    'msg.projSaveFail': 'تعذّر تجهيز ملف المشروع.',
    'msg.importing': 'جارٍ الاستيراد…',
    'msg.imported': 'أُضيف المشروع إلى المكتبة وفُتح.',
    'msg.newerFile': 'هذا الملف من إصدار أحدث من التطبيق. حدّث الصفحة ثم أعد المحاولة.',
    'msg.badFile': 'ملف المشروع غير صالح أو لا يحتوي على أي مشهد.',
    'msg.openFail': 'تعذّر فتح المشروع.',
    'msg.openFailStore': 'تعذّرت قراءة المشروع من التخزين.',
    'msg.duplicated': 'أُنشئت نسخة من المشروع.',
    'msg.projFileSaved': 'نُزّل ملف المشروع على جهازك.',
    'msg.projExpFail': 'تعذّر حفظ نسخة من هذا المشروع.',
    'msg.gyroDenied': 'لم يُمنح الإذن',
    'msg.gyroNA': 'المستشعر غير متاح',
    'msg.vrFail': 'تعذّر تشغيل وضع VR.',
    'msg.remind': 'عملك محفوظ في هذا المتصفح فقط. اضغط «حفظ نسخة» لتنزيل نسخة على جهازك.',
    'msg.notPersisted':
      'تنبيه: قد يحذف هذا المتصفح المشاريع المحفوظة فيه، ويحذفها سفاري إذا مرّت 7 أيام من استخدامه دون فتح هذا الموقع. اضغط «حفظ نسخة» لتحتفظ بملف المشروع على جهازك.',
    'msg.planSet': 'حُدّد موقع المشهد على المخطط.',
    'msg.planFirst': 'ارفع صورة المخطط أولاً.',
    'msg.planClick':
      'اضغط على المخطط لتحديد موقع هذا المشهد. كبّر المخطط وحرّكه أولاً لتحديد أدق.',
    'msg.audioBig': 'حجم الملف الصوتي أكبر من 8 ميجابايت. اختر ملفاً أصغر.',
    'msg.audioAdded': 'أُضيفت الموسيقى.',
    'f.sceneAudio': 'صوت المشهد',
    'hint.sceneAudio':
      'يُشغَّل عند دخول الزائر هذا المشهد ويتوقف عند مغادرته، وتنخفض الموسيقى الخلفية أثناءه. الحد الأقصى 8 ميجابايت.',
    'f.loop': 'تكرار',
    'f.delay': 'التأخير قبل التشغيل',
    'f.sec': '{n} ث',
    'act.listen': 'استماع',
    'act.stop': 'إيقاف',
    'msg.sceneAudioAdded': 'أُضيف صوت المشهد.',
    'msg.logoAdded': 'أُضيف الشعار. اسحبه داخل البانوراما إلى الزاوية التي تريدها.',
    'msg.logoOpaque':
      'أُضيف الشعار، لكن خلفيته غير شفافة فسيظهر داخل مستطيل. ملف PNG بخلفية شفافة يعطي نتيجة أنظف.',
    'msg.logoBig': 'حجم ملف الشعار أكبر من 5 ميجابايت. اختر ملفاً أصغر.',
    'msg.urlFirst': 'أدخل رابط الجولة أولاً.',
    'msg.badUrl': 'أدخل رابطاً كاملاً يبدأ بـ https:// أو http://',
    'msg.copied': 'نُسخ كود التضمين.',
    'msg.noStorage':
      'تعذّر الوصول إلى تخزين المتصفح، وقد يكون السبب وضع التصفّح الخاص. لن يُحفظ عملك تلقائياً، فاستخدم «حفظ نسخة» بانتظام.',
  },
  en: {
    'doc.title': 'Tajwal 360 — Virtual Tour Studio',
    'nav.library': 'Library',
    'theme.auto': 'Theme: auto',
    'theme.light': 'Theme: light',
    'theme.dark': 'Theme: dark',
    'lang.to.ar': 'Switch to Arabic',
    'lang.to.en': 'Switch to English',
    'f.tourTitle': 'Tour title',
    'f.shortDesc': 'Short description',
    'f.tourDesc': 'Tour description',
    'f.descPh': 'Shown on the start screen',
    'f.sceneName': 'Scene name',
    'f.note': 'Scene notes',
    'f.notePh': 'e.g. East iwan, timber decay in the roof',
    'hint.note':
      'Visitors read them in the tour from the Notes button. Plain text, up to 2000 characters.',
    'f.size': 'Size',
    'f.tourUrl': 'Tour URL after publishing',
    'f.embedPh': 'Enter the tour URL to get the embed code',
    'f.label': 'Label',
    'f.target': 'Destination',
    'f.text': 'Text',
    'f.shape': 'Shape',
    'f.color': 'Colour',
    'act.addImages': 'Add 360° images',
    'act.undo': 'Undo',
    'act.undoTitle': 'Undo (Ctrl+Z)',
    'act.dismiss': 'Dismiss',
    'act.applyLook': 'Apply look to…',
    'act.apply': 'Apply',
    'act.cancel': 'Cancel',
    'look.scene': 'All link hotspots in this scene',
    'look.tour': 'All link hotspots in the tour',
    'look.sceneInfo': 'All info hotspots in this scene',
    'look.tourInfo': 'All info hotspots in the tour',
    'look.sceneNote': 'All texts in this scene',
    'look.tourNote': 'All texts in the tour',
    'look.sameIcon': 'Hotspots with the same icon',
    'hint.look':
      'Copies the shape, colour, size and label settings. Labels, text, destinations, positions and directions stay as they are.',
    'look.confirm': { one: 'Change 1 hotspot?', other: 'Change {n} hotspots?' },
    'look.none': 'They all have this look already.',
    'msg.lookApplied': {
      one: 'Applied the look to 1 hotspot.',
      other: 'Applied the look to {n} hotspots.',
    },
    'look.moved': 'Some moved to stay on the floor or within the wall band.',
    'msg.sceneDel': 'Deleted the scene “\u2068{name}\u2069”.',
    'msg.hsDel': 'Deleted the hotspot.',
    'act.redo': 'Redo',
    'act.redoTitle': 'Redo (Ctrl+Shift+Z)',
    'act.preview': 'Preview',
    'act.previewTitle':
      'The tour as visitors see it, from the start screen (Shift-click to skip it)',
    'act.export': 'Export HTML',
    'act.exportTitle':
      'One HTML file that opens anywhere, even straight from disk. Best for small tours.',
    'act.exportZip': 'Export as folder (ZIP)',
    'act.exportZipTitle':
      'A folder of files to publish on a web host such as GitHub Pages or Netlify. Opens faster and suits large tours.',
    'act.saveCopy': 'Save a copy',
    'act.import': 'Import',
    'act.startAngle': 'Start angle',
    'act.startAngleTitle': 'Use the current view, zoom included, as this scene’s starting view',
    'act.north': 'North direction',
    'act.northTitle':
      'Mark the current direction as north, so the heading carries over between scenes',
    'act.moveFwd': 'Move earlier',
    'act.moveBack': 'Move later',
    'act.delScene': 'Delete scene',
    'act.confirmDel': 'Click again to confirm',
    'act.upImage': 'Upload image',
    'act.upAudio': 'Upload audio',
    'act.upPlan': 'Upload plan',
    'act.remove': 'Remove',
    'act.placeScene': 'Place this scene on the plan',
    'act.copyCode': 'Copy code',
    'act.vr': 'VR mode',
    'act.gyro': 'Gyroscope',
    'act.backEdit': 'Back to editor',
    'act.muteAria': 'Mute audio',
    'act.unmuteAria': 'Unmute audio',
    'act.planBtn': 'Floor plan',
    'act.close': 'Close',
    'act.delete': 'Delete',
    'act.delHs': 'Delete hotspot',
    'sec.scenes': 'Scenes',
    'sec.sceneSet': 'Scene settings',
    'sec.hotspots': 'Hotspots',
    'sec.view': 'Viewing options',
    'sec.logo': 'Logo',
    'hint.logo':
      'Upload a logo with a transparent background (PNG, SVG or WebP). It shows in a corner of the tour, over every scene, and you can drag it to any corner on the panorama.',
    'act.upLogo': 'Upload logo',
    'act.replaceLogo': 'Replace logo',
    'f.position': 'Position',
    'f.opacity': 'Opacity',
    'logo.tl': 'Top left',
    'logo.tr': 'Top right',
    'logo.bl': 'Bottom left',
    'logo.br': 'Bottom right',
    'logo.dragTitle': 'Drag the logo to any corner',
    'sec.nadir': 'Nadir patch',
    'sec.audio': 'Background music',
    'sec.plan': 'Floor plan',
    'sec.embed': 'Embed code',
    'opt.autorotate': 'Auto-rotate',
    'f.autoSpeed': 'Speed',
    'spd.slow': 'Slow',
    'spd.normal': 'Normal',
    'spd.fast': 'Fast',
    'hint.autoReduced': 'Off because your system asks for reduced motion.',
    'opt.tr': 'Transition between scenes',
    'tr.walk': 'Walk',
    'tr.fade': 'Fade',
    'tr.none': 'None',
    'opt.meta': 'Show capture date and location',
    'opt.click': 'Click anywhere to move',
    'hint.click':
      'In the tour, a click that misses every hotspot takes the link hotspot nearest its direction. That hotspot grows under the pointer first, so visitors see where they will go.',
    'opt.snap': 'Let visitors save the view as an image',
    'hint.snap':
      'The Save view as image button is always there in the editor and Preview; an exported tour shows it only while this is on. Images are saved as JPEG, 2400 px on the long side.',
    'act.noteOpen': 'Notes',
    'note.scene': 'Scene {i} of {n}',
    'act.snap': 'Save view as image',
    'snap.hs': 'Include hotspots',
    'snap.save': 'Save image',
    'msg.snapSaved': 'Saved “\u2068{name}\u2069”.',
    'msg.snapFail': 'The image could not be saved.',
    'nav.bar': 'Scene navigation',
    'nav.all': 'All scenes',
    'nav.gridAria': 'All scenes. You are on scene {i} of {n}',
    'nav.prev': 'Previous scene',
    'nav.next': 'Next scene',
    'nav.filterPh': 'Search names and notes',
    'nav.filterAria': 'Filter scenes by name or notes',
    'nav.none': 'No scene matches.',
    'nav.matches': '{n} of {t}',
    'smg.open': 'Manage scenes',
    'smg.openTitle': 'Order, select and delete scenes on a full screen (Ctrl+Shift+M)',
    'smg.selected': { zero: 'None selected', one: '1 selected', other: '{n} selected' },
    'smg.sort': 'Sort',
    'smg.sortTour': 'Tour order',
    'smg.nameAsc': 'Name: A to Z',
    'smg.nameDesc': 'Name: Z to A',
    'smg.dateAsc': 'Capture date: oldest first',
    'smg.dateDesc': 'Capture date: newest first',
    'smg.applyOrder': 'Use this order for the tour',
    'smg.ordered': 'The tour now follows this order.',
    'smg.density': 'Card size',
    'smg.large': 'Large',
    'smg.small': 'Small',
    'smg.list': 'List',
    'smg.selectAll': 'Select all',
    'smg.clear': 'Clear selection',
    'smg.bulk': 'Actions for the selected scenes',
    'smg.del': { one: 'Delete 1 scene', other: 'Delete {n} scenes' },
    'smg.delAsk': {
      one: 'Click again to delete 1 scene',
      other: 'Click again to delete {n} scenes',
    },
    'smg.delDone': { one: 'Deleted 1 scene.', other: 'Deleted {n} scenes.' },
    'smg.delLinks': {
      one: '1 link that led there was removed too.',
      other: '{n} links that led there were removed too.',
    },
    'smg.toStart': 'Move to start',
    'smg.toEnd': 'Move to end',
    'smg.hide': 'Hide from scene bar',
    'smg.show': 'Show in scene bar',
    'smg.hidden': 'Hidden',
    'smg.start': 'Start',
    'smg.links': 'Links out: {o}, links in: {i}',
    'smg.rename': 'Rename scene',
    'smg.keys':
      'Space selects a scene, Enter opens it, F2 renames it and Delete deletes the selection.',
    'smg.touch': 'Hold a card to select it, or hold it a moment and drag it to move it.',
    'act.fs': 'Full screen',
    'act.fsExit': 'Exit full screen',
    'nav.strip': 'Scenes',
    'nav.cell': '{n}. {name}',
    'nav.hideBar': 'Hide scenes',
    'nav.showBar': 'Show scenes',
    'opt.bar': 'Scene bar',
    'bar.thumbs': 'Thumbnails',
    'bar.names': 'Names',
    'bar.none': 'Hidden',
    'hint.bar':
      'In the tour and Preview. Names lists every scene by name up to 12 scenes, and previous and next beyond that. When hidden, visitors move only through hotspots and the floor plan.',
    'dest.title': 'Choose where this link goes',
    'dest.back': 'Add a link back in the chosen scene',
    'dest.change': 'Change destination',
    'dest.hasBack': 'It links back to this scene.',
    'dest.addBack': 'Add a link back',
    'msg.backAdded': 'Added a link back in “\u2068{name}\u2069”. Check where it sits.',
    'msg.backExists': '“\u2068{name}\u2069” already links back to this scene.',
    'act.goThere': 'Go there',
    'hint.meta':
      'Both are read from the camera data in each photo. An exported tour includes them only while this is on.',
    'opt.hd': 'Keep high-resolution panoramas (8192 px)',
    'hint.hd':
      'Applies to images added from now on. Each panorama wider than 4096 px keeps two copies: up to 8192 px for desktops, and 4096 px for phones and tablets. The folder export carries both; the HTML file carries the 4096 px copy only.',
    'msg.hdLeft':
      'The high-resolution copies were left out, since the file would be too large to import again; they stay in this browser.',
    'msg.exportedHd':
      'It carries the 4096 px copies only; the high-resolution ones are in the folder export.',
    'f.captured': 'Captured:',
    'f.imgInfo': 'Image information',
    'f.original': 'Original file',
    'f.stored': 'Stored copy',
    'f.hdCopy': 'High-resolution copy',
    'f.takenAt': 'Taken',
    'f.place': 'Location',
    'f.camera': 'Camera',
    'f.unknown': 'Unknown',
    'f.none': 'None',
    'f.px': '{w} × {h}',
    'f.mb': '{n} MB',
    'msg.lowRes': 'Low resolution: details may look soft when zoomed.',
    'act.replaceImg': 'Replace image',
    'act.replacing': 'Replacing…',
    'hint.replaceImg': 'Hotspots, start view and north stay as they are.',
    'msg.replaced':
      'Replaced the image of “\u2068{name}\u2069”. Check that the hotspots still sit in the right places.',
    'act.dlImg': 'Download image',
    'hint.dlImg': 'The original file isn’t kept: this downloads the best copy stored.',
    'msg.dlImg': 'Downloaded “\u2068{name}\u2069”.',
    'msg.unreplaced': 'The previous image of “\u2068{name}\u2069” is back.',
    'f.thumb': 'Scene thumbnail',
    'act.thumbView': 'Use the current view',
    'act.thumbReset': 'From the start view',
    'hint.thumbStart':
      'Taken from the start view without hotspots, and follows it when it changes. Shown in the scene list, the tour’s scene grid and the library.',
    'hint.thumbPinned': 'Pinned to a view you chose, so it stays when the start view changes.',
    'msg.thumbSet': 'Thumbnail updated.',
    'act.openMap': 'Open this location on a map',
    'act.planBig': 'Enlarge plan',
    'act.planSmall': 'Shrink plan',
    'act.zoomIn': 'Zoom in',
    'act.zoomOut': 'Zoom out',
    'hint.reorder': 'Drag a scene to reorder it; on a phone, hold it a moment first.',
    'hint.nadir': 'An image that covers the tripod at the bottom of the panorama.',
    'hint.audio': 'Starts playing after the visitor’s first tap. 8 MB maximum.',
    'hint.plan': 'Upload a floor plan, then place each scene on it.',
    'hint.clickPano': 'Click the panorama to place the hotspot.',
    'hint.dragHs': 'Drag the hotspot in the panorama to move it.',
    'hs.link': 'Link',
    'hs.info': 'Info',
    'hs.note': 'Text',
    'f.noteText': 'Text shown when pointed at',
    'f.notePhTxt': 'e.g. Structural crack, 3 mm wide',
    'act.hideNote': 'Hide text',
    'act.showNote': 'Show text',
    'msg.noteHidden': 'Text hidden. You’ll find it in the Texts screen.',
    'txt.open': 'Texts',
    'txt.title': 'Texts in this tour',
    'txt.count': { one: '1 text', other: '{n} texts' },
    'txt.hiddenN': { one: '1 hidden', other: '{n} hidden' },
    'txt.all': 'All',
    'txt.hidden': 'Hidden',
    'txt.showAll': 'Show all hidden',
    'txt.none': 'No texts yet. Press “Text”, then click the panorama to add one.',
    'txt.noneHidden': 'No hidden texts.',
    'txt.empty': 'Empty text',
    'txt.isHidden': 'Hidden',
    'txt.filter': 'Show',
    'txt.search': 'Search texts or scene names',
    'shape.arrow': 'Arrow',
    'shape.ring': 'Ring',
    'shape.dot': 'Dot',
    'shape.pin': 'Pin',
    'shape.star': 'Star',
    'shape.info': 'Info',
    'shape.none': 'Text only',
    'shape.txt': 'Text marker',
    'shape.spot': 'Floor spot',
    'shape.img': 'Icon',
    'act.upIcon': 'Upload your own icon',
    'msg.iconBig': 'The icon file is over 2 MB. Choose a smaller one.',
    'f.level': 'Level correction',
    'act.tiltCcw': 'Rotate anticlockwise',
    'act.tiltCw': 'Rotate clockwise',
    'act.reset': 'Reset',
    'hint.level':
      'Look at a vertical edge in the scene, such as a door frame or a column, and rotate until it runs parallel to the guide lines. Repeat after turning a quarter of the way round. Hotspots stay in place.',
    'sec.cover': 'Cover image',
    'hint.cover':
      'Shown behind the tour title on the start screen, and in the project library. Turn the scene to the view you want, then take it.',
    'act.coverSet': 'Use the current view',
    'msg.coverSet': 'The current view is now the cover image.',
    'f.labelPh': 'Press Enter to start a new line',
    'f.textSize': 'Text size',
    'f.labelBox': 'Dark background behind the text',
    'f.rotation': 'Arrow direction',
    'f.keepSize': 'Same size on screen when zooming',
    'f.labelPos': 'Label position',
    'lp.b': 'Below the icon',
    'lp.t': 'Above the icon',
    'lp.l': 'Left of the icon',
    'lp.r': 'Right of the icon',
    'f.labelHover': 'Show the label only on hover',
    'hint.labelHover':
      'Always shown in the editor. In the tour it appears under the pointer; on touch screens the first tap shows it and the second opens the hotspot.',
    'f.floor': 'Lie flat on the floor',
    'msg.floorClamp': 'Moved below the horizon: a hotspot lying on the floor can’t sit above it.',
    'f.wall': 'Flat on the wall',
    'msg.wallClamp': 'Moved the hotspot to stay on the wall band.',
    'act.copy': 'Copy',
    'act.copyTitle': 'Copy the hotspot to paste into another scene (Ctrl+C)',
    'act.dup': 'Duplicate',
    'act.dupTitle': 'Add a copy of the hotspot next to it (Ctrl+D)',
    'act.paste': 'Paste hotspot',
    'act.pasteTitle': 'Paste the copied hotspot where you are looking (Ctrl+V)',
    'msg.hsCopied':
      'Hotspot copied. Go to another scene and use “Paste hotspot” or Ctrl+V to place it where you are looking.',
    'lib.title': 'Project library',
    'lib.new': 'New project',
    'lib.open': 'Open',
    'lib.current': 'Open now',
    'lib.dup': 'Duplicate',
    'lib.empty': 'No projects yet.',
    'lib.scenes': { one: '1 scene', other: '{n} scenes' },
    'def.title': 'My virtual tour',
    'def.newProj': 'New project',
    'def.imported': 'Imported project',
    'def.untitled': 'Untitled',
    'def.copySuffix': ' (copy)',
    'view.start': 'Start tour',
    'view.loading': 'Loading…',
    'empty': 'Add a 360° panorama to start, or drag and drop images here.',
    'aria.loading': 'Loading',
    'aria.canvas': '360° panorama. Use the arrow keys to look around, and + or − to zoom.',
    'cmp.title': 'Click to face north',
    'cmp.aria': 'Compass: click to face north',
    'msg.quotaFull':
      'Browser storage is full, so your work was not saved. Use “Save a copy” now to download it before you close the page.',
    'msg.noAutosave':
      'Autosave isn’t working in this browser, possibly because of private browsing. Use “Save a copy” to download your work.',
    'msg.quotaWarn':
      '{p}% of this browser’s storage is in use. Save copies of the projects that matter to your device.',
    'msg.autosaveBack': 'Autosave is working again.',
    'iq.title': 'Adding images {i} of {n}',
    'iq.finished': { one: 'Added 1 image.', other: 'Added {n} images.' },
    'iq.wait': 'Waiting',
    'iq.read': 'Reading…',
    'iq.scale': 'Preparing copies…',
    'iq.done': 'Added',
    'iq.fail': 'Couldn’t read this file',
    'iq.cancel': 'Stop',
    'iq.close': 'Close',
    'iq.stopped': { one: 'Stopped after 1 image.', other: 'Stopped after {n} images.' },
    'iq.dup': 'This image is already in scene “{name}”.',
    'iq.dupMaybe': 'This may duplicate scene “{name}”.',
    'iq.skip': 'Skip',
    'iq.addAnyway': 'Add anyway',
    'iq.skipAll': 'Skip all duplicates',
    'iq.flat': 'This isn’t a 360° panorama (ratio {r}).',
    'iq.asFlat': 'Show as a flat photo',
    'iq.stretch': 'Stretch to fill the panorama',
    'drop.here': 'Drop images here to add them as scenes',
    'msg.imgFail': 'The image could not be read.',
    'msg.sceneFail': 'This scene could not be loaded.',
    'msg.startSaved': 'Start angle saved for this scene.',
    'msg.needTwoScenes': 'Add a second scene before creating a link hotspot.',
    'msg.needOneScene': 'Add at least one scene before exporting.',
    'msg.preparing': 'Preparing the file…',
    'msg.exported': 'Tour downloaded as a single file ({mb} MB).',
    'msg.exportBig':
      'The file would be about {mb} MB. A single file this large loads slowly and can crash the page on phones, so “Export as folder (ZIP)” suits it better. Click “Export HTML” again to go ahead anyway.',
    'msg.zipProgress': 'Packing the folder… {p}%',
    'msg.zipDone':
      'Tour downloaded as a ZIP folder ({mb} MB). Unzip it and upload the folder to a web host; it doesn’t open straight from disk.',
    'msg.zipLimit':
      'This tour is too large for one ZIP file: it would pass 4 GB. Split it into two projects.',
    'view.fileProto':
      'This tour is a folder of files and doesn’t work when opened straight from disk, because browsers block panoramas loaded from local files. Upload the folder as it is to a web host such as GitHub Pages or Netlify, or run a local server inside it with python3 -m http.server and open http://localhost:8000',
    'zip.readme':
      'Tajwal 360 virtual tour\n\nOpen index.html from a web server, not straight from disk: browsers block panoramas loaded from local files.\n\nTo publish, upload this folder as it is to any static web host, such as GitHub Pages, Netlify or Cloudflare Pages. Keep the folder structure.\n\nTo preview on this computer, open a terminal in this folder and run\n    python3 -m http.server 8000\nthen open http://localhost:8000 in a browser.',
    'msg.exportFail':
      'Export failed. Open the site over https (GitHub Pages, for example) or from a local server. Export doesn’t work when the page is opened straight from disk.',
    'msg.northSet': 'North set for this scene. The compass now shows in the corner.',
    'msg.nothingToSave': 'There’s nothing to save yet.',
    'msg.preparingProj': 'Preparing the project file…',
    'msg.projSaved': 'Project file downloaded. Keep it as a backup.',
    'msg.projSaveFail': 'The project file could not be prepared.',
    'msg.importing': 'Importing…',
    'msg.imported': 'Project added to the library and opened.',
    'msg.newerFile':
      'This file was made with a newer version of the app. Reload the page and try again.',
    'msg.badFile': 'This project file is invalid or has no scenes.',
    'msg.openFail': 'The project could not be opened.',
    'msg.openFailStore': 'The project could not be read from storage.',
    'msg.duplicated': 'Project duplicated.',
    'msg.projFileSaved': 'Project file downloaded.',
    'msg.projExpFail': 'A copy of this project could not be saved.',
    'msg.gyroDenied': 'Permission denied',
    'msg.gyroNA': 'Sensor unavailable',
    'msg.vrFail': 'VR mode could not be started.',
    'msg.remind':
      'Your work is only stored in this browser. Use “Save a copy” to keep a copy on your device.',
    'msg.notPersisted':
      'Note: this browser may clear the projects stored in it, and Safari does after 7 days of use without opening this site. Use “Save a copy” to keep the project file on your device.',
    'msg.planSet': 'Scene placed on the plan.',
    'msg.planFirst': 'Upload a floor plan first.',
    'msg.planClick': 'Click the plan to place this scene. Zoom and pan first for a precise spot.',
    'msg.audioBig': 'The audio file is over 8 MB. Choose a smaller one.',
    'msg.audioAdded': 'Music added.',
    'f.sceneAudio': 'Scene audio',
    'hint.sceneAudio':
      'Plays when the visitor enters this scene and stops when they leave; the background music is lowered meanwhile. 8 MB maximum.',
    'f.loop': 'Loop',
    'f.delay': 'Delay before playing',
    'f.sec': '{n} s',
    'act.listen': 'Listen',
    'act.stop': 'Stop',
    'msg.sceneAudioAdded': 'Scene audio added.',
    'msg.logoAdded': 'Logo added. Drag it on the panorama to the corner you want.',
    'msg.logoOpaque':
      'Logo added, but its background isn’t transparent, so it will show as a rectangle. A PNG with a transparent background looks cleaner.',
    'msg.logoBig': 'The logo file is over 5 MB. Choose a smaller one.',
    'msg.urlFirst': 'Enter the tour URL first.',
    'msg.badUrl': 'Enter a full URL that starts with https:// or http://',
    'msg.copied': 'Embed code copied.',
    'msg.noStorage':
      'Browser storage isn’t available, possibly because of private browsing. Your work won’t be saved automatically, so use “Save a copy” regularly.',
  },
};
// An exported tour carries the language its author used; the editor remembers its own.
let LANG = (EMBED && EMBED.lang) || lsGet('vrt.lang') || 'ar';
if (!I18N[LANG]) LANG = 'ar';
const isRTL = () => LANG == 'ar';
// Looks up a string and fills its {placeholders} from o. When the entry is a set of plural
// forms, o.n picks the form through Intl.PluralRules, which knows Arabic's six categories.
const t = (k, o) => {
  let s = I18N[LANG][k] ?? I18N.ar[k] ?? k;
  if (typeof s == 'object') s = s[new Intl.PluralRules(LANG).select(o?.n ?? 0)] ?? s.other;
  return o ? s.replace(/\{(\w+)\}/g, (m, p) => (p in o ? o[p] : m)) : s;
};
// Replaces an element's own text and leaves child elements (the icon <svg>) alone.
function setText(e, s) {
  const n = [...e.childNodes].filter(c => c.nodeType == 3);
  if (!n.length) {
    e.appendChild(document.createTextNode(s));
    return;
  }
  n[0].data = s;
  for (let i = 1; i < n.length; i++) n[i].data = '';
}
const I18N_ATTRS = [
  ['title', 'data-i18n-title'],
  ['placeholder', 'data-i18n-placeholder'],
  ['aria-label', 'data-i18n-aria'],
  ['alt', 'data-i18n-alt'],
];
function applyI18N() {
  document.querySelectorAll('[data-i18n]').forEach(e => setText(e, t(e.getAttribute('data-i18n'))));
  for (const [a, d] of I18N_ATTRS)
    document.querySelectorAll('[' + d + ']').forEach(e => e.setAttribute(a, t(e.getAttribute(d))));
}
function setLang(l) {
  if (!I18N[l] || l == LANG) return;
  LANG = l;
  lsSet('vrt.lang', l);
  document.documentElement.lang = l;
  document.documentElement.dir = isRTL() ? 'rtl' : 'ltr';
  applyI18N();
  if (!$('sgm').hidden) $('sgt').textContent = t(gridPick ? 'dest.title' : 'nav.all');
  delConfirm = 0;
  syncToggles();
  glCanvas.setAttribute('aria-label', t('aria.canvas'));
  ui();
  if (!$('libm').hidden) renderLibrary();
  iq?.rows.forEach(r => r.el.isConnected && iqPaint(r));
  iqHead();
}
const THEMES = ['auto', 'light', 'dark'];
let THEME = lsGet('vrt.theme');
if (THEMES.indexOf(THEME) < 0) THEME = 'auto';
// boot.js has already applied the stored value; this keeps it in step afterwards.
function setTheme(v) {
  THEME = v;
  lsSet('vrt.theme', v);
  const H = document.documentElement;
  if (v == 'auto') H.removeAttribute('data-theme');
  else H.setAttribute('data-theme', v);
  syncToggles();
}
function syncToggles() {
  const b = $('theme');
  if (!b) return;
  const l = t('theme.' + THEME);
  b.title = l;
  b.setAttribute('aria-label', l);
  $('themei').setAttribute(
    'href',
    THEME == 'light' ? '#i-sun' : THEME == 'dark' ? '#i-moon' : '#i-auto'
  );
  const g = $('lang'),
    o = isRTL() ? 'en' : 'ar',
    gl = t('lang.to.' + o);
  g.title = gl;
  g.setAttribute('aria-label', gl);
  $('langt').textContent = o == 'en' ? 'EN' : 'ع';
}
document.documentElement.lang = LANG;
document.documentElement.dir = isRTL() ? 'rtl' : 'ltr';
// In an exported tour the script runs once the whole file has arrived, so the loading note
// shown during the download can go.
$('xload')?.remove();
if (EMBED) $('tgs').hidden = true;
else {
  $('theme').onclick = () => setTheme(THEMES[(THEMES.indexOf(THEME) + 1) % THEMES.length]);
  $('lang').onclick = () => setLang(isRTL() ? 'en' : 'ar');
}
applyI18N();
syncToggles();
// Status toasts. Defined early because the storage layer calls it on failure.
// toast(text, ms) or toast(text, { ms, action: { label, fn }, key }). Up to TOAST_MAX stack,
// the newest at the bottom; each closes after ms, by its close button, or by its action, and
// toast('') closes them all. A toast with a key is updated in place by the next one with that
// key, so a long task's progress stays one message, and the same text again restarts its
// toast rather than stacking a copy. The timers pause while the pointer is over the stack or
// focus is in it. Screen readers hear the text alone, once per toast, from the live region
// #msgs: the stack itself isn't live, so the buttons aren't read out with every message.
const TOAST_MAX = 3,
  TOAST_MS = 5200,
  TOAST_ACT_MS = 10000;
let toasts = [],
  toastHover = false,
  toastFocus = false;
function toast(text, o) {
  if (!o || typeof o != 'object') o = { ms: o };
  const box = $('msg');
  if (!box) return;
  if (!text) {
    toasts.slice().forEach(x => dropToast(x));
    return;
  }
  let x = toasts.find(x => (o.key ? x.key == o.key : !x.act && !o.action && x.text == text));
  if (x) toasts.splice(toasts.indexOf(x), 1);
  else {
    x = { el: document.createElement('div') };
    x.el.className = 'tst';
    x.el.innerHTML = `<span class="tsm"></span><button type="button" class="tsx" data-i18n-aria="act.dismiss" aria-label="${esc(t('act.dismiss'))}"><svg class="ic"><use href="#i-close"/></svg></button>`;
    // A click has no detail when it comes from the keyboard.
    x.el.querySelector('.tsx').onclick = e => dropToast(x, !e.detail);
    x.el.onkeydown = e => {
      if (e.key != 'Escape') return;
      e.stopPropagation();
      dropToast(x, true);
    };
  }
  toasts.push(x);
  // Moving or rebuilding a toast would drop the focus inside it, so it is put back.
  const had = x.el.contains(document.activeElement);
  if (box.lastChild !== x.el) box.appendChild(x.el);
  x.key = o.key;
  x.text = text;
  x.el.querySelector('.tsm').textContent = text;
  x.el.querySelector('.tsa')?.remove();
  x.act = o.action;
  if (x.act) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tsa';
    b.textContent = x.act.label;
    b.onclick = e => {
      dropToast(x, !e.detail);
      x.act.fn();
    };
    x.el.insertBefore(b, x.el.lastChild);
  }
  if (had && !x.el.contains(document.activeElement)) x.el.querySelector('.tsa, .tsx').focus();
  // A fresh node in the live region is read; the one it replaces, removed, is not.
  x.sr?.remove();
  x.sr = document.createElement('span');
  x.sr.textContent = text + ' ';
  $('msgs').appendChild(x.sr);
  x.left = o.ms || (x.act ? TOAST_ACT_MS : TOAST_MS);
  toastRun(x);
  // Too many: the oldest goes first, unless it still offers to undo something.
  while (toasts.length > TOAST_MAX) dropToast(toasts.slice(0, -1).find(y => !y.act) || toasts[0]);
}
function toastRun(x) {
  clearTimeout(x.timer);
  x.at = 0;
  if (toastHover || toastFocus) return;
  x.at = Date.now();
  x.timer = setTimeout(() => dropToast(x), x.left);
}
function holdToasts() {
  const on = toastHover || toastFocus;
  for (const x of toasts) {
    if (!on) {
      if (!x.at) toastRun(x);
    } else if (x.at) {
      clearTimeout(x.timer);
      // Read in full by then, but still worth a moment once the pointer leaves.
      x.left = Math.max(1500, x.left - (Date.now() - x.at));
      x.at = 0;
    }
  }
}
// Closes toast x. Closed from the keyboard, focus moves to the next toast so the stack can be
// gone through; otherwise it leaves the stack, which nothing would report once the element is
// gone. With the last toast gone, the pointer is no longer over anything to hold.
function dropToast(x, kbd) {
  const i = toasts.indexOf(x);
  if (i < 0) return;
  clearTimeout(x.timer);
  toasts.splice(i, 1);
  const had = x.el.contains(document.activeElement),
    n = toasts[Math.min(i, toasts.length - 1)];
  x.el.remove();
  x.sr.remove();
  if (had && kbd && n) n.el.querySelector('.tsa, .tsx').focus();
  else if (had || !toasts.length) {
    toastFocus = false;
    if (!toasts.length) toastHover = false;
    holdToasts();
  }
}
// The default zoom, as the camera's vertical field of view in degrees; zoom runs from 40 to 95.
const FOV0 = 75,
  FOV_MIN = 40,
  FOV_MAX = 95;
let project = EMBED || { title: t('def.title'), scenes: [] },
  scenes = project.scenes,
  current = -1,
  selId = null,
  placing = null,
  mode = EMBED ? 'view' : 'edit',
  yaw = 0,
  pitch = 0,
  fov = FOV0,
  drag = null,
  hovered = null,
  gazeTarget = null,
  gazeTime = 0,
  lastFrame = 0,
  saveTimer;
const SCHEMA = 1;
const openDb = () =>
  new Promise((r, j) => {
    const q = indexedDB.open('vrtour', 1);
    q.onupgradeneeded = () => {
      if (!q.result.objectStoreNames.contains('k')) q.result.createObjectStore('k');
    };
    q.onsuccess = () => r(q.result);
    q.onerror = () => j(q.error || new Error('idb'));
  });
// Rejects on failure so the caller can tell the user. Resolving on error would let a
// full disk throw work away without a word.
const dbOp = (m, k, v) =>
  openDb().then(
    d =>
      new Promise((res, rej) => {
        let tx;
        try {
          tx = d.transaction('k', m == 'get' ? 'readonly' : 'readwrite');
        } catch (e) {
          return rej(e);
        }
        const o = tx.objectStore('k'),
          q = m == 'get' ? o.get(k) : m == 'put' ? o.put(v, k) : o.delete(k);
        q.onsuccess = () => res(q.result);
        q.onerror = ev => {
          ev.preventDefault && ev.preventDefault();
          rej(q.error || tx.error || new Error('db:' + m));
        };
        tx.onabort = () => rej(tx.error || new Error('db-abort:' + m));
      })
  );
// Images: blob: URLs in memory, binary Blobs on disk (no base64 33% overhead).
function dataToBlob(u) {
  const i = u.indexOf(','),
    h = u.slice(0, i),
    type = h.slice(5).split(';')[0] || 'application/octet-stream';
  // An imported SVG logo can be a URL-encoded data: URL rather than base64.
  if (!/;base64$/i.test(h)) return new Blob([decodeURIComponent(u.slice(i + 1))], { type });
  const bin = atob(u.slice(i + 1)),
    n = bin.length,
    a = new Uint8Array(n);
  for (let x = 0; x < n; x++) a[x] = bin.charCodeAt(x);
  return new Blob([a], { type });
}
const toDataURL = b =>
  new Promise((res, rej) => {
    const f = new FileReader();
    f.onload = () => res(f.result);
    f.onerror = () => rej(f.error);
    f.readAsDataURL(b);
  });
const canvasBlob = (canvas, type, quality) => new Promise(r => canvas.toBlob(r, type, quality));
const objURL = b => URL.createObjectURL(b);
const freeURL = u => {
  if (typeof u == 'string' && u.startsWith('blob:')) URL.revokeObjectURL(u);
};
// URLs of scene images released by a replace or a thumbnail made again. Undo may bring back a
// scene that still names one, and only then is a new URL made for its Blob.
const releasedURLs = new Set(),
  release = u => {
    if (typeof u != 'string' || !u.startsWith('blob:')) return;
    freeURL(u);
    releasedURLs.add(u);
  },
  liveURL = (u, b) => (b && (!u || releasedURLs.has(u)) ? objURL(b) : u);

let library = [],
  projectId = null,
  dirtyScenes = new Set(),
  storedSceneIds = new Set(),
  storedSnd = new Map(), // scene id → the clip Blob in storage
  hdGone = new Set(), // scenes whose high-resolution master went with a replaced image
  storedSq = new Map(), // scene id → the square thumbnail Blob in storage
  audioDirty = false,
  planDirty = false,
  coverDirty = false,
  saveBroken = false,
  editCount = 0,
  quotaWarned = false;
const save = () => {
  if (EMBED || !projectId) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 400);
  snapshot();
  editCount++;
};
// decode() can stall indefinitely when the page is not compositing, which would leave
// the loading bar up for good. Wait for load, which is reliable, then cap decode.
// Thumbnails only draw the image to a canvas, so they skip decode() altogether.
const DECODE_TIMEOUT_MS = 6000;
const decodeImg = im =>
  new Promise(res => {
    const k = setTimeout(() => res(im), DECODE_TIMEOUT_MS),
      fin = () => {
        clearTimeout(k);
        res(im);
      };
    (im.decode ? im.decode() : Promise.resolve()).then(fin, fin);
  });
function loadImg(src, decode = true) {
  return new Promise((res, rej) => {
    const im = new Image();
    let started = false;
    const ready = () => {
      if (started) return;
      started = true;
      res(decode ? decodeImg(im) : im);
    };
    im.onload = ready;
    im.onerror = () => rej(new Error('image'));
    im.src = src;
    if (im.complete && im.naturalWidth) ready();
  });
}
const makeTexture = im => {
  const tex = new THREE.Texture(im);
  tex.encoding = THREE.sRGBEncoding;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
};
// A panorama takes width × height × 4 bytes of GPU memory, 32 MB at 4096 × 2048, and Safari
// on iOS reloads a page that holds much more than about 600 MB. Only the scenes most recently
// shown or preloaded stay resident, within a budget of pixels: eight 4096 panoramas, or four
// on a touch device. An 8192 panorama counts as four. Older ones are released and decoded
// again if revisited.
const TOUCH = navigator.maxTouchPoints > 0,
  PANO_PX = 4096 * 2048,
  TEX_BUDGET = (TOUCH ? 4 : 8) * PANO_PX;
let texOrder = [], // scene ids, least recently used first
  walkTarget = null;
const texLoads = {};
// A scene added with high resolution on has an 8192 copy (hd) beside its 4096 one (img).
// Desktops whose GPU takes an 8192 texture show it; phones and tablets never decode it.
const useHD = () => !TOUCH && renderer.capabilities.maxTextureSize >= 8192,
  sceneSrc = s => (s.hd && useHD() ? s.hd : s.img);
const texPx = k => {
  const im = textures[k]?.image;
  return im ? (im.naturalWidth || im.width) * (im.naturalHeight || im.height) : 0;
};
// What a scene costs in the budget: its texture if loaded, else the most it can take.
const sceneCost = s => texPx(s.id) || (s.hd && useHD() ? 4 : 1) * PANO_PX;
// Marks a scene's texture as just used, then releases the oldest ones over the budget. The
// current scene, a walk in progress and anything on screen are never released.
function useTexture(id) {
  texOrder = texOrder.filter(x => x != id);
  texOrder.push(id);
  let used = texOrder.reduce((n, k) => n + texPx(k), 0);
  for (let i = 0; used > TEX_BUDGET && i < texOrder.length; ) {
    const k = texOrder[i],
      tex = textures[k];
    if (
      k == id ||
      k == scenes[current]?.id ||
      k == walkTarget ||
      tex === sphereMat.map ||
      tex === fadeMesh.material.map
    ) {
      i++;
      continue;
    }
    used -= texPx(k);
    texOrder.splice(i, 1);
    tex?.dispose();
    delete textures[k];
  }
}
// Decoding holds a whole bitmap in memory, 32 MB at 4096 and 128 MB at 8192, so decodes take
// turns: one at a time on a touch device, two elsewhere. Only the decode waits its turn, not
// the download, so a slow file doesn't hold up the others. A scene the visitor is waiting
// for (urgent) goes to the front of the queue, ahead of preloads.
const DECODES = TOUCH ? 1 : 2,
  decodeQueue = [],
  urgentIds = new Set();
let decoding = 0;
const decodeTurn = id =>
  new Promise(r => {
    if (decoding < DECODES) {
      decoding++;
      r();
    } else decodeQueue[urgentIds.has(id) ? 'unshift' : 'push']({ id, r });
  });
function decodeDone() {
  const n = decodeQueue.shift();
  if (n) n.r();
  else decoding--;
}
// One decode per scene, however many callers ask for it at once.
function loadTexture(s, urgent) {
  if (textures[s.id]) {
    useTexture(s.id);
    return Promise.resolve(textures[s.id]);
  }
  if (urgent) {
    urgentIds.add(s.id);
    // Already queued as a preload: move it up.
    const i = decodeQueue.findIndex(x => x.id == s.id);
    if (i > 0) decodeQueue.unshift(...decodeQueue.splice(i, 1));
  }
  if (!texLoads[s.id]) {
    const p = loadImg(sceneSrc(s), false)
      .then(im =>
        decodeTurn(s.id)
          .then(() => decodeImg(im))
          .finally(decodeDone)
      )
      .then(im => {
        // Another project was opened meanwhile; a duplicate shares scene ids.
        if (texLoads[s.id] !== p) throw new Error('stale');
        textures[s.id] = makeTexture(im);
        useTexture(s.id);
        return textures[s.id];
      })
      .finally(() => {
        if (texLoads[s.id] === p) {
          delete texLoads[s.id];
          urgentIds.delete(s.id);
        }
      });
    texLoads[s.id] = p;
  }
  return texLoads[s.id];
}
function dropTexture(id) {
  if (sphereMat.map == textures[id]) sphereMat.map = null;
  textures[id]?.dispose();
  delete textures[id];
  texOrder = texOrder.filter(x => x != id);
}
async function libraryThumb(src) {
  try {
    const im = await loadImg(src, false);
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 160;
    // Cropped to fill: a 2:1 panorama fits as it is, a 16:9 cover loses a strip top and bottom.
    const w = im.naturalWidth,
      h = im.naturalHeight,
      k = Math.min(w / 320, h / 160);
    c.getContext('2d').drawImage(
      im,
      (w - 320 * k) / 2,
      (h - 160 * k) / 2,
      320 * k,
      160 * k,
      0,
      0,
      320,
      160
    );
    return c.toDataURL('image/jpeg', 0.7);
  } catch (e) {
    return null;
  }
}
// A scene clip's name and options, without its bytes.
const sndOpts = ({ src, blob, ...o }) => o;
// Project document without image bytes, so autosave stays a few KB per write.
function toDoc(Q) {
  const d = {
    ...Q,
    v: SCHEMA,
    // hd: 1 and sq: 1 record that the scene has a high-resolution master and a square
    // thumbnail under their own keys.
    scenes: (Q.scenes || []).map(({ img, blob, hd, hdBlob, sq, sqBlob, ...r }) => {
      // The scene's clip is stored under its own key too; the document keeps its options.
      if (r.snd) r.snd = sndOpts(r.snd);
      // What the thumbnail was made for, so one saved just before a change is made again.
      if (sqBlob) r.sq = sqMade.get(sqBlob)?.key || 1;
      return hdBlob ? { ...r, hd: 1 } : r;
    }),
  };
  if (Q.audio) d.audio = { name: Q.audio.name, vol: Q.audio.vol };
  else delete d.audio;
  // The plan image is stored on its own; the document only records that there is one.
  if (Q.plan) d.plan = {};
  // So is the cover; its time tells the library when to redraw the project's thumbnail.
  if (Q.cover) d.cover = { t: Q.cover.t };
  return d;
}
function saveFailed(e) {
  saveBroken = true;
  const q =
    e &&
    (e.name == 'QuotaExceededError' ||
      e.name == 'NotEnoughSpace' ||
      /quota|space/i.test(e.message || ''));
  toast(t(q ? 'msg.quotaFull' : 'msg.noAutosave'), 12000);
}
async function flush() {
  clearTimeout(saveTimer);
  if (EMBED || !projectId) return;
  const id = projectId,
    Q = project,
    gone = hdGone;
  try {
    for (const sid of [...dirtyScenes]) {
      // The images and marks are taken before the writes: a replace undone while they run
      // marks the scene again, and the next save writes what it put back.
      const s = Q.scenes.find(x => x.id == sid),
        b = s?.blob,
        hb = s?.hdBlob,
        drop = !!s && !hb && gone.has(sid);
      dirtyScenes.delete(sid);
      gone.delete(sid);
      try {
        if (b) await dbOp('put', 'b:' + id + ':' + sid, b);
        if (hb) await dbOp('put', 'h:' + id + ':' + sid, hb);
        else if (drop) await dbOp('del', 'h:' + id + ':' + sid).catch(() => {});
      } catch (x) {
        dirtyScenes.add(sid);
        if (drop) gone.add(sid);
        throw x;
      }
    }
    // Taken now rather than cleared after the write: opening another project during the
    // await sets the flags for that project, and clearing them afterwards would lose them.
    const audio = audioDirty,
      plan = planDirty,
      cover = coverDirty;
    audioDirty = planDirty = coverDirty = false;
    try {
      if (audio) {
        if (Q.audio && Q.audio.blob) await dbOp('put', 'a:' + id, Q.audio.blob);
        else await dbOp('del', 'a:' + id).catch(() => {});
      }
      if (plan) {
        if (Q.plan && Q.plan.blob) await dbOp('put', 'pl:' + id, Q.plan.blob);
        else await dbOp('del', 'pl:' + id).catch(() => {});
      }
      if (cover) {
        if (Q.cover && Q.cover.blob) await dbOp('put', 'cv:' + id, Q.cover.blob);
        else await dbOp('del', 'cv:' + id).catch(() => {});
      }
    } catch (x) {
      // Not written: try again on the next save, if this is still the open project.
      if (id == projectId) {
        if (audio) audioDirty = true;
        if (plan) planDirty = true;
        if (cover) coverDirty = true;
      }
      throw x;
    }
    // Scene clips are written when they differ from what storage holds, which also covers
    // a clip that undo or redo brings back.
    const held = storedSnd;
    for (const s of Q.scenes) {
      const b = s.snd?.blob || null;
      if (b === (held.get(s.id) || null)) continue;
      if (b) await dbOp('put', 'sa:' + id + ':' + s.id, b);
      else await dbOp('del', 'sa:' + id + ':' + s.id).catch(() => {});
      b ? held.set(s.id, b) : held.delete(s.id);
    }
    // So are the square thumbnails.
    const sqs = storedSq;
    for (const s of Q.scenes) {
      const b = s.sqBlob || null;
      if (b === (sqs.get(s.id) || null)) continue;
      if (b) await dbOp('put', 't:' + id + ':' + s.id, b);
      else await dbOp('del', 't:' + id + ':' + s.id).catch(() => {});
      b ? sqs.set(s.id, b) : sqs.delete(s.id);
    }
    await dbOp('put', 'p:' + id, toDoc(Q));
    const live = new Set(Q.scenes.map(s => s.id));
    for (const [sid] of held)
      if (!live.has(sid)) {
        await dbOp('del', 'sa:' + id + ':' + sid).catch(() => {});
        held.delete(sid);
      }
    for (const [sid] of sqs)
      if (!live.has(sid)) {
        await dbOp('del', 't:' + id + ':' + sid).catch(() => {});
        sqs.delete(sid);
      }
    for (const sid of storedSceneIds)
      if (!live.has(sid)) {
        await dbOp('del', 'b:' + id + ':' + sid).catch(() => {});
        await dbOp('del', 'h:' + id + ':' + sid).catch(() => {});
      }
    storedSceneIds = live;
    let e = library.find(x => x.id == id);
    if (!e) {
      e = { id };
      library.push(e);
    }
    e.title = Q.title || t('def.untitled');
    e.n = Q.scenes.length;
    e.t = Date.now();
    // The library shows the cover, or else the first scene's square thumbnail, or its 2:1 one.
    // A new image or thumbnail in that scene changes its size, or the end of its th.
    const f = Q.scenes[0],
      thid = Q.cover
        ? 'cv' + Q.cover.t
        : f && f.id + ':' + (f.sqBlob ? 'sq' + f.sqBlob.size : (f.th || '').slice(-24));
    if (!f) {
      e.th = null;
      e.thid = null;
    } else if (e.thid != thid) {
      e.thid = thid;
      e.th = Q.cover
        ? await libraryThumb(Q.cover.img)
        : (f.sq && (await libraryThumb(f.sq))) || f.th || (await libraryThumb(f.img));
    }
    await dbOp('put', 'idx', library);
    await dbOp('put', 'last', id);
    if (saveBroken) {
      saveBroken = false;
      toast(t('msg.autosaveBack'));
    }
    quotaWatch();
    remind();
  } catch (x) {
    saveFailed(x);
  }
}
// Warn before the quota fills rather than at the moment a write fails.
async function quotaWatch() {
  if (quotaWarned || !navigator.storage?.estimate) return;
  try {
    const { usage, quota } = await navigator.storage.estimate();
    if (quota && usage / quota > 0.8) {
      quotaWarned = true;
      toast(t('msg.quotaWarn', { p: Math.round((usage / quota) * 100) }), 10000);
    }
  } catch (e) {}
}
// What loadProject() moved out of a legacy document and still has to write to storage.
// It is kept beside the document rather than in the dirty flags, because opening a project
// resets those flags, and a migration lost that way would drop the images on the next save.
const migrated = new WeakMap();
// Marks what a freshly loaded project still needs written, and starts tracking it.
function applyMigration(d) {
  const m = migrated.get(d);
  dirtyScenes = new Set(m?.scenes);
  hdGone = new Set();
  audioDirty = !!m?.audio;
  planDirty = !!m?.plan;
  coverDirty = false;
}
// Load a project and rehydrate its images as blob: URLs.
// Projects stored in the pre-Blob format are migrated on read.
async function loadProject(id) {
  const doc = await dbOp('get', 'p:' + id);
  if (!doc) return null;
  const m = { scenes: [], audio: false, plan: false };
  migrated.set(doc, m);
  doc.scenes = Array.isArray(doc.scenes) ? doc.scenes : [];
  for (const s of doc.scenes) {
    if (typeof s.img == 'string' && s.img.startsWith('data:')) {
      // legacy inline data: URL
      try {
        s.blob = dataToBlob(s.img);
        s.img = objURL(s.blob);
        m.scenes.push(s.id);
      } catch (e) {
        s.blob = null;
        s.img = '';
      }
    } else {
      const b = await dbOp('get', 'b:' + id + ':' + s.id).catch(() => null);
      if (b instanceof Blob) {
        s.blob = b;
        s.img = objURL(b);
      } else {
        s.blob = null;
        s.img = '';
      }
    }
    if (s.hd) {
      const b = s.img && (await dbOp('get', 'h:' + id + ':' + s.id).catch(() => null));
      if (b instanceof Blob) {
        s.hdBlob = b;
        s.hd = objURL(b);
      } else delete s.hd;
    }
    if (s.snd) {
      const b = s.img && (await dbOp('get', 'sa:' + id + ':' + s.id).catch(() => null));
      if (b instanceof Blob) s.snd = { ...s.snd, src: objURL(b), blob: b };
      else delete s.snd;
    }
    if (s.sq) {
      const b = s.img && (await dbOp('get', 't:' + id + ':' + s.id).catch(() => null));
      if (b instanceof Blob) {
        s.sqBlob = b;
        // Made for the view it records, or (sq: 1) for the scene as it was saved.
        sqMade.set(b, { img: s.blob, key: typeof s.sq == 'string' ? s.sq : sqKey(s) });
        s.sq = objURL(b);
      } else delete s.sq; // made again while the editor is idle
    }
    if (!Array.isArray(s.hs)) s.hs = [];
  }
  doc.scenes = doc.scenes.filter(s => s.img);
  if (doc.audio) {
    if (typeof doc.audio.src == 'string' && doc.audio.src.startsWith('data:')) {
      try {
        doc.audio.blob = dataToBlob(doc.audio.src);
        doc.audio.src = objURL(doc.audio.blob);
        m.audio = true;
      } catch (e) {
        delete doc.audio;
      }
    } else {
      const b = await dbOp('get', 'a:' + id).catch(() => null);
      if (b instanceof Blob) {
        doc.audio.blob = b;
        doc.audio.src = objURL(b);
      } else delete doc.audio;
    }
  }
  // Plans used to sit in the document as a data: URL, rewritten on every autosave.
  if (doc.plan) {
    if (isDataImage(doc.plan.img)) {
      try {
        doc.plan = { blob: dataToBlob(doc.plan.img) };
        doc.plan.img = objURL(doc.plan.blob);
        m.plan = true;
      } catch (e) {
        delete doc.plan;
      }
    } else {
      const b = await dbOp('get', 'pl:' + id).catch(() => null);
      if (b instanceof Blob) doc.plan = { img: objURL(b), blob: b };
      else delete doc.plan;
    }
  }
  if (doc.cover) {
    const b = await dbOp('get', 'cv:' + id).catch(() => null);
    if (b instanceof Blob) doc.cover = { img: objURL(b), blob: b, t: num(doc.cover.t, 0) };
    else delete doc.cover;
  }
  return doc;
}
function revokeProject(Q) {
  (Q?.scenes || []).forEach(s => {
    freeURL(s.img);
    freeURL(s.hd);
    freeURL(s.sq);
    freeURL(s.snd?.src);
  });
  freeURL(Q?.audio?.src);
  freeURL(Q?.plan?.img);
  freeURL(Q?.cover?.img);
}
// ───────────── renderer ─────────────
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local');
const glCanvas = renderer.domElement;
$('stage').prepend(glCanvas);
const scene3d = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(75, 1, 0.1, 2000);
camera.rotation.order = 'YXZ';
scene3d.add(camera);
// world turns the scene to its start angle; level, inside it, holds the scene's level
// correction. The panorama and its hotspots both sit in level, so straightening a tilted
// photo carries the hotspots with it and they stay on what they point at.
const world = new THREE.Group(),
  level = new THREE.Group();
scene3d.add(world);
world.add(level);
const sphereGeo = new THREE.SphereGeometry(SPHERE_R, 64, 40);
sphereGeo.scale(-1, 1, 1);
const sphereMat = new THREE.MeshBasicMaterial(),
  sphere = new THREE.Mesh(sphereGeo, sphereMat);
level.add(sphere);
const hotspotGroup = new THREE.Group();
level.add(hotspotGroup);
const UP = new THREE.Vector3(0, 1, 0),
  NO_TILT = [0, 0, 0, 1],
  // The rotation from the panorama's own frame to the scene.
  sceneQuat = (q = new THREE.Quaternion()) =>
    q.setFromAxisAngle(UP, world.rotation.y).multiply(level.quaternion);
const sphereToVec = (u, v, r) => {
  const phi = 2 * PI * u,
    theta = PI * v;
  return new THREE.Vector3(
    Math.cos(phi) * Math.sin(theta),
    Math.cos(theta),
    Math.sin(phi) * Math.sin(theta)
  ).multiplyScalar(r);
};
const vecToUV = d => {
  d = d.clone().applyQuaternion(sceneQuat().invert()).normalize();
  return { u: (Math.atan2(d.z, d.x) / (2 * PI) + 1) % 1, v: Math.acos(d.y) / PI };
};
const resize = () => {
  const w = $('stage').clientWidth,
    h = $('stage').clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
};
new ResizeObserver(resize).observe($('stage'));
// ───────────── hotspot sprites ─────────────
// Arabic, Hebrew and related scripts. Canvas text needs its direction set explicitly.
const RTL_TEXT = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/;
// The glyph on a filled icon (the arrow's chevron, the "i", the pin's eye) is white, or dark
// on a light fill such as white, where white would vanish. Relative luminance, WCAG formula.
function glyphInk(color) {
  const c = [1, 3, 5].map(i => {
    const v = parseInt(color.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.45 ? '#13131c' : '#fff';
}
function drawIcon(ctx, shape, color, flat) {
  const ink = glyphInk(color);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#fff';
  ctx.fillStyle = color;
  ctx.beginPath();
  if (shape == 'ring') {
    ctx.arc(0, 0, 64, 0, 7);
    ctx.lineWidth = 18;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, 0, 76, 0, 7);
    ctx.stroke();
  } else if (shape == 'dot') {
    ctx.arc(0, 0, 40, 0, 7);
    ctx.fill();
    ctx.stroke();
  } else if (shape == 'pin') {
    ctx.moveTo(0, 70);
    ctx.bezierCurveTo(-80, -5, -62, -70, 0, -70);
    ctx.bezierCurveTo(62, -70, 80, -5, 0, 70);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(0, -18, 18, 0, 7);
    ctx.fill();
  } else if (shape == 'spot' && flat) {
    // The same marker seen from above, for a hotspot that lies on the floor: a disc in a soft
    // pool of light. The floor itself gives it its perspective.
    const g = ctx.createRadialGradient(0, 0, 56, 0, 0, 124);
    g.addColorStop(0, color + '99');
    g.addColorStop(1, color + '00');
    ctx.fillStyle = g;
    ctx.arc(0, 0, 124, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 76, 0, 7);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, 7);
    ctx.lineWidth = 6;
    ctx.strokeStyle = ink;
    ctx.stroke();
  } else if (shape == 'spot') {
    // A marker lying on the floor, seen in perspective, with a soft beam rising from it.
    const g = ctx.createLinearGradient(0, 0, 0, -96);
    g.addColorStop(0, color + 'aa');
    g.addColorStop(1, color + '00');
    ctx.fillStyle = g;
    ctx.moveTo(-70, 0);
    ctx.lineTo(-58, -96);
    ctx.lineTo(58, -96);
    ctx.lineTo(70, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, 84, 30, 0, 0, 7);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 15, 0, 0, 7);
    ctx.lineWidth = 6;
    ctx.strokeStyle = ink;
    ctx.stroke();
  } else if (shape == 'txt') {
    // A text note's marker: a small tag with a T, so it reads as writing left on the scene.
    if (ctx.roundRect) ctx.roundRect(-58, -58, 116, 116, 26);
    else ctx.rect(-58, -58, 116, 116);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(-26, -24);
    ctx.lineTo(26, -24);
    ctx.moveTo(0, -24);
    ctx.lineTo(0, 30);
    ctx.stroke();
  } else if (shape == 'star') {
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 32 : 72,
        a = (i * PI) / 5 - PI / 2;
      ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.arc(0, 0, 68, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = ctx.fillStyle = ink;
    if (shape == 'info') {
      ctx.font = '800 84px Georgia,serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('i', 0, 4);
    } else {
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(-28, 16);
      ctx.lineTo(0, -20);
      ctx.lineTo(28, 16);
      ctx.stroke();
    }
  }
}
// Breaks text into the lines the author typed, wrapping any line wider than max pixels at
// word boundaries. Trailing empty lines are dropped.
function wrapLines(ctx, text, max) {
  const lines = [];
  for (const para of String(text || '').split('\n')) {
    let l = '';
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const n = l ? l + ' ' + w : w;
      if (ctx.measureText(n).width > max && l) {
        lines.push(l);
        l = w;
      } else l = n;
    }
    lines.push(l);
  }
  while (lines.length && !lines[lines.length - 1]) lines.pop();
  return lines;
}
// Custom icons are uploaded per project and kept as PNG, decoded once and drawn into every
// hotspot that uses them. A sprite drawn before its icon has decoded is redrawn when it has.
const ICON_MAX_PX = 256,
  ICON_MAX_CHARS = 6e5,
  ICON_BOX = 176,
  iconImgs = new Map(); // icon id → { src, im, ok }
const projectIcon = id => (project.icons || []).find(x => x.id == id);
function iconImage(id) {
  const ic = projectIcon(id);
  if (!ic) return null;
  let e = iconImgs.get(id);
  if (!e || e.src != ic.img) {
    e = { src: ic.img, im: new Image(), ok: false };
    iconImgs.set(id, e);
    e.im.onload = () => {
      e.ok = true;
      if (iconImgs.get(id) === e && scenes[current]?.hs.some(h => h.icon == id)) buildHotspots();
    };
    e.im.src = ic.img;
  }
  return e.ok ? e.im : null;
}
function drawCustomIcon(ctx, id) {
  const im = iconImage(id),
    ar = projectIcon(id)?.ar || 1;
  if (!im) {
    // Still decoding, or missing: a faint ring keeps the hotspot visible and clickable.
    ctx.strokeStyle = 'rgba(255,255,255,.6)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, 60, 0, 7);
    ctx.stroke();
    return;
  }
  const w = ar >= 1 ? ICON_BOX : ICON_BOX * ar,
    h = ar >= 1 ? ICON_BOX / ar : ICON_BOX;
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
}
// Shapes that have a direction, and so a rotation.
const TURNS = ['arrow', 'img'];
// A hotspot is drawn on canvases at HS_PX canvas pixels per world unit: the icon in a 200 px
// box at the middle of a HS_ICON_CV px square, and the label on a canvas of its own, in up to
// HS_MAX_LINES lines of at most HS_LABEL_W px. Without a box the label gets a dark outline, so
// white text stays readable on a bright wall. The label is a sprite of its own so it can fade
// in on hover without redrawing anything, sit on any side of the icon while the hotspot stays
// anchored on the icon's centre, and stay upright when the icon lies on the floor. A text-only
// hotspot ('none') is its label alone, centred on the anchor.
const HS_PX = 512 / 70,
  HS_ICON = 200,
  HS_ICON_CV = 256,
  HS_LABEL_W = 900,
  HS_MAX_LINES = 6,
  HS_GAP = 16, // between the icon's box and the label's
  HS_M = 12, // around the label's box, for its outline and the selection mark
  HS_R = 380;
// A hotspot can lie on the floor as a decal: a flat square where the sprite would be, at HS_R
// on the hotspot's direction, level with the real floor (the level correction tilts the photo,
// not the floor). Seen from the centre, a disc there looks exactly like one on a floor at any
// depth, scaled with its distance, so its width matches the sprite's and lying down shortens
// it as perspective does; it is drawn FLOOR_K times larger to make up for that. Close to the
// horizon it would flatten to a line, so it is kept 5° below it.
// A hotspot can also hang flat on a wall: a decal upright in the level-corrected frame, facing
// the viewer across the room (its normal level, pointing at the centre). Seen from the centre
// at the horizon it is exactly the sprite, so it is drawn at the sprite's size; above or below
// it, it shortens by the cosine of the angle, as a poster on a wall does, and its sides lean
// in perspective as the view turns. Past 60° from the horizon it would be a sliver seen from
// below or above, so it is kept within WALL_SIN of it. The floor wins over the wall.
const FLOOR_K = 1.33,
  FLOOR_SIN = Math.sin((5 * PI) / 180),
  WALL_SIN = Math.sin((60 * PI) / 180),
  FLOOR_GEO = new THREE.PlaneGeometry(1, 1);
const onFloor = h => !!h.fl && h.shape != 'none',
  onWall = h => !!h.wl && h.shape != 'none' && !h.fl;
// Keeps a floor hotspot 5° below the horizon of a scene levelled by lq, the current scene's
// by default, moving it straight down to there if it is higher, and a wall hotspot within 60°
// of it, moving it straight up or down. Returns whether it had to move; with dry set it only
// says so. The horizon is the corrected one, which the decal lies against: on a photo tilted
// by more than 5°, the photo's own would let a floor decal rise above it.
const layClamp = (h, lq = scenes[current]?.lq, dry) => {
  const fl = onFloor(h);
  if (!fl && !onWall(h)) return false;
  const q = new THREE.Quaternion().fromArray(lq || NO_TILT),
    d = sphereToVec(h.u, h.v, 1).applyQuaternion(q),
    y = fl ? -FLOOR_SIN : Math.max(-WALL_SIN, Math.min(WALL_SIN, d.y));
  if (fl ? d.y <= y + 1e-9 : Math.abs(d.y) <= WALL_SIN + 1e-9) return false;
  if (dry) return true;
  const k = Math.sqrt(1 - y * y) / (Math.hypot(d.x, d.z) || 1);
  if (!d.x && !d.z) d.x = 1; // straight up or down: any way back will do
  d.set(d.x * k, y, d.z * k).applyQuaternion(q.invert());
  h.u = (Math.atan2(d.z, d.x) / (2 * PI) + 1) % 1;
  h.v = Math.acos(Math.max(-1, Math.min(1, d.y))) / PI;
  return true;
};
// What to say when layClamp() moved h.
const clampNote = h => t(onWall(h) ? 'msg.wallClamp' : 'msg.floorClamp');
// A text-only hotspot is its own label, so it is always shown.
// A text note is a marker whose text shows when pointed at, so its label always waits for that.
const isNote = h => !!h && h.type == 'info' && h.shape == 'txt';
const hoverLabel = h => (!!h.hov || isNote(h)) && h.shape != 'none';
const canvasTex = c => {
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
};
function hotspotIcon(h, sel, flat) {
  const c = document.createElement('canvas'),
    ctx = c.getContext('2d');
  c.width = c.height = HS_ICON_CV;
  ctx.translate(HS_ICON_CV / 2, HS_ICON_CV / 2);
  if (sel) {
    ctx.setLineDash([14, 12]);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, 0, 98, 0, 7);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // On the floor the decal itself turns, about the vertical.
  if (TURNS.includes(h.shape) && !flat) ctx.rotate(((h.rot || 0) * PI) / 180);
  if (h.shape == 'img') drawCustomIcon(ctx, h.icon);
  else drawIcon(ctx, h.shape, h.color, flat);
  return c;
}
function hotspotLabel(h, sel) {
  const icon = h.shape != 'none',
    // Without an icon, size alone scales the text.
    fs = Math.round(40 * (icon ? h.ts || 1 : 1)),
    lh = Math.round(fs * 1.3),
    font = `700 ${fs}px system-ui,Tahoma,Arial`,
    c = document.createElement('canvas'),
    ctx = c.getContext('2d');
  ctx.font = font;
  let lines = wrapLines(ctx, h.label, HS_LABEL_W);
  if (lines.length > HS_MAX_LINES)
    lines = [...lines.slice(0, HS_MAX_LINES - 1), lines[HS_MAX_LINES - 1] + '…'];
  // A text-only hotspot with no text yet still needs something to click and drag.
  if (!icon && !lines.length) lines = ['…'];
  if (!lines.length) return null;
  const pad = Math.round(fs * 0.5),
    tw = Math.min(HS_LABEL_W, Math.max(...lines.map(l => ctx.measureText(l).width))),
    bw = tw + pad * 2,
    bh = lines.length * lh + pad,
    // Beside the icon, the lines line up on the side that faces it.
    align = (icon && { l: 'right', r: 'left' }[h.lp]) || 'center';
  c.width = Math.ceil(bw + 2 * HS_M);
  c.height = Math.ceil(bh + 2 * HS_M);
  if (h.box !== false) {
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.fillRect(HS_M, HS_M, bw, bh);
  }
  if (sel) {
    ctx.setLineDash([14, 12]);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(HS_M - 6, HS_M - 6, bw + 12, bh + 12);
    ctx.setLineDash([]);
  }
  const x = align == 'right' ? HS_M + bw - pad : align == 'left' ? HS_M + pad : c.width / 2;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(4, fs * 0.16);
  ctx.strokeStyle = 'rgba(0,0,0,.85)';
  ctx.fillStyle = '#fff';
  lines.forEach((l, i) => {
    const y = HS_M + pad / 2 + lh * (i + 0.5);
    ctx.direction = RTL_TEXT.test(l) ? 'rtl' : 'ltr';
    if (h.box === false) ctx.strokeText(l, x, y, HS_LABEL_W);
    ctx.fillText(l, x, y, HS_LABEL_W);
  });
  return c;
}
// The objects that show hotspot h: the icon sprite ic, or on the floor or a wall the decal dc
// with an invisible sprite ic over it that catches the pointer (a decal near the horizon is
// too thin to hit), and the label sprite lb. Sizes are in world units at scale 1, the decal's
// dk times the sprite's; a is the label's opacity and g the hotspot's growth on hover, eased
// in the render loop. A wall decal shows the sprite's own drawing, turned as the sprite is.
function makeHotspotSprite(h) {
  const sel = mode == 'edit' && selId == h.id,
    e = { h, a: 1, g: h === hovered || h === peek?.h ? 1.2 : 1 };
  if (h.shape != 'none') {
    const tex = canvasTex(hotspotIcon(h, sel, onFloor(h)));
    if (onFloor(h) || onWall(h)) {
      e.wall = onWall(h);
      e.dk = e.wall ? 1 : FLOOR_K;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      e.dc = new THREE.Mesh(
        FLOOR_GEO,
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      e.dc.renderOrder = 9;
      e.ic = new THREE.Sprite(new THREE.SpriteMaterial());
      e.ic.visible = false;
    } else {
      e.ic = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true })
      );
      e.ic.renderOrder = 10;
    }
    e.iw = HS_ICON_CV / HS_PX;
  }
  const c = hotspotLabel(h, sel && h.shape == 'none');
  if (c) {
    e.lb = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: canvasTex(c), depthTest: false, transparent: true })
    );
    e.lb.renderOrder = 11;
    e.lW = c.width;
    e.lH = c.height;
    // A label shown on hover starts hidden in the tour, unless its hotspot is hovered or peeked.
    e.a = mode == 'view' && hoverLabel(h) && h !== hovered && h !== peek?.h ? 0 : 1;
  }
  return e;
}
// Where the label sits around the icon's centre, as the sprite's centre: below (the default),
// above, left or right, HS_GAP clear of the icon's box. The sides are physical, as on the
// photo, so a label set to clear a door frame stays clear of it in either language. vs shortens
// the box vertically, for a decal seen at an angle.
function placeLabel(e, vs) {
  const h = e.h,
    side = h.shape == 'none' ? '' : h.lp || 'b',
    hx = (HS_ICON / 2) * (e.dk || 1),
    off = HS_GAP - HS_M;
  if (side == 'b') e.lb.center.set(0.5, 1 + (hx * vs + off) / e.lH);
  else if (side == 't') e.lb.center.set(0.5, -(hx * vs + off) / e.lH);
  else if (side == 'r') e.lb.center.set(-(hx + off) / e.lW, 0.5);
  else if (side == 'l') e.lb.center.set(1 + (hx + off) / e.lW, 0.5);
  else e.lb.center.set(0.5, 0.5);
}
// Lays decal e flat on the floor, whose up is the given direction in the panorama's frame. Its
// top edge faces away from the viewer, so an arrow at 0° points ahead along the floor and
// rot turns it clockwise as seen from above. Returns the sine of the angle below the horizon,
// by which it looks shortened. A wall decal stands upright instead, facing the viewer, and
// looks shortened by the cosine of its angle from the horizon.
const _fd = new THREE.Vector3(),
  _fr = new THREE.Vector3(),
  _fx = new THREE.Vector3(),
  _fm = new THREE.Matrix4();
function layDecal(e, up) {
  const h = e.h;
  _fd.copy(e.dc.position).normalize();
  const s = -_fd.dot(up);
  if (e.wall) {
    _fr.copy(_fd).addScaledVector(up, s).negate(); // level, toward the viewer
    if (_fr.lengthSq() < 1e-8) _fr.set(1, 0, 0).addScaledVector(up, -up.x);
    _fr.normalize();
    _fx.crossVectors(up, _fr);
    e.dc.quaternion.setFromRotationMatrix(_fm.makeBasis(_fx, up, _fr));
    return Math.sqrt(Math.max(0, 1 - s * s));
  }
  _fr.copy(_fd).addScaledVector(up, s);
  if (_fr.lengthSq() < 1e-8) _fr.set(1, 0, 0).addScaledVector(up, -up.x); // straight down
  _fr.normalize();
  if (TURNS.includes(h.shape) && h.rot) _fr.applyAxisAngle(up, (-h.rot * PI) / 180);
  _fx.crossVectors(_fr, up);
  e.dc.quaternion.setFromRotationMatrix(_fm.makeBasis(_fx, _fr, up));
  return Math.max(0, s);
}
const placeHotspot = e => {
  const p = sphereToVec(e.h.u, e.h.v, HS_R);
  [e.ic, e.dc, e.lb].forEach(o => o && o.position.copy(p));
};
// peek is the hotspot whose label a tap is showing on a touch screen, until a time.
const PEEK_MS = 4000,
  reduceMotion = matchMedia('(prefers-reduced-motion: reduce)'),
  floorUp = new THREE.Vector3(),
  floorQ = new THREE.Quaternion();
let hsParts = [],
  peek = null;
// The scene whose hotspots are on the panorama. showScene() moves current on at once but
// builds the next scene's hotspots only once its panorama has loaded.
let hotspotsOf = null;
function buildHotspots() {
  hotspotsOf = scenes[current]?.id;
  hotspotGroup.children.slice().forEach(c => {
    c.material.map?.dispose();
    c.material.dispose();
  });
  hotspotGroup.clear();
  gazeTarget = null;
  // A redraw, such as a custom icon finishing decoding, leaves a hovered hotspot hovered and a
  // peeked one peeked; a new scene starts with neither, and the editor has no peek.
  if (!scenes[current]?.hs.includes(hovered)) hovered = null;
  if (mode != 'view' || !scenes[current]?.hs.includes(peek?.h)) peek = null;
  // A hidden note is left off the panorama; the hotspot list and the Texts screen still show it.
  hsParts = (scenes[current]?.hs || [])
    .filter(h => !h.off)
    .map(h => {
      const e = makeHotspotSprite(h);
      [e.dc, e.ic, e.lb].forEach(o => {
        if (!o) return;
        o.userData.h = h;
        o.userData.e = e;
        hotspotGroup.add(o);
      });
      placeHotspot(e);
      return e;
    });
  preload();
}
// ───────────── scene loading ─────────────
// o.fade cross-fades into the scene once its panorama is ready, over o.fade ms. o.via is the
// link hotspot taken from scene o.from: the camera then stays as it is and the scene turns to
// arrivalHeading(), as a walk would, instead of opening at its start view.
async function showScene(i, o = {}) {
  const s = scenes[i];
  if (!s) return;
  // A link's destination is chosen for the scene it sits in, so leaving that scene ends it.
  if (gridPick) closeGrid();
  current = i;
  selId = null;
  placing = null;
  $('pop').hidden = true;
  hideVrPanel();
  // The last scene's clip stops now, not once this one has loaded.
  if (clip && clip.id != s.id) endClip();
  if (!textures[s.id]) {
    busy(1);
    try {
      await loadTexture(s, true);
    } catch (e) {
      busy(-1);
      if (scenes[i] === s) toast(t('msg.sceneFail'));
      return;
    }
    busy(-1);
  }
  // A walk begun meanwhile wins: it owns fadeMesh until it lands.
  if (current != i || walking) return;
  const ms = o.fade && !renderer.xr.isPresenting && sphereMat.map ? o.fade : 0,
    f = camera.fov;
  stopFade();
  if (ms) {
    // The panorama on screen goes on fadeMesh where it is now, and stays there as the view
    // below it moves to the new scene. Set before useTexture(), which never releases it.
    fadeMesh.material.map = sphereMat.map;
    fadeMesh.material.needsUpdate = true;
    fadeMesh.quaternion.copy(level.quaternion);
    fadeQ.copy(camera.quaternion).invert().multiply(world.quaternion);
  }
  useTexture(s.id);
  sphereMat.map = textures[s.id];
  sphereMat.needsUpdate = true;
  if (o.via) {
    worldTurn = arrivalHeading(o.from, s, o.via, worldTurn - yaw / (2 * PI)) + yaw / (2 * PI);
  } else {
    worldTurn = s.u0 || 0;
    yaw = 0;
    pitch = s.p0 || 0;
  }
  world.rotation.y = 2 * PI * worldTurn + PI / 2;
  level.quaternion.fromArray(s.lq || NO_TILT);
  fov = s.f0 || FOV0;
  camera.fov = fov;
  camera.updateProjectionMatrix();
  if (gyro) calibrateGyro();
  buildHotspots();
  ui();
  if (ms) crossFade(ms, f);
}
// ───────────── capture date and position ─────────────
// Panoramas are re-encoded on the way in, which drops their Exif block, so the capture
// date and GPS position are read from the original file first. Only JPEG carries them
// here; anything unreadable just yields nothing. Altitude is left out on purpose: camera
// GPS heights are rough and their datum varies, which would mislead anyone who relies on
// a level.
const EXIF_DATE = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)(?::(\d\d))?/,
  TAKEN = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/,
  CAM_MAX = 80;
async function readCapture(f) {
  const out = {};
  let v, tiff;
  try {
    // Exif sits in an APP1 segment near the start; 1 MB covers the larger maker blocks.
    v = new DataView(await f.slice(0, 1 << 20).arrayBuffer());
    if (v.getUint16(0) != 0xffd8) return out;
    for (let p = 2; p + 10 <= v.byteLength; ) {
      const m = v.getUint16(p);
      if (m >> 8 != 0xff || m == 0xffda) break; // start of image data: no Exif
      if (m == 0xffe1 && v.getUint32(p + 4) == 0x45786966 && v.getUint16(p + 8) == 0) {
        tiff = p + 10;
        break;
      }
      p += 2 + v.getUint16(p + 2);
    }
  } catch (e) {}
  if (tiff == null || tiff + 8 > v.byteLength) return out;
  // Offsets inside the block are relative to its TIFF header, in its own byte order.
  const le = v.getUint16(tiff) == 0x4949,
    u16 = o => v.getUint16(tiff + o, le),
    u32 = o => v.getUint32(tiff + o, le),
    ifd = o => {
      const tags = new Map(),
        n = u16(o);
      for (let i = 0; i < n; i++) tags.set(u16(o + 2 + i * 12), o + 2 + i * 12);
      return tags;
    },
    // ASCII values of four bytes or fewer sit in the entry itself.
    ascii = e => {
      const n = Math.min(u32(e + 4), 64), // a damaged count must not run on
        at = n > 4 ? u32(e + 8) : e + 8;
      let s = '';
      for (let i = 0; i < n; i++) s += String.fromCharCode(v.getUint8(tiff + at + i));
      return s.replace(/\0[\s\S]*$/, '').trim();
    },
    rationals = e => {
      const at = u32(e + 8),
        r = [];
      for (let i = 0; i < Math.min(u32(e + 4), 3); i++)
        r.push(u32(at + i * 8) / u32(at + i * 8 + 4));
      return r;
    };
  let ifd0;
  try {
    ifd0 = ifd(u32(4));
  } catch (e) {
    return out;
  }
  let ex = new Map(); // the Exif IFD
  try {
    if (ifd0.has(0x8769)) ex = ifd(u32(ifd0.get(0x8769) + 8));
  } catch (e) {}
  try {
    const e = ex.get(0x9003) ?? ifd0.get(0x0132), // DateTimeOriginal, else DateTime
      d = e != null && ascii(e).match(EXIF_DATE);
    if (d && +d[1] > 1990 && +d[2] >= 1 && +d[2] <= 12 && +d[3] >= 1 && +d[3] <= 31)
      out.taken = `${d[1]}-${d[2]}-${d[3]}T${d[4]}:${d[5]}:${d[6] || '00'}`;
  } catch (e) {}
  // The camera, for the author's record only: Make and Model from IFD0 and the lens's focal
  // length from the Exif IFD, as "RICOH THETA Z1, 2.6 mm". Each value must have the type it
  // should (ASCII, or one RATIONAL); text keeps printable ASCII only, and a model that already
  // starts with its make doesn't repeat it.
  try {
    const text = k => {
        const e = ifd0.get(k);
        return e != null && u16(e + 2) == 2
          ? ascii(e)
              .replace(/[^\x20-\x7e]/g, '')
              .trim()
          : '';
      },
      make = text(0x010f),
      model = text(0x0110),
      fe = ex.get(0x920a);
    let fl = 0;
    if (fe != null && u16(fe + 2) == 5 && u32(fe + 4) == 1) {
      const at = u32(fe + 8),
        d = u32(at + 4);
      fl = d ? u32(at) / d : 0;
    }
    const body = [model.toLowerCase().startsWith(make.toLowerCase()) ? '' : make, model]
        .filter(Boolean)
        .join(' '),
      cam = [body, fl > 0 && fl < 1000 && +fl.toFixed(1) + ' mm'].filter(Boolean).join(', ');
    if (cam) out.cam = cam.slice(0, CAM_MAX);
  } catch (e) {}
  try {
    if (!ifd0.has(0x8825)) return out;
    const g = ifd(u32(ifd0.get(0x8825) + 8));
    if (![1, 2, 3, 4].every(k => g.has(k))) return out;
    const dms = (tag, ref, neg) => {
      const [a, b = 0, c = 0] = rationals(g.get(tag));
      return (a + b / 60 + c / 3600) * (ascii(g.get(ref)).toUpperCase() == neg ? -1 : 1);
    };
    // A void fix (status V) or the 0,0 that cameras write without a fix is not a position.
    if (g.has(9) && ascii(g.get(9)).toUpperCase() == 'V') return out;
    const lat = dms(2, 1, 'S'),
      lon = dms(4, 3, 'W');
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lon) &&
      Math.abs(lat) <= 90 &&
      Math.abs(lon) <= 180 &&
      (lat || lon)
    )
      out.gps = { lat: +lat.toFixed(7), lon: +lon.toFixed(7) };
  } catch (e) {}
  return out;
}
// Browsers can clear a site's storage: under disk pressure, and Safari after seven days of
// browsing without a visit. Persistent storage protects against the first where the browser
// grants it; when it isn't granted, or the browser can't be asked, the author is told once per
// session to keep a copy. Firefox asks the user, so this runs after images are added, not on
// page load.
let storageChecked = false;
async function storageKept() {
  if (storageChecked || EMBED) return true;
  storageChecked = true;
  try {
    return (await navigator.storage.persisted()) || (await navigator.storage.persist());
  } catch (e) {
    return false;
  }
}
// ───────────── import queue ─────────────
// Files from the picker and from a drop share one queue and are read one at a time, taking a
// turn with the panorama decodes, so a phone holds one decoded original at once. Each file
// has a row in #iq that shows how far it has got: waiting, reading, preparing the stored
// copies, then added, failed, or waiting for a choice (a duplicate, or an image that isn't
// 2:1). A row waiting for a choice doesn't hold up the others.
const IQ_STEP = { wait: 0, read: 0.33, scale: 0.66, dup: 0.33, flat: 0.33, done: 1, fail: 1 },
  IQ_END = { done: 1, fail: 1, skip: 1 },
  iqMq = matchMedia('(max-width: 760px)');
// The open queue: Q, the project it adds to; rows, one per file of this batch; run, while
// a file is being read; stop, once Stop is pressed; added, scenes added so far. iqRuns counts
// the queues reading a file, and iqLast settles when the latest of them is done.
let iq = null,
  iqRuns = 0,
  iqLast = Promise.resolve(),
  iqUiAt = 0,
  iqUiT;
function addFiles(files) {
  if (EMBED || !files.length) return;
  // A finished queue gives way to a new one; a busy one takes the files on.
  if (!iq || iq.Q !== project || iq.stop || !iqBusy()) iqClear();
  iq = iq || { Q: project, rows: [], run: false, stop: false, added: 0, shown: false };
  for (const f of files) iqRow({ f, st: 'wait' });
  const p = $('iq');
  if (p.hidden) {
    p.hidden = false;
    if (!iqMq.matches) p.scrollIntoView({ block: 'nearest' });
  }
  iqHead();
  iqRun();
}
const iqBusy = () => iq && (iq.run || iq.rows.some(r => !IQ_END[r.st]));
// Closes the panel. drop also gives up the file in hand, for a project that is being closed:
// one added while it is saved for the last time would be lost with an "Added" beside it.
function iqClear(drop) {
  if (iq) {
    iq.stop = true;
    if (drop) iq.Q = null;
  }
  iq = null;
  const p = $('iq');
  if (!p) return;
  if (p.contains(document.activeElement)) iqFocusOut();
  p.hidden = true;
  $('iql').textContent = '';
  document.title = t('doc.title');
}
// Off a panel that is closing: to the current scene in the list, or else to Preview.
function iqFocusOut() {
  ($('scenes').querySelector('.on') || $('prev')).focus();
}
// Small screens show the panel as a sheet under the stage; the queue floats at the bottom
// of the stage there, where it stays in sight while the sheet is scrolled.
function iqPlace() {
  const p = $('iq'),
    a = p.contains(document.activeElement) && document.activeElement;
  if (iqMq.matches) $('stage').appendChild(p);
  else $('sfilt').before(p);
  if (a) a.focus(); // moving a node blurs what has focus inside it
}
// The first 4 MB and the size tell files apart well enough, at 10–30 ms a file. crypto.subtle
// exists only in a secure context (https, localhost); elsewhere there is no hash, and a
// duplicate is a scene made from a file with the same name and byte size.
async function fileHash(f) {
  try {
    const d = await crypto.subtle.digest(
      'SHA-256',
      await new Blob([f.slice(0, 4 << 20), ':' + f.size]).arrayBuffer()
    );
    return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    return null;
  }
}
// The pixel size in a JPEG's frame header, without decoding it.
async function jpegSize(b) {
  try {
    const v = new DataView(await b.slice(0, 1 << 16).arrayBuffer());
    if (v.getUint16(0) != 0xffd8) return null;
    for (let p = 2; p + 9 <= v.byteLength; ) {
      const m = v.getUint16(p);
      if (m >> 8 != 0xff || m == 0xffda) break;
      // SOF0–SOF15, less DHT (c4), JPG (c8) and DAC (cc), which share the range
      if (m >= 0xffc0 && m <= 0xffcf && m != 0xffc4 && m != 0xffc8 && m != 0xffcc)
        return [v.getUint16(p + 7), v.getUint16(p + 5)];
      p += 2 + v.getUint16(p + 2);
    }
  } catch (e) {}
  return null;
}
// A scene made from the same file: the same hash, or the same name and byte size where
// either side has no hash.
const srcName = n => n.trim().slice(0, 120), // as cleanSrc keeps it
  iqDupOf = r =>
    scenes.find(
      s =>
        s.src &&
        (r.h && s.src.h
          ? s.src.h == r.h
          : s.src.name == srcName(r.f.name) && s.src.bytes == r.f.size)
    );
// Scenes added before scenes recorded their file can only be guessed at: the same name, and
// a stored copy of the size this image would make. Only the first decode tells that size.
async function iqMaybeDup(r, w, h, flat) {
  const name = r.f.name.replace(/\.[^.]+$/, ''),
    k = Math.min(1, 4096 / w),
    want = flat ? '4096x2048' : Math.round(w * k) + 'x' + Math.round(h * k);
  for (const s of scenes) {
    if (s.src || s.name != name) continue;
    const d = s.blob && (await jpegSize(s.blob));
    if (!d || d.join('x') == want) return s;
  }
  return null;
}
async function iqRun() {
  const q = iq;
  if (!q || q.run) return;
  q.run = true;
  iqRuns++;
  busy(1);
  syncUndoButtons();
  // A queue stopped a moment ago may still be finishing its file; this one waits for it.
  const prev = iqLast,
    a0 = q.added;
  let r, done;
  iqLast = new Promise(res => (done = res));
  try {
    await prev;
    while (!q.stop && q.Q === project && (r = q.rows.find(x => x.st == 'wait'))) await iqOne(q, r);
  } finally {
    q.run = false;
    iqRuns--;
    busy(-1);
    done();
    syncUndoButtons();
  }
  if (q.Q !== project) return;
  if (q.added > a0) {
    // The list was redrawn at most every 250 ms; now it shows them all, and the files this
    // run added are one step of undo.
    clearTimeout(iqUiT);
    iqList();
    save();
  }
  if (q.stop) toast(t('iq.stopped', { n: q.added }));
  sqFill();
  if (iq === q) {
    iqHead();
    iqTidy();
  }
  if (q.added && !q.stop && !iqBusy() && !(await storageKept()))
    toast(t('msg.notPersisted'), 14000);
}
async function iqOne(q, r) {
  const f = r.f;
  iqSet(r, 'read');
  let s = null,
    ask = null;
  try {
    // Some sources (a zip viewer, some Android apps) hand over a file with no type at all, so
    // an empty type is decoded like an image; anything that isn't one fails below.
    if (f.type && !f.type.startsWith('image/')) throw new Error('type');
    if (r.h === undefined) r.h = await fileHash(f);
    const d = !r.force && iqDupOf(r);
    if (d) return iqAsk(q, r, 'dup', { name: d.name });
    const cap = await readCapture(f);
    await decodeTurn('iq');
    try {
      [s, ask] = await iqMake(r, cap);
    } finally {
      decodeDone();
    }
  } catch (e) {
    iqSet(r, 'fail');
    return;
  }
  if (ask) return iqAsk(q, r, ask[0], ask[1]);
  // Opening another project meanwhile drops the file; Stop lets it finish.
  if (q.Q !== project) {
    freeURL(s.img);
    freeURL(s.hd);
    freeURL(s.sq);
    return;
  }
  scenes.push(s);
  q.added++;
  // Written as it comes, so a closed tab or a reloading phone keeps what was added. The undo
  // step is taken once, at the end.
  dirtyScenes.add(s.id);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 400);
  r.th = s.th;
  iqSet(r, 'done');
  if (!q.shown) {
    q.shown = true;
    await showScene(scenes.length - 1);
  } else iqUi();
}
// Decodes the file and makes the scene, or says what to ask first.
async function iqMake(r, cap) {
  const im = await createImageBitmap(r.f);
  try {
    return await iqDraw(r, cap, im);
  } finally {
    im.close();
  }
}
async function iqDraw(r, cap, im) {
  const f = r.f;
  iqSet(r, 'scale');
  const ratio = im.width / im.height,
    flat = notPano(ratio);
  if (!r.force) {
    const d = await iqMaybeDup(r, im.width, im.height, flat);
    if (d) return [null, ['dup', { name: d.name, maybe: 1 }]];
  }
  if (flat && !r.mode) return [null, ['flat', { ratio }]];
  const w = im.width,
    h = im.height,
    p = await encodePano(im, r.mode),
    s = {
      id: uid(),
      name: f.name.replace(/\.[^.]+$/, ''),
      img: objURL(p.blob),
      blob: p.blob,
      ...(p.hdBlob && { hd: objURL(p.hdBlob), hdBlob: p.hdBlob }),
      th: p.th,
      u0: p.flat ? 0.5 : 0,
      p0: 0,
      hs: [],
      ...cap,
      src: srcOf(f, r.h, w, h),
    };
  // Without it, the idle fill tries again later.
  let sq = null;
  try {
    if (p.small) sq = await renderSq(s, p.small);
  } catch (e) {}
  if (sq) Object.assign(s, { sq: objURL(sq), sqBlob: sq });
  return [s, null];
}
// An image further than this from 2:1 is not a panorama, and is not placed until the author
// chooses how.
const notPano = ratio => Math.abs(ratio - 2) > 0.15;
// The original file, as it was before the copies were made.
const srcOf = (f, hash, w, h) => ({
  ...(hash && { h: hash }),
  name: srcName(f.name),
  w,
  h0: h,
  bytes: f.size,
  ...(f.type && { type: f.type.slice(0, 40) }),
});
// The stored copies of a decoded image, for the import and for a replaced image alike: the
// copy of at most 4096 px, with high resolution on a master of up to 8192 px, and the 2:1
// thumbnail. mode is the author's choice for an image that isn't 2:1: 'stretch' fills the
// sphere, anything else lays it flat on a dark panorama. Closes im as soon as it is drawn. small
// is a 2048 copy for the square thumbnail; renderSq() releases it.
async function encodePano(im, mode) {
  const ratio = im.width / im.height;
  let flat = notPano(ratio);
  // Stretched, a near-panorama is drawn at 2:1 and fills the sphere.
  if (mode == 'stretch') flat = false;
  const ar = mode == 'stretch' ? 2 : ratio,
    canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d');
  let hdBlob = null;
  if (flat) {
    const W = 4096,
      H = 2048,
      s = Math.min(W / 4 / im.width, (H * 0.7) / im.height),
      w = im.width * s,
      h = im.height * s;
    canvas.width = W;
    canvas.height = H;
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  } else {
    // With high resolution on, a panorama wider than 4096 also keeps a master of up to
    // 8192, and the 4096 copy is drawn from that master: halving gives a cleaner result
    // than a single large step down. iOS refuses a canvas this size, so there the master
    // is skipped and the scene keeps its 4096 copy only.
    let src = im;
    if (project.hd && im.width > 4096) {
      const m = document.createElement('canvas'),
        k = Math.min(1, 8192 / im.width);
      m.width = Math.round(im.width * k);
      m.height = Math.round(m.width / ar);
      const mx = m.getContext('2d');
      mx?.drawImage(im, 0, 0, m.width, m.height);
      // A browser over its canvas limit can hand back no context, or one that silently
      // draws nothing; a decoded photo is opaque, so a transparent middle gives it away.
      if (mx?.getImageData(m.width >> 1, m.height >> 1, 1, 1).data[3] == 255) {
        hdBlob = await canvasBlob(m, 'image/jpeg', 0.86);
        if (hdBlob) src = m;
      }
    }
    const k = Math.min(1, 4096 / im.width);
    canvas.width = Math.round(im.width * k);
    canvas.height = Math.round(canvas.width / ar);
    ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
    if (src != im) src.width = src.height = 0; // let the 128 MB master go now
  }
  im.close(); // closed again by the caller, which does nothing
  const blob = await canvasBlob(canvas, 'image/jpeg', 0.86),
    th = sceneThumb(canvas),
    // For the square thumbnail, which the caller renders; without it the idle fill makes one.
    small = await panoSmall(canvas).catch(() => null);
  canvas.width = canvas.height = 0; // and the 32 MB copy, before the next file
  if (!blob) {
    small?.close();
    throw new Error('encode');
  }
  return { blob, hdBlob, th, flat, small };
}
// Each added scene redraws the scene list, at most every 250 ms: with 150 scenes it carries
// a few hundred KB of thumbnails. Only the list: the rest of the panel, a hotspot's fields
// say, may be in use while the files come in.
function iqUi() {
  clearTimeout(iqUiT);
  const w = 250 - (performance.now() - iqUiAt);
  if (w > 0) iqUiT = setTimeout(iqUi, w);
  else {
    iqUiAt = performance.now();
    iqList();
  }
}
function iqList() {
  $('empty').hidden = scenes.length > 0;
  renderScenes();
}
function iqRow(r) {
  const li = document.createElement('li');
  li.className = 'iqr';
  li.innerHTML =
    '<span class="iqt"></span><span class="iqn" dir="auto"></span><span class="iqs"></span><span class="iqp"><i></i></span><div class="iqa"></div>';
  li.children[1].textContent = li.title = r.f.name;
  r.el = li;
  iq.rows.push(r);
  $('iql').appendChild(li);
  iqSet(r, r.st);
}
function iqAsk(q, r, st, o) {
  // Stopped while this file was being read: nothing more is asked.
  if (q.stop) return iqSet(r, 'skip');
  Object.assign(r, o);
  iqSet(r, st);
  // The choice that fits takes focus, unless the author is busy elsewhere in the editor.
  const a = document.activeElement;
  if (!a || a == document.body || a == glCanvas || ($('iq').contains(a) && !a.closest('.iqa')))
    iqFocus();
}
// Moves focus to the default choice of the first row that waits for one, or to the header.
function iqFocus() {
  const b = $('iql').querySelector('.iqa .pri') || (!$('iqall').hidden && $('iqall')) || $('iqx');
  b.focus();
}
// Moves a row on to a state.
function iqSet(r, st) {
  r.st = st;
  iqPaint(r);
  if (st == 'done' || st == 'skip') iqCollapse(r, st == 'done' ? 2000 : 0);
  iqHead();
}
// Shows a row's state in the current language.
function iqPaint(r) {
  const st = r.st,
    e = r.el,
    [tb, , txt, bar, act] = e.children;
  e.dataset.st = st;
  txt.textContent =
    st == 'dup'
      ? t(r.maybe ? 'iq.dupMaybe' : 'iq.dup', { name: r.name })
      : st == 'flat'
        ? t('iq.flat', { r: r.ratio.toFixed(1) + '\u00a0:\u00a01' })
        : IQ_END[st] || IQ_STEP[st] != null
          ? t('iq.' + st)
          : '';
  bar.firstChild.style.width = (IQ_STEP[st] || 0) * 100 + '%';
  if (r.th && !tb.firstChild) tb.innerHTML = `<img src="${esc(r.th)}" alt="">`;
  // Stretching suits a near-panorama, 1.7 to 2.4, such as a cropped one. A wider image is part
  // of a panorama, and a narrower one an ordinary photo: stretched around the whole sphere,
  // either would be distorted beyond use.
  const near = r.ratio >= 1.7 && r.ratio <= 2.4,
    ch =
      st == 'dup'
        ? ['skip', 'add']
        : st != 'flat'
          ? []
          : near
            ? ['stretch', 'flat', 'skip']
            : ['flat', 'skip'],
    def = st == 'dup' ? 'skip' : near ? 'stretch' : 'flat',
    had = act.contains(document.activeElement) && document.activeElement.dataset.a;
  act.innerHTML = ch
    .map(
      a =>
        `<button data-a="${a}"${a == def ? ' class="pri"' : ''}>${esc(t({ skip: 'iq.skip', add: 'iq.addAnyway', flat: 'iq.asFlat', stretch: 'iq.stretch' }[a]))}</button>`
    )
    .join('');
  if (had) act.querySelector(`[data-a="${had}"]`)?.focus();
}
// An added row shows its thumbnail for two seconds, then folds away; a skipped one at once.
function iqCollapse(r, ms) {
  setTimeout(() => {
    const e = r.el;
    if (!e.isConnected) return;
    if (e.contains(document.activeElement)) iqFocus();
    e.classList.add('out');
    setTimeout(
      () => {
        e.remove();
        iqTidy();
      },
      reduceMotion.matches ? 0 : 200
    );
  }, ms);
}
// The panel closes by itself once every row has folded away and nothing is left to do.
function iqTidy() {
  if (iq && !iqBusy() && !$('iql').children.length) iqClear();
}
// The header names how far the queue has got, and is the only part a screen reader hears
// change. The tab's title carries the same count, for an author working in another tab.
function iqHead() {
  const q = iq;
  if (!q) return;
  // i counts the files started, so rows that wait for a choice don't hold the count back.
  const n = q.rows.length,
    busyNow = iqBusy(),
    i = Math.max(1, q.rows.filter(r => r.st != 'wait').length),
    dups = q.rows.filter(r => r.st == 'dup').length,
    h = busyNow ? t('iq.title', { i, n }) : t('iq.finished', { n: q.added });
  if ($('iqh').textContent != h) $('iqh').textContent = h;
  $('iqall').hidden = dups < 2;
  setText($('iqx'), t(busyNow ? 'iq.cancel' : 'iq.close'));
  document.title = (busyNow ? `(${i}/${n}) ` : '') + t('doc.title');
}
// Stop finishes the file being read and drops the rest; Close, once nothing is left to do,
// clears the rows that failed.
function iqStop() {
  const q = iq;
  if (!q) return;
  if (!iqBusy()) return iqClear();
  // Skipping a row takes away its buttons, and the focus with them.
  const had = $('iq').contains(document.activeElement) || document.activeElement == document.body;
  q.stop = true;
  q.rows.forEach(r => {
    if (r.st == 'wait' || r.st == 'dup' || r.st == 'flat') iqSet(r, 'skip');
  });
  if (!q.run) toast(t('iq.stopped', { n: q.added }));
  iqHead();
  if (had && iq) iqFocus();
}
if (!EMBED) {
  iqPlace();
  iqMq.addEventListener?.('change', iqPlace);
  $('iqx').onclick = iqStop;
  $('iqall').onclick = () => {
    iq?.rows.forEach(r => r.st == 'dup' && iqSet(r, 'skip'));
    iqFocus();
  };
  $('iq').addEventListener('keydown', e => {
    if (e.key != 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    iqStop();
  });
  $('iql').onclick = e => {
    const b = e.target.closest('button'),
      r = b && iq?.rows.find(x => x.el.contains(b));
    if (!r) return;
    const a = b.dataset.a;
    if (a == 'skip') iqSet(r, 'skip');
    else {
      if (a == 'add') r.force = true;
      else r.mode = a;
      iqSet(r, 'wait');
      iqRun();
    }
    iqFocus();
  };
}
// ───────────── ui ─────────────
const selHotspot = () => scenes[current]?.hs.find(h => h.id == selId);
// Up to MANY scenes, the tour's bar names every scene, so each is one tap away. A longer tour
// gets previous, next and the scene grid there instead: a strip of 143 names has to be
// scrolled to find where you are, and each name in it is a blurred glass button that a
// phone's GPU redraws every frame. The editor's scene list and its destination list get a
// search field from the same size.
const MANY = 12;
// The scenes the tour's bar, its grid and previous and next go through: all of them in tour
// order, less those the author hid from the bar (scene hide). A hidden scene is still reached by
// its hotspots and the plan, as a corridor or a detail of another room often is. barScenes()
// gives the same scenes as tour indices.
const navScenes = () => scenes.filter(s => !s.hide);
// Folds text for searching. Case, accents and Arabic diacritics (tashkeel, tatweel) are
// dropped; alef with hamza or madda becomes a plain alef, alef maqsura yaa and taa marbuta
// haa; Arabic-Indic digits become Latin. So "ايوان" finds "إيوان" and "12" finds "١٢". NFKD
// splits the hamza and madda off their letters and undoes presentation forms.
const fold = s =>
  String(s ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '')
    .replace(/\u0671/g, '\u0627')
    .replace(/\u0649/g, '\u064a')
    .replace(/\u0629/g, '\u0647')
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, d => d.charCodeAt(0) % 16)
    .toLowerCase();
// A scene's notes, folded once for each version of them: a search runs on every keystroke,
// and 143 notes of up to 2000 characters are too many to fold again each time.
const foldedNotes = new WeakMap();
function foldNote(s) {
  let c = foldedNotes.get(s);
  if (!c || c[0] !== s.note) foldedNotes.set(s, (c = [s.note, fold(s.note)]));
  return c[1];
}
// A test for search q: every word of it must appear in the scene's name. A number on its own
// also finds the scene at that place in the tour, as the counter shows it. With notes set, the
// words may also be found in the name and the notes together. The test returns 2 for a match by
// name or number, 1 for one that needs the notes and 0 for none, so a list can put names first.
function sceneMatcher(q, notes) {
  const f = fold(q).trim(),
    w = f.split(/\s+/).filter(Boolean),
    n = /^\d+$/.test(f) ? +f : 0;
  return (s, i) => {
    const nm = fold(s.name);
    if (w.every(x => nm.includes(x)) || i + 1 == n) return 2;
    if (!notes || !s.note) return 0;
    const all = nm + '\n' + foldNote(s);
    return w.every(x => all.includes(x)) ? 1 : 0;
  };
}
// The editor's list is rebuilt only when its scenes or thumbnails change; a new name is
// written in place and the current scene just marked. With 150 scenes the list carries a few
// hundred KB of thumbnails, and this runs on every change in the editor.
let listShown = []; // [id, name, thumbnail] of each scene as #scenes shows it
const sthImg = th =>
  th ? `<img src="${esc(th)}" alt="" draggable="false">` : '<span class="ph"></span>';
function renderScenes() {
  const L = $('scenes'),
    rows = scenes.map(s => [s.id, s.name, thumbOf(s)]),
    same = rows.length == listShown.length && rows.every((r, i) => r[0] === listShown[i][0]);
  if (!same)
    L.innerHTML = scenes
      .map(
        (s, i) =>
          `<button data-i="${i}" data-id="${esc(s.id)}" class="sth" title="${esc(s.name)}">${sthImg(thumbOf(s))}<span dir="auto">${esc(s.name)}</span></button>`
      )
      .join('');
  else
    // A thumbnail filled in or a name changed: only that cell is touched.
    rows.forEach((r, i) => {
      const b = L.children[i];
      if (r[2] !== listShown[i][2]) b.firstChild.outerHTML = sthImg(r[2]);
      if (r[1] === listShown[i][1]) return;
      b.title = r[1];
      b.lastChild.textContent = r[1];
    });
  listShown = rows;
  // Reordering still works while the list is filtered: each button keeps its place in the tour.
  const fq = $('sfilt'),
    many = scenes.length > MANY;
  fq.hidden = !many;
  if (!many) fq.value = '';
  const m = sceneMatcher(fq.value, true);
  let hits = 0;
  [...L.children].forEach((b, i) => {
    b.classList.toggle('on', i == current);
    b.hidden = !m(scenes[i], i);
    hits += !b.hidden;
    // A scene hidden from the tour's bar says so on its thumbnail.
    if (scenes[i].hide) b.dataset.hid = t('smg.hidden');
    else delete b.dataset.hid;
  });
  $('snone').hidden = hits > 0 || !scenes.length;
  renderBar();
  $('title').textContent = scenes[current]?.name || '';
  $('title').hidden = !scenes[current];
  const sh = $('shint');
  if (sh) sh.hidden = scenes.length < 2;
  if (!EMBED) {
    $('smo').hidden = !scenes.length;
    if (!$('smg').hidden) smDraw();
  }
}
// The scenes the scene bar goes through, as tour indices in tour order: its cells, its counter,
// and previous and next. Every scene of the tour that isn't hidden from the bar.
const barScenes = () => scenes.map((s, i) => i).filter(i => !scenes[i].hide);
// The scene before (d = -1) or after (d = 1) the current one in the bar's order. A scene the bar
// leaves out still has the bar's scenes on either side of it in the tour as neighbours.
function barStep(d) {
  const L = barScenes(),
    k = L.indexOf(current);
  if (k >= 0) return L[k + d];
  return d < 0 ? L.filter(x => x < current).pop() : L.find(x => x > current);
}
// The project's scene bar: '' for the thumbnail strip, 'names' or 'none'.
const barKind = () => (project.bar == 'names' || project.bar == 'none' ? project.bar : '');
// A strip folded down to previous, grid and next stays folded for the rest of the visit to
// that tour, in that tab. Kept in memory as well, for a browser that refuses sessionStorage.
const sbFolds = {},
  sbKey = () => 'vrt.sbFold:' + (EMBED ? location.pathname : projectId),
  sbFolded = () => {
    const k = sbKey();
    if (!(k in sbFolds)) sbFolds[k] = ssGet(k) == '1';
    return sbFolds[k];
  };
function sbFold() {
  const k = sbKey();
  sbFolds[k] = !sbFolded();
  ssSet(k, sbFolds[k] ? '1' : '');
  renderBar();
}
// The strip itself: one row of square thumbnails that scrolls sideways. It stays in the page
// from one scene to the next and is rebuilt only when its scenes or thumbnails change. Only the
// cells within half a strip's width either side of the view hold an image (sbIO); the others
// drop theirs, so a 143-scene tour keeps some 30 thumbnails decoded, not 143.
const sbS = document.createElement('div');
sbS.id = 'sbs';
sbS.setAttribute('role', 'group');
let sbRows = [], // [index, id, thumbnail, label] of each cell as the strip shows it
  sbAt = '', // the scene the strip was last centred on, and the direction, or '' when hidden
  sbLive = false; // whether sbIO is watching the cells
const sbFace = (r, j) =>
    r[2]
      ? `<img alt="" data-src="${esc(r[2])}" draggable="false">`
      : `<span class="ph" dir="ltr">${j + 1}</span>`,
  sbCell = (r, j) =>
    `<button data-i="${r[0]}" tabindex="-1" aria-label="${esc(r[3])}">${sbFace(r, j)}</button>`;
const sbIO = new IntersectionObserver(
  es =>
    es.forEach(e => {
      const b = e.target,
        im = b.firstChild;
      b.toggleAttribute('data-near', e.isIntersecting);
      if (im.tagName != 'IMG') return;
      if (!e.isIntersecting) im.removeAttribute('src');
      else if (!im.hasAttribute('src')) im.src = im.dataset.src;
    }),
  { root: sbS, rootMargin: '0px 50%' }
);
// The cells are watched only while the strip is on screen; hidden, it holds no image. Chrome
// stops reporting on cells that were observed while their strip was not displayed, so they are
// observed again each time it shows.
function sbWatch(on) {
  sbLive = on;
  sbIO.disconnect();
  for (const b of sbS.children) {
    if (on) {
      sbIO.observe(b);
      continue;
    }
    b.removeAttribute('data-near');
    if (b.firstChild.tagName == 'IMG') b.firstChild.removeAttribute('src');
  }
}
// Scrolls the strip so that b is in its middle. scrollIntoView() would also scroll a page that
// embeds the tour, so the strip is scrolled directly, and in the next frame, when its layout is
// due anyway.
function sbCentre(b, smooth) {
  requestAnimationFrame(() => {
    if (!b.isConnected || mode != 'view') return;
    const a = b.getBoundingClientRect(),
      r = sbS.getBoundingClientRect(),
      d = a.left + a.width / 2 - (r.left + r.width / 2);
    if (Math.abs(d) >= 1)
      sbS.scrollBy({ left: d, behavior: smooth && !reduceMotion.matches ? 'smooth' : 'auto' });
  });
}
// Makes b the strip's tab stop, focuses it and brings it into view.
function sbFocus(b) {
  sbS.querySelectorAll('[tabindex="0"]').forEach(x => (x.tabIndex = -1));
  b.tabIndex = 0;
  b.focus({ preventScroll: true });
  const a = b.getBoundingClientRect(),
    r = sbS.getBoundingClientRect(),
    pad = 8;
  if (a.left < r.left + pad) sbS.scrollLeft -= r.left + pad - a.left;
  else if (a.right > r.right - pad) sbS.scrollLeft += a.right - (r.right - pad);
}
// The tour's scene bar. Previous, next and the grid button keep focus when it is redrawn, so a
// keyboard user can press Next again and again.
function renderBar() {
  const sb = $('sb'),
    L = barScenes(),
    n = L.length,
    i = current,
    k = L.indexOf(i),
    // A hidden scene, reached by a hotspot, still gets the way back into the bar's scenes.
    few = n < 2 && !(n && k < 0 && scenes[current]),
    kind = few || barKind() == 'none' ? '' : barKind() || (sbFolded() ? 'fold' : 'strip'),
    f = sb.contains(document.activeElement) && document.activeElement,
    was = f && (f.dataset.a || f.dataset.i),
    no = k < 0 ? '–' : k + 1,
    step = (a, to) =>
      `<button data-a="${a}" class="sbn" title="${esc(t('nav.' + a))}" aria-label="${esc(t('nav.' + a))}"${to == null ? ' disabled' : ''}><svg class="ic flip"><use href="#i-${a}"/></svg></button>`,
    grid = `<button data-a="grid" class="sbg" aria-haspopup="dialog"><svg class="ic"><use href="#i-grid"/></svg><span dir="ltr"></span></button>`,
    fold = `<button data-a="fold" class="sbn sbf"><svg class="ic"><use href="#i-down"/></svg></button>`;
  if (kind != 'strip' || sb.dataset.k != 'strip') {
    sbTip(null);
    if (sbLive) sbWatch(false);
    sb.dataset.k = kind;
    sbAt = '';
    sb.innerHTML = !kind
      ? ''
      : kind == 'strip'
        ? grid + fold
        : kind == 'names' && n <= MANY
          ? grid +
            L.map(
              x =>
                `<button data-i="${x}" class="${x == i ? 'on' : ''}" dir="auto">${esc(scenes[x].name)}</button>`
            ).join('')
          : step('prev', barStep(-1)) +
            grid +
            step('next', barStep(1)) +
            (kind == 'fold' ? fold : '');
    if (kind == 'strip') sb.insertBefore(sbS, sb.lastChild);
  }
  if (!kind) return;
  const g = sb.querySelector('.sbg'),
    fb = sb.querySelector('.sbf');
  g.lastChild.textContent = no + '/' + n;
  g.title = t('nav.all');
  g.setAttribute('aria-label', k < 0 ? t('nav.all') : t('nav.gridAria', { i: no, n }));
  if (fb) {
    const l = t(kind == 'fold' ? 'nav.showBar' : 'nav.hideBar');
    fb.title = l;
    fb.setAttribute('aria-label', l);
    fb.classList.toggle('up', kind == 'fold');
    fb.setAttribute('aria-expanded', kind == 'strip');
    if (kind == 'strip') fb.setAttribute('aria-controls', 'sbs');
  }
  if (kind == 'strip') renderStrip(L, k);
  if (was && !sb.contains(document.activeElement)) {
    const b = sb.querySelector(`[data-a="${was}"], [data-i="${was}"]`);
    if (b && sbS.contains(b)) sbFocus(b);
    else (b && !b.disabled ? b : g).focus({ preventScroll: true });
  }
  // Centre the active scene in a bar of names, which scrolls as a whole.
  const on = kind == 'names' && mode == 'view' && sb.querySelector('.on');
  if (on) {
    const a = on.getBoundingClientRect(),
      b = sb.getBoundingClientRect();
    sb.scrollLeft += a.left + a.width / 2 - (b.left + b.width / 2);
  }
}
function renderStrip(L, k) {
  sbS.setAttribute('aria-label', t('nav.strip'));
  const rows = L.map((x, j) => [
      x,
      scenes[x].id,
      thumbOf(scenes[x]) || '',
      t('nav.cell', { n: j + 1, name: scenes[x].name }),
    ]),
    same = rows.length == sbRows.length && rows.every((r, j) => r[1] === sbRows[j][1]);
  if (!same) {
    sbIO.disconnect();
    sbS.innerHTML = rows.map(sbCell).join('');
    sbLive = false;
  } else
    // A thumbnail made or a scene renamed: only that cell is touched.
    rows.forEach((r, j) => {
      const b = sbS.children[j],
        o = sbRows[j];
      b.dataset.i = r[0];
      if (r[3] !== o[3]) b.setAttribute('aria-label', r[3]);
      if (r[2] === o[2]) return;
      b.firstChild.outerHTML = sbFace(r, j);
      const im = b.firstChild;
      if (im.tagName == 'IMG' && b.hasAttribute('data-near')) im.src = im.dataset.src;
    });
  sbRows = rows;
  const cells = sbS.children,
    on = cells[k];
  sbS.querySelector('[aria-current]')?.removeAttribute('aria-current');
  on?.setAttribute('aria-current', 'true');
  // The tab stop follows the scene on screen, unless the keyboard is in the strip.
  if (!sbS.contains(document.activeElement)) {
    sbS.querySelectorAll('[tabindex="0"]').forEach(x => (x.tabIndex = -1));
    (on || cells[0]).tabIndex = 0;
  }
  if (sbLive != (mode == 'view')) sbWatch(mode == 'view');
  // Shown again, or turned round by a change of language, it centres at once; a new scene
  // glides into the middle.
  const at = current + (isRTL() ? 'r' : 'l');
  if (mode != 'view') sbAt = '';
  else if (on && sbAt != at) {
    sbCentre(on, sbAt.slice(-1) == at.slice(-1));
    sbAt = at;
  }
}
// Arrows move along the strip, in the reading direction; Enter and Space open the scene.
sbS.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const c = [...sbS.children],
    i = c.indexOf(document.activeElement);
  if (i < 0) return;
  const rtl = isRTL(),
    go = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
  let k;
  if (go != null) k = i + go;
  else if (e.key == 'Home') k = 0;
  else if (e.key == 'End') k = c.length - 1;
  else return;
  e.preventDefault();
  if (c[k]) sbFocus(c[k]);
});
// A thumbnail's scene name: after a moment under a mouse, at once for the keyboard. Touch has
// no hover, and holding a finger on the strip is how it scrolls.
let sbTipT = 0,
  sbTipKb = null; // the cell whose name shows for the keyboard
const fineHover = matchMedia('(hover: hover) and (pointer: fine)');
function sbTip(b, wait, kb) {
  clearTimeout(sbTipT);
  const tip = $('sbt');
  sbTipKb = b && kb ? b : null;
  if (!b || !scenes[+b.dataset.i]) {
    tip.hidden = true;
    return;
  }
  if (wait && tip.hidden) {
    sbTipT = setTimeout(() => sbTip(b), wait);
    return;
  }
  tip.textContent = scenes[+b.dataset.i].name;
  tip.hidden = false;
  const st = $('stage').getBoundingClientRect(),
    a = b.getBoundingClientRect(),
    w = tip.offsetWidth,
    x = a.left + a.width / 2 - st.left;
  tip.style.left = Math.min(Math.max(x, w / 2 + 8), st.width - w / 2 - 8) + 'px';
  tip.style.bottom = st.bottom - a.top + 8 + 'px';
}
sbS.addEventListener('pointerover', e => {
  const b = e.target.closest('button');
  if (b && e.pointerType == 'mouse' && fineHover.matches) sbTip(b, 300);
});
sbS.addEventListener('pointerleave', () => sbTip(null));
sbS.addEventListener('pointerdown', () => sbTip(null));
sbS.addEventListener('focusin', e => {
  // Safari before 15.4 throws on :focus-visible; it gets no name for the keyboard.
  try {
    if (e.target.matches(':focus-visible')) sbTip(e.target, 0, true);
  } catch (x) {}
});
sbS.addEventListener('focusout', () => sbTip(null));
// A scroll moves the keyboard's name along with its cell, and puts a mouse's away.
sbS.addEventListener('scroll', () => sbTip(sbTipKb, 0, true), { passive: true });
// Bottom corners, the floor plan, the notes card and the toasts sit above the bar.
// A strip that changes width, as a phone turns, centres the current scene again.
let sbW = 0;
new ResizeObserver(() => {
  const sb = $('sb');
  $('root').style.setProperty('--sb-h', sb.offsetHeight + 'px');
  const on = sb.dataset.k == 'strip' && sbS.querySelector('[aria-current]');
  if (on && sbW && sbS.clientWidth != sbW && mode == 'view') sbCentre(on);
  sbW = sbS.clientWidth;
}).observe($('sb'));
// A hidden note stays in the list, dimmed and marked, so it can be selected and shown again.
function renderHotspotList() {
  $('hlist').innerHTML = (scenes[current]?.hs || [])
    .map(h => {
      const k = isNote(h) ? 'note' : h.type;
      return `<button data-id="${esc(h.id)}" class="${h.id == selId ? 'on' : ''}${h.off ? ' off' : ''}"><svg class="ic${k == 'link' ? ' flip' : ''}"><use href="#i-${k == 'note' ? 'text' : k}"/></svg><span dir="auto">${esc(oneLine(h.label) || t('hs.' + k))}</span>${h.off ? `<svg class="ic" role="img" aria-label="${esc(t('txt.isHidden'))}"><use href="#i-eyeoff"/></svg>` : ''}</button>`;
    })
    .join('');
}
// Hides a text note from the panorama, or shows it again. A note can be hidden from any
// scene through the Texts screen, so it is found by its scene here, not by the selection.
function setNoteOff(s, h, off) {
  if (!isNote(h) || !s?.hs.includes(h) || !!h.off == off) return;
  if (off) h.off = true;
  else delete h.off;
  if (s === scenes[current]) buildHotspots();
  ui();
  save();
  if (!$('txm').hidden) renderTexts();
}
function toggleNote(h) {
  const s = scenes[current],
    pid = projectId;
  setNoteOff(s, h, !h.off);
  if (h.off)
    toast(t('msg.noteHidden'), {
      action: { label: t('act.showNote'), fn: () => pid == projectId && setNoteOff(s, h, false) },
    });
}
// A hotspot's look: everything about how it is drawn, but not what it says, where it leads,
// where it sits or which way it points. The project keeps the look of the last link and the
// last info hotspot the author styled, as look.link and look.info; a new hotspot of the same
// kind starts from it, so a tour of many scenes needs its arrows styled only once.
const LOOK = ['shape', 'icon', 'color', 'size', 'ts', 'box', 'fix', 'lp', 'hov', 'fl', 'wl'];
// The kind a look belongs to: links, info hotspots, and text notes, which are info hotspots
// with their own marker and keep a look of their own.
const lookKind = h => (isNote(h) ? 'note' : h.type);
const lookOf = h => Object.fromEntries(LOOK.filter(k => h[k] !== undefined).map(k => [k, h[k]]));
const sameLook = (a, b) => LOOK.every(k => a[k] === b[k]);
const updateHotspot = o => {
  const h = selHotspot();
  Object.assign(h, o);
  project.look = { ...project.look, [lookKind(h)]: lookOf(h) };
  buildHotspots();
  renderHotspotList();
  save();
  if (txOpen()) renderTexts();
};
const bind = (id, ev, f) => {
  const e = $(id);
  if (e) e.addEventListener(ev, f);
};
// A link's destination, as its scene's thumbnail and name, with a way to change it in the
// scene grid, and to add a link back from there when it has none.
function destCard(h) {
  const to = scenes.find(s => s.id == h.to),
    back = to?.hs.some(x => x.type == 'link' && x.to == scenes[current].id),
    th = to && thumbOf(to);
  return `<div class="fld" id="pdst"><span class="lb" id="pdsl">${t('f.target')}</span><div class="dst">${th ? `<img src="${esc(th)}" alt="">` : '<span class="ph"></span>'}<span class="nm" dir="auto">${esc(to?.name || '')}</span></div><button id="ptc" aria-haspopup="dialog" aria-describedby="pdsl">${t('dest.change')}</button>${to ? (back ? `<p class="hint">${t('dest.hasBack')}</p>` : `<button id="ptb">${t('dest.addBack')}</button>`) : ''}</div>`;
}
function renderHotspotProps() {
  const h = selHotspot(),
    p = $('hprops');
  $('hint2').textContent = placing ? t('hint.clickPano') : '';
  if (!h) {
    p.innerHTML = '';
    return;
  }
  const rng = (id, key, min, max, step, v, out) =>
    `<label id="${id}w"><span class="lrow"><span>${t(key)}</span><output id="${id}v" dir="ltr">${out}</output></span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${esc(v)}"></label>`;
  // A text note is its text and a marker: it has no popup text, shape, side or hover choice.
  const note = isNote(h);
  p.innerHTML =
    (note
      ? `<label>${t('f.noteText')}<textarea id="pl" rows="3" dir="auto" placeholder="${esc(t('f.notePhTxt'))}">${esc(h.label)}</textarea></label><button id="poff"><svg class="ic"><use href="#i-${h.off ? 'eye' : 'eyeoff'}"/></svg><span>${t(h.off ? 'act.showNote' : 'act.hideNote')}</span></button>`
      : `<label>${t('f.label')}<textarea id="pl" rows="2" dir="auto" placeholder="${esc(t('f.labelPh'))}">${esc(h.label)}</textarea></label>`) +
    (h.type == 'link'
      ? destCard(h)
      : note
        ? ''
        : `<label>${t('f.text')}<textarea id="px" rows="3" dir="auto">${esc(h.text)}</textarea></label>`) +
    `<label id="psw">${t('f.shape')}<select id="ps">${SHAPES.filter(k => k != 'img' && k != 'txt')
      .map(
        k =>
          `<option value="${k}" ${k == h.shape ? 'selected' : ''}>${esc(t('shape.' + k))}</option>`
      )
      .join('')}${(project.icons || [])
      .map(
        ic =>
          `<option value="img:${esc(ic.id)}" ${h.shape == 'img' && h.icon == ic.id ? 'selected' : ''} dir="auto">${esc(ic.name || t('shape.img'))}</option>`
      )
      .join('')}</select></label>
  <label class="btn" id="pifw" for="pif"><svg class="ic"><use href="#i-image"/></svg><span>${t('act.upIcon')}</span></label><input id="pif" type="file" accept="image/png,image/webp,image/svg+xml,image/gif,image/jpeg" hidden>
  <label class="opt" id="pflw"><input type="checkbox" id="pfl" ${h.fl ? 'checked' : ''}><span>${t('f.floor')}</span></label>
  <label class="opt" id="pwlw"><input type="checkbox" id="pwl" ${onWall(h) ? 'checked' : ''}><span>${t('f.wall')}</span></label>
  ${rng('pr', 'f.rotation', -180, 180, 5, h.rot || 0, (h.rot || 0) + '°')}
  <label id="pcw">${t('f.color')}<input id="pc" type="color" value="${esc(h.color)}"></label>
  ${rng('pz', 'f.size', 0.5, 2.5, 0.1, h.size, '×' + h.size)}
  <label class="opt"><input type="checkbox" id="pk" ${h.fix ? 'checked' : ''}><span>${t('f.keepSize')}</span></label>
  <label id="plpw">${t('f.labelPos')}<select id="plp">${['b', 't', 'l', 'r']
    .map(
      k =>
        `<option value="${k}" ${k == (h.lp || 'b') ? 'selected' : ''}>${esc(t('lp.' + k))}</option>`
    )
    .join('')}</select></label>
  ${rng('pf', 'f.textSize', 0.6, 2, 0.1, h.ts || 1, '×' + (h.ts || 1))}
  <label class="opt"><input type="checkbox" id="pb" ${h.box !== false ? 'checked' : ''}><span>${t('f.labelBox')}</span></label>
  <label class="opt" id="phvw"><input type="checkbox" id="phv" aria-describedby="phvh" ${h.hov ? 'checked' : ''}><span>${t('f.labelHover')}</span></label>
  <p id="phvh" class="hint">${t('hint.labelHover')}</p>
  <div id="plk"><button id="plkb" aria-expanded="false" aria-controls="plkm"><svg class="ic"><use href="#i-look"/></svg><span>${t('act.applyLook')}</span></button>
  <div id="plkm" hidden><p class="hint">${t('hint.look')}</p>${lookScopes(h)
    .map(k => `<button data-k="${k}">${esc(t(lookLabel(h, k)))}</button>`)
    .join('')}</div>
  <div id="plkc" hidden><p id="plkq" role="status"></p><div class="row"><button id="plky" class="pri">${t('act.apply')}</button><button id="plkn">${t('act.cancel')}</button></div></div></div>
  <p id="hint3">${t('hint.dragHs')}</p>
  <div class="row"><button id="pdup" title="${esc(t('act.dupTitle'))}"><svg class="ic"><use href="#i-dup"/></svg><span>${t('act.dup')}</span></button><button id="pcopy" title="${esc(t('act.copyTitle'))}"><svg class="ic"><use href="#i-copy"/></svg><span>${t('act.copy')}</span></button></div>
  <button id="pd" class="dng">${t('act.delHs')}</button>`;
  // Only an arrow or a custom icon has a direction, neither a custom icon nor a text-only
  // hotspot takes a colour, and a text-only hotspot's size already sets its text size. A
  // text-only hotspot is its own label, so it can't lie down, and its label has no side and
  // can't hide.
  const fit = () => {
    const h = selHotspot(),
      s = h?.shape,
      none = s == 'none',
      note = s == 'txt';
    $('prw').hidden = !TURNS.includes(s);
    $('pcw').hidden = none || s == 'img';
    $('pfw').hidden = $('plpw').hidden = none;
    $('pflw').hidden = $('pwlw').hidden = $('phvw').hidden = none || note;
    $('phvh').hidden = none || note || !h?.hov;
    $('psw').hidden = $('pifw').hidden = note;
    $('pfl').checked = !!h?.fl;
    $('pwl').checked = !!h && onWall(h);
  };
  fit();
  bind('pl', 'input', e => updateHotspot({ label: e.target.value }));
  bind('ptc', 'click', () => chooseDest(selHotspot(), false));
  bind('ptb', 'click', () => {
    const h = selHotspot(),
      to = scenes.find(s => s.id == h.to);
    if (to && addReturnLink(scenes[current], h, to)) renderHotspotProps();
  });
  bind('poff', 'click', () => toggleNote(selHotspot()));
  bind('px', 'input', e => updateHotspot({ text: e.target.value }));
  bind('ps', 'change', e => {
    const v = e.target.value,
      h = selHotspot(),
      o = v.startsWith('img:') ? { shape: 'img', icon: v.slice(4) } : { shape: v, icon: undefined };
    // A floor spot is made to lie on the floor, so choosing one lays it down, unless that would
    // move it or it hangs on a wall; the checkbox stands it up again.
    if (o.shape == 'none') o.fl = o.wl = undefined;
    else if (
      o.shape == 'spot' &&
      h.shape != 'spot' &&
      !h.wl &&
      !layClamp({ ...h, ...o, fl: true }, undefined, 1)
    )
      o.fl = true;
    updateHotspot(o);
    fit();
  });
  // On the floor and on a wall exclude each other: ticking one unticks the other.
  const lay = (k, on) => {
    const o = { ...selHotspot(), fl: undefined, wl: undefined };
    o[k] = on || undefined;
    const moved = layClamp(o);
    updateHotspot({ fl: o.fl, wl: o.wl, u: o.u, v: o.v });
    fit();
    if (moved) toast(clampNote(o));
  };
  bind('pfl', 'change', e => lay('fl', e.target.checked));
  bind('pwl', 'change', e => lay('wl', e.target.checked));
  bind('plp', 'change', e =>
    updateHotspot({ lp: e.target.value == 'b' ? undefined : e.target.value })
  );
  bind('phv', 'change', e => {
    updateHotspot({ hov: e.target.checked || undefined });
    fit();
  });
  bind('pif', 'change', e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (f) addIcon(f);
  });
  bind('pc', 'input', e => updateHotspot({ color: e.target.value }));
  bind('pr', 'input', e => {
    updateHotspot({ rot: +e.target.value });
    $('prv').value = e.target.value + '°';
  });
  bind('pz', 'input', e => {
    updateHotspot({ size: +e.target.value });
    $('pzv').value = '×' + e.target.value;
  });
  bind('pf', 'input', e => {
    updateHotspot({ ts: +e.target.value });
    $('pfv').value = '×' + e.target.value;
  });
  bind('pb', 'change', e => updateHotspot({ box: e.target.checked }));
  bind('pk', 'change', e => updateHotspot({ fix: e.target.checked }));
  // Apply look to…: a choice of hotspots, then the count to confirm, inline.
  let lookK = null;
  const lookShut = () => {
    lookK = null;
    $('plkm').hidden = $('plkc').hidden = true;
    $('plkb').setAttribute('aria-expanded', 'false');
    $('plkb').focus();
  };
  bind('plkb', 'click', () => {
    const on = $('plkm').hidden && $('plkc').hidden;
    if (!on) return lookShut();
    $('plkm').hidden = false;
    $('plkb').setAttribute('aria-expanded', 'true');
    $('plkm').querySelector('button').focus();
  });
  bind('plkm', 'click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const h = selHotspot(),
      n = lookTargets(h, b.dataset.k).filter(([, x]) => !sameLook(x, h)).length;
    lookK = n ? b.dataset.k : null;
    $('plkm').hidden = true;
    $('plkc').hidden = false;
    $('plkq').textContent = n ? t('look.confirm', { n }) : t('look.none');
    $('plky').hidden = !n;
    (n ? $('plky') : $('plkn')).focus();
  });
  bind('plky', 'click', () => {
    const k = lookK;
    lookShut();
    if (k) applyLook(selHotspot(), k);
    $('plkb')?.focus();
  });
  bind('plkn', 'click', lookShut);
  bind('plk', 'keydown', e => {
    if (e.key != 'Escape' || ($('plkm').hidden && $('plkc').hidden)) return;
    e.stopPropagation();
    lookShut();
  });
  bind('pd', 'click', deleteHotspot);
  bind('pdup', 'click', duplicateHotspot);
  bind('pcopy', 'click', copyHotspot);
}
// ── apply look ──
// Where h's look can go: hotspots of its type in this scene or in the tour, and for a custom
// icon, the hotspots with that icon anywhere in the tour.
function lookScopes(h) {
  return ['scene', 'tour', ...(h.shape == 'img' ? ['icon'] : [])];
}
function lookLabel(h, k) {
  return k == 'icon'
    ? 'look.sameIcon'
    : 'look.' + k + { link: '', info: 'Info', note: 'Note' }[lookKind(h)];
}
// The hotspots, as [scene, hotspot], that choice k reaches from h, h aside.
function lookTargets(h, k) {
  const out = [];
  scenes.forEach((s, i) => {
    if (k == 'scene' && i != current) return;
    for (const x of s.hs)
      if (
        x !== h &&
        (k == 'icon' ? x.shape == 'img' && x.icon == h.icon : lookKind(x) == lookKind(h))
      )
        out.push([s, x]);
  });
  return out;
}
// x with the look l, as a new object; the look fields l lacks are dropped.
function withLook(x, l) {
  const n = { ...x };
  for (const k of LOOK) l[k] === undefined ? delete n[k] : (n[k] = l[k]);
  return n;
}
// Gives h's look to the hotspots choice k reaches, as one step of undo, and offers to undo it
// from the message too. A hotspot laid on the floor or a wall may have to move to stay there.
function applyLook(h, k) {
  if (!h) return;
  const l = lookOf(h),
    pid = projectId,
    hit = new Set(lookTargets(h, k).map(([, x]) => x)),
    done = []; // [scene id, the hotspot before, after, whether it moved]
  let moved = false;
  // Edits waiting for their snapshot get theirs first, so this is a step of its own.
  snapshotNow();
  for (const s of scenes) {
    if (!s.hs.some(x => hit.has(x) && !sameLook(x, l))) continue;
    s.hs = s.hs.map(x => {
      if (!hit.has(x) || sameLook(x, l)) return x;
      const n = withLook(x, l),
        m = layClamp(n, s.lq || NO_TILT);
      if (m) moved = true;
      done.push([s.id, x, n, m]);
      return n;
    });
  }
  if (!done.length) return;
  project.look = { ...project.look, [lookKind(h)]: l };
  buildHotspots();
  ui();
  save();
  snapshotNow();
  toast(t('msg.lookApplied', { n: done.length }) + (moved ? ' ' + t('look.moved') : ''), {
    action: { label: t('act.undo'), fn: () => unapplyLook(pid, done) },
  });
}
// Puts back the look each hotspot had, and the place of those the look moved, leaving
// whatever else was edited since. A hotspot untouched since comes back exactly as it was, its
// fields in their old order.
function unapplyLook(pid, done) {
  if (pid != projectId) return;
  const by = new Map(done.map(r => [r[0] + '\n' + r[2].id, r])),
    look = new Set(LOOK),
    lookAt = new Set([...LOOK, 'u', 'v']);
  snapshotNow();
  for (const s of scenes) {
    if (!s.hs.some(x => by.has(s.id + '\n' + x.id))) continue;
    s.hs = s.hs.map(x => {
      const r = by.get(s.id + '\n' + x.id);
      if (!r) return x;
      const was = r[1],
        own = r[3] ? lookAt : look,
        o = {};
      for (const k of Object.keys(was)) o[k] = own.has(k) ? was[k] : x[k];
      for (const k of Object.keys(x)) if (!(k in o) && !own.has(k)) o[k] = x[k];
      return o;
    });
  }
  buildHotspots();
  ui();
  save();
  snapshotNow();
}
// ── custom icons ──
// Raster icons are re-encoded as PNG at up to ICON_MAX_PX, keeping transparency. SVG is drawn
// into a PNG once here too: a vector image drawn onto a canvas can stop that canvas being
// uploaded to the GPU in some browsers, and every hotspot is a canvas texture.
async function readIcon(f) {
  if (f.type != 'image/svg+xml') return readLogo(f, ICON_MAX_PX);
  const { img, ar } = await readLogo(f),
    im = await loadImg(img, false),
    c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(ar >= 1 ? ICON_MAX_PX : ICON_MAX_PX * ar));
  c.height = Math.max(1, Math.round(ar >= 1 ? ICON_MAX_PX / ar : ICON_MAX_PX));
  // An SVG with only a viewBox has no size of its own, which some browsers refuse to draw.
  im.width = c.width;
  im.height = c.height;
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  return { img: c.toDataURL('image/png'), ar };
}
// Adds an icon to the project, reusing an identical one already there, and gives it to the
// selected hotspot if that is still the one selected once the file has been read.
async function addIcon(f) {
  if (f.size > 2e6) {
    toast(t('msg.iconBig'));
    return;
  }
  const h = selHotspot();
  try {
    const { img, ar } = await readIcon(f),
      icons = project.icons || (project.icons = []);
    let ic = icons.find(x => x.img == img);
    if (!ic) {
      ic = {
        id: uid(),
        name: f.name.replace(/\.[^.]+$/, '').slice(0, 60),
        img,
        ar: +ar.toFixed(4),
      };
      icons.push(ic);
    }
    if (h && selHotspot() === h) updateHotspot({ shape: 'img', icon: ic.id });
    else save();
    renderHotspotProps();
  } catch (x) {
    toast(t('msg.imgFail'));
  }
}
// ── copy, paste, duplicate ──
// A copied hotspot keeps its look and text, so a styled arrow or a note can be repeated across
// a long tour. It is held in memory only, and survives switching scenes and projects.
let hsClip = null;
function deleteHotspot() {
  const h = selHotspot();
  if (!h) return;
  const s = scenes[current],
    pid = projectId;
  takeHs(s, x => x === h);
  selId = null;
  buildHotspots();
  ui();
  save();
  toast(t('msg.hsDel'), {
    action: { label: t('act.undo'), fn: () => undeleteHotspot(pid, s.id, h) },
  });
}
// Puts a deleted hotspot back where it was in its scene's list, and shows it selected. A link
// whose destination has been deleted since waits in heldLinks until that scene comes back.
async function undeleteHotspot(pid, sid, h) {
  const i = scenes.findIndex(s => s.id == sid);
  if (pid != projectId || i < 0 || scenes[i].hs.some(x => x.id == h.id)) return;
  if (h.type == 'link' && !scenes.some(s => s.id == h.to)) {
    heldLinks.push([sid, h]);
    return;
  }
  const s = scenes[i];
  putHs(s, h);
  save();
  if (i != current) await showScene(i);
  if (scenes[current] !== s) return;
  selId = h.id;
  placing = null;
  buildHotspots();
  ui();
}
function copyHotspot() {
  const h = selHotspot();
  if (!h) return;
  // A custom icon travels with the copy, so it can be pasted into another project.
  const ic = h.shape == 'img' && projectIcon(h.icon);
  hsClip = { h: JSON.parse(JSON.stringify(h)), from: scenes[current].id, icon: ic && { ...ic } };
  syncPaste();
  toast(t('msg.hsCopied'));
}
// The direction the camera faces, in panorama coordinates.
function viewUV() {
  const d = new THREE.Vector3();
  camera.getWorldDirection(d);
  return vecToUV(d);
}
// Adds a copy of h to the current scene at p. A link can't lead to the scene it sits in: one
// pasted into its own destination leads back to the scene it was copied from, which is what
// a return arrow needs, and one whose destination is gone leads to the first other scene.
function addHotspotCopy(h, from, p, icon) {
  const s = scenes[current];
  if (!s) return;
  const n = { ...JSON.parse(JSON.stringify(h)), id: uid(), ...p },
    moved = layClamp(n);
  if (n.shape == 'img' && !projectIcon(n.icon)) {
    if (icon) (project.icons || (project.icons = [])).push({ ...icon });
    else n.shape = 'arrow';
  }
  if (n.type == 'link') {
    const ok = id => id && id != s.id && scenes.some(x => x.id == id);
    if (!ok(n.to)) n.to = ok(from) ? from : scenes.find(x => x.id != s.id)?.id;
    if (!n.to) {
      toast(t('msg.needTwoScenes'));
      return;
    }
  }
  s.hs.push(n);
  selId = n.id;
  placing = null;
  buildHotspots();
  ui();
  save();
  if (moved) toast(clampNote(n));
}
// ── a link's destination and its way back ──
// Placing a link opens the scene grid to choose where it leads, as Kuula asks for a post; a
// link closed without a choice right after it was placed is taken away again. With "Add a
// link back" ticked, the chosen scene gets a link to this one too.
function chooseDest(h, fresh) {
  const from = scenes[current];
  openGrid(fresh ? glCanvas : $('ptc'), {
    to: fresh ? null : h.to,
    fn: (to, back) => {
      if (to === from || scenes[current] !== from || !from.hs.includes(h)) return;
      selId = h.id;
      updateHotspot({ to: to.id });
      if (back) addReturnLink(from, h, to);
      renderHotspotProps();
    },
    cancel: fresh
      ? () => {
          if (!from.hs.includes(h)) return;
          from.hs = from.hs.filter(x => x !== h);
          if (selId == h.id) selId = null;
          buildHotspots();
          ui();
          save();
        }
      : null,
  });
}
// Adds to scene to a link back to scene from, for link h, unless one is there already. It
// points the way the visitor came: exactly opposite h when both scenes have a north, or else
// behind the view the visitor lands on, which is where the walk puts the way back as well
// (see arrivalHeading). It takes h's look and height, and its label, when h has one, names the
// scene it leads back to.
function addReturnLink(from, h, to) {
  if (to.hs.some(x => x.type == 'link' && x.to == from.id)) {
    toast(t('msg.backExists', { name: to.name }));
    return null;
  }
  const u = from.n != null && to.n != null ? h.u - from.n + to.n + 0.5 : (to.u0 || 0) + 0.5,
    b = {
      ...JSON.parse(JSON.stringify(h)),
      id: uid(),
      to: from.id,
      u: ((u % 1) + 1) % 1,
      label: h.label.trim() ? from.name : '',
    };
  layClamp(b, to.lq || NO_TILT);
  to.hs = [...to.hs, b];
  save();
  const pid = projectId;
  toast(t('msg.backAdded', { name: to.name }), {
    action: { label: t('act.goThere'), fn: () => pid == projectId && goToHotspot(to.id, b.id) },
  });
  return b;
}
// Opens the scene a hotspot is in, turns the view to it and selects it.
async function goToHotspot(sid, hid) {
  const i = scenes.findIndex(s => s.id == sid);
  if (i < 0) return;
  if (i != current) await showScene(i);
  const h = scenes[current]?.id == sid && scenes[current].hs.find(x => x.id == hid);
  if (!h) return;
  const d = sphereToVec(h.u, h.v, 1).applyQuaternion(sceneQuat());
  yaw = Math.atan2(-d.x, -d.z);
  pitch = Math.max(-1.5, Math.min(1.5, Math.asin(d.y)));
  selId = hid;
  buildHotspots();
  ui();
}
const pasteHotspot = () => hsClip && addHotspotCopy(hsClip.h, hsClip.from, viewUV(), hsClip.icon);
// The duplicate lands a little to one side, so it doesn't hide the original.
function duplicateHotspot() {
  const h = selHotspot();
  if (h) addHotspotCopy(h, scenes[current].id, { u: (h.u + 0.02) % 1, v: h.v });
}
function syncPaste() {
  $('hpaste').hidden = !hsClip;
}
$('hpaste').onclick = pasteHotspot;
// The capture time is the camera's local clock with no zone, so it is formatted as UTC to
// show exactly what the camera recorded.
function fmtTaken(s) {
  const [y, mo, d, h, mi] = s.split(/[-T:]/).map(Number);
  return new Date(Date.UTC(y, mo - 1, d, h, mi)).toLocaleString(
    LANG == 'ar' ? 'ar-u-nu-latn' : 'en-GB',
    {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }
  );
}
const fmtGps = g => g.lat.toFixed(5) + ', ' + g.lon.toFixed(5);
const mapUrl = g => 'https://www.google.com/maps/search/?api=1&query=' + g.lat + ',' + g.lon;
// Capture date and position: under the title on the stage when the author shows them, and
// always as a note in the scene settings so the author knows what the photo carries.
function syncMeta() {
  const s = scenes[current],
    has = !!(s && (s.taken || s.gps));
  $('meta').hidden = !(project.meta && has);
  if (has) {
    $('mdate').textContent = s.taken ? fmtTaken(s.taken) : '';
    $('mdate').hidden = !s.taken;
    const a = $('mgps');
    a.hidden = !s.gps;
    if (s.gps) {
      a.textContent = fmtGps(s.gps);
      a.href = mapUrl(s.gps);
      a.title = t('act.openMap');
    } else a.removeAttribute('href');
  }
  if (EMBED) return;
  $('metaon').checked = !!project.meta;
  syncImage();
}
// ───────────── the scene's image: information, replace, download ─────────────
// What the image is (the file it was made from, the copies kept, when and with what it was
// taken) in a block that folds to one line, and the two things to do with it: replace it,
// keeping everything placed on it, or download the best copy kept. The original file itself
// is not kept, and the hint under the buttons says so.
const LOW_RES = 6000, // narrower originals look soft when a detail is zoomed in on
  blobPx = new WeakMap(); // Blob → [w, h] from its JPEG header, read once
const fmtMB = n => t('f.mb', { n: (n / 1048576).toFixed(1) }),
  fmtPx = (w, h) => t('f.px', { w, h });
// A stored copy's pixel size, or null until its header has been read; the panel is drawn
// again once it has.
function pxOf(b) {
  if (!b) return null;
  if (!blobPx.has(b)) {
    blobPx.set(b, null);
    jpegSize(b).then(d => {
      blobPx.set(b, d);
      const s = scenes[current];
      if (d && s && (s.blob === b || s.hdBlob === b)) syncImage();
    });
  }
  return blobPx.get(b);
}
let repBusy = false, // a replacement image is being read
  repAsk = null; // { sid, f, h, cap, ratio } while one that isn't 2:1 waits for a choice
function syncImage() {
  const s = scenes[current];
  if (!s) return;
  if (repAsk && repAsk.sid != s.id) repAsk = null;
  const o = s.src || {},
    lo = pxOf(s.blob),
    hi = pxOf(s.hdBlob),
    unk = `<span class="unk">${esc(t('f.unknown'))}</span>`,
    join = a => a.filter(Boolean).join(' · '),
    // Values break between their parts only, never inside "8192 × 4096".
    nw = v => v && `<span class="nw">${esc(v)}</span>`,
    copy = (b, d) => join([nw(d && fmtPx(d[0], d[1])), nw(b && fmtMB(b.size))]),
    // A file name keeps its own direction inside either language.
    orig = join([
      o.name && `<bdi>${esc(o.name)}</bdi>`,
      nw(o.w && o.h0 && fmtPx(o.w, o.h0)),
      nw(o.bytes != null && fmtMB(o.bytes)),
      nw(o.type && o.type.replace(/^image\//, '').toUpperCase()),
    ]),
    rows = [
      ['f.original', orig || unk],
      ['f.stored', copy(s.blob, lo) || unk],
      ['f.hdCopy', s.hdBlob ? copy(s.hdBlob, hi) : esc(t('f.none'))],
      ['f.takenAt', s.taken ? esc(fmtTaken(s.taken)) : unk],
      // In a left-to-right isolate: the Arabic interface would otherwise show "lon, lat".
      [
        'f.place',
        s.gps
          ? `<a href="${esc(mapUrl(s.gps))}" target="_blank" rel="noopener" dir="ltr" title="${esc(t('act.openMap'))}">${esc(fmtGps(s.gps))}</a>`
          : unk,
      ],
      ['f.camera', s.cam ? `<bdi>${esc(s.cam)}</bdi>` : unk],
    ];
  $('sinfol').innerHTML = rows.map(([k, v]) => `<dt>${esc(t(k))}</dt><dd>${v}</dd>`).join('');
  // Folded, one line: the original's size and weight, or the stored copy's, and the date.
  $('sinfos').textContent = join([
    o.w && o.h0 ? fmtPx(o.w, o.h0) : lo && fmtPx(lo[0], lo[1]),
    o.bytes != null ? fmtMB(o.bytes) : s.blob && fmtMB(s.blob.size),
    s.taken && fmtTaken(s.taken),
  ]);
  // Only a panorama: a photo laid flat is small on the sphere at any resolution.
  const r = o.w / o.h0;
  $('slow').hidden = !(o.w < LOW_RES && r >= 1.7 && r <= 2.4);
  const best = s.hdBlob || s.blob,
    bp = s.hdBlob ? hi : lo;
  $('sdl').disabled = !best;
  $('sdls').textContent = best ? join([bp && fmtPx(bp[0], bp[1]), fmtMB(best.size)]) : '';
  // Kept focusable while busy, so focus stays on it through a replace.
  $('srep').setAttribute('aria-disabled', repBusy);
  setText($('srept'), t(repBusy ? 'act.replacing' : 'act.replaceImg'));
  const a = repAsk,
    box = $('srask');
  box.hidden = !a;
  if (!a) return;
  const near = a.ratio >= 1.7 && a.ratio <= 2.4,
    had = box.contains(document.activeElement) && document.activeElement.dataset.a;
  $('srq').textContent = t('iq.flat', { r: a.ratio.toFixed(1) + ' : 1' });
  $('sra').innerHTML = (near ? ['stretch', 'flat', 'cancel'] : ['flat', 'cancel'])
    .map(
      (k, i) =>
        `<button data-a="${k}"${i ? '' : ' class="pri"'}>${esc(t({ stretch: 'iq.stretch', flat: 'iq.asFlat', cancel: 'act.cancel' }[k]))}</button>`
    )
    .join('');
  if (had) $('sra').querySelector(`[data-a="${had}"]`)?.focus();
}
// A scene's image changed (replaced, or a replace undone): its texture is made again. The old
// one stays on screen until the new one is ready, so the view neither flashes nor moves, and is
// released then. A scene that isn't on show only drops its texture.
// A second change while the first is loading (a replace undone at once) takes over: the texture
// on show is still the one from before both, and only the latest call swaps it.
const swaps = {}; // scene id → { old, n } while a swap is under way
async function swapPano(id) {
  const w = swaps[id] || (swaps[id] = { old: textures[id], n: 0 }),
    n = ++w.n,
    old = w.old,
    // Released once nothing draws it: a fade may still be showing it.
    free = () => {
      if (!old) return;
      if (old === sphereMat.map || old === fadeMesh.material.map) setTimeout(free, 1000);
      else old.dispose();
    };
  // A texture of the image in between, loaded but never shown, goes now.
  if (textures[id] && textures[id] !== old && textures[id] !== sphereMat.map)
    textures[id].dispose();
  delete textures[id];
  delete texLoads[id]; // a decode of the old image still running is now stale
  urgentIds.delete(id);
  texOrder = texOrder.filter(x => x != id);
  await null; // undo sets the current scene after asking for this
  if (n != w.n) return;
  const i = scenes.findIndex(x => x.id == id),
    done = () => {
      delete swaps[id];
      free();
    };
  if (i < 0 || i != current) return done();
  if (!old || sphereMat.map !== old) {
    done();
    return showScene(i);
  }
  let tex = null;
  busy(1);
  try {
    tex = await loadTexture(scenes[i], true);
  } catch (e) {}
  busy(-1);
  if (n != w.n) return; // a newer change is loading its own
  // Left meanwhile: the new texture waits in the cache, or goes with a deleted scene.
  if (scenes[current]?.id != id) {
    if (!scenes.some(x => x.id == id)) dropTexture(id);
    return done();
  }
  if (sphereMat.map === old) {
    sphereMat.map = tex;
    sphereMat.needsUpdate = true;
    if (!tex) toast(t('msg.sceneFail'));
  }
  done();
}
// Replaces scene sid's image with file f, keeping its id, name, hotspots, start view, north,
// level, plan position, clip and notes. The new copies are made as an import makes them; the
// capture date, position, camera and file record are the new file's, and a high-resolution
// master goes when the new image gives none. mode answers the question asked for an image that
// isn't 2:1; known carries what was read of the file before asking.
async function replaceImage(sid, f, mode, known) {
  if (repBusy || EMBED) return;
  const pid = projectId;
  let p = null,
    ask = false,
    w = 0,
    h = 0,
    hash = known?.h,
    cap = known?.cap;
  repBusy = true;
  repAsk = null;
  busy(1);
  syncImage();
  try {
    if (f.type && !f.type.startsWith('image/')) throw new Error('type');
    if (!known) {
      hash = await fileHash(f);
      cap = await readCapture(f);
    }
    // Takes its turn with the imports and the panorama decodes: a phone holds one decoded
    // original at a time.
    await decodeTurn('rep');
    let im = null;
    try {
      im = await createImageBitmap(f);
      w = im.width;
      h = im.height;
      ask = notPano(w / h) && !mode;
      if (!ask) p = await encodePano(im, mode);
    } finally {
      im?.close();
      decodeDone();
    }
  } catch (e) {
    if (pid == projectId) toast(t('msg.imgFail'));
  } finally {
    repBusy = false;
    busy(-1);
  }
  const i = scenes.findIndex(x => x.id == sid);
  // Another project was opened, or the scene deleted, while the file was read.
  if (pid != projectId || i < 0) {
    p?.small?.close();
    return syncImage();
  }
  if (ask) {
    repAsk = { sid, f, h: hash, cap, ratio: w / h };
    syncImage();
    if (i == current) $('sra').querySelector('.pri')?.focus();
    return;
  }
  if (!p) return syncImage();
  // The step before is taken now, so undo brings back the old image as it was.
  snapshotNow();
  const o = scenes[i],
    n = { ...o, img: objURL(p.blob), blob: p.blob, th: p.th, src: srcOf(f, hash, w, h) };
  for (const k of ['hd', 'hdBlob', 'taken', 'gps', 'cam', 'sq', 'sqBlob']) delete n[k];
  if (p.hdBlob) Object.assign(n, { hd: objURL(p.hdBlob), hdBlob: p.hdBlob });
  Object.assign(n, cap);
  scenes[i] = n;
  release(o.img);
  release(o.hd);
  release(o.sq);
  if (o.hdBlob && !p.hdBlob) hdGone.add(sid);
  dirtyScenes.add(sid);
  save();
  swapPano(sid);
  // The thumbnail keeps its view: the start view, or the one the author pinned.
  if (p.small) sqFrom(sid, p.small).catch(() => sqFill());
  else sqFill();
  // The start view and north were kept; the guides help check that the new photo still
  // stands level where the old one did.
  if (i == current) showGuides();
  ui();
  // The old image's parts stay in memory for this toast's Undo only as long as it can be pressed.
  const was = {};
  for (const k of IMG_KEYS) if (o[k] !== undefined) was[k] = o[k];
  toast(t('msg.replaced', { name: n.name }), {
    action: { label: t('act.undo'), fn: () => unreplaceImage(pid, sid, n.blob, was) },
  });
}
// The fields that come with a scene's image, as a replace changes them.
const IMG_KEYS = [
  'img',
  'blob',
  'hd',
  'hdBlob',
  'th',
  'sq',
  'sqBlob',
  'taken',
  'gps',
  'cam',
  'src',
];
// The replace toast's Undo: scene sid gets back the image it had, with its copies, thumbnails,
// capture data and file record, while whatever else was changed since stays. Nothing happens
// once the scene has another image again, or is gone. It is a step of its own, so the normal
// undo can take it back too.
function unreplaceImage(pid, sid, blob, was) {
  const i = scenes.findIndex(x => x.id == sid),
    c = scenes[i];
  if (pid != projectId || !c || c.blob !== blob) return;
  snapshotNow();
  const n = { ...c };
  for (const k of IMG_KEYS) delete n[k];
  Object.assign(n, was);
  // Their URLs went with the replace.
  n.img = liveURL(n.img, n.blob);
  if (n.hdBlob) n.hd = liveURL(n.hd, n.hdBlob);
  if (n.sqBlob) n.sq = liveURL(n.sq, n.sqBlob);
  scenes[i] = n;
  release(c.img);
  release(c.hd);
  release(c.sq);
  if (c.hdBlob && !n.hdBlob) hdGone.add(sid);
  dirtyScenes.add(sid);
  save();
  swapPano(sid);
  if (!n.sqBlob) sqFill();
  else if (!sqFits(n.sqBlob, n)) sqSoon(sid);
  ui();
  toast(t('msg.unreplaced', { name: n.name }));
}
if (!EMBED) {
  $('srep').onclick = () => repBusy || $('srfile').click();
  $('srfile').onchange = e => {
    const f = e.target.files[0],
      s = scenes[current];
    e.target.value = '';
    if (f && s) replaceImage(s.id, f);
  };
  $('sra').onclick = e => {
    const b = e.target.closest('button'),
      a = repAsk;
    if (!b || !a) return;
    repAsk = null;
    if (b.dataset.a == 'cancel') syncImage();
    else replaceImage(a.sid, a.f, b.dataset.a, a);
    $('srep').focus();
  };
  $('srask').addEventListener('keydown', e => {
    if (e.key != 'Escape' || !repAsk) return;
    e.preventDefault();
    e.stopPropagation();
    repAsk = null;
    syncImage();
    $('srep').focus();
  });
  // The best copy kept, named after the scene: the 8192 master when there is one.
  $('sdl').onclick = () => {
    const s = scenes[current],
      b = s && (s.hdBlob || s.blob);
    if (!b) return;
    const name = (namePart(s.name, 120) || String(current + 1)) + '.jpg';
    saveFile(name, b, 'image/jpeg');
    toast(t('msg.dlImg', { name }));
  };
}
// ───────────── scene notes ─────────────
// A scene's notes, for visitors, in a card at the inline end of the stage (a sheet on a phone).
// The "i" button opens it, and it stays open from scene to scene, as someone walking a survey
// reads it room by room. A scene without notes has no button and hides the card, which comes
// back at the next scene that has some. The editor has the notes in its panel instead.
let noteOpen = false,
  noteShown = '';
function syncNote() {
  const s = scenes[current],
    tx = s?.note || '',
    on = mode == 'view' && !!tx,
    show = on && noteOpen,
    card = $('note');
  $('nbtn').hidden = !on;
  $('nbtn').setAttribute('aria-expanded', show);
  if (!show && !card.hidden && card.contains(document.activeElement))
    glCanvas.focus({ preventScroll: true });
  card.hidden = !show;
  if (!show) return;
  const taken = project.meta && s.taken,
    nav = navScenes(),
    at = nav.indexOf(s),
    k = [LANG, current, at, nav.length, s.name, taken, tx].join('\n');
  if (k == noteShown) return;
  noteShown = k;
  // Counted as the bar counts; a scene hidden from the bar has no place in that count.
  $('noten').hidden = at < 0;
  $('noten').textContent = t('note.scene', { i: at + 1, n: nav.length });
  $('notet').textContent = s.name;
  $('noted').hidden = !taken;
  if (taken) $('noted').textContent = t('f.captured') + ' ' + fmtTaken(taken);
  // A line of its own takes its own direction, so an Arabic line reads right to left in an
  // English tour, and a Latin reference keeps its order inside Arabic text.
  $('noteb').innerHTML = tx
    .split('\n')
    .map(l => (l.trim() ? `<p dir="auto">${esc(l)}</p>` : '<p class="gap"></p>'))
    .join('');
  $('noteb').scrollTop = 0;
}
function setNote(on) {
  const had = $('note').contains(document.activeElement);
  noteOpen = on;
  syncNote();
  if (on) $('note').focus({ preventScroll: true });
  else if (had || document.activeElement == document.body) $('nbtn').focus({ preventScroll: true });
}
$('nbtn').onclick = () => setNote(!noteOpen);
$('notex').onclick = () => setNote(false);
// The card starts below the title row, which wraps and grows with the capture date or the
// image options, so the row's bottom is kept in a variable for the stylesheet.
new ResizeObserver(() => {
  const r = $('top');
  $('stage').style.setProperty('--top-b', r.offsetTop + r.offsetHeight + 'px');
}).observe($('top'));
function ui() {
  $('root').classList.toggle('view', mode == 'view');
  $('empty').hidden = scenes.length > 0;
  $('sset').hidden = $('hsec').hidden = !scenes[current];
  $('cmp').hidden = scenes[current]?.n == null;
  $('back').hidden = !(mode == 'view' && !EMBED);
  if (!EMBED && mode != 'view' && !$('start').hidden) setStart(false);
  if (gridPick && mode != 'edit') closeGrid(); // a link's destination is chosen in the editor
  syncFs();
  if (scenes[current] && document.activeElement != $('sname'))
    $('sname').value = scenes[current].name;
  if (scenes[current] && document.activeElement != $('snote'))
    $('snote').value = scenes[current].note || '';
  renderScenes();
  renderHotspotList();
  renderHotspotProps();
  syncMeta();
  if (!EMBED) syncSq();
  syncNote();
  syncSnap();
  syncLevel();
  syncTexts();
  syncExtras();
  setTimeout(resize, 0);
}
$('scenes').onclick = ev => {
  const b = ev.target.closest('button');
  if (b) showScene(+b.dataset.i);
};
$('sfilt').oninput = renderScenes;
// Previous and next follow the tour's order, which in a survey is usually the route walked
// on site. Like the grid, they jump rather than walk: neighbours in the list need not be
// neighbours in the building.
$('sb').onclick = ev => {
  const b = ev.target.closest('button'),
    a = b?.dataset.a;
  if (a == 'fold') sbFold();
  if (!b || walking || a == 'fold') return;
  if (a == 'grid') openGrid(b);
  else if (a) {
    const k = barStep(a == 'next' ? 1 : -1);
    if (scenes[k]) jumpTo(k);
  } else if (+b.dataset.i != current) jumpTo(+b.dataset.i);
};
$('hlist').onclick = e => {
  const b = e.target.closest('button');
  if (b) {
    selId = b.dataset.id;
    placing = null;
    buildHotspots();
    ui();
  }
};
$('file').onchange = e => {
  addFiles([...e.target.files]);
  e.target.value = '';
};
// Files dragged over the editor's stage show where they will land. A tour, and the editor in
// Preview, take no files, but still have to refuse them: a file dropped where nothing takes
// it is opened by the browser in place of the page, and the visitor loses the tour.
const dragsFiles = e => [...(e.dataTransfer?.types || [])].includes('Files'),
  takesFiles = () => !EMBED && mode == 'edit';
let dragN = 0; // dragenter and dragleave come in pairs for every child crossed
function dropShown(on) {
  if (!on) dragN = 0;
  $('drop').hidden = !on;
}
$('stage').addEventListener('dragenter', e => {
  if (!dragsFiles(e) || !takesFiles()) return;
  e.preventDefault();
  if (!dragN++) dropShown(true);
});
$('stage').addEventListener('dragleave', e => {
  if (dragN && !--dragN) dropShown(false);
});
$('stage').addEventListener('dragover', e => {
  if (!dragsFiles(e) || !takesFiles()) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
});
$('stage').addEventListener('drop', e => {
  if (!dragsFiles(e) || !takesFiles()) return;
  e.preventDefault();
  dropShown(false);
  addFiles([...e.dataTransfer.files]);
});
// Anywhere nothing has taken the files, the drop is refused, and the pointer says so.
addEventListener('dragover', e => {
  if (!dragsFiles(e) || e.defaultPrevented) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'none';
});
addEventListener('drop', e => {
  if (dragN) dropShown(false);
  if (dragsFiles(e) && !e.defaultPrevented) e.preventDefault();
});
addEventListener('dragend', () => dragN && dropShown(false));
$('ptitle').oninput = e => {
  project.title = e.target.value;
  save();
};
$('auto').onchange = e => {
  project.auto = e.target.checked;
  save();
  syncAuto();
};
// autoSpd multiplies the speed, 0.5 or 2; left out at 1.
$('asp').onchange = e => {
  const v = +e.target.value;
  if (v == 1) delete project.autoSpd;
  else project.autoSpd = v;
  save();
};
// ── auto-rotate ──
// It waits AUTO_IDLE ms after the visitor's last input, then eases up to speed over AUTO_RAMP
// ms. A mouse moving over the panorama counts as input, so a hotspot being aimed at does not
// slide away. Reduced motion keeps it off on this device, whatever the project says.
const AUTO_SPEED = 0.08, // radians a second
  AUTO_IDLE = 4000,
  AUTO_RAMP = 1000;
let autoAt = 0;
const autoStop = () => (autoAt = performance.now());
['pointerdown', 'keydown', 'wheel'].forEach(k =>
  addEventListener(k, autoStop, { capture: true, passive: true })
);
glCanvas.addEventListener('pointermove', autoStop, { passive: true });
// Held while anything is open over the panorama (the info popup, the scene grid, the start
// screen, the enlarged plan) and while a walk or the gyroscope moves the camera.
const autoHeld = () =>
  !project.auto ||
  mode != 'view' ||
  reduceMotion.matches ||
  !!drag ||
  gyro ||
  walking ||
  planBig ||
  !$('pop').hidden ||
  !$('sgm').hidden ||
  !$('start').hidden;
function syncAuto() {
  $('auto').checked = !!project.auto;
  $('asp').value = String(project.autoSpd || 1);
  $('aspw').hidden = !project.auto;
  $('autoh').hidden = !(project.auto && reduceMotion.matches);
}
// The system setting is followed live: the render loop and link activation read it each
// time, and the hint says when it is what keeps auto-rotate off.
reduceMotion.addEventListener?.('change', syncAuto);
$('hdon').onchange = e => {
  if (e.target.checked) project.hd = true;
  else delete project.hd;
  save();
};
// Left out of the project while off.
$('ca').onchange = e => {
  if (e.target.checked) project.click = true;
  else delete project.click;
  hovered = null;
  save();
};
// The scene bar: thumbnails, left out of the project, or 'names' or 'none'.
$('sbar').onchange = e => {
  const v = e.target.value;
  if (v == 'names' || v == 'none') project.bar = v;
  else delete project.bar;
  save();
  renderBar();
};
$('metaon').onchange = e => {
  project.meta = e.target.checked;
  save();
  syncMeta();
};
$('sname').oninput = e => {
  scenes[current].name = e.target.value;
  renderScenes();
  save();
};
// Kept trimmed and left out when empty. The field itself keeps what is typed, trailing line
// break included, until it loses focus.
$('snote').oninput = e => {
  const s = scenes[current],
    v = cleanNote(e.target.value);
  if (v) s.note = v;
  else delete s.note;
  if ($('sfilt').value) renderScenes();
  save();
};
$('snapon').onchange = e => {
  if (e.target.checked) project.snap = true;
  else delete project.snap;
  save();
};
// The start view is the current one, zoom included. It is stored as the turn and pitch that
// showScene() will set, so it comes back exactly, however the scene is levelled.
$('sstart').onclick = () => {
  const s = scenes[current];
  s.u0 = (((worldTurn - yaw / (2 * PI)) % 1) + 1) % 1;
  s.p0 = pitch;
  if (Math.abs(fov - FOV0) > 0.5) s.f0 = Math.round(fov * 10) / 10;
  else delete s.f0;
  save();
  if (!s.sqv) sqSoon(s.id);
  showScene(current);
  toast(t('msg.startSaved'));
};
// ── level correction ──
// A step turns the scene by LEVEL_STEP degrees about the direction the camera faces, laid flat
// on the horizon: a turn about a level axis tilts the scene without spinning it round.
// Straightening a vertical edge in front, then one a quarter turn away, levels the photo.
// The correction is stored per scene as a quaternion (lq) and left out when there is none.
const LEVEL_STEP = 0.25;
// How far a correction tips the vertical, in degrees.
const tiltOf = a =>
  (Math.acos(Math.min(1, UP.clone().applyQuaternion(new THREE.Quaternion().fromArray(a)).y)) *
    180) /
  PI;
function tiltScene(deg) {
  const s = scenes[current];
  if (!s) return;
  const axis = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).applyAxisAngle(
      UP,
      -world.rotation.y
    ),
    q = new THREE.Quaternion()
      .setFromAxisAngle(axis, (deg * PI) / 180)
      .multiply(level.quaternion)
      .normalize(),
    a = q.toArray().map(v => Math.round(v * 1e6) / 1e6);
  if (tiltOf(a) < 0.01) delete s.lq;
  else s.lq = a;
  showGuides();
  syncLevel();
  save();
  sqSoon(s.id);
}
function syncLevel() {
  const s = scenes[current];
  level.quaternion.fromArray(s?.lq || NO_TILT);
  if (EMBED) return;
  $('lvlv').value = (s?.lq ? tiltOf(s.lq) : 0).toFixed(2) + '°';
  $('lvl0').disabled = !s?.lq;
}
// Vertical guide lines over the panorama, shown for a moment after each step.
let guidesTimer;
function showGuides() {
  $('guides').hidden = false;
  clearTimeout(guidesTimer);
  guidesTimer = setTimeout(() => ($('guides').hidden = true), 2500);
}
// A press steps once; holding the button keeps stepping.
function repeatOnHold(b, f) {
  let timer = null,
    held = false;
  const stop = () => {
    clearTimeout(timer);
    clearInterval(timer);
    timer = null;
  };
  b.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    held = false;
    stop();
    timer = setTimeout(() => {
      held = true;
      timer = setInterval(f, 70);
    }, 400);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
  b.addEventListener('click', () => (held ? (held = false) : f()));
}
repeatOnHold($('lvlccw'), () => tiltScene(-LEVEL_STEP));
repeatOnHold($('lvlcw'), () => tiltScene(LEVEL_STEP));
$('lvl0').onclick = () => {
  const s = scenes[current];
  if (!s) return;
  delete s.lq;
  syncLevel();
  save();
  sqSoon(s.id);
};
let delConfirm = 0;
$('sdel').onclick = () => {
  if (!delConfirm) {
    delConfirm = 1;
    $('sdelt').textContent = t('act.confirmDel');
    setTimeout(() => {
      delConfirm = 0;
      $('sdelt').textContent = t('act.delScene');
    }, 3000);
    return;
  }
  delConfirm = 0;
  $('sdelt').textContent = t('act.delScene');
  const at = current,
    gone = scenes[at],
    id = gone.id,
    pid = projectId,
    into = h => h.type == 'link' && h.to == id;
  dropTexture(id);
  sceneWas = ghostMerge(idsOf(scenes), sceneWas);
  scenes.splice(at, 1);
  // The links into it go with it, held until undo brings it back.
  scenes.forEach(s => {
    if (s.hs.some(into)) heldLinks.push(...takeHs(s, into).map(h => [s.id, h]));
  });
  save();
  toast(t('msg.sceneDel', { name: gone.name }), {
    action: { label: t('act.undo'), fn: () => undeleteScene(pid, at, gone) },
  });
  if (scenes.length) showScene(Math.min(current, scenes.length - 1));
  else {
    current = -1;
    sphereMat.map = null;
    sphereMat.needsUpdate = true;
    buildHotspots();
    ui();
  }
};
// What undo puts back goes where it was, whatever else was taken out and put back meanwhile
// and in whatever order. sceneWas is the tour's order and hsWas each scene's hotspot order
// (by id), as they were with everything taken out since; ghostMerge() brings such an order up
// to date with the list as it is now, keeping what is gone after what came before it.
let sceneWas = [],
  hsWas = new Map(),
  // Links taken out with a deleted scene, or brought back by undo while their destination is
  // deleted, as [scene id, hotspot]. Each goes back once both of its scenes are there again.
  heldLinks = [];
const idsOf = a => a.map(x => x.id);
function ghostMerge(ids, was) {
  const here = new Set(ids),
    out = ids.slice();
  was.forEach((id, k) => {
    if (here.has(id)) return;
    let j = -1;
    for (let m = k - 1; m >= 0 && j < 0; m--) j = out.indexOf(was[m]);
    out.splice(j + 1, 0, id);
  });
  return out;
}
// Where id goes back into ids: after the nearest thing before it that is there now, or -1
// when the order never had it.
function ghostPlace(ids, was, id) {
  const all = ghostMerge(ids, was),
    k = all.indexOf(id);
  if (k < 0) return -1;
  for (let m = k - 1; m >= 0; m--) {
    const j = ids.indexOf(all[m]);
    if (j >= 0) return j + 1;
  }
  return 0;
}
// Takes the hotspots f picks out of scene o, remembering where they were; returns them.
function takeHs(o, f) {
  hsWas.set(o.id, ghostMerge(idsOf(o.hs), hsWas.get(o.id) || []));
  const out = o.hs.filter(f);
  o.hs = o.hs.filter(h => !f(h));
  return out;
}
// Puts hotspot h back into scene o where it was.
function putHs(o, h) {
  const k = ghostPlace(idsOf(o.hs), hsWas.get(o.id) || [], h.id);
  o.hs = k < 0 ? [...o.hs, h] : [...o.hs.slice(0, k), h, ...o.hs.slice(k)];
}
function relink() {
  const has = id => scenes.some(s => s.id == id);
  heldLinks = heldLinks.filter(([sid, h]) => {
    const o = scenes.find(s => s.id == sid);
    if (!o || !has(h.to)) return true;
    if (!o.hs.some(x => x.id == h.id)) putHs(o, h);
    return false;
  });
}
// Brings a deleted scene back at its place in the tour, with the links into it and out of it
// whose other end is there too. The
// scene object kept its images, clip and thumbnail; the autosave since has taken its images
// and clip out of storage, so they are marked to be written again (a clip is written whenever
// it differs from what storage holds). Marked whatever storedSceneIds says, since an autosave
// may be between reading the scene list and deleting the files.
function undeleteScene(pid, at, s) {
  undeleteScenes(pid, [[at, s]]);
}
// The same for scenes deleted together, as [place in the tour, scene] in tour order. One comes
// back on show; several come back around the scene on show, and links between them come back too.
function undeleteScenes(pid, gone) {
  if (pid != projectId) return;
  gone = gone.filter(([, s]) => !scenes.some(x => x.id == s.id));
  if (!gone.length) return;
  const was = scenes[current]?.id,
    dead = h => h.type == 'link' && !scenes.some(x => x.id == h.to);
  snapshotNow();
  for (const [at, s] of gone) {
    // A replace or a new thumbnail may have released URLs it shares with a copy undo brought back.
    s.img = liveURL(s.img, s.blob);
    if (s.hdBlob) s.hd = liveURL(s.hd, s.hdBlob);
    if (s.sqBlob) s.sq = liveURL(s.sq, s.sqBlob);
    const k = ghostPlace(idsOf(scenes), sceneWas, s.id);
    scenes.splice(k < 0 ? Math.min(at, scenes.length) : k, 0, s);
    if (s.blob) dirtyScenes.add(s.id);
  }
  // Their own links to scenes deleted since they went wait for those.
  for (const [, s] of gone)
    if (s.hs.some(dead)) heldLinks.push(...takeHs(s, dead).map(h => [s.id, h]));
  relink();
  save();
  snapshotNow();
  const k = scenes.findIndex(x => x.id == was);
  if (gone.length > 1 && k >= 0) {
    current = k;
    buildHotspots();
    ui();
  } else showScene(scenes.indexOf(gone[0][1]));
}
// Deletes the scenes with the given ids as one step, taking the links into them along, and
// offers to undo it all from the message.
function deleteScenes(ids) {
  const del = new Set(ids),
    pid = projectId,
    gone = scenes.map((s, i) => [i, s]).filter(([, s]) => del.has(s.id)),
    into = h => h.type == 'link' && del.has(h.to),
    was = scenes[current]?.id,
    before = gone.filter(([i]) => i < current).length;
  if (!gone.length) return;
  snapshotNow();
  sceneWas = ghostMerge(idsOf(scenes), sceneWas);
  gone.forEach(([, s]) => dropTexture(s.id));
  for (let k = scenes.length - 1; k >= 0; k--) if (del.has(scenes[k].id)) scenes.splice(k, 1);
  let links = 0;
  scenes.forEach(s => {
    if (!s.hs.some(into)) return;
    const h = takeHs(s, into);
    links += h.length;
    heldLinks.push(...h.map(x => [s.id, x]));
  });
  save();
  snapshotNow();
  toast(
    t('smg.delDone', { n: gone.length }) + (links ? ' ' + t('smg.delLinks', { n: links }) : ''),
    { action: { label: t('act.undo'), fn: () => undeleteScenes(pid, gone) } }
  );
  const k = scenes.findIndex(s => s.id == was);
  if (k >= 0) {
    current = k;
    buildHotspots();
    ui();
  } else if (scenes.length) showScene(Math.min(current - before, scenes.length - 1));
  else {
    current = -1;
    sphereMat.map = null;
    sphereMat.needsUpdate = true;
    buildHotspots();
    ui();
  }
}
$('addl').onclick = () => {
  if (scenes.length < 2) toast(t('msg.needTwoScenes'));
  else {
    placing = 'link';
    selId = null;
    buildHotspots();
    renderHotspotList();
    renderHotspotProps();
  }
};
$('addi').onclick = () => {
  placing = 'info';
  selId = null;
  buildHotspots();
  renderHotspotList();
  renderHotspotProps();
};
$('addt').onclick = () => {
  placing = 'note';
  selId = null;
  buildHotspots();
  renderHotspotList();
  renderHotspotProps();
};
// Preview opens on the start screen, as the tour does; Shift skips it.
$('prev').onclick = e => {
  mode = 'view';
  selId = placing = null;
  buildHotspots();
  const st = !e.shiftKey && !!scenes.length;
  if (st) setStart(true);
  ui();
  if (st) $('sgo').focus();
};
$('back').onclick = () => {
  closeGrid();
  setFs(false);
  mode = 'edit';
  buildHotspots();
  ui();
  // The button pressed is gone with the tour; Preview, which brings it back, takes the focus.
  $('prev').focus({ preventScroll: true });
};
const fetchText = async u => {
  const r = await fetch(u);
  if (!r.ok) throw new Error(u);
  return r.text();
};
// Downloads data as a file and returns its size in bytes.
function saveFile(name, data, mime) {
  const blob = new Blob([data], { type: mime }),
    a = document.createElement('a'),
    url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 5000);
  return blob.size;
}
// The exported tour inlines everything and loads nothing from the network.
const EXPORT_CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; " +
  "img-src data: blob:; media-src data: blob:; base-uri 'none'; form-action 'none'";
const fileName = ext =>
  ((project.title || 'tour').replace(/[\\\/:*?"<>|]+/g, '_').trim() || 'tour') + ext;
// Portable form of a project: images become base64 here only, for export and
// for saving a .json file. Never for storage. A published tour leaves out the capture date
// and position unless the author chose to show them, so they don't travel unseen.
// put(blob, name) decides how a file travels: as a data: URL by default, or, for the folder
// export, as a file in the ZIP whose relative path takes its place. name is a path without
// an extension, unique within the tour.
// A .json backup is one string, and browsers can't build or read one much past 500 MB. The
// high-resolution masters are the bulk of a large project, so they go into the file only
// while it stays under JSON_HD_MAX; otherwise the file keeps the 4096 copies and says so.
const JSON_HD_MAX = 300 * 1048576;
async function toPortable(Q, forTour, put) {
  const out = toDoc(Q),
    zip = !!put,
    hdBytes = (Q.scenes || []).reduce(
      (n, s) => n + (s.hdBlob?.size || 0) + (s.blob?.size || 0) + (s.snd?.blob?.size || 0),
      0
    ),
    withHd = zip || (!forTour && (hdBytes * 4) / 3 < JSON_HD_MAX),
    // Small images the document carries inline (icons, nadir, logo) become files too.
    inline = (u, name) => (zip ? put(dataToBlob(u), name) : u);
  put = put || toDataURL;
  out.scenes = [];
  for (const s of Q.scenes) {
    const { blob, hdBlob, hd, sqBlob, ...r } = s;
    if (forTour && !Q.meta) {
      delete r.taken;
      delete r.gps;
    }
    // The hash only finds duplicates in the editor; a .json backup keeps it for that.
    if (forTour && r.src) {
      const { h, ...o } = r.src;
      r.src = o;
    }
    if (forTour) delete r.cam; // the author's record, not the visitor's
    if (forTour) r.hs = (r.hs || []).filter(h => !h.off); // hidden notes stay with the author
    if (forTour) delete r.sqv; // only the editor makes thumbnails
    // The square thumbnail: a data: URL, or a file beside the 2:1 one in the folder tour.
    if (sqBlob) r.sq = await put(sqBlob, 'thumbs/' + s.id + '-sq');
    else delete r.sq;
    // The tour's scene grid loads thumbnails lazily, as files of their own.
    if (zip && r.th) r.th = await inline(r.th, 'thumbs/' + s.id);
    // The single file carries the 4096 copies only: at 8192 it would grow about fourfold.
    if (hdBlob && withHd) r.hd = await put(hdBlob, 'scenes/' + s.id + '-hd');
    if (r.snd)
      r.snd = {
        ...sndOpts(r.snd),
        src: r.snd.blob ? await put(r.snd.blob, 'audio/' + s.id, r.snd.name) : r.snd.src,
      };
    out.scenes.push({ ...r, img: blob ? await put(blob, 'scenes/' + s.id) : s.img });
  }
  if (Q.audio)
    out.audio = {
      name: Q.audio.name,
      vol: Q.audio.vol,
      src: Q.audio.blob ? await put(Q.audio.blob, 'audio/music', Q.audio.name) : Q.audio.src,
    };
  if (Q.plan) out.plan = { img: Q.plan.blob ? await put(Q.plan.blob, 'plan') : Q.plan.img };
  if (Q.cover) out.cover = { img: Q.cover.blob ? await put(Q.cover.blob, 'cover') : Q.cover.img };
  // The editor keeps every icon uploaded to a project; a file carries only those in use.
  const used = new Set(Q.scenes.flatMap(s => s.hs.filter(h => h.shape == 'img').map(h => h.icon)));
  out.icons = [];
  for (const ic of Q.icons || [])
    if (used.has(ic.id)) out.icons.push({ ...ic, img: await inline(ic.img, 'icons/' + ic.id) });
  if (!out.icons.length) delete out.icons;
  if (zip && Q.nadir) out.nadir = { ...Q.nadir, img: await inline(Q.nadir.img, 'nadir') };
  if (zip && Q.logo) out.logo = { ...Q.logo, img: await inline(Q.logo.img, 'logo') };
  if (forTour) {
    // editor settings
    delete out.hd;
    delete out.look;
  }
  out.lang = LANG; // an exported tour renders in the language its author was using
  // Not a field of the file: tells the caller the masters were left out.
  if (!forTour && !withHd && Q.scenes.some(s => s.hdBlob))
    Object.defineProperty(out, 'hdLeft', { value: true });
  return out;
}
const portableProject = () => toPortable(project);
// What the single file would weigh: base64 grows every byte by a third, on top of about
// 750 KB of code. Past EXPORT_BIG_MB the author is pointed to the folder export first.
const EXPORT_BIG_MB = 100;
function exportEstimate() {
  let n = 0;
  for (const s of scenes)
    n += (s.blob?.size || 0) + (s.snd?.blob?.size || 0) + (s.sqBlob?.size || 0);
  n += (project.audio?.blob?.size || 0) + (project.plan?.blob?.size || 0);
  n += project.cover?.blob?.size || 0;
  return (n * 4) / 3 + 8e5;
}
let expArmed = 0;
$('exp').onclick = async () => {
  if (!scenes.length) {
    toast(t('msg.needOneScene'));
    return;
  }
  const mb = exportEstimate() / 1048576;
  // A large file takes a second click, once the author has read what it will weigh.
  if (mb > EXPORT_BIG_MB && Date.now() - expArmed > 15000) {
    expArmed = Date.now();
    toast(t('msg.exportBig', { mb: Math.round(mb) }), { ms: 15000, key: 'exp' });
    return;
  }
  expArmed = 0;
  toast(t('msg.preparing'), { ms: 60000, key: 'exp' });
  try {
    const [css, three, app, data] = await Promise.all([
      fetchText('style.css'),
      fetchText('vendor/three.min.js'),
      fetchText('app.js'),
      toPortable(project, true),
    ]);
    const html = `<!DOCTYPE html><html lang="${LANG}" dir="${isRTL() ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${EXPORT_CSP}"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(project.title)}</title><style>${css}</style><noscript><style>#xload{display:none}</style></noscript></head><body><div id="xload" role="status"><b dir="auto">${esc(project.title)}</b><i></i><span>${esc(t('view.loading'))}</span></div><div id="root" class="view">${SHELL}</div><script>${three}<\/script><script>window.__TOUR__=${JSON.stringify(data).replace(/</g, '\\u003c')};${app}<\/script></body></html>`;
    const bytes = saveFile(fileName('.html'), html, 'text/html');
    editCount = 0;
    const hdNote = scenes.some(s => s.hdBlob) ? ' ' + t('msg.exportedHd') : '';
    toast(t('msg.exported', { mb: (bytes / 1048576).toFixed(1) }) + hdNote, {
      ms: hdNote ? 9000 : 0,
      key: 'exp',
    });
  } catch (e) {
    toast(t('msg.exportFail'), { ms: 9000, key: 'exp' });
  }
};
// ───────────── folder (ZIP) export ─────────────
// The folder tour loads each panorama as its own file, so a large tour costs no more to open
// than the scenes a visitor actually sees, and nothing is inflated by base64. Layout:
//   index.html        the page, with its own content security policy
//   tour/             style.css, three.min.js, app.js (cached by the browser between visits)
//                     and data.js, the tour document, which sets window.__TOUR__ exactly as
//                     the single file does, so the viewer has one code path for both
//   scenes/, audio/, icons/, plan, cover, nadir, logo   the media, as binary files
// data.js is a script rather than JSON so the page needs no fetch() and no connect-src.
// file: lets the scripts run when the folder is opened from disk, whichever way a browser
// reads 'self' for a file, so the page can explain that it needs a web server; a hosted page
// can't load file: URLs anyway.
const ZIP_CSP =
  "default-src 'none'; script-src 'self' file:; style-src 'self' file: 'unsafe-inline'; " +
  "img-src 'self' data:; media-src 'self'; base-uri 'none'; form-action 'none'";
const FAVICON = document.querySelector('link[rel=icon]')?.getAttribute('href') || '';
// File extensions by type, so a static host serves each file with the right Content-Type.
const EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/aac': 'aac',
  'audio/ogg': 'ogg',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/webm': 'webm',
  'audio/flac': 'flac',
};
// A ZIP written by hand. Every entry is STORED, since JPEG and compressed audio don't shrink
// any further, with its CRC-32 and a UTF-8 name, followed by the central directory. The
// archive is a Blob made of the files' own Blobs between small headers: the browser can leave
// the images where they already are (on disk, for blobs read from IndexedDB) rather than
// copy them into one huge buffer, and the CRC is computed over 4 MB slices. Without ZIP64 an
// archive holds at most 65,535 entries and 4 GiB; a 143-scene tour at 8192 px comes to about
// 2 GB, so a tour past either limit is refused, before any file is read.
const CRC_TABLE = (() => {
  const T = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    T[n] = c;
  }
  return T;
})();
function crc32(a, c) {
  for (let i = 0, n = a.length; i < n; i++) c = CRC_TABLE[(c ^ a[i]) & 255] ^ (c >>> 8);
  return c;
}
const ZIP_SLICE = 4 << 20;
// files: [{ name, data: Blob or string }]. progress(done, total) runs after each file.
async function zipBlob(files, progress) {
  const enc = new TextEncoder(),
    items = files.map(f => ({
      name: enc.encode(f.name),
      b: f.data instanceof Blob ? f.data : new Blob([f.data]),
    })),
    total = items.reduce((n, x) => n + 30 + 46 + 2 * x.name.length + x.b.size, 22);
  if (items.length > 0xffff || total > 0xffffffff) throw new Error('zip-limit');
  const d = new Date(),
    time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
    date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
    parts = [],
    dir = [];
  let off = 0;
  for (let i = 0; i < items.length; i++) {
    const { name, b } = items[i];
    let c = 0xffffffff;
    for (let p = 0; p < b.size; p += ZIP_SLICE)
      c = crc32(new Uint8Array(await b.slice(p, p + ZIP_SLICE).arrayBuffer()), c);
    c = (c ^ 0xffffffff) >>> 0;
    // Local header, then the same fields again in the central directory.
    const L = new DataView(new ArrayBuffer(30)),
      C = new DataView(new ArrayBuffer(46)),
      common = (v, o) => {
        v.setUint16(o, 20, true); // version needed: 2.0
        v.setUint16(o + 2, 0x0800, true); // bit 11: the name is UTF-8
        v.setUint16(o + 4, 0, true); // method: STORE
        v.setUint16(o + 6, time, true);
        v.setUint16(o + 8, date, true);
        v.setUint32(o + 10, c, true);
        v.setUint32(o + 14, b.size, true);
        v.setUint32(o + 18, b.size, true);
        v.setUint16(o + 22, name.length, true);
      };
    L.setUint32(0, 0x04034b50, true);
    common(L, 4);
    C.setUint32(0, 0x02014b50, true);
    C.setUint16(4, 0x0314, true); // made by Unix, 2.0, so the mode below applies
    common(C, 6);
    C.setUint32(38, 0o100644 << 16, true); // a regular file, rw-r--r--
    C.setUint32(42, off, true);
    parts.push(L.buffer, name, b);
    dir.push(C.buffer, name);
    off += 30 + name.length + b.size;
    progress?.(i + 1, items.length);
  }
  const size = dir.reduce((n, x) => n + x.byteLength, 0),
    E = new DataView(new ArrayBuffer(22));
  E.setUint32(0, 0x06054b50, true);
  E.setUint16(8, items.length, true);
  E.setUint16(10, items.length, true);
  E.setUint32(12, size, true);
  E.setUint32(16, off, true);
  return new Blob([...parts, ...dir, E.buffer], { type: 'application/zip' });
}
// Builds the folder tour's file list and the page that loads it.
async function folderTour() {
  const files = [],
    taken = new Set(),
    put = (b, name, orig) => {
      // Ids from an imported file can hold anything, so a name keeps only safe characters,
      // at most 64 of them, and stays unique if two clean up the same way, case included,
      // since macOS and Windows don't tell File.jpg from file.jpg.
      const ext =
        EXT[(b.type || '').split(';')[0]] ||
        (/\.([a-z0-9]{2,5})$/i.exec(orig || '') || [])[1]?.toLowerCase() ||
        (name.startsWith('audio/') ? 'mp3' : 'jpg');
      const j = name.indexOf('/') + 1, // after the folder this file goes in
        id = name
          .slice(j)
          .replace(/[^\w-]/g, '_')
          .slice(0, 64),
        base = name.slice(0, j) + id;
      let path = base + '.' + ext;
      for (let k = 2; taken.has(path.toLowerCase()); k++) path = base + '-' + k + '.' + ext;
      taken.add(path.toLowerCase());
      files.push({ name: path, data: b });
      return path;
    };
  const [css, three, app, data] = await Promise.all([
      fetchText('style.css'),
      fetchText('vendor/three.min.js'),
      fetchText('app.js'),
      toPortable(project, true, put),
    ]),
    // A new query string on every export, so visitors don't keep last version's code.
    v = Date.now().toString(36),
    html = `<!DOCTYPE html><html lang="${LANG}" dir="${isRTL() ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${ZIP_CSP}"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(project.title)}</title><link rel="icon" href="${esc(FAVICON)}"><link rel="stylesheet" href="tour/style.css?v=${v}"><noscript><style>#xload{display:none}</style></noscript></head><body><div id="xload" role="status"><b dir="auto">${esc(project.title)}</b><i></i><span>${esc(t('view.loading'))}</span></div><div id="root" class="view">${SHELL}</div><script src="tour/three.min.js?v=${v}"><\/script><script src="tour/data.js?v=${v}"><\/script><script src="tour/app.js?v=${v}"><\/script></body></html>`;
  files.unshift(
    { name: 'index.html', data: html },
    { name: 'tour/style.css', data: css },
    { name: 'tour/three.min.js', data: three },
    { name: 'tour/app.js', data: app },
    {
      name: 'tour/data.js',
      data: `window.__TOUR__=${JSON.stringify(data).replace(/</g, '\\u003c')};`,
    },
    // Both languages, since whoever unpacks the folder may not read the tour's.
    { name: 'README.txt', data: I18N.en['zip.readme'] + '\n\n' + I18N.ar['zip.readme'] + '\n' },
    // GitHub Pages would otherwise run Jekyll, which drops files whose names start with _.
    { name: '.nojekyll', data: '' }
  );
  return files;
}
$('expz').onclick = async () => {
  if (!scenes.length) {
    toast(t('msg.needOneScene'));
    return;
  }
  toast(t('msg.preparing'), { ms: 600000, key: 'exp' });
  busy(1);
  try {
    let last = -1;
    const zip = await zipBlob(await folderTour(), (i, n) => {
        // In steps of ten, so a screen reader isn't read every file.
        const p = Math.floor((i / n) * 10) * 10;
        if (p != last)
          toast(t('msg.zipProgress', { p: (last = p) }), {
            ms: 600000,
            key: 'exp',
          });
      }),
      bytes = saveFile(fileName('.zip'), zip, 'application/zip');
    editCount = 0;
    toast(t('msg.zipDone', { mb: (bytes / 1048576).toFixed(1) }), { ms: 12000, key: 'exp' });
  } catch (e) {
    toast(t(e.message == 'zip-limit' ? 'msg.zipLimit' : 'msg.exportFail'), {
      ms: 12000,
      key: 'exp',
    });
  }
  busy(-1);
};
function moveScene(a, b) {
  if (a == b || b < 0 || b >= scenes.length) return;
  const id = scenes[current].id,
    [s] = scenes.splice(a, 1);
  scenes.splice(b, 0, s);
  current = scenes.findIndex(x => x.id == id);
  save();
  ui();
}
// Puts the tour in the order of ids as one step of undo; scenes not in ids follow, in their order.
// Returns whether anything moved.
function setOrder(ids) {
  const by = new Map(scenes.map(s => [s.id, s])),
    list = ids.map(id => by.get(id)).filter(Boolean),
    seen = new Set(list);
  list.push(...scenes.filter(s => !seen.has(s)));
  if (list.every((s, k) => s === scenes[k])) return false;
  const was = scenes[current]?.id;
  snapshotNow();
  scenes.splice(0, scenes.length, ...list);
  current = scenes.findIndex(s => s.id == was);
  save();
  snapshotNow();
  ui();
  return true;
}
// Moves the scenes with the given ids, in their tour order, to place k among the others.
function moveIds(ids, k) {
  const mv = new Set(ids),
    rest = idsOf(scenes).filter(id => !mv.has(id));
  rest.splice(Math.max(0, Math.min(k, rest.length)), 0, ...idsOf(scenes.filter(s => mv.has(s.id))));
  return setOrder(rest);
}
// Where a drop before or after the scene with id `at` puts the moving scenes among the others.
const dropPlace = (ids, at, after) =>
  idsOf(scenes)
    .filter(id => !ids.includes(id))
    .indexOf(at) + (after ? 1 : 0);
$('mvb').onclick = () => moveScene(current, current - 1);
$('mva').onclick = () => moveScene(current, current + 1);
$('snorth').onclick = () => {
  const s = scenes[current];
  s.n = (((worldTurn - yaw / (2 * PI)) % 1) + 1) % 1;
  save();
  ui();
  toast(t('msg.northSet'));
};
$('cmp').onclick = () => {
  const s = scenes[current];
  if (s && s.n != null) yaw = 2 * PI * (worldTurn - s.n);
};
$('psave').onclick = async () => {
  if (!scenes.length) {
    toast(t('msg.nothingToSave'));
    return;
  }
  toast(t('msg.preparingProj'), { ms: 60000, key: 'exp' });
  try {
    const out = await portableProject();
    saveFile(fileName('.json'), JSON.stringify(out), 'application/json');
    editCount = 0;
    toast(t('msg.projSaved') + (out.hdLeft ? ' ' + t('msg.hdLeft') : ''), {
      ms: out.hdLeft ? 12000 : 0,
      key: 'exp',
    });
  } catch (x) {
    toast(t('msg.projSaveFail'), { key: 'exp' });
  }
};
// An imported file is untrusted. Keep only well-formed fields with the expected types,
// so nothing unexpected reaches the markup or an exported tour.
const SHAPES = ['arrow', 'spot', 'ring', 'dot', 'pin', 'star', 'info', 'none', 'img', 'txt'];
const num = (v, fallback) => (Number.isFinite(+v) && v !== null && v !== '' ? +v : fallback);
const clamp01 = v => Math.min(1, Math.max(0, v));
const isDataImage = v => typeof v == 'string' && v.startsWith('data:image/');
// Scene notes are plain text with their line breaks, NOTE_MAX characters at most.
const NOTE_MAX = 2000;
const cleanNote = v =>
  typeof v == 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, NOTE_MAX).trim() : '';
const cleanHotspot = h => {
  const out = {
    id: String(h.id || uid()),
    type: h.type == 'info' ? 'info' : 'link',
    to: h.type == 'info' || h.to == null ? undefined : String(h.to),
    label: String(h.label ?? ''),
    text: String(h.text ?? ''),
    shape: SHAPES.includes(h.shape) ? h.shape : 'arrow',
    color: /^#[0-9a-f]{6}$/i.test(h.color) ? h.color : '#f59e0b',
    size: Math.min(2.5, Math.max(0.5, num(h.size, 1))),
    u: clamp01(num(h.u, 0.5)),
    v: clamp01(num(h.v, 0.5)),
  };
  // Optional, and left out at their defaults so older files and older builds match.
  const rot = (((Math.round(num(h.rot, 0)) % 360) + 540) % 360) - 180; // -180 to 179
  if (rot) out.rot = rot;
  const ts = Math.min(2, Math.max(0.6, num(h.ts, 1)));
  if (ts != 1) out.ts = ts;
  if (h.box === false) out.box = false;
  if (h.fix === true) out.fix = true;
  if (h.lp == 't' || h.lp == 'l' || h.lp == 'r') out.lp = h.lp;
  if (h.hov === true) out.hov = true;
  // Only a text note can be hidden; it stays in the project but not on the panorama.
  if (h.off === true && out.shape == 'txt') out.off = true;
  // Kept off the horizon, or near it on a wall, by cleanScene; the floor wins over the wall.
  if (h.fl === true && out.shape != 'none') out.fl = true;
  else if (h.wl === true && out.shape != 'none') out.wl = true;
  // A custom icon is named by its id in the project's icon list; the import checks it exists.
  if (out.shape == 'img') {
    if (typeof h.icon == 'string' && h.icon) out.icon = h.icon;
    else out.shape = 'arrow';
  }
  if (out.shape == 'txt' && out.type != 'info') out.shape = 'arrow'; // a note is an info hotspot
  return out;
};
// The project's last looks, look.link, look.info and look.note, each with the fields
// cleanHotspot() would keep on a hotspot of that type. Only the fields the file gives are kept, and a
// shape, icon, colour or label side that cleanHotspot() would replace is dropped, so a new
// hotspot still takes its type's defaults for those; numbers are brought into range.
function cleanLook(o) {
  if (!o || typeof o != 'object' || Array.isArray(o)) return null;
  const out = {};
  for (const kind of ['link', 'info', 'note']) {
    const v = o[kind],
      type = kind == 'note' ? 'info' : kind;
    if (!v || typeof v != 'object' || Array.isArray(v)) continue;
    // A note's look is always a note's: its marker can't be traded for another shape.
    const c = cleanHotspot({ ...v, type, ...(kind == 'note' && { shape: 'txt' }) }),
      l = Object.fromEntries(
        LOOK.filter(
          k =>
            v[k] !== undefined && c[k] !== undefined && (typeof c[k] != 'string' || c[k] === v[k])
        ).map(k => [k, c[k]])
      );
    if (kind == 'note') ['shape', 'icon', 'hov', 'fl', 'wl'].forEach(k => delete l[k]);
    if (Object.keys(l).length) out[kind] = l;
  }
  return Object.keys(out).length ? out : null;
}
const cleanScene = s => {
  const out = {
    id: String(s.id || uid()),
    name: String(s.name ?? ''),
    img: s.img,
    u0: num(s.u0, 0),
    p0: num(s.p0, 0),
    hs: (Array.isArray(s.hs) ? s.hs : []).filter(h => h && typeof h == 'object').map(cleanHotspot),
  };
  if (isDataImage(s.th)) out.th = s.th;
  if (isDataImage(s.hd)) out.hd = s.hd;
  // A square thumbnail as renderSq() makes it: a JPEG, a few tens of KB. Anything else is left
  // out and made again.
  if (
    typeof s.sq == 'string' &&
    s.sq.startsWith('data:image/jpeg;base64,/9j/') &&
    s.sq.length <= SQ_MAX
  )
    out.sq = s.sq;
  const v = s.sqv;
  if (v && typeof v == 'object') {
    const y = num(v.y, NaN),
      pt = num(v.p, NaN),
      f = num(v.f, NaN);
    if (Number.isFinite(y) && Math.abs(pt) <= PI / 2 && f >= FOV_MIN && f <= FOV_MAX)
      out.sqv = { y: ((y % 1) + 1) % 1, p: pt, f };
  }
  const nt = cleanNote(s.note);
  if (nt) out.note = nt;
  // A clip, as the editor takes it: audio, 8 MB at most, with a delay of up to 30 s.
  const a = s.snd;
  if (a && typeof a.src == 'string' && /^data:audio\//.test(a.src) && a.src.length < 1.1e7) {
    out.snd = { src: a.src, name: String(a.name ?? '').slice(0, 120) };
    if (a.loop === true) out.snd.loop = true;
    const dl = Math.round(Math.min(30, Math.max(0, num(a.delay, 0))));
    if (dl) out.snd.delay = dl;
  }
  if (s.n != null && Number.isFinite(+s.n)) out.n = +s.n;
  const f0 = num(s.f0, NaN);
  if (f0 >= FOV_MIN && f0 <= FOV_MAX) out.f0 = f0;
  if (Array.isArray(s.lq) && s.lq.length == 4 && s.lq.every(v => Number.isFinite(+v))) {
    const q = new THREE.Quaternion().fromArray(s.lq.map(Number));
    // A unit quaternion, give or take rounding; anything else would collapse the scene.
    if (Math.abs(q.length() - 1) < 0.01)
      out.lq = q
        .normalize()
        .toArray()
        .map(v => Math.round(v * 1e6) / 1e6);
  }
  out.hs.forEach(h => layClamp(h, out.lq || NO_TILT));
  if (s.pp && typeof s.pp == 'object')
    out.pp = { x: clamp01(num(s.pp.x, 0.5)), y: clamp01(num(s.pp.y, 0.5)) };
  if (typeof s.taken == 'string' && TAKEN.test(s.taken)) out.taken = s.taken;
  if (s.hide === true) out.hide = true;
  if (s.gps && typeof s.gps == 'object') {
    const lat = num(s.gps.lat, NaN),
      lon = num(s.gps.lon, NaN);
    if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) out.gps = { lat, lon };
  }
  const src = cleanSrc(s.src);
  if (src) out.src = src;
  // The camera, as readCapture() writes it: printable text of at most CAM_MAX characters.
  const cam =
    typeof s.cam == 'string' &&
    s.cam
      .replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
      .trim()
      .slice(0, CAM_MAX)
      .trim();
  if (cam) out.cam = cam;
  return out;
};
// The file a scene was made from: its hash (for finding duplicates), name, pixel size, size
// in bytes and type. Whatever doesn't check out is left out.
function cleanSrc(o) {
  if (!o || typeof o != 'object' || Array.isArray(o)) return null;
  const out = {},
    int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi,
    str = (v, n) => typeof v == 'string' && v.trim().slice(0, n);
  if (typeof o.h == 'string' && /^[0-9a-f]{64}$/.test(o.h)) out.h = o.h;
  if (str(o.name, 120)) out.name = str(o.name, 120);
  if (int(o.w, 1, 65535)) out.w = o.w;
  if (int(o.h0, 1, 65535)) out.h0 = o.h0;
  if (int(o.bytes, 0, Number.MAX_SAFE_INTEGER)) out.bytes = o.bytes;
  if (str(o.type, 40)) out.type = str(o.type, 40);
  return Object.keys(out).length ? out : null;
}
$('pfile').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  toast(t('msg.importing'), { ms: 60000, key: 'imp' });
  try {
    const raw = JSON.parse(await f.text());
    if (!raw || typeof raw != 'object') throw new Error('invalid');
    if (raw.v && raw.v > SCHEMA) throw new Error('newer');
    const d = {
      v: SCHEMA,
      title: String(raw.title ?? ''),
      desc: String(raw.desc ?? ''),
      auto: !!raw.auto,
      walk: raw.walk !== false,
      ...(raw.walk !== false && raw.tr === 'fade' && { tr: 'fade' }),
      ...((raw.autoSpd === 0.5 || raw.autoSpd === 2) && { autoSpd: raw.autoSpd }),
      meta: !!raw.meta,
      ...(raw.hd === true && { hd: true }),
      ...(raw.click === true && { click: true }),
      ...(raw.snap === true && { snap: true }),
      ...((raw.bar === 'names' || raw.bar === 'none') && { bar: raw.bar }),
      eurl: typeof raw.eurl == 'string' ? raw.eurl : '',
      scenes: (Array.isArray(raw.scenes) ? raw.scenes : [])
        .filter(s => s && isDataImage(s.img))
        .map(cleanScene),
    };
    if (!d.scenes.length) throw new Error('empty');
    if (raw.nadir && isDataImage(raw.nadir.img))
      d.nadir = { img: raw.nadir.img, r: Math.min(50, Math.max(8, num(raw.nadir.r, 25))) };
    if (raw.plan && isDataImage(raw.plan.img)) d.plan = { img: raw.plan.img };
    if (raw.cover && isDataImage(raw.cover.img)) d.cover = { img: raw.cover.img, t: Date.now() };
    if (raw.logo && isDataImage(raw.logo.img)) d.logo = cleanLogo(raw.logo);
    const icons = (Array.isArray(raw.icons) ? raw.icons : [])
      // Only what readIcon() makes: a PNG of at most 256 px, a few hundred KB at most.
      .filter(
        ic =>
          ic &&
          typeof ic.id == 'string' &&
          ic.id &&
          typeof ic.img == 'string' &&
          ic.img.startsWith('data:image/png;') &&
          ic.img.length <= ICON_MAX_CHARS
      )
      .slice(0, 200)
      .map(ic => ({
        id: ic.id,
        name: String(ic.name ?? '').slice(0, 60),
        img: ic.img,
        ar: Math.min(10, Math.max(0.1, num(ic.ar, 1))),
      }));
    if (icons.length) d.icons = icons;
    for (const s of d.scenes)
      for (const h of s.hs)
        if (h.shape == 'img' && !icons.some(ic => ic.id == h.icon)) {
          h.shape = 'arrow';
          delete h.icon;
        }
    const look = cleanLook(raw.look);
    if (look) {
      for (const l of Object.values(look))
        if (l.icon !== undefined && !icons.some(ic => ic.id == l.icon)) {
          delete l.shape;
          delete l.icon;
        }
      d.look = look;
    }
    const a = raw.audio;
    if (a && typeof a.src == 'string' && a.src.startsWith('data:'))
      d.audio = {
        src: a.src,
        name: String(a.name ?? ''),
        vol: Math.min(1, Math.max(0, num(a.vol, 0.6))),
      };
    for (const s of d.scenes) {
      s.blob = dataToBlob(s.img);
      s.img = objURL(s.blob);
      if (s.hd) {
        s.hdBlob = dataToBlob(s.hd);
        s.hd = objURL(s.hdBlob);
      }
      if (s.snd) {
        s.snd.blob = dataToBlob(s.snd.src);
        s.snd.src = objURL(s.snd.blob);
      }
      if (s.sq) {
        s.sqBlob = dataToBlob(s.sq);
        s.sq = objURL(s.sqBlob);
        sqMade.set(s.sqBlob, { img: s.blob, key: sqKey(s) });
      }
    }
    if (d.audio) {
      d.audio.blob = dataToBlob(d.audio.src);
      d.audio.src = objURL(d.audio.blob);
    }
    if (d.plan) {
      d.plan.blob = dataToBlob(d.plan.img);
      d.plan.img = objURL(d.plan.blob);
    }
    if (d.cover) {
      d.cover.blob = dataToBlob(d.cover.img);
      d.cover.img = objURL(d.cover.blob);
    }
    d.title = d.title || t('def.imported');
    iqClear(true);
    await flush();
    const nid = uid() + uid();
    setProject(nid, d);
    d.scenes.forEach(s => dirtyScenes.add(s.id));
    audioDirty = !!d.audio;
    planDirty = !!d.plan;
    coverDirty = !!d.cover;
    storedSceneIds = new Set();
    storedSnd = new Map();
    storedSq = new Map();
    await flush();
    closeLib();
    toast(t('msg.imported'), { key: 'imp' });
    if (!(await storageKept()))
      toast(t('msg.imported') + ' ' + t('msg.notPersisted'), {
        ms: 14000,
        key: 'imp',
      });
  } catch (x) {
    toast(t(x.message == 'newer' ? 'msg.newerFile' : 'msg.badFile'), { key: 'imp' });
  }
};
// ───────────── project library ─────────────
const safeName = title =>
  String(title || 'tour')
    .replace(/[\\\/:*?"<>|]+/g, '_')
    .trim() || 'tour';
function closeLib() {
  const m = $('libm');
  if (!m || m.hidden) return;
  m.hidden = true;
  $('lib').focus();
}
function setProject(id, d) {
  // Choices left open belong to the project being closed.
  closeGrid();
  closeTexts();
  iqClear(true);
  if (project !== d) revokeProject(project);
  projectId = id;
  project = d;
  scenes = project.scenes;
  stopFade();
  sphereMat.map = fadeMesh.material.map = null;
  for (const k in textures) dropTexture(k);
  for (const k in texLoads) delete texLoads[k];
  urgentIds.clear();
  resetHist();
  $('pdesc').value = project.desc || '';
  current = -1;
  selId = placing = null;
  placingPlan = false;
  setPlanBig(false);
  mode = 'edit';
  applyMigration(d);
  storedSceneIds = new Set(scenes.map(s => s.id));
  storedSnd = new Map(scenes.filter(s => s.snd).map(s => [s.id, s.snd.blob]));
  storedSq = new Map(scenes.filter(s => s.sqBlob).map(s => [s.id, s.sqBlob]));
  editCount = 0;
  heldLinks = [];
  sceneWas = [];
  hsWas = new Map();
  $('ptitle').value = project.title || '';
  syncAuto();
  $('trn').value = transition();
  $('hdon').checked = !!project.hd;
  $('ca').checked = !!project.click;
  $('sbar').value = barKind();
  toast('');
  if (scenes.length) showScene(0);
  else {
    sphereMat.map = null;
    sphereMat.needsUpdate = true;
    buildHotspots();
    ui();
  }
  sqFill(); // scenes from before square thumbnails
}
async function openProject(id) {
  if (id == projectId) return;
  iqClear(true);
  await flush();
  try {
    const d = await loadProject(id);
    if (d) {
      setProject(id, d);
      await dbOp('put', 'last', id);
    } else toast(t('msg.openFail'));
  } catch (e) {
    toast(t('msg.openFailStore'));
  }
}
async function newProject() {
  iqClear(true);
  await flush();
  setProject(uid() + uid(), { v: SCHEMA, title: t('def.newProj'), scenes: [] });
  await flush();
  closeLib();
}
async function duplicateProject(id) {
  await flush();
  const d = await dbOp('get', 'p:' + id);
  if (!d) return;
  const nid = uid() + uid(),
    e = library.find(x => x.id == id) || {};
  try {
    for (const s of d.scenes || []) {
      const b = await dbOp('get', 'b:' + id + ':' + s.id).catch(() => null);
      if (b instanceof Blob) await dbOp('put', 'b:' + nid + ':' + s.id, b);
      const h = s.hd && (await dbOp('get', 'h:' + id + ':' + s.id).catch(() => null));
      if (h instanceof Blob) await dbOp('put', 'h:' + nid + ':' + s.id, h);
      const sa = s.snd && (await dbOp('get', 'sa:' + id + ':' + s.id).catch(() => null));
      if (sa instanceof Blob) await dbOp('put', 'sa:' + nid + ':' + s.id, sa);
      const sq = s.sq && (await dbOp('get', 't:' + id + ':' + s.id).catch(() => null));
      if (sq instanceof Blob) await dbOp('put', 't:' + nid + ':' + s.id, sq);
    }
    const a = await dbOp('get', 'a:' + id).catch(() => null);
    if (a instanceof Blob) await dbOp('put', 'a:' + nid, a);
    const pl = await dbOp('get', 'pl:' + id).catch(() => null);
    if (pl instanceof Blob) await dbOp('put', 'pl:' + nid, pl);
    const cv = await dbOp('get', 'cv:' + id).catch(() => null);
    if (cv instanceof Blob) await dbOp('put', 'cv:' + nid, cv);
    const n = JSON.parse(JSON.stringify(d));
    n.title = (d.title || '') + t('def.copySuffix');
    await dbOp('put', 'p:' + nid, n);
    library.push({ ...e, id: nid, title: n.title, t: Date.now() });
    await dbOp('put', 'idx', library);
    toast(t('msg.duplicated'));
  } catch (x) {
    saveFailed(x);
  }
}
async function deleteProject(id) {
  try {
    const d = await dbOp('get', 'p:' + id).catch(() => null);
    for (const s of d?.scenes || []) {
      await dbOp('del', 'b:' + id + ':' + s.id).catch(() => {});
      await dbOp('del', 'h:' + id + ':' + s.id).catch(() => {});
      await dbOp('del', 'sa:' + id + ':' + s.id).catch(() => {});
      await dbOp('del', 't:' + id + ':' + s.id).catch(() => {});
    }
    await dbOp('del', 'a:' + id).catch(() => {});
    await dbOp('del', 'pl:' + id).catch(() => {});
    await dbOp('del', 'cv:' + id).catch(() => {});
    await dbOp('del', 'p:' + id);
    library = library.filter(x => x.id != id);
    await dbOp('put', 'idx', library);
  } catch (x) {
    saveFailed(x);
    return;
  }
  if (id == projectId) {
    projectId = null;
    clearTimeout(saveTimer);
    if (library.length) await openProject(library[0].id);
    else await newProject();
  }
}
const fmtDate = ms =>
  new Date(ms).toLocaleDateString(LANG == 'ar' ? 'ar-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
function renderLibrary() {
  const L = [...library].sort((a, b) => b.t - a.t);
  $('libg').innerHTML = L.length
    ? L.map(
        e =>
          `<div class="pc ${e.id == projectId ? 'on' : ''}" data-id="${esc(e.id)}">${e.th ? `<img src="${esc(e.th)}" alt="">` : '<div class="ph"></div>'}<div class="in"><b dir="auto">${esc(e.title)}</b><small>${esc(t('lib.scenes', { n: e.n || 0 }))} · ${fmtDate(e.t)}</small><div class="row"><button data-a="open">${esc(t(e.id == projectId ? 'lib.current' : 'lib.open'))}</button><button data-a="dup">${esc(t('lib.dup'))}</button></div><div class="row"><button data-a="exp">${esc(t('act.saveCopy'))}</button><button data-a="del" class="dng">${esc(t('act.delete'))}</button></div></div></div>`
      ).join('')
    : `<p>${esc(t('lib.empty'))}</p>`;
}
if (!EMBED) {
  $('lib').onclick = () => {
    renderLibrary();
    $('libm').hidden = false;
    $('libx').focus();
  };
  $('libx').onclick = closeLib;
  $('libn').onclick = newProject;
  $('libm').onclick = e => {
    if (e.target == $('libm')) closeLib();
  };
  addEventListener('keydown', e => {
    if (e.key == 'Escape') closeLib();
  });
  addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
  });
  $('libg').onclick = async ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    const id = b.closest('.pc').dataset.id,
      a = b.dataset.a;
    if (a == 'open') {
      await openProject(id);
      closeLib();
      return;
    }
    if (a == 'dup') await duplicateProject(id);
    else if (a == 'exp') {
      await flush();
      toast(t('msg.preparing'), { ms: 60000, key: 'exp' });
      try {
        let out;
        if (id == projectId) out = await portableProject();
        else {
          const d = await loadProject(id);
          if (!d) throw new Error('missing');
          out = await toPortable(d);
          revokeProject(d);
        }
        saveFile(safeName(out.title) + '.json', JSON.stringify(out), 'application/json');
        toast(t('msg.projFileSaved') + (out.hdLeft ? ' ' + t('msg.hdLeft') : ''), {
          ms: out.hdLeft ? 12000 : 0,
          key: 'exp',
        });
      } catch (x) {
        toast(t('msg.projExpFail'), { key: 'exp' });
      }
    } else if (a == 'del') {
      if (b.dataset.c != '1') {
        b.dataset.c = '1';
        b.textContent = t('act.confirmDel');
        setTimeout(() => {
          b.dataset.c = '';
          b.textContent = t('act.delete');
        }, 3000);
        return;
      }
      await deleteProject(id);
    }
    renderLibrary();
  };
}
// ───────────── scene grid ─────────────
// Every scene as a thumbnail over the whole stage, with a search field. It is how a visitor
// finds one scene among 150, and with previous and next in the bar it is how a keyboard
// reaches every scene, since the hotspots on the panorama can't take focus. The grid is one
// tab stop that the arrow keys move through. Choosing a scene jumps there without a walk.
let gridFrom = null,
  // In the editor the grid also picks a link's destination: then it lists every other scene,
  // hidden ones too, and hands the choice to gridPick.fn instead of going there.
  gridPick = null;
const gridCells = () => [...$('sgl').children].filter(b => !b.hidden);
function openGrid(from, pick) {
  // While the grid is open the panel still works; asking again leaves the open one as it is.
  if (!$('sgm').hidden) return;
  const L = $('sgl');
  gridFrom = from;
  gridPick = pick || null;
  $('sgt').textContent = t(pick ? 'dest.title' : 'nav.all');
  $('sgr').hidden = !pick;
  if (pick) $('sgrc').checked = lsGet('vrt.back') != '0';
  // Each cell keeps its scene's place in the tour, and shows its place in the bar's count.
  L.innerHTML = (pick ? scenes.filter((s, i) => i != current) : navScenes())
    .map((s, n) => {
      // Picking, a cell counts the scene's place in the tour and marks the link's destination.
      const i = scenes.indexOf(s),
        k = pick ? i : n,
        on = pick ? s.id == pick.to : i == current;
      return `<button data-i="${i}" data-n="${k}" data-id="${esc(s.id)}" tabindex="-1"${on ? ' class="on" aria-current="true"' : ''}><span class="no" dir="ltr">${k + 1}</span>${thumbOf(s) ? `<img src="${esc(thumbOf(s))}" alt="" loading="lazy" draggable="false">` : '<span class="ph"></span>'}<span class="nm" dir="auto">${esc(s.name)}</span></button>`;
    })
    .join('');
  $('sgf').value = '';
  filterGrid();
  $('sgm').hidden = false;
  gridFocus(L.querySelector('.on') || L.firstElementChild, true);
}
// Closing without a choice tells a pick so: a link placed a moment ago then goes again.
function closeGrid() {
  if ($('sgm').hidden) return;
  const p = gridPick;
  gridPick = null;
  $('sgm').hidden = true;
  $('sgl').innerHTML = '';
  p?.cancel?.();
  // The bar may have been redrawn meanwhile; its grid button stands in for the one pressed.
  const f = gridFrom?.isConnected ? gridFrom : $('sb').querySelector('[data-a="grid"]');
  gridFrom = null;
  f?.focus({ preventScroll: true });
}
// A pick hands over the scene itself, found by id: the list may have been reordered under it.
function pickGrid(i, id) {
  const p = gridPick;
  if (p) {
    gridPick = null;
    lsSet('vrt.back', $('sgrc').checked ? '1' : '0');
    closeGrid();
    const to = scenes.find(s => s.id == id);
    return to ? p.fn(to, $('sgrc').checked) : p.cancel?.();
  }
  closeGrid();
  if (i != current && !walking) jumpTo(i);
}
function filterGrid() {
  const q = $('sgf').value,
    m = sceneMatcher(q, true),
    L = $('sgl'),
    cells = [...L.children].sort((a, b) => a.dataset.i - b.dataset.i),
    rank = cells.map(b => m(scenes[+b.dataset.i], +b.dataset.n));
  let hits = 0;
  cells.forEach((b, k) => {
    b.hidden = !rank[k];
    hits += !b.hidden;
  });
  // Matches by name come first and matches in the notes after them, each in tour order. The
  // cells move in the DOM rather than by CSS order, because the arrow keys follow the DOM.
  const order = cells.filter((b, k) => rank[k] == 2).concat(cells.filter((b, k) => rank[k] != 2));
  if (order.some((b, k) => L.children[k] !== b)) L.append(...order);
  $('sge').hidden = hits > 0;
  $('sgn').textContent = q.trim()
    ? t('nav.matches', { n: hits, t: cells.length })
    : t('lib.scenes', { n: cells.length });
  // The tab stop moves to the first match when its own cell is filtered out.
  const c = gridCells();
  if (c.length && !c.some(b => b.tabIndex == 0)) {
    $('sgl')
      .querySelectorAll('[tabindex="0"]')
      .forEach(b => (b.tabIndex = -1));
    c[0].tabIndex = 0;
  }
}
// Makes b the grid's tab stop and focuses it, centred or just brought into view. The list is
// scrolled by hand: scrollIntoView() would also scroll a page that embeds the tour.
function gridFocus(b, centre) {
  if (!b) return;
  const L = $('sgl');
  L.querySelectorAll('[tabindex="0"]').forEach(x => (x.tabIndex = -1));
  b.tabIndex = 0;
  b.focus({ preventScroll: true });
  const y = b.offsetTop,
    h = b.offsetHeight,
    pad = 16;
  if (centre) L.scrollTop = y - (L.clientHeight - h) / 2;
  else if (y - pad < L.scrollTop) L.scrollTop = y - pad;
  else if (y + h + pad > L.scrollTop + L.clientHeight) L.scrollTop = y + h + pad - L.clientHeight;
}
$('sgf').oninput = filterGrid;
$('sgx').onclick = closeGrid;
$('sgl').onclick = e => {
  const b = e.target.closest('button');
  if (b) pickGrid(+b.dataset.i, b.dataset.id);
};
$('sgm').onclick = e => {
  if (e.target == $('sgm')) closeGrid();
};
$('sgm').addEventListener('keydown', e => {
  const f = $('sgf'),
    a = document.activeElement,
    c = gridCells(),
    stop = c.find(b => b.tabIndex == 0);
  if (e.key == 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    // The first Escape in a search field with text clears it, as it does elsewhere.
    if (a == f && f.value) {
      f.value = '';
      filterGrid();
    } else closeGrid();
    return;
  }
  // Focus stays in the dialog: close, search, then the grid.
  if (e.key == 'Tab') {
    const ring = [$('sgx'), f, gridPick && $('sgrc'), stop].filter(Boolean),
      k = ring.indexOf(a);
    e.preventDefault();
    ring[k < 0 ? 0 : (k + (e.shiftKey ? ring.length - 1 : 1)) % ring.length].focus();
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (a == f) {
    // Down goes into the grid; Enter opens the first match of a search.
    if (e.key == 'ArrowDown' && stop) {
      e.preventDefault();
      gridFocus(stop);
    } else if (e.key == 'Enter' && f.value.trim() && c.length) {
      e.preventDefault();
      pickGrid(+c[0].dataset.i);
    }
    return;
  }
  const i = c.indexOf(a);
  if (i < 0) return;
  let cols = 1;
  while (cols < c.length && c[cols].offsetTop == c[0].offsetTop) cols++;
  const rtl = isRTL(),
    go = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: cols, ArrowUp: -cols }[
      e.key
    ];
  let k;
  if (go != null) k = i + go;
  else if (e.key == 'Home') k = 0;
  else if (e.key == 'End') k = c.length - 1;
  else {
    // Typing a letter goes to the search field, which takes the letter.
    if (e.key.length == 1 && e.key != ' ') f.focus();
    return;
  }
  e.preventDefault();
  if (k < 0) {
    if (e.key == 'ArrowUp') f.focus();
    return;
  }
  // Down from the row above a short last row lands on its last cell.
  if (k >= c.length) k = c[c.length - 1].offsetTop > a.offsetTop ? c.length - 1 : i;
  gridFocus(c[k]);
});

// ───────────── reordering by dragging ─────────────
// A pointer drag that reorders a list of cards, for a mouse, a pen and a finger alike: HTML5
// drag and drop never starts on a phone. A mouse drags as soon as it moves; a finger first holds
// still for HOLD_MS, so a swipe still scrolls the list. The card lifts and follows the pointer, a
// bar shows where it will land, the list scrolls near its edges, and Escape puts it all back.
// o.card(el): the card a press on el starts, or null; o.ids(card): the ids that move with it;
// o.drop(ids, id, after): the move, before or after the card with that id; o.rows(): whether the
// cards stack in rows, so the bar runs across rather than beside them; o.can(): whether moving is
// open now; o.long(card): a finger held still for LONG_MS; o.scroller: what scrolls; o.layer:
// where the lifted card and the bar are drawn, so the card keeps the styles of its list.
const HOLD_MS = 250,
  LONG_MS = 500;
let sortDrag = null,
  sortDropAt = 0; // when a drag or a long press ended, so the click that follows is let go
function dragSort(box, o) {
  const end = (d, drop) => {
    clearTimeout(d.hold);
    clearTimeout(d.long);
    cancelAnimationFrame(d.raf);
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', cancel);
    removeEventListener('keydown', key, true);
    sortDrag = null;
    if (d.live || d.longDone) sortDropAt = performance.now();
    if (!d.live) return d.card.classList.remove('hold');
    d.ghost.remove();
    d.bar.remove();
    box.querySelectorAll('.drg, .hold').forEach(c => c.classList.remove('drg', 'hold'));
    box.classList.remove('sorting');
    if (!drop || !d.at || d.ids.includes(d.at.dataset.id)) return;
    // The cards still on show slide from where they were to their new places.
    const was = new Map(
      reduceMotion.matches
        ? []
        : [...box.querySelectorAll(o.sel)].map(c => [c, c.getBoundingClientRect()])
    );
    o.drop(d.ids, d.at.dataset.id, d.after);
    const v = o.scroller.getBoundingClientRect();
    was.forEach((r, c) => {
      if (!c.isConnected) return;
      const n = c.getBoundingClientRect(),
        dx = r.left - n.left,
        dy = r.top - n.top;
      if ((dx || dy) && n.bottom > v.top && n.top < v.bottom)
        c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
          duration: 200,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        });
    });
  };
  // The card under the pointer, or the nearest one, and which side of it the drop goes.
  const aim = d => {
    let c = document.elementFromPoint(d.x, d.y)?.closest(o.sel);
    if (!c || !box.contains(c)) {
      let best = 1 / 0;
      box.querySelectorAll(o.sel).forEach(x => {
        if (!x.offsetParent) return;
        const r = x.getBoundingClientRect(),
          dx = Math.max(r.left - d.x, 0, d.x - r.right),
          dy = Math.max(r.top - d.y, 0, d.y - r.bottom),
          k = dx * dx + dy * dy;
        if (k < best) {
          best = k;
          c = x;
        }
      });
    }
    d.at = c || null;
    if (!c || d.ids.includes(c.dataset.id)) {
      d.bar.hidden = true;
      return;
    }
    const r = c.getBoundingClientRect(),
      rows = o.rows(),
      g = 4; // half the gap, so the bar sits between two cards
    d.after = rows ? d.y > r.top + r.height / 2 : d.x > r.left + r.width / 2 != isRTL();
    d.bar.hidden = false;
    const b = d.bar.style;
    if (rows) {
      b.left = r.left + 'px';
      b.width = r.width + 'px';
      b.top = (d.after ? r.bottom + g : r.top - g) - 1.5 + 'px';
      b.height = '3px';
    } else {
      b.top = r.top + 'px';
      b.height = r.height + 'px';
      b.left = (d.after != isRTL() ? r.right + g : r.left - g) - 1.5 + 'px';
      b.width = '3px';
    }
  };
  // Each frame: the ghost under the pointer, the list scrolled when the pointer is near an edge.
  const frame = d => {
    const v = o.scroller.getBoundingClientRect(),
      edge = Math.min(56, v.height / 4),
      top = d.y - v.top,
      bot = v.bottom - d.y;
    if (top < edge) o.scroller.scrollTop -= Math.ceil(((edge - Math.max(top, 0)) / edge) * 18);
    else if (bot < edge) o.scroller.scrollTop += Math.ceil(((edge - Math.max(bot, 0)) / edge) * 18);
    place(d);
    d.raf = requestAnimationFrame(() => frame(d));
  };
  const place = d => {
    d.ghost.style.transform = `translate(${d.x - d.dx}px, ${d.y - d.dy}px)`;
    aim(d);
  };
  const lift = d => {
    d.live = true;
    d.ids = o.ids(d.card);
    getSelection().removeAllRanges();
    const r = d.card.getBoundingClientRect(),
      g = (d.ghost = d.card.cloneNode(true));
    d.dx = d.x0 - r.left;
    d.dy = d.y0 - r.top;
    g.removeAttribute('id');
    g.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    g.classList.add('ghost');
    g.classList.remove('hold');
    g.setAttribute('aria-hidden', 'true');
    g.style.width = r.width + 'px';
    g.style.height = r.height + 'px';
    if (d.ids.length > 1) {
      const n = document.createElement('span');
      n.className = 'gn';
      n.dir = 'ltr';
      n.textContent = d.ids.length;
      g.appendChild(n);
    }
    d.bar = document.createElement('div');
    d.bar.className = 'dropbar';
    d.bar.hidden = true;
    (o.layer || document.body).append(g, d.bar);
    box.classList.add('sorting');
    box.querySelectorAll(o.sel).forEach(c => {
      if (d.ids.includes(c.dataset.id)) c.classList.add('drg');
    });
    frame(d);
  };
  const move = e => {
    const d = sortDrag;
    if (!d || e.pointerId != d.pid) return;
    d.x = e.clientX;
    d.y = e.clientY;
    const far = Math.hypot(d.x - d.x0, d.y - d.y0);
    if (d.live) return place(d);
    // A finger that moves before it has held still is scrolling.
    if (!d.armed) {
      if (far > 8) end(d);
    } else if (far > 4) lift(d);
  };
  const up = e => {
    const d = sortDrag;
    if (!d || e.pointerId != d.pid) return;
    // Aimed where the pointer let go, which a frame may not have caught up with.
    if (d.live) {
      d.x = e.clientX;
      d.y = e.clientY;
      place(d);
    }
    end(d, true);
  };
  const cancel = e => {
    if (sortDrag && e.pointerId == sortDrag.pid) end(sortDrag);
  };
  const key = e => {
    if (e.key != 'Escape' || !sortDrag) return;
    e.preventDefault();
    e.stopPropagation();
    end(sortDrag);
  };
  box.addEventListener('pointerdown', e => {
    // A view that can't be reordered still takes a long press.
    const can = () => !o.can || o.can();
    if (sortDrag || e.button || !(can() || (o.long && e.pointerType == 'touch'))) return;
    const c = o.card(e.target);
    if (!c) return;
    const d = (sortDrag = {
      stop: () => end(d),
      card: c,
      pid: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      x: e.clientX,
      y: e.clientY,
      armed: e.pointerType == 'mouse' && can(),
      live: false,
    });
    if (!d.armed) {
      d.hold = setTimeout(() => {
        if (!can()) return;
        d.armed = true;
        c.classList.add('hold');
      }, HOLD_MS);
      if (o.long && e.pointerType == 'touch')
        d.long = setTimeout(() => {
          if (d.live) return;
          d.longDone = true;
          sortDropAt = performance.now() + 1e4; // until the finger lifts
          o.long(c);
        }, LONG_MS);
    }
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', cancel);
    addEventListener('keydown', key, true);
  });
  // Once a finger has held still, it moves the card rather than the list.
  box.addEventListener(
    'touchmove',
    e => {
      if (sortDrag?.armed) e.preventDefault();
    },
    { passive: false }
  );
  box.addEventListener('contextmenu', e => {
    if (sortDrag?.armed) e.preventDefault();
  });
  // The click that ends a drag or a long press is not a tap.
  box.addEventListener(
    'click',
    e => {
      if (sortDropAt > performance.now() - 400) {
        e.preventDefault();
        e.stopPropagation();
        sortDropAt = 0;
      }
    },
    true
  );
}
if (!EMBED)
  dragSort($('scenes'), {
    sel: '.sth',
    card: el => el.closest('#scenes .sth'),
    ids: c => [c.dataset.id],
    drop: (ids, at, after) => moveIds(ids, dropPlace(ids, at, after)),
    rows: () => false,
    scroller: $('panel'),
  });

// ───────────── scene manager ─────────────
// Every scene of the tour as a card on a full screen: the panel's list fits a few dozen, and a
// survey has a hundred and fifty. The view can be searched and sorted without touching the
// tour's order; "Use this order" makes the sorted view the tour's. Scenes are selected with the
// pointer (Shift for a range, Ctrl or Cmd for one), a long press on a phone, or Space on a card's
// checkbox, and the selection is deleted, moved to either end or hidden from the bar together,
// each as one step of undo. In tour order the cards can be dragged into place.
// Thumbnails load as their cards come near the screen and are let go once they are well past it,
// so 150 of them are never decoded at once on a phone.
const SM_DENS = ['l', 's', 'list'];
let smFrom = null,
  smSel = new Set(), // selected scene ids
  smAnchor = null, // the id a Shift range starts from
  smSort = 'tour',
  smDens = lsGet('vrt.smd'),
  smIO = null,
  smEdit = null, // the id of the scene being renamed
  smDelArmed = 0;
if (SM_DENS.indexOf(smDens) < 0) smDens = 'l';
const smOpen = () => !EMBED && !$('smg').hidden,
  smCards = () => [...$('sml').children].filter(c => !c.hidden),
  smStop = () => $('sml').querySelector('.smk[tabindex="0"]')?.closest('.smc'),
  smScene = c => scenes.find(s => s.id == c.dataset.id);
function smOrder(list) {
  if (smSort == 'tour') return list;
  const k = smSort.replace('-', ''),
    dir = smSort[0] == '-' ? -1 : 1,
    pos = new Map(scenes.map((s, i) => [s, i])),
    col = new Intl.Collator(LANG, { numeric: true, sensitivity: 'base' });
  return list.slice().sort((a, b) => {
    let r;
    if (k == 'name') r = dir * col.compare(a.name, b.name);
    // Scenes without a capture date come last either way.
    else r = !a.taken - !b.taken || dir * (a.taken < b.taken ? -1 : a.taken > b.taken ? 1 : 0);
    return r || pos.get(a) - pos.get(b);
  });
}
// A card's thumbnail is loaded while the card is near the screen, and let go otherwise.
function smThumb(c) {
  const im = c.querySelector('img');
  if (!c._near || !c._src) im.removeAttribute('src');
  else if (im.getAttribute('src') != c._src) im.src = c._src;
}
function smCard(s) {
  const c = document.createElement('div');
  c.className = 'smc';
  c.setAttribute('role', 'listitem');
  c.dataset.id = s.id;
  c.innerHTML = `<input type="checkbox" class="smk" tabindex="-1" aria-keyshortcuts="Enter F2 Delete"><span class="smth"><img alt="" draggable="false"></span><span class="smno" dir="ltr"></span><span class="smbd"></span><span class="smtx"><span class="smnm" dir="auto"></span><span class="smmeta"></span></span><span class="smln" dir="ltr" aria-hidden="true"></span><button type="button" class="smr" tabindex="-1"><svg class="ic"><use href="#i-edit"/></svg></button>`;
  smIO.observe(c);
  return c;
}
// Fills card c for scene s, at place i in the tour with n links into it; only what changed.
function smPaint(c, s, i, n) {
  const out = s.hs.filter(h => h.type == 'link' && h.to != s.id).length,
    badges = [i == 0 && 'st', s.hide && 'hdn', s.hdBlob && 'hd'].filter(Boolean),
    meta =
      smDens == 'list'
        ? [
            s.taken ? fmtTaken(s.taken) : '',
            s.src?.w && s.src.h0 ? fmtPx(s.src.w, s.src.h0) : '',
            s.src?.bytes ? fmtMB(s.src.bytes) : '',
          ]
            .filter(Boolean)
            .join(' · ')
        : '',
    k = [LANG, i, s.name, badges, out, n, meta, smEdit == s.id].join('\n');
  c.classList.toggle('on', i == current);
  c.classList.toggle('sel', smSel.has(s.id));
  c.querySelector('.smk').checked = smSel.has(s.id);
  c._src = thumbOf(s) || '';
  smThumb(c);
  if (c._k == k) return;
  c._k = k;
  const lb = { st: t('smg.start'), hdn: t('smg.hidden'), hd: 'HD' };
  c.classList.toggle('hid', !!s.hide);
  c.querySelector('.smno').textContent = i + 1;
  c.querySelector('.smbd').innerHTML = badges
    .map(b => `<b class="${b}">${esc(lb[b])}</b>`)
    .join('');
  if (smEdit != s.id) c.querySelector('.smnm').textContent = s.name;
  c.querySelector('.smmeta').textContent = meta;
  c.querySelector('.smmeta').hidden = !meta;
  const links = t('smg.links', { o: out, i: n });
  c.querySelector('.smln').textContent = `→ ${out}  ← ${n}`;
  c.querySelector('.smln').title = links;
  c.querySelector('.smr').setAttribute('aria-label', t('smg.rename'));
  c.querySelector('.smr').title = t('smg.rename');
  c.querySelector('.smk').setAttribute(
    'aria-label',
    [`${i + 1}. ${s.name}`, ...badges.map(b => lb[b]), links, meta]
      .filter(Boolean)
      .join(isRTL() ? '، ' : ', ')
  );
}
// Brings the dialog up to date with the tour: cards made, filled and put in the view's order.
function smDraw() {
  if (!smOpen()) return;
  const L = $('sml'),
    f = document.activeElement,
    hadFocus = L.contains(f) && f.closest('.smc')?.dataset.id,
    q = $('smf').value,
    m = sceneMatcher(q, true),
    pos = new Map(scenes.map((s, i) => [s.id, i])),
    into = new Map();
  scenes.forEach(s =>
    s.hs.forEach(h => {
      if (h.type == 'link' && h.to != s.id && pos.has(h.to))
        into.set(h.to, (into.get(h.to) || 0) + 1);
    })
  );
  for (const id of smSel) if (!pos.has(id)) smSel.delete(id);
  const view = smOrder(scenes.filter((s, i) => m(s, i))),
    have = new Map([...L.children].map(c => [c.dataset.id, c])),
    cards = view.map(s => {
      const c = have.get(s.id) || smCard(s);
      have.delete(s.id);
      smPaint(c, s, pos.get(s.id), into.get(s.id) || 0);
      return c;
    });
  have.forEach(c => {
    smIO.unobserve(c);
    c.remove();
  });
  // Moving the cards drops the focus from the one that had it, so it is put back.
  if (cards.some((c, k) => L.children[k] !== c)) L.append(...cards);
  $('smb').dataset.d = smDens;
  // One card is the list's tab stop: the one that had it, else the current scene's, else the first.
  if (!smStop() && cards.length)
    (L.querySelector('.smc.on') || cards[0]).querySelector('.smk').tabIndex = 0;
  if (hadFocus && document.activeElement !== f && !smEdit)
    (cards.find(x => x.dataset.id == hadFocus) || smStop())
      ?.querySelector('.smk')
      .focus({ preventScroll: true });
  $('sme').hidden = view.length > 0;
  const n = smSel.size;
  $('smn').textContent =
    (q.trim()
      ? t('nav.matches', { n: view.length, t: scenes.length })
      : t('lib.scenes', { n: scenes.length })) + (n ? ' · ' + t('smg.selected', { n }) : '');
  $('smbar').hidden = !n;
  $('smhint').hidden = !!n;
  $('smclr').disabled = !n;
  $('small').disabled = !view.length || view.every(s => smSel.has(s.id));
  // Hide or show, or both for a selection with scenes of either kind.
  const sel = scenes.filter(s => smSel.has(s.id));
  $('smhd').hidden = sel.every(s => s.hide);
  $('smsh').hidden = !sel.some(s => s.hide);
  if (!n) smArm(false);
  $('smdel').lastChild.textContent = t(smDelArmed ? 'smg.delAsk' : 'smg.del', { n });
  $('smap').hidden = smSort == 'tour';
  $('sms').value = smSort;
  $('smd')
    .querySelectorAll('button')
    .forEach(b => b.setAttribute('aria-pressed', b.dataset.d == smDens));
  L.classList.toggle('nodrag', smSort != 'tour');
  // A button that has just disabled or hidden itself drops the focus; it goes to the list.
  const a = document.activeElement;
  if (a == document.body || (a && $('smb').contains(a) && (a.disabled || !a.offsetParent)))
    (smStop()?.querySelector('.smk') || $('smb')).focus({ preventScroll: true });
}
function openManager(from) {
  if (EMBED || mode != 'edit' || !scenes.length || smOpen() || !$('libm').hidden) return;
  closeGrid();
  smFrom = from || document.activeElement;
  smSel = new Set();
  smAnchor = null;
  smSort = 'tour';
  $('smf').value = '';
  // Thumbnails load within 100 px of the list's edges and are let go beyond that.
  smIO = new IntersectionObserver(
    es =>
      es.forEach(e => {
        e.target._near = e.isIntersecting;
        smThumb(e.target);
      }),
    { root: $('sml'), rootMargin: '100px 0px' }
  );
  $('smg').hidden = false;
  // The messages show over the dialog and their Undo stays in reach of the keyboard, so they
  // move into it while it is open.
  $('smb').append($('msg'), $('msgs'));
  smDraw();
  const c = $('sml').querySelector('.smc.on') || $('sml').firstElementChild;
  smFocus(c, true);
}
function closeManager() {
  if (!smOpen()) return;
  if (smEdit) smRenameEnd(false);
  sortDrag?.stop();
  $('smg').hidden = true;
  $('root').append($('msg'), $('msgs'));
  smIO.disconnect();
  smIO = null;
  $('sml').innerHTML = '';
  smArm(false);
  // Back to the opener, or the panorama once no scene is left to manage.
  const f = [smFrom, $('smo')].find(x => x?.isConnected && x.offsetParent) || glCanvas;
  smFrom = null;
  f.focus({ preventScroll: true });
}
// Makes card c the list's tab stop and focuses it, centred or just brought into view.
function smFocus(c, centre) {
  if (!c) return;
  const L = $('sml');
  L.querySelectorAll('.smk[tabindex="0"]').forEach(x => (x.tabIndex = -1));
  const k = c.querySelector('.smk');
  k.tabIndex = 0;
  k.focus({ preventScroll: true });
  const y = c.offsetTop,
    h = c.offsetHeight,
    pad = 16;
  if (centre) L.scrollTop = y - (L.clientHeight - h) / 2;
  else if (y - pad < L.scrollTop) L.scrollTop = y - pad;
  else if (y + h + pad > L.scrollTop + L.clientHeight) L.scrollTop = y + h + pad - L.clientHeight;
}
function smPick(id, on) {
  if (on) smSel.add(id);
  else smSel.delete(id);
  smAnchor = id;
}
// Adds the cards from the anchor to c, in the view's order, to the selection.
function smRange(c) {
  const cs = smCards(),
    a = cs.findIndex(x => x.dataset.id == smAnchor),
    b = cs.indexOf(c);
  if (a < 0) return smPick(c.dataset.id, true);
  cs.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(x => smSel.add(x.dataset.id));
}
function smOpenScene(c) {
  const i = scenes.findIndex(s => s.id == c.dataset.id);
  closeManager();
  if (i >= 0 && i != current) showScene(i);
}
function smArm(on) {
  clearTimeout(smDelArmed);
  smDelArmed = on ? setTimeout(() => smArm(false), 3000) : 0;
  const b = $('smdel');
  if (b) b.lastChild.textContent = t(on ? 'smg.delAsk' : 'smg.del', { n: smSel.size });
}
function smRename(c) {
  if (smEdit) smRenameEnd(true);
  const s = smScene(c);
  if (!s) return;
  smEdit = s.id;
  const nm = c.querySelector('.smnm'),
    f = document.createElement('input');
  f.className = 'smi';
  f.dir = 'auto';
  f.value = s.name;
  f.setAttribute('aria-label', t('smg.rename'));
  nm.hidden = true;
  nm.after(f);
  f.focus();
  f.select();
  f.onkeydown = e => {
    if (e.key == 'Enter' || e.key == 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      smRenameEnd(e.key == 'Enter', true);
    }
  };
  f.onblur = () => smEdit == s.id && smRenameEnd(true);
}
// Ends the rename, keeping the new name or not; back gives the focus back to the card.
function smRenameEnd(keep, back) {
  const id = smEdit,
    c = [...$('sml').children].find(x => x.dataset.id == id),
    f = c?.querySelector('.smi'),
    s = scenes.find(x => x.id == id),
    v = f ? f.value.trim() : '';
  smEdit = null;
  if (c) {
    c._k = '';
    c.querySelector('.smnm').hidden = false;
    if (back) smFocus(c);
    f?.remove();
  }
  if (keep && s && v && v != s.name) {
    s.name = v;
    save();
    ui();
  } else smDraw();
}
if (!EMBED) {
  $('smo').onclick = e => openManager(e.currentTarget);
  $('smx').onclick = closeManager;
  // The click that ends a drag let go over the backdrop is not a click on it.
  $('smg').onclick = e => {
    if (e.target == $('smg') && sortDropAt < performance.now() - 400) closeManager();
  };
  $('smf').oninput = smDraw;
  $('sms').onchange = e => {
    smSort = e.target.value;
    smDraw();
  };
  $('smd').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    smDens = b.dataset.d;
    lsSet('vrt.smd', smDens);
    $('sml')
      .querySelectorAll('.smc')
      .forEach(c => (c._k = ''));
    smDraw();
  };
  $('smap').onclick = () => {
    const pid = projectId,
      was = idsOf(scenes);
    if (!setOrder(idsOf(smOrder(scenes)))) return;
    smSort = 'tour';
    smDraw();
    toast(t('smg.ordered'), {
      action: { label: t('act.undo'), fn: () => pid == projectId && setOrder(was) },
    });
  };
  $('small').onclick = () => {
    smCards().forEach(c => smSel.add(c.dataset.id));
    smDraw();
  };
  $('smclr').onclick = () => {
    smSel.clear();
    smAnchor = null;
    smDraw();
    smStop()?.querySelector('.smk').focus();
  };
  $('smdel').onclick = () => {
    if (!smSel.size) return;
    if (!smDelArmed) return smArm(true);
    smArm(false);
    // The focus goes on to the card after the last one selected, or else back to one before.
    const ids = [...smSel],
      cs = smCards(),
      last = cs.map(c => smSel.has(c.dataset.id)).lastIndexOf(true),
      next =
        cs.slice(last + 1).find(c => !smSel.has(c.dataset.id)) ||
        cs
          .slice(0, last)
          .reverse()
          .find(c => !smSel.has(c.dataset.id));
    smSel.clear();
    deleteScenes(ids);
    if (!scenes.length) return closeManager();
    smDraw();
    smFocus(next?.isConnected ? next : smCards()[0]);
  };
  const toEnd = end => moveIds([...smSel], end ? 1 / 0 : 0);
  $('smst').onclick = () => toEnd(false);
  $('smen').onclick = () => toEnd(true);
  const hide = on => {
    let n = 0;
    snapshotNow();
    scenes.forEach(s => {
      if (!smSel.has(s.id) || !!s.hide == on) return;
      if (on) s.hide = true;
      else delete s.hide;
      n++;
    });
    if (!n) return;
    save();
    snapshotNow();
    ui();
  };
  $('smhd').onclick = () => hide(true);
  $('smsh').onclick = () => hide(false);
  $('sml').onclick = e => {
    const c = e.target.closest('.smc');
    if (!c || e.target.closest('.smi')) return;
    const id = c.dataset.id,
      k = e.target.closest('.smk');
    if (e.target.closest('.smr')) return smRename(c);
    if (k) {
      // The checkbox has already changed; Shift on it selects a range, as on the card.
      if (e.shiftKey && k.checked && smAnchor) smRange(c);
      smPick(id, k.checked);
    } else if (e.shiftKey && smAnchor) smRange(c);
    else if (e.ctrlKey || e.metaKey || smSel.size) smPick(id, !smSel.has(id));
    else return smOpenScene(c);
    smDraw();
    smFocus(c);
  };
  dragSort($('sml'), {
    sel: '.smc',
    card: el => !el.closest('.smk, .smr, .smi') && el.closest('#sml .smc'),
    // A selected card takes the whole selection along, in tour order.
    ids: c =>
      smSel.has(c.dataset.id) ? idsOf(scenes.filter(s => smSel.has(s.id))) : [c.dataset.id],
    drop: (ids, at, after) => moveIds(ids, dropPlace(ids, at, after)),
    rows: () => smDens == 'list',
    can: () => smSort == 'tour' && !smEdit,
    long: c => {
      smPick(c.dataset.id, true);
      smDraw();
      smFocus(c);
    },
    scroller: $('sml'),
    layer: $('smb'),
  });
  $('smb').addEventListener('keydown', e => {
    const a = document.activeElement,
      f = $('smf'),
      c = a?.classList.contains('smk') && a.closest('.smc'),
      txt = a == f || a?.classList.contains('smi');
    if (e.key == 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (a == f && f.value) {
        f.value = '';
        smDraw();
      } else closeManager();
      return;
    }
    // Focus stays in the dialog.
    if (e.key == 'Tab') {
      const ring = [...$('smb').querySelectorAll('button, input, select')].filter(
        x => x.tabIndex >= 0 && !x.disabled && x.offsetParent
      );
      const k = ring.indexOf(a),
        last = ring.length - 1;
      if (k < 0 || (e.shiftKey ? k == 0 : k == last)) {
        e.preventDefault();
        ring[e.shiftKey ? last : 0]?.focus();
      }
      return;
    }
    const mod = e.ctrlKey || e.metaKey,
      key = e.key.toLowerCase();
    // Undo and redo work here too; a text field keeps them for its text.
    if (mod && !e.altKey && !txt && (key == 'z' || key == 'y')) {
      e.preventDefault();
      e.stopPropagation();
      key == 'y' || e.shiftKey ? redo() : undo();
      return;
    }
    if (a == f && e.key == 'ArrowDown' && smStop()) {
      e.preventDefault();
      smFocus(smStop());
      return;
    }
    if (!c) return;
    if (mod && key == 'a') {
      e.preventDefault();
      $('small').click();
      return;
    }
    if (mod || e.altKey) return;
    if (e.key == 'Enter') {
      e.preventDefault();
      smOpenScene(c);
      return;
    }
    if (e.key == 'F2') {
      e.preventDefault();
      smRename(c);
      return;
    }
    if (e.key == 'Delete' || e.key == 'Backspace') {
      // Deletes the selection, or this card when nothing is selected, after a second press.
      e.preventDefault();
      if (!smSel.size) smPick(c.dataset.id, true);
      smDraw();
      smArm(true);
      $('smdel').focus();
      return;
    }
    const cs = smCards(),
      i = cs.indexOf(c);
    let cols = 1;
    if (smDens != 'list') while (cols < cs.length && cs[cols].offsetTop == cs[0].offsetTop) cols++;
    const rtl = isRTL(),
      go = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: cols, ArrowUp: -cols }[
        e.key
      ];
    let k;
    if (go != null) k = i + go;
    else if (e.key == 'Home') k = 0;
    else if (e.key == 'End') k = cs.length - 1;
    else {
      // Typing a letter goes to the search field, which takes the letter.
      if (e.key.length == 1 && e.key != ' ') f.focus();
      return;
    }
    e.preventDefault();
    if (k < 0) {
      if (e.key == 'ArrowUp') f.focus();
      return;
    }
    if (k >= cs.length) k = cs[cs.length - 1].offsetTop > c.offsetTop ? cs.length - 1 : i;
    smFocus(cs[k]);
  });
  addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || !e.shiftKey || e.altKey || e.key.toLowerCase() != 'm') return;
    if (smOpen()) {
      e.preventDefault();
      closeManager();
    } else if (mode == 'edit' && scenes.length && $('libm').hidden) {
      e.preventDefault();
      openManager();
    }
  });
}

// ───────────── texts screen ─────────────
// Every text note in the tour, scene by scene: to find one, hide or show it, or go to it. A
// hidden note is off the panorama and out of the exported tour, so this is where it is kept.
let txFrom = null,
  txF = 'all'; // 'all' or 'off', the hidden ones
const txOpen = () => !EMBED && !$('txm').hidden;
const tourNotes = () => scenes.flatMap((s, i) => s.hs.filter(isNote).map(h => ({ s, i, h })));
// The Texts button shows only once there is a note, with the count of hidden ones.
function syncTexts() {
  if (EMBED) return;
  if (mode == 'view') closeTexts();
  const all = tourNotes(),
    off = all.filter(x => x.h.off).length;
  $('txo').hidden = !all.length;
  $('txob').hidden = !off;
  $('txob').textContent = off ? t('txt.hiddenN', { n: off }) : '';
  if (txOpen()) renderTexts();
}
function openTexts(from) {
  if (txOpen() || mode != 'edit') return;
  txFrom = from;
  txF = 'all';
  $('txf').value = '';
  $('txm').hidden = false;
  renderTexts();
  $('txf').focus({ preventScroll: true });
}
function closeTexts() {
  if (!txOpen()) return;
  $('txm').hidden = true;
  $('txl').innerHTML = '';
  const f = txFrom?.isConnected && !txFrom.hidden ? txFrom : $('txo');
  txFrom = null;
  f.focus({ preventScroll: true });
}
// Search matches every word in the note or in its scene's name, as the scene search does.
function renderTexts() {
  const all = tourNotes(),
    off = all.filter(x => x.h.off).length,
    w = fold($('txf').value).split(/\s+/).filter(Boolean),
    hits = all.filter(
      x =>
        (txF != 'off' || x.h.off) &&
        w.every(v => fold(x.h.label).includes(v) || fold(x.s.name).includes(v))
    ),
    keep = document.activeElement?.closest?.('#txl li') && document.activeElement;
  const was = keep && [keep.closest('li').dataset.h, keep.dataset.a];
  $('txn').textContent =
    t('txt.count', { n: all.length }) + (off ? ' · ' + t('txt.hiddenN', { n: off }) : '');
  $('txs')
    .querySelectorAll('button')
    .forEach(b => b.setAttribute('aria-pressed', b.dataset.f == txF));
  $('txa').hidden = !off;
  $('txl').innerHTML = hits
    .map(({ s, i, h }) => {
      const th = thumbOf(s);
      return `<li data-s="${esc(s.id)}" data-h="${esc(h.id)}"${h.off ? ' class="off"' : ''}>${th ? `<img src="${esc(th)}" alt="" loading="lazy" draggable="false">` : '<span class="ph"></span>'}<div class="tb"><span class="sn" dir="auto"><bdi dir="ltr">${i + 1}</bdi> · ${esc(s.name)}${h.off ? ` · <b>${esc(t('txt.isHidden'))}</b>` : ''}</span><p dir="auto">${h.label.trim() ? esc(h.label) : `<i>${esc(t('txt.empty'))}</i>`}</p></div><div class="ta"><button data-a="vis"><svg class="ic"><use href="#i-${h.off ? 'eye' : 'eyeoff'}"/></svg><span>${esc(t(h.off ? 'act.showNote' : 'act.hideNote'))}</span></button><button data-a="go">${esc(t('act.goThere'))}</button></div></li>`;
    })
    .join('');
  $('txe').hidden = hits.length > 0;
  $('txe').textContent = !all.length
    ? t('txt.none')
    : txF == 'off' && !off
      ? t('txt.noneHidden')
      : t('nav.none');
  // A redraw keeps the focus on the same button of the same note, or on the list's first.
  if (was) {
    const b =
      $('txl').querySelector(`li[data-h="${CSS.escape(was[0])}"] [data-a="${was[1]}"]`) ||
      $('txl').querySelector('button');
    (b || $('txf')).focus({ preventScroll: true });
  }
}
if (!EMBED) {
  $('txo').onclick = e => openTexts(e.currentTarget);
  $('txx').onclick = closeTexts;
  $('txf').oninput = renderTexts;
  $('txm').onclick = e => {
    if (e.target == $('txm')) closeTexts();
  };
  $('txs').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    txF = b.dataset.f;
    renderTexts();
  };
  // Show all hidden: one step of undo.
  $('txa').onclick = () => {
    const off = tourNotes().filter(x => x.h.off);
    if (!off.length) return;
    snapshotNow();
    off.forEach(x => delete x.h.off);
    buildHotspots();
    ui();
    save();
    renderTexts();
    $('txf').focus({ preventScroll: true });
  };
  $('txl').onclick = e => {
    const b = e.target.closest('button'),
      li = b?.closest('li'),
      s = li && scenes.find(x => x.id == li.dataset.s),
      h = s?.hs.find(x => x.id == li.dataset.h);
    if (!h) return;
    if (b.dataset.a == 'vis') setNoteOff(s, h, !h.off);
    else {
      closeTexts();
      goToHotspot(s.id, h.id);
    }
  };
  // Escape clears the search first, then closes; Tab stays inside the dialog.
  $('txm').addEventListener('keydown', e => {
    if (e.key == 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (document.activeElement == $('txf') && $('txf').value) {
        $('txf').value = '';
        renderTexts();
      } else closeTexts();
      return;
    }
    if (e.key != 'Tab') return;
    const f = [...$('txb').querySelectorAll('button, input')].filter(
        x => !x.hidden && x.offsetParent
      ),
      k = f.indexOf(document.activeElement);
    if (!f.length) return;
    e.preventDefault();
    f[k < 0 ? 0 : (k + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
  });
}

// ───────────── walkthrough transition ─────────────
let worldTurn = 0,
  walking = false;
const ease = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const fadeMesh = new THREE.Mesh(
  sphereGeo,
  new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthTest: false,
    depthWrite: false,
  })
);
fadeMesh.visible = false;
fadeMesh.renderOrder = 5;
const fadeGroup = new THREE.Group();
fadeGroup.add(fadeMesh);
scene3d.add(fadeGroup);
const setFov = v => {
  camera.fov = Math.max(25, v);
  camera.updateProjectionMatrix();
};
const animate = (ms, f) =>
  new Promise(r => {
    const start = performance.now(),
      step = n => {
        const k = Math.min(1, (n - start) / ms);
        f(k);
        k < 1 ? requestAnimationFrame(step) : r();
      };
    requestAnimationFrame(step);
  });
// ── cross-fade ──
// A jump, and a link taken without the walk, swap the scene at once and lay the last panorama
// over it, turned so that it shows the frame that was on screen, then fade it out. The new
// scene's hotspots fade in meanwhile (hsFade, applied in the render loop). The zoom eases to
// the new scene's start zoom, unless reduced motion is asked for or the visitor zooms.
const easeCubic = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  fadeQ = new THREE.Quaternion(),
  camQ = new THREE.Quaternion(),
  camE = new THREE.Euler(0, 0, 0, 'YXZ');
let fading = 0, // the fade in progress, or 0
  fadeSeq = 0, // numbers fades, so a fade cut short never touches the next
  hsFade = 1;
// The project's transition between scenes: 'walk', 'fade' or 'none'. A headset never walks
// or fades, since the motion would fill the visitor's whole field of view.
const transition = () => (project.walk === false ? 'none' : project.tr == 'fade' ? 'fade' : 'walk');
// A link's cross-fade lasts 500 ms and a jump's 350, less under reduced motion.
const fadeMs = jump => (reduceMotion.matches ? (jump ? 150 : 250) : jump ? 350 : 500);
// A jump, from the scene bar, the grid or the plan, cross-fades in the tour unless the project
// has no transitions. The editor's scene list stays instant, for speed while authoring.
const jumpTo = i =>
  showScene(i, { fade: mode == 'view' && transition() != 'none' && fadeMs(true) });
function stopFade() {
  if (!fading) return;
  fading = 0;
  hsFade = 1;
  setFov(fov); // a zoom cut short ends where it was heading
  fadeMesh.visible = false;
  fadeMesh.material.map = null;
  fadeMesh.quaternion.identity();
  fadeGroup.quaternion.identity();
}
function crossFade(ms, f0) {
  const id = (fading = ++fadeSeq),
    f1 = fov;
  // The camera the next frame will draw with: gyro sets the pitch itself.
  camE.set(gyro && gyroReady ? camera.rotation.x : pitch, yaw, 0);
  fadeGroup.quaternion.multiplyQuaternions(camQ.setFromEuler(camE), fadeQ);
  fadeMesh.material.opacity = 1;
  fadeMesh.visible = true;
  hsFade = 0;
  const zoom = !reduceMotion.matches && Math.abs(f1 - f0) > 0.1;
  if (zoom) setFov(f0);
  return animate(ms, k => {
    if (fading != id) return;
    const e = easeCubic(k);
    fadeMesh.material.opacity = 1 - e;
    hsFade = e;
    if (zoom && fov == f1) setFov(f0 + (f1 - f0) * e);
    if (k == 1) stopFade();
  });
}
async function ensureTexture(s, urgent) {
  try {
    await loadTexture(s, urgent);
    return true;
  } catch (e) {
    return false;
  }
}
// Where the visitor faces on arriving in scene s from scene from through hotspot h, as a
// panorama u. heading is the u they face in the scene they are leaving. In order:
// - both scenes have a north set: keep the compass heading;
// - s has a link back to from: that link points behind the visitor, so face the opposite
//   way, turned by as much as they were looking away from h. Return links are common and
//   need no setup, so most tours keep their sense of direction without a north;
// - otherwise: the start angle of s.
function arrivalHeading(from, s, h, heading) {
  if (from.n != null && s.n != null) return s.n + (heading - from.n);
  const back = s.hs.find(x => x.type == 'link' && x.to == from.id);
  if (back) return back.u + 0.5 + (heading - h.u);
  return s.u0 || 0;
}
async function walkTo(i, h) {
  if (walking || i == current) return;
  const s = scenes[i],
    from = scenes[current];
  walking = true;
  walkTarget = s.id;
  stopFade();
  $('pop').hidden = true;
  try {
    if (!(await ensureTexture(s, true))) {
      walking = false;
      return showScene(i);
    }
    if (!gyro) {
      const d = sphereToVec(h.u, h.v, 1).applyQuaternion(sceneQuat()),
        ty = Math.atan2(-d.x, -d.z),
        tp = Math.max(-0.3, Math.min(0.3, Math.asin(d.y) * 0.6)),
        y0 = yaw,
        p0 = pitch,
        dy = Math.atan2(Math.sin(ty - y0), Math.cos(ty - y0));
      await animate(450, k => {
        k = ease(k);
        yaw = y0 + dy * k;
        pitch = p0 + (tp - p0) * k;
        setFov(fov - 8 * k);
      });
    }
    const heading = worldTurn - yaw / (2 * PI),
      nextTurn = arrivalHeading(from, s, h, heading) + yaw / (2 * PI),
      // The next scene opens at its own start zoom; the push-in heads for it, so the zoom
      // carries on smoothly through the cross-fade.
      f0 = fov,
      f1 = s.f0 || FOV0;
    fadeGroup.rotation.y = 2 * PI * nextTurn + PI / 2;
    fadeMesh.quaternion.fromArray(s.lq || NO_TILT);
    fadeMesh.material.map = textures[s.id];
    fadeMesh.material.needsUpdate = true;
    fadeMesh.material.opacity = 0;
    fadeMesh.visible = true;
    hotspotGroup.visible = false;
    await animate(650, k => {
      fadeMesh.material.opacity = ease(k);
      setFov(f0 - 8 + (f1 - f0 - 22) * k);
    });
    sphereMat.map = textures[s.id];
    sphereMat.needsUpdate = true;
    worldTurn = nextTurn;
    world.rotation.y = fadeGroup.rotation.y;
    level.quaternion.copy(fadeMesh.quaternion);
    fov = f1;
    current = i;
    selId = null;
    buildHotspots();
    hotspotGroup.visible = true;
    fadeMesh.visible = false;
    ui();
    await animate(550, k => setFov(fov - 30 * (1 - ease(k))));
  } finally {
    setFov(fov);
    fadeMesh.quaternion.identity();
    fadeMesh.visible = false;
    fadeMesh.material.map = null;
    hotspotGroup.visible = true;
    walking = false;
    walkTarget = null;
  }
}
// walk stays a boolean, false for no transition, so a build that predates tr still reads it;
// tr: 'fade' is left out unless chosen.
$('trn').onchange = e => {
  const v = e.target.value;
  project.walk = v != 'none';
  if (v == 'fade') project.tr = 'fade';
  else delete project.tr;
  save();
};
// ───────────── gyroscope ─────────────
let gyro = false,
  gyroReady = false,
  gyroNeedsCalib = false,
  gyroYawOffset = 0;
const gyroQuat = new THREE.Quaternion(),
  SCREEN_QUAT = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)),
  orientQuat = new THREE.Quaternion(),
  Z_AXIS = new THREE.Vector3(0, 0, 1),
  gyroEuler = new THREE.Euler(),
  gyroForward = new THREE.Vector3();
const gyroDirection = () => gyroForward.set(0, 0, -1).applyQuaternion(gyroQuat);
function calibrateGyro() {
  if (gyroReady) {
    const f = gyroDirection();
    gyroYawOffset = yaw - Math.atan2(-f.x, -f.z);
  }
}
function onOrientation(e) {
  if (e.alpha == null) return;
  const r = THREE.MathUtils.degToRad,
    o = r(screen.orientation?.angle ?? window.orientation ?? 0);
  gyroEuler.set(r(e.beta), r(e.alpha), -r(e.gamma), 'YXZ');
  gyroQuat
    .setFromEuler(gyroEuler)
    .multiply(SCREEN_QUAT)
    .multiply(orientQuat.setFromAxisAngle(Z_AXIS, -o));
  gyroReady = true;
  if (gyroNeedsCalib) {
    gyroNeedsCalib = false;
    calibrateGyro();
  }
}
const gyroNote = s => {
  $('gyt').textContent = s;
  setTimeout(() => {
    $('gyt').textContent = t('act.gyro');
  }, 2500);
};
function gyroOff() {
  gyro = false;
  removeEventListener('deviceorientation', onOrientation);
  $('gy').classList.remove('on');
}
if (window.DeviceOrientationEvent && navigator.maxTouchPoints > 0) $('gy').hidden = false;
$('gy').onclick = async () => {
  if (gyro) {
    gyroOff();
    return;
  }
  try {
    if (
      typeof DeviceOrientationEvent.requestPermission == 'function' &&
      (await DeviceOrientationEvent.requestPermission()) != 'granted'
    ) {
      gyroNote(t('msg.gyroDenied'));
      return;
    }
    gyroReady = false;
    gyroNeedsCalib = true;
    gyro = true;
    addEventListener('deviceorientation', onOrientation);
    $('gy').classList.add('on');
    setTimeout(() => {
      if (gyro && !gyroReady) {
        gyroOff();
        gyroNote(t('msg.gyroNA'));
      }
    }, 1500);
  } catch (e) {
    gyroOff();
    gyroNote(t('msg.gyroNA'));
  }
};
// ───────────── pointer interaction ─────────────
const raycaster = new THREE.Raycaster();
raycaster.camera = camera;
const hotspotAt = e => {
  const r = glCanvas.getBoundingClientRect();
  raycaster.setFromCamera(
    new THREE.Vector2(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1
    ),
    camera
  );
  const x = raycaster.intersectObjects(mode == 'view' ? liveHotspots() : hsTargets(), false);
  return x.length ? x[0].object.userData.h : null;
};
// What catches the pointer: icons (on the floor, the sprite over the decal) and labels.
const hsTargets = () => hotspotGroup.children.filter(c => c !== c.userData.e.dc);
// What the tour shows to point at: a label shown on hover is nothing while it is hidden.
const shownTargets = () => hsTargets().filter(c => c !== c.userData.e.lb || c.userData.e.a > 0.5);
// In the tour, a plain text note can't be clicked, so it mustn't catch a click or a gaze meant
// for a hotspot behind it.
const liveHotspots = () => shownTargets().filter(c => !inert(c.userData.h));
const pickXR = (o, d) => {
  raycaster.set(o, d);
  const x = raycaster.intersectObjects(
    vrPanel.visible ? [...liveHotspots(), vrPanelBody, vrPanelClose] : liveHotspots(),
    false
  );
  return x.length ? x[0].object : null;
};
// A text-only note with nothing more to say is a label on the scene, not a button: in the
// tour it doesn't react to the pointer or to gaze, since a popup would only repeat it.
const inert = h => !!h && h.type == 'info' && h.shape == 'none' && !(h.text || '').trim();
// ── click anywhere ──
// With the project's "click anywhere" on, a click in the tour that misses every hotspot takes
// the link that lies most nearly in its direction, through the usual walk. Directions are
// compared in the scene, so level correction counts, with heights squeezed to half
// (AIM_SQUASH): how far below the horizon a floor arrow sits mostly says how far off it is (a
// metre away it is 55° down, five metres 17°), while its bearing is where the visitor means
// to go. A link more than 60° from the click (AIM_COS) is not taken; that is about the edge of
// a 16:9 screen at the default zoom, so the walk turns toward something the visitor can see.
// Adding a pull toward the floor instead, dot(p, ray) + dot(p, down), leans every click
// halfway down and accepts a link some 77° off: a click straight ahead can then take a floor
// arrow at the visitor's side, and an arrow under the tripod wins almost any click.
const AIM_SQUASH = 0.5,
  AIM_COS = 0.5,
  aimQ = new THREE.Quaternion(),
  aimRay = new THREE.Vector3(),
  aimDir = new THREE.Vector3();
function aimedLink(ray) {
  sceneQuat(aimQ);
  aimRay
    .copy(ray)
    .setY(ray.y * AIM_SQUASH)
    .normalize();
  let best = null,
    top = AIM_COS;
  // Each hotspot once, from its anchor, however many objects draw it.
  for (const { h, ic, lb } of hsParts) {
    if (h.type != 'link' || !scenes.some(s => s.id == h.to)) continue;
    aimDir.copy((ic || lb).position).applyQuaternion(aimQ);
    const c = aimDir
      .setY(aimDir.y * AIM_SQUASH)
      .normalize()
      .dot(aimRay);
    if (c > top) {
      top = c;
      best = h;
    }
  }
  return best;
}
// What a click at e takes: the hotspot under it, or in the tour with click anywhere on, the
// link it aims at. A plain note under the pointer takes nothing, since it is there to be read.
// A label hidden until hover is not there for the visitor, so a click on it aims; the floor's
// pick sprite stands for its decal. While a scene loads, the hotspots shown are still the last
// scene's, and take nothing.
function clickTarget(e, aim = true) {
  if (hotspotsOf != scenes[current]?.id) return null;
  const h = hotspotAt(e);
  if (h || !aim || !project.click || mode != 'view') return h;
  return raycaster.intersectObjects(shownTargets(), false).length
    ? null
    : aimedLink(raycaster.ray.direction);
}
function activate(h) {
  if (inert(h)) return;
  // A text note opens nothing: a click shows its text for a while, as a first tap does.
  if (isNote(h)) {
    peek = { h, until: performance.now() + PEEK_MS };
    return;
  }
  if (h.type == 'link') {
    const k = scenes.findIndex(s => s.id == h.to),
      tr = renderer.xr.isPresenting ? 'none' : transition();
    // Reduced motion and the fade both cross-fade without turning, keeping the walk's heading.
    if (k < 0) return;
    if (tr == 'none') showScene(k);
    else if (tr == 'walk' && !reduceMotion.matches) walkTo(k, h);
    else if (!walking && k != current)
      showScene(k, { fade: fadeMs(false), via: h, from: scenes[current] });
  } else if (renderer.xr.isPresenting) showVrPanel(h);
  else {
    const p = $('pop');
    p.innerHTML =
      (h.label ? `<b dir="auto">${esc(h.label)}</b>` : '') +
      (h.text ? `<p dir="auto">${esc(h.text)}</p>` : '') +
      `<button>${esc(t('act.close'))}</button>`;
    p.hidden = false;
    p.querySelector('button').onclick = closePop;
    p.querySelector('button').focus({ preventScroll: true });
  }
}
function closePop() {
  const p = $('pop');
  if (p.hidden) return;
  const hadFocus = p.contains(document.activeElement);
  p.hidden = true;
  if (hadFocus) glCanvas.focus({ preventScroll: true });
}
// Escape closes the topmost of the hotspot popup, the image options and the notes card.
addEventListener('keydown', e => {
  if (e.key != 'Escape') return;
  // The library and the enlarged plan cover the stage and take Escape for themselves.
  if (!$('libm').hidden || planBig) return;
  // The scene manager takes Escape too, even when focus has fallen out of it.
  if (smOpen()) return closeManager();
  // In Preview, the start screen goes back to the editor.
  if (!EMBED && mode == 'view' && !$('start').hidden) $('back').click();
  else if (!$('pop').hidden) closePop();
  else if (!$('snapm').hidden)
    setSnapMenu(
      false,
      $('snapm').contains(document.activeElement) || document.activeElement == $('snap')
    );
  else if (!$('note').hidden) setNote(false);
});
glCanvas.addEventListener('pointerdown', e => {
  if (walking) return;
  if (mode == 'edit' && !placing) {
    const h = hotspotAt(e);
    if (h) {
      hsDrag = {
        h,
        e: hsParts.find(x => x.h === h),
        x: e.clientX,
        y: e.clientY,
        m: 0,
        moved: false,
      };
      selId = h.id;
      glCanvas.setPointerCapture(e.pointerId);
      return;
    }
  }
  drag = { x: e.clientX, y: e.clientY, m: 0 };
  glCanvas.setPointerCapture(e.pointerId);
  glCanvas.style.cursor = 'grabbing';
});
glCanvas.addEventListener('pointermove', e => {
  if (hsDrag) {
    hsDrag.m += Math.abs(e.clientX - hsDrag.x) + Math.abs(e.clientY - hsDrag.y);
    hsDrag.x = e.clientX;
    hsDrag.y = e.clientY;
    if (hsDrag.m >= 6 && hsDrag.e) {
      hsDrag.moved = true;
      const r = glCanvas.getBoundingClientRect();
      raycaster.setFromCamera(
        new THREE.Vector2(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          -((e.clientY - r.top) / r.height) * 2 + 1
        ),
        camera
      );
      Object.assign(hsDrag.h, vecToUV(raycaster.ray.direction));
      layClamp(hsDrag.h);
      placeHotspot(hsDrag.e);
      glCanvas.style.cursor = 'grabbing';
    }
    return;
  }
  if (drag) {
    const k = ((camera.fov / glCanvas.clientHeight) * PI) / 180,
      dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (gyro) gyroYawOffset += dx * k;
    else {
      yaw += dx * k;
      pitch = Math.max(-1.5, Math.min(1.5, pitch + dy * k));
    }
    drag.m += Math.abs(dx) + Math.abs(dy);
    drag.x = e.clientX;
    drag.y = e.clientY;
  } else {
    // With click anywhere on, the link a click would take grows as if hovered.
    hovered = pointers.size > 1 ? null : clickTarget(e);
    glCanvas.style.cursor = placing ? 'crosshair' : hovered ? 'pointer' : 'grab';
  }
});
glCanvas.addEventListener('pointerleave', () => {
  if (!drag && !hsDrag) hovered = null;
});
glCanvas.addEventListener('pointerup', e => {
  if (hsDrag) {
    const d = hsDrag;
    hsDrag = null;
    glCanvas.style.cursor = 'grab';
    if (d.moved) save();
    buildHotspots();
    ui();
    return;
  }
  const was = drag;
  drag = null;
  glCanvas.style.cursor = 'grab';
  if (!was || was.m >= 6) return;
  if (mode == 'view') {
    // Only the main button aims; a pinch never gets here, since it clears drag. Touch has no
    // hover, so the first tap right on a hotspot whose label shows on hover shows it, as
    // hovering would, and a second tap within PEEK_MS opens it; a pen that hovers has already
    // shown it. A link taken by click anywhere is walked to at once: it grew under the pointer
    // before the click, and the visitor aimed at the way, not at the hotspot.
    const g = clickTarget(e, e.button == 0),
      hid =
        g &&
        e.pointerType != 'mouse' &&
        g !== hovered &&
        hoverLabel(g) &&
        hsParts.some(x => x.h === g && x.lb) &&
        hotspotAt(e) === g;
    if (hid && peek?.h !== g) peek = { h: g, until: performance.now() + PEEK_MS };
    else {
      peek = null;
      if (g) activate(g);
    }
    return;
  }
  const h = hotspotAt(e);
  if (placing) {
    const p = vecToUV(raycaster.ray.direction);
    let moved = null;
    if (placing == 'move') {
      const h = Object.assign(selHotspot(), p);
      moved = layClamp(h) && h;
    } else {
      const kind = placing,
        o = scenes.find(s => s.id != scenes[current].id),
        look = { ...project.look?.[kind] };
      // The last look may name an icon of a project that is no longer open.
      if (look.shape == 'img' && !projectIcon(look.icon)) delete look.shape;
      if (look.shape != 'img') delete look.icon;
      const n = {
        id: uid(),
        type: kind == 'link' ? 'link' : 'info',
        label: '',
        text: '',
        to: kind == 'link' ? o?.id : undefined,
        shape: kind == 'info' ? 'info' : 'arrow',
        color: '#f59e0b',
        size: 1,
        ...look,
        ...(kind == 'note' && { shape: 'txt', size: look.size || 0.8 }),
        ...p,
      };
      moved = layClamp(n) && n;
      scenes[current].hs.push(n);
      selId = n.id;
      placing = null;
      // A new link asks where it goes, as soon as it is placed. It is saved, and becomes a
      // step of undo, once it has a destination; closed without one, it was never there.
      if (kind == 'link') {
        buildHotspots();
        ui();
        if (moved) toast(clampNote(moved));
        return chooseDest(n, true);
      }
    }
    placing = null;
    buildHotspots();
    ui();
    save();
    if (moved) toast(clampNote(moved));
    // A new note is all text: its field is ready to type in.
    if (isNote(selHotspot()) && !selHotspot().label) $('pl')?.focus();
    return;
  }
  selId = h ? h.id : null;
  buildHotspots();
  ui();
});
glCanvas.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    fov = Math.max(FOV_MIN, Math.min(FOV_MAX, fov + e.deltaY * 0.04));
    camera.fov = fov;
    camera.updateProjectionMatrix();
  },
  { passive: false }
);
// ───────────── webxr ─────────────
// The camera and both controllers sit in one rig. Turning the rig turns the visitor in the
// scene without turning their head, so they can look around seated. Gaze, the controller rays
// and the info panel all work in world space, so they turn with it. Outside the headset the rig
// stays straight and changes nothing.
const rig = new THREE.Group();
scene3d.add(rig);
rig.add(camera);
// The thumbstick turns in steps: smooth turning makes many people queasy in a headset.
const SNAP_TURN = PI / 6,
  // A drag turns the scene by this much more than the hand moved, so a half turn doesn't
  // take several pinches. The scene still moves the way the hand does.
  DRAG_GAIN = 1.5;
let xrDrag = null;
const stickReady = {};
const turnRig = a => {
  rig.rotation.y = (rig.rotation.y + a) % (2 * PI);
};
// The direction a controller points, as a turn about the vertical, in the rig's own frame
// (not the world's, which moves as the rig turns).
const rayYaw = c => {
  const d = new THREE.Vector3(0, 0, -1).applyQuaternion(c.quaternion);
  return Math.atan2(-d.x, -d.z);
};
for (let i = 0; i < 2; i++) {
  const c = renderer.xr.getController(i);
  c.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -4)]),
      new THREE.LineBasicMaterial({ color: 0xffffff })
    )
  );
  // A trigger pulled (or fingers pinched) on a hotspot takes it. At empty space it takes no
  // link, click anywhere or not: in a headset nothing would show which link it was about to
  // take, and the ray already makes a hotspot easy to aim at. Held and moved sideways there,
  // it drags the scene round instead, which is how to turn with bare hands.
  c.addEventListener('selectstart', () => {
    const m = new THREE.Matrix4().extractRotation(c.matrixWorld),
      o = new THREE.Vector3().setFromMatrixPosition(c.matrixWorld),
      d = new THREE.Vector3(0, 0, -1).applyMatrix4(m),
      x = pickXR(o, d);
    if (x) {
      if (x.userData.vp) hideVrPanel();
      else activate(x.userData.h);
    } else xrDrag = { c, from: rayYaw(c), rig: rig.rotation.y };
  });
  c.addEventListener('selectend', () => {
    if (xrDrag && xrDrag.c === c) xrDrag = null;
  });
  rig.add(c);
}
// Called every frame in the headset.
function xrTurning() {
  if (xrDrag) {
    let moved = rayYaw(xrDrag.c) - xrDrag.from;
    if (moved > PI) moved -= 2 * PI;
    else if (moved < -PI) moved += 2 * PI;
    rig.rotation.y = xrDrag.rig - moved * DRAG_GAIN;
  }
  const s = renderer.xr.getSession();
  if (!s) return;
  for (const src of s.inputSources) {
    const g = src.gamepad;
    if (!g || !g.axes.length) continue;
    // Controllers with the standard mapping keep the thumbstick on axes 2 and 3.
    const x = (g.axes.length >= 4 ? g.axes[2] : g.axes[0]) || 0,
      k = src.handedness || 'none';
    if (Math.abs(x) < 0.3) stickReady[k] = true;
    else if (Math.abs(x) > 0.7 && stickReady[k] !== false) {
      // One step per push: the stick has to come back to the middle before the next.
      stickReady[k] = false;
      turnRig(x > 0 ? -SNAP_TURN : SNAP_TURN);
    }
  }
}
renderer.xr.addEventListener('sessionend', () => {
  xrDrag = null;
  rig.rotation.y = 0;
});
if (navigator.xr)
  navigator.xr
    .isSessionSupported('immersive-vr')
    .then(ok => {
      if (ok) $('vr').hidden = false;
    })
    .catch(() => {});
// ── full screen ──
// The whole tour, chrome included, fills the screen. Safari before 16.4 has only the webkit
// names, and Safari on iPhone has no element full screen at all, so the button stays hidden.
const fsOK = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled),
  fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
function setFs(on) {
  if (!fsOK || on == !!fsEl()) return;
  const r = $('root');
  try {
    const p = on
      ? (r.requestFullscreen || r.webkitRequestFullscreen).call(r)
      : (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    p?.catch?.(() => {});
  } catch (e) {}
}
function syncFs() {
  const on = !!fsEl(),
    l = t(on ? 'act.fsExit' : 'act.fs'),
    b = $('fs');
  b.hidden = !fsOK || mode != 'view';
  b.title = l;
  b.setAttribute('aria-label', l);
  b.dataset.i18nAria = b.dataset.i18nTitle = on ? 'act.fsExit' : 'act.fs';
  $('fsi').setAttribute('href', on ? '#i-shrink' : '#i-expand');
}
$('fs').onclick = () => setFs(!fsEl());
['fullscreenchange', 'webkitfullscreenchange'].forEach(k => document.addEventListener(k, syncFs));
// F toggles it in the tour, unless the key is typing into a field or a dialog has the focus.
addEventListener('keydown', e => {
  if (mode != 'view' || !fsOK || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  // A layout without Latin letters (Arabic) still has the F key where F is.
  if (e.key != 'f' && e.key != 'F' && !(e.code == 'KeyF' && !/^[a-z]$/i.test(e.key))) return;
  const a = document.activeElement;
  if (a?.closest?.('input, textarea, select, [contenteditable], #sgm, #note, #pop, #snapm, #libm'))
    return;
  e.preventDefault();
  setFs(!fsEl());
});
$('vr').onclick = async () => {
  try {
    mode = 'view';
    ui();
    // hand-tracking: a headset offers bare hands (pinch to take a hotspot, pinch and drag to
    // turn) only to a session that asks for them. One without hands ignores it.
    const s = await navigator.xr.requestSession('immersive-vr', {
      optionalFeatures: ['local', 'local-floor', 'hand-tracking'],
    });
    await renderer.xr.setSession(s);
  } catch (e) {
    toast(t('msg.vrFail'));
  }
};
renderer.setAnimationLoop(time => {
  const dt = Math.min((time - lastFrame) / 1000, 0.1);
  lastFrame = time;
  const xr = renderer.xr.isPresenting;
  // An untextured MeshBasicMaterial renders white; hide it so the empty state stays readable.
  sphere.visible = !!sphereMat.map;
  // The level correction, seen from the scene: turn into the panorama's frame, tilt, turn back.
  turnQuat.setFromAxisAngle(UP, world.rotation.y);
  nadirGroup.quaternion.copy(turnQuat).multiply(level.quaternion).multiply(turnQuat.invert());
  if (!xr) {
    // Auto-rotate waits AUTO_IDLE ms after the last input or anything that stops it, then
    // eases up to speed over AUTO_RAMP ms.
    if (autoHeld()) autoAt = time;
    else {
      const r = Math.min(1, Math.max(0, (time - autoAt - AUTO_IDLE) / AUTO_RAMP));
      yaw -= dt * AUTO_SPEED * (project.autoSpd || 1) * ease(r);
    }
    if (gyro && gyroReady) {
      const f = gyroDirection();
      yaw = gyroYawOffset + Math.atan2(-f.x, -f.z);
      pitch = Math.asin(Math.max(-1, Math.min(1, f.y)));
    }
    camera.rotation.set(pitch, yaw, 0);
    const s = scenes[current];
    if (s && s.n != null)
      $('cg').setAttribute('transform', `rotate(${-(worldTurn - yaw / (2 * PI) - s.n) * 360})`);
  }
  let gz = null;
  if (xr) {
    xrTurning();
    const o = new THREE.Vector3(),
      d = new THREE.Vector3();
    camera.getWorldPosition(o);
    camera.getWorldDirection(d);
    gz = pickXR(o, d);
  }
  // An icon and its label are one target, so the dwell carries on across them.
  if ((gz?.userData.h || gz) !== (gazeTarget?.userData.h || gazeTarget)) gazeTime = 0;
  gazeTarget = gz;
  const hz = gz && gz.userData.h,
    need = hz && hz.type == 'info' ? 3 : 1.6;
  if (gz && (hz || gz === vrPanelClose)) {
    gazeTime += dt;
    if (gazeTime > need) {
      gazeTime = 0;
      gazeTarget = null;
      hz ? activate(hz) : hideVrPanel();
    }
  }
  // Hotspots are sized against the stage height so they stay easy to hit on a phone
  // without dominating a large monitor. In a headset the world-space size applies.
  const fit = xr ? 1 : Math.min(2.4, Math.max(0.9, 840 / (glCanvas.clientHeight || 600)));
  // A hotspot set to keep its size shrinks in the scene as the view zooms in, by as much as
  // the panorama grows, so it stays the size it has at the default zoom.
  const keep = xr ? 1 : Math.tan((camera.fov * PI) / 360) / Math.tan((FOV0 * PI) / 360);
  if (peek && time > peek.until) peek = null;
  // The floor's up, in the panorama's frame: the level correction tilts the photo to it.
  const up = floorUp.copy(UP).applyQuaternion(floorQ.copy(level.quaternion).invert()),
    fade = reduceMotion.matches ? 1 : Math.min(1, dt * 12),
    grow = 1 - Math.exp(-dt * 14);
  hsParts.forEach(e => {
    const h = e.h,
      gazed = gazeTarget?.userData.h === h,
      on = gazed || h === hovered || h === peek?.h,
      to = on ? 1.2 : 1;
    // Grows toward its target with a 70 ms time constant, alike at any frame rate.
    e.g = reduceMotion.matches ? to : e.g + (to - e.g) * grow;
    const k =
      fit * (h.size || 1) * (h.fix ? keep : 1) * e.g * (gazed ? 1 + (gazeTime / need) * 0.3 : 1);
    let vs = 1;
    if (e.dc) {
      vs = layDecal(e, up);
      const w = e.iw * k * e.dk;
      e.dc.scale.set(w, w, 1);
      e.ic.scale.set(w, w * Math.max(vs, 0.35), 1);
    } else if (e.ic) e.ic.scale.set(e.iw * k, e.iw * k, 1);
    const im = e.dc || e.ic;
    if (im) im.material.opacity = hsFade;
    if (e.lb) {
      // Always shown in the editor, where the author needs to see what they are placing.
      const show = mode == 'edit' || on || !hoverLabel(h) ? 1 : 0;
      e.a += (show - e.a) * fade;
      if (Math.abs(show - e.a) < 0.01) e.a = show;
      e.lb.material.opacity = e.a * hsFade;
      e.lb.visible = e.a * hsFade > 0;
      e.lb.scale.set((e.lW / HS_PX) * k, (e.lH / HS_PX) * k, 1);
      placeLabel(e, vs);
    }
  });
  renderer.render(scene3d, camera);
});
// ───────────── hotspot dragging, thumbnails ─────────────
let hsDrag = null,
  thumbsBusy = false;
glCanvas.addEventListener('pointercancel', () => {
  hsDrag = null;
  drag = null;
});
function sceneThumb(src) {
  const out = document.createElement('canvas');
  out.width = 160;
  out.height = 80;
  out.getContext('2d').drawImage(src, 0, 0, 160, 80);
  return out.toDataURL('image/jpeg', 0.6);
}
async function fillThumbs() {
  if (thumbsBusy || EMBED) return;
  thumbsBusy = true;
  let any = false;
  try {
    for (const s of scenes) {
      if (s.th) continue;
      s.th = sceneThumb(await loadImg(s.img, false));
      any = true;
      renderScenes();
    }
  } catch (e) {}
  thumbsBusy = false;
  if (any) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 400);
  }
}
// ───────────── vr info panel, preload, undo/redo, start screen ─────────────
const vrPanel = new THREE.Group();
vrPanel.visible = false;
scene3d.add(vrPanel);
const vrPanelBody = new THREE.Mesh(
  new THREE.PlaneGeometry(1.6, 1),
  new THREE.MeshBasicMaterial({ transparent: true, depthTest: false })
);
vrPanelBody.renderOrder = 20;
vrPanelBody.userData.vp = 1;
const vrPanelClose = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, 7);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(42, 42);
  ctx.lineTo(86, 86);
  ctx.moveTo(86, 42);
  ctx.lineTo(42, 86);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.encoding = THREE.sRGBEncoding;
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.1, 32),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false })
  );
  mesh.position.set(-0.7, 0.4, 0.01);
  mesh.renderOrder = 21;
  mesh.userData.vp = 1;
  return mesh;
})();
vrPanel.add(vrPanelBody, vrPanelClose);
const hideVrPanel = () => {
  vrPanel.visible = false;
};
function showVrPanel(h) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(18,20,26,.94)';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(8, 8, 1008, 624, 40);
  else ctx.rect(8, 8, 1008, 624);
  ctx.fill();
  ctx.stroke();
  const rtl = isRTL(),
    ax = rtl ? 960 : 64;
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = rtl ? 'right' : 'left';
  ctx.fillStyle = '#fff';
  ctx.font = '700 56px system-ui,Tahoma,Arial';
  ctx.fillText(oneLine(h.label) || t('hs.info'), ax, 110, 780);
  ctx.font = '400 40px system-ui,Tahoma,Arial';
  ctx.fillStyle = '#e5e7eb';
  // Each line the author typed starts a new line here too, and long ones wrap.
  const lines = wrapLines(ctx, h.text, 900);
  lines
    .slice(0, 8)
    .forEach((s, i) => ctx.fillText(i == 7 && lines.length > 8 ? s + '…' : s, ax, 190 + i * 54));
  const tex = new THREE.CanvasTexture(canvas);
  tex.encoding = THREE.sRGBEncoding;
  if (vrPanelBody.material.map) vrPanelBody.material.map.dispose();
  vrPanelBody.material.map = tex;
  vrPanelBody.material.needsUpdate = true;
  const o = new THREE.Vector3(),
    d = new THREE.Vector3();
  camera.getWorldPosition(o);
  camera.getWorldDirection(d);
  d.y = 0;
  if (d.lengthSq() < 1e-4) d.set(0, 0, -1);
  d.normalize();
  vrPanel.position.copy(o).addScaledVector(d, 2.2);
  vrPanel.position.y = o.y - 0.1;
  vrPanel.lookAt(o);
  vrPanel.visible = true;
}
renderer.xr.addEventListener('sessionend', hideVrPanel);
let busyCount = 0;
const busy = d => {
  busyCount += d;
  $('bar').hidden = busyCount <= 0;
};
function preload() {
  const s = scenes[current];
  if (!s) return;
  // As many neighbours as fit in the budget beside the current scene, so preloading one
  // never pushes out another.
  let room = TEX_BUDGET - sceneCost(s);
  for (const n of [...new Set((s.hs || []).filter(h => h.type == 'link').map(h => h.to))]
    .map(id => scenes.find(x => x.id == id))
    .filter(Boolean)) {
    const c = sceneCost(n);
    if (c > room) continue;
    room -= c;
    ensureTexture(n);
  }
}
let undoStack = [],
  undoPos = -1,
  snapTimer,
  restoring = false;
// Thumbnails are made in the background and are not steps of their own.
const sceneKey = () =>
  JSON.stringify(
    scenes.map(s => ({ ...s, img: 0, th: 0, blob: 0, hd: 0, hdBlob: 0, sq: 0, sqBlob: 0 }))
  );
const cloneScene = s => ({
  ...s,
  hs: JSON.parse(JSON.stringify(s.hs || [])),
  pp: s.pp && { ...s.pp },
  sqv: s.sqv && { ...s.sqv },
});
function syncUndoButtons() {
  const u = $('undo'),
    r = $('redo');
  // Not while an import is adding scenes: undo would take back the ones added so far, and the
  // rest would still come in.
  if (u) u.disabled = undoPos <= 0 || iqRuns > 0;
  if (r) r.disabled = undoPos >= undoStack.length - 1 || iqRuns > 0;
}
function snapshotNow() {
  clearTimeout(snapTimer);
  if (restoring || EMBED) return;
  const k = sceneKey();
  if (undoPos >= 0 && undoStack[undoPos].k == k) return;
  undoStack = undoStack.slice(0, undoPos + 1);
  undoStack.push({ k, s: scenes.map(cloneScene) });
  if (undoStack.length > 60) undoStack.shift();
  undoPos = undoStack.length - 1;
  syncUndoButtons();
}
const snapshot = () => {
  clearTimeout(snapTimer);
  snapTimer = setTimeout(snapshotNow, 500);
};
function resetHist() {
  clearTimeout(snapTimer);
  undoStack = [];
  undoPos = -1;
  snapshotNow();
}
function restoreSnapshot(i) {
  if (i < 0 || i >= undoStack.length) return;
  restoring = true;
  undoPos = i;
  const id = scenes[current]?.id;
  const oth = Object.fromEntries(scenes.map(s => [s.id, s.th])),
    live = new Map(scenes.map(s => [s.id, s]));
  project.scenes = scenes = undoStack[i].s.map(cloneScene);
  scenes.forEach(s => {
    if (!s.th && oth[s.id]) s.th = oth[s.id];
  });
  // A replaced image, undone or redone: the scene gets its other blobs back. A URL the snapshot
  // recorded that has been released since is made again, and the image that was on show lets
  // its own go.
  scenes.forEach(s => {
    const o = live.get(s.id);
    restoreSq(s, o);
    if (o && o.blob === s.blob) {
      s.img = o.img;
      if (s.hdBlob) s.hd = o.hd;
      return;
    }
    s.img = liveURL(s.img, s.blob);
    if (s.hdBlob) s.hd = liveURL(s.hd, s.hdBlob);
    if (!o) return; // a deleted scene brought back
    release(o.img);
    release(o.hd);
    if (o.hdBlob && !s.hdBlob) hdGone.add(s.id);
    dirtyScenes.add(s.id);
    swapPano(s.id);
  });
  scenes.forEach(s => {
    if (s.blob && !storedSceneIds.has(s.id)) dirtyScenes.add(s.id);
  }); // a scene brought back by undo after its blob was deleted from storage
  current = scenes.findIndex(s => s.id == id);
  selId = null;
  placing = null;
  restoring = false;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 400);
  syncUndoButtons();
  if (current >= 0) {
    buildHotspots();
    ui();
  } else if (scenes.length) showScene(0);
  else {
    current = -1;
    sphereMat.map = null;
    sphereMat.needsUpdate = true;
    buildHotspots();
    ui();
  }
}
// The square thumbnail of scene s as a snapshot brings it back, o being the scene it replaces. A
// snapshot taken before the thumbnail was made keeps the one on show while that one still fits;
// one that no longer fits the scene's image or view is made again.
function restoreSq(s, o) {
  if (s.sqBlob) {
    if (o?.sqBlob === s.sqBlob) s.sq = o.sq;
    else {
      s.sq = liveURL(s.sq, s.sqBlob);
      release(o?.sq);
    }
  } else if (o?.sqBlob && sqFits(o.sqBlob, s) && o.blob === s.blob) {
    s.sq = o.sq;
    s.sqBlob = o.sqBlob;
  } else {
    delete s.sq;
    release(o?.sq);
  }
  if (!s.sqBlob) sqFill();
  else if (!sqFits(s.sqBlob, s)) sqSoon(s.id);
}
const undo = () => {
    if (iqRuns) return;
    snapshotNow();
    restoreSnapshot(undoPos - 1);
  },
  redo = () => {
    if (iqRuns) return;
    snapshotNow();
    restoreSnapshot(undoPos + 1);
  };
$('undo').onclick = undo;
$('redo').onclick = redo;
addEventListener('keydown', e => {
  if (EMBED || mode != 'edit' || !$('libm').hidden || smOpen() || txOpen()) return;
  if (!(e.ctrlKey || e.metaKey)) return;
  const tg = e.target.tagName;
  if (tg == 'INPUT' || tg == 'TEXTAREA' || tg == 'SELECT') return;
  const k = e.key.toLowerCase();
  if (k == 'z') {
    e.preventDefault();
    e.shiftKey ? redo() : undo();
  } else if (k == 'y') {
    e.preventDefault();
    redo();
  } else if (k == 'c' && selHotspot() && !String(getSelection())) {
    // Text the user selected on the page copies as usual.
    e.preventDefault();
    copyHotspot();
  } else if (k == 'v' && hsClip && scenes[current]) {
    e.preventDefault();
    pasteHotspot();
  } else if (k == 'd' && selHotspot()) {
    e.preventDefault();
    duplicateHotspot();
  }
});
// Delete or Backspace removes the selected hotspot, from the panorama or the hotspot list
// but not from a text field. Undo brings it back.
addEventListener('keydown', e => {
  if (EMBED || mode != 'edit' || !$('libm').hidden || smOpen() || txOpen()) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key != 'Delete' && e.key != 'Backspace') return;
  const tg = e.target;
  if (!(tg == document.body || tg == glCanvas || tg.closest?.('#hlist, #hprops button'))) return;
  if (!selHotspot()) return;
  e.preventDefault();
  deleteHotspot();
});
$('pdesc').oninput = e => {
  project.desc = e.target.value;
  save();
};
// The start screen: the tour's title and description over its cover, or over the first
// panorama. An exported tour opens on it, and so does each visit to Preview, so the author sees
// what a visitor sees first. While it shows, nothing behind it takes the keyboard, auto-rotate
// waits and no sound plays.
function setStart(on) {
  const st = $('start');
  if (on) {
    $('stt').textContent = project.title || '';
    $('std').textContent = project.desc || '';
    st.style.backgroundImage = `linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.7)),url("${project.cover?.img || scenes[0].img}")`;
  }
  st.hidden = !on;
  for (const e of [glCanvas, $('sb'), $('plan'), $('cmp'), $('note'), $('sgm')]) e.inert = on;
}
$('sgo').onclick = () => {
  setStart(false);
  glCanvas.focus({ preventScroll: true }); // the button that had focus is gone
  gestured = true;
  startAudio();
  syncClip();
};
// ───────────── nadir patch, audio, floor plan, embed code ─────────────
async function shrinkCanvas(f, max, bg) {
  const im = await createImageBitmap(f),
    k = Math.min(1, max / Math.max(im.width, im.height)),
    canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d');
  canvas.width = Math.round(im.width * k);
  canvas.height = Math.round(im.height * k);
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
  im.close();
  return canvas;
}
async function shrinkImage(f, max, type) {
  return (await shrinkCanvas(f, max)).toDataURL(type, 0.88);
}
// A plan is mostly thin lines and small text, which JPEG smears and PNG keeps sharp at a
// modest size. A scanned or photographic plan makes a large PNG, so it falls back to JPEG.
// Transparent areas become white, as they would on paper.
const PLAN_MAX_PX = 4096,
  PLAN_PNG_MAX_BYTES = 3e6;
async function readPlan(f) {
  const c = await shrinkCanvas(f, PLAN_MAX_PX, '#fff'),
    png = await canvasBlob(c, 'image/png');
  if (png && png.size <= PLAN_PNG_MAX_BYTES) return png;
  const jpg = await canvasBlob(c, 'image/jpeg', 0.9);
  if (!jpg) throw new Error('encode');
  return jpg;
}
let nadirMesh = null,
  nadirSrc = '',
  audioEl = null,
  audioSrc = '',
  muted = false,
  planOpen = false,
  placingPlan = false,
  planSrc = '';
// The patch covers the tripod, which sits at the photo's own nadir. It doesn't turn with the
// scene, so a logo on it keeps its orientation, but it tilts with the scene's level
// correction (nadirGroup, set every frame) so it stays over the tripod.
const nadirGroup = new THREE.Group(),
  turnQuat = new THREE.Quaternion();
scene3d.add(nadirGroup);
function syncNadir() {
  const n = project.nadir;
  if (!n) {
    if (nadirMesh) {
      nadirGroup.remove(nadirMesh);
      nadirMesh = null;
    }
    nadirSrc = '';
    return;
  }
  if (nadirSrc != n.img) {
    nadirSrc = n.img;
    if (nadirMesh) {
      nadirGroup.remove(nadirMesh);
      nadirMesh = null;
    }
    const im = new Image();
    im.onload = () => {
      if (nadirSrc != n.img) return;
      const tex = new THREE.Texture(im);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      nadirMesh = new THREE.Mesh(
        new THREE.CircleGeometry(1, 48),
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          depthTest: false,
          depthWrite: false,
        })
      );
      nadirMesh.rotation.x = -PI / 2;
      nadirMesh.renderOrder = 3;
      nadirGroup.add(nadirMesh);
      syncNadir();
    };
    im.src = n.img;
    return;
  }
  if (nadirMesh) {
    const a = ((n.r || 25) * PI) / 180,
      rr = SPHERE_R * 0.97 * Math.sin(a);
    nadirMesh.scale.set(rr, rr, 1);
    nadirMesh.position.y = -SPHERE_R * 0.97 * Math.cos(a);
  }
}
function syncAudio() {
  const a = project.audio;
  $('mutei').setAttribute('href', muted ? '#i-mute' : '#i-volume');
  $('mute').setAttribute('aria-label', t(muted ? 'act.unmuteAria' : 'act.muteAria'));
  if (!a) {
    if (audioEl) {
      audioEl.pause();
      audioEl = null;
      audioSrc = '';
    }
    return;
  }
  if (audioSrc != a.src) {
    if (audioEl) audioEl.pause();
    audioSrc = a.src;
    audioEl = new Audio(a.src);
    audioEl.loop = true;
    audioEl.volume = (a.vol ?? 0.6) * duck;
  }
}
function startAudio() {
  // Where the volume can't be lowered, the music waits for a scene's clip to finish.
  if (
    audioEl &&
    !muted &&
    audioEl.paused &&
    mode == 'view' &&
    $('start').hidden &&
    (duck == 1 || volumeWorks())
  )
    audioEl.play().catch(() => {});
}
// ── scene audio ──
// A scene can have its own clip: it starts when the visitor enters the scene, after an
// optional delay, and stops when they leave. Browsers only play sound after the visitor has
// touched or clicked the page, so nothing starts before that, nor behind the start screen.
// While a clip plays the music is lowered to DUCK of its volume, with a short fade, and
// comes back when the clip ends or the visitor moves on. The mute button silences both.
const DUCK = 0.25,
  DUCK_MS = 400;
let duck = 1, // the music's share of its own volume
  duckTimer = 0,
  clip = null, // the current scene's clip: { id, snd, state: 'wait' | 'play' | 'done', timer }
  volOK = null,
  gestured = false;
const clipEl = new Audio();
// Safari on iOS ignores volume: it reads back as 1 whatever is set.
function volumeWorks() {
  if (volOK == null) {
    const a = new Audio();
    a.volume = 0.5;
    volOK = a.volume == 0.5;
  }
  return volOK;
}
function fadeMusic(to) {
  clearInterval(duckTimer);
  if (!volumeWorks()) {
    duck = to;
    if (audioEl) to < 1 ? audioEl.pause() : startAudio();
    return;
  }
  const from = duck,
    t0 = performance.now();
  // A timer rather than animation frames, which stop while the tab is in the background.
  duckTimer = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / DUCK_MS);
    duck = from + (to - from) * k;
    if (audioEl) audioEl.volume = (project.audio?.vol ?? 0.6) * duck;
    if (k == 1) clearInterval(duckTimer);
  }, 30);
}
function endClip() {
  if (!clip) return;
  clearTimeout(clip.timer);
  clip = null;
  clipEl.onended = null;
  clipEl.pause();
  clipEl.removeAttribute('src');
  clipEl.load(); // let go of the file
  fadeMusic(1);
}
function playClip(c) {
  c.timer = 0;
  if (clip !== c || muted) return;
  c.state = 'play';
  clipEl.src = c.snd.src;
  clipEl.loop = !!c.snd.loop;
  clipEl.onended = () => {
    if (clip !== c) return;
    c.state = 'done';
    fadeMusic(1);
  };
  fadeMusic(DUCK);
  clipEl.play().catch(() => {
    if (clip !== c) return;
    c.state = 'done';
    fadeMusic(1);
  });
}
// Brings the clip in line with the scene on screen, the mode and the mute button.
function syncClip() {
  const s = scenes[current],
    on =
      mode == 'view' &&
      s?.snd &&
      $('start').hidden &&
      (gestured || navigator.userActivation?.hasBeenActive);
  if (!on || clip?.id != s.id || clip.snd !== s.snd) {
    endClip();
    if (!on) return;
    clip = { id: s.id, snd: s.snd, state: 'wait', timer: 0 };
  }
  if (muted) {
    // Paused where it is; a clip still waiting for its delay starts the wait again.
    clearTimeout(clip.timer);
    clip.timer = 0;
    clipEl.pause();
    return;
  }
  if (clip.state == 'wait' && !clip.timer) {
    const c = clip;
    c.timer = setTimeout(() => playClip(c), (s.snd.delay || 0) * 1000);
  } else if (clip.state == 'play' && clipEl.paused) {
    fadeMusic(DUCK);
    clipEl.play().catch(() => {});
  }
}
function renderPlan() {
  const pl = project.plan;
  if (!(pl && planOpen) && planBig) return setPlanBig(false);
  $('plan').hidden = !(pl && planOpen);
  $('plan').classList.toggle('big', planBig);
  $('plan').classList.toggle('placing', placingPlan);
  const k = planBig ? 'act.planSmall' : 'act.planBig';
  $('pexp').title = t(k);
  $('pexp').setAttribute('aria-label', t(k));
  $('pexpi').setAttribute('href', planBig ? '#i-shrink' : '#i-expand');
  if (!pl) return;
  if (planSrc != pl.img) {
    planSrc = pl.img;
    $('pimg').src = pl.img;
  }
  // The enlarged plan names the current scene beside its marker; the others show their
  // name on hover.
  $('pdots').innerHTML = scenes
    .map((s, i) =>
      s.pp
        ? `<button class="pd ${i == current ? 'on' : ''}" data-i="${i}" style="left:${s.pp.x * 100}%;top:${s.pp.y * 100}%" title="${esc(s.name)}" aria-label="${esc(s.name)}">${i == current ? `<span dir="auto">${esc(s.name)}</span>` : ''}</button>`
        : ''
    )
    .join('');
  if (planBig) planFit(false);
}
// ── enlarged plan: zoom and pan ──
// The plan fills the stage and #pbox is moved with a transform: x and y in pixels from the
// top-left of #plan, z the zoom over the size that fits. Markers are scaled by 1/z in CSS,
// so they stay the same size on screen while the drawing grows.
let planBig = false,
  planView = { x: 0, y: 0, z: 1 },
  planFitW = 0,
  planMoved = false;
const planPointers = new Map();
let planPinch = null,
  planPan = null;
function planZMax() {
  const w = $('pimg').naturalWidth || PLAN_MAX_PX;
  // Up to two screen pixels per plan pixel, and never less than 4×.
  return Math.max(4, ((w / (planFitW || 1)) * 2) / (devicePixelRatio || 1));
}
function planApply() {
  const p = $('plan'),
    b = $('pbox'),
    W = p.clientWidth,
    H = p.clientHeight,
    w = planFitW * planView.z,
    h = b.offsetHeight * planView.z;
  // Centred at the fitted size. Zoomed in, the drawing can move as long as it still covers
  // the middle of the stage: a marker near the edge of the sheet can be brought to the
  // centre, and the point under the cursor or between two fingers stays put while zooming.
  if (planView.z <= 1) {
    planView.x = (W - w) / 2;
    planView.y = (H - h) / 2;
  } else {
    planView.x = Math.min(W / 2, Math.max(W / 2 - w, planView.x));
    planView.y = Math.min(H / 2, Math.max(H / 2 - h, planView.y));
  }
  b.style.transform = `translate(${planView.x}px, ${planView.y}px) scale(${planView.z})`;
  b.style.setProperty('--pz', planView.z);
}
// Sizes the plan to fit the stage. reset returns to the whole drawing; otherwise the
// current zoom is kept and only re-clamped.
function planFit(reset) {
  const p = $('plan'),
    im = $('pimg'),
    W = p.clientWidth,
    H = p.clientHeight,
    ar = im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 1.4;
  if (!W || !H) return;
  planFitW = Math.min(W, H * ar);
  $('pbox').style.width = planFitW + 'px';
  if (reset) planView = { x: 0, y: 0, z: 1 };
  planView.z = Math.min(planZMax(), Math.max(1, planView.z));
  planApply();
}
// Zooms to z around a point given in pixels from the top-left of #plan.
function planZoomAt(z, cx, cy) {
  z = Math.min(planZMax(), Math.max(1, z));
  const k = z / planView.z;
  planView.x = cx - (cx - planView.x) * k;
  planView.y = cy - (cy - planView.y) * k;
  planView.z = z;
  planApply();
}
function planZoomBy(f) {
  const p = $('plan');
  planZoomAt(planView.z * f, p.clientWidth / 2, p.clientHeight / 2);
}
function setPlanBig(on) {
  if (on == planBig) return;
  planBig = on;
  planMoved = false;
  // Placing happens on the enlarged plan only, so closing it ends a placement too.
  if (!on) placingPlan = false;
  planPointers.clear();
  planPinch = planPan = null;
  const b = $('pbox');
  if (!on) {
    b.style.transform = b.style.width = '';
    b.style.removeProperty('--pz');
  }
  renderPlan();
  if (on) {
    planFit(true);
    $('pexp').focus({ preventScroll: true });
  }
}
$('pimg').addEventListener('load', () => planBig && planFit(true));
new ResizeObserver(() => planBig && planFit(false)).observe($('plan'));
$('pexp').onclick = () => setPlanBig(!planBig);
$('pzi').onclick = () => planZoomBy(1.6);
$('pzo').onclick = () => planZoomBy(1 / 1.6);
addEventListener('keydown', e => {
  if (e.key == 'Escape' && planBig) setPlanBig(false);
});
// Pixels from the inside of the border, where the transform of #pbox starts.
const planPoint = e => {
  const p = $('plan'),
    r = p.getBoundingClientRect();
  return { x: e.clientX - r.left - p.clientLeft, y: e.clientY - r.top - p.clientTop };
};
$('plan').addEventListener('pointerdown', e => {
  planMoved = false;
  if (!planBig || e.target.closest('#pctl')) return;
  planPointers.set(e.pointerId, planPoint(e));
  if (planPointers.size == 2) {
    const [a, b] = [...planPointers.values()];
    planPan = null;
    planPinch = {
      d: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      z: planView.z,
      m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    };
  } else planPan = { ...planPoint(e), id: e.pointerId };
});
$('plan').addEventListener('pointermove', e => {
  if (!planPointers.has(e.pointerId)) return;
  const q = planPoint(e);
  planPointers.set(e.pointerId, q);
  if (planPinch && planPointers.size == 2) {
    const [a, b] = [...planPointers.values()],
      m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    planView.x += m.x - planPinch.m.x;
    planView.y += m.y - planPinch.m.y;
    planPinch.m = m;
    planZoomAt((planPinch.z * Math.hypot(a.x - b.x, a.y - b.y)) / planPinch.d, m.x, m.y);
    planMoved = true;
  } else if (planPan && planPan.id == e.pointerId) {
    const dx = q.x - planPan.x,
      dy = q.y - planPan.y;
    // A press that wanders a few pixels is still a click on a marker or a placement.
    if (!planMoved && Math.hypot(dx, dy) < 6) return;
    if (!planMoved) {
      planMoved = true;
      try {
        $('plan').setPointerCapture(e.pointerId);
      } catch (x) {}
    }
    planView.x += dx;
    planView.y += dy;
    planPan.x = q.x;
    planPan.y = q.y;
    planApply();
  }
});
const endPlanPointer = e => {
  planPointers.delete(e.pointerId);
  if (planPointers.size < 2) planPinch = null;
  if (planPan?.id == e.pointerId) planPan = null;
};
$('plan').addEventListener('pointerup', endPlanPointer);
$('plan').addEventListener('pointercancel', endPlanPointer);
$('plan').addEventListener(
  'wheel',
  e => {
    if (!planBig) return;
    e.preventDefault();
    const q = planPoint(e);
    planZoomAt(planView.z * Math.exp(-e.deltaY * 0.0022), q.x, q.y);
  },
  { passive: false }
);
$('plan').addEventListener('dblclick', e => {
  if (!planBig || e.target.closest('button')) return;
  const q = planPoint(e);
  planView.z > 1.01 ? planFit(true) : planZoomAt(3, q.x, q.y);
});
// Accepts only absolute http(s) URLs, so the snippet cannot carry a javascript: link.
const embedUrl = () => {
  try {
    const u = new URL((project.eurl || '').trim());
    return /^https?:$/.test(u.protocol) ? u.href : '';
  } catch (e) {
    return '';
  }
};
const embedCode = () => {
  const u = embedUrl();
  return u
    ? `<iframe src="${esc(u)}" width="100%" height="480" style="border:0" allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen" allowfullscreen loading="lazy"></iframe>`
    : '';
};
function syncExtras() {
  syncNadir();
  syncAudio();
  renderPlan();
  fillThumbs();
  $('mute').hidden = !project.audio && !scenes.some(s => s.snd);
  $('pbtn').hidden = !project.plan;
  if (document.activeElement != $('nsz')) $('nsz').value = project.nadir?.r || 25;
  if (document.activeElement != $('eurl')) $('eurl').value = project.eurl || '';
  $('ecode').value = embedCode();
  syncLogo();
  syncCover();
  if (audioEl) {
    mode == 'view' ? startAudio() : audioEl.pause();
  }
  syncClip();
  syncSceneAudio();
}
const onGesture = () => {
  gestured = true;
  startAudio();
  syncClip();
};
addEventListener('pointerdown', onGesture);
addEventListener('keydown', onGesture);
$('mute').onclick = () => {
  muted = !muted;
  if (audioEl) {
    muted ? audioEl.pause() : startAudio();
  }
  syncAudio();
  syncClip();
};
$('pbtn').onclick = () => {
  planOpen = !planOpen;
  if (!planOpen) placingPlan = false;
  renderPlan();
};
$('pdots').onclick = e => {
  const b = e.target.closest('button');
  if (!b || planMoved || placingPlan) return;
  e.stopPropagation();
  setPlanBig(false);
  if (!walking) jumpTo(+b.dataset.i);
};
// Placing a scene works on the enlarged plan, where a marker can be put down precisely.
// On the small plan a click enlarges it.
$('pbox').onclick = e => {
  if (planMoved) return;
  if (!placingPlan) {
    if (!planBig && !e.target.closest('button')) setPlanBig(true);
    return;
  }
  if (!scenes[current]) return;
  const r = $('pimg').getBoundingClientRect(),
    c = v => Math.min(1, Math.max(0, v));
  scenes[current].pp = {
    x: c((e.clientX - r.left) / r.width),
    y: c((e.clientY - r.top) / r.height),
  };
  placingPlan = false;
  toast(t('msg.planSet'));
  save();
  setPlanBig(false);
  renderPlan();
};
$('pset').onclick = () => {
  if (!project.plan) {
    toast(t('msg.planFirst'));
    return;
  }
  if (!scenes[current]) return;
  planOpen = true;
  placingPlan = true;
  if (planBig) renderPlan();
  else setPlanBig(true);
  toast(t('msg.planClick'));
};
$('nfile').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    project.nadir = { img: await shrinkImage(f, 512, 'image/png'), r: project.nadir?.r || 25 };
    save();
    syncExtras();
  } catch (x) {
    toast(t('msg.imgFail'));
  }
};
$('nrm').onclick = () => {
  delete project.nadir;
  save();
  syncExtras();
};
$('nsz').oninput = e => {
  if (project.nadir) {
    project.nadir.r = +e.target.value;
    save();
    syncNadir();
  }
};
// The scene's clip in the editor: upload, remove, loop, delay and a button to listen to it.
// Removing a clip doesn't revoke its URL, since undo can bring the clip back.
let saPrev = null; // { id, el } while the author listens to a clip
function stopListening() {
  if (!saPrev) return;
  saPrev.el.pause();
  saPrev = null;
  syncSceneAudio();
}
function syncSceneAudio() {
  if (EMBED) return;
  const s = scenes[current],
    a = s?.snd;
  if (saPrev && (mode != 'edit' || saPrev.id != s?.id || saPrev.snd !== a)) stopListening();
  $('sactl').hidden = !a;
  $('sarm').disabled = !a;
  if (!a) return;
  $('saname').textContent = a.name;
  $('saloop').checked = !!a.loop;
  if (document.activeElement != $('sadl')) $('sadl').value = a.delay || 0;
  $('sadlv').value = t('f.sec', { n: a.delay || 0 });
  $('saplay').setAttribute('aria-pressed', !!saPrev);
  $('saplayi').setAttribute('href', saPrev ? '#i-stop' : '#i-play');
  setText($('saplayt'), t(saPrev ? 'act.stop' : 'act.listen'));
}
// Options change by replacing the object, so undo snapshots keep their own.
const setSnd = o => {
  const s = scenes[current];
  if (!s?.snd) return;
  s.snd = { ...s.snd, ...o };
  for (const k in o) if (!o[k]) delete s.snd[k]; // loop and delay are left out at their defaults
  save();
  syncSceneAudio();
};
$('safile').onchange = e => {
  const f = e.target.files[0],
    s = scenes[current];
  e.target.value = '';
  if (!f || !s) return;
  if (f.size > 8e6) {
    toast(t('msg.audioBig'));
    return;
  }
  // Some systems hand over audio with no type; it is played and served as audio all the same.
  const b = /^audio\//.test(f.type) ? f : new Blob([f], { type: 'audio/mpeg' });
  s.snd = { ...s.snd, src: objURL(b), blob: b, name: f.name.slice(0, 120) };
  save();
  syncExtras();
  toast(t('msg.sceneAudioAdded'));
};
$('sarm').onclick = () => {
  const s = scenes[current];
  if (!s?.snd) return;
  delete s.snd;
  save();
  syncExtras();
};
$('saloop').onchange = e => setSnd({ loop: e.target.checked });
$('sadl').oninput = e => setSnd({ delay: +e.target.value });
$('saplay').onclick = () => {
  const s = scenes[current];
  if (saPrev) return stopListening();
  if (!s?.snd) return;
  saPrev = { id: s.id, snd: s.snd, el: new Audio(s.snd.src) };
  saPrev.el.loop = !!s.snd.loop;
  saPrev.el.onended = stopListening;
  saPrev.el.play().catch(stopListening);
  syncSceneAudio();
};
$('afile').onchange = e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  if (f.size > 8e6) {
    toast(t('msg.audioBig'));
    return;
  }
  freeURL(project.audio?.src);
  project.audio = { src: objURL(f), blob: f, name: f.name, vol: 0.6 };
  audioDirty = true;
  save();
  syncExtras();
  toast(t('msg.audioAdded'));
};
$('arm').onclick = () => {
  freeURL(project.audio?.src);
  delete project.audio;
  audioDirty = true;
  save();
  syncExtras();
};
$('plfile').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  busy(1); // encoding a large plan takes a moment, longest on a phone
  const pid = projectId;
  try {
    const blob = await readPlan(f);
    // The user may have opened another project while it was encoding.
    if (pid != projectId) throw new Error('moved');
    freeURL(project.plan?.img);
    project.plan = { img: objURL(blob), blob };
    planDirty = true;
    planOpen = true;
    save();
    syncExtras();
  } catch (x) {
    if (x.message != 'moved') toast(t('msg.imgFail'));
  }
  busy(-1);
};
// Removing the plan also drops every scene's place on it, and undo brings back only the places,
// so it takes a second click like deleting a scene.
$('prm').onclick = () => {
  const b = $('prm');
  if (!project.plan) return;
  if (b.dataset.c != '1') {
    b.dataset.c = '1';
    b.textContent = t('act.confirmDel');
    setTimeout(() => {
      b.dataset.c = '';
      b.textContent = t('act.remove');
    }, 3000);
    return;
  }
  b.dataset.c = '';
  b.textContent = t('act.remove');
  freeURL(project.plan?.img);
  delete project.plan;
  scenes.forEach(s => delete s.pp);
  planOpen = placingPlan = false;
  planDirty = true;
  save();
  syncExtras();
};
$('eurl').oninput = e => {
  project.eurl = e.target.value;
  save();
  $('ecode').value = embedCode();
};
$('ecopy').onclick = async () => {
  const v = $('ecode').value;
  if (!v) {
    toast(t((project.eurl || '').trim() ? 'msg.badUrl' : 'msg.urlFirst'));
    return;
  }
  try {
    await navigator.clipboard.writeText(v);
  } catch (x) {
    $('ecode').select();
    document.execCommand('copy');
  }
  toast(t('msg.copied'));
};
// ───────────── cover ─────────────
// The cover is a picture of the current view, taken by rendering the scene again at 16:9 into
// an off-screen target, without hotspots. It is the background of an exported tour's start
// screen and the project's picture in the library, both of which otherwise show the first
// panorama squeezed flat.
const COVER_W = 1280,
  COVER_H = 720;
// Renders the current view again, into an off-screen target of w × h, and returns it on a 2D
// canvas. The camera keeps its field of view, so at the stage's aspect the frame is the one on
// screen. hs false leaves the hotspots out; true draws them as the last frame laid them out,
// labels shown on hover hidden unless they are showing.
function renderView(w, h, hs) {
  const cam = camera.clone(),
    shown = hotspotGroup.visible;
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  hotspotGroup.visible = shown && hs;
  try {
    return renderTo(scene3d, cam, w, h);
  } finally {
    hotspotGroup.visible = shown;
  }
}
// Renders sc through cam into an off-screen target of w × h and returns it on a 2D canvas. The
// pixels are read straight into the canvas's own buffer and flipped there, so a 2400 px picture
// holds two copies, not three.
function renderTo(sc, cam, w, h) {
  const rt = new THREE.WebGLRenderTarget(w, h),
    c = document.createElement('canvas'),
    ctx = c.getContext('2d'),
    im = ctx.createImageData(w, h),
    px = new Uint8Array(im.data.buffer);
  rt.texture.encoding = THREE.sRGBEncoding;
  try {
    renderer.setRenderTarget(rt);
    renderer.render(sc, cam);
    renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
  } finally {
    renderer.setRenderTarget(null);
    rt.dispose();
  }
  // WebGL reads rows from the bottom up.
  const row = w * 4,
    tmp = new Uint8Array(row);
  for (let y = 0, z = h - 1; y < z; y++, z--) {
    tmp.set(px.subarray(y * row, (y + 1) * row));
    px.copyWithin(y * row, z * row, (z + 1) * row);
    px.set(tmp, z * row);
  }
  c.width = w;
  c.height = h;
  ctx.putImageData(im, 0, 0);
  return c;
}
async function captureCover() {
  if (!scenes[current]) return;
  const pid = projectId,
    blob = await canvasBlob(renderView(COVER_W, COVER_H, false), 'image/jpeg', 0.85);
  if (!blob) throw new Error('encode');
  // Another project may have been opened while the picture was encoding.
  if (pid != projectId) return false;
  freeURL(project.cover?.img);
  project.cover = { img: objURL(blob), blob, t: Date.now() };
  coverDirty = true;
  save();
  syncCover();
  return true;
}
// ───────────── square scene thumbnails ─────────────
// Each scene has a square thumbnail of a real view, the way a visitor would see the room, for the
// scene list, the tour's scene grid and the library: a whole panorama squeezed to 2:1 is
// unreadable among a hundred stone rooms. It is rendered off-screen, without hotspots, from the
// scene's start view at a fixed 75°, wider than most start views so a room reads, or from a view
// the author pinned (sqv). It is kept as a Blob under t:<project>:<scene> (s.sq is its URL), made
// when an image is added or replaced, and again a second after the start view or the level
// correction changes. Projects made before it are filled in while the editor is idle, one scene
// at a time. A render works from a 2048 px copy decoded from the stored 4096 one, never from the
// textures on show, so it neither evicts a panorama nor holds a second large one on the GPU.
// The 2:1 th stays: older builds and the import queue's rows use it.
const SQ_PX = 320,
  SQ_FOV = 75,
  SQ_SRC = 2048, // ample for 320 px across 75°: about 430 source pixels
  SQ_MAX = 200000; // characters of an imported data: URL
const sqScene = new THREE.Scene(),
  sqWorld = new THREE.Group(),
  sqLevel = new THREE.Group(),
  sqMat = new THREE.MeshBasicMaterial(),
  sqCam = new THREE.PerspectiveCamera(SQ_FOV, 1, 0.1, 2000);
sqCam.rotation.order = 'YXZ';
sqScene.add(sqWorld);
sqWorld.add(sqLevel);
sqLevel.add(new THREE.Mesh(sphereGeo, sqMat));
// The view a thumbnail shows, as showScene() would set it: a turn of the scene, a pitch and a
// vertical field of view.
const sqView = s => s.sqv || { y: s.u0 || 0, p: s.p0 || 0, f: SQ_FOV },
  sqKey = s => JSON.stringify([sqView(s), s.lq || null]),
  // What each thumbnail was made from, so one brought back by undo can be told from one that no
  // longer fits its scene. One read from storage or a file counts as made for the scene it came
  // with.
  sqMade = new WeakMap(),
  sqFits = (b, s) => {
    const m = sqMade.get(b);
    return !m || (m.img === s.blob && m.key === sqKey(s));
  },
  thumbOf = s => s.sq || s.th;
// A 2048 × 1024 copy of a panorama, as an ImageBitmap, from a stored Blob or a canvas in hand.
// The browser decodes and scales it off the main thread. Drawn into a canvas instead, or scaled
// with a better filter, it costs a 50–85 ms task on a phone-speed CPU when it reaches the GPU;
// this way, under 10 ms. Where the browser can't resize, the bitmap keeps its own size.
const panoSmall = src =>
  createImageBitmap(src, { resizeWidth: SQ_SRC, resizeHeight: SQ_SRC / 2, resizeQuality: 'low' });
// Renders scene s's thumbnail from pano, its 2048 copy, and releases the copy. The render is
// synchronous, so it sees the scene as it is now; the JPEG is encoded after.
function renderSq(s, pano) {
  const v = sqView(s),
    made = { img: s.blob, key: sqKey(s) },
    tex = new THREE.Texture(pano);
  // A bitmap ignores the flip on upload, so the texture turns it the right way up instead.
  tex.flipY = false;
  tex.repeat.set(1, -1);
  tex.offset.set(0, 1);
  tex.encoding = THREE.sRGBEncoding;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  sqMat.map = tex;
  sqWorld.rotation.y = 2 * PI * v.y + PI / 2;
  sqLevel.quaternion.fromArray(s.lq || NO_TILT);
  sqCam.fov = v.f;
  sqCam.rotation.set(v.p, 0, 0);
  sqCam.updateProjectionMatrix();
  let c;
  try {
    c = renderTo(sqScene, sqCam, SQ_PX, SQ_PX);
  } finally {
    sqMat.map = null;
    tex.dispose();
    pano.close();
  }
  return canvasBlob(c, 'image/jpeg', 0.72).then(b => {
    if (b) sqMade.set(b, made);
    return b;
  });
}
// Gives scene id a new thumbnail rendered from pano, if the scene still shows the same image
// from the same view once it is encoded; otherwise a newer request is on its way. Returns
// whether it was taken; throws when no JPEG could be made.
async function sqFrom(id, pano) {
  const pid = projectId,
    s = scenes.find(x => x.id == id);
  if (!s || renderer.xr.isPresenting) {
    pano.close();
    return false;
  }
  const b = await renderSq(s, pano),
    x = scenes.find(y => y.id == id);
  if (!b) throw new Error('encode');
  if (pid != projectId || !x || !sqFits(b, x)) return false;
  const old = x.sq;
  x.sq = objURL(b);
  x.sqBlob = b;
  sqShown();
  release(old);
  return true;
}
// Renders scene id's thumbnail again from its stored copy. Decodes take their turn with the
// panoramas and the imports, so a phone holds one decoded image at a time.
async function sqRedo(id) {
  const s = scenes.find(x => x.id == id);
  if (!s?.blob || EMBED) return false;
  let pano;
  await decodeTurn('sq');
  try {
    pano = await panoSmall(s.blob);
  } finally {
    decodeDone();
  }
  return sqFrom(id, pano);
}
// A changed thumbnail is written with the next save, and the lists show it at once.
function sqShown() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 400);
  renderScenes();
  if (scenes[current]) syncSq();
}
// The start view or level correction changed: the thumbnail follows a second later, once the
// author has stopped turning.
const sqTimers = {};
function sqSoon(id) {
  clearTimeout(sqTimers[id]);
  sqTimers[id] = setTimeout(() => {
    delete sqTimers[id];
    sqRedo(id).catch(() => {});
  }, 1000);
}
// Fills in the scenes that have no square thumbnail, one per idle moment. Never during a walk or
// a fade, nor while images are being added or replaced, which make their own.
let sqFilling = 0;
const sqFailed = new WeakSet(); // stored copies that couldn't be rendered, not tried again
const whenIdle = f =>
  window.requestIdleCallback ? requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 300);
function sqFill() {
  if (EMBED || sqFilling) return;
  sqFilling = 1;
  whenIdle(async () => {
    // Missing, or no longer fitting its scene (one saved just before its view changed).
    const s = scenes.find(
      x => x.blob && !sqFailed.has(x.blob) && !(x.sqBlob && sqFits(x.sqBlob, x))
    );
    if (!s) return (sqFilling = 0);
    if (walking || fading || iqBusy() || repBusy || document.hidden || renderer.xr.isPresenting) {
      sqFilling = 0;
      return setTimeout(sqFill, 1000);
    }
    const b = s.blob;
    // Only a render that fails is given up on; one overtaken by a change is tried again.
    try {
      await sqRedo(s.id);
    } catch (e) {
      sqFailed.add(b);
    }
    sqFilling = 0;
    sqFill();
  });
}
// The thumbnail in the scene settings, and whether it follows the start view.
function syncSq() {
  const s = scenes[current],
    im = $('ssqi');
  if (!s) return;
  if (s.sq) {
    if (im.getAttribute('src') != s.sq) im.src = s.sq;
  } else im.removeAttribute('src');
  im.hidden = !s.sq;
  $('ssqr').disabled = !s.sqv;
  $('ssqh').textContent = t(s.sqv ? 'hint.thumbPinned' : 'hint.thumbStart');
}
if (!EMBED) {
  // Pins the thumbnail to the view on screen, zoom included.
  $('ssqv').onclick = () => {
    const s = scenes[current];
    if (!s) return;
    s.sqv = {
      y: Math.round(((((worldTurn - yaw / (2 * PI)) % 1) + 1) % 1) * 1e4) / 1e4,
      p: Math.round(pitch * 1e4) / 1e4,
      f: Math.round(fov * 10) / 10,
    };
    save();
    syncSq();
    sqRedo(s.id).then(
      ok => ok && toast(t('msg.thumbSet')),
      () => toast(t('msg.imgFail'))
    );
  };
  $('ssqr').onclick = () => {
    const s = scenes[current];
    if (!s?.sqv) return;
    delete s.sqv;
    save();
    syncSq();
    sqRedo(s.id).then(
      ok => ok && toast(t('msg.thumbSet')),
      () => toast(t('msg.imgFail'))
    );
  };
}
// ───────────── save the view as an image ─────────────
// A still of what is on screen, for a survey report: the stage's frame, SNAP_PX on its long
// side, as a JPEG named after the tour, the scene and the day. 2400 px is sharper than most
// screens and keeps the transient buffers near 40 MB, which an iPhone can spare. The editor
// and Preview always offer it; an exported tour only when the author turned on root snap.
const SNAP_PX = 2400;
let snapping = false;
// Part of a file name: no characters that Windows or macOS refuse, no control or bidi
// formatting characters (which can disguise an extension), no dots or spaces at the ends.
const namePart = (v, max) =>
  String(v ?? '')
    .replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .replace(/^[.\s]+|[.\s]+$/g, '');
function snapName(s, i) {
  const d = new Date(),
    p = n => String(n).padStart(2, '0');
  return (
    [namePart(project.title, 80) || 'tour', namePart(s.name, 80) || String(i + 1)].join(' - ') +
    ` - ${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.jpg`
  );
}
// Rebuilds the hotspots, for a change of selection, and gives the new objects the layout the
// render loop gave the old ones last frame (size, turn, label side and fade), so the scene can
// be rendered at once rather than a frame later. A text-only label drawn for the selection has
// another size, so its scale follows its width.
function rebuildLaidOut() {
  const old = hsParts;
  buildHotspots();
  hsParts.forEach((e, k) => {
    const o = old[k];
    if (!o || o.h !== e.h) return;
    e.a = o.a;
    for (const p of ['ic', 'dc', 'lb']) {
      const a = e[p],
        b = o[p];
      if (!a || !b) continue;
      a.scale.copy(b.scale);
      a.quaternion.copy(b.quaternion);
      a.visible = b.visible;
      a.material.opacity = b.material.opacity;
      if (a.center) a.center.copy(b.center);
    }
    if (e.lb && o.lb) e.lb.scale.multiplyScalar(e.lW / o.lW);
  });
}
async function saveView() {
  const i = current,
    s = scenes[i];
  if (!s || snapping || walking || !textures[s.id]) return;
  snapping = true;
  const hs = $('snaphs').checked,
    // The dashed ring round a selected hotspot is the editor's, not part of the place, so the
    // hotspots are drawn without it for the picture and with it again straight after.
    sel = hs && mode == 'edit' && selId;
  try {
    const cw = glCanvas.clientWidth || 1,
      ch = glCanvas.clientHeight || 1,
      k = Math.min(SNAP_PX, renderer.capabilities.maxTextureSize) / Math.max(cw, ch);
    let c;
    if (sel) {
      selId = null;
      rebuildLaidOut();
    }
    try {
      c = renderView(Math.round(cw * k), Math.round(ch * k), hs);
    } finally {
      if (sel) {
        selId = sel;
        rebuildLaidOut();
      }
    }
    const blob = await canvasBlob(c, 'image/jpeg', 0.9);
    c.width = c.height = 0;
    if (!blob) throw new Error('encode');
    const name = snapName(s, i);
    saveFile(name, blob, 'image/jpeg');
    toast(t('msg.snapSaved', { name }));
  } catch (x) {
    toast(t('msg.snapFail'));
  } finally {
    snapping = false;
  }
}
// The options sit in a row of their own under the stage's buttons, and stay open after a
// save, so a round of stills is turn, save, turn, save.
function setSnapMenu(on, back) {
  $('snapm').hidden = !on;
  $('snap').setAttribute('aria-expanded', on);
  if (on) $('snapgo').focus({ preventScroll: true });
  else if (back) $('snap').focus({ preventScroll: true });
}
function syncSnap() {
  const on = !!scenes[current] && (!EMBED || project.snap === true);
  $('snap').hidden = !on;
  if (!on && !$('snapm').hidden) setSnapMenu(false);
  if (!EMBED) $('snapon').checked = !!project.snap;
}
$('snaphs').checked = lsGet('vrt.snapHs') != '0';
$('snaphs').onchange = e => lsSet('vrt.snapHs', e.target.checked ? '1' : '0');
$('snap').onclick = () => setSnapMenu($('snapm').hidden);
$('snapgo').onclick = saveView;
function syncCover() {
  if (EMBED) return;
  const c = project.cover,
    im = $('cvimg');
  im.hidden = !c;
  if (c) im.src = c.img;
  else im.removeAttribute('src');
  $('cvrm').disabled = !c;
}
if (!EMBED) {
  $('cvset').onclick = () => {
    captureCover().then(
      ok => ok && toast(t('msg.coverSet')),
      () => toast(t('msg.imgFail'))
    );
  };
  $('cvrm').onclick = () => {
    freeURL(project.cover?.img);
    delete project.cover;
    coverDirty = true;
    save();
    syncCover();
  };
}
// ───────────── logo ─────────────
// A logo sits in a corner of the stage, over every scene, as a plain <img>: it stays sharp
// at any size and needs nothing from the 3D scene. Corners are physical (tl, tr, bl, br),
// so a tour looks the same whichever language it opens in. op is the opacity, ar the
// width-to-height ratio, and size sets how much of the screen the logo covers (see logoBox).
const LOGO_CORNERS = ['tl', 'tr', 'bl', 'br'],
  LOGO_MAX_PX = 800,
  LOGO_DEFAULT = { size: 14, op: 1 };
const cleanLogo = l => ({
  img: l.img,
  pos: LOGO_CORNERS.includes(l.pos) ? l.pos : 'tl',
  size: Math.min(40, Math.max(5, num(l.size, LOGO_DEFAULT.size))),
  op: Math.min(1, Math.max(0.2, num(l.op, LOGO_DEFAULT.op))),
  ar: Math.min(10, Math.max(0.1, num(l.ar, 1))),
});
// The logo's box for a frame of w × h pixels. size scales its area rather than its width,
// so a wide wordmark and a square mark at the same setting look equally heavy, and it is
// measured against the frame's geometric mean so a phone and a monitor both get a sensible
// size. Its short side is at least 18 px so a wide wordmark stays legible on a phone, and
// the box never takes more than 45% of the width or 30% of the height.
function logoBox(l, w, h, minSide = 18) {
  const side = (l.size / 100) * 0.6 * Math.sqrt(w * h),
    r = Math.sqrt(l.ar),
    grow = Math.max(1, minSide / Math.min(side * r, side / r));
  let bw = side * r * grow,
    bh = (side / r) * grow;
  const fit = Math.min(1, (w * 0.45) / bw, (h * 0.3) / bh);
  return [Math.round(bw * fit), Math.round(bh * fit)];
}
function sizeLogo() {
  const l = project.logo;
  if (!l) return;
  const stage = $('stage'),
    [w, h] = logoBox(l, stage.clientWidth, stage.clientHeight),
    img = $('logo');
  img.style.width = w + 'px';
  img.style.height = h + 'px';
  // The title row and the compass read these to make room for a logo at the top.
  stage.style.setProperty('--logo-w', w + 'px');
  stage.style.setProperty('--logo-h', h + 'px');
  if (EMBED) return;
  const frame = $('lpos'),
    // The preview keeps true proportions, so it skips the minimum size.
    [tw, th] = logoBox(l, frame.clientWidth, frame.clientHeight, 0);
  $('lthumb').style.width = tw + 'px';
  $('lthumb').style.height = th + 'px';
}
let logoSrc = '';
// Raster logos are decoded with createImageBitmap, which rejects a damaged file instead of
// drawing the part it could read, and re-encoded as PNG at up to 800 px on the long side so
// their transparency survives. SVG is stored as it is and stays sharp at every size.
async function readLogo(f, max = LOGO_MAX_PX) {
  if (f.type == 'image/svg+xml') {
    const url = objURL(f);
    try {
      const im = await loadImg(url, false),
        vb = (await f.text()).match(
          /viewBox\s*=\s*["']\s*[-\d.e]+[\s,]+[-\d.e]+[\s,]+([\d.e]+)[\s,]+([\d.e]+)/i
        ),
        // An SVG without width and height reports a default 300 × 150 size, so its
        // viewBox is the better source for the shape.
        ar =
          vb && +vb[1] > 0 && +vb[2] > 0
            ? +vb[1] / +vb[2]
            : im.naturalWidth && im.naturalHeight
              ? im.naturalWidth / im.naturalHeight
              : 1;
      return { img: await toDataURL(f), ar, opaque: false };
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const im = await createImageBitmap(f),
    w = im.width,
    h = im.height,
    k = Math.min(1, max / Math.max(w, h)),
    canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * k));
  canvas.height = Math.max(1, Math.round(h * k));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
  im.close();
  const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data,
    alphaAt = (x, y) => px[(y * canvas.width + x) * 4 + 3];
  // An image with nothing visible in it cannot serve as a logo.
  let visible = false;
  for (let i = 3; i < px.length && !visible; i += 4) visible = px[i] > 8;
  if (!visible) throw new Error('empty');
  // Four solid corners almost always mean a background the user did not mean to keep.
  const x1 = canvas.width - 1,
    y1 = canvas.height - 1,
    opaque = [alphaAt(0, 0), alphaAt(x1, 0), alphaAt(0, y1), alphaAt(x1, y1)].every(a => a == 255);
  return { img: canvas.toDataURL('image/png'), ar: w / h, opaque };
}
// Places the stage logo and keeps the panel controls in step with project.logo.
function syncLogo() {
  const l = project.logo,
    img = $('logo'),
    stage = $('stage');
  LOGO_CORNERS.forEach(c => stage.classList.toggle('logo-' + c, !!l && l.pos == c));
  // Bottom corners, and the toasts, sit above the scene bar when it is showing.
  $('root').style.setProperty('--sb-h', $('sb').offsetHeight + 'px');
  img.hidden = !l;
  if (!l) {
    logoSrc = '';
    img.removeAttribute('src');
  } else {
    if (logoSrc != l.img) img.src = logoSrc = l.img;
    img.dataset.pos = l.pos;
    img.style.opacity = l.op;
    img.title = mode == 'edit' && !EMBED ? t('logo.dragTitle') : '';
  }
  if (EMBED) return sizeLogo();
  $('lctl').hidden = !l;
  $('lrm').disabled = !l;
  setText($('lupt'), t(l ? 'act.replaceLogo' : 'act.upLogo'));
  if (!l) return;
  const th = scenes[current]?.th;
  $('lpos').style.backgroundImage = th ? `url("${th}")` : '';
  $('lpos')
    .querySelectorAll('button')
    .forEach(b => b.setAttribute('aria-pressed', b.dataset.pos == l.pos));
  const thumb = $('lthumb');
  if (thumb.getAttribute('src') != l.img) thumb.src = l.img;
  thumb.dataset.pos = l.pos;
  thumb.style.opacity = l.op;
  if (document.activeElement != $('lsz')) $('lsz').value = l.size;
  if (document.activeElement != $('lop')) $('lop').value = Math.round(l.op * 100);
  $('lszv').value = l.size + '%';
  $('lopv').value = Math.round(l.op * 100) + '%';
  sizeLogo();
}
const logoResize = new ResizeObserver(sizeLogo);
logoResize.observe($('stage'));
logoResize.observe($('lpos'));
$('lfile').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  if (f.size > 5e6) {
    toast(t('msg.logoBig'));
    return;
  }
  try {
    const { img, ar, opaque } = await readLogo(f),
      prev = project.logo;
    project.logo = cleanLogo({
      img,
      ar,
      pos: prev?.pos ?? (isRTL() ? 'tr' : 'tl'),
      size: prev?.size,
      op: prev?.op,
    });
    save();
    syncExtras();
    toast(t(opaque ? 'msg.logoOpaque' : 'msg.logoAdded'), opaque ? 9000 : 6000);
  } catch (x) {
    toast(t('msg.imgFail'));
  }
};
$('lrm').onclick = () => {
  delete project.logo;
  save();
  syncExtras();
};
$('lpos').onclick = e => {
  const b = e.target.closest('button');
  if (b && project.logo) setLogoCorner(b.dataset.pos);
};
$('lsz').oninput = e => {
  if (!project.logo) return;
  project.logo.size = +e.target.value;
  save();
  syncLogo();
};
$('lop').oninput = e => {
  if (!project.logo) return;
  project.logo.op = +e.target.value / 100;
  save();
  syncLogo();
};
// Moves the logo to a corner. When from is the logo's rectangle before the move, it glides
// from there to its new place instead of jumping.
function setLogoCorner(pos, from) {
  const img = $('logo');
  project.logo.pos = pos;
  save();
  // Measure the new place with no transform and no transition running, then start from
  // the old place and let the CSS transition carry it home.
  img.style.transition = 'none';
  img.style.transform = '';
  syncLogo();
  if (from) {
    const to = img.getBoundingClientRect();
    img.style.transform = `translate(${from.left - to.left}px, ${from.top - to.top}px)`;
  }
  img.getBoundingClientRect();
  img.style.transition = '';
  img.style.transform = '';
}
// The corner nearest to the logo's centre.
function nearestCorner() {
  const r = $('logo').getBoundingClientRect(),
    s = $('stage').getBoundingClientRect();
  return (
    (r.top + r.height / 2 < s.top + s.height / 2 ? 't' : 'b') +
    (r.left + r.width / 2 < s.left + s.width / 2 ? 'l' : 'r')
  );
}
// In the editor the logo can be dragged on the stage; it snaps to the nearest corner on
// release, and a dashed outline shows where it will land. A click opens its settings.
let logoDrag = null;
$('logo').addEventListener('pointerdown', e => {
  if (mode != 'edit' || EMBED || !project.logo || e.button > 0) return;
  e.preventDefault();
  logoDrag = { x: e.clientX, y: e.clientY, moved: false };
  try {
    $('logo').setPointerCapture(e.pointerId);
  } catch (x) {} // the pointer can already be gone, e.g. a touch that ended at once
});
$('logo').addEventListener('pointermove', e => {
  if (!logoDrag) return;
  const img = $('logo'),
    slot = $('logoslot'),
    dx = e.clientX - logoDrag.x,
    dy = e.clientY - logoDrag.y;
  if (!logoDrag.moved && Math.hypot(dx, dy) < 4) return;
  if (!logoDrag.moved) {
    logoDrag.moved = true;
    const r = img.getBoundingClientRect();
    slot.style.width = r.width + 'px';
    slot.style.height = r.height + 'px';
    img.classList.add('dragging');
    slot.hidden = false;
  }
  img.style.transform = `translate(${dx}px, ${dy}px)`;
  slot.dataset.pos = nearestCorner();
});
const endLogoDrag = (e, cancelled) => {
  if (!logoDrag) return;
  const { moved } = logoDrag,
    img = $('logo');
  logoDrag = null;
  $('logoslot').hidden = true;
  img.classList.remove('dragging');
  if (!moved) {
    if (!cancelled) {
      $('lsec').open = true;
      $('lsec').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    return;
  }
  if (cancelled) setLogoCorner(project.logo.pos, img.getBoundingClientRect());
  else setLogoCorner(nearestCorner(), img.getBoundingClientRect());
};
$('logo').addEventListener('pointerup', e => endLogoDrag(e, false));
$('logo').addEventListener('pointercancel', e => endLogoDrag(e, true));

// ───────────── toasts, pinch zoom, keyboard control, backup reminder ─────────────
// Hovering or focusing the stack holds every toast in it.
(() => {
  const m = $('msg');
  if (!m) return;
  m.addEventListener('pointerenter', e => {
    if (e.pointerType == 'touch') return;
    toastHover = true;
    holdToasts();
  });
  m.addEventListener('pointerleave', () => {
    toastHover = false;
    holdToasts();
  });
  m.addEventListener('focusin', () => {
    toastFocus = true;
    holdToasts();
  });
  m.addEventListener('focusout', e => {
    if (m.contains(e.relatedTarget)) return;
    toastFocus = false;
    holdToasts();
  });
})();

// Browser storage alone is not a safe home for someone's work.
let remindAt = 40;
function remind() {
  if (EMBED || editCount < remindAt) return;
  remindAt = editCount + 80;
  toast(t('msg.remind'), 9000);
}

// Only warn on unload when autosave is known to be broken.
addEventListener('beforeunload', e => {
  if (!EMBED && saveBroken) {
    e.preventDefault();
    e.returnValue = '';
  }
});

// Pinch to zoom on touch screens. The wheel handler covers mice and trackpads.
const pointers = new Map();
let pinch = null;
glCanvas.addEventListener('pointerdown', e => {
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size == 2) {
    const [a, b] = [...pointers.values()];
    drag = null;
    hsDrag = null;
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, f: fov };
  }
});
glCanvas.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && pointers.size == 2) {
    const [a, b] = [...pointers.values()],
      d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > 0) {
      fov = Math.max(FOV_MIN, Math.min(FOV_MAX, (pinch.f * pinch.d) / d));
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }
});
const endPointer = e => {
  pointers.delete(e.pointerId);
  if (pointers.size < 2) pinch = null;
};
glCanvas.addEventListener('pointerup', endPointer);
glCanvas.addEventListener('pointercancel', endPointer);

// Keyboard control: arrow keys look around, + and − zoom.
glCanvas.tabIndex = 0;
glCanvas.setAttribute('role', 'application');
glCanvas.setAttribute('aria-label', t('aria.canvas'));
glCanvas.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const stp = 0.09;
  switch (e.key) {
    case 'ArrowRight':
      yaw -= stp;
      break;
    case 'ArrowLeft':
      yaw += stp;
      break;
    case 'ArrowUp':
      pitch = Math.min(1.5, pitch + stp);
      break;
    case 'ArrowDown':
      pitch = Math.max(-1.5, pitch - stp);
      break;
    case '+':
    case '=':
      fov = Math.max(FOV_MIN, fov - 5);
      camera.fov = fov;
      camera.updateProjectionMatrix();
      break;
    case '-':
    case '_':
      fov = Math.min(FOV_MAX, fov + 5);
      camera.fov = fov;
      camera.updateProjectionMatrix();
      break;
    default:
      return;
  }
  e.preventDefault();
});

// The compass is a div with role="button", so it needs Enter and Space by hand.
$('cmp')?.addEventListener('keydown', e => {
  if (e.key == 'Enter' || e.key == ' ') {
    e.preventDefault();
    $('cmp').click();
  }
});

// Remember which sections were left open.
if (!EMBED)
  document.querySelectorAll('details.gp').forEach((d, i) => {
    const k = 'vrt.sec.' + (d.id || i);
    try {
      const v = localStorage.getItem(k);
      if (v !== null) d.open = v == '1';
    } catch (e) {}
    d.addEventListener('toggle', () => {
      try {
        localStorage.setItem(k, d.open ? '1' : '0');
      } catch (e) {}
    });
  });

(async () => {
  if (!EMBED) {
    try {
      library = (await dbOp('get', 'idx')) || [];
      if (!library.length) {
        const old = await dbOp('get', 'p').catch(() => null); // single-project layout from a much older build
        if (old && Array.isArray(old.scenes)) {
          projectId = uid() + uid();
          for (const s of old.scenes)
            if (typeof s.img == 'string' && s.img.startsWith('data:')) {
              try {
                s.blob = dataToBlob(s.img);
                s.img = objURL(s.blob);
                dirtyScenes.add(s.id);
              } catch (e) {}
            }
          if (typeof old.audio?.src == 'string' && old.audio.src.startsWith('data:')) {
            try {
              old.audio.blob = dataToBlob(old.audio.src);
              old.audio.src = objURL(old.audio.blob);
              audioDirty = true;
            } catch (e) {
              delete old.audio;
            }
          }
          if (old.plan) {
            try {
              old.plan = { blob: dataToBlob(old.plan.img) };
              old.plan.img = objURL(old.plan.blob);
              planDirty = true;
            } catch (e) {
              delete old.plan;
            }
          }
          project = old;
          scenes = project.scenes;
          await flush();
          await dbOp('del', 'p').catch(() => {});
        }
      } else {
        const last = await dbOp('get', 'last').catch(() => null),
          id = library.some(x => x.id == last) ? last : library[0].id;
        const d = await loadProject(id);
        if (d) {
          projectId = id;
          project = d;
          scenes = project.scenes;
          applyMigration(d);
          storedSceneIds = new Set(scenes.map(s => s.id));
          storedSnd = new Map(scenes.filter(s => s.snd).map(s => [s.id, s.snd.blob]));
          storedSq = new Map(scenes.filter(s => s.sqBlob).map(s => [s.id, s.sqBlob]));
        }
      }
      if (!projectId) {
        projectId = uid() + uid();
        await flush();
      }
    } catch (e) {
      projectId = projectId || uid() + uid();
      toast(t('msg.noStorage'), 14000);
    }
  }
  $('ptitle').value = project.title;
  $('pdesc').value = project.desc || '';
  syncAuto();
  $('trn').value = transition();
  $('hdon').checked = !!project.hd;
  $('ca').checked = !!project.click;
  $('sbar').value = barKind();
  resetHist();
  if (EMBED && scenes.length) {
    setStart(true);
    $('sgo').disabled = true;
    $('sgo').textContent = t('view.loading');
    // A folder tour opened from disk: browsers such as Chrome refuse to hand a file:// image
    // to WebGL, so every scene would fail. Say why, in both languages, and how to open it.
    if (location.protocol == 'file:' && !/^data:/.test(scenes[0].img)) {
      $('sgo').hidden = true;
      $('std').textContent = t('view.fileProto');
      const o = isRTL() ? 'en' : 'ar',
        p = document.createElement('p');
      p.lang = o;
      p.dir = o == 'ar' ? 'rtl' : 'ltr';
      p.textContent = I18N[o]['view.fileProto'];
      $('std').after(p);
      return;
    }
  }
  ui();
  resize();
  if (scenes.length)
    showScene(0).then(() => {
      $('sgo').disabled = false;
      $('sgo').textContent = t('view.start');
    });
  sqFill(); // scenes from before square thumbnails, or whose thumbnail no longer fits
})();
