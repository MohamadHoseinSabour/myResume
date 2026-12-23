/* ==========================================================================
   V2 APP CONTROLLER — Bilingual FA/EN, Filters, Lightbox, 3D Scroll Spy,
   Direct WhatsApp Draft Builder, Copy Toast
   Deferred Three.js import keeps first paint super fast on mobile.
   ========================================================================== */

const i18n = {
    fa: {
        brand_name: 'محمدحسین صبور',
        nav_work: 'نمونه‌کارها',
        nav_services: 'خدمات',
        nav_exp: 'سوابق',
        nav_faq: 'سوالات',
        nav_v1: 'نسخه ۱',

        hero_status: 'آماده همکاری در پروژه‌های فروشگاهی و طراحی رابط کاربری',
        hero_title: 'وب‌سایت و فروشگاه اینترنتی می‌سازم که روی موبایل سریع، شفاف و آماده فروش است.',
        hero_lead: 'من محمدحسین صبور هستم؛ طراح رابط کاربری و توسعه‌دهنده وب با تمرکز بر قالب‌های اختصاصی، وردپرس و ابزارهای هوش مصنوعی کاربردی.',
        hero_cta_work: 'دیدن نمونه‌کارها',
        hero_cta_wa: 'پیام در واتساپ',
        spirit_hint: 'همراه یخی بالا با اسکرول شما در صفحه حرکت می‌کند؛ رویش بزنید.',

        proof_1_num: '+۳ سال',
        proof_1_lbl: 'تجربه طراحی وب و گرافیک',
        proof_2_num: '۸ پروژه',
        proof_2_lbl: 'نمونه‌کار فعال، دمو و آفلاین',
        proof_3_num: 'موبایل‌فرست',
        proof_3_lbl: 'سرعت، خوانایی و مسیر خرید ساده',

        work_title: 'نمونه‌کارهای منتخب',
        work_desc: 'فروشگاه‌های اینترنتی، پلتفرم‌های اختصاصی و افزونه‌های هوش مصنوعی. روی هر تصویر بزنید تا نمای کامل صفحه باز شود.',
        filter_all: 'همه',
        filter_shop: 'فروشگاهی',
        filter_ai: 'اختصاصی و AI',
        filter_prelaunch: 'دمو و پیش‌لانچ',

        status_live: 'پروژه فعال',
        status_demo: 'نسخه دمو',
        shot_zoom: 'بزرگ‌نمایی',
        shot_zoom_full: 'لمس برای دیدن تمام صفحه',
        cta_view_live: 'باز کردن سایت',
        cta_view_demo: 'باز کردن نسخه دمو',
        cta_view_docs: 'مشاهده مستندات',
        cta_open_v1: 'باز کردن نسخه ۱',
        cta_full_image: 'دیدن کل صفحه',

        w_bakhtiari_meta: 'فروشگاه لوازم خانگی · قالب اختصاصی از صفر',
        w_bakhtiari_title: 'بختیاری کالا',
        w_bakhtiari_desc: 'قالب فروشگاهی اختصاصی کدنویسی‌شده از صفر با چیدمان دسته‌بندی روشن و مسیر خرید ساده روی موبایل. پروژه کامل شده و فعلاً در مرحله دمو پیش از لانچ رسمی قرار دارد.',

        w_gvest_meta: 'پلتفرم طلای آب‌شده · طراحی UI و المنتور',
        w_gvest_title: 'جی وست (Gvest Gold)',
        w_gvest_desc: 'همکاری به‌عنوان عضو تیم در طراحی رابط کاربری و زبان بصری، به‌همراه بخشی از پیاده‌سازی صفحات در وردپرس با المنتور؛ با تمرکز بر خوانایی قیمت‌ها و ایجاد حس اعتماد.',

        w_hosseiny_meta: 'فروشگاه لوازم خانگی و اقساطی',
        w_hosseiny_title: 'حسینی کالا',
        w_hosseiny_desc: 'طراحی چیدمان بصری، بنرهای تبلیغاتی و بهینه‌سازی مسیر خرید کاربر در فروشگاه فروش اقساطی لوازم خانگی و محصولات الکترونیکی.',

        w_nakhl_meta: 'فروشگاه گیمینگ · طراحی گرافیک وب',
        w_nakhl_title: 'نخل مارکت',
        w_nakhl_desc: 'همکاری در تیم طراحی یکی از فروشگاه‌های مرجع کنسول، بازی و تجهیزات گیمینگ؛ خلق المان‌های بصری، بنرها و یکپارچگی صفحات پرمخاطب.',

        pousta_status: 'آفلاین · هنوز لانچ نشده · فقط پیش‌نمایش تصویری',
        pousta_title: 'پوستا: فروشگاه اختصاصی یک کلینیک زیبایی',
        pousta_desc: 'یک فروشگاه کامل لوازم مراقبت پوستی برای کلینیک زیبایی یک خانم دکتر که تماماً توسط تیم خودمان و از صفر طراحی و پیاده‌سازی شده است. این پروژه فعلاً روی محیط آفلاین قرار دارد و لینک عمومی ندارد.',
        pousta_f1: 'قالب اختصاصی وردپرس و ووکامرس از صفر برای کلینیک زیبایی',
        pousta_f2: 'چت پشتیبان آنلاین هوشمند مصنوعی برای راهنمایی خریداران',
        pousta_f3: 'تولید خودکار محتوا و معرفی محصول با هوش مصنوعی',
        pousta_f4: 'اتصال مستقیم به ترب، ایمالز و باسلام',
        pousta_cta_img: 'مشاهده تصویر کامل صفحه',

        ai_title: 'افزونه‌های هوش مصنوعی و پروژه‌های وب',
        ai_desc: 'ابزارهایی که برای پاسخ‌گویی سریع‌تر، تولید محتوای سئو و کاهش کار تکراری در سایت‌های وردپرسی ساخته شده‌اند.',
        w_chat_meta: 'افزونه وردپرس و هوش مصنوعی · فعال',
        w_chat_title: 'چت‌نگار',
        w_chat_desc: 'طراحی لندینگ‌پیج و توسعه افزونه چت‌بات هوشمند وردپرس برای پاسخ‌گویی خودکار ۲۴ ساعته و راهنمایی خریداران.',
        w_maghale_meta: 'افزونه تولید محتوای AI · فعال',
        w_maghale_title: 'مقاله‌نگار',
        w_maghale_desc: 'ساخت افزونه تولید خودکار مقالات سئو‌شده، متا دسکریپشن و توضیحات محصول در وردپرس همراه با صفحه معرفی اختصاصی.',
        w_resume_meta: 'پورتفولیو دوزبانه · نسخه اول',
        w_resume_title: 'رزومه آنلاین (نسخه تاریک)',
        w_resume_desc: 'نسخه اول همین رزومه با طراحی تاریک گلس‌مورفیسم و پشتیبانی کامل فارسی و انگلیسی.',

        srv_title: 'چه کمکی می‌توانم به کسب‌وکار شما بکنم؟',
        srv_desc: 'تمرکز من فقط روی زیبایی ظاهری نیست؛ صفحه باید روی گوشی راحت خوانده شود و کاربر را بدون سردرگمی به اقدام برساند.',
        srv_1_t: 'فروشگاه اینترنتی اختصاصی و وردپرسی',
        srv_1_d: 'از قالب کدنویسی‌شده از صفر تا پیاده‌سازی حرفه‌ای با ووکامرس، دسته‌بندی شفاف و اتصال به ترب، ایمالز و باسلام.',
        srv_2_t: 'طراحی رابط کاربری موبایل‌فرست (UI/UX)',
        srv_2_d: 'طراحی در فیگما و تبدیل آن به صفحات تمیز و سریع که روی صفحه‌های کوچک گوشی عالی کار می‌کنند.',
        srv_3_t: 'ابزارها و اتوماسیون هوش مصنوعی',
        srv_3_d: 'راه‌اندازی چت پشتیبان هوشمند و ابزار تولید محتوا و محصول خودکار برای صرفه‌جویی در زمان تیم شما.',
        srv_4_t: 'هویت بصری و گرافیک وب',
        srv_4_d: 'طراحی بنرهای فروشگاهی، المان‌های گرافیکی هماهنگ با برند و ادیت ویدیوهای معرفی.',

        proc_title: 'روند همکاری در ۴ گام ساده',
        proc_desc: 'بدانید از پیام اول تا تحویل نهایی دقیقاً چه اتفاقی می‌افتد.',
        proc_1_t: 'گفتگوی کوتاه و شناخت هدف',
        proc_1_d: 'درباره مخاطب، نوع محصول، صفحات موردنیاز و وضعیت فعلی سایت صحبت می‌کنیم.',
        proc_2_t: 'چیدمان و تایید ظاهر موبایل',
        proc_2_d: 'قبل از کدنویسی نهایی، ساختار صفحه و حس بصری را روی موبایل هماهنگ می‌کنیم.',
        proc_3_t: 'پیاده‌سازی و بررسی دقیق',
        proc_3_d: 'کدنویسی تمیز، بهینه‌سازی تصاویر و تست واقعی روی اندازه‌های مختلف موبایل و دسکتاپ.',
        proc_4_t: 'تحویل شفاف و همراهی بعدی',
        proc_4_d: 'تحویل منظم پروژه همراه با راهنمای استفاده و امکان ادامه همکاری برای توسعه بعدی.',

        exp_title: 'سوابق کاری و تحصیلات',
        exp1_date: '۱۴۰۴ تا اکنون',
        exp1_title: 'فریلنسر بین‌المللی — طراحی سایت، برنامه‌نویسی و ادیت ویدیو',
        exp1_sub: 'همکاری دورکاری در پروژه‌های وب و محتوای چندرسانه‌ای',
        exp2_date: '۱۴۰۳ تا اکنون',
        exp2_title: 'طراح و توسعه‌دهنده وب (فریلنسر تخصصی)',
        exp2_sub: 'فروشگاه‌های اینترنتی، قالب‌های اختصاصی وردپرس و فرانت‌اند',
        exp3_date: '۱۴۰۳ تا ۱۴۰۴',
        exp3_title: 'گرافیست وب — فروشگاه نخل مارکت',
        exp3_sub: 'طراحی هویت بصری صفحات فروشگاهی و بنرهای تعاملی',
        exp4_date: '۱۴۰۱ تا ۱۴۰۴',
        exp4_title: 'متخصص محتوای بصری و هوش مصنوعی — اینتاپاسو',
        exp4_sub: '۳ سال همکاری در تولید محتوای هوش مصنوعی، گرافیک و تدوین ویدیو',
        edu1_date: '۱۴۰۲ تا اکنون',
        edu1_title: 'کارشناسی مهندسی برق',
        edu1_sub: 'دانشگاه شهید چمران اهواز',

        faq_title: 'سوالات متداول',
        faq_1_q: 'برای شروع همکاری چه چیزی باید بفرستم؟',
        faq_1_a: 'کافی است در یک پیام کوتاه بگویید سایت یا فروشگاه برای چه کاری است، الان لینک دارید یا از صفر شروع می‌شود و اگر نمونه الهام‌بخش دارید بفرستید.',
        faq_2_q: 'آیا پروژه‌ها به‌صورت دورکاری انجام می‌شوند؟',
        faq_2_a: 'بله. من در اهواز هستم و با تیم‌ها و کارفرماهای سراسر ایران و خارج از کشور به‌صورت دورکاری همکاری می‌کنم.',
        faq_3_q: 'قالب اختصاصی می‌سازید یا با المنتور کار می‌کنید؟',
        faq_3_a: 'بسته به نیاز و بودجه پروژه، هم قالب اختصاصی کدنویسی‌شده از صفر (مثل پوستا و بختیاری کالا) و هم پیاده‌سازی استاندارد با وردپرس و المنتور انجام می‌شود.',
        faq_4_q: 'چرا برای «پوستا» لینک سایت نگذاشته‌اید؟',
        faq_4_a: 'فروشگاه پوستا هنوز در مرحله آفلاین و پیش‌لانچ است و به‌صورت عمومی منتشر نشده؛ به همین دلیل فعلاً فقط پیش‌نمایش تصویری باکیفیت آن نمایش داده می‌شود.',

        contact_title: 'آماده گفتگو درباره پروژه بعدی شما هستم',
        contact_desc: 'سریع‌ترین راه تماس واتساپ، تلگرام یا تماس مستقیم است. اگر ترجیح می‌دهید، پیش‌نویس پیام را همین‌جا آماده کنید تا در واتساپ باز شود.',
        lbl_wa: 'واتساپ',
        lbl_tg: 'تلگرام',
        lbl_phone: 'تماس مستقیم',
        lbl_email: 'ایمیل',
        btn_copy_phone: 'کپی شماره تماس',
        draft_label: 'پیش‌نویس سریع پیام (در واتساپ باز می‌شود)',
        draft_btn: 'باز کردن پیش‌نویس در واتساپ',
        draft_subj_ph: 'مثلاً: طراحی فروشگاه اینترنتی لوازم خانگی',
        draft_body_ph: 'توضیح کوتاه یا لینک سایت فعلی...',

        footer_copy: '© ۲۰۲۶ محمدحسین صبور — اهواز، ایران (دورکاری)',
        footer_v1: 'نسخه ۱ (تاریک)',
        footer_top: 'بازگشت به بالا',
        dock_wa: 'واتساپ',
        dock_tg: 'تلگرام',
        dock_call: 'تماس',

        toast_copied: 'شماره ۰۹۰۳۹۲۳۸۳۱۶ کپی شد.',
        toast_wa: 'پیش‌نویس در واتساپ باز شد.'
    },
    en: {
        brand_name: 'MohamadHosein Sabour',
        nav_work: 'Work',
        nav_services: 'Services',
        nav_exp: 'Experience',
        nav_faq: 'FAQ',
        nav_v1: 'V1',

        hero_status: 'Open for e-commerce & UI/UX projects',
        hero_title: 'I build websites and online stores that feel clear, fast, and ready to sell on phones.',
        hero_lead: 'I’m MohamadHosein Sabour — a web developer and UI designer focused on custom WordPress themes, e-commerce storefronts, and practical AI tools.',
        hero_cta_work: 'See selected work',
        hero_cta_wa: 'Message on WhatsApp',
        spirit_hint: 'The frosted 3D companion follows your scroll — tap it.',

        proof_1_num: '3+ years',
        proof_1_lbl: 'Web design & visual craft',
        proof_2_num: '8 works',
        proof_2_lbl: 'Live, demo & pre-launch builds',
        proof_3_num: 'Mobile-first',
        proof_3_lbl: 'Speed, clarity & buying flow',

        work_title: 'Selected work',
        work_desc: 'Online stores, custom builds, and AI plugins. Tap any screenshot to inspect the full page.',
        filter_all: 'All',
        filter_shop: 'E-Commerce',
        filter_ai: 'Custom & AI',
        filter_prelaunch: 'Demo & Offline',

        status_live: 'Live',
        status_demo: 'Demo build',
        shot_zoom: 'Zoom',
        shot_zoom_full: 'Tap for full page',
        cta_view_live: 'Open live site',
        cta_view_demo: 'Open demo',
        cta_view_docs: 'Open docs',
        cta_open_v1: 'Open V1',
        cta_full_image: 'Full preview',

        w_bakhtiari_meta: 'Home Appliances Store · Custom Theme',
        w_bakhtiari_title: 'Bakhtiari Kala',
        w_bakhtiari_desc: 'Custom-coded home appliances storefront built from scratch with clear category browsing and a simple mobile purchase flow. Complete and currently live in demo stage ahead of launch.',

        w_gvest_meta: 'Melted Gold Platform · UI & Elementor',
        w_gvest_title: 'Gvest Gold',
        w_gvest_desc: 'Worked as part of the team on UI design, visual language, and partial WordPress/Elementor implementation — prioritizing legible pricing and calm buyer trust.',

        w_hosseiny_meta: 'Appliances & Installment Store',
        w_hosseiny_title: 'Hosseiny Kala',
        w_hosseiny_desc: 'Visual layout, promotional banners, and purchase journey improvements for an installment-based home appliances storefront.',

        w_nakhl_meta: 'Gaming Store · Web Graphic Design',
        w_nakhl_title: 'Nakhl Market',
        w_nakhl_desc: 'Collaborated with the design team of a major gaming console and accessories store to craft visual assets, banners, and cohesive high-traffic pages.',

        pousta_status: 'Offline · Pre-launch · Image preview only',
        pousta_title: 'Poosta: Custom store for a beauty clinic',
        pousta_desc: 'A skincare e-commerce store built from scratch by our team for a doctor-led beauty clinic. It is still running offline ahead of launch, so only full-page visual previews are shown.',
        pousta_f1: 'Custom WordPress & WooCommerce theme built from scratch',
        pousta_f2: 'AI online support chat assistant to guide shoppers',
        pousta_f3: 'Automated AI content & product description generator',
        pousta_f4: 'Direct integrations with Torob, Emalls, and Basalam',
        pousta_cta_img: 'Open full-page preview',

        ai_title: 'AI plugins & web builds',
        ai_desc: 'WordPress tools created to answer customer questions faster, draft SEO content, and remove repetitive manual work.',
        w_chat_meta: 'WordPress AI Plugin · Live',
        w_chat_title: 'ChatNegar',
        w_chat_desc: 'Landing page and AI chatbot plugin for WordPress delivering automated 24/7 customer replies and shopping guidance.',
        w_maghale_meta: 'AI Content Plugin · Live',
        w_maghale_title: 'MaghaleNegar',
        w_maghale_desc: 'Automated SEO article, meta description, and product copy generator for WordPress paired with its custom landing site.',
        w_resume_meta: 'Bilingual Portfolio · Version 1',
        w_resume_title: 'Personal Resume (Dark Edition)',
        w_resume_desc: 'First version of this portfolio featuring a dark glassmorphism layout and full FA/EN support.',

        srv_title: 'How I can help your business',
        srv_desc: 'Good design is more than polish — pages should read effortlessly on phones and guide visitors to act without guesswork.',
        srv_1_t: 'Custom & WordPress Online Stores',
        srv_1_d: 'From custom-coded themes to WooCommerce stores connected to Torob, Emalls, and Basalam.',
        srv_2_t: 'Mobile-first UI/UX Design',
        srv_2_d: 'Figma layouts turned into fast, legible screens built for small mobile viewports first.',
        srv_3_t: 'Practical AI Automation',
        srv_3_d: 'Smart support chats and automated content/product generation that save team hours.',
        srv_4_t: 'Visual Identity & Web Graphics',
        srv_4_d: 'Cohesive store banners, brand graphics, and promotional video edits.',

        proc_title: 'How we work in 4 steps',
        proc_desc: 'Clear expectations from first message to final handover.',
        proc_1_t: 'Short brief & goal alignment',
        proc_1_d: 'We align on your audience, products, required pages, and current site status.',
        proc_2_t: 'Mobile layout & visual check',
        proc_2_d: 'We approve structure and visual direction on phone screens before final build.',
        proc_3_t: 'Clean build & device QA',
        proc_3_d: 'Fast code, optimized images, and real testing across mobile and desktop widths.',
        proc_4_t: 'Handover & next steps',
        proc_4_d: 'Organized delivery with clear usage guidance and optional ongoing improvements.',

        exp_title: 'Experience & Education',
        exp1_date: '2025 – Present',
        exp1_title: 'International Freelancer — Web Design, Code & Video Editing',
        exp1_sub: 'Remote web builds and multimedia production',
        exp2_date: '2024 – Present',
        exp2_title: 'Web Designer & Developer (Freelance)',
        exp2_sub: 'E-commerce storefronts, custom WordPress themes, and front-end engineering',
        exp3_date: '2024 – 2025',
        exp3_title: 'Web Graphic Designer — Nakhl Market',
        exp3_sub: 'Storefront visual identity and promotional banners',
        exp4_date: '2022 – 2025',
        exp4_title: 'Visual Content & AI Specialist — Intapaso',
        exp4_sub: '3 years in AI visual workflows, social layouts, and video editing',
        edu1_date: '2023 – Present',
        edu1_title: 'B.Sc. in Electrical Engineering',
        edu1_sub: 'Shahid Chamran University of Ahvaz',

        faq_title: 'Common questions',
        faq_1_q: 'What should I send to get started?',
        faq_1_a: 'Send a short note about what you sell or offer, whether you already have a link or are starting fresh, and any sites you like.',
        faq_2_q: 'Do you work remotely?',
        faq_2_a: 'Yes. I’m based in Ahvaz and work remotely with teams and founders across Iran and internationally.',
        faq_3_q: 'Do you build custom themes or Elementor sites?',
        faq_3_a: 'Both — depending on budget and needs, from custom themes coded from scratch (like Poosta and Bakhtiari Kala) to clean WordPress/Elementor builds.',
        faq_4_q: 'Why is there no link for Poosta?',
        faq_4_a: 'Poosta is still offline ahead of launch, so only full-page image previews are shared for now.',

        contact_title: 'Ready to talk about your next project?',
        contact_desc: 'The fastest way to reach me is WhatsApp, Telegram, or a quick call. You can also draft a message below to open directly in WhatsApp.',
        lbl_wa: 'WhatsApp',
        lbl_tg: 'Telegram',
        lbl_phone: 'Direct Call',
        lbl_email: 'Email',
        btn_copy_phone: 'Copy phone number',
        draft_label: 'Quick message draft (opens in WhatsApp)',
        draft_btn: 'Open draft in WhatsApp',
        draft_subj_ph: 'e.g. Custom online store redesign',
        draft_body_ph: 'Short brief or current link...',

        footer_copy: '© 2026 MohamadHosein Sabour — Ahvaz, Iran (Remote)',
        footer_v1: 'V1 (Dark)',
        footer_top: 'Back to top',
        dock_wa: 'WhatsApp',
        dock_tg: 'Telegram',
        dock_call: 'Call',

        toast_copied: 'Copied 09039238316 to clipboard.',
        toast_wa: 'Opening draft in WhatsApp.'
    }
};

