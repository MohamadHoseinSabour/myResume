/* ==========================================================================
   ARCHITECTURE DIAGRAMS (Inline Accessible SVGs)
   Built strictly from verified repository architecture & README flows.
   ========================================================================== */

export function renderDiagram(id, lang = 'fa') {
    const isFa = lang === 'fa';
    switch (id) {
        case 'phaseherd':
            return phaseHerdDiagram(isFa);
        case 'a11y-voting':
            return a11yVotingDiagram(isFa);
        case 'scu':
            return scuDiagram(isFa);
        case 'clubcore':
            return clubCoreDiagram(isFa);
        case 'ptcoach':
            return ptCoachDiagram(isFa);
        default:
            return '';
    }
}

function a11yVotingDiagram(isFa) {
    const title = isFa
        ? 'جریان کاری دسترس‌پذیری نرم‌افزار رأی‌گیری صوتی C#'
        : 'C# Voice-Guided Accessible Voting Workflow Diagram';
    return `
    <svg class="arch-svg" viewBox="0 0 680 250" role="img" aria-label="${title}" dir="ltr" style="direction:ltr;unicode-bidi:isolate">
      <defs>
        <marker id="av-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#0F5BB5"/>
        </marker>
      </defs>
      <rect x="4" y="4" width="672" height="242" rx="18" fill="#F6FAFE" stroke="#D1E1F2" stroke-width="1.2"/>
      <text x="24" y="30" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0F5BB5">C# WINDOWS ACCESSIBILITY · 2-CLICK VOICE FLOW (CONCEPTUAL)</text>

      <rect x="26" y="68" width="136" height="84" rx="14" fill="#FFFFFF" stroke="#B7CAE0" stroke-width="1.3"/>
      <text x="94" y="102" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0F1B26">Audio Prompt</text>
      <text x="94" y="121" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.6" fill="#4A6075">Reads ballot option</text>
      <text x="94" y="136" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.2" fill="#5C7084">clearly to voter</text>
      <line x1="162" y1="110" x2="188" y2="110" stroke="#0F5BB5" stroke-width="1.6" marker-end="url(#av-arrow)"/>

      <rect x="192" y="68" width="136" height="84" rx="14" fill="#E8F2FC" stroke="#0F5BB5" stroke-width="1.6"/>
      <text x="260" y="102" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0B478F">Click 1 · Cycle</text>
      <text x="260" y="121" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.6" fill="#1F4E85">Moves selection</text>
      <text x="260" y="136" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.2" fill="#1F4E85">with voice sync</text>
      <line x1="328" y1="110" x2="354" y2="110" stroke="#0F5BB5" stroke-width="1.6" marker-end="url(#av-arrow)"/>

      <rect x="358" y="68" width="136" height="84" rx="14" fill="#FFFFFF" stroke="#0E6655" stroke-width="1.4"/>
      <text x="426" y="102" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0E6655">Click 2 · Confirm</text>
      <text x="426" y="121" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.6" fill="#3D6B62">Audio readback</text>
      <text x="426" y="136" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.2" fill="#3D6B62">before commit</text>
      <line x1="494" y1="110" x2="520" y2="110" stroke="#0F5BB5" stroke-width="1.6" marker-end="url(#av-arrow)"/>

      <rect x="524" y="68" width="130" height="84" rx="14" fill="#0F1B26"/>
      <text x="589" y="102" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#FFFFFF">Ballot Saved</text>
      <text x="589" y="121" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.6" fill="#9CC7F5">State stabilized</text>
      <text x="589" y="136" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.2" fill="#9CC7F5">no double-submit</text>

      <rect x="26" y="176" width="628" height="44" rx="12" fill="#FEF4DF" stroke="#E8CE98"/>
      <text x="340" y="202" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.8" font-weight="600" fill="#7C4D00">Freelance Debugging &amp; Delivery Scope · Conceptual flow only (no confidential code or UI shown)</text>
    </svg>`;
}

