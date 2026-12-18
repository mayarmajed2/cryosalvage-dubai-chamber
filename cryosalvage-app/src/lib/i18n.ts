export type Lang = "en" | "ar";

export const COPY = {
  en: {
    nav: {
      overview: "Overview",
      missionControl: "AI Mission Control",
      howItWorks: "How It Works",
      simulator: "Simulator",
      impact: "Impact",
      launchDemo: "Launch Demo",
    },
    hero: {
      eyebrow: "DETECT · DECIDE · COORDINATE · RESCUE",
      headlineTop: "One AI Agent.",
      headlineAccent: "From Cargo Risk to Rescue.",
      subtext:
        "CryoSalvage detects risk, assesses cargo conditions, negotiates recovery offers, and coordinates insurance and customs procedures autonomously, with human approval before execution.",
      primaryCta: "Watch the Agent in Action",
      secondaryCta: "Explore How It Works",
      dragHint: "Drag container to inspect · 360° interactive reefer",
      scrollCue: "Scroll to enter AI Agent Mission Control",
      telemetry: {
        containerId: "Container ID",
        temperature: "Temperature",
        delay: "Port Delay",
        cargoValue: "Cargo Value",
        aiStatus: "AI Status",
        analyzing: "Autonomous Agent Active",
      },
    },
    story: {
      eyebrow: "DETECT · DECIDE · COORDINATE · RESCUE",
      stages: [
        {
          num: "01",
          tag: "Detect",
          headline: "Every minute changes the outcome.",
          body: "Continuous thermal telemetry and port congestion feeds flag silent cold-chain drift hours before a container reaches supermarket receiving docks.",
        },
        {
          num: "02",
          tag: "Decide",
          headline: "Intelligence before intervention.",
          body: "A live digital twin evaluates temperature history, Q10 estimated quality windows, and strict HACCP safety thresholds—separating food-grade recovery from mandatory quarantine.",
        },
        {
          num: "03",
          tag: "Coordinate",
          headline: "Three parallel workflows move at once.",
          body: "Instead of days of phone calls, the CryoSalvage agent simultaneously reviews marine policy clauses, negotiates binding local offers, and drafts customs amendments.",
        },
        {
          num: "04",
          tag: "Rescue",
          headline: "Two approvals. One successful rescue.",
          body: "Nothing moves without human authority. Both the Cargo Owner and Insurance Company review one clear decision screen and sign off before execution.",
        },
      ],
    },
    simulator: {
      eyebrow: "INTERACTIVE RESCUE SIMULATOR",
      headline: "What Would You Save?",
      subtext:
        "Adjust cargo parameters to inspect how CryoSalvage models shelf-life risk, enforces safety guardrails, and orchestrates recovery.",
      disclaimer:
        "Illustrative simulation data only · Temperature estimates never authorize resale without certified inspection.",
      cargoType: "Cargo Type",
      temperature: "Container Temperature",
      delay: "Shipping Delay",
      cargoValue: "Cargo Value",
      runBtn: "Run AI Rescue",
      runningBtn: "Orchestrating Rescue...",
      resetBtn: "Reset",
      estQuality: "Estimated Quality Window",
      riskLevel: "Risk Level",
      potentialRecovery: "Potential Recovery Value",
      recommendedAction: "Recommended Next Action",
      cargos: [
        { id: "strawberries", label: "Strawberries", optTemp: 2.0, warnTemp: 5.0, critTemp: 8.5, baseHours: 144, category: "food" as const },
        { id: "mangoes", label: "Mangoes", optTemp: 10.0, warnTemp: 13.5, critTemp: 17.5, baseHours: 240, category: "food" as const },
        { id: "vegetables", label: "Fresh Vegetables", optTemp: 3.5, warnTemp: 6.5, critTemp: 10.5, baseHours: 192, category: "food" as const },
        { id: "seafood", label: "Chilled Seafood", optTemp: 0.5, warnTemp: 3.0, critTemp: 5.5, baseHours: 120, category: "food" as const },
        { id: "pharma", label: "Pharmaceuticals (2–8°C)", optTemp: 5.0, warnTemp: 8.0, critTemp: 9.0, baseHours: 360, category: "pharma" as const },
      ],
      sequence: [
        "Scanning temperature history",
        "Evaluating cargo condition & safety rules",
        "Reviewing marine insurance documents",
        "Identifying vetted local buyers",
        "Preparing customs amendment packet",
        "Awaiting dual human approval",
      ],
    },
    agents: {
      eyebrow: "PARALLEL MULTI-AGENT ARCHITECTURE",
      headline: "Three specialists working in lockstep.",
      subtext:
        "Hover any module to inspect how CryoSalvage compresses 48 hours of fragmented crisis coordination into minutes.",
      card1Title: "Insurance Intelligence",
      card1Sub:
        "Scans policy clauses, highlights Sue & Labor obligations, and drafts formal loss-mitigation notices.",
      card2Title: "AI Negotiation",
      card2Sub:
        "Conducts simultaneous Arabic and English buyer outreach with live competing offers inside a 50 km port radius.",
      card3Title: "Customs Intelligence",
      card3Sub:
        "Pre-populates consignee and regime amendments with automated HS validation ready for broker submission.",
    },
    impact: {
      eyebrow: "GLOBAL MARITIME IMPACT",
      headlineTop: "Recover Value.",
      headlineBottom: "Reduce Waste.",
      subtext:
        "Designed for deployment at Jebel Ali Port in Dubai and built to scale across major cold-chain corridors.",
      disclaimer: "Illustrative estimates only · Not verified operational deployment data.",
      metrics: [
        { label: "Cargo Value Recovered", value: 42.8, prefix: "$", suffix: "M", note: "Illustrative estimate" },
        { label: "Food Waste Prevented", value: 18400, prefix: "", suffix: " t", note: "Illustrative estimate" },
        { label: "Est. CO₂e Avoided", value: 21600, prefix: "", suffix: " t", note: "Illustrative estimate" },
        { label: "Shipments Rescued", value: 940, prefix: "", suffix: "+", note: "Illustrative estimate" },
      ],
    },
    closing: {
      headlineTop: "Detect. Decide.",
      headlineBottom: "Coordinate. Rescue.",
      subtext:
        "Every delayed refrigerated shipment deserves a second chance—backed by autonomous intelligence and human governance.",
      primaryCta: "Launch CryoSalvage",
      secondaryCta: "Watch the Agent in Action",
      coords: "25.0045° N, 55.0608° E · JEBEL ALI PORT, DUBAI",
    },
  },
  ar: {
    nav: {
      overview: "نظرة عامة",
      missionControl: "مركز قيادة الوكيل",
      howItWorks: "كيف يعمل",
      simulator: "المحاكي",
      impact: "الأثر",
      launchDemo: "تشغيل العرض",
    },
    hero: {
      eyebrow: "رصد · قرار · تنسيق · إنقاذ",
      headlineTop: "وكيل ذكاء اصطناعي واحد.",
      headlineAccent: "من خطر الشحنة إلى الإنقاذ.",
      subtext:
        "يكتشف CryoSalvage المخاطر، ويقيّم حالة الشحنة، ويتفاوض على عروض الاسترداد، وينسّق إجراءات التأمين والجمارك تلقائياً — مع موافقة بشرية مسبقة قبل التنفيذ.",
      primaryCta: "شاهد الوكيل أثناء العمل",
      secondaryCta: "اكتشف كيف يعمل",
      dragHint: "اسحب الحاوية لتدويرها · نموذج ثلاثي الأبعاد تفاعلي",
      scrollCue: "مرّر للدخول إلى مركز قيادة الوكيل الذكي",
      telemetry: {
        containerId: "رقم الحاوية",
        temperature: "درجة الحرارة",
        delay: "تأخير الميناء",
        cargoValue: "قيمة الشحنة",
        aiStatus: "حالة الوكيل",
        analyzing: "الوكيل الذاتي نشط",
      },
    },
    story: {
      eyebrow: "رصد · قرار · تنسيق · إنقاذ",
      stages: [
        {
          num: "01",
          tag: "رصد",
          headline: "كل دقيقة تغيّر النتيجة.",
          body: "تراقب المنصة درجات الحرارة وتأخير الموانئ لحظياً لالتقاط أي انحراف حراري قبل ساعات طويلة من وصول الحاوية إلى أرصفة الاستلام.",
        },
        {
          num: "02",
          tag: "قرار",
          headline: "ذكاء دقيق قبل أي تدخل.",
          body: "يقوم التوأم الرقمي بتقييم السجل الحراري وحساب الصلاحية المتبقية بنموذج Q10 وضوابط HACCP الصارمة، مع فصل تام بين الشحنات الغذائية والدوائية.",
        },
        {
          num: "03",
          tag: "تنسيق",
          headline: "ثلاثة مسارات تعمل بالتوازي.",
          body: "بدلاً من أيام من المكالمات، يراجع وكيل CryoSalvage بنود التأمين البحري، ويتفاوض مع المشترين المحليين، ويجهّز تعديلات الجمارك في وقت واحد.",
        },
        {
          num: "04",
          tag: "إنقاذ",
          headline: "موافقتان. عملية إنقاذ ناجحة.",
          body: "لا يُنفذ أي إجراء حاسم دون موافقة بشرية. يراجع مالك البضاعة وشركة التأمين شاشة القرار الموحّدة ويعتمدان التنفيذ بضغطة واحدة.",
        },
      ],
    },
    simulator: {
      eyebrow: "محاكي الإنقاذ التفاعلي",
      headline: "ما الذي ستنقذه اليوم؟",
      subtext:
        "اضبط خصائص الشحنة لتشاهد لحظياً كيف يقدّر CryoSalvage نافذة الجودة، ويطبّق ضوابط السلامة، وينسّق عملية الإنقاذ.",
      disclaimer:
        "بيانات محاكاة توضيحية فقط · تقديرات الحرارة لا تُجيز إعادة البيع دون فحص معتمد.",
      cargoType: "نوع الشحنة",
      temperature: "درجة حرارة الحاوية",
      delay: "مدة التأخير",
      cargoValue: "قيمة الشحنة",
      runBtn: "تشغيل الإنقاذ الذكي",
      runningBtn: "جاري تنسيق الإنقاذ...",
      resetBtn: "إعادة ضبط",
      estQuality: "نافذة الجودة التقديرية",
      riskLevel: "مستوى المخاطر",
      potentialRecovery: "قيمة الاسترداد المحتملة",
      recommendedAction: "الإجراء الموصى به",
      cargos: [
        { id: "strawberries", label: "فراولة طازجة", optTemp: 2.0, warnTemp: 5.0, critTemp: 8.5, baseHours: 144, category: "food" as const },
        { id: "mangoes", label: "مانجو", optTemp: 10.0, warnTemp: 13.5, critTemp: 17.5, baseHours: 240, category: "food" as const },
        { id: "vegetables", label: "خضروات طازجة", optTemp: 3.5, warnTemp: 6.5, critTemp: 10.5, baseHours: 192, category: "food" as const },
        { id: "seafood", label: "مأكولات بحرية مبردة", optTemp: 0.5, warnTemp: 3.0, critTemp: 5.5, baseHours: 120, category: "food" as const },
        { id: "pharma", label: "مستحضرات دوائية (2–8°C)", optTemp: 5.0, warnTemp: 8.0, critTemp: 9.0, baseHours: 360, category: "pharma" as const },
      ],
      sequence: [
        "فحص السجل الحراري للحاوية",
        "تقييم حالة الشحنة وضوابط السلامة",
        "مراجعة وثائق التأمين البحري",
        "تحديد المشترين المحليين المعتمدين",
        "إعداد مسودة التعديل الجمركي",
        "بانتظار الموافقة البشرية المزدوجة",
      ],
    },
    agents: {
      eyebrow: "معمارية الوكلاء المتوازيين",
      headline: "ثلاثة متخصصين يعملون بتناغم كامل.",
      subtext:
        "مرّر المؤشر فوق أي وحدة لاكتشاف كيف يختصر CryoSalvage 48 ساعة من التنسيق المعقّد إلى دقائق.",
      card1Title: "ذكاء التأمين البحري",
      card1Sub:
        "يفحص بنود البوليصة، ويبرز التزامات تقليل الخسارة (Sue & Labor)، ويجهّز الإخطار الرسمي تلقائياً.",
      card2Title: "التفاوض الذكي",
      card2Sub:
        "يدير محادثات متزامنة بالعربية والإنجليزية مع المشترين المحليين ويعرض العروض المتنافسة لحظياً.",
      card3Title: "ذكاء الجمارك",
      card3Sub:
        "يملأ تعديلات المستلم والبيان الجمركي تلقائياً مع التحقق من الأكواد الجاهزة للمراجعة.",
    },
    impact: {
      eyebrow: "الأثر البحري والاستدامة العالمية",
      headlineTop: "استردّ القيمة.",
      headlineBottom: "قلّل الهدر.",
      subtext:
        "مصمّم للتشغيل في ميناء جبل علي بدبي وقابل للتوسع عبر أهم ممرات سلاسل التبريد العالمية.",
      disclaimer: "تقديرات توضيحية فقط · ليست بيانات تشغيل فعلية معتمدة.",
      metrics: [
        { label: "قيمة الشحنات المستردة", value: 42.8, prefix: "$", suffix: "M", note: "تقدير توضيحي" },
        { label: "هدر غذائي تم منعه", value: 18400, prefix: "", suffix: " طن", note: "تقدير توضيحي" },
        { label: "انبعاثات CO₂e تم تفاديها", value: 21600, prefix: "", suffix: " طن", note: "تقدير توضيحي" },
        { label: "شحنات تم إنقاذها", value: 940, prefix: "", suffix: "+", note: "تقدير توضيحي" },
      ],
    },
    closing: {
      headlineTop: "رصد. قرار.",
      headlineBottom: "تنسيق. إنقاذ.",
      subtext:
        "كل شحنة مبردة متأخرة تستحق فرصة ثانية — مدعومة بذكاء اصطناعي مستقل وحوكمة بشرية كاملة.",
      primaryCta: "ابدأ CryoSalvage",
      secondaryCta: "شاهد الوكيل أثناء العمل",
      coords: "25.0045° N, 55.0608° E · ميناء جبل علي، دبي",
    },
  },
} as const;
