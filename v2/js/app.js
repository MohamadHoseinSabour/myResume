/* ==========================================================================
   V2 APP CONTROLLER (v3)
   - Bilingual FA/EN dictionary with Freelancer.com & US Federal C# project
   - Interactive chip-based Project Brief Builder with live preview + WhatsApp/Telegram actions
   - Scroll progress bar + section spy feeding zero-jitter 3D companion
   - Deferred Three.js dynamic import for instant first paint
   ========================================================================== */

const i18n = {
    fa: {
        brand_name: 'محمدحسین صبور',
        nav_work: 'نمونه‌کارها',
        nav_services: 'خدمات',
        nav_exp: 'سوابق',
        nav_faq: 'سوالات',
        nav_contact_cta: 'شروع گفتگو',

        hero_status: 'رزومه شخصی · همکاری با یک تیم حرفه‌ای برنامه‌نویسی',
        hero_title: 'ایده‌های کسب‌وکار را به محصولات دیجیتال واقعی، سریع و ماندگار تبدیل می‌کنیم.',
        hero_lead: 'من محمدحسین صبور هستم؛ برنامه‌نویس، طراح رابط کاربری و عضو یک تیم حرفه‌ای نرم‌افزار. از وب‌سایت و فروشگاه اختصاصی تا ابزارهای هوش مصنوعی، نرم‌افزار ویندوز و تدوین ویدیو برای رشد کسب‌وکارها.',
        hero_cta_work: 'دیدن نمونه‌کارها',
        hero_cta_wa: 'پیام در واتساپ',
        spirit_hint: 'همراه یخی بالا با اسکرول در صفحه حرکت می‌کند؛ رویش بزنید.',

        proof_1_num: '+۳ سال',
        proof_1_lbl: 'تجربه طراحی وب و گرافیک',
        proof_2_num: '۸ پروژه',
        proof_2_lbl: 'فروشگاهی، اختصاصی و هوش مصنوعی',
        proof_3_num: '۱ سال',
        proof_3_lbl: 'فریلنس دلاری در Freelancer.com',

        work_title: 'نمونه‌کارهای منتخب',
        work_desc: 'فروشگاه‌های اینترنتی، پلتفرم‌های اختصاصی و پروژه‌های واقعی. روی هر تصویر بزنید تا نمای کامل صفحه باز شود.',
        filter_all: 'همه',
        filter_shop: 'فروشگاهی',
        filter_custom: 'اختصاصی',
        filter_prelaunch: 'دمو و پیش‌لانچ',

        status_live: 'پروژه فعال',
        status_demo: 'نسخه دمو',
        status_offline: 'آفلاین · پیش‌لانچ',
        shot_zoom: 'بزرگ‌نمایی',
        shot_zoom_full: 'لمس برای دیدن تمام صفحه',
        cta_view_live: 'باز کردن سایت',
        cta_view_demo: 'باز کردن نسخه دمو',
        cta_view_docs: 'مشاهده مستندات',
        cta_full_image: 'دیدن کل صفحه',

        w_bakhtiari_meta: 'طراحی و قالب اختصاصی · کدنویسی‌شده از صفر',
        w_bakhtiari_title: 'بختیاری کالا',
        w_bakhtiari_desc: 'طراحی و پیاده‌سازی کامل فروشگاه لوازم خانگی با قالب اختصاصی کدنویسی‌شده از صفر (بدون قالب آماده). پروژه کامل شده و فعلاً در مرحله دمو پیش از لانچ رسمی است.',

        w_pousta_meta: 'طراحی و قالب اختصاصی · فروشگاه و AI',
        w_pousta_title: 'پوستا',
        w_pousta_desc: 'فروشگاه مراقبت پوستی کلینیک زیبایی با طراحی و قالب اختصاصی از صفر، چت هوشمند، تولید خودکار محتوا و اتصال به ترب، ایمالز و باسلام. فعلاً آفلاین و بدون لینک عمومی است.',

        w_gvest_meta: 'پلتفرم طلای آب‌شده · طراحی UI و المنتور',
        w_gvest_title: 'جی وست (Gvest Gold)',
        w_gvest_desc: 'همکاری به‌عنوان عضو تیم در طراحی رابط کاربری و زبان بصری، به‌همراه بخشی از پیاده‌سازی صفحات در وردپرس با المنتور؛ با تمرکز بر خوانایی قیمت‌ها و حس اعتماد.',

        w_hosseiny_meta: 'فروشگاه لوازم خانگی و اقساطی',
        w_hosseiny_title: 'حسینی کالا',
        w_hosseiny_desc: 'طراحی چیدمان بصری، بنرهای تبلیغاتی و بهینه‌سازی مسیر خرید کاربر در فروشگاه فروش اقساطی لوازم خانگی و محصولات الکترونیکی.',

        w_nakhl_meta: 'فروشگاه گیمینگ · طراحی گرافیک وب',
        w_nakhl_title: 'نخل مارکت',
        w_nakhl_desc: 'همکاری در تیم طراحی یکی از فروشگاه‌های مرجع کنسول، بازی و تجهیزات گیمینگ؛ خلق المان‌های بصری، بنرها و یکپارچگی صفحات پرمخاطب.',

        pousta_status: 'آفلاین · پیش‌لانچ · فقط تصویر',
        pousta_title: 'پوستا: فروشگاه اختصاصی یک کلینیک زیبایی',
        pousta_desc: 'فروشگاه کامل لوازم مراقبت پوستی برای کلینیک زیبایی یک خانم دکتر که هم طراحی و هم قالب آن کاملاً اختصاصی و با کدنویسی از صفر توسط تیم ما ساخته شده است. پروژه فعلاً آفلاین است و لینک عمومی ندارد.',
        pousta_f1: 'قالب اختصاصی وردپرس و ووکامرس از صفر برای کلینیک زیبایی',
        pousta_f2: 'چت پشتیبان آنلاین هوشمند مصنوعی برای راهنمایی خریداران',
        pousta_f3: 'تولید خودکار محتوا و معرفی محصول با هوش مصنوعی',
        pousta_f4: 'اتصال مستقیم به ترب، ایمالز و باسلام',
        pousta_cta_img: 'مشاهده تصویر کامل صفحه',

        feat_section_title: 'تجربه بین‌المللی و پروژه شاخص',
        feat_section_desc: 'یک سال فعالیت پیوسته در Freelancer.com روی چندین اکانت: تحویل چندین سایت، چند نرم‌افزار تحت ویندوز و تعداد زیادی ویدیوی تدوین‌شده و موشن‌گرافی.',
        feat_tag_1: 'Freelancer.com',
        feat_tag_2: 'وب · ویندوز · ویدیو · C#',
        feat_tag_3: 'سال جاری',
        feat_title: 'نمونه شاخص: سامانه رأی‌گیری صوتی نابینایان (دولت فدرال آمریکا)',
        feat_desc: 'در کنار ده‌ها پروژه وب، نرم‌افزار ویندوز و تدوین ویدیو، یکی از برجسته‌ترین کارهای امسال من رفع باگ و تحویل یک نرم‌افزار سی‌شارپ (C#) مرتبط با دولت فدرال آمریکا بود که با راهنمای صوتی و فقط دو کلیک موس به رأی‌دهندگان نابینا کمک می‌کرد رأی خود را مستقل ثبت کنند.',
        feat_s1_n: 'چندین سایت',
        feat_s1_l: 'طراحی، توسعه و رفع باگ',
        feat_s2_n: 'ویندوز و C#',
        feat_s2_l: 'شامل پروژه رأی‌دهی ۲ کلیکی',
        feat_s3_n: 'ویدیو و موشن',
        feat_s3_l: 'تدوین ده‌ها پروژه دلاری',

        ai_title: 'افزونه‌های هوش مصنوعی و پروژه‌های وب',
        ai_desc: 'ابزارهایی که برای پاسخ‌گویی سریع‌تر، تولید محتوای سئو و کاهش کار تکراری در سایت‌های وردپرسی ساخته شده‌اند.',
        w_chat_meta: 'افزونه وردپرس و هوش مصنوعی · فعال',
        w_chat_title: 'چت‌نگار',
        w_chat_desc: 'طراحی لندینگ‌پیج و توسعه افزونه چت‌بات هوشمند وردپرس برای پاسخ‌گویی خودکار ۲۴ ساعته و راهنمایی خریداران.',
        w_maghale_meta: 'افزونه تولید محتوای AI · فعال',
        w_maghale_title: 'مقاله‌نگار',
        w_maghale_desc: 'ساخت افزونه تولید خودکار مقالات سئو‌شده، متا دسکریپشن و توضیحات محصول در وردپرس همراه با صفحه معرفی اختصاصی.',
        w_resume_meta: 'پورتفولیو دوزبانه · طراحی اختصاصی',
        w_resume_title: 'پورتفولیوی تعاملی شخصی',
        w_resume_desc: 'طراحی فرانت‌اند دوزبانه با چیدمان Bento، انیمیشن‌های اسکرول و پیش‌نمایش تمام‌صفحه نمونه‌کارها.',

        srv_title: 'چه کمکی می‌توانم به کسب‌وکار شما بکنم؟',
        srv_desc: 'تمرکز من فقط روی ظاهر زیبا نیست؛ خروجی باید روی گوشی سریع، خوانا و برای کاربر کاملاً روشن باشد.',
        srv_1_t: 'فروشگاه اینترنتی اختصاصی و وردپرسی',
        srv_1_d: 'از قالب کدنویسی‌شده از صفر تا ووکامرس حرفه‌ای با دسته‌بندی شفاف و اتصال به ترب، ایمالز و باسلام.',
        srv_2_t: 'طراحی رابط کاربری موبایل‌فرست (UI/UX)',
        srv_2_d: 'طراحی در فیگما و پیاده‌سازی تمیز و سریع برای نمایشگرهای موبایل و دسکتاپ.',
        srv_3_t: 'ابزارهای AI و رفع باگ نرم‌افزاری',
        srv_3_d: 'چت پشتیبان هوشمند، تولید خودکار محتوا و دیباگ نرم‌افزارهای وب و C#.',
        srv_4_t: 'ادیت ویدیو، موشن‌گرافی و گرافیک وب',
        srv_4_d: 'تولید بنرهای فروشگاهی، هویت بصری هماهنگ و تیزرهای تبلیغاتی با استاندارد بین‌المللی.',

        proc_title: 'روند همکاری در ۴ گام شفاف',
        proc_desc: 'از اولین پیام تا تحویل نهایی دقیقاً می‌دانید پروژه در چه مرحله‌ای است.',
        proc_1_t: 'گفتگوی کوتاه و نیازسنجی',
        proc_1_d: 'هدف، مخاطب، محدودیت‌ها و اولویت‌های پروژه را در یک گفتگوی سریع مشخص می‌کنیم.',
        proc_2_t: 'ساختار و تایید نمای موبایل',
        proc_2_d: 'پیش از پیاده‌سازی نهایی، چیدمان و حس بصری روی گوشی بررسی و تایید می‌شود.',
        proc_3_t: 'پیاده‌سازی، بهینه‌سازی و تست',
        proc_3_d: 'کدنویسی استاندارد، سبک‌سازی تصاویر و بررسی دقیق روی موبایل و دسکتاپ.',
        proc_4_t: 'تحویل منظم و پشتیبانی',
        proc_4_d: 'تحویل نهایی همراه با راهنما، رفع باگ‌های مرتبط و امکان توسعه در مراحل بعدی.',

        exp_title: 'سوابق کاری و تحصیلات',
        exp1_date: '۱۴۰۴ تا اکنون',
        exp1_title: 'فریلنسر بین‌المللی در Freelancer.com — برنامه‌نویس، ادیتور و موشن‌گرافیست',
        exp1_sub: 'یک سال پروژه‌های دلاری با چند اکانت: چندین وب‌سایت، چند برنامه تحت ویندوز، تدوین ویدیو و رفع باگ پروژه C# دولت فدرال آمریکا',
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
        faq_1_a: 'کافی است با دکمه‌های بخش پایین نوع پروژه و وضعیت فعلی را انتخاب کنید و در یک خط توضیح دهید چه هدفی دارید یا اگر لینک دارید بفرستید.',
        faq_2_q: 'آیا پروژه‌ها به‌صورت دورکاری انجام می‌شوند؟',
        faq_2_a: 'بله. من در اهواز هستم و با تیم‌ها و کارفرماهای سراسر ایران و خارج از کشور به‌صورت دورکاری همکاری می‌کنم.',
        faq_3_q: 'قالب اختصاصی می‌سازید یا با المنتور کار می‌کنید؟',
        faq_3_a: 'بسته به نیاز و بودجه پروژه، هم قالب اختصاصی کدنویسی‌شده از صفر (مثل پوستا و بختیاری کالا) و هم پیاده‌سازی تمیز با وردپرس و المنتور انجام می‌شود.',
        faq_4_q: 'پروژه‌های بین‌المللی و دلاری هم می‌پذیرید؟',
        faq_4_a: 'بله. در یک سال گذشته در Freelancer.com هم در برنامه‌نویسی (از جمله سی‌شارپ و وب) و هم در ادیت و موشن‌گرافی با کارفرماهای بین‌المللی کار کرده‌ام.',
        faq_5_q: 'چرا برای فروشگاه «پوستا» لینک سایت نگذاشته‌اید؟',
        faq_5_a: 'پوستا فعلاً در محیط آفلاین و پیش از لانچ عمومی است؛ به همین دلیل فقط پیش‌نمایش تصویری باکیفیت آن قرار داده شده تا بعد از راه‌اندازی رسمی لینک فعال شود.',
        faq_6_q: 'بعد از تحویل پروژه پشتیبانی هم دارید؟',
        faq_6_a: 'بله. پس از تحویل، رفع باگ‌های مرتبط و راهنمای کار با پنل انجام می‌شود و برای توسعه یا تغییرات بعدی هم در کنار تیم شما می‌مانم.',

        contact_title: 'آماده گفتگو درباره پروژه بعدی شما هستم',
        contact_desc: 'سریع‌ترین راه ارتباط واتساپ، تلگرام یا تماس مستقیم است. می‌توانید همین‌جا نوع پروژه را انتخاب کنید تا متن پیام آماده شود.',
        lbl_wa: 'واتساپ',
        lbl_tg: 'تلگرام',
        lbl_phone: 'تماس مستقیم',
        lbl_email: 'ایمیل',
        btn_copy_phone: 'کپی شماره تماس',

        draft_type_lbl: 'نوع پروژه را انتخاب کنید:',
        chip_shop: 'فروشگاه اینترنتی',
        chip_ui: 'طراحی UI/UX',
        chip_ai: 'ابزار AI / وردپرس',
        chip_dev: 'برنامه‌نویسی / باگ',
        chip_motion: 'موشن و ادیت',
        draft_stage_lbl: 'وضعیت فعلی:',
        stage_new: 'شروع از صفر',
        stage_redesign: 'بازطراحی سایت فعلی',
        stage_fix: 'رفع باگ / توسعه',
        draft_label: 'توضیح کوتاه یا لینک (اختیاری)',
        draft_body_ph: 'مثلاً لینک سایت فعلی، زمان‌بندی یا جزئیات کوتاه...',
        draft_btn: 'ارسال این پیام در واتساپ',
        draft_copy_btn: 'کپی متن برای تلگرام',

        footer_copy: '© ۲۰۲۶ محمدحسین صبور — اهواز، ایران (دورکاری)',
        footer_top: 'بازگشت به بالا',
        footer_archive: 'آرشیو قبلی',
        dock_wa: 'واتساپ',
        dock_tg: 'تلگرام',
        dock_call: 'تماس',

        toast_copied: 'شماره ۰۹۰۳۹۲۳۸۳۱۶ کپی شد.',
        toast_draft_copied: 'متن پیام کپی شد؛ در تلگرام ارسال کنید.',
        toast_wa: 'پیام در واتساپ باز شد.'
    },
    en: {
        brand_name: 'MohamadHosein Sabour',
        nav_work: 'Work',
        nav_services: 'Services',
        nav_exp: 'Experience',
        nav_faq: 'FAQ',
        nav_contact_cta: 'Let’s talk',

        hero_status: 'Personal portfolio · Part of a dedicated dev team',
        hero_title: 'We turn business ideas into fast, reliable digital products built to last.',
        hero_lead: 'I’m MohamadHosein Sabour — a developer, UI designer, and member of a professional software team helping businesses grow through custom websites, AI tools, Windows apps, and video production.',
        hero_cta_work: 'See selected work',
        hero_cta_wa: 'Message on WhatsApp',
        spirit_hint: 'The frosted 3D companion glides with your scroll — tap it.',

        proof_1_num: '3+ years',
        proof_1_lbl: 'Web design & visual craft',
        proof_2_num: '8 works',
        proof_2_lbl: 'Stores, custom builds & AI tools',
        proof_3_num: '1 year',
        proof_3_lbl: 'USD freelancing on Freelancer.com',

        work_title: 'Selected work',
        work_desc: 'Online stores, custom builds, and real client platforms. Tap any preview to inspect the full page.',
        filter_all: 'All',
        filter_shop: 'E-Commerce',
        filter_custom: 'Custom',
        filter_prelaunch: 'Demo & Offline',

        status_live: 'Live',
        status_demo: 'Demo build',
        status_offline: 'Offline · Pre-launch',
        shot_zoom: 'Zoom',
        shot_zoom_full: 'Tap for full page',
        cta_view_live: 'Open live site',
        cta_view_demo: 'Open demo',
        cta_view_docs: 'Open docs',
        cta_full_image: 'Full preview',

        w_bakhtiari_meta: 'Custom design & theme · Coded from scratch',
        w_bakhtiari_title: 'Bakhtiari Kala',
        w_bakhtiari_desc: 'Full custom design and theme coded from scratch (no ready-made template) for a home appliances store. Complete and currently running in demo stage ahead of launch.',

        w_pousta_meta: 'Custom design & theme · Store & AI',
        w_pousta_title: 'Poosta',
        w_pousta_desc: 'Skincare store for a beauty clinic with custom design and theme coded from scratch, AI support chat, automated AI content, and Torob/Emalls/Basalam integrations. Currently offline (image preview only).',

        w_gvest_meta: 'Melted Gold Platform · UI & Elementor',
        w_gvest_title: 'Gvest Gold',
        w_gvest_desc: 'Worked as part of the team on UI design, visual language, and partial WordPress/Elementor implementation — prioritizing legible pricing and calm buyer trust.',

        w_hosseiny_meta: 'Appliances & Installment Store',
        w_hosseiny_title: 'Hosseiny Kala',
        w_hosseiny_desc: 'Visual layout, promotional banners, and purchase journey improvements for an installment-based home appliances storefront.',

        w_nakhl_meta: 'Gaming Store · Web Graphic Design',
        w_nakhl_title: 'Nakhl Market',
        w_nakhl_desc: 'Collaborated with the design team of a major gaming console and accessories store to craft visual assets, banners, and cohesive high-traffic pages.',

        pousta_status: 'Offline · Pre-launch · Image only',
        pousta_title: 'Poosta: Custom store for a beauty clinic',
        pousta_desc: 'A complete skincare store for a doctor-led beauty clinic — both design and theme custom-coded from scratch by our team. Currently offline ahead of launch (image preview only).',
        pousta_f1: 'Custom WordPress & WooCommerce theme built from scratch',
        pousta_f2: 'AI online support chat assistant to guide shoppers',
        pousta_f3: 'Automated AI content & product description generator',
        pousta_f4: 'Direct integrations with Torob, Emalls, and Basalam',
        pousta_cta_img: 'Open full-page preview',

        feat_section_title: 'Global freelancing & standout project',
        feat_section_desc: 'One continuous year on Freelancer.com across multiple accounts: delivering several websites, Windows desktop apps, and numerous edited videos and motion graphics.',
        feat_tag_1: 'Freelancer.com',
        feat_tag_2: 'Web · Windows · Video · C#',
        feat_tag_3: 'This year',
        feat_title: 'Highlight: Voice-guided blind-voter app (U.S. federal project)',
        feat_desc: 'Alongside numerous websites, Windows applications, and video edits, one standout highlight this year was debugging and delivering a C# software project tied to a U.S. federal initiative — helping blind voters cast ballots independently via voice prompts and just two mouse clicks.',
        feat_s1_n: 'Websites',
        feat_s1_l: 'Multiple builds & fixes',
        feat_s2_n: 'Windows & C#',
        feat_s2_l: 'Includes 2-click voting app',
        feat_s3_n: 'Video & Motion',
        feat_s3_l: 'Dozens of edited deliveries',

        ai_title: 'AI plugins & web builds',
        ai_desc: 'WordPress tools created to answer customer questions faster, draft SEO content, and remove repetitive manual work.',
        w_chat_meta: 'WordPress AI Plugin · Live',
        w_chat_title: 'ChatNegar',
        w_chat_desc: 'Landing page and AI chatbot plugin for WordPress delivering automated 24/7 customer replies and shopping guidance.',
        w_maghale_meta: 'AI Content Plugin · Live',
        w_maghale_title: 'MaghaleNegar',
        w_maghale_desc: 'Automated SEO article, meta description, and product copy generator for WordPress paired with its custom landing site.',
        w_resume_meta: 'Bilingual Portfolio · Custom UI',
        w_resume_title: 'Interactive Personal Portfolio',
        w_resume_desc: 'Bilingual front-end build featuring Bento layout, scroll animations, and full-page project preview lightbox.',

        srv_title: 'How I can help your business',
        srv_desc: 'Design should be more than polished — pages need to read effortlessly on phones and drive clear action.',
        srv_1_t: 'Custom & WordPress Online Stores',
        srv_1_d: 'From custom-coded themes to WooCommerce stores connected to Torob, Emalls, and Basalam.',
        srv_2_t: 'Mobile-first UI/UX Design',
        srv_2_d: 'Figma layouts turned into fast, legible screens built for mobile and desktop.',
        srv_3_t: 'AI Tools & Software Debugging',
        srv_3_d: 'Smart support chats, automated content tools, and web / C# bug fixing.',
        srv_4_t: 'Video Editing, Motion & Web Graphics',
        srv_4_d: 'Cohesive store banners, visual identity, and promotional edits to international standards.',

        proc_title: 'How we work in 4 clear steps',
        proc_desc: 'Clear expectations from the first message to final handover.',
        proc_1_t: 'Short brief & alignment',
        proc_1_d: 'We align on goals, audience, constraints, and priorities in one quick conversation.',
        proc_2_t: 'Mobile layout & visual check',
        proc_2_d: 'We approve structure and visual feel on phone viewports before final build.',
        proc_3_t: 'Clean build & device QA',
        proc_3_d: 'Standard code, optimized images, and real testing across phones and desktops.',
        proc_4_t: 'Handover & support',
        proc_4_d: 'Organized delivery with usage guidance, bug fixes, and optional follow-up work.',

        exp_title: 'Experience & Education',
        exp1_date: '2025 – Present',
        exp1_title: 'International Freelancer on Freelancer.com — Developer, Editor & Motion Designer',
        exp1_sub: '1 year of monetized USD contracts across multiple accounts: websites, Windows apps, video editing, and debugging a C# U.S. federal blind-voter app',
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
        faq_1_a: 'Pick your project type and stage below, then add one short line about your goal or current link.',
        faq_2_q: 'Do you work remotely?',
        faq_2_a: 'Yes. I’m based in Ahvaz and work remotely with teams and founders across Iran and internationally.',
        faq_3_q: 'Do you build custom themes or Elementor sites?',
        faq_3_a: 'Both — depending on budget and needs, from custom themes coded from scratch (like Poosta and Bakhtiari Kala) to clean WordPress/Elementor builds.',
        faq_4_q: 'Do you take international USD contracts?',
        faq_4_a: 'Yes. Over the past year on Freelancer.com I worked on coding (including C# and web) plus video editing and motion graphics for international clients.',
        faq_5_q: 'Why is there no link for Poosta?',
        faq_5_a: 'Poosta is still offline ahead of public launch, so only full-page image previews are displayed for now.',
        faq_6_q: 'Do you provide post-delivery support?',
        faq_6_a: 'Yes. Delivery includes bug fixes, handover guidance, and optional ongoing collaboration.',

        contact_title: 'Ready to talk about your next project?',
        contact_desc: 'The fastest way to reach me is WhatsApp, Telegram, or a quick call. Select your project options below to build a ready-to-send note.',
        lbl_wa: 'WhatsApp',
        lbl_tg: 'Telegram',
        lbl_phone: 'Direct Call',
        lbl_email: 'Email',
        btn_copy_phone: 'Copy phone number',

        draft_type_lbl: 'Choose project type:',
        chip_shop: 'Online Store',
        chip_ui: 'UI/UX Design',
        chip_ai: 'AI Tool / WP Plugin',
        chip_dev: 'Development / Bug Fix',
        chip_motion: 'Video & Motion',
        draft_stage_lbl: 'Current stage:',
        stage_new: 'Starting fresh',
        stage_redesign: 'Redesign existing site',
        stage_fix: 'Bug fix / upgrade',
        draft_label: 'Short note or link (optional)',
        draft_body_ph: 'Current site link, timeline, or quick note...',
        draft_btn: 'Send this draft on WhatsApp',
        draft_copy_btn: 'Copy draft for Telegram',

        footer_copy: '© 2026 MohamadHosein Sabour — Ahvaz, Iran (Remote)',
        footer_top: 'Back to top',
        footer_archive: 'Previous archive',
        dock_wa: 'WhatsApp',
        dock_tg: 'Telegram',
        dock_call: 'Call',

        toast_copied: 'Copied 09039238316 to clipboard.',
        toast_draft_copied: 'Draft copied — paste it in Telegram.',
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
        ? 'محمدحسین صبور | طراحی و توسعه وب و فروشگاه اینترنتی'
        : 'MohamadHosein Sabour | Web & E-Commerce Developer';

    const dict = i18n[currentLang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const k = el.getAttribute('data-i18n');
        if (dict[k]) el.textContent = dict[k];
    });

    const body = document.getElementById('wa-body');
    if (body) body.placeholder = dict.draft_body_ph;

    updateDraftPreview();
    if (companion) {
        companion.measureSections();
        companion.updateTargetPose();
    }
}