let currentLang = localStorage.getItem('portfolio_lang') || 'fa';
let companion = null;
let toastTimer = null;

function applyLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'fa';
    const isRtl = currentLang === 'fa';
    document.documentElement.lang = currentLang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.body.classList.toggle('rtl', isRtl);
    document.body.classList.toggle('ltr', !isRtl);

    const toggleBtn = document.getElementById('lang-toggle');
    if (toggleBtn) toggleBtn.textContent = isRtl ? 'EN' : 'FA';

    document.title = isRtl
        ? 'محمدحسین صبور | طراحی و توسعه وب و فروشگاه اینترنتی (نسخه ۲)'
        : 'MohamadHosein Sabour | Web & E-Commerce Developer (V2)';

    const dict = i18n[currentLang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const k = el.getAttribute('data-i18n');
        if (dict[k]) el.textContent = dict[k];
    });

    const subj = document.getElementById('wa-subject');
    const body = document.getElementById('wa-body');
    if (subj) subj.placeholder = dict.draft_subj_ph;
    if (body) body.placeholder = dict.draft_body_ph;

    if (companion) companion.updateTargetPose(false);
}

function showToast(text) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-open'), 2600);
}

function initFilters() {
    const pills = document.querySelectorAll('.filter-pill');
    const cards = document.querySelectorAll('#work-list .work-card');
    pills.forEach((pill) => {
        pill.addEventListener('click', () => {
            pills.forEach((p) => {
                p.classList.remove('active');
                p.setAttribute('aria-selected', 'false');
            });
            pill.classList.add('active');
            pill.setAttribute('aria-selected', 'true');
            const filter = pill.getAttribute('data-filter');
            cards.forEach((card) => {
                const tags = (card.getAttribute('data-tags') || '').split(' ');
                const show = filter === 'all' || tags.includes(filter);
                card.classList.toggle('is-hidden', !show);
            });
        });
    });
}

