# Barnard Inc — Routing Form Setup Guide

This system delivers a 2-step routing form on every Core Service page, triggered by Routing Statement CTAs. Three files do the work:

| File | Where it lives | What it does |
| --- | --- | --- |
| `RoutingForm.tsx` | Webflow Component build | The React component (the form itself) |
| `routing-form-configs.js` | Webflow Custom Code → **Head** | Registers all 36 form configs on `window.RoutingFormConfigs` |
| `routing-form-cta.js` | Webflow Custom Code → **Footer** | Auto-numbers Routing Statement CTAs and dispatches click events |

After deploy, your browser console should show three success logs:

```
[Routing Form Config] ✓ — running (36 configs registered)
[Routing Form CTA] ✓ — running (1 statements-list, 6 CTAs numbered)
[Routing Form] ✓ — running (config key: <slug>, situations: <n>)
```

---

## 1. The shadow form (one-time setup)

Webflow can't submit forms via JavaScript directly — submissions must go through a real Form Block. This is "the shadow form."

**Add to any page that hosts the Routing Form** (or to a site-wide template — symbol/component recommended):

1. Drop a **Form Block** onto the page.
2. Click the Form element (not the Form Block wrapper) and set:
   - **Name**: `Routing Form`
   - This also sets `data-name="Routing Form"`, which the component looks for.
3. Inside the form, add the hidden inputs listed below. Set Display to `none` on each, or wrap the whole Form Block in a hidden div.

| Field name | Type | How it's populated |
| --- | --- | --- |
| `core-service` | Input | **CMS-bound** in Designer to the Core Service name |
| `department` | Input | **CMS-bound** in Designer to the Department name |
| `routing-statement` | Input | Filled by the component on submit |
| `full-name` | Input | Filled by the component on submit |
| `company` | Input | Filled by the component on submit (empty when `showCompany: false`) |
| `role` | Input | Filled by the component on submit |
| `email` | Input | Filled by the component on submit |
| `phone` | Input | Filled by the component on submit |
| `preferred-contact` | Input | Filled by the component on submit |
| `urgency` | Input | Filled by the component on submit |
| `enquiry-details` | **Textarea** | Filled with serialised Step 1 answers on submit |
| `uploaded-documents` | Input | Filled with `filename: url` pairs on submit |

4. The component does not touch `core-service` or `department` — those bind via the Webflow CMS directly in the Designer. Set them once on the shadow form template and they'll populate per page from the CMS.

5. Leave the Form Block's success and error states as Webflow defaults (`.w-form-done` and `.w-form-fail`) — the component polls for those.

