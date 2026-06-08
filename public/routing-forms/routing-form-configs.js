/**
 * Barnard Inc — Routing Form Configs
 * ──────────────────────────────────────────────────────────────────────────
 * Central registry of routing form configurations for every Core Service page.
 * One entry per Core Service, keyed by CMS slug.
 *
 * The RoutingForm component reads its config via the `configKey` prop, which
 * should be CMS-bound on each Core Service template page to the Core Service's
 * slug field.
 *
 * Deploy: paste this entire file into Webflow > Project Settings > Custom Code
 * > Head Code (or before </body>). It must load before the RoutingForm
 * component attempts to look up its config.
 *
 * Schema reference
 * ──────────────────────────────────────────────────────────────────────────
 * window.RoutingFormConfigs[slug] = {
 *   department:            string  - department name (informational only)
 *   alwaysShowFileUpload:  boolean - if true, every situation shows upload
 *   contactConfig: {
 *     showCompany:         boolean - render Company field in Step 2
 *     companyLabel:        string  - custom label for the Company field
 *     companyRequired:     boolean - default true if showCompany is true
 *     roleOptions:         string[] - dropdown options for Role
 *   },
 *   situations: [
 *     {
 *       id:                string   - short identifier (reserved for future use)
 *       label:             string   - heading shown in Step 1, sent as routing-statement
 *       submitLabel:       string?  - Step 2 submit button text (defaults to "Submit enquiry")
 *       showFileUpload:    boolean? - per-situation upload toggle (ignored if alwaysShowFileUpload)
 *       fileUploadLabel:   string?  - custom label above the upload control
 *       fields: [
 *         {
 *           type:          'radio' | 'checkbox' | 'select' | 'text' | 'textarea' | 'date'
 *           name:          string   - field key (used internally and in enquiry-details)
 *           label:         string   - question text shown to the user
 *           required:      boolean? - blocks Step 1 progression if empty
 *           options:       string[]? - required for radio, checkbox, select
 *           placeholder:   string?  - hint text for text/textarea/select
 *         }, ...
 *       ]
 *     }, ...
 *   ]
 * }
 *
 * Tiers
 * ──────────────────────────────────────────────────────────────────────────
 * Tier 1 (detailed): Brands & IP, Family Law — structured fields, per-situation
 *   file upload, explicit submit labels.
 * Tier 2 (lighter triage): General Litigation, Corporate & M&A, Conveyancing,
 *   Corporate Disputes — `alwaysShowFileUpload: true`, mostly radio + short
 *   text questions.
 *
 * The slugs below must match the CMS field values used on each Core Service
 * page. Rename keys here if your CMS uses different slugs — the component
 * looks them up by exact string match.
 */