function initLightbox() {
    const box = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    const title = document.getElementById('lightbox-title');
    const closeBtn = document.getElementById('lightbox-close');
    const backdrop = document.getElementById('lightbox-backdrop');
    if (!box || !img) return;

    const open = (src, label) => {
        img.src = src;
        img.alt = label;
        if (title) title.textContent = label;
        box.classList.add('is-open');
        box.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    const close = () => {
        box.classList.remove('is-open');
        box.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        setTimeout(() => { img.src = ''; }, 180);
    };

    document.querySelectorAll('.btn-lightbox').forEach((btn) => {
        btn.addEventListener('click', () => {
            const src = btn.getAttribute('data-img');
            const titleKey = btn.getAttribute('data-title-key');
            const label = (titleKey && i18n[currentLang][titleKey]) || '';
            if (src) open(src, label);
        });
    });

    closeBtn?.addEventListener('click', close);
    backdrop?.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && box.classList.contains('is-open')) close();
    });
}

function initContactHelpers() {
    document.getElementById('copy-phone-btn')?.addEventListener('click', () => {
        navigator.clipboard?.writeText('09039238316').then(() => {
            showToast(i18n[currentLang].toast_copied);
        }).catch(() => showToast('09039238316'));
    });

    document.getElementById('wa-draft-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const s = (document.getElementById('wa-subject')?.value || '').trim();
        const b = (document.getElementById('wa-body')?.value || '').trim();
        const isFa = currentLang === 'fa';
        const lines = isFa
            ? ['سلام محمدحسین عزیز،', s ? `موضوع: ${s}` : '', b]
            : ['Hi MohamadHosein,', s ? `Subject: ${s}` : '', b];
        const url = `https://wa.me/989039238316?text=${encodeURIComponent(lines.filter(Boolean).join('\n'))}`;
        window.open(url, '_blank', 'noopener,noreferrer');
        showToast(i18n[currentLang].toast_wa);
    });
}