function phaseHerdDiagram(isFa) {
    const title = isFa
        ? 'معماری چرخه اجرای چندایجنتی PhaseHerd'
        : 'PhaseHerd Multi-Agent Orchestration Architecture';
    const labels = isFa
        ? {
            intro: 'INTRO · Tech Lead',
            introSub: 'request.json',
            ctrl: 'Deterministic Controller',
            ctrlSub: 'SQLite WAL · Quota & Locks',
            plan: 'ROADMAP & PLAN',
            planSub: 'DAG + File Scope',
            work: 'WORK · Worktrees',
            workSub: '1–6 Parallel Workers',
            review: 'REVIEW GATE',
            reviewSub: 'Exact SHA + Diff Slices',
            verify: 'PHASE_VERIFY',
            verifySub: 'Checks · Tag · Backup',
            retry: 'Deterministic 1st Retry / Supervisor'
        }
        : {
            intro: 'INTRO · Tech Lead',
            introSub: 'request.json',
            ctrl: 'Deterministic Controller',
            ctrlSub: 'SQLite WAL · Quota & Locks',
            plan: 'ROADMAP & PLAN',
            planSub: 'DAG + File Scope',
            work: 'WORK · Worktrees',
            workSub: '1–6 Parallel Workers',
            review: 'REVIEW GATE',
            reviewSub: 'Exact SHA + Diff Slices',
            verify: 'PHASE_VERIFY',
            verifySub: 'Checks · Tag · Backup',
            retry: 'Deterministic 1st Retry / Supervisor'
        };

    return `
    <svg class="arch-svg" viewBox="0 0 680 310" role="img" aria-label="${title}" dir="ltr" style="direction:ltr;unicode-bidi:isolate">
      <defs>
        <marker id="ph-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#0F5BB5"/>
        </marker>
        <marker id="ph-arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#647B92"/>
        </marker>
      </defs>
      <!-- Subtle blueprint frame -->
      <rect x="4" y="4" width="672" height="302" rx="12" fill="#F8FBFE" stroke="#D5E2EF" stroke-width="1"/>
      <text x="20" y="26" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0F5BB5">PHASEHERD · NODE.JS 24+ · ZERO EXTERNAL DEPS</text>

      <!-- Row 1: INTRO -> CONTROLLER -> PLAN -->
      <g>
        <rect x="24" y="54" width="168" height="62" rx="8" fill="#FFFFFF" stroke="#B7CAE0" stroke-width="1.2"/>
        <text x="108" y="80" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11.5" font-weight="700" fill="#0F1B26">${labels.intro}</text>
        <text x="108" y="99" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="10.5" fill="#4A6075">${labels.introSub}</text>
      </g>
      <line x1="192" y1="85" x2="236" y2="85" stroke="#0F5BB5" stroke-width="1.6" marker-end="url(#ph-arrow)"/>

      <g>
        <rect x="240" y="48" width="204" height="74" rx="8" fill="#E8F2FC" stroke="#0F5BB5" stroke-width="1.6"/>
        <text x="342" y="79" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11.5" font-weight="700" fill="#0B478F">${labels.ctrl}</text>
        <text x="342" y="99" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="10.2" fill="#1F4E85">${labels.ctrlSub}</text>
      </g>
      <line x1="444" y1="85" x2="486" y2="85" stroke="#0F5BB5" stroke-width="1.6" marker-end="url(#ph-arrow)"/>

      <g>
        <rect x="490" y="54" width="166" height="62" rx="8" fill="#FFFFFF" stroke="#B7CAE0" stroke-width="1.2"/>
        <text x="573" y="80" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11.5" font-weight="700" fill="#0F1B26">${labels.plan}</text>
        <text x="573" y="99" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="10.5" fill="#4A6075">${labels.planSub}</text>
      </g>

      <!-- Connector down from PLAN to WORK -->
      <path d="M 573 116 L 573 144 L 122 144 L 122 162" fill="none" stroke="#0F5BB5" stroke-width="1.5" marker-end="url(#ph-arrow)"/>

      <!-- Row 2: WORK -> REVIEW GATE -> PHASE_VERIFY -->
      <g>
        <rect x="24" y="166" width="196" height="68" rx="8" fill="#FFFFFF" stroke="#B7CAE0" stroke-width="1.2"/>
        <text x="122" y="194" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11.5" font-weight="700" fill="#0F1B26">${labels.work}</text>
        <text x="122" y="213" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="10.2" fill="#4A6075">${labels.workSub}</text>
        <rect x="38" y="172" width="6" height="10" rx="2" fill="#1D94FA" opacity="0.8"/>
        <rect x="47" y="172" width="6" height="10" rx="2" fill="#1D94FA" opacity="0.55"/>
        <rect x="56" y="172" width="6" height="10" rx="2" fill="#1D94FA" opacity="0.35"/>
      </g>
      <line x1="220" y1="200" x2="254" y2="200" stroke="#0F5BB5" stroke-width="1.6" marker-end="url(#ph-arrow)"/>

      <g>
        <rect x="258" y="166" width="188" height="68" rx="8" fill="#FFFFFF" stroke="#0E6655" stroke-width="1.4"/>
        <text x="352" y="194" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11.5" font-weight="700" fill="#0E6655">${labels.review}</text>
        <text x="352" y="213" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="10.2" fill="#3D6B62">${labels.reviewSub}</text>
      </g>
      <line x1="446" y1="200" x2="480" y2="200" stroke="#0F5BB5" stroke-width="1.6" marker-end="url(#ph-arrow)"/>

      <g>
        <rect x="484" y="166" width="172" height="68" rx="8" fill="#0F1B26" stroke="#0F1B26" stroke-width="1.2"/>
        <text x="570" y="194" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11.5" font-weight="700" fill="#FFFFFF">${labels.verify}</text>
        <text x="570" y="213" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="10.2" fill="#9CC7F5">${labels.verifySub}</text>
      </g>

      <!-- Recovery / Fast Fix return bar -->
      <path d="M 352 234 L 352 268 L 122 268 L 122 238" fill="none" stroke="#647B92" stroke-width="1.3" stroke-dasharray="5 4" marker-end="url(#ph-arrow-muted)"/>
      <rect x="150" y="255" width="178" height="24" rx="5" fill="#EDF3F9" stroke="#C7D7E7"/>
      <text x="239" y="271" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.5" font-weight="600" fill="#385068">Fast Fix (≤2 findings)</text>

      <rect x="424" y="255" width="232" height="24" rx="5" fill="#FEF4DF" stroke="#E8CE98"/>
      <text x="540" y="271" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.5" font-weight="600" fill="#7C4D00">${labels.retry}</text>

      <!-- Provider chips row -->
      <text x="24" y="294" font-family="ui-monospace, Consolas, monospace" font-size="9.5" fill="#5C7084">Adapters: Codex CLI · Antigravity CLI · Claude Code · OpenCode (free workers)</text>
    </svg>`;
}