(function () {
  if (typeof window === 'undefined') return;

  window.RoutingFormConfigs = window.RoutingFormConfigs || {};

  /* ═══════════════════════════════════════════════════════════════════════
   * BRANDS & IP (7 forms — Tier 1)
   * ═══════════════════════════════════════════════════════════════════════ */

  /* ─── 1. Trade Marks ─── */
  window.RoutingFormConfigs['trademarks'] = {
    department: 'Brands & IP',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Founder',
        'Director',
        'In-house legal',
        'Marketing',
        'Operations',
        'Other',
      ],
    },
    situations: [
      {
        id: 'filing',
        label: 'Register a trade mark',
        submitLabel: 'Start a filing plan',
        showFileUpload: false,
        fields: [
          {
            type: 'radio',
            name: 'mark_type',
            label: 'What is the trade mark?',
            required: true,
            options: ['Word / name', 'Logo', 'Slogan', 'Combination'],
          },
          {
            type: 'text',
            name: 'mark_details',
            label: 'Mark details',
            placeholder: 'Type the name/slogan, or describe the logo briefly.',
          },
          {
            type: 'checkbox',
            name: 'territory',
            label: 'Where will it be used?',
            options: [
              'South Africa',
              'Other African countries',
              'UK / EU',
              'US',
              'Other',
            ],
          },
          {
            type: 'textarea',
            name: 'goods_services',
            label: 'What will it be used for?',
            placeholder: 'Describe the goods/services in plain language.',
          },
          {
            type: 'radio',
            name: 'in_use',
            label: 'Is it already in use?',
            options: [
              'Yes — in the market',
              'Not yet — planned launch',
              'Unsure',
            ],
          },
          {
            type: 'textarea',
            name: 'notes',
            label: 'Anything we should know?',
            placeholder: 'Competitors, similar names you’ve seen, deadlines.',
          },
        ],
      },
      {
        id: 'clearance',
        label: "We're launching a new brand / product (clearance)",
        submitLabel: 'Start a launch check',
        showFileUpload: false,
        fields: [
          {
            type: 'text',
            name: 'launch_subject',
            label: 'What are you planning to launch?',
          },
          {
            type: 'text',
            name: 'proposed_mark',
            label: 'Proposed mark / name',
          },
          {
            type: 'text',
            name: 'launch_deadline',
            label: 'Launch date or deadline',
          },
          {
            type: 'checkbox',
            name: 'launch_territory',
            label: 'Where will you launch first?',
            options: [
              'South Africa',
              'Other African countries',
              'UK / EU',
              'US',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'similar_names',
            label: 'Any names you’re worried are similar?',
          },
          {
            type: 'radio',
            name: 'launch_priority',
            label: 'What matters most?',
            options: ['Speed', 'Lowest risk', 'Budget certainty', 'Not sure'],
          },
        ],
      },
      {
        id: 'infringement',
        label: 'Someone is using our name / logo (possible infringement)',
        submitLabel: 'Speak to us urgently',
        showFileUpload: true,
        fileUploadLabel:
          'Upload evidence — screenshots, letters, product photos (optional)',
        fields: [
          {
            type: 'radio',
            name: 'infringement_type',
            label: 'What’s happening?',
            required: true,
            options: [
              'Same / similar name',
              'Similar logo / get-up',
              'Social media impersonation',
              'Domain name issue',
              'Counterfeit / fake goods',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'infringement_where',
            label: 'Where is it happening?',
            options: [
              'Website',
              'Social media',
              'Marketplace / e-commerce',
              'Physical store / signage',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'other_party_links',
            label: 'Link(s) to the other party (if available)',
          },
          {
            type: 'text',
            name: 'trade_presence',
            label: 'Where do you trade / have presence?',
          },
          {
            type: 'radio',
            name: 'infringement_outcome',
            label: 'What outcome do you want?',
            options: [
              'Take it down / stop use',
              'Negotiate / coexistence',
              'Assess options first',
              'Urgent action',
            ],
          },
          {
            type: 'textarea',
            name: 'time_sensitive',
            label: 'Anything time-sensitive?',
          },
        ],
      },
      {
        id: 'objection',
        label: 'We received an objection / opposition',
        submitLabel: 'Get an opinion',
        showFileUpload: true,
        fileUploadLabel: 'Upload the notice (recommended)',
        fields: [
          {
            type: 'radio',
            name: 'notice_type',
            label: 'What did you receive?',
            required: true,
            options: [
              'Examiner’s objection',
              'Notice of opposition',
              'Other letter / notice',
            ],
          },
          {
            type: 'text',
            name: 'deadline',
            label: 'Deadline date (if stated)',
          },
          {
            type: 'text',
            name: 'reference_number',
            label: 'Reference / application number (if known)',
          },
          {
            type: 'radio',
            name: 'objection_priority',
            label: 'In one sentence: what’s your priority?',
            options: [
              'Keep the mark as filed',
              'Amend if needed',
              'Fast resolution',
              'Not sure',
            ],
          },
        ],
      },
      {
        id: 'portfolio',
        label: 'Portfolio / renewals / recordals',
        submitLabel: 'Review my portfolio',
        showFileUpload: true,
        fileUploadLabel: 'Upload a portfolio list (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'portfolio_needs',
            label: 'What do you need?',
            options: [
              'Renewals',
              'Change of owner details',
              'Assignment / transfer',
              'New filings to align with business',
              'Portfolio clean-up / rationalisation',
              'Monitoring / watch service',
            ],
          },
          {
            type: 'select',
            name: 'portfolio_size',
            label: 'Approx. number of marks',
            options: ['1–5', '6–20', '21–50', '50+'],
            placeholder: 'Select a range…',
          },
          {
            type: 'checkbox',
            name: 'portfolio_territories',
            label: 'Where are your marks held?',
            options: ['South Africa', 'Multiple territories', 'Unsure'],
          },
          {
            type: 'text',
            name: 'portfolio_deadline',
            label: 'Any key deadline coming up?',
          },
        ],
      },
      {
        id: 'unsure',
        label: 'Not sure — I need guidance',
        submitLabel: 'Help me find the right next step',
        showFileUpload: false,
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe what’s going on (plain language)',
            placeholder: 'What are you trying to protect or solve?',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'closest_match',
            label: 'Which feels closest?',
            options: [
              'Registering',
              'Launching',
              'Infringement',
              'Agreement/deal',
              'Portfolio/renewals',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 2. Tech Transfer ─── */
  window.RoutingFormConfigs['tech-transfer'] = {
    department: 'Brands & IP',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Organisation',
      companyRequired: true,
      roleOptions: [
        'Research / Innovation lead',
        'Founder',
        'In-house legal',
        'Commercial lead',
        'Procurement',
        'Other',
      ],
    },
    situations: [
      {
        id: 'outbound-licence',
        label: 'Licensing technology to a commercial partner',
        submitLabel: 'Start a tech transfer check',
        showFileUpload: true,
        fileUploadLabel: 'Upload draft / term sheet (optional)',
        fields: [
          {
            type: 'text',
            name: 'technology',
            label: 'What is the technology?',
            required: true,
          },
          {
            type: 'text',
            name: 'field_of_use',
            label: 'What’s the intended use (field-of-use)?',
          },
          {
            type: 'checkbox',
            name: 'territory',
            label: 'Territory',
            options: ['South Africa', 'Africa', 'UK / EU', 'US', 'Other'],
          },
          {
            type: 'radio',
            name: 'exclusivity',
            label: 'Exclusivity',
            options: ['Exclusive', 'Non-exclusive', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'commercial_model',
            label: 'Commercial model',
            options: [
              'Royalties',
              'Fixed fee',
              'Milestones',
              'Combination',
              'Unsure',
            ],
          },
          {
            type: 'radio',
            name: 'publication',
            label: 'Any publication considerations?',
            options: ['Yes', 'No', 'Unsure'],
          },
        ],
      },
      {
        id: 'inbound-licence',
        label: 'Receiving a technology licence',
        submitLabel: 'Review this licence',
        showFileUpload: true,
        fileUploadLabel: 'Upload the draft licence (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'needs',
            label: 'What do you need to be able to do with the tech?',
            required: true,
            options: [
              'Use internally',
              'Sell products',
              'Sub-license',
              'Modify / improve',
              'Expand territories',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'constraints',
            label: 'Any constraints you’re concerned about?',
            options: [
              'Territory',
              'Field-of-use',
              'Termination',
              'Improvements',
              'Sub-licensing',
              'Change-of-control',
              'Other',
            ],
          },
          { type: 'text', name: 'deadline', label: 'Deadline / stage' },
        ],
      },
      {
        id: 'collaboration',
        label: 'Collaboration / R&D agreement',
        submitLabel: 'Structure it properly',
        showFileUpload: true,
        fileUploadLabel: 'Upload draft / MoU (optional)',
        fields: [
          {
            type: 'text',
            name: 'parties',
            label: 'Who are the parties?',
            required: true,
          },
          {
            type: 'text',
            name: 'developing',
            label: 'What are you developing?',
          },
          {
            type: 'radio',
            name: 'background_ip',
            label: 'Background IP involved?',
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'radio',
            name: 'foreground_ip',
            label: 'How should foreground IP be handled?',
            options: ['One party owns', 'Joint', 'Licence-back', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'publication',
            label: 'Publication expectations?',
            options: ['Yes', 'No', 'Unsure'],
          },
        ],
      },
      {
        id: 'spin-out',
        label: 'Spin-out / start-up commercialisation',
        submitLabel: 'Make us deal-ready',
        showFileUpload: true,
        fileUploadLabel: 'Upload term sheet / request list (optional)',
        fields: [
          {
            type: 'radio',
            name: 'stage',
            label: 'Stage',
            required: true,
            options: [
              'Concept',
              'Pre-funding',
              'Funding underway',
              'Late-stage',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'spinout_needs',
            label: 'What will the spin-out need?',
            options: [
              'Licence',
              'Assignment',
              'Option',
              'Access to know-how',
              'Sub-licensing rights',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'investor_timeline',
            label: 'Investor timeline',
            options: ['<30 days', '1–3 months', '3–6 months', 'Not sure'],
          },
          { type: 'textarea', name: 'known_gaps', label: 'Known gaps / risks' },
        ],
      },
      {
        id: 'clean-up',
        label: 'Ownership / documentation clean-up',
        submitLabel: 'Check ownership',
        showFileUpload: true,
        fileUploadLabel: 'Upload relevant documents (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'clean_up_items',
            label: 'What needs clean-up?',
            required: true,
            options: [
              'Contributor rights',
              'Assignments',
              'Recordals',
              'Missing agreements',
              'Chain-of-title',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'assets_involved',
            label: 'What assets are involved?',
            options: [
              'Patents / patentable inventions',
              'Software / code',
              'Documentation',
              'Designs',
              'Know-how',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'pressure_point',
            label: 'Pressure point',
            options: [
              'Deal',
              'Dispute',
              'Compliance',
              'Planning ahead',
              'Unsure',
            ],
          },
        ],
      },
      {
        id: 'review',
        label: 'Not sure — structured review',
        submitLabel: 'Help me decide',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe what’s happening (plain language)',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most?',
            options: [
              'Speed',
              'Clarity',
              'Control',
              'Commercial outcome',
              'Budget certainty',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 3. Start-ups & Innovation ─── */
  window.RoutingFormConfigs['start-ups-innovation'] = {
    department: 'Brands & IP',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / start-up name',
      companyRequired: true,
      roleOptions: [
        'Founder',
        'Co-founder',
        'CEO',
        'CTO',
        'Product',
        'In-house legal',
        'Other',
      ],
    },
    situations: [
      {
        id: 'launch',
        label: 'Brand launch protection (naming / trade marks)',
        submitLabel: 'Start a launch check',
        showFileUpload: true,
        fileUploadLabel: 'Upload brand deck / brief (optional)',
        fields: [
          {
            type: 'text',
            name: 'proposed_mark',
            label: 'Proposed name / mark',
            required: true,
          },
          { type: 'text', name: 'launching', label: 'What are you launching?' },
          {
            type: 'text',
            name: 'launch_deadline',
            label: 'Launch date / deadline',
          },
          {
            type: 'checkbox',
            name: 'territory',
            label: 'Where will you launch?',
            options: ['South Africa', 'Africa', 'UK / EU', 'US', 'Other'],
          },
          {
            type: 'text',
            name: 'similar_names',
            label: 'Any similar names you’ve seen?',
          },
          {
            type: 'radio',
            name: 'priority',
            label: 'Priority',
            options: ['Speed', 'Lowest risk', 'Budget certainty', 'Not sure'],
          },
        ],
      },
      {
        id: 'ownership',
        label: 'Software / product IP ownership clarity',
        submitLabel: 'Check ownership',
        showFileUpload: true,
        fileUploadLabel:
          'Upload agreements, contractor docs, term sheet (optional)',
        fields: [
          {
            type: 'text',
            name: 'building',
            label: 'What are you building?',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'contributors',
            label: 'Who has contributed?',
            options: [
              'Founders',
              'Employees',
              'Contractors',
              'Agency',
              'Developers',
              'Multiple',
            ],
          },
          {
            type: 'radio',
            name: 'written_agreements',
            label: 'Are contributors under written agreements?',
            options: ['Yes', 'No', 'Some', 'Unsure'],
          },
          {
            type: 'checkbox',
            name: 'code_storage',
            label: 'Where is the code / design stored?',
            options: [
              'GitHub / GitLab / Bitbucket',
              'Shared drive',
              'Other',
              'Unsure',
            ],
          },
          {
            type: 'radio',
            name: 'open_source',
            label: 'Any open-source components?',
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'checkbox',
            name: 'pressure_point',
            label: 'Pressure point',
            options: [
              'Investor questions',
              'Partnership',
              'Dispute',
              'Team change',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'due-diligence',
        label: 'Fundraising or due diligence readiness',
        submitLabel: 'Make us deal-ready',
        showFileUpload: true,
        fileUploadLabel:
          'Upload term sheet / investor request list / cap table (optional)',
        fields: [
          {
            type: 'radio',
            name: 'stage',
            label: 'Stage',
            required: true,
            options: [
              'Pre-seed',
              'Seed',
              'Series A',
              'Growth',
              'Acquisition',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'timeline',
            label: 'Timeline',
            options: ['<30 days', '1–3 months', '3–6 months', 'Not sure'],
          },
          {
            type: 'checkbox',
            name: 'diligence_focus',
            label: 'What will due diligence focus on?',
            options: [
              'IP ownership',
              'Trade marks',
              'Software',
              'Licences',
              'All',
            ],
          },
          { type: 'textarea', name: 'known_gaps', label: 'Any known gaps?' },
        ],
      },
      {
        id: 'collaboration',
        label: 'Collaboration / incubator / university partner arrangement',
        submitLabel: 'Structure it properly',
        showFileUpload: true,
        fileUploadLabel: 'Upload draft MoU / agreement / proposal (optional)',
        fields: [
          {
            type: 'text',
            name: 'partner',
            label: 'Who is the partner?',
            required: true,
          },
          {
            type: 'text',
            name: 'collaboration',
            label: 'What are you collaborating on?',
          },
          {
            type: 'radio',
            name: 'outcome',
            label: 'What needs to be true at the end?',
            options: [
              'We own it',
              'They own it',
              'Joint',
              'Licence-back',
              'Not sure',
            ],
          },
          {
            type: 'radio',
            name: 'background_ip',
            label: 'Background IP involved?',
            options: ['Yes', 'No', 'Unsure'],
          },
          { type: 'text', name: 'deadline', label: 'Deadline / stage' },
        ],
      },
      {
        id: 'licensing',
        label: 'Licensing / commercialising IP',
        submitLabel: 'Start a licensing check',
        showFileUpload: true,
        fileUploadLabel: 'Upload draft licence / term sheet (optional)',
        fields: [
          {
            type: 'radio',
            name: 'direction',
            label: 'Direction',
            required: true,
            options: ['Licensing out', 'Licensing in', 'Not sure'],
          },
          {
            type: 'checkbox',
            name: 'licensed_subject',
            label: 'What is being licensed?',
            options: ['Brand', 'Content', 'Software', 'Know-how', 'Other'],
          },
          {
            type: 'checkbox',
            name: 'territory',
            label: 'Territory',
            options: ['South Africa', 'Africa', 'UK / EU', 'US', 'Other'],
          },
          {
            type: 'radio',
            name: 'commercial_model',
            label: 'Commercial model',
            options: ['Royalties', 'Fixed fee', 'Both', 'Unsure'],
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'Key concern',
            options: [
              'Control',
              'Scope creep',
              'Termination',
              'Quality',
              'Liability',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'hygiene',
        label: 'Not sure — IP hygiene check',
        submitLabel: 'Start an IP hygiene check',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe what’s happening (plain language)',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Speed',
              'Clarity',
              'Investor readiness',
              'Control',
              'Budget certainty',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 4. Licensing & Commercialisation ─── */
  window.RoutingFormConfigs['licensing-commercialisation'] = {
    department: 'Brands & IP',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Founder',
        'Director',
        'In-house legal',
        'Procurement',
        'Marketing',
        'Operations',
        'Other',
      ],
    },
    situations: [
      {
        id: 'outbound',
        label: 'We’re licensing our IP to someone else',
        submitLabel: 'Start a licensing check',
        showFileUpload: true,
        fileUploadLabel: 'Upload draft / term sheet (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'licensed_subject',
            label: 'What is being licensed?',
            required: true,
            options: [
              'Brand / trade mark',
              'Content',
              'Design',
              'Software',
              'Know-how',
              'Other',
            ],
          },
          { type: 'text', name: 'usage', label: 'How will it be used?' },
          {
            type: 'checkbox',
            name: 'territory',
            label: 'Territory / market',
            options: ['South Africa', 'Africa', 'UK / EU', 'US', 'Other'],
          },
          {
            type: 'radio',
            name: 'exclusivity',
            label: 'Exclusive or non-exclusive?',
            options: ['Exclusive', 'Non-exclusive', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'commercial_model',
            label: 'Commercial model',
            options: ['Royalties', 'Fixed fee', 'Both', 'Unsure'],
          },
          { type: 'text', name: 'deadline', label: 'Any deadline?' },
        ],
      },
      {
        id: 'inbound',
        label: 'We’re being asked to sign a licence',
        submitLabel: 'Review this licence',
        showFileUpload: true,
        fileUploadLabel: 'Upload the draft (optional)',
        fields: [
          {
            type: 'text',
            name: 'licence_for',
            label: 'What is the licence for?',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What worries you?',
            options: [
              'Scope too broad',
              'Perpetual rights',
              'Sub-licensing',
              'Termination',
              'Fees / audit',
              'Liability',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'signature_deadline',
            label: 'Deadline for signature',
          },
        ],
      },
      {
        id: 'transaction',
        label: 'We’re buying / selling IP',
        submitLabel: 'Get deal-ready',
        showFileUpload: true,
        fileUploadLabel: 'Upload relevant documents (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'assets',
            label: 'What’s in the transaction?',
            required: true,
            options: [
              'Trade marks',
              'Copyright',
              'Software',
              'Designs',
              'Domain names',
              'Portfolio',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'stage',
            label: 'Stage',
            options: [
              'Early discussions',
              'Heads of terms',
              'Due diligence',
              'Close pending',
            ],
          },
          {
            type: 'checkbox',
            name: 'territories',
            label: 'Key territories',
            options: ['South Africa', 'Africa', 'UK / EU', 'US', 'Other'],
          },
          { type: 'text', name: 'gaps', label: 'Any known gaps?' },
        ],
      },
      {
        id: 'collaboration',
        label: 'Collaboration / development agreement',
        submitLabel: 'Structure ownership properly',
        showFileUpload: true,
        fileUploadLabel: 'Upload draft / notes (optional)',
        fields: [
          {
            type: 'text',
            name: 'building',
            label: 'What are you building / creating together?',
            required: true,
          },
          { type: 'text', name: 'parties', label: 'Who is involved?' },
          {
            type: 'radio',
            name: 'end_state',
            label: 'What needs to be true at the end?',
            options: [
              'We own it',
              'They own it',
              'Joint ownership',
              'Licence back',
              'Not sure',
            ],
          },
          {
            type: 'radio',
            name: 'background_ip',
            label: 'Any existing background IP?',
            options: ['Yes', 'No', 'Unsure'],
          },
        ],
      },
      {
        id: 'distribution',
        label: 'Franchise / distribution with IP rights',
        submitLabel: 'Protect the brand',
        showFileUpload: true,
        fileUploadLabel: 'Upload draft (optional)',
        fields: [
          {
            type: 'radio',
            name: 'arrangement_type',
            label: 'Type',
            required: true,
            options: ['Franchise', 'Distributor', 'Agent', 'Reseller', 'Other'],
          },
          {
            type: 'text',
            name: 'territory',
            label: 'Where will they operate?',
          },
          {
            type: 'radio',
            name: 'control_priority',
            label: 'Brand control priority',
            options: ['High', 'Medium', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'termination_concerns',
            label: 'Termination outcome concerns?',
            options: ['Yes', 'No', 'Unsure'],
          },
        ],
      },
      {
        id: 'review',
        label: 'Not sure — practical review',
        submitLabel: 'Help me decide',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'textarea',
            name: 'goal',
            label: 'Describe what you’re trying to achieve',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'pressure_point',
            label: 'What’s the pressure point?',
            options: [
              'Speed',
              'Budget certainty',
              'Control',
              'Flexibility',
              'Relationship risk',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 5. Domains & Online Identity (7 situations) ─── */
  window.RoutingFormConfigs['domains-online-identity'] = {
    department: 'Brands & IP',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Founder',
        'Director',
        'In-house legal',
        'Marketing',
        'IT',
        'Operations',
        'Other',
      ],
    },
    situations: [
      {
        id: 'confusing-domain',
        label: 'Confusing domain name registered (similar to ours)',
        submitLabel: 'Check my options',
        showFileUpload: true,
        fileUploadLabel: 'Upload evidence — screenshots / links (optional)',
        fields: [
          {
            type: 'text',
            name: 'domain',
            label: 'Domain(s) in question',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'activity',
            label: 'What is it doing?',
            options: [
              'Redirecting',
              'Impersonation',
              'Parked',
              'Selling competing goods',
              'Email misuse',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'has_tm',
            label: 'Do you own a trade mark matching your brand?',
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'customer_confusion',
            label: 'Is customer confusion happening?',
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'radio',
            name: 'outcome',
            label: 'What outcome do you want?',
            options: [
              'Recover domain',
              'Stop use',
              'Assess options',
              'Urgent action',
            ],
          },
        ],
      },
      {
        id: 'phishing',
        label: 'Phishing / scam using our brand',
        submitLabel: 'Report an incident',
        showFileUpload: true,
        fileUploadLabel: 'Upload evidence — screenshots, headers (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'where',
            label: 'Where is the phishing happening?',
            required: true,
            options: ['Email', 'SMS', 'WhatsApp', 'Website', 'Social', 'Other'],
          },
          { type: 'text', name: 'examples', label: 'Examples / links' },
          {
            type: 'radio',
            name: 'money_at_risk',
            label: 'Is money being requested / accounts being targeted?',
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'radio',
            name: 'customer_impact',
            label: 'Any customer impact?',
            options: ['Yes', 'No', 'Unsure'],
          },
        ],
      },
      {
        id: 'impersonation',
        label: 'Social media impersonation / fake account',
        submitLabel: 'Report and route',
        showFileUpload: true,
        fileUploadLabel: 'Upload screenshots (optional)',
        fields: [
          {
            type: 'select',
            name: 'platform',
            label: 'Platform',
            required: true,
            options: [
              'Instagram',
              'Facebook',
              'X',
              'LinkedIn',
              'TikTok',
              'WhatsApp',
              'Other',
            ],
            placeholder: 'Select platform…',
          },
          {
            type: 'text',
            name: 'account_links',
            label: 'Link(s) to the account(s)',
          },
          {
            type: 'checkbox',
            name: 'activity',
            label: 'What are they doing?',
            options: [
              'Impersonating',
              'Selling fakes',
              'Scamming customers',
              'Defaming',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'ransom',
        label: 'Domain being held / ransomed',
        submitLabel: 'Speak to us urgently',
        showFileUpload: true,
        fileUploadLabel: 'Upload any messages (optional)',
        fields: [
          { type: 'text', name: 'domain', label: 'Domain(s)', required: true },
          {
            type: 'radio',
            name: 'is_registrant',
            label: 'Are you currently the registrant?',
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'checkbox',
            name: 'cause',
            label: 'What happened?',
            options: [
              'Renewal missed',
              'Account compromised',
              'Demanded payment',
              'Other',
            ],
          },
          { type: 'text', name: 'deadline', label: 'Deadline / urgency' },
        ],
      },
      {
        id: 'prevention',
        label: 'Preventative plan (portfolio / monitoring)',
        submitLabel: 'Reduce future risk',
        showFileUpload: true,
        fileUploadLabel: 'Upload domain list (optional)',
        fields: [
          {
            type: 'text',
            name: 'protect_what',
            label: 'What do you want to protect?',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'territories',
            label: 'Territories of concern',
            options: ['South Africa', 'Africa', 'UK / EU', 'US', 'Other'],
          },
          {
            type: 'radio',
            name: 'priority',
            label: 'Priority',
            options: [
              'Stop impersonation risk',
              'Portfolio strategy',
              'Monitoring',
              'Unsure',
            ],
          },
          {
            type: 'select',
            name: 'current_size',
            label: 'Approx number of domains currently owned',
            options: ['1–5', '6–20', '21–50', '50+'],
            placeholder: 'Select a range…',
          },
        ],
      },
      {
        id: 'complaint',
        label: 'We received a complaint / allegation',
        submitLabel: 'Get an opinion',
        showFileUpload: true,
        fileUploadLabel: 'Upload the notice (recommended)',
        fields: [
          {
            type: 'select',
            name: 'notice_type',
            label: 'What did you receive?',
            required: true,
            options: [
              'Legal notice',
              'Platform complaint',
              'Letter of demand',
              'Other',
            ],
            placeholder: 'Select notice type…',
          },
          { type: 'text', name: 'deadline', label: 'Deadline' },
          {
            type: 'radio',
            name: 'priority',
            label: 'Priority',
            options: ['Defend', 'Negotiate', 'Exit cleanly', 'Not sure'],
          },
        ],
      },
      {
        id: 'unsure',
        label: 'Not sure — I need guidance',
        submitLabel: 'Help me decide',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe what’s happening (plain language)',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'closest_match',
            label: 'Which feels closest?',
            options: [
              'Domain',
              'Phishing',
              'Impersonation',
              'Complaint',
              'Prevention',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 6. Copyright ─── */
  window.RoutingFormConfigs['copyright'] = {
    department: 'Brands & IP',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Founder',
        'Director',
        'In-house legal',
        'Marketing',
        'IT / Product',
        'Operations',
        'Other',
      ],
    },
    situations: [
      {
        id: 'copied',
        label: 'Someone copied our content / designs / photos',
        submitLabel: 'Take action',
        showFileUpload: true,
        fileUploadLabel:
          'Upload evidence — originals, screenshots, contracts (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'what_copied',
            label: 'What was copied?',
            required: true,
            options: [
              'Website text',
              'Photos',
              'Video',
              'Designs',
              'Presentations / documents',
              'Software / code',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'where',
            label: 'Where is it being used?',
            options: [
              'Website',
              'Social',
              'Marketplace',
              'Print',
              'App / software',
              'Other',
            ],
          },
          { type: 'text', name: 'links', label: 'Link(s) to where it appears' },
          {
            type: 'radio',
            name: 'has_originals',
            label: 'Do you have the original files / source?',
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'radio',
            name: 'outcome',
            label: 'What outcome do you want?',
            options: [
              'Take down',
              'Stop use',
              'Negotiate licence / fees',
              'Assess options',
              'Urgent action',
            ],
          },
        ],
      },
      {
        id: 'ownership',
        label: 'Confirm ownership (employee / agency / freelancer / developer)',
        submitLabel: 'Check ownership',
        showFileUpload: true,
        fileUploadLabel: 'Upload relevant agreements (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'creator',
            label: 'Who created the work?',
            required: true,
            options: [
              'Employee',
              'Freelancer',
              'Agency',
              'Developer',
              'Multiple',
              'Unsure',
            ],
          },
          {
            type: 'checkbox',
            name: 'work_type',
            label: 'What type of work is it?',
            options: [
              'Brand assets',
              'Marketing content',
              'Website',
              'Software / code',
              'Designs',
              'Video',
              'Documents',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'agreement',
            label: 'Do you have an agreement in place?',
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'checkbox',
            name: 'pressure_point',
            label: 'What’s the pressure point?',
            options: [
              'Deal / investment',
              'Dispute',
              'New campaign',
              'Developer / agency relationship ended',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'commissioning',
        label: 'Commissioning new work (structure it properly)',
        submitLabel: 'Structure it properly',
        showFileUpload: true,
        fileUploadLabel: 'Upload brief / quote (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'work_type',
            label: 'What are you commissioning?',
            required: true,
            options: [
              'Brand / design',
              'Website',
              'Software / app',
              'Video / photos',
              'Copy / content',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'creator',
            label: 'Who will create it?',
            options: ['Agency', 'Freelancer', 'Employee', 'Mixed'],
          },
          {
            type: 'radio',
            name: 'end_state',
            label: 'What do you need to be true at the end?',
            options: [
              'We own it',
              'We have broad usage rights',
              'We can modify / repurpose',
              'Not sure',
            ],
          },
          { type: 'text', name: 'deadline', label: 'Any deadline?' },
        ],
      },
      {
        id: 'licensing',
        label: 'Licensing content or software (outbound / inbound)',
        submitLabel: 'Review a licence',
        showFileUpload: true,
        fileUploadLabel: 'Upload draft licence (optional)',
        fields: [
          {
            type: 'radio',
            name: 'direction',
            label: 'Direction',
            required: true,
            options: ['We’re licensing out', 'We’re licensing in', 'Not sure'],
          },
          {
            type: 'checkbox',
            name: 'licensed_subject',
            label: 'What is being licensed?',
            options: [
              'Content',
              'Designs',
              'Photos / video',
              'Software / code',
              'Other',
            ],
          },
          { type: 'text', name: 'usage', label: 'How will it be used?' },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'Any restriction concerns?',
            options: [
              'Scope',
              'Territory',
              'Duration',
              'Exclusivity',
              'Sub-licensing',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'allegation',
        label: 'Received an allegation / complaint',
        submitLabel: 'Get an opinion',
        showFileUpload: true,
        fileUploadLabel: 'Upload the notice (recommended)',
        fields: [
          {
            type: 'select',
            name: 'notice_type',
            label: 'What did you receive?',
            required: true,
            options: [
              'Letter of demand',
              'Platform complaint',
              'Legal notice',
              'Other',
            ],
            placeholder: 'Select notice type…',
          },
          { type: 'text', name: 'deadline', label: 'Deadline (if stated)' },
          {
            type: 'radio',
            name: 'priority',
            label: 'Your priority',
            options: ['Defend', 'Negotiate', 'Exit cleanly', 'Not sure'],
          },
        ],
      },
      {
        id: 'review',
        label: 'Not sure — practical risk check',
        submitLabel: 'Help me decide',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe what’s going on (plain language)',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'closest_match',
            label: 'Which feels closest?',
            options: [
              'Copying',
              'Ownership',
              'Commissioning',
              'Licensing',
              'Allegation',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 7. Brand Enforcement (7 situations) ─── */
  window.RoutingFormConfigs['brand-enforcement'] = {
    department: 'Brands & IP',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Founder',
        'Director',
        'In-house legal',
        'Marketing',
        'Operations',
        'Other',
      ],
    },
    situations: [
      {
        id: 'name-logo',
        label: 'Someone is using our name / logo',
        submitLabel: 'Start an enforcement check',
        showFileUpload: true,
        fileUploadLabel:
          'Upload evidence — screenshots, photos, letters (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'copy_type',
            label: 'What is being copied?',
            required: true,
            options: [
              'Name',
              'Logo',
              'Slogan',
              'Look-and-feel / get-up',
              'Packaging / design',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'where',
            label: 'Where is it happening?',
            options: ['Website', 'Social', 'Marketplace', 'Physical', 'Other'],
          },
          {
            type: 'text',
            name: 'other_party_links',
            label: 'Link(s) to the other party',
          },
          {
            type: 'text',
            name: 'trade_where',
            label: 'Where do you trade / where is harm occurring?',
          },
          {
            type: 'radio',
            name: 'has_registered_tm',
            label: 'Do you have registered trade marks?',
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'desired_outcome',
            label: 'What outcome do you want?',
            options: [
              'Stop use',
              'Take down',
              'Negotiate',
              'Assess options',
              'Urgent action',
            ],
          },
        ],
      },
      {
        id: 'impersonation',
        label: 'Social media impersonation / fake profile',
        submitLabel: 'Report and route',
        showFileUpload: true,
        fileUploadLabel: 'Upload screenshots (optional)',
        fields: [
          {
            type: 'select',
            name: 'platform',
            label: 'Platform',
            required: true,
            options: [
              'Instagram',
              'Facebook',
              'X',
              'LinkedIn',
              'TikTok',
              'WhatsApp',
              'Other',
            ],
            placeholder: 'Select platform…',
          },
          { type: 'text', name: 'profile_links', label: 'Link to profile(s)' },
          {
            type: 'checkbox',
            name: 'fake_activity',
            label: 'What are they doing?',
            options: [
              'Impersonating',
              'Selling fake goods',
              'Messaging clients',
              'Defamation',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'customer_risk',
            label: 'Is there customer deception or financial risk?',
            options: ['Yes', 'No', 'Unsure'],
          },
        ],
      },
      {
        id: 'domain',
        label: 'Domain name issue',
        submitLabel: 'Check my options',
        showFileUpload: true,
        fileUploadLabel: 'Upload evidence (optional)',
        fields: [
          {
            type: 'text',
            name: 'domain',
            label: 'The domain in question',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'domain_activity',
            label: 'What’s happening?',
            options: [
              'Redirecting',
              'Impersonation',
              'Phishing',
              'Confusing similarity',
              'Parked domain',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'has_matching_tm',
            label: 'Do you own trade marks matching your brand?',
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'customer_complaints',
            label: 'Are there customer complaints or deception?',
            options: ['Yes', 'No', 'Unsure'],
          },
        ],
      },
      {
        id: 'counterfeit',
        label: 'Counterfeit / lookalike goods or branding',
        submitLabel: 'Speak to us urgently',
        showFileUpload: true,
        fileUploadLabel: 'Upload photos / listings / screenshots (optional)',
        fields: [
          {
            type: 'text',
            name: 'what_copied',
            label: 'What is being copied?',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'where_appearing',
            label: 'Where are counterfeits appearing?',
            options: [
              'Online marketplace',
              'Social sellers',
              'Physical stores',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'scale',
            label: 'Scale of issue',
            options: ['One-off', 'Emerging', 'Widespread', 'Unsure'],
          },
          {
            type: 'radio',
            name: 'counterfeit_outcome',
            label: 'What outcome do you want?',
            options: [
              'Stop sales',
              'Identify source',
              'Assess options',
              'Urgent action',
            ],
          },
        ],
      },
      {
        id: 'copyright',
        label: 'Copyright / content copying',
        submitLabel: 'Take action',
        showFileUpload: true,
        fileUploadLabel: 'Upload originals + copied versions (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'what_was_copied',
            label: 'What was copied?',
            required: true,
            options: [
              'Website copy',
              'Photos',
              'Video',
              'Designs',
              'Software / code',
              'Documents',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'where_published',
            label: 'Where is it published? (links)',
          },
          {
            type: 'radio',
            name: 'own_rights',
            label: 'Do you own the rights / have agreements?',
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'radio',
            name: 'copy_outcome',
            label: 'What outcome do you want?',
            options: [
              'Take down',
              'Credit / fees',
              'Stop use',
              'Assess options',
            ],
          },
        ],
      },
      {
        id: 'demand',
        label: 'We received a demand / allegation',
        submitLabel: 'Get an opinion',
        showFileUpload: true,
        fileUploadLabel: 'Upload the notice (recommended)',
        fields: [
          {
            type: 'select',
            name: 'demand_type',
            label: 'What did you receive?',
            required: true,
            options: [
              'Letter of demand',
              'Legal notice',
              'Platform complaint',
              'Other',
            ],
            placeholder: 'Select notice type…',
          },
          { type: 'text', name: 'demand_deadline', label: 'Deadline stated' },
          {
            type: 'radio',
            name: 'demand_priority',
            label: 'In one sentence: what’s your priority?',
            options: [
              'Defend',
              'Negotiate',
              'Stop use and exit cleanly',
              'Not sure',
            ],
          },
        ],
      },
      {
        id: 'unsure',
        label: 'Not sure — I need guidance',
        submitLabel: 'Help me find the right next step',
        showFileUpload: false,
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe what’s happening',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'closest_match',
            label: 'Which feels closest?',
            options: [
              'Copying',
              'Impersonation',
              'Domain',
              'Counterfeit',
              'Content',
              'Demand',
            ],
          },
        ],
      },
    ],
  };

  /* ═══════════════════════════════════════════════════════════════════════
   * FAMILY LAW (8 forms — Tier 1)
   * ═══════════════════════════════════════════════════════════════════════ */

  /* ─── 8. Divorce ─── */
  window.RoutingFormConfigs['divorce'] = {
    department: 'Family Law',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: false,
      roleOptions: ['Spouse', 'Parent', 'Guardian', 'Other'],
    },
    situations: [
      {
        id: 'uncontested',
        label: 'We both want to divorce and agree on most things',
        submitLabel: 'Start the process',
        showFileUpload: true,
        fileUploadLabel: 'Upload any relevant documents (optional)',
        fields: [
          {
            type: 'radio',
            name: 'anc_in_place',
            label: 'Is there an ANC in place?',
            required: true,
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'children_involved',
            label: 'Are children involved?',
            required: true,
            options: ['Yes', 'No'],
          },
          {
            type: 'radio',
            name: 'agreement_reached',
            label: 'Have you agreed on assets and maintenance?',
            options: ['Yes', 'Mostly', 'Not yet'],
          },
        ],
      },
      {
        id: 'contested',
        label: 'The divorce is contested — we don’t agree',
        submitLabel: 'Protect my position',
        showFileUpload: true,
        fileUploadLabel: 'Upload relevant documents (optional)',
        fields: [
          {
            type: 'radio',
            name: 'disagreement_area',
            label: 'What is the main area of disagreement?',
            required: true,
            options: [
              'Children',
              'Assets',
              'Maintenance',
              'All of the above',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'legal_steps_taken',
            label: 'Has any legal step already been taken by either side?',
          },
          {
            type: 'radio',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Protect my position',
              'Understand my options',
              'Urgent advice',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'children',
        label: 'Children are involved and arrangements need to be sorted out',
        submitLabel: 'Focus on the children',
        showFileUpload: true,
        fileUploadLabel: 'Upload relevant documents (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'to_resolve',
            label: 'What needs to be resolved?',
            required: true,
            options: [
              'Care and residence',
              'Contact',
              'Schooling',
              'Decision-making',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'existing_order',
            label: 'Is there any existing arrangement or court order in place?',
          },
          {
            type: 'radio',
            name: 'priority',
            label: 'What matters most?',
            options: [
              'Stability for the children',
              'Clarity on my rights',
              'Urgent access issue',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'assets',
        label: 'We need to divide assets or deal with the matrimonial property',
        submitLabel: 'Assess the financial position',
        showFileUpload: true,
        fileUploadLabel: 'Upload relevant documents (optional)',
        fields: [
          {
            type: 'radio',
            name: 'anc',
            label: 'Is there an ANC?',
            required: true,
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'checkbox',
            name: 'what_involved',
            label: 'What is involved?',
            options: [
              'Property',
              'Pension',
              'Business',
              'Savings',
              'Debt',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'agreement_status',
            label:
              'Is there agreement on any part of the financial position yet?',
          },
        ],
      },
      {
        id: 'urgent',
        label: 'The matter is becoming urgent or one side is acting badly',
        submitLabel: 'Get an urgent view',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'concern',
            label: 'What is the concern?',
            required: true,
            options: [
              'Assets being hidden or moved',
              'Children at risk',
              'Harassment',
              'Court date looming',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'formal_steps',
            label: 'Has any formal legal step already been taken?',
          },
          {
            type: 'radio',
            name: 'need_now',
            label: 'What do you need most right now?',
            options: [
              'Urgent protection',
              'Advice on next steps',
              'Speak to someone today',
            ],
          },
        ],
      },
      {
        id: 'unsure',
        label: 'I’m not sure where to start',
        submitLabel: 'Help me understand my options',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe what’s happening in a few lines (plain language)',
            required: true,
          },
          {
            type: 'radio',
            name: 'main_worry',
            label: 'What are you most worried about?',
            options: [
              'Children',
              'Money',
              'Process',
              'The other party’s behaviour',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 9. Child Rights ─── */
  window.RoutingFormConfigs['child-rights'] = {
    department: 'Family Law',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: false,
      roleOptions: [
        'Parent',
        'Guardian',
        'Grandparent',
        'Other family member',
        'Other',
      ],
    },
    situations: [
      {
        id: 'care-contact',
        label: 'We need to sort out care and contact arrangements',
        submitLabel: 'Sort out arrangements',
        showFileUpload: true,
        fileUploadLabel: 'Upload relevant documents (optional)',
        fields: [
          {
            type: 'radio',
            name: 'parents_status',
            label: 'Are the parents separated or divorcing?',
            required: true,
            options: ['Yes', 'Separated already', 'Other'],
          },
          {
            type: 'radio',
            name: 'existing_arrangement',
            label: 'Is there any existing arrangement in place?',
            options: ['Yes', 'No', 'Informal only'],
          },
          {
            type: 'radio',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Stability for the child',
              'Clarity on arrangements',
              'Formalising what’s agreed',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'parenting-plan',
        label: 'We need a parenting plan drafted or formalised',
        submitLabel: 'Put a plan in place',
        showFileUpload: true,
        fileUploadLabel: 'Upload any existing draft or notes (optional)',
        fields: [
          {
            type: 'radio',
            name: 'agreement_reached',
            label: 'Have the parents reached agreement on the main issues?',
            required: true,
            options: ['Yes', 'Mostly', 'Not yet'],
          },
          {
            type: 'checkbox',
            name: 'unresolved_issues',
            label: 'Are there specific issues that still need to be resolved?',
            options: [
              'Care',
              'Contact',
              'Schooling',
              'Decision-making',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'process_underway',
            label: 'Is there a divorce or court process already underway?',
          },
        ],
      },
      {
        id: 'enforcement',
        label: 'The other parent isn’t following the agreed arrangements',
        submitLabel: 'Enforce the arrangement',
        showFileUpload: true,
        fileUploadLabel: 'Upload the relevant order or agreement (optional)',
        fields: [
          {
            type: 'radio',
            name: 'whats_in_place',
            label: 'What is in place?',
            required: true,
            options: [
              'Court order',
              'Parenting plan',
              'Informal agreement',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'breach',
            label: 'What is the breach?',
            required: true,
            options: [
              'Withholding contact',
              'Not returning the child',
              'Unilateral decisions',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'duration',
            label: 'How long has this been happening?',
          },
        ],
      },
      {
        id: 'variation',
        label: 'I want to change or challenge existing arrangements',
        submitLabel: 'Assess my options',
        showFileUpload: true,
        fileUploadLabel: 'Upload the current order or plan (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'what_to_change',
            label: 'What needs to change?',
            required: true,
            options: [
              'Contact schedule',
              'Primary care',
              'Relocation',
              'Decision-making',
              'Other',
            ],
          },
          {
            type: 'textarea',
            name: 'whats_changed',
            label: 'What has changed since the arrangement was put in place?',
          },
          {
            type: 'radio',
            name: 'other_parent_likely',
            label: 'Is the other parent likely to agree to changes?',
            options: ['Yes', 'No', 'Unsure'],
          },
        ],
      },
      {
        id: 'safety',
        label: 'There are concerns about the child’s safety or wellbeing',
        submitLabel: 'Get an urgent view',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything relevant (optional)',
        fields: [
          {
            type: 'radio',
            name: 'concern',
            label: 'What is the concern?',
            required: true,
            options: [
              'Physical safety',
              'Emotional harm',
              'Neglect',
              'Exposure to conflict',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'risk_level',
            label: 'Is the risk immediate or ongoing?',
            required: true,
            options: ['Immediate', 'Ongoing', 'Both'],
          },
          {
            type: 'text',
            name: 'reported',
            label: 'Has anything been reported to authorities already?',
          },
        ],
      },
      {
        id: 'rights-clarity',
        label: 'I’m not sure what my parental rights are',
        submitLabel: 'Clarify my rights',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'radio',
            name: 'married',
            label: 'Are you married to the other parent?',
            required: true,
            options: ['Yes', 'No', 'Previously married'],
          },
          {
            type: 'radio',
            name: 'birth_certificate',
            label: 'Are you listed on the birth certificate?',
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'checkbox',
            name: 'uncertain_about',
            label: 'What are you most uncertain about?',
            options: [
              'Guardianship',
              'Contact rights',
              'Decision-making',
              'Relocation',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 10. Maintenance ─── */
  window.RoutingFormConfigs['maintenance'] = {
    department: 'Family Law',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: false,
      roleOptions: ['Parent', 'Guardian', 'Spouse', 'Other'],
    },
    situations: [
      {
        id: 'claim',
        label: 'I need to claim maintenance for myself or my children',
        submitLabel: 'Start a claim',
        showFileUpload: true,
        fileUploadLabel: 'Upload relevant documents (optional)',
        fields: [
          {
            type: 'radio',
            name: 'claim_for',
            label: 'Who is the claim for?',
            required: true,
            options: ['Child only', 'Myself only', 'Both'],
          },
          {
            type: 'radio',
            name: 'existing_arrangement',
            label:
              'Is there any existing arrangement or order already in place?',
            options: ['Yes', 'No', 'Informal only'],
          },
          {
            type: 'radio',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Understand what I’m entitled to',
              'Start the process',
              'Urgent financial need',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'enforce',
        label: 'Maintenance isn’t being paid — I need to enforce it',
        submitLabel: 'Enforce the order',
        showFileUpload: true,
        fileUploadLabel: 'Upload the existing order or agreement (optional)',
        fields: [
          {
            type: 'radio',
            name: 'whats_in_place',
            label: 'What is in place?',
            required: true,
            options: [
              'Court order',
              'Consent paper',
              'Informal agreement',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'non_payment_duration',
            label: 'How long has non-payment been going on?',
          },
          {
            type: 'radio',
            name: 'outcome',
            label: 'What outcome do you need?',
            options: [
              'Recover arrears',
              'Stop future default',
              'Both',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'variation',
        label: 'The amount needs to change — circumstances have shifted',
        submitLabel: 'Apply for a variation',
        showFileUpload: true,
        fileUploadLabel:
          'Upload the current order and relevant financial documents (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'whats_changed',
            label: 'What has changed?',
            required: true,
            options: [
              'My income',
              'The other party’s income',
              'The child’s needs',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'direction',
            label: 'Are you looking to increase or decrease the amount?',
            required: true,
            options: ['Increase', 'Decrease'],
          },
          {
            type: 'radio',
            name: 'other_party_agree',
            label: 'Is the other party likely to agree to a change?',
            options: ['Yes', 'No', 'Unsure'],
          },
        ],
      },
      {
        id: 'served',
        label: 'I’ve been served with a maintenance claim',
        submitLabel: 'Respond to the claim',
        showFileUpload: true,
        fileUploadLabel: 'Upload the claim documents (optional)',
        fields: [
          {
            type: 'radio',
            name: 'received',
            label: 'Have you received a summons or a letter?',
            required: true,
            options: ['Summons', 'Letter', 'Other'],
          },
          {
            type: 'text',
            name: 'deadline',
            label: 'Is there a date or deadline already?',
          },
          {
            type: 'radio',
            name: 'concern',
            label: 'What is your main concern?',
            options: [
              'Affordability',
              'Fairness of the amount',
              'Process',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'dispute',
        label: 'There’s a dispute about the amount or what’s affordable',
        submitLabel: 'Resolve the dispute',
        showFileUpload: true,
        fileUploadLabel: 'Upload relevant documents (optional)',
        fields: [
          {
            type: 'radio',
            name: 'order_in_place',
            label: 'Is there already an order in place?',
            required: true,
            options: ['Yes', 'No', 'In progress'],
          },
          {
            type: 'radio',
            name: 'dispute_about',
            label: 'What is the dispute about?',
            options: [
              'Amount claimed',
              'Affordability',
              'Financial disclosure',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'outcome',
            label: 'What outcome do you need?',
            options: ['Fair order', 'Reduce the claim', 'Negotiate', 'Other'],
          },
        ],
      },
      {
        id: 'unsure',
        label: 'I’m not sure what I’m entitled to or what I owe',
        submitLabel: 'Clarify my position',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'radio',
            name: 'maintenance_type',
            label:
              'Is this about child maintenance, spousal maintenance or both?',
            required: true,
            options: ['Child', 'Spousal', 'Both'],
          },
          {
            type: 'radio',
            name: 'existing',
            label:
              'Is there any existing arrangement or order already in place?',
            options: ['Yes', 'No', 'Informal only'],
          },
          {
            type: 'checkbox',
            name: 'uncertain_about',
            label: 'What are you most uncertain about?',
            options: [
              'What I can claim',
              'What I owe',
              'Whether I can change the current arrangement',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 11. Antenuptial Contracts & Matrimonial Property (Family Law) ─── */
  window.RoutingFormConfigs['matrimonial-property'] = {
    department: 'Family Law',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: false,
      roleOptions: ['Partner', 'Spouse', 'Other'],
    },
    situations: [
      {
        id: 'new-anc',
        label: 'We’re getting married and need an antenuptial contract',
        submitLabel: 'Start the ANC process',
        showFileUpload: true,
        fileUploadLabel:
          'Upload any relevant notes or financial information (optional)',
        fields: [
          {
            type: 'radio',
            name: 'system_chosen',
            label: 'Have you decided on a matrimonial property system?',
            required: true,
            options: ['Yes', 'No', 'Still discussing'],
          },
          {
            type: 'radio',
            name: 'existing_interests',
            label:
              'Are there existing assets, a business or trust interests to consider?',
            required: true,
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'date',
            name: 'wedding_date',
            label: 'What is the wedding date?',
          },
        ],
      },
      {
        id: 'understand-options',
        label: 'We want to understand the difference between our options',
        submitLabel: 'Understand my options',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'radio',
            name: 'timing',
            label: 'Are you planning to marry soon?',
            required: true,
            options: ['Yes — within 3 months', 'Yes — longer', 'Not yet set'],
          },
          {
            type: 'radio',
            name: 'existing_assets',
            label: 'Are there major assets or business interests already?',
            options: ['Yes', 'No', 'Some'],
          },
          {
            type: 'radio',
            name: 'uncertain_about',
            label: 'What are you most uncertain about?',
            options: ['In vs out of community', 'Accrual', 'Both', 'Other'],
          },
        ],
      },
      {
        id: 'existing-assets',
        label: 'We have existing assets, a business or a trust to consider',
        submitLabel: 'Structure it properly',
        showFileUpload: true,
        fileUploadLabel: 'Upload relevant documents (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'what_involved',
            label: 'What is involved?',
            required: true,
            options: [
              'Property',
              'Business',
              'Trust',
              'Investments',
              'Debt',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'know_treatment',
            label: 'Do you know how you want these treated in the contract?',
            options: ['Yes', 'No', 'Need guidance'],
          },
          {
            type: 'text',
            name: 'discussions',
            label: 'Have you started discussing the ANC with anyone yet?',
          },
        ],
      },
      {
        id: 'urgent-timing',
        label: 'The wedding is close — we’re running out of time',
        submitLabel: 'Move quickly',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'date',
            name: 'wedding_date',
            label: 'What is the wedding date?',
            required: true,
          },
          {
            type: 'radio',
            name: 'process_started',
            label: 'Has any ANC process already started?',
            required: true,
            options: ['Yes', 'No'],
          },
          {
            type: 'radio',
            name: 'need_now',
            label: 'What do you need most right now?',
            options: [
              'Draft the contract quickly',
              'Understand options first',
              'Both',
            ],
          },
        ],
      },
      {
        id: 'married-questions',
        label: 'We’re married and have questions about our property position',
        submitLabel: 'Clarify our position',
        showFileUpload: true,
        fileUploadLabel: 'Upload any relevant documents (optional)',
        fields: [
          {
            type: 'radio',
            name: 'anc_in_place',
            label: 'Is there an ANC in place?',
            required: true,
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'question_about',
            label: 'What is your question about?',
            options: [
              'Ownership',
              'Liability',
              'Accrual',
              'What would happen on divorce',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'prompt',
            label: 'Is there a specific event or decision prompting this?',
          },
        ],
      },
      {
        id: 'divorcing',
        label:
          'We’re divorcing and need to understand the financial consequences',
        submitLabel: 'Assess the position',
        showFileUpload: true,
        fileUploadLabel:
          'Upload the ANC and relevant financial documents (optional)',
        fields: [
          {
            type: 'radio',
            name: 'anc_in_place',
            label: 'Is there an ANC in place?',
            required: true,
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'concern',
            label: 'What is your main concern?',
            options: [
              'Accrual calculation',
              'Asset division',
              'What I’m entitled to',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'underway',
            label: 'Is the divorce already underway?',
          },
        ],
      },
    ],
  };

  /* ─── 12. Domestic Violence & Protection Orders ─── */
  window.RoutingFormConfigs['domestic-violence-protection-orders'] = {
    department: 'Family Law',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: false,
      roleOptions: ['Individual', 'Parent', 'Guardian', 'Other'],
    },
    situations: [
      {
        id: 'urgent-protection',
        label: 'I need a protection order urgently',
        submitLabel: 'Get protection now',
        showFileUpload: true,
        fileUploadLabel:
          'Upload anything helpful — messages, photos, previous orders (optional)',
        fields: [
          {
            type: 'radio',
            name: 'safe_now',
            label: 'Is the risk immediate — are you safe right now?',
            required: true,
            options: ['Yes, I’m safe', 'I’m not sure', 'No'],
          },
          {
            type: 'radio',
            name: 'children_risk',
            label: 'Are children also at risk?',
            required: true,
            options: ['Yes', 'No'],
          },
          {
            type: 'radio',
            name: 'legal_step',
            label: 'Has any legal step already been taken?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'ongoing-abuse',
        label: 'I’ve been experiencing ongoing abuse or harassment',
        submitLabel: 'Understand my options',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'situation',
            label: 'What best describes the situation?',
            required: true,
            options: [
              'Physical abuse',
              'Emotional abuse',
              'Harassment',
              'Stalking',
              'Economic control',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'ongoing',
            label: 'Is it ongoing or has it recently stopped?',
            options: ['Ongoing', 'Recently stopped'],
          },
          {
            type: 'radio',
            name: 'children_affected',
            label: 'Are children involved or affected?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'safe-exit',
        label: 'I need to leave — and I need a plan',
        submitLabel: 'Help me plan',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'radio',
            name: 'urgent_danger',
            label: 'Is leaving urgent — are you in immediate danger?',
            required: true,
            options: ['Yes', 'Not immediately', 'I’m not sure'],
          },
          {
            type: 'radio',
            name: 'children_with_you',
            label: 'Are children coming with you?',
            options: ['Yes', 'No'],
          },
          {
            type: 'text',
            name: 'property_issue',
            label:
              'Is there a property or financial issue connected to leaving?',
          },
        ],
      },
      {
        id: 'children-at-risk',
        label: 'Children are also at risk',
        submitLabel: 'Protect my children too',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'radio',
            name: 'children_safe',
            label: 'Are the children currently safe?',
            required: true,
            options: ['Yes', 'I’m not sure', 'No'],
          },
          {
            type: 'text',
            name: 'existing_order',
            label: 'Is there a custody or care arrangement already in place?',
          },
          {
            type: 'text',
            name: 'reported',
            label:
              'Has anything been reported to authorities or social services?',
          },
        ],
      },
      {
        id: 'respondent',
        label: 'A protection order has been taken out against me',
        submitLabel: 'Respond to the order',
        showFileUpload: true,
        fileUploadLabel: 'Upload the order if you have it (optional)',
        fields: [
          {
            type: 'radio',
            name: 'received',
            label: 'Have you received the order?',
            required: true,
            options: ['Yes', 'Not yet', 'I’ve been told about it'],
          },
          {
            type: 'text',
            name: 'return_date',
            label: 'Is there a return date already set?',
          },
          {
            type: 'radio',
            name: 'concern',
            label: 'What is your main concern?',
            options: [
              'Understanding the order',
              'Opposing it',
              'My rights going forward',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'unsure',
        label: 'I’m not sure where to start — I just need to talk to someone',
        submitLabel: 'Talk to someone now',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'radio',
            name: 'safe_now',
            label: 'Are you safe right now?',
            required: true,
            options: ['Yes', 'I’m not sure', 'No'],
          },
          {
            type: 'textarea',
            name: 'situation_description',
            label:
              'Describe what’s been happening in a few lines — as much or as little as you’re comfortable sharing',
            required: true,
          },
          {
            type: 'radio',
            name: 'children_involved',
            label: 'Are children involved?',
            options: ['Yes', 'No'],
          },
        ],
      },
    ],
  };

  /* ─── 13. Family Mediation & Settlement ─── */
  window.RoutingFormConfigs['family-mediation-settlement'] = {
    department: 'Family Law',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: false,
      roleOptions: ['Spouse', 'Parent', 'Guardian', 'Other'],
    },
    situations: [
      {
        id: 'avoid-court',
        label: 'We want to resolve things without going to court',
        submitLabel: 'Explore mediation',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'dispute_about',
            label: 'What is the dispute about?',
            required: true,
            options: [
              'Children',
              'Finances',
              'Property',
              'Maintenance',
              'All of the above',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'other_party_open',
            label: 'Is the other party open to mediation?',
            options: ['Yes', 'Possibly', 'Not sure', 'No'],
          },
          {
            type: 'text',
            name: 'court_started',
            label: 'Has any court process already started?',
          },
        ],
      },
      {
        id: 'document-agreement',
        label: 'We’ve reached an agreement — we need it properly documented',
        submitLabel: 'Document the agreement',
        showFileUpload: true,
        fileUploadLabel: 'Upload any draft or notes (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'whats_agreed',
            label: 'What has been agreed?',
            required: true,
            options: [
              'Children’s arrangements',
              'Financial settlement',
              'Maintenance',
              'Property',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'linked_divorce',
            label: 'Is this linked to a divorce?',
          },
          {
            type: 'text',
            name: 'in_writing',
            label: 'Has any of this been put in writing already?',
          },
        ],
      },
      {
        id: 'partial-agreement',
        label: 'We’re close to agreement but stuck on a few issues',
        submitLabel: 'Get unstuck',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'sticking_points',
            label: 'What are the sticking points?',
            required: true,
            options: ['Children', 'Money', 'Property', 'Maintenance', 'Other'],
          },
          {
            type: 'text',
            name: 'distance',
            label: 'How far apart are the parties on these issues?',
          },
          {
            type: 'text',
            name: 'court_date',
            label: 'Is a court date already approaching?',
          },
        ],
      },
      {
        id: 'divorce-settlement',
        label: 'Divorce or separation is involved and we want to settle',
        submitLabel: 'Settle the divorce',
        showFileUpload: true,
        fileUploadLabel: 'Upload relevant documents (optional)',
        fields: [
          {
            type: 'radio',
            name: 'underway',
            label: 'Is the divorce already underway?',
            required: true,
            options: ['Yes', 'Not yet started', 'Separation only'],
          },
          {
            type: 'checkbox',
            name: 'to_settle',
            label: 'What needs to be settled?',
            options: [
              'Children',
              'Assets',
              'Maintenance',
              'All of the above',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'other_party_willing',
            label: 'Is the other party also willing to settle?',
            options: ['Yes', 'Possibly', 'Not sure', 'No'],
          },
        ],
      },
      {
        id: 'children-arrangements',
        label: 'Children’s arrangements need to be agreed',
        submitLabel: 'Focus on the children',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'to_resolve',
            label: 'What needs to be resolved?',
            required: true,
            options: [
              'Care and residence',
              'Contact',
              'Schooling',
              'Decision-making',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'existing_order',
            label: 'Is there an existing arrangement or court order in place?',
          },
          {
            type: 'radio',
            name: 'engagement',
            label: 'Are both parties willing to engage constructively?',
            options: ['Yes', 'Possibly', 'Unsure', 'No'],
          },
        ],
      },
      {
        id: 'non-engaging',
        label: 'The other party isn’t engaging — I need advice',
        submitLabel: 'Assess my options',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'textarea',
            name: 'tried',
            label: 'What have you tried so far?',
            required: true,
          },
          {
            type: 'text',
            name: 'court_deadline',
            label: 'Is there a court date or deadline looming?',
          },
          {
            type: 'radio',
            name: 'outcome',
            label: 'What outcome are you hoping for?',
            options: [
              'Mediation still',
              'Court process',
              'Just need clarity',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 14. Customary Marriages ─── */
  window.RoutingFormConfigs['customary-marriages'] = {
    department: 'Family Law',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: false,
      roleOptions: ['Spouse', 'Parent', 'Family member', 'Executor', 'Other'],
    },
    situations: [
      {
        id: 'register',
        label: 'We need to register our customary marriage',
        submitLabel: 'Register the marriage',
        showFileUpload: true,
        fileUploadLabel: 'Upload any relevant documents (optional)',
        fields: [
          {
            type: 'text',
            name: 'when',
            label: 'When did the customary marriage take place?',
            required: true,
          },
          {
            type: 'radio',
            name: 'both_willing',
            label: 'Are both parties willing to register?',
            required: true,
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'text',
            name: 'complications',
            label:
              'Are there any complications — such as a prior civil marriage or existing customary marriage?',
          },
        ],
      },
      {
        id: 'rights',
        label: 'We need to understand our rights within a customary marriage',
        submitLabel: 'Understand my rights',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'radio',
            name: 'registered',
            label: 'Is the marriage registered?',
            required: true,
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most concerned about?',
            options: [
              'Property',
              'Inheritance',
              'Children',
              'Maintenance',
              'All of the above',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'event',
            label: 'Is there a specific event or dispute prompting this?',
          },
        ],
      },
      {
        id: 'dissolve',
        label: 'We want to dissolve a customary marriage',
        submitLabel: 'Understand the process',
        showFileUpload: true,
        fileUploadLabel: 'Upload any relevant documents (optional)',
        fields: [
          {
            type: 'radio',
            name: 'registered',
            label: 'Is the marriage registered?',
            required: true,
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'children',
            label: 'Are there children involved?',
            required: true,
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'main_issues',
            label: 'What are the main issues to resolve?',
            options: [
              'Property',
              'Children',
              'Maintenance',
              'All of the above',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'children',
        label: 'There are children and parental rights to consider',
        submitLabel: 'Focus on the children',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'concern',
            label: 'What is the specific concern?',
            required: true,
            options: [
              'Care and contact',
              'Guardianship',
              'Maintenance',
              'Parental rights',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'existing_order',
            label: 'Is there an existing arrangement or court order in place?',
          },
          {
            type: 'radio',
            name: 'engagement',
            label: 'Are both parents able to engage constructively?',
            options: ['Yes', 'Possibly', 'Unsure', 'No'],
          },
        ],
      },
      {
        id: 'dispute',
        label: 'There is a dispute about assets, property or inheritance',
        submitLabel: 'Assess the dispute',
        showFileUpload: true,
        fileUploadLabel: 'Upload any relevant documents (optional)',
        fields: [
          {
            type: 'radio',
            name: 'dispute_about',
            label: 'What is the dispute about?',
            required: true,
            options: [
              'Property division',
              'Inheritance',
              'Business interests',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'linked_to',
            label: 'Is this linked to a dissolution or a death?',
            options: ['Dissolution', 'Death', 'Neither'],
          },
          {
            type: 'text',
            name: 'other_parties',
            label: 'Are there other parties involved in the dispute?',
          },
        ],
      },
      {
        id: 'validity',
        label: 'I’m not sure whether my customary marriage is legally valid',
        submitLabel: 'Clarify my position',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'radio',
            name: 'lobolo',
            label: 'Was lobolo negotiated and agreed?',
            required: true,
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'radio',
            name: 'celebrated',
            label: 'Was the marriage celebrated according to customary rites?',
            required: true,
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'radio',
            name: 'registered',
            label: 'Is the marriage registered?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'prompt',
            label: 'What is prompting this question?',
            options: [
              'Dispute',
              'Inheritance',
              'Dissolution',
              'General clarity',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 15. Parental Responsibility Plans ─── */
  window.RoutingFormConfigs['parenting-plans'] = {
    department: 'Family Law',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: false,
      roleOptions: ['Parent', 'Guardian', 'Other'],
    },
    situations: [
      {
        id: 'new-plan',
        label: 'We need a parenting plan — we’re separating or divorcing',
        submitLabel: 'Start the plan',
        showFileUpload: true,
        fileUploadLabel:
          'Upload any relevant documents or correspondence (optional)',
        fields: [
          {
            type: 'text',
            name: 'children_count',
            label: 'How many children are involved?',
            required: true,
          },
          {
            type: 'radio',
            name: 'broad_agreement',
            label:
              'Is there broad agreement between the parents on arrangements?',
            required: true,
            options: ['Yes', 'Mostly', 'Not yet'],
          },
          {
            type: 'text',
            name: 'process_underway',
            label: 'Is a divorce or court process already underway?',
          },
        ],
      },
      {
        id: 'formalise',
        label: 'We have an informal arrangement that needs to be formalised',
        submitLabel: 'Formalise the arrangement',
        showFileUpload: true,
        fileUploadLabel:
          'Upload any existing written agreement or notes (optional)',
        fields: [
          {
            type: 'text',
            name: 'duration',
            label: 'How long has the informal arrangement been in place?',
            required: true,
          },
          {
            type: 'radio',
            name: 'other_parent_willing',
            label: 'Is the other parent willing to formalise it?',
            options: ['Yes', 'Not sure', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Documentation',
              'Enforceability',
              'Court order',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'vary',
        label: 'The current plan isn’t working — we need to change it',
        submitLabel: 'Vary the plan',
        showFileUpload: true,
        fileUploadLabel: 'Upload the current plan (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'whats_changed',
            label: 'What has changed?',
            required: true,
            options: [
              'Child’s needs',
              'Parent’s circumstances',
              'Relocation',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'is_court_order',
            label: 'Is the plan currently a court order?',
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'other_parent_agree',
            label: 'Is the other parent likely to agree to changes?',
            options: ['Yes', 'Possibly', 'Unsure', 'No'],
          },
        ],
      },
      {
        id: 'enforce',
        label: 'The other parent isn’t following the plan',
        submitLabel: 'Enforce the plan',
        showFileUpload: true,
        fileUploadLabel:
          'Upload the plan and any relevant correspondence (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'issue',
            label: 'What is the issue?',
            required: true,
            options: [
              'Withholding contact',
              'Unilateral changes',
              'Not returning the child',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'is_court_order',
            label: 'Is the plan currently a court order?',
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'text',
            name: 'duration',
            label: 'How long has this been happening?',
          },
        ],
      },
      {
        id: 'detail',
        label: 'We agree on most things but need help with the detail',
        submitLabel: 'Get the detail right',
        showFileUpload: true,
        fileUploadLabel: 'Upload any draft or notes (optional)',
        fields: [
          {
            type: 'checkbox',
            name: 'sticking_points',
            label: 'What are the remaining sticking points?',
            required: true,
            options: [
              'Contact schedule',
              'Holidays',
              'Schooling',
              'Decision-making',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'mediator',
            label: 'Have both parties engaged with a mediator already?',
            options: ['Yes', 'No'],
          },
          {
            type: 'text',
            name: 'court_deadline',
            label: 'Is there a court date or deadline approaching?',
          },
        ],
      },
      {
        id: 'unsure',
        label: 'I’m not sure what a parenting plan should cover',
        submitLabel: 'Understand my options',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful (optional)',
        fields: [
          {
            type: 'text',
            name: 'status',
            label: 'Are you in the process of separating or already separated?',
          },
          {
            type: 'text',
            name: 'wellbeing_concerns',
            label:
              'Are there any particular concerns about the children’s wellbeing or safety?',
          },
          {
            type: 'checkbox',
            name: 'uncertain_about',
            label: 'What are you most uncertain about?',
            options: [
              'What to include',
              'How it works legally',
              'How to get the other parent to engage',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ═══════════════════════════════════════════════════════════════════════
   * GENERAL LITIGATION (4 forms — Tier 2)
   * ═══════════════════════════════════════════════════════════════════════ */

  /* ─── 16. Family Law & Divorce (General Litigation overview triage) ─── */
  window.RoutingFormConfigs['gl-family-law-divorce'] = {
    department: 'General Litigation',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: false,
      roleOptions: ['Spouse', 'Parent', 'Guardian', 'Family member', 'Other'],
    },
    situations: [
      {
        id: 'divorce',
        label: 'I need help with a divorce',
        submitLabel: 'Start the process',
        fields: [
          {
            type: 'radio',
            name: 'matrimonial_system',
            label: 'Is the marriage in or out of community of property?',
            options: ['In community', 'Out of community', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'anc',
            label: 'Is there an ANC?',
            options: ['Yes', 'No', 'Not sure'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Process',
              'Timing',
              'Settlement',
              'Children',
              'Property',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'parenting',
        label: 'We need to sort out parenting or contact arrangements',
        submitLabel: 'Protect the child’s interests',
        fields: [
          {
            type: 'checkbox',
            name: 'issue',
            label: 'What is the current issue?',
            options: [
              'Care',
              'Contact',
              'Residence',
              'Schooling',
              'Decision-making',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'existing_order',
            label: 'Are there any existing arrangements or orders in place?',
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: ['Stability', 'Clarity', 'Urgent access', 'Other'],
          },
        ],
      },
      {
        id: 'maintenance',
        label: 'Maintenance is disputed or uncertain',
        submitLabel: 'Resolve the maintenance issue',
        fields: [
          {
            type: 'radio',
            name: 'maintenance_type',
            label:
              'Is the issue about child maintenance, spousal maintenance or both?',
            options: ['Child', 'Spousal', 'Both'],
          },
          {
            type: 'text',
            name: 'existing',
            label: 'Is there already an order or existing arrangement?',
          },
          {
            type: 'checkbox',
            name: 'concern',
            label: 'What is the main concern?',
            options: [
              'Amount',
              'Affordability',
              'Enforcement',
              'Arrears',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'property',
        label: 'There are property or accrual issues to deal with',
        submitLabel: 'Assess the property position',
        fields: [
          {
            type: 'checkbox',
            name: 'issue',
            label: 'What is the issue?',
            options: [
              'Division of assets',
              'Accrual',
              'Ownership dispute',
              'Occupancy',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'agreement_status',
            label:
              'Is there agreement on any part of the property position yet?',
          },
        ],
      },
      {
        id: 'urgent',
        label: 'The matter is becoming contested or urgent',
        submitLabel: 'Get an urgent view',
        fields: [
          {
            type: 'checkbox',
            name: 'urgency_driver',
            label: 'What is driving the urgency?',
            required: true,
            options: [
              'Children',
              'Maintenance',
              'Occupation',
              'Court dates',
              'Safety',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'formal_steps',
            label: 'Has any formal legal step already been taken?',
          },
        ],
      },
      {
        id: 'view',
        label: 'I need a practical legal view before taking the next step',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe the situation in plain language',
            required: true,
          },
          {
            type: 'text',
            name: 'priority',
            label: 'What matters most right now?',
          },
        ],
      },
    ],
  };

  /* ─── 17. Insurance Disputes ─── */
  window.RoutingFormConfigs['insurance-disputes'] = {
    department: 'General Litigation',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: false,
      roleOptions: [
        'Policyholder',
        'Director',
        'Claims contact',
        'Advisor',
        'Other',
      ],
    },
    situations: [
      {
        id: 'rejected',
        label: 'My insurance claim was rejected',
        submitLabel: 'Challenge the rejection',
        fields: [
          {
            type: 'radio',
            name: 'claim_type',
            label: 'What type of claim is involved?',
            required: true,
            options: [
              'Property',
              'Liability',
              'Business interruption',
              'Motor',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'written_repudiation',
            label: 'Have you received a written repudiation?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Challenge the rejection',
              'Understand the policy position',
              'Recover quickly',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'delay',
        label: 'The insurer is delaying or limiting the claim',
        submitLabel: 'Move the claim forward',
        fields: [
          {
            type: 'checkbox',
            name: 'issue',
            label: 'What seems to be the issue?',
            required: true,
            options: [
              'Delay',
              'Partial payment',
              'Repeated information requests',
              'Disputed quantum',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'duration',
            label: 'How long has the issue been ongoing?',
          },
        ],
      },
      {
        id: 'coverage',
        label: 'There is a dispute about what the policy covers',
        submitLabel: 'Clarify the coverage',
        fields: [
          {
            type: 'radio',
            name: 'insurer_relying_on',
            label: 'What is the insurer relying on?',
            required: true,
            options: [
              'Exclusion',
              'Condition',
              'Interpretation',
              'Non-disclosure',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'written_explanation',
            label: 'Is there a written explanation already?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'pressure',
        label: 'The claim involves major financial or operational pressure',
        submitLabel: 'Stabilise the position',
        fields: [
          {
            type: 'checkbox',
            name: 'affected',
            label: 'What is being affected?',
            required: true,
            options: [
              'Cash flow',
              'Operations',
              'Repairs',
              'Replacement',
              'Continuity',
              'Liability exposure',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'ongoing',
            label: 'Is the pressure ongoing?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a legal view before responding further',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'radio',
            name: 'stage',
            label: 'What stage is the dispute at?',
            required: true,
            options: [
              'Initial response',
              'Post-repudiation',
              'Complaint stage',
              'Pre-litigation',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'worry',
            label: 'What are you most worried about?',
            options: [
              'Cover',
              'Timing',
              'Recovery',
              'Wording',
              'Process',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'formal',
        label: 'There is already a formal complaint, summons or legal threat',
        submitLabel: 'Respond strategically',
        fields: [
          {
            type: 'text',
            name: 'received',
            label:
              'What have you received? (Summons / complaint / letter / other)',
            required: true,
          },
          {
            type: 'text',
            name: 'deadline',
            label: 'Is there a deadline already?',
          },
          {
            type: 'text',
            name: 'priority',
            label:
              'What is your priority? (Defend / negotiate / settle / other)',
          },
        ],
      },
    ],
  };

  /* ─── 18. General Civil Disputes ─── */
  window.RoutingFormConfigs['general-civil-disputes'] = {
    department: 'General Litigation',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: false,
      roleOptions: [
        'Individual',
        'Director',
        'In-house legal',
        'Advisor',
        'Other',
      ],
    },
    situations: [
      {
        id: 'bring-claim',
        label: 'I need to bring a civil claim',
        submitLabel: 'Bring the claim',
        fields: [
          {
            type: 'textarea',
            name: 'dispute',
            label: 'What is the dispute about?',
            required: true,
          },
          {
            type: 'radio',
            name: 'formal_demand',
            label: 'Has any formal demand already been sent?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Enforce rights',
              'Recover loss',
              'Stop conduct',
              'Understand the claim',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'claim-against',
        label: 'A claim has been brought against me',
        submitLabel: 'Protect my position',
        fields: [
          {
            type: 'radio',
            name: 'received',
            label: 'What did you receive?',
            required: true,
            options: ['Letter of demand', 'Summons', 'Application', 'Other'],
          },
          {
            type: 'text',
            name: 'deadline',
            label: 'Is there a deadline already?',
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What is your priority?',
            options: [
              'Defend',
              'Negotiate',
              'Settle',
              'Understand the position',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'demand-summons',
        label: 'We received a letter of demand or summons',
        submitLabel: 'Respond strategically',
        fields: [
          {
            type: 'radio',
            name: 'stage',
            label: 'What stage is the matter at?',
            required: true,
            options: ['Demand stage', 'Summons served', 'Pleadings', 'Other'],
          },
          {
            type: 'text',
            name: 'deadline_urgency',
            label: 'How urgent is the deadline?',
          },
        ],
      },
      {
        id: 'avoid-escalation',
        label: 'We want to resolve the matter without unnecessary escalation',
        submitLabel: 'Resolve constructively',
        fields: [
          {
            type: 'textarea',
            name: 'dispute',
            label: 'What is the dispute about?',
            required: true,
          },
          {
            type: 'radio',
            name: 'other_party_steps',
            label: 'Has the other side already taken formal legal steps?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most?',
            options: [
              'Speed',
              'Cost control',
              'Settlement',
              'Protecting the relationship',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'in-court',
        label: 'The dispute is already in court',
        submitLabel: 'Move the matter forward',
        fields: [
          {
            type: 'textarea',
            name: 'court_process',
            label: 'What court process has already started?',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'need',
            label: 'What do you need most right now?',
            options: [
              'Process clarity',
              'Drafting',
              'Response strategy',
              'Settlement view',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'view',
        label: 'I need a practical legal view before taking the next step',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe the situation in plain language',
            required: true,
          },
          {
            type: 'text',
            name: 'priority',
            label: 'What matters most right now?',
          },
        ],
      },
    ],
  };

  /* ─── 19. Evictions, Property & Related Proceedings ─── */
  window.RoutingFormConfigs['evictions-property-related-proceedings'] = {
    department: 'General Litigation',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: false,
      roleOptions: [
        'Owner',
        'Occupier',
        'Tenant',
        'Landlord',
        'Agent',
        'Other',
      ],
    },
    situations: [
      {
        id: 'unlawful-occupier',
        label: 'We need to evict an unlawful occupier',
        submitLabel: 'Start the eviction process',
        fields: [
          {
            type: 'radio',
            name: 'basis',
            label: 'What is the current basis of occupation?',
            required: true,
            options: ['Lease', 'Informal occupation', 'No consent', 'Other'],
          },
          {
            type: 'radio',
            name: 'notice_given',
            label: 'Has notice already been given?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Process',
              'Timing',
              'Vacant occupation',
              'Legal clarity',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'occupation-dispute',
        label: 'There is a dispute about occupation or use of property',
        submitLabel: 'Protect the position',
        fields: [
          {
            type: 'checkbox',
            name: 'issue',
            label: 'What is the issue?',
            required: true,
            options: [
              'Access',
              'Possession',
              'Occupation',
              'Use rights',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'existing_agreement',
            label: 'Is there any written agreement or prior arrangement?',
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: ['Control', 'Clarity', 'Urgent protection', 'Other'],
          },
        ],
      },
      {
        id: 'tenant-issue',
        label: 'A tenant or occupier issue is escalating',
        submitLabel: 'Stabilise the position',
        fields: [
          {
            type: 'checkbox',
            name: 'driver',
            label: 'What is driving the dispute?',
            required: true,
            options: [
              'Non-payment',
              'Refusal to vacate',
              'Conduct',
              'Access',
              'Damage',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'formal_notice',
            label: 'Has any formal notice already been sent?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'received-application',
        label: 'We received an eviction application or legal threat',
        submitLabel: 'Respond strategically',
        fields: [
          {
            type: 'radio',
            name: 'received',
            label: 'What did you receive?',
            required: true,
            options: [
              'Notice',
              'Application',
              'Summons',
              'Attorney letter',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'deadline',
            label: 'Is there a deadline already?',
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What is your priority?',
            options: [
              'Defend',
              'Respond',
              'Negotiate',
              'Urgent advice',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'in-court',
        label: 'The matter already involves court or urgent process',
        submitLabel: 'Move the matter forward',
        fields: [
          {
            type: 'textarea',
            name: 'process',
            label: 'What process has already started?',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'need',
            label: 'What do you need most right now?',
            options: [
              'Response strategy',
              'Process clarity',
              'Drafting',
              'Urgent protection',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a practical legal view before taking the next step',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe the situation in plain language',
            required: true,
          },
          {
            type: 'text',
            name: 'priority',
            label: 'What matters most right now?',
          },
        ],
      },
    ],
  };

  /* ═══════════════════════════════════════════════════════════════════════
   * CORPORATE & M&A (6 forms — Tier 2)
   * ═══════════════════════════════════════════════════════════════════════ */

  /* Shared role options for most Corporate & M&A forms */
  var CORP_MA_ROLES = [
    'Founder',
    'Director',
    'In-house legal',
    'Investor',
    'Advisor',
    'Other',
  ];

  /* ─── 20. Corporate Structuring & Governance ─── */
  window.RoutingFormConfigs['corporate-structuring-governance'] = {
    department: 'Corporate & M&A',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: CORP_MA_ROLES,
    },
    situations: [
      {
        id: 'new-structure',
        label: 'We are starting a new business or group structure',
        submitLabel: 'Build the right structure',
        fields: [
          {
            type: 'radio',
            name: 'setup_type',
            label: 'What are you setting up?',
            required: true,
            options: [
              'Company',
              'Group',
              'Holding structure',
              'Subsidiary',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'who_involved',
            label: 'Who will be involved?',
            options: [
              'Founder',
              'Co-founders',
              'Investors',
              'Family',
              'Corporate stakeholders',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Control',
              'Flexibility',
              'Tax alignment',
              'Investment readiness',
              'Other',
            ],
          },
          { type: 'text', name: 'timeline', label: 'Is there a timeline?' },
        ],
      },
      {
        id: 'restructure',
        label: 'Our current structure no longer fits the business',
        submitLabel: 'Review our structure',
        fields: [
          {
            type: 'checkbox',
            name: 'whats_changed',
            label: 'What has changed?',
            required: true,
            options: [
              'Growth',
              'New entities',
              'New shareholders',
              'Funding',
              'Operational complexity',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'pressure_point',
            label: 'What is the pressure point?',
            options: [
              'Governance',
              'Admin burden',
              'Control',
              'Tax alignment',
              'Deal readiness',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'steps_considered',
            label: 'Have any restructuring steps already been considered?',
          },
        ],
      },
      {
        id: 'shareholder-arrangements',
        label: 'We need shareholder and control arrangements in place',
        submitLabel: 'Put the right framework in place',
        fields: [
          {
            type: 'checkbox',
            name: 'coverage',
            label: 'What needs to be covered?',
            required: true,
            options: [
              'Ownership',
              'Voting',
              'Reserved matters',
              'Exits',
              'Funding obligations',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'existing_agreement',
            label: 'Is there already a shareholders’ agreement?',
            options: ['Yes', 'No', 'In progress'],
          },
          {
            type: 'text',
            name: 'disagreements',
            label: 'Are there any current areas of disagreement?',
          },
        ],
      },
      {
        id: 'deal-ready',
        label: 'We are preparing for investment, funding or a future sale',
        submitLabel: 'Get deal-ready',
        fields: [
          {
            type: 'radio',
            name: 'next_event',
            label: 'What is the next event?',
            required: true,
            options: [
              'Funding',
              'Due diligence',
              'Acquisition',
              'Sale',
              'Succession',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What concerns you most?',
            options: [
              'Structure',
              'Governance',
              'Ownership clarity',
              'Document gaps',
              'Other',
            ],
          },
          { type: 'text', name: 'timeline', label: 'Is there a timeline?' },
        ],
      },
      {
        id: 'governance-uncertainty',
        label: 'We have internal governance uncertainty',
        submitLabel: 'Stabilise the position',
        fields: [
          {
            type: 'checkbox',
            name: 'area',
            label: 'What is the area of uncertainty?',
            required: true,
            options: [
              'Decision-making',
              'Authority',
              'Reporting lines',
              'Board conduct',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'driver',
            label: 'What is driving the concern?',
            options: [
              'Growth',
              'New stakeholders',
              'Disagreement',
              'Regulatory',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a practical legal view before we make changes',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe what’s under consideration',
            required: true,
          },
          {
            type: 'text',
            name: 'priority',
            label: 'What matters most right now?',
          },
        ],
      },
    ],
  };

  /* ─── 21. Mergers, Acquisitions & Disposals ─── */
  window.RoutingFormConfigs['mergers-acquisitions-disposals'] = {
    department: 'Corporate & M&A',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: CORP_MA_ROLES,
    },
    situations: [
      {
        id: 'buying',
        label: 'We are buying a business',
        submitLabel: 'Assess the acquisition',
        fields: [
          {
            type: 'radio',
            name: 'target_type',
            label: 'What kind of target is involved?',
            required: true,
            options: ['Company', 'Business', 'Assets', 'Stake', 'Other'],
          },
          {
            type: 'radio',
            name: 'stage',
            label: 'What stage is the deal at?',
            options: [
              'Early discussions',
              'Heads of terms',
              'Diligence',
              'Documents',
              'Closing',
            ],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Speed',
              'Risk visibility',
              'Pricing protection',
              'Completion certainty',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'selling',
        label: 'We are selling a business or stake',
        submitLabel: 'Prepare the sale',
        fields: [
          {
            type: 'radio',
            name: 'process',
            label: 'What process are you preparing for?',
            required: true,
            options: [
              'Sale',
              'Stake disposal',
              'Auction',
              'Bilateral',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What concerns you most?',
            options: [
              'Valuation',
              'Buyer competition',
              'Confidentiality',
              'Diligence exposure',
              'Other',
            ],
          },
          { type: 'text', name: 'timeline', label: 'Is there a timeline?' },
        ],
      },
      {
        id: 'merging',
        label: 'We are merging or restructuring businesses',
        submitLabel: 'Structure the deal',
        fields: [
          {
            type: 'radio',
            name: 'transaction',
            label: 'What kind of transaction is involved?',
            required: true,
            options: [
              'Merger',
              'Internal reorganisation',
              'Group consolidation',
              'Joint structure',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most?',
            options: [
              'Structure',
              'Tax outcome',
              'Stakeholder alignment',
              'Speed',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'target-in-mind',
        label: 'We have a buyer, seller or target in mind',
        submitLabel: 'Move the deal forward',
        fields: [
          {
            type: 'radio',
            name: 'role',
            label: 'Are you on the buy-side or sell-side?',
            required: true,
            options: ['Buy-side', 'Sell-side'],
          },
          {
            type: 'radio',
            name: 'engagement',
            label: 'Has the other side been engaged?',
            options: ['Yes', 'Not yet'],
          },
          {
            type: 'text',
            name: 'priority',
            label: 'What matters most right now?',
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a legal view before terms are locked in',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe the situation in plain language',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most worried about?',
            options: [
              'Structure',
              'Liabilities',
              'Pricing',
              'Conditions',
              'Future obligations',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'closing',
        label: 'We are close to signing or closing',
        submitLabel: 'Protect the closing process',
        fields: [
          {
            type: 'radio',
            name: 'stage',
            label: 'What is the immediate stage?',
            required: true,
            options: [
              'Final documents',
              'Conditions precedent',
              'Closing mechanics',
              'Post-closing',
              'Other',
            ],
          },
          { type: 'text', name: 'deadline', label: 'Is there a deadline?' },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Risk',
              'Completion',
              'Drafting precision',
              'Stakeholder alignment',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 22. Due Diligence & Deal Readiness ─── */
  window.RoutingFormConfigs['due-diligence-deal-readiness'] = {
    department: 'Corporate & M&A',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: CORP_MA_ROLES,
    },
    situations: [
      {
        id: 'buyer-dd',
        label: 'We need buyer-side due diligence support',
        submitLabel: 'Assess the target',
        fields: [
          {
            type: 'radio',
            name: 'target',
            label: 'What kind of target is involved?',
            required: true,
            options: ['Company', 'Business', 'Assets', 'Stake', 'Other'],
          },
          {
            type: 'radio',
            name: 'stage',
            label: 'What stage is the deal at?',
            options: [
              'Early discussions',
              'Heads of terms',
              'Diligence',
              'Documents',
              'Closing',
            ],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Speed',
              'Risk visibility',
              'Pricing protection',
              'Completion certainty',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'sale-prep',
        label: 'We are preparing for a sale or investment process',
        submitLabel: 'Get deal-ready',
        fields: [
          {
            type: 'radio',
            name: 'process',
            label: 'What process are you preparing for?',
            required: true,
            options: [
              'Sale',
              'Investment',
              'Merger',
              'Internal review',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What concerns you most?',
            options: [
              'Missing documents',
              'Governance gaps',
              'Contract issues',
              'Ownership clarity',
              'Other',
            ],
          },
          { type: 'text', name: 'timeline', label: 'Is there a timeline?' },
        ],
      },
      {
        id: 'pre-terms',
        label: 'We need a legal risk review before terms are agreed',
        submitLabel: 'Review the risk',
        fields: [
          {
            type: 'text',
            name: 'deal_type',
            label: 'What kind of deal is this?',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most worried about?',
            options: [
              'Structure',
              'Liabilities',
              'Approvals',
              'Ownership',
              'Contracts',
              'Other',
            ],
          },
          { type: 'text', name: 'deadline', label: 'Is there a deadline?' },
        ],
      },
      {
        id: 'records',
        label: 'Our documents and records are not where they should be',
        submitLabel: 'Fix the gaps',
        fields: [
          {
            type: 'checkbox',
            name: 'attention',
            label: 'What needs attention most?',
            required: true,
            options: [
              'Registers',
              'Resolutions',
              'Agreements',
              'Approvals',
              'Employment docs',
              'IP',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'live_transaction',
            label: 'Is there a live transaction already?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'need',
            label: 'What do you need most?',
            options: [
              'Clean-up',
              'Prioritisation',
              'Readiness review',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'time-pressure',
        label: 'We are under time pressure',
        submitLabel: 'Prioritise the review',
        fields: [
          {
            type: 'checkbox',
            name: 'urgency',
            label: 'What is driving the urgency?',
            required: true,
            options: [
              'Signing',
              'Funding',
              'Buyer questions',
              'Investor diligence',
              'Internal deadline',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What needs to be assessed first?',
            options: [
              'Structure',
              'Ownership',
              'Contracts',
              'Disputes',
              'Compliance',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a practical view before the deal moves further',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe the situation in plain language',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most worried about?',
            options: [
              'Timing',
              'Leverage',
              'Missing documents',
              'Hidden risk',
              'Value erosion',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 23. Investment, Funding & Capital Raising ─── */
  window.RoutingFormConfigs['investment-funding-capital-raising'] = {
    department: 'Corporate & M&A',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: CORP_MA_ROLES,
    },
    situations: [
      {
        id: 'raising',
        label: 'We are raising capital for growth',
        submitLabel: 'Prepare the raise',
        fields: [
          {
            type: 'radio',
            name: 'stage',
            label: 'What stage is the business at?',
            required: true,
            options: ['Early-stage', 'Growth', 'Established', 'Other'],
          },
          {
            type: 'radio',
            name: 'capital_type',
            label: 'What kind of capital are you raising?',
            options: ['Equity', 'Strategic investment', 'Mixed', 'Not sure'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Speed',
              'Control',
              'Valuation',
              'Investor readiness',
              'Other',
            ],
          },
          { type: 'text', name: 'timeline', label: 'Is there a timeline?' },
        ],
      },
      {
        id: 'investor',
        label: 'We are bringing in an investor',
        submitLabel: 'Structure the investment',
        fields: [
          {
            type: 'radio',
            name: 'investor_type',
            label: 'What type of investor is involved?',
            required: true,
            options: [
              'Angel',
              'Strategic',
              'Private',
              'Existing shareholder',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'to_agree',
            label: 'What needs to be agreed?',
            options: [
              'Ownership',
              'Governance',
              'Rights',
              'Future funding',
              'Exits',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'term_sheet',
            label: 'Is there already a term sheet or heads of terms?',
          },
        ],
      },
      {
        id: 'term-sheet',
        label: 'We received a term sheet',
        submitLabel: 'Review the terms',
        fields: [
          {
            type: 'radio',
            name: 'stage',
            label: 'What stage is the process at?',
            required: true,
            options: [
              'Early discussion',
              'Live negotiation',
              'Document drafting',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What concerns you most?',
            options: [
              'Control',
              'Economics',
              'Investor protections',
              'Future rounds',
              'Exits',
              'Other',
            ],
          },
          { type: 'text', name: 'deadline', label: 'Is there a deadline?' },
        ],
      },
      {
        id: 'funding-docs',
        label: 'We need funding documents that match the commercial deal',
        submitLabel: 'Build the framework',
        fields: [
          {
            type: 'checkbox',
            name: 'documents',
            label: 'What documents are needed?',
            required: true,
            options: [
              'Investment agreement',
              'Shareholder updates',
              'Subscription docs',
              'Governance docs',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'terms_agreed',
            label: 'Are the commercial terms already agreed?',
            options: ['Yes', 'Mostly', 'Not yet'],
          },
          {
            type: 'checkbox',
            name: 'attention',
            label: 'What needs the most attention?',
            options: [
              'Rights',
              'Governance',
              'Completion mechanics',
              'Future protections',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'risk-review',
        label: 'We want to understand the risk before we commit',
        submitLabel: 'Assess the risk',
        fields: [
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most worried about?',
            required: true,
            options: [
              'Dilution',
              'Control',
              'Investor rights',
              'Valuation pressure',
              'Future rounds',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'live_process',
            label: 'Is this linked to a live funding process already?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a practical legal view before this moves further',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe the situation in plain language',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'pressure_point',
            label: 'What is the pressure point?',
            options: [
              'Timing',
              'Structure',
              'Governance',
              'Investor expectations',
              'Risk',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 24. Joint Ventures & Strategic Partnerships ─── */
  window.RoutingFormConfigs['joint-ventures-strategic-partnerships'] = {
    department: 'Corporate & M&A',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: CORP_MA_ROLES,
    },
    situations: [
      {
        id: 'jv',
        label: 'We are entering a joint venture',
        submitLabel: 'Structure the venture',
        fields: [
          {
            type: 'radio',
            name: 'jv_type',
            label: 'What type of venture is this?',
            required: true,
            options: ['Equity JV', 'Contractual JV', 'Project-based', 'Other'],
          },
          { type: 'text', name: 'parties', label: 'Who are the parties?' },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Structure',
              'Control',
              'Contributions',
              'Funding',
              'Exit',
              'Other',
            ],
          },
          { type: 'text', name: 'timeline', label: 'Is there a timeline?' },
        ],
      },
      {
        id: 'partnership',
        label: 'We are forming a strategic partnership',
        submitLabel: 'Build the framework',
        fields: [
          {
            type: 'radio',
            name: 'purpose',
            label: 'What is the purpose of the partnership?',
            required: true,
            options: [
              'Distribution',
              'Delivery',
              'Technology',
              'Market access',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'to_agree',
            label: 'What needs to be agreed?',
            options: [
              'Scope',
              'Exclusivity',
              'Performance',
              'IP',
              'Commercial terms',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'draft',
            label: 'Is there already a draft agreement?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'contributions',
        label: 'We need clarity on who contributes what',
        submitLabel: 'Clarify contributions',
        fields: [
          {
            type: 'checkbox',
            name: 'contributions',
            label: 'What is each side contributing?',
            required: true,
            options: [
              'Capital',
              'Assets',
              'Services',
              'Know-how',
              'Customer access',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'disagreements',
            label: 'Are there any current disagreements?',
          },
          {
            type: 'checkbox',
            name: 'need',
            label: 'What do you need most?',
            options: [
              'Clear obligations',
              'Valuation of inputs',
              'Control rights',
              'Performance standards',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'control',
        label: 'We are worried about control and decision-making',
        submitLabel: 'Protect control',
        fields: [
          {
            type: 'checkbox',
            name: 'concern',
            label: 'What is the concern?',
            required: true,
            options: [
              'Governance',
              'Board rights',
              'Reserved matters',
              'Approvals',
              'Deadlock',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'governance_framework',
            label: 'Is there already a draft governance framework?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most?',
            options: [
              'Control',
              'Flexibility',
              'Dispute prevention',
              'Speed of decision-making',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'exit',
        label: 'We need a workable exit route from the start',
        submitLabel: 'Plan the exit',
        fields: [
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you worried about most?',
            required: true,
            options: [
              'Separation',
              'Buy-out',
              'Deadlock',
              'Underperformance',
              'Change of control',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'exit_mechanism',
            label: 'Is there already a proposed exit mechanism?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a practical legal view before we proceed',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe the situation in plain language',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most worried about?',
            options: [
              'Control',
              'Vagueness',
              'Performance',
              'IP',
              'Exit',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 25. Commercial Agreements & Risk Allocation ─── */
  window.RoutingFormConfigs['commercial-agreements-risk-allocation'] = {
    department: 'Corporate & M&A',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Founder',
        'Director',
        'In-house legal',
        'Commercial lead',
        'Advisor',
        'Other',
      ],
    },
    situations: [
      {
        id: 'draft-review',
        label: 'We need a key commercial agreement drafted or reviewed',
        submitLabel: 'Review the agreement',
        fields: [
          {
            type: 'radio',
            name: 'agreement_type',
            label: 'What type of agreement is involved?',
            required: true,
            options: [
              'Supply',
              'Services',
              'Distribution',
              'Agency',
              'Strategic arrangement',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'draft_exists',
            label: 'Is there already a draft?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Speed',
              'Protection',
              'Negotiation support',
              'Practical clarity',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'risk-allocation',
        label: 'We need better risk allocation in an existing deal',
        submitLabel: 'Strengthen the terms',
        fields: [
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What concerns you most?',
            required: true,
            options: [
              'Liability',
              'Indemnities',
              'Payment',
              'Performance',
              'Termination',
              'Exclusivity',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'signed',
            label: 'Is the agreement already signed?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'protect',
            label: 'What needs to be protected?',
            options: [
              'Revenue',
              'Continuity',
              'Control',
              'Relationship',
              'Future leverage',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'new-arrangement',
        label: 'We are entering a new supply, service or strategic arrangement',
        submitLabel: 'Structure the arrangement',
        fields: [
          {
            type: 'radio',
            name: 'purpose',
            label: 'What is the arrangement for?',
            required: true,
            options: [
              'Supply',
              'Services',
              'Operations',
              'Market access',
              'Technology',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'pressure',
            label: 'What is the pressure point?',
            options: [
              'Scope',
              'Pricing',
              'Performance',
              'Liability',
              'Termination',
              'Other',
            ],
          },
          { type: 'text', name: 'timeline', label: 'Is there a timeline?' },
        ],
      },
      {
        id: 'linked-deal',
        label:
          'The agreement needs to support funding, investment or a transaction',
        submitLabel: 'Align the documents',
        fields: [
          {
            type: 'radio',
            name: 'wider_deal',
            label: 'What wider deal is this linked to?',
            required: true,
            options: [
              'Funding',
              'Investment',
              'Acquisition',
              'Sale',
              'Joint venture',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you worried about?',
            options: [
              'Diligence exposure',
              'Misalignment',
              'Value erosion',
              'Weak protections',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'future-disputes',
        label: 'We are worried about future disputes',
        submitLabel: 'Reduce the risk',
        fields: [
          {
            type: 'checkbox',
            name: 'risky',
            label: 'What feels unclear or risky?',
            required: true,
            options: [
              'Scope',
              'Obligations',
              'Approvals',
              'Payment',
              'Change control',
              'Exit',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'in_use',
            label: 'Is the agreement already being used in practice?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most?',
            options: [
              'Prevent disputes',
              'Strengthen leverage',
              'Improve clarity',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a practical legal view before this moves further',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe the situation in plain language',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most worried about?',
            options: [
              'Risk',
              'Vagueness',
              'Performance',
              'Liability',
              'Future disputes',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ═══════════════════════════════════════════════════════════════════════
   * CONVEYANCING (5 forms — Tier 2)
   * ═══════════════════════════════════════════════════════════════════════ */

  /* ─── 26. Property Transfers ─── */
  window.RoutingFormConfigs['buying-and-selling-property'] = {
    department: 'Conveyancing',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: false,
      roleOptions: ['Buyer', 'Seller', 'Agent', 'Executor', 'Trustee', 'Other'],
    },
    situations: [
      {
        id: 'buying-selling',
        label: 'We are buying or selling property',
        submitLabel: 'Move the transfer forward',
        fields: [
          {
            type: 'radio',
            name: 'side',
            label: 'Are you the buyer or seller?',
            required: true,
            options: ['Buyer', 'Seller', 'Both involved'],
          },
          {
            type: 'radio',
            name: 'agreement_signed',
            label: 'Has the sale agreement already been signed?',
            options: ['Yes', 'No', 'In progress'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Timing',
              'Process clarity',
              'Document support',
              'Avoiding delays',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'estate-divorce',
        label: 'The property forms part of an estate or divorce',
        submitLabel: 'Handle it properly',
        fields: [
          {
            type: 'radio',
            name: 'context',
            label: 'What is the wider context?',
            required: true,
            options: ['Deceased estate', 'Divorce settlement', 'Both'],
          },
          {
            type: 'text',
            name: 'processes',
            label: 'Are the underlying processes already underway?',
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What concerns you most?',
            options: [
              'Process sequencing',
              'Documents',
              'Timing',
              'Tax / cost implications',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'business-trust',
        label: 'The transfer involves a business, trust or commercial entity',
        submitLabel: 'Structure the transfer',
        fields: [
          {
            type: 'radio',
            name: 'structure',
            label: 'What kind of structure is involved?',
            required: true,
            options: ['Trust', 'Company', 'Property-owning entity', 'Other'],
          },
          {
            type: 'radio',
            name: 'authorisations',
            label:
              'Are the necessary internal authorisations or resolutions already in place?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Process clarity',
              'Tax view',
              'Structuring',
              'Timing',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'delays',
        label: 'There are delays we need to resolve',
        submitLabel: 'Unblock the transfer',
        fields: [
          {
            type: 'checkbox',
            name: 'cause',
            label: 'What seems to be causing the delay?',
            required: true,
            options: [
              'Finance',
              'Documents',
              'Bank',
              'Third-party signatures',
              'Municipality',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'duration',
            label: 'How long has the delay been ongoing?',
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a practical legal view before proceeding',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'radio',
            name: 'stage',
            label: 'What stage are you at?',
            required: true,
            options: [
              'Pre-agreement',
              'Post-agreement',
              'Pre-registration',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most worried about?',
            options: [
              'Costs',
              'Timing',
              'Obligations',
              'Compliance',
              'Risk',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'process-clarity',
        label: 'We want a clearer view of the process and timeline',
        submitLabel: 'Map the process',
        fields: [
          {
            type: 'radio',
            name: 'stage',
            label: 'What stage are you currently at?',
            required: true,
            options: [
              'Pre-sale',
              'Sale agreed',
              'Mid-process',
              'Pre-registration',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'expect',
            label: 'What do you most want to understand?',
            options: [
              'Steps',
              'Costs',
              'Timeframes',
              'Documents',
              'Responsibilities',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 27. Bond Registrations & Cancellations ─── */
  window.RoutingFormConfigs['bond-registrations-cancellations'] = {
    department: 'Conveyancing',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: false,
      roleOptions: [
        'Buyer',
        'Seller',
        'Bank client',
        'Agent',
        'Executor',
        'Other',
      ],
    },
    situations: [
      {
        id: 'new-bond',
        label: 'We need a new bond registered',
        submitLabel: 'Register the bond',
        fields: [
          {
            type: 'radio',
            name: 'finance_approved',
            label: 'Has finance already been approved?',
            required: true,
            options: ['Yes', 'No', 'Conditional'],
          },
          {
            type: 'radio',
            name: 'linked_transfer',
            label: 'Is there a linked property transfer?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Timing',
              'Document support',
              'Registration progress',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'cancel-bond',
        label: 'We need an existing bond cancelled',
        submitLabel: 'Cancel the bond',
        fields: [
          {
            type: 'radio',
            name: 'linked_transfer',
            label: 'Is there a property transfer linked to the cancellation?',
            required: true,
            options: ['Yes', 'No'],
          },
          {
            type: 'radio',
            name: 'started',
            label: 'Has the cancellation process already started?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'concern',
            label: 'What is the main concern?',
            options: [
              'Timing',
              'Coordination',
              'Outstanding requirements',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'timing',
        label: 'The transfer and bond timelines are not aligned',
        submitLabel: 'Align the timelines',
        fields: [
          {
            type: 'checkbox',
            name: 'cause',
            label: 'What is causing the timing pressure?',
            required: true,
            options: [
              'Finance',
              'Guarantees',
              'Linked registration',
              'Bank delay',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'date_fixed',
            label: 'Is the registration date already fixed?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'bank-delays',
        label: 'There is a delay with bank or document requirements',
        submitLabel: 'Unblock the bond',
        fields: [
          {
            type: 'checkbox',
            name: 'cause',
            label: 'What seems to be causing the delay?',
            required: true,
            options: [
              'Bank response',
              'Guarantees',
              'Missing documents',
              'Settlement',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'duration',
            label: 'How long has the delay been ongoing?',
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a legal view before proceeding',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'radio',
            name: 'stage',
            label: 'What stage are you at?',
            required: true,
            options: ['Approval', 'Post-approval', 'Pre-registration', 'Other'],
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most worried about?',
            options: [
              'Timing',
              'Obligations',
              'Finance',
              'Costs',
              'Risk',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'process-clarity',
        label: 'We want clearer process communication',
        submitLabel: 'Get clear on next steps',
        fields: [
          {
            type: 'radio',
            name: 'stage',
            label: 'What stage are you at?',
            required: true,
            options: [
              'Pre-registration',
              'Mid-process',
              'Awaiting completion',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'want_clarity',
            label: 'What do you most want clarity on?',
            options: [
              'Next steps',
              'Documents',
              'Timeframes',
              'Costs',
              'Responsibilities',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 28. Estate, Divorce & Trust-Related Property Transfers ─── */
  window.RoutingFormConfigs['estate-property-transfers'] = {
    department: 'Conveyancing',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: false,
      roleOptions: [
        'Executor',
        'Beneficiary',
        'Buyer',
        'Seller',
        'Trustee',
        'Other',
      ],
    },
    situations: [
      {
        id: 'estate',
        label: 'The property forms part of a deceased estate',
        submitLabel: 'Move the estate transfer forward',
        fields: [
          {
            type: 'radio',
            name: 'executor_appointed',
            label: 'Has an executor been appointed?',
            required: true,
            options: ['Yes', 'No', 'In progress'],
          },
          {
            type: 'radio',
            name: 'stage',
            label:
              'Has the property already been sold or is transfer still being planned?',
            options: ['Sold', 'Planned', 'Unsure'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Process clarity',
              'Timing',
              'Required documents',
              'Registration',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'divorce',
        label: 'The transfer follows a divorce or settlement',
        submitLabel: 'Execute the settlement transfer',
        fields: [
          {
            type: 'radio',
            name: 'settlement',
            label: 'Is there a signed settlement or court order?',
            required: true,
            options: ['Yes', 'No', 'In progress'],
          },
          {
            type: 'radio',
            name: 'ownership_agreed',
            label: 'Has the ownership change already been agreed?',
            options: ['Yes', 'Partially', 'No'],
          },
          {
            type: 'checkbox',
            name: 'concern',
            label: 'What is your main concern?',
            options: ['Timing', 'Documents', 'Transfer process', 'Other'],
          },
        ],
      },
      {
        id: 'trust',
        label: 'The property is held in a trust or other structure',
        submitLabel: 'Structure the transfer',
        fields: [
          {
            type: 'radio',
            name: 'structure',
            label: 'What structure is involved?',
            required: true,
            options: ['Trust', 'Company', 'Joint ownership', 'Other'],
          },
          {
            type: 'radio',
            name: 'resolutions',
            label:
              'Are the required resolutions or approvals already in place?',
            options: ['Yes', 'No', 'In progress'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: ['Process clarity', 'Authority', 'Timing', 'Other'],
          },
        ],
      },
      {
        id: 'sequencing',
        label: 'There is uncertainty about what must happen first',
        submitLabel: 'Map the sequence',
        fields: [
          {
            type: 'radio',
            name: 'context',
            label: 'What is the wider context?',
            required: true,
            options: ['Estate', 'Divorce', 'Trust', 'Mixed ownership', 'Other'],
          },
          {
            type: 'checkbox',
            name: 'unclear',
            label: 'What is unclear?',
            options: ['Authority', 'Documents', 'Sequence', 'Timing', 'Other'],
          },
        ],
      },
      {
        id: 'delays',
        label: 'There is a delay holding the transfer up',
        submitLabel: 'Unblock the transfer',
        fields: [
          {
            type: 'checkbox',
            name: 'cause',
            label: 'What seems to be causing the delay?',
            required: true,
            options: [
              'Estate papers',
              'Settlement documents',
              'Trust approvals',
              'Missing documents',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'duration',
            label: 'How long has the delay been ongoing?',
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a practical legal view before proceeding',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe the situation in plain language',
            required: true,
          },
          {
            type: 'text',
            name: 'priority',
            label: 'What matters most right now?',
          },
        ],
      },
    ],
  };

  /* ─── 29. Property Due Diligence & Compliance ─── */
  window.RoutingFormConfigs['property-due-diligence-compliance'] = {
    department: 'Conveyancing',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: false,
      roleOptions: ['Buyer', 'Seller', 'Agent', 'Executor', 'Trustee', 'Other'],
    },
    situations: [
      {
        id: 'check',
        label: 'We need the property checked before we proceed',
        submitLabel: 'Run the due diligence',
        fields: [
          {
            type: 'radio',
            name: 'stage',
            label: 'What stage is the deal at?',
            required: true,
            options: ['Offer', 'Signed agreement', 'Pre-transfer', 'Other'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Title clarity',
              'Compliance',
              'Timing',
              'Overall risk',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'title',
        label: 'There may be title or registration issues',
        submitLabel: 'Investigate the title',
        fields: [
          {
            type: 'checkbox',
            name: 'concern',
            label: 'What is the concern?',
            required: true,
            options: [
              'Title condition',
              'Ownership',
              'Endorsement',
              'Restriction',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'formally_raised',
            label: 'Has the issue already been raised formally?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'compliance',
        label: 'Compliance requirements may delay the deal',
        submitLabel: 'Clear the compliance',
        fields: [
          {
            type: 'checkbox',
            name: 'issue',
            label: 'What seems to be the issue?',
            required: true,
            options: [
              'Certificates',
              'Approvals',
              'Municipal matters',
              'Missing documents',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'target_timeline',
            label: 'Is there already a target registration timeline?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a legal view before signing',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most worried about?',
            required: true,
            options: [
              'Timing',
              'Title',
              'Compliance',
              'Obligations',
              'Risk',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'delays',
        label: 'There is already a problem holding the deal up',
        submitLabel: 'Resolve the problem',
        fields: [
          {
            type: 'checkbox',
            name: 'cause',
            label: 'What seems to be causing the delay?',
            required: true,
            options: [
              'Documents',
              'Title issue',
              'Compliance',
              'Municipal issue',
              'Third-party response',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'duration',
            label: 'How long has the delay been ongoing?',
          },
        ],
      },
      {
        id: 'next-steps',
        label: 'We want a clearer picture of what still needs to happen',
        submitLabel: 'Get clear on next steps',
        fields: [
          {
            type: 'radio',
            name: 'instructed',
            label:
              'Is the matter already instructed or still at pre-instruction stage?',
            required: true,
            options: ['Instructed', 'Pre-instruction', 'Other'],
          },
          {
            type: 'checkbox',
            name: 'clarity',
            label: 'What do you need clarity on most?',
            options: ['Requirements', 'Risk', 'Timing', 'Next steps', 'Other'],
          },
        ],
      },
    ],
  };

  /* ─── 30. Anti-Nuptial Contracts (Conveyancing — pre-marital deed) ─── */
  /* Note: distinct from the Family Law ANC config — this entry uses the
     Conveyancing contact block (Bride / Groom / Partner / Other) and treats
     "company" as Partner name. */
  window.RoutingFormConfigs['anti-nuptial-contracts'] = {
    department: 'Conveyancing',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Partner name',
      companyRequired: false,
      roleOptions: ['Bride', 'Groom', 'Partner', 'Other'],
    },
    situations: [
      {
        id: 'pre-wedding',
        label: 'We need an anti-nuptial contract before our wedding',
        submitLabel: 'Start the ANC process',
        fields: [
          {
            type: 'date',
            name: 'wedding_date',
            label: 'Wedding date',
            required: true,
          },
          {
            type: 'radio',
            name: 'system_decided',
            label: 'Have you already decided on a matrimonial property system?',
            options: ['Yes', 'No', 'Still deciding'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Speed',
              'Understanding the options',
              'Getting the contract signed',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'understand',
        label: 'We want to understand our matrimonial property options',
        submitLabel: 'Understand the options',
        fields: [
          {
            type: 'radio',
            name: 'major_assets',
            label: 'Are there any major assets or business interests already?',
            required: true,
            options: ['Yes', 'No', 'Some'],
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most concerned about?',
            options: [
              'Asset protection',
              'Fairness',
              'Accrual',
              'Simplicity',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'accrual',
        label: 'We want to exclude accrual or include it properly',
        submitLabel: 'Structure accrual',
        fields: [
          {
            type: 'radio',
            name: 'assets_discussed',
            label:
              'Have you already discussed which assets should be excluded?',
            required: true,
            options: ['Yes', 'No', 'Partially'],
          },
          {
            type: 'radio',
            name: 'existing_interests',
            label:
              'Are there businesses, trusts or significant existing assets involved?',
            options: ['Yes', 'No', 'Unsure'],
          },
        ],
      },
      {
        id: 'existing-interests',
        label: 'There are existing assets, businesses or trusts involved',
        submitLabel: 'Structure it properly',
        fields: [
          {
            type: 'checkbox',
            name: 'involved',
            label: 'What is involved?',
            required: true,
            options: ['Property', 'Business', 'Trust', 'Investments', 'Other'],
          },
          {
            type: 'text',
            name: 'protection',
            label: 'What needs to be protected or clarified?',
          },
        ],
      },
      {
        id: 'urgent',
        label: 'The wedding is close and timing matters',
        submitLabel: 'Move quickly',
        fields: [
          {
            type: 'date',
            name: 'wedding_date',
            label: 'Wedding date',
            required: true,
          },
          {
            type: 'radio',
            name: 'started',
            label: 'Has any ANC process already started?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'concern',
            label: 'What is the main concern?',
            options: ['Timing', 'Drafting', 'Signing', 'Registration', 'Other'],
          },
        ],
      },
      {
        id: 'view',
        label: 'We need a practical legal view before we proceed',
        submitLabel: 'Get an opinion',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe the situation in plain language',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most worried about?',
            options: [
              'Accrual',
              'Asset protection',
              'Timing',
              'Business interests',
              'Future consequences',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ═══════════════════════════════════════════════════════════════════════
   * CORPORATE DISPUTES (6 forms — Tier 2)
   * ═══════════════════════════════════════════════════════════════════════ */

  /* ─── 31. Business Rescue, Restructuring & Insolvency Disputes ─── */
  window.RoutingFormConfigs[
    'business-rescue-restructuring-insolvency-disputes'
  ] = {
    department: 'Corporate Disputes',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Director',
        'Executive',
        'Creditor',
        'In-house legal',
        'Advisor',
        'Other',
      ],
    },
    situations: [
      {
        id: 'financial-pressure',
        label: 'The business is under severe financial pressure',
        submitLabel: 'Stabilise the business',
        fields: [
          {
            type: 'checkbox',
            name: 'concern',
            label: 'What is the main concern?',
            required: true,
            options: [
              'Cash flow',
              'Creditor pressure',
              'Governance',
              'Rescue planning',
              'Looming liquidation',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'trading',
            label: 'Is the business still trading?',
            options: ['Yes', 'No', 'Partially'],
          },
          {
            type: 'radio',
            name: 'formal_process',
            label: 'Has any formal process started?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Stabilise the position',
              'Assess rescue options',
              'Protect rights',
              'Urgent action',
            ],
          },
        ],
      },
      {
        id: 'rescue-dispute',
        label: 'We’re dealing with a business rescue dispute',
        submitLabel: 'Protect the position',
        fields: [
          {
            type: 'checkbox',
            name: 'disputed',
            label: 'What is being disputed?',
            required: true,
            options: [
              'Rescue practitioner conduct',
              'Voting',
              'Rescue plan',
              'Implementation',
              'Control',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'stage',
            label: 'What stage is the process at?',
          },
          {
            type: 'radio',
            name: 'aligned',
            label: 'Are key stakeholders aligned?',
            options: ['Yes', 'Partially', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What is your priority?',
            options: [
              'Protect the business',
              'Protect creditor position',
              'Assess options',
              'Urgent response',
            ],
          },
        ],
      },
      {
        id: 'restructuring',
        label: 'A restructuring or compromise is being contested',
        submitLabel: 'Move it forward',
        fields: [
          {
            type: 'text',
            name: 'restructuring_type',
            label: 'What type of restructuring is involved?',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'pressure',
            label: 'What is the pressure point?',
            options: [
              'Approval',
              'Implementation',
              'Stakeholder objection',
              'Funding',
              'Enforceability',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'proposal_circulated',
            label: 'Has any formal proposal been circulated?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'outcome',
            label: 'What outcome do you want?',
            options: [
              'Move forward',
              'Defend position',
              'Negotiate',
              'Assess leverage',
            ],
          },
        ],
      },
      {
        id: 'liquidation',
        label: 'Liquidation or insolvency fallout is driving the dispute',
        submitLabel: 'Protect the recovery',
        fields: [
          {
            type: 'checkbox',
            name: 'issue',
            label: 'What is the issue?',
            required: true,
            options: [
              'Claims',
              'Control',
              'Asset recovery',
              'Competing stakeholder positions',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'liquidation_started',
            label: 'Has liquidation started?',
            options: ['Yes', 'No', 'Imminent'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What is your priority?',
            options: [
              'Protect position',
              'Recover value',
              'Respond strategically',
              'Urgent advice',
            ],
          },
        ],
      },
      {
        id: 'funding',
        label: 'Funding or post-commencement finance is the issue',
        submitLabel: 'Resolve the funding issue',
        fields: [
          {
            type: 'checkbox',
            name: 'pressure',
            label: 'What is the funding pressure?',
            required: true,
            options: [
              'Access to finance',
              'Priority concerns',
              'Stakeholder challenge',
              'Repayment risk',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'in_rescue',
            label: 'Is the business in rescue already?',
            options: ['Yes', 'No', 'In progress'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Secure funding',
              'Protect position',
              'Assess leverage',
              'Urgent advice',
            ],
          },
        ],
      },
      {
        id: 'strategy',
        label: 'We need a strategy before things worsen',
        submitLabel: 'Get a strategy',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe what’s happening in plain language',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'urgency',
            label: 'What is driving the urgency?',
            options: [
              'Cash flow',
              'Stakeholder conflict',
              'Creditor pressure',
              'Funding',
              'Continuity',
              'Other',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 32. Urgent Relief & Business Protection ─── */
  window.RoutingFormConfigs['urgent-relief-business-protection'] = {
    department: 'Corporate Disputes',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Director',
        'Executive',
        'In-house legal',
        'Commercial manager',
        'Advisor',
        'Other',
      ],
    },
    situations: [
      {
        id: 'urgent-court-relief',
        label: 'We need urgent court relief',
        submitLabel: 'Apply urgently',
        fields: [
          {
            type: 'checkbox',
            name: 'protect',
            label: 'What needs immediate protection?',
            required: true,
            options: [
              'Assets',
              'Operations',
              'Control',
              'Information',
              'Funding',
              'Reputation',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'legal_step_taken',
            label: 'Has any legal step already been taken?',
            options: ['Yes', 'No'],
          },
          {
            type: 'text',
            name: 'deadline',
            label: 'What is the deadline or urgency trigger?',
          },
          {
            type: 'checkbox',
            name: 'outcome',
            label: 'What outcome matters most right now?',
            options: [
              'Stop the harm',
              'Preserve position',
              'Assess urgent options',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'assets-at-risk',
        label: 'Assets, information or control are at risk',
        submitLabel: 'Protect the position',
        fields: [
          {
            type: 'checkbox',
            name: 'at_risk',
            label: 'What is at risk?',
            required: true,
            options: [
              'Assets',
              'Confidential information',
              'Company control',
              'Customer relationships',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'timing',
            label: 'Is the risk current or imminent?',
            options: ['Current', 'Imminent', 'Both'],
          },
          {
            type: 'radio',
            name: 'harm_caused',
            label: 'Has the issue already caused harm?',
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What is your priority?',
            options: ['Protect now', 'Assess options', 'Urgent action'],
          },
        ],
      },
      {
        id: 'counterparty-action',
        label: 'A counterparty is about to take harmful action',
        submitLabel: 'Stop the action',
        fields: [
          {
            type: 'text',
            name: 'action',
            label: 'What action are they about to take?',
            required: true,
          },
          {
            type: 'radio',
            name: 'notice_given',
            label: 'Has notice been given already?',
            options: ['Yes', 'No'],
          },
          {
            type: 'text',
            name: 'commercial_harm',
            label: 'What commercial harm are you trying to avoid?',
          },
          {
            type: 'checkbox',
            name: 'outcome',
            label: 'What outcome do you want?',
            options: [
              'Stop the action',
              'Delay it',
              'Assess leverage',
              'Urgent advice',
            ],
          },
        ],
      },
      {
        id: 'rescue-escalation',
        label: 'The dispute is escalating inside a rescue or distress event',
        submitLabel: 'Contain the escalation',
        fields: [
          {
            type: 'checkbox',
            name: 'driver',
            label: 'What is driving the escalation?',
            required: true,
            options: [
              'Creditor pressure',
              'Rescue conflict',
              'Governance',
              'Enforcement',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'represented',
            label: 'Are both sides already legally represented?',
            options: ['Yes', 'No'],
          },
          {
            type: 'radio',
            name: 'court_started',
            label: 'Has any court process started?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most?',
            options: [
              'Containment',
              'Leverage',
              'Continuity',
              'Urgent response',
            ],
          },
        ],
      },
      {
        id: 'continuity',
        label: 'Funding or continuity is under immediate threat',
        submitLabel: 'Protect continuity',
        fields: [
          {
            type: 'checkbox',
            name: 'threat',
            label: 'What is under threat?',
            required: true,
            options: [
              'Liquidity',
              'Finance access',
              'Operations',
              'Supply continuity',
              'Stakeholder support',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'rescue_started',
            label: 'Has any formal rescue or restructuring process started?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What is your priority?',
            options: [
              'Preserve continuity',
              'Protect funding',
              'Assess options',
              'Urgent action',
            ],
          },
        ],
      },
      {
        id: 'received-application',
        label: 'We received an urgent application or legal threat',
        submitLabel: 'Respond strategically',
        fields: [
          {
            type: 'radio',
            name: 'received',
            label: 'What did you receive?',
            required: true,
            options: [
              'Urgent application',
              'Letter of demand',
              'Attorney letter',
              'Summons',
              'Other',
            ],
          },
          { type: 'text', name: 'deadline', label: 'Deadline stated' },
          {
            type: 'radio',
            name: 'priority',
            label: 'Your priority',
            options: ['Defend', 'Negotiate', 'Urgent response', 'Not sure'],
          },
        ],
      },
    ],
  };

  /* ─── 33. Fraud, Misrepresentation & Asset Recovery ─── */
  window.RoutingFormConfigs['fraud-misrepresentation-asset-recovery'] = {
    department: 'Corporate Disputes',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Director',
        'Executive',
        'In-house legal',
        'Finance',
        'Advisor',
        'Other',
      ],
    },
    situations: [
      {
        id: 'suspect-fraud',
        label: 'We suspect fraud or dishonest conduct',
        submitLabel: 'Investigate strategically',
        fields: [
          {
            type: 'checkbox',
            name: 'concern',
            label: 'What is the concern?',
            required: true,
            options: [
              'Fraud',
              'Concealment',
              'Misuse of funds',
              'False representations',
              'Internal misconduct',
              'Other',
            ],
          },
          { type: 'text', name: 'arose', label: 'When did the concern arise?' },
          {
            type: 'radio',
            name: 'ongoing',
            label: 'Is the conduct ongoing or historic?',
            options: ['Ongoing', 'Historic', 'Both'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Protect evidence',
              'Assess loss',
              'Contain risk',
              'Urgent action',
            ],
          },
        ],
      },
      {
        id: 'misled',
        label: 'We were misled into a deal or transaction',
        submitLabel: 'Assess the position',
        fields: [
          {
            type: 'textarea',
            name: 'represented',
            label: 'What was said or represented?',
            required: true,
          },
          { type: 'text', name: 'relied_on', label: 'What did you rely on?' },
          {
            type: 'text',
            name: 'loss',
            label: 'What loss or harm has followed?',
          },
          {
            type: 'radio',
            name: 'agreement_tied',
            label: 'Is there a written agreement tied to this?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'asset-recovery',
        label: 'Assets or funds may need to be recovered',
        submitLabel: 'Plan recovery',
        fields: [
          {
            type: 'checkbox',
            name: 'at_issue',
            label: 'What is at issue?',
            required: true,
            options: [
              'Funds',
              'Assets',
              'Company property',
              'Information',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'value_destination',
            label: 'Do you know where the value has gone?',
          },
          {
            type: 'radio',
            name: 'formal_step',
            label: 'Has any formal step already been taken?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What is your priority?',
            options: [
              'Recover value',
              'Protect position',
              'Assess options',
              'Urgent advice',
            ],
          },
        ],
      },
      {
        id: 'rescue-context',
        label:
          'The issue is worsening a rescue, turnaround or insolvency situation',
        submitLabel: 'Protect the recovery',
        fields: [
          {
            type: 'checkbox',
            name: 'context',
            label: 'What is the wider context?',
            required: true,
            options: [
              'Rescue',
              'Restructuring',
              'Cash flow pressure',
              'Creditor conflict',
              'Looming liquidation',
              'Other',
            ],
          },
          {
            type: 'textarea',
            name: 'impact',
            label: 'How is the conduct affecting the position?',
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Protect value',
              'Support recovery',
              'Assess options',
              'Urgent action',
            ],
          },
        ],
      },
      {
        id: 'strategy',
        label: 'We need a strategy before we act',
        submitLabel: 'Build the strategy',
        fields: [
          {
            type: 'textarea',
            name: 'dispute',
            label: 'What is the dispute about?',
            required: true,
          },
          {
            type: 'text',
            name: 'sensitivity',
            label: 'What is making it sensitive or urgent?',
          },
          {
            type: 'checkbox',
            name: 'concerns',
            label: 'What are you most worried about?',
            options: [
              'Evidence',
              'Recovery',
              'Reputation',
              'Commercial damage',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'allegation-received',
        label: 'We received an allegation or legal threat',
        submitLabel: 'Respond strategically',
        fields: [
          {
            type: 'radio',
            name: 'received',
            label: 'What did you receive?',
            required: true,
            options: [
              'Letter of demand',
              'Attorney letter',
              'Application',
              'Summons',
              'Other',
            ],
          },
          { type: 'text', name: 'deadline', label: 'Deadline stated' },
          {
            type: 'radio',
            name: 'priority',
            label: 'Your priority',
            options: ['Defend', 'Negotiate', 'Urgent response', 'Not sure'],
          },
        ],
      },
    ],
  };

  /* ─── 34. Alternative Dispute Resolution (ADR) ─── */
  window.RoutingFormConfigs['alternative-dispute-resolution'] = {
    department: 'Corporate Disputes',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Director',
        'Executive',
        'In-house legal',
        'Commercial manager',
        'Advisor',
        'Other',
      ],
    },
    situations: [
      {
        id: 'avoid-litigation',
        label: 'We want to avoid litigation if possible',
        submitLabel: 'Resolve constructively',
        fields: [
          {
            type: 'textarea',
            name: 'dispute',
            label: 'What is the dispute about?',
            required: true,
          },
          {
            type: 'radio',
            name: 'formal_step',
            label: 'Has any formal step already been taken?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most?',
            options: [
              'Speed',
              'Confidentiality',
              'Preserving the relationship',
              'Cost control',
              'Binding outcome',
            ],
          },
          {
            type: 'radio',
            name: 'dispute_clause',
            label: 'Is there a dispute clause in the contract?',
            options: ['Yes', 'No', 'Unsure'],
          },
        ],
      },
      {
        id: 'contract-required',
        label: 'The contract requires arbitration or mediation',
        submitLabel: 'Follow the process',
        fields: [
          {
            type: 'radio',
            name: 'clause_requires',
            label: 'What does the clause require?',
            required: true,
            options: ['Arbitration', 'Mediation', 'Stepped clause', 'Not sure'],
          },
          {
            type: 'radio',
            name: 'started',
            label: 'Has the process already started?',
            options: ['Yes', 'No'],
          },
          {
            type: 'textarea',
            name: 'dispute',
            label: 'What is the dispute about?',
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What is your priority?',
            options: [
              'Enforce the clause',
              'Respond strategically',
              'Assess options',
              'Urgent advice',
            ],
          },
        ],
      },
      {
        id: 'confidential',
        label: 'We need a confidential route to resolution',
        submitLabel: 'Resolve confidentially',
        fields: [
          {
            type: 'checkbox',
            name: 'driver',
            label: 'What is driving the confidentiality concern?',
            required: true,
            options: [
              'Reputation',
              'Customer impact',
              'Market sensitivity',
              'Internal relationships',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'public',
            label: 'Has the dispute become public yet?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'outcome',
            label: 'What outcome do you want?',
            options: [
              'Resolve quickly',
              'Protect position',
              'Assess the route',
              'Urgent advice',
            ],
          },
        ],
      },
      {
        id: 'relationship',
        label: 'The relationship still matters',
        submitLabel: 'Preserve the relationship',
        fields: [
          {
            type: 'radio',
            name: 'relationship_type',
            label: 'What relationship is involved?',
            required: true,
            options: [
              'Shareholders',
              'Supplier',
              'Customer',
              'Distributor',
              'Licensor',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'operational',
            label: 'Is the relationship still operational?',
            options: ['Yes', 'Partially', 'No'],
          },
          {
            type: 'checkbox',
            name: 'preserve',
            label: 'What do you want to preserve?',
            options: [
              'Supply',
              'Reputation',
              'Future business',
              'Internal stability',
              'Other',
            ],
          },
        ],
      },
      {
        id: 'rescue-pressure',
        label:
          'The dispute sits inside rescue, turnaround or stakeholder pressure',
        submitLabel: 'Stabilise the position',
        fields: [
          {
            type: 'checkbox',
            name: 'context',
            label: 'What is the wider context?',
            required: true,
            options: [
              'Rescue',
              'Restructuring',
              'Creditor pressure',
              'Governance conflict',
              'Funding pressure',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'why_adr',
            label: 'Why are you considering ADR?',
            options: [
              'Speed',
              'Continuity',
              'Confidentiality',
              'Cost',
              'Stakeholder management',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Stabilise the position',
              'Reach a workable resolution',
              'Assess options',
              'Urgent advice',
            ],
          },
        ],
      },
      {
        id: 'notice-received',
        label: 'We received a notice or ADR demand',
        submitLabel: 'Respond to the notice',
        fields: [
          {
            type: 'radio',
            name: 'received',
            label: 'What did you receive?',
            required: true,
            options: [
              'Mediation notice',
              'Arbitration notice',
              'Demand letter',
              'Other',
            ],
          },
          { type: 'text', name: 'deadline', label: 'Deadline stated' },
          {
            type: 'radio',
            name: 'priority',
            label: 'Your priority',
            options: [
              'Defend',
              'Negotiate',
              'Engage in ADR',
              'Urgent response',
              'Not sure',
            ],
          },
        ],
      },
    ],
  };

  /* ─── 35. Director & Shareholder Disputes ─── */
  window.RoutingFormConfigs['director-shareholder-disputes'] = {
    department: 'Corporate Disputes',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Shareholder',
        'Director',
        'Executive',
        'In-house legal',
        'Advisor',
        'Other',
      ],
    },
    situations: [
      {
        id: 'deadlock',
        label: 'We’re dealing with shareholder deadlock',
        submitLabel: 'Break the deadlock',
        fields: [
          {
            type: 'checkbox',
            name: 'deadlocked',
            label: 'What is deadlocked?',
            required: true,
            options: [
              'Board decisions',
              'Shareholder voting',
              'Funding',
              'Strategy',
              'Exit',
              'Other',
            ],
          },
          {
            type: 'text',
            name: 'parties',
            label: 'How many parties are involved?',
          },
          {
            type: 'radio',
            name: 'still_operating',
            label: 'Is the business still operating normally?',
            options: ['Yes', 'Partially', 'No'],
          },
          {
            type: 'checkbox',
            name: 'documents_available',
            label: 'Key documents available?',
            options: [
              'MOI',
              'Shareholders’ agreement',
              'Board resolutions',
              'Not sure',
            ],
          },
          {
            type: 'checkbox',
            name: 'outcome',
            label: 'What outcome matters most?',
            options: [
              'Restore decision-making',
              'Structured exit',
              'Protect position',
              'Urgent action',
            ],
          },
        ],
      },
      {
        id: 'director-conduct',
        label: 'We’re concerned about director conduct',
        submitLabel: 'Address the conduct',
        fields: [
          {
            type: 'checkbox',
            name: 'concern',
            label: 'What is the concern?',
            required: true,
            options: [
              'Conflict of interest',
              'Misuse of powers',
              'Lack of disclosure',
              'Financial conduct',
              'Governance breach',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'current',
            label: 'Is the concern current or historic?',
            options: ['Current', 'Historic', 'Both'],
          },
          {
            type: 'radio',
            name: 'raised',
            label: 'Has the issue been raised internally already?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What is your priority?',
            options: [
              'Protect the company',
              'Protect my position',
              'Assess options',
              'Urgent intervention',
            ],
          },
        ],
      },
      {
        id: 'financial-pressure',
        label: 'Internal conflict is worsening financial pressure',
        submitLabel: 'Stabilise the position',
        fields: [
          {
            type: 'checkbox',
            name: 'affected',
            label: 'What is being affected?',
            required: true,
            options: [
              'Funding',
              'Governance',
              'Rescue planning',
              'Creditor relations',
              'Continuity',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'rescue_pressure',
            label:
              'Is the business already under formal rescue or restructuring pressure?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Stabilise the position',
              'Protect continuity',
              'Assess options',
              'Urgent action',
            ],
          },
        ],
      },
      {
        id: 'exit',
        label: 'We need an exit or buyout strategy',
        submitLabel: 'Plan the exit',
        fields: [
          {
            type: 'text',
            name: 'stage',
            label: 'What stage are things at?',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'pressure',
            label: 'What is the pressure point?',
            options: [
              'Valuation',
              'Terms of exit',
              'Share transfer',
              'Control',
              'Funding',
              'Restraints',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'shareholders_agreement',
            label: 'Is there a shareholders’ agreement?',
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'checkbox',
            name: 'outcome',
            label: 'What outcome do you want?',
            options: [
              'Negotiate exit',
              'Enforce rights',
              'Assess leverage',
              'Urgent advice',
            ],
          },
        ],
      },
      {
        id: 'avoid-court',
        label: 'We want to avoid court if possible',
        submitLabel: 'Resolve constructively',
        fields: [
          {
            type: 'textarea',
            name: 'dispute',
            label: 'What is the dispute about?',
            required: true,
          },
          {
            type: 'radio',
            name: 'litigation_started',
            label: 'Has litigation started?',
            options: ['Yes', 'No'],
          },
          {
            type: 'radio',
            name: 'both_consider_adr',
            label: 'Would both sides consider mediation or arbitration?',
            options: ['Yes', 'Possibly', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most?',
            options: [
              'Speed',
              'Confidentiality',
              'Preserving the business',
              'Cost control',
              'Binding outcome',
            ],
          },
        ],
      },
      {
        id: 'received-threat',
        label: 'We received a complaint or legal threat',
        submitLabel: 'Respond strategically',
        fields: [
          {
            type: 'radio',
            name: 'received',
            label: 'What did you receive?',
            required: true,
            options: [
              'Letter of demand',
              'Attorney letter',
              'Application',
              'Summons',
              'Other',
            ],
          },
          { type: 'text', name: 'deadline', label: 'Deadline stated' },
          {
            type: 'radio',
            name: 'priority',
            label: 'Your priority',
            options: ['Defend', 'Negotiate', 'Urgent response', 'Not sure'],
          },
        ],
      },
    ],
  };

  /* ─── 36. Contract & Transaction Disputes ─── */
  window.RoutingFormConfigs['contract-transaction-disputes'] = {
    department: 'Corporate Disputes',
    alwaysShowFileUpload: true,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Director',
        'Executive',
        'In-house legal',
        'Commercial manager',
        'Advisor',
        'Other',
      ],
    },
    situations: [
      {
        id: 'breach',
        label: 'A counterparty has breached the contract',
        submitLabel: 'Enforce the contract',
        fields: [
          {
            type: 'checkbox',
            name: 'wrong',
            label: 'What has gone wrong?',
            required: true,
            options: [
              'Non-payment',
              'Non-delivery',
              'Defective performance',
              'Late performance',
              'Repudiation',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'in_writing',
            label: 'Is the contract in writing?',
            options: ['Yes', 'No', 'Partly'],
          },
          {
            type: 'radio',
            name: 'notice_given',
            label: 'Has formal notice already been given?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Enforce performance',
              'Recover loss',
              'Terminate safely',
              'Assess options',
              'Urgent action',
            ],
          },
        ],
      },
      {
        id: 'deal-broken-down',
        label: 'A deal or transaction has broken down',
        submitLabel: 'Protect the position',
        fields: [
          {
            type: 'text',
            name: 'deal_type',
            label: 'What type of deal is involved?',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'disputed',
            label: 'What is being disputed?',
            options: [
              'Conditions precedent',
              'Payment',
              'Warranties',
              'Disclosure',
              'Closing obligations',
              'Post-deal issues',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'stage',
            label: 'What stage is the matter at?',
            options: [
              'Pre-close',
              'Close pending',
              'Post-close',
              'Active dispute',
            ],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What is your priority?',
            options: [
              'Protect position',
              'Complete the deal',
              'Unwind exposure',
              'Assess leverage',
            ],
          },
        ],
      },
      {
        id: 'cashflow',
        label: 'The dispute is affecting cash flow or continuity',
        submitLabel: 'Stabilise the position',
        fields: [
          {
            type: 'checkbox',
            name: 'affected',
            label: 'What is being affected?',
            required: true,
            options: [
              'Payment flow',
              'Supply',
              'Operations',
              'Customer commitments',
              'Turnaround plan',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'financial_pressure',
            label: 'Is the business already under financial pressure?',
            options: ['Yes', 'No'],
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: [
              'Stabilise the position',
              'Enforce rights',
              'Preserve continuity',
              'Urgent action',
            ],
          },
        ],
      },
      {
        id: 'misled',
        label: 'We were misled before signing',
        submitLabel: 'Assess the misrepresentation',
        fields: [
          {
            type: 'textarea',
            name: 'represented',
            label: 'What was said or represented?',
            required: true,
          },
          { type: 'text', name: 'relied_on', label: 'What did you rely on?' },
          {
            type: 'text',
            name: 'loss',
            label: 'What loss or harm has followed?',
          },
          {
            type: 'radio',
            name: 'contract_tied',
            label: 'Is there a contract tied to this?',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        id: 'relationship-unworkable',
        label: 'A commercial relationship is becoming unworkable',
        submitLabel: 'Resolve the relationship',
        fields: [
          {
            type: 'radio',
            name: 'relationship_type',
            label: 'What relationship is involved?',
            required: true,
            options: [
              'Franchise',
              'Licence',
              'Distribution',
              'Supply',
              'Services',
              'Other',
            ],
          },
          {
            type: 'checkbox',
            name: 'pressure',
            label: 'What is the pressure point?',
            options: [
              'Termination',
              'Territory',
              'Exclusivity',
              'Payment',
              'Performance',
              'Restrictions',
              'Other',
            ],
          },
          {
            type: 'radio',
            name: 'ongoing',
            label: 'Is the relationship ongoing?',
            options: ['Yes', 'Winding down', 'No'],
          },
          {
            type: 'checkbox',
            name: 'outcome',
            label: 'What outcome do you want?',
            options: [
              'Stabilise the relationship',
              'Enforce rights',
              'Exit cleanly',
              'Urgent advice',
            ],
          },
        ],
      },
      {
        id: 'received-demand',
        label: 'We received a demand or legal threat',
        submitLabel: 'Respond strategically',
        fields: [
          {
            type: 'radio',
            name: 'received',
            label: 'What did you receive?',
            required: true,
            options: [
              'Letter of demand',
              'Attorney letter',
              'Application',
              'Summons',
              'Other',
            ],
          },
          { type: 'text', name: 'deadline', label: 'Deadline stated' },
          {
            type: 'radio',
            name: 'priority',
            label: 'Your priority',
            options: ['Defend', 'Negotiate', 'Urgent response', 'Not sure'],
          },
        ],
      },
    ],
  };

  /* ═══════════════════════════════════════════════════════════════════════
   * GENERAL LITIGATION
   * ═══════════════════════════════════════════════════════════════════════ */

  /* ─── Claims & Recoveries ─── */
  window.RoutingFormConfigs['claims-recoveries'] = {
    department: 'General Litigation',
    alwaysShowFileUpload: false,
    contactConfig: {
      showCompany: true,
      companyLabel: 'Company / organisation',
      companyRequired: true,
      roleOptions: [
        'Creditor',
        'Business owner',
        'Director',
        'Individual claimant',
        'Defendant',
        'Other',
      ],
    },
    situations: [
      {
        id: 'recover',
        label: 'We need to recover money that is overdue',
        showFileUpload: true,
        fileUploadLabel: 'Upload the relevant documents',
        fields: [
          {
            type: 'text',
            name: 'outstanding_amount',
            label: 'How much is outstanding?',
            required: true,
          },
          {
            type: 'text',
            name: 'overdue_duration',
            label: 'How long has payment been overdue?',
          },
          {
            type: 'checkbox',
            name: 'priority',
            label: 'What matters most right now?',
            options: ['Payment', 'Speed', 'Pressure', 'Legal clarity', 'Other'],
          },
        ],
      },
      {
        id: 'disputed',
        label: 'A debtor is disputing the claim',
        showFileUpload: true,
        fileUploadLabel: 'Upload the correspondence or supporting documents',
        fields: [
          {
            type: 'checkbox',
            name: 'disputed_aspect',
            label: 'What is being disputed?',
            required: true,
            options: ['Amount', 'Liability', 'Contract', 'Quality of service', 'Other'],
          },
          {
            type: 'radio',
            name: 'responded_formally',
            label: 'Have they responded formally in writing?',
            options: ['Yes', 'No', 'Unsure'],
          },
        ],
      },
      {
        id: 'judgment',
        label: 'We have a judgment but no payment',
        showFileUpload: true,
        fileUploadLabel: 'Upload the judgment or related paperwork',
        fields: [
          {
            type: 'text',
            name: 'judgment_date',
            label: 'When was judgment granted?',
            required: true,
          },
          {
            type: 'radio',
            name: 'enforcement_started',
            label: 'Has any enforcement step already started?',
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'checkbox',
            name: 'main_concern',
            label: 'What is the main concern?',
            options: ['Delay', 'Enforcement', 'Tracing assets', 'Other'],
          },
        ],
      },
      {
        id: 'demand',
        label: 'We received a demand or summons',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful',
        fields: [
          {
            type: 'radio',
            name: 'matter_stage',
            label: 'What stage is the matter at?',
            required: true,
            options: ['Demand', 'Summons', 'Defended matter', 'Other'],
          },
          {
            type: 'checkbox',
            name: 'concern',
            label: 'What are you most concerned about?',
            options: ['Liability', 'Cost', 'Timing', 'Reputational risk', 'Other'],
          },
        ],
      },
      {
        id: 'escalate',
        label: 'The matter needs to escalate beyond letters',
        showFileUpload: true,
        fileUploadLabel: 'Upload the current paperwork or correspondence',
        fields: [
          {
            type: 'radio',
            name: 'demand_sent',
            label: 'Has any formal demand already been sent?',
            required: true,
            options: ['Yes', 'No', 'Unsure'],
          },
          {
            type: 'checkbox',
            name: 'other_side_action',
            label: 'What is the other side doing?',
            options: ['Ignoring', 'Disputing', 'Delaying', 'Partial payment', 'Other'],
          },
        ],
      },
      {
        id: 'review',
        label: 'We want a practical legal view before proceeding',
        showFileUpload: true,
        fileUploadLabel: 'Upload anything helpful',
        fields: [
          {
            type: 'textarea',
            name: 'situation_description',
            label: 'Describe the situation in plain language',
            required: true,
          },
          {
            type: 'checkbox',
            name: 'worried_about',
            label: 'What are you most worried about?',
            options: ['Recovery', 'Cost', 'Delay', 'Defence', 'Enforcement', 'Other'],
          },
        ],
      },
    ],
  };

  /* ═══════════════════════════════════════════════════════════════════════
   * Register and log
   * ═══════════════════════════════════════════════════════════════════════ */
  var keys = Object.keys(window.RoutingFormConfigs);
  console.log(
    '[Routing Form Config] ✓ — running (' +
      keys.length +
      ' config' +
      (keys.length === 1 ? '' : 's') +
      ' registered)',
  );
})();