function initScrollSpy() {
    const sections = Array.from(document.querySelectorAll('[data-spirit-section]'));
    if (!sections.length) return;

    const pickActive = () => {
        const focusY = window.innerHeight * 0.36;
        let winner = sections[0];
        let bestDist = Infinity;
        for (const sec of sections) {
            const r = sec.getBoundingClientRect();
            const contains = r.top <= focusY && r.bottom >= focusY;
            if (contains) {
                winner = sec;
                break;
            }
            const dist = Math.min(Math.abs(r.top - focusY), Math.abs(r.bottom - focusY));
            if (dist < bestDist) {
                bestDist = dist;
                winner = sec;
            }
        }
        const key = winner.getAttribute('data-spirit-section');
        if (key && document.body.getAttribute('data-active-section') !== key) {
            document.body.setAttribute('data-active-section', key);
            companion?.setActiveSection(key);
        }
    };

    window.addEventListener('scroll', pickActive, { passive: true });
    pickActive();
}

document.addEventListener('DOMContentLoaded', () => {
    applyLang(currentLang);
    initFilters();
    initLightbox();
    initContactHelpers();

    document.getElementById('lang-toggle')?.addEventListener('click', () => {
        const next = currentLang === 'fa' ? 'en' : 'fa';
        localStorage.setItem('portfolio_lang', next);
        applyLang(next);
    });

    initScrollSpy();

    // Defer Three.js + GLB load until right after first paint for instant load speed
    const boot3D = () => {
        import('./companion-3d.js?v=2026.3')
            .then(({ FrostedSpiritCompanion }) => {
                companion = new FrostedSpiritCompanion({
                    canvasId: 'spirit-canvas',
                    layerId: 'spirit-layer',
                    hotspotId: 'spirit-hotspot',
                    bubbleId: 'spirit-bubble',
                    getLang: () => currentLang
                });
                const active = document.body.getAttribute('data-active-section');
                if (active) companion.setActiveSection(active);
            })
            .catch(() => {
                document.getElementById('spirit-layer')?.classList.add('is-fallback');
            });
    };

    requestAnimationFrame(() => {
        if ('requestIdleCallback' in window) {
            requestIdleCallback(boot3D, { timeout: 350 });
        } else {
            setTimeout(boot3D, 80);
        }
    });
});