function showToast(text) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-open'), 2600);
}

function buildDraftText() {
    const isFa = currentLang === 'fa';
    const typeEl = document.querySelector('#type-chips .choice-chip.is-selected');
    const stageEl = document.querySelector('#stage-chips .choice-chip.is-selected');
    const typeVal = typeEl?.getAttribute(isFa ? 'data-val-fa' : 'data-val-en') || '';
    const stageVal = stageEl?.getAttribute(isFa ? 'data-val-fa' : 'data-val-en') || '';
    const note = (document.getElementById('wa-body')?.value || '').trim();

    if (isFa) {
        return [
            'سلام محمدحسین عزیز،',
            typeVal ? `نوع پروژه: ${typeVal}` : '',
            stageVal ? `وضعیت: ${stageVal}` : '',
            note ? `توضیح: ${note}` : ''
        ].filter(Boolean).join('\n');
    }
    return [
        'Hi MohamadHosein,',
        typeVal ? `Project: ${typeVal}` : '',
        stageVal ? `Stage: ${stageVal}` : '',
        note ? `Note: ${note}` : ''
    ].filter(Boolean).join('\n');
}

function updateDraftPreview() {
    const preview = document.getElementById('draft-preview');
    if (preview) preview.textContent = buildDraftText();
}

function initInteractiveBrief() {
    ['type-chips', 'stage-chips'].forEach((groupId) => {
        const group = document.getElementById(groupId);
        if (!group) return;
        group.addEventListener('click', (e) => {
            const btn = e.target.closest('.choice-chip');
            if (!btn) return;
            group.querySelectorAll('.choice-chip').forEach((b) => b.classList.remove('is-selected'));
            btn.classList.add('is-selected');
            updateDraftPreview();
        });
    });

    document.getElementById('wa-body')?.addEventListener('input', updateDraftPreview);

    document.getElementById('copy-phone-btn')?.addEventListener('click', () => {
        navigator.clipboard?.writeText('09039238316').then(() => {
            showToast(i18n[currentLang].toast_copied);
        }).catch(() => showToast('09039238316'));
    });

    document.getElementById('copy-draft-btn')?.addEventListener('click', () => {
        const text = buildDraftText();
        navigator.clipboard?.writeText(text).then(() => {
            showToast(i18n[currentLang].toast_draft_copied);
        }).catch(() => showToast(text));
    });

    document.getElementById('wa-draft-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const url = `https://wa.me/989039238316?text=${encodeURIComponent(buildDraftText())}`;
        window.open(url, '_blank', 'noopener,noreferrer');
        showToast(i18n[currentLang].toast_wa);
    });

    updateDraftPreview();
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
            companion?.measureSections();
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