function scuDiagram(isFa) {
    const title = isFa
        ? 'معماری خط لوله SCU Schedule Generator'
        : 'SCU Schedule Generator Pipeline Architecture';
    return `
    <svg class="arch-svg" viewBox="0 0 680 256" role="img" aria-label="${title}" dir="ltr" style="direction:ltr;unicode-bidi:isolate">
      <defs>
        <marker id="scu-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#0F5BB5"/>
        </marker>
      </defs>
      <rect x="4" y="4" width="672" height="248" rx="12" fill="#F8FBFE" stroke="#D5E2EF" stroke-width="1"/>
      <text x="20" y="26" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0F5BB5">SCU SCHEDULE GENERATOR · PYTHON 3.12 · DETERMINISTIC PIPELINE</text>

      <!-- Input -->
      <rect x="22" y="76" width="112" height="76" rx="8" fill="#FFFFFF" stroke="#B7CAE0" stroke-width="1.2"/>
      <text x="78" y="106" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0F1B26">Telegram</text>
      <text x="78" y="123" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.8" fill="#4A6075">Report.xls/.xlsx</text>
      <text x="78" y="139" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.2" fill="#5C7084">SHA-256 check</text>
      <line x1="134" y1="114" x2="160" y2="114" stroke="#0F5BB5" stroke-width="1.5" marker-end="url(#scu-arrow)"/>

      <!-- Parser -->
      <rect x="164" y="76" width="128" height="76" rx="8" fill="#FFFFFF" stroke="#B7CAE0" stroke-width="1.2"/>
      <text x="228" y="106" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0F1B26">Rule Parser</text>
      <text x="228" y="123" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.8" fill="#4A6075">xlrd / openpyxl</text>
      <text x="228" y="139" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.2" fill="#5C7084">Merged cells + FA/AR</text>
      <line x1="292" y1="114" x2="318" y2="114" stroke="#0F5BB5" stroke-width="1.5" marker-end="url(#scu-arrow)"/>

      <!-- Canonical Model -->
      <rect x="322" y="70" width="144" height="88" rx="8" fill="#E8F2FC" stroke="#0F5BB5" stroke-width="1.6"/>
      <text x="394" y="103" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0B478F">ScheduleReport</text>
      <text x="394" y="121" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.6" fill="#1F4E85">Canonical Model</text>
      <text x="394" y="138" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.2" fill="#1F4E85">Single Source of Truth</text>

      <!-- Branch arrows to HTML and PNG -->
      <path d="M 466 96 L 492 96 L 492 78 L 512 78" fill="none" stroke="#0F5BB5" stroke-width="1.5" marker-end="url(#scu-arrow)"/>
      <path d="M 466 132 L 492 132 L 492 150 L 512 150" fill="none" stroke="#0F5BB5" stroke-width="1.5" marker-end="url(#scu-arrow)"/>

      <rect x="516" y="48" width="140" height="58" rx="8" fill="#FFFFFF" stroke="#0E6655" stroke-width="1.3"/>
      <text x="586" y="73" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0E6655">Offline HTML</text>
      <text x="586" y="90" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.6" fill="#3D6B62">Jinja2 RTL + local font</text>

      <rect x="516" y="122" width="140" height="58" rx="8" fill="#0F1B26" stroke="#0F1B26"/>
      <text x="586" y="147" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#FFFFFF">Retina PNG</text>
      <text x="586" y="164" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.6" fill="#9CC7F5">Playwright Chromium</text>

      <!-- Infra bar -->
      <rect x="22" y="196" width="634" height="38" rx="7" fill="#EDF3F9" stroke="#C8D7E6"/>
      <text x="339" y="219" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="10" fill="#314961">FastAPI Admin · Celery Worker · Redis Rate Limit · PostgreSQL / SQLite · Docker &amp; Railway · 24h TTL Cleanup</text>
    </svg>`;
}