6. Set the submit destination (Webflow Form Submissions, email handoff, Zapier, whatever you're using).

---

## 2. Custom code placement

In Webflow → **Project Settings** → **Custom Code**:

**Head Code** — paste `routing-form-configs.js` in full, wrapped in `<script>` tags:

```html
<script>
(function () {
  // ... full contents of routing-form-configs.js ...
})();
</script>
```

**Footer Code** — paste `routing-form-cta.js` in full, also wrapped in `<script>` tags.

Order doesn't matter between the two, but both must load before any user interaction.

---

## 3. The RoutingForm component

In your Webflow Components build:

1. Drop `RoutingForm.tsx` into your components folder.
2. Build and publish following your existing component workflow.
3. On each Core Service template page, drag the component onto the page (typically inside a drawer/modal element you've already built).
4. Set the component's props:
   - **Config key**: bind to the CMS Core Service slug field. Must match a registered config slug.
   - **Form title** / **Form subtext** / **Success message**: set per-page or leave as defaults.
   - **Uploadcare public key**: defaulted to your key (`aed77060ec324cacad46`).
   - **Continue button** / **Submit button** / **Back button** (slots): leave empty for default styling, or drop in custom Webflow buttons with `data-action="continue"` / `"submit"` / `"back"` as a custom attribute.

---

## 4. Routing Statement CMS collection list and CTAs

The Routing Statements on each Core Service page live in a Webflow CMS Collection List. The dispatcher script auto-numbers each CTA inside the list by its DOM position (which mirrors your CMS sort order), so you only need to set two attributes:

### On the Collection List wrapper
Add a custom attribute:
- **Name**: `data-routing`
- **Value**: `statements-list`

### On each Routing Statement CTA (inside the list)
Add a custom attribute:
- **Name**: `data-routing`
- **Value**: `situation-` *(note the trailing hyphen — the script appends the index)*

The dispatcher walks every `[data-routing="statements-list"]` on the page, finds each CTA with `data-routing^="situation-"`, and rewrites the attribute to `situation-0`, `situation-1`, `situation-2`, etc. in DOM order. Numbering is recomputed on every page load, so you don't need a separate index field in your CMS — your existing sort numbers control render order, and DOM order does the rest.

If you have multiple statements lists on the same page (e.g. mobile + desktop), each is numbered independently, which is what you want.

---

## 5. Console verification after deploy

Open DevTools on a Core Service page. On page load you should see:

```
[Routing Form Config] ✓ — running (36 configs registered)
[Routing Form CTA] ✓ — running (1 statements-list, 6 CTAs numbered)
[Routing Form] ✓ — running (config key: trade-marks, situations: 6)
```

The CTA count should match the number of Routing Statement items in your CMS collection.

Click a Routing Statement CTA. You should see:

```
[Routing Form CTA] ✓ — dispatched situationIndex 2
[Routing Form] ✓ — situation set to index 2 : Someone is using our name / logo...
```

Submit a test form. You should see:

```
[Routing Form] ✓ — submission complete
```

(Or `[Routing Form] ✓ — timeout fallback resolved to success` if Webflow's success indicator didn't appear within 6 seconds — submission still went through.)

---

## 6. Troubleshooting checklist

Walk through these in order if something's not working:

- **No "✓ — running" logs at all** → Custom code not loaded. Check Head/Footer placement and `<script>` wrapping.
- **Config log says "0 configs registered"** → The IIFE in `routing-form-configs.js` failed before reaching the registration log. Look for a syntax error in DevTools.
- **CTA log says "0 statements-list, 0 CTAs numbered"** → The `data-routing="statements-list"` attribute isn't on your CMS collection list, or the CTAs inside don't have `data-routing="situation-"`.
- **CTA log shows wrong CTA count** → A Routing Statement item is missing the CTA attribute, or there's a CTA outside the collection list. Inspect the DOM.
- **Component logs "config not found for key: X"** → The CMS-bound `configKey` doesn't match any slug in the config registry. Either rename the key in the config file or update the CMS slug to match. See section 8 for registered slugs.
- **CTA click does nothing** → The dispatcher couldn't resolve an index from the attribute. The console will log `"CTA found but index unresolved"`. Confirm init ran (look for the running log on page load).
- **"shadow field not found"** in console on submit → A hidden input is missing or named incorrectly in the shadow form. The console names the missing field.
- **Submission hangs forever** → Webflow's success indicator isn't appearing. The 6-second timeout should rescue this, but check Form Submissions in Webflow's admin to confirm the submission arrived.

---

## 7. Adding a new Core Service (worked example)

Suppose you're adding a new Core Service called **Estate Planning** to the **Family Law** department, with three Routing Statements: *Draft a will*, *Set up a trust*, and *Not sure where to start*.

### Step 1: Add the config

In `routing-form-configs.js`, add a new entry inside the IIFE (keep it grouped with other Family Law configs):

```javascript
window.RoutingFormConfigs['estate-planning'] = {
  department: 'Family Law',
  alwaysShowFileUpload: false,
  contactConfig: {
    showCompany: false,
    roleOptions: ['Individual', 'Executor', 'Beneficiary', 'Other'],
  },
  situations: [
    {
      id: 'draft-will',
      label: 'I need a will drafted',
      submitLabel: 'Start the will',
      showFileUpload: false,
      fields: [
        {
          type: 'radio',
          name: 'existing_will',
          label: 'Do you have an existing will?',
          required: true,
          options: ['Yes', 'No', 'Unsure'],
        },
        {
          type: 'checkbox',
          name: 'considerations',
          label: 'What needs to be covered?',
          options: ['Property', 'Investments', 'Business', 'Minors', 'Other'],
        },
      ],
    },
    {
      id: 'set-up-trust',
      label: 'I want to set up a trust',
      submitLabel: 'Plan the trust',
      showFileUpload: false,
      fields: [
        {
          type: 'radio',
          name: 'trust_type',
          label: 'What kind of trust are you considering?',
          required: true,
          options: ['Family trust', 'Testamentary trust', 'Special trust', 'Not sure'],
        },
        {
          type: 'text',
          name: 'purpose',
          label: 'What is the purpose of the trust?',
        },
      ],
    },
    {
      id: 'unsure',
      label: 'I’m not sure where to start',
      submitLabel: 'Help me decide',
      showFileUpload: false,
      fields: [
        {
          type: 'textarea',
          name: 'situation_description',
          label: 'Describe your situation in a few lines',
          required: true,
        },
      ],
    },
  ],
};
```

Republish the site so the updated Head Code goes live.

### Step 2: Add the CMS Core Service item

In your Core Services CMS collection (the one that drives the template pages):

1. **Add a new item** with name "Estate Planning".
2. Set the **Department** field to "Family Law".
3. Set the **Slug** to `estate-planning` (must match the key you used in the config file).
4. Fill in the other CMS fields you use for Core Services (description, hero copy, etc.).

### Step 3: Add the three Routing Statement CMS items

In your Routing Statements CMS collection:

1. **Add three new items**, one per situation:
   - Statement: *"I need a will drafted"* (sort order: 1)
   - Statement: *"I want to set up a trust"* (sort order: 2)
   - Statement: *"I’m not sure where to start"* (sort order: 3)
2. On each item, set the reference field that links it to the **Estate Planning** Core Service.
3. The sort order must match the `situations` array order in the config — *Draft a will* is index 0, *Set up a trust* is index 1, *Not sure* is index 2.

### Step 4: Confirm the template wiring

The Core Service template page should already have all the wiring from existing Core Services, but verify:

- The shadow form's `core-service` input is CMS-bound to the current Core Service name.
- The shadow form's `department` input is CMS-bound to the current Department.
- The RoutingForm component's `configKey` prop is bound to the Core Service slug.
- The Routing Statements collection list filters by the current Core Service and has `data-routing="statements-list"`.
- Each CTA inside the collection list has `data-routing="situation-"`.

Because the template is already set up, the new Estate Planning page inherits all of this automatically.

### Step 5: Publish and verify

Publish the site. On the Estate Planning page, DevTools should show:

```
[Routing Form Config] ✓ — running (37 configs registered)
[Routing Form CTA] ✓ — running (1 statements-list, 3 CTAs numbered)
[Routing Form] ✓ — running (config key: estate-planning, situations: 3)
```

Click each CTA in turn and confirm the form loads the right Step 1 fields. Submit a test enquiry and confirm it lands in Webflow Form Submissions with `core-service: Estate Planning` and `department: Family Law` populated.

That's the full pattern for any new Core Service: **config → CMS Core Service item → CMS Routing Statement items → publish.**

---

## 8. Registered config slugs (36 total)

These are the exact keys in `window.RoutingFormConfigs`. The CMS Core Service slug on each page must match one of these exactly (or rename the key in the config file).

**Brands & IP** (7)
- `trade-marks`
- `tech-transfer`
- `start-ups-innovation`
- `licensing-commercialisation`
- `domains-online-identity` *(7 situations)*
- `copyright`
- `brand-enforcement` *(7 situations)*

**Family Law** (8)
- `divorce`
- `child-rights`
- `maintenance`
- `antenuptial-contracts-matrimonial-property`
- `domestic-violence-protection-orders`
- `family-mediation-settlement`
- `customary-marriages`
- `parental-responsibility-plans`

**General Litigation** (4)
- `gl-family-law-divorce` *(prefixed to differentiate from Family Law's `divorce`)*
- `insurance-disputes`
- `general-civil-disputes`
- `evictions-property`

**Corporate & M&A** (6)
- `corporate-structuring-governance`
- `mergers-acquisitions-disposals`
- `due-diligence-deal-readiness`
- `investment-funding-capital-raising`
- `joint-ventures-strategic-partnerships`
- `commercial-agreements-risk-allocation`

**Conveyancing** (5)
- `property-transfers`
- `bond-registrations-cancellations`
- `estate-property-transfers`
- `property-due-diligence-compliance`
- `conveyancing-anti-nuptial-contracts` *(prefixed to differentiate from Family Law's ANC; uses Partner name in place of company)*

**Corporate Disputes** (6)
- `business-rescue-restructuring-insolvency`
- `urgent-relief-business-protection`
- `fraud-misrepresentation-asset-recovery`
- `alternative-dispute-resolution`
- `director-shareholder-disputes`
- `contract-transaction-disputes`

---

## 9. Reusing this pattern in other projects

The architecture is portable. The recipe is:

1. **Component** owns rendering, state, validation, and submission.
2. **Config registry** (one file, IIFE-wrapped, attached to `window`) defines what each form contains. CMS-bound prop selects the right config.
3. **Custom event** (`yourapp:event-name` with `{ detail }`) decouples triggers from the form. Any CTA on the page can dispatch.
4. **Shadow form** delegates network/email/integration concerns to the host platform (Webflow here, but Mailchimp/HubSpot/Formspree all work the same way).
5. **CMS-bound shadow form fields** carry per-page context (department, slug, locale, etc.) into the submission with zero JavaScript involvement — the component never reads them, the platform binds them directly.
6. **Auto-numbered CTAs inside a labelled wrapper** means new CTAs just need two attributes set; no manual index management.

Swap "Webflow" for any CMS, "Anthropic API" for any backend, and the same separation of concerns holds.