function syncIslandRing() {
    const svg = document.getElementById('island-progress');
    const rect = document.getElementById('island-progress-rect');
    const inner = document.querySelector('.topbar-inner');
    if (!svg || !rect || !inner) return;
    const w = inner.offsetWidth + 2;
    const h = inner.offsetHeight + 2;
    const r = Math.max(10, h / 2 - 1);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    rect.setAttribute('x', '1.1');
    rect.setAttribute('y', '1.1');
    rect.setAttribute('width', String(Math.max(1, w - 2.2)));
    rect.setAttribute('height', String(Math.max(1, h - 2.2)));
    rect.setAttribute('rx', String(r));
    rect.setAttribute('ry', String(r));
}

function initScrollSpy() {
    const sections = Array.from(document.querySelectorAll('[data-spirit-section]'));
    const ringRect = document.getElementById('island-progress-rect');
    if (!sections.length) return;

    syncIslandRing();
    window.addEventListener('resize', syncIslandRing, { passive: true });

    let spyTimer = null;
    const onScroll = () => {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.max(0, Math.min(100, (window.scrollY / docH) * 100));
        if (ringRect) {
            ringRect.style.strokeDashoffset = String(100 - pct);
        }

        // Debounce section switch slightly so rapid mobile scrolling never flickers lanes!
        clearTimeout(spyTimer);
        spyTimer = setTimeout(() => {
            const focusY = window.innerHeight * 0.36;
            let winner = sections[0];
            let bestDist = Infinity;
            for (const sec of sections) {
                const r = sec.getBoundingClientRect();
                if (r.top <= focusY && r.bottom >= focusY) {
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
        }, 120);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

document.addEventListener('DOMContentLoaded', () => {
    applyLang(currentLang);
    initFilters();
    initLightbox();
    initInteractiveBrief();
    initScrollSpy();

    document.getElementById('lang-toggle')?.addEventListener('click', () => {
        const next = currentLang === 'fa' ? 'en' : 'fa';
        localStorage.setItem('portfolio_lang', next);
        applyLang(next);
    });

    // Defer Three.js + GLB load until right after first paint for instant load speed
    const boot3D = () => {
        import('./companion-3d.js?v=2026.10')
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