function clubCoreDiagram(isFa) {
    const title = isFa
        ? 'معماری لایه‌ای افزونه ClubCoreWP'
        : 'ClubCoreWP Layered Architecture Diagram';
    return `
    <svg class="arch-svg" viewBox="0 0 680 264" role="img" aria-label="${title}" dir="ltr" style="direction:ltr;unicode-bidi:isolate">
      <rect x="4" y="4" width="672" height="256" rx="12" fill="#F8FBFE" stroke="#D5E2EF" stroke-width="1"/>
      <text x="20" y="26" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0F5BB5">CLUBCOREWP · PHP 8.1+ · PSR-4 CLEAN ARCHITECTURE</text>

      <!-- Layer 1: Presentation -->
      <rect x="24" y="44" width="632" height="44" rx="8" fill="#FFFFFF" stroke="#B7CAE0" stroke-width="1.2"/>
      <text x="40" y="70" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0F1B26">Presentation</text>
      <text x="172" y="70" font-family="ui-monospace, Consolas, monospace" font-size="10.2" fill="#4A6075">AdminBootstrap · RTL ListTables (Members, SmsLogs, AuditLogs) · Templates</text>

      <!-- Layer 2: Application -->
      <rect x="24" y="98" width="632" height="44" rx="8" fill="#E8F2FC" stroke="#0F5BB5" stroke-width="1.3"/>
      <text x="40" y="124" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0B478F">Application</text>
      <text x="172" y="124" font-family="ui-monospace, Consolas, monospace" font-size="10.2" fill="#1F4E85">MemberService · SmsService · ImportService (500-row chunks) · WooCommerceService</text>

      <!-- Layer 3: Domain -->
      <rect x="24" y="152" width="632" height="44" rx="8" fill="#0F1B26"/>
      <text x="40" y="178" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#FFFFFF">Domain</text>
      <text x="172" y="178" font-family="ui-monospace, Consolas, monospace" font-size="10.2" fill="#B6D8FA">Entities (Member, SmsLog, AuditEntry) · ValueObject (PhoneNumber) · Contracts</text>

      <!-- Layer 4: Infrastructure -->
      <rect x="24" y="206" width="632" height="40" rx="8" fill="#EDF3F9" stroke="#B7CAE0" stroke-width="1.2"/>
      <text x="40" y="230" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#314961">Infrastructure</text>
      <text x="172" y="230" font-family="ui-monospace, Consolas, monospace" font-size="10" fill="#4A6075">WC HPOS · Melipayamak API + FakeSmsProvider · CSV/XLSX/Clipboard · $wpdb Prepared</text>
    </svg>`;
}

function ptCoachDiagram(isFa) {
    const title = isFa
        ? 'معماری حافظه زمانی PTCoach'
        : 'PTCoach Temporal Event-Sourced Architecture';
    return `
    <svg class="arch-svg" viewBox="0 0 680 212" role="img" aria-label="${title}" dir="ltr" style="direction:ltr;unicode-bidi:isolate">
      <defs>
        <marker id="pt-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#0F5BB5"/>
        </marker>
      </defs>
      <rect x="4" y="4" width="672" height="204" rx="12" fill="#F8FBFE" stroke="#D5E2EF" stroke-width="1"/>
      <text x="20" y="26" font-family="ui-monospace, Consolas, monospace" font-size="11" font-weight="700" fill="#0F5BB5">PTCOACH · LOCAL-FIRST · ZERO PLAINTEXT PHI IN GIT</text>

      <rect x="22" y="54" width="140" height="72" rx="8" fill="#FFFFFF" stroke="#B7CAE0"/>
      <text x="92" y="84" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="10.8" font-weight="700" fill="#0F1B26">JSONL Events</text>
      <text x="92" y="102" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.5" fill="#4A6075">Append-only +</text>
      <text x="92" y="115" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.5" fill="#4A6075">Versioned Plans</text>
      <line x1="162" y1="90" x2="188" y2="90" stroke="#0F5BB5" stroke-width="1.5" marker-end="url(#pt-arrow)"/>

      <rect x="192" y="54" width="136" height="72" rx="8" fill="#E8F2FC" stroke="#0F5BB5" stroke-width="1.4"/>
      <text x="260" y="84" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="10.8" font-weight="700" fill="#0B478F">Projection</text>
      <text x="260" y="102" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.5" fill="#1F4E85">Pydantic +</text>
      <text x="260" y="115" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.5" fill="#1F4E85">SQLAlchemy 2.x</text>
      <line x1="328" y1="90" x2="354" y2="90" stroke="#0F5BB5" stroke-width="1.5" marker-end="url(#pt-arrow)"/>

      <rect x="358" y="54" width="136" height="72" rx="8" fill="#0F1B26"/>
      <text x="426" y="84" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="10.8" font-weight="700" fill="#FFFFFF">SQLite Store</text>
      <text x="426" y="102" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.5" fill="#9CC7F5">Temporal queries</text>
      <text x="426" y="115" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.5" fill="#9CC7F5">Rebuildable</text>
      <line x1="494" y1="90" x2="520" y2="90" stroke="#0F5BB5" stroke-width="1.5" marker-end="url(#pt-arrow)"/>

      <rect x="524" y="54" width="132" height="72" rx="8" fill="#FFFFFF" stroke="#0E6655"/>
      <text x="590" y="84" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="10.8" font-weight="700" fill="#0E6655">Local Output</text>
      <text x="590" y="102" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.5" fill="#3D6B62">SVG Charts &amp;</text>
      <text x="590" y="115" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.5" fill="#3D6B62">AES-256-GCM</text>

      <rect x="22" y="148" width="634" height="40" rx="7" fill="#EDF3F9" stroke="#C8D7E6"/>
      <text x="339" y="172" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.8" fill="#314961">BMR/TDEE Offline Math · check_privacy.py CI Guard · Right-to-Forget Redaction · Public Companion Site</text>
    </svg>`;
}
