/**
 * Barnard Inc — Routing Form Component
 * ──────────────────────────────────────────────────────────────────────────
 * Two-step config-driven routing form for Webflow's React component system.
 *
 * Architecture
 * 1. Each Core Service template page renders one instance of this component
 * inside a slide-out drawer. The `configKey` prop is CMS-bound to the
 * Core Service slug.
 * 2. On mount, the component looks up its config in
 * `window.RoutingFormConfigs[configKey]` (populated by
 * routing-form-configs.js).
 * 3. The shadow Webflow form (`form[data-name="Routing Form"]`) has its
 * `core-service` and `department` inputs CMS-bound directly in the
 * Designer — this component does not touch them.
 * 4. Routing Statement CTAs inside `[data-routing="statements-list"]` are
 * auto-numbered by routing-form-cta.js. Clicks dispatch a
 * `barnard:routing-form` custom event with `{ situationIndex: number }`.
 * The component resets its state and renders Step 1 for that situation.
 * 5. Step 1 = situation-specific conditional fields (defined in config).
 * Step 2 = standard contact block + urgency + submit.
 * 6. On submit, the component populates the shadow form's enquiry fields,
 * then triggers a native Webflow submission. Step 1 answers are
 * serialised into the `enquiry-details` textarea.
 *
 * Companion files
 * • routing-form-configs.js  — site-wide config registry (Head Code)
 * • routing-form-cta.js      — auto-numbers CTAs and dispatches events (Footer)
 */

import { declareComponent } from '@webflow/react';
import { props } from '@webflow/data-types';
import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import type { CSSProperties, ReactNode } from 'react';

/* ─── Config types ─── */
interface UploadedFile {
  name: string;
  url: string;
  uuid: string;
}

interface RoutingFormField {
  type: 'radio' | 'checkbox' | 'text' | 'textarea' | 'date' | 'select' | 'dropdown';
  name: string;
  label: string;
  required?: boolean;
  options?: string[];
  placeholder?: string;
}

interface RoutingFormSituation {
  id: string;
  label: string;
  submitLabel?: string;
  showFileUpload?: boolean;
  fileUploadLabel?: string;
  fields: RoutingFormField[];
}

interface RoutingFormContactConfig {
  showCompany?: boolean;
  companyLabel?: string;
  companyRequired?: boolean;
  roleOptions: string[];
}

interface RoutingFormConfig {
  practice?: string;
  alwaysShowFileUpload?: boolean;
  contactConfig: RoutingFormContactConfig;
  situations: RoutingFormSituation[];
}

type FieldValue = string | string[];
type FieldValues = Record<string, FieldValue>;

/* ─── palette (matches Barnard Inc site styles) ─── */
const C = {
  primary: '#582c83',
  primaryLight: '#7a4faa',
  gold: '#ad8935',
  muted: '#6b6b6b',
  error: '#c0392b',
  white: '#ffffff',
};

/* ─── constants ─── */
const TRANSITION_DURATION = 250;
const EASE_IN_OUT_EXPO = 'cubic-bezier(0.87, 0, 0.13, 1)';
const URGENCY_OPTIONS = ['Today', 'This week', 'This month', 'Not urgent'];
const PREFERRED_CONTACT_OPTIONS = ['Call', 'Email', 'WhatsApp'];

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ─── SlotButton — captures clicks across Shadow DOM boundaries ─── */
function SlotButton({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onClickRef = useRef(onClick);
  onClickRef.current = onClick;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handler = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      onClickRef.current();
    };
    el.addEventListener('click', handler, true);
    return () => el.removeEventListener('click', handler, true);
  }, []);

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      style={{
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        pointerEvents: disabled ? ('none' as const) : ('auto' as const),
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </div>
  );
}

/* ─── shared field styles ─── */
const fieldStyle: CSSProperties = {
  display: 'block',
  width: '100%',
  height: '3rem',
  marginBottom: 0,
  padding: '0 0.9rem',
  borderStyle: 'solid',
  borderWidth: 'var(--border-width--main)',
  borderTopLeftRadius: 'var(--radius--main)',
  borderTopRightRadius: 'var(--radius--small)',
  borderBottomLeftRadius: 'var(--radius--small)',
  borderBottomRightRadius: 'var(--radius--main)',
  backgroundColor: 'transparent',
  fontFamily: 'var(--_typography---font--primary-family)',
  fontSize: 'var(--_typography---font-size--text-large)',
  lineHeight: 'var(--_typography---line-height--huge)',
  fontWeight: 'var(--_typography---font--primary-regular)' as any,
  letterSpacing: 'var(--_typography---letter-spacing--normal)',
  color: 'inherit',
  appearance: 'none' as const,
  borderColor: 'var(--_theme---border, #d9d5ce)',
  outline: 'none',
  boxSizing: 'border-box' as const,
  transition: 'border-color .2s',
};

const fieldFocusBorder = 'var(--_theme---text, #1a1a1a)';
const fieldErrorBorder = C.error;

/* ─── CSS for ::placeholder + grid layout ─── */
function FormStyles() {
  return (
    <style>{`
      .rf-field::placeholder {
        color: color-mix(in srgb, var(--_theme---text, #6b6b6b) 60%, transparent);
      }
      .rf-field:focus {
        border-color: ${fieldFocusBorder};
      }
      .rf-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 20px;
      }
      .rf-grid > .rf-half {
        flex: 1 1 calc(50% - 10px);
        min-width: 220px;
      }
      .rf-grid > .rf-full {
        flex: 1 1 100%;
      }
      @media (max-width: 480px) {
        .rf-grid > .rf-half {
          flex: 1 1 100%;
          min-width: 0;
        }
      }
      .rf-field[type="date"]::-webkit-calendar-picker-indicator {
        color: var(--_theme---text);
        cursor: pointer;
        opacity: 1;
      }
    `}</style>
  );
}

/* ─── Label ─── */
function Label({ children, required }: { children: ReactNode; required?: boolean }) {
  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        width: '100%',
        flexFlow: 'column',
        textAlign: 'left',
      }}
    >
      <label
        style={{
          display: 'block',
          fontFamily: 'var(--_typography---font--primary-family)',
          fontSize: 'var(--_typography---font-size--text-main)',
          fontWeight: 'var(--_typography---font--primary-bold, 700)' as any,
          color: 'inherit',
          marginBottom: 6,
          whiteSpace: 'normal',
        }}
      >
        {children}
        {required && (
          <span style={{ color: C.error, marginLeft: 2, whiteSpace: 'nowrap' }}>&thinsp;*</span>
        )}
      </label>
    </div>
  );
}

/* ─── Input ─── */
function Input({
  type = 'text',
  value,
  onChange,
  placeholder,
  hasError,
}: {
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hasError?: boolean;
}) {
  return (
    <input
      className="rf-field"
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        ...fieldStyle,
        borderColor: hasError ? fieldErrorBorder : fieldStyle.borderColor,
      }}
    />
  );
}

/* ─── Textarea ─── */
function Textarea({
  value,
  onChange,
  placeholder,
  hasError,
  rows = 4,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hasError?: boolean;
  rows?: number;
}) {
  return (
    <textarea
      className="rf-field"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      style={{
        ...fieldStyle,
        height: 'auto',
        padding: '0.7rem 0.9rem',
        resize: 'vertical',
        borderColor: hasError ? fieldErrorBorder : fieldStyle.borderColor,
      }}
    />
  );
}

/* ─── Select ─── */
function Select({
  options,
  value,
  onChange,
  placeholder = 'Please select…',
  hasError,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hasError?: boolean;
}) {
  return (
    <select
      className="rf-field"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        ...fieldStyle,
        borderColor: hasError ? fieldErrorBorder : fieldStyle.borderColor,
        cursor: 'pointer',
        backgroundImage:
          "url(\"data:image/svg+xml;charset=UTF-8,%3csvg width='12' height='8' viewBox='0 0 12 8' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M1 1l5 5 5-5' stroke='%236b6b6b' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3e%3c/svg%3e\")",
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 0.9rem center',
        paddingRight: '2.2rem',
      }}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}

/* ─── RadioGroup (pill-toggle style, matches ANC form) ─── */
function RadioGroup({
  name,
  options,
  value,
  onChange,
  hasError,
}: {
  name: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  hasError?: boolean;
}) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      {options.map((opt) => {
        const checked = value === opt;
        return (
          <label
            key={opt}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              fontFamily: 'var(--_typography---font--primary-family)',
              fontSize: 'var(--_typography---font-size--text-large, 15px)',
              color: 'inherit',
              userSelect: 'none',
            }}
          >
            <input
              type="radio"
              name={name}
              value={opt}
              checked={checked}
              onChange={() => onChange(opt)}
              style={{
                position: 'absolute',
                opacity: 0,
                width: 0,
                height: 0,
                pointerEvents: 'none',
              }}
            />
            <span
              style={{
                position: 'relative',
                width: 40,
                height: 22,
                borderRadius: 11,
                backgroundColor: checked
                  ? 'var(--_theme---button-primary--background)'
                  : 'transparent',
                border: `2px solid ${
                  checked
                    ? 'var(--_theme---button-primary--background)'
                    : hasError
                      ? C.error
                      : 'var(--_theme---border, #d9d5ce)'
                }`,
                transition: 'all .2s',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: 2,
                  left: checked ? 20 : 2,
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: checked ? C.white : 'var(--_theme---border, #d9d5ce)',
                  transition: 'all .2s',
                }}
              />
            </span>
            {opt}
          </label>
        );
      })}
    </div>
  );
}

/* ─── CheckboxGroup (pill-toggle style, matches ANC form) ─── */
function CheckboxGroup({
  options,
  value,
  onChange,
  hasError,
}: {
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  hasError?: boolean;
}) {
  const toggle = (opt: string) => {
    onChange(value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt]);
  };
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      {options.map((opt) => {
        const checked = value.includes(opt);
        return (
          <label
            key={opt}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              fontFamily: 'var(--_typography---font--primary-family)',
              fontSize: 'var(--_typography---font-size--text-large, 15px)',
              color: 'inherit',
              userSelect: 'none',
            }}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => toggle(opt)}
              style={{
                position: 'absolute',
                opacity: 0,
                width: 0,
                height: 0,
                pointerEvents: 'none',
              }}
            />
            <span
              style={{
                position: 'relative',
                width: 40,
                height: 22,
                borderRadius: 11,
                backgroundColor: checked
                  ? 'var(--_theme---button-primary--background)'
                  : 'transparent',
                border: `2px solid ${
                  checked
                    ? 'var(--_theme---button-primary--background)'
                    : hasError
                      ? C.error
                      : 'var(--_theme---border, #d9d5ce)'
                }`,
                transition: 'all .2s',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: 2,
                  left: checked ? 20 : 2,
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: checked ? C.white : 'var(--_theme---border, #d9d5ce)',
                  transition: 'all .2s',
                }}
              />
            </span>
            {opt}
          </label>
        );
      })}
    </div>
  );
}

/* ─── Error messages ─── */
function FieldError({ show, message }: { show: boolean; message?: string }) {
  if (!show) return null;
  return (
    <p
      style={{
        fontFamily: 'var(--_typography---font--primary-family)',
        fontSize: 12,
        color: C.error,
        margin: '4px 0 0',
      }}
    >
      {message || 'This field is required'}
    </p>
  );
}

/* ─── Field divider ─── */
function FieldDivider() {
  return (
    <div
      style={{
        width: '100%',
        height: 0,
        borderTop: 'var(--border-width--thin, 1px) solid var(--_theme---border, #d9d5ce)',
      }}
    />
  );
}

/* ─── Step progress (2 steps) ─── */
function StepProgress({ current }: { current: number }) {
  const labels = ['Your situation', 'Your contact details'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          style={{
            fontFamily: 'var(--_typography---font--primary-family)',
            fontSize: 13,
            fontWeight: 600,
            color: 'color-mix(in srgb, var(--_theme---text, #6b6b6b) 60%, transparent)',
          }}
        >
          Step {current} of 2
        </span>
        <span
          style={{
            fontFamily: 'var(--_typography---font--primary-family)',
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--_theme---text)',
          }}
        >
          {labels[current - 1]}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        {[1, 2].map((i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              backgroundColor:
                i <= current
                  ? 'var(--_theme---button-primary--background)'
                  : 'var(--_theme---border, #d9d5ce)',
              transition: 'background-color .3s',
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ─── FileUpload (Uploadcare, reused pattern from ANC form) ─── */
function FileUpload({
  publicKey,
  files,
  onChange,
}: {
  publicKey: string;
  files: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0 || !publicKey) return;
      setUploading(true);
      setUploadError('');
      const newFiles: UploadedFile[] = [];
      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        try {
          const body = new window.FormData();
          body.append('UPLOADCARE_PUB_KEY', publicKey);
          body.append('UPLOADCARE_STORE', 'auto');
          body.append('file', file);
          const res = await fetch('https://upload.uploadcare.com/base/', { method: 'POST', body });
          if (!res.ok) throw new Error('Upload failed');
          const json = await res.json();
          newFiles.push({
            name: file.name,
            uuid: json.file,
            url: `https://app.uploadcare.com/projects/aed77060ec324cacad46/files/${json.file}/`,
          });
        } catch {
          setUploadError(`Failed to upload ${file.name}. Please try again.`);
        }
      }
      if (newFiles.length > 0) onChange([...files, ...newFiles]);
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    [publicKey, files, onChange],
  );

  const removeFile = useCallback(
    (uuid: string) => {
      onChange(files.filter((f) => f.uuid !== uuid));
    },
    [files, onChange],
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          height: '3rem',
          borderStyle: 'solid',
          borderWidth: 'var(--border-width--main)',
          borderTopLeftRadius: 'var(--radius--main)',
          borderTopRightRadius: 'var(--radius--small)',
          borderBottomLeftRadius: 'var(--radius--small)',
          borderBottomRightRadius: 'var(--radius--main)',
          borderColor: 'var(--_theme---border, #d9d5ce)',
          backgroundColor: 'transparent',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            if (!uploading && publicKey) fileInputRef.current?.click();
          }}
          style={{
            height: '100%',
            padding: '0 1.2rem',
            fontFamily: 'var(--_typography---font--primary-family)',
            fontSize: 14,
            fontWeight: 700,
            color: C.white,
            backgroundColor: uploading ? C.muted : C.primary,
            border: 'none',
            cursor: uploading || !publicKey ? 'not-allowed' : 'pointer',
            transition: 'background-color .2s',
            flexShrink: 0,
            borderTopLeftRadius: 'calc(var(--radius--main) - 1px)',
            borderBottomLeftRadius: 'calc(var(--radius--small) - 1px)',
            display: 'flex',
            alignItems: 'center',
            userSelect: 'none',
          }}
        >
          {uploading ? 'Uploading…' : 'Upload'}
        </div>
        <span
          style={{
            flex: 1,
            padding: '0 0.9rem',
            fontFamily: 'var(--_typography---font--primary-family)',
            fontSize: 14,
            color: 'color-mix(in srgb, var(--_theme---text) 60%, transparent)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {files.length === 0
            ? 'No files selected'
            : `${files.length} file${files.length > 1 ? 's' : ''} uploaded`}
        </span>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
          onChange={(e) => handleFiles(e.target.files)}
          style={{ display: 'none' }}
        />
      </div>

      {files.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {files.map((f) => (
            <div
              key={f.uuid}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 12px',
                backgroundColor: `${C.primary}08`,
                borderRadius: 2,
                fontFamily: 'var(--_typography---font--primary-family)',
                fontSize: 13,
              }}
            >
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: 'var(--_theme---text)',
                  textDecoration: 'none',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  flex: 1,
                }}
              >
                {f.name}
              </a>
              <div
                role="button"
                tabIndex={0}
                onClick={() => removeFile(f.uuid)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'color-mix(in srgb, var(--_theme---text) 60%, transparent)',
                  cursor: 'pointer',
                  fontSize: 16,
                  padding: '0 0 0 12px',
                  lineHeight: 1,
                  flexShrink: 0,
                  userSelect: 'none',
                }}
                title="Remove file"
              >
                ✕
              </div>
            </div>
          ))}
        </div>
      )}

      {uploadError && (
        <p
          style={{
            fontFamily: 'var(--_typography---font--primary-family)',
            fontSize: 12,
            color: C.error,
            margin: 0,
          }}
        >
          {uploadError}
        </p>
      )}

      {!publicKey && (
        <p
          style={{
            fontFamily: 'var(--_typography---font--primary-family)',
            fontSize: 12,
            color: 'color-mix(in srgb, var(--_theme---text) 60%, transparent)',
            margin: 0,
          }}
        >
          Set the Uploadcare public key prop to enable file uploads.
        </p>
      )}
    </div>
  );
}

/* ─── Field renderer (config-driven) ─── */
function renderField(
  field: RoutingFormField,
  value: FieldValue | undefined,
  onChange: (v: FieldValue) => void,
  hasError: boolean,
) {
  switch (field.type) {
    case 'radio':
      return (
        <RadioGroup
          name={field.name}
          options={field.options || []}
          value={(value as string) || ''}
          onChange={onChange}
          hasError={hasError}
        />
      );
    case 'checkbox':
      return (
        <CheckboxGroup
          options={field.options || []}
          value={(value as string[]) || []}
          onChange={onChange}
          hasError={hasError}
        />
      );
    case 'textarea':
      return (
        <Textarea
          value={(value as string) || ''}
          onChange={onChange}
          placeholder={field.placeholder}
          hasError={hasError}
        />
      );
    case 'date':
      return (
        <Input
          type="date"
          value={(value as string) || ''}
          onChange={onChange}
          hasError={hasError}
        />
      );
    case 'select':
    case 'dropdown':
      return (
        <Select
          options={field.options || []}
          value={(value as string) || ''}
          onChange={onChange}
          placeholder={field.placeholder || 'Please select…'}
          hasError={hasError}
        />
      );
    case 'text':
    default:
      return (
        <Input
          value={(value as string) || ''}
          onChange={onChange}
          placeholder={field.placeholder}
          hasError={hasError}
        />
      );
  }
}

/* ─── Serialise Step 1 responses into enquiry-details text ─── */
function serializeEnquiryDetails(
  situation: RoutingFormSituation,
  fieldValues: FieldValues,
): string {
  const lines = [`Routing Statement: ${situation.label}`, ''];
  situation.fields.forEach((field) => {
    const value = fieldValues[field.name];
    if (value === undefined || value === null) return;
    if (Array.isArray(value) && value.length === 0) return;
    if (typeof value === 'string' && !value.trim()) return;
    const displayValue = Array.isArray(value) ? value.join(', ') : value;
    lines.push(`[${field.label}] ${displayValue}`);
  });
  return lines.join('\n');
}

/* ─── Validation ─── */
function validateStep1(situation: RoutingFormSituation, fieldValues: FieldValues): string[] {
  const errors: string[] = [];
  situation.fields.forEach((field) => {
    if (!field.required) return;
    const value = fieldValues[field.name];
    if (field.type === 'checkbox') {
      if (!Array.isArray(value) || value.length === 0) errors.push(field.name);
    } else {
      if (!value || (typeof value === 'string' && !value.trim())) errors.push(field.name);
    }
  });
  return errors;
}

function validateStep2(
  fieldValues: FieldValues,
  showCompany: boolean,
  companyRequired: boolean,
): string[] {
  const errors: string[] = [];
  if (!String(fieldValues['full-name'] || '').trim()) errors.push('full-name');
  if (showCompany && companyRequired && !String(fieldValues['company'] || '').trim()) {
    errors.push('company');
  }
  if (!String(fieldValues['role'] || '').trim()) errors.push('role');
  const email = String(fieldValues['email'] || '').trim();
  if (!email || !emailRegex.test(email)) errors.push('email');
  if (!String(fieldValues['phone'] || '').trim()) errors.push('phone');
  if (!String(fieldValues['preferred-contact'] || '').trim()) errors.push('preferred-contact');
  if (!String(fieldValues['urgency'] || '').trim()) errors.push('urgency');
  return errors;
}

/* ─── main component ─── */
function RoutingForm({
  configKey,
  formTitle,
  formSubtext,
  successMessage,
  uploadcareKey,
  useCustomButtons,
  continueButton,
  backButton,
  submitButton,
}: {
  configKey: string;
  formTitle: string;
  formSubtext: string;
  successMessage: string;
  uploadcareKey: string;
  useCustomButtons: boolean;
  continueButton: ReactNode;
  backButton: ReactNode;
  submitButton: ReactNode;
}) {
  /* Config lookup — resolved once per mount from the global registry.
     If `configKey` doesn't match a registered config, the component renders
     a placeholder state and logs a warning. */
  const config = useMemo<RoutingFormConfig | null>(() => {
    if (typeof window === 'undefined') return null;
    const registry = (window as any).RoutingFormConfigs;
    if (!registry || !configKey) {
      if (typeof window !== 'undefined') {
        console.warn(
          '[Routing Form] ✗ — config not found for key:',
          configKey,
          '(window.RoutingFormConfigs missing or key not registered)',
        );
      }
      return null;
    }
    const found = registry[configKey];
    if (!found) {
      console.warn('[Routing Form] ✗ — no config registered for key:', configKey);
      return null;
    }
    return found as RoutingFormConfig;
  }, [configKey]);

  /* ─── state ─── */
  const [selectedSituationIndex, setSelectedSituationIndex] = useState<number | null>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [displayedStep, setDisplayedStep] = useState<1 | 2>(1);
  const [animPhase, setAnimPhase] = useState<'idle' | 'exiting' | 'entering'>('idle');
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const pendingStepRef = useRef<1 | 2 | null>(null);
  const [fieldValues, setFieldValues] = useState<FieldValues>({});
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [attempted, setAttempted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  /* ─── Derived: current situation ─── */
  const selectedSituation: RoutingFormSituation | null = useMemo(() => {
    if (!config || selectedSituationIndex === null) return null;
    return config.situations[selectedSituationIndex] || null;
  }, [config, selectedSituationIndex]);

  /* ─── Reset helper ─── */
  const resetForm = useCallback((nextIndex: number) => {
    setSelectedSituationIndex(nextIndex);
    setStep(1);
    setDisplayedStep(1);
    setAnimPhase('idle');
    setFieldValues({});
    setUploadedFiles([]);
    setErrors([]);
    setAttempted(false);
    setSubmitted(false);
    setSubmitError(false);
    setSubmitting(false);
  }, []);

  /* Listen for Routing Statement CTAs. Each click dispatches
     `barnard:routing-form` with a `situationIndex` matching the index of
     the situation in this config's `situations` array. We reset state on
     every event so reopening the drawer always gives a fresh form. */
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail || {};
      const idx = detail.situationIndex;
      if (typeof idx !== 'number') {
        console.warn('[Routing Form] ✗ — event missing valid situationIndex', detail);
        return;
      }
      if (!config) {
        console.warn('[Routing Form] ✗ — event received but no config loaded');
        return;
      }
      if (!config.situations[idx]) {
        console.warn('[Routing Form] ✗ — situationIndex out of range:', idx);
        return;
      }
      resetForm(idx);
      console.log(
        '[Routing Form] ✓ — situation set to index',
        idx,
        ':',
        config.situations[idx].label,
      );
    };
    document.addEventListener('barnard:routing-form', handler);
    return () => document.removeEventListener('barnard:routing-form', handler);
  }, [config, resetForm]);

  /* ─── Mount log ─── */
  useEffect(() => {
    if (config) {
      console.log(
        '[Routing Form] ✓ — running (config key:',
        configKey,
        ', situations:',
        config.situations.length,
        ')',
      );
    } else {
      console.warn('[Routing Form] ✗ — mounted but no config available for key:', configKey);
    }
  }, [config, configKey]);

  /* ─── Field setters ─── */
  const setFieldValue = useCallback((name: string, value: FieldValue) => {
    setFieldValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => prev.filter((e) => e !== name));
  }, []);

  const hasError = useCallback(
    (field: string) => attempted && errors.includes(field),
    [attempted, errors],
  );

  /* ─── Step navigation ─── */
  const goNext = useCallback(() => {
    if (animPhase !== 'idle' || !selectedSituation || !config) return;
    if (step === 1) {
      const stepErrors = validateStep1(selectedSituation, fieldValues);
      if (stepErrors.length > 0) {
        setErrors(stepErrors);
        setAttempted(true);
        return;
      }
      setAttempted(false);
      setErrors([]);
      pendingStepRef.current = 2;
      setDirection('forward');
      setAnimPhase('exiting');
    }
  }, [animPhase, step, selectedSituation, fieldValues, config]);

  const goBack = useCallback(() => {
    if (animPhase !== 'idle') return;
    if (step === 2) {
      setAttempted(false);
      setErrors([]);
      pendingStepRef.current = 1;
      setDirection('back');
      setAnimPhase('exiting');
    }
  }, [animPhase, step]);

  /* ─── Animation state machine ─── */
  useEffect(() => {
    if (animPhase === 'exiting') {
      const t = setTimeout(() => {
        const next = pendingStepRef.current ?? step;
        setStep(next);
        setDisplayedStep(next);
        pendingStepRef.current = null;
        setAnimPhase('entering');
      }, TRANSITION_DURATION);
      return () => clearTimeout(t);
    }
    if (animPhase === 'entering') {
      requestAnimationFrame(() => setAnimPhase('idle'));
    }
  }, [animPhase, step]);

  const stepStyle = useMemo((): CSSProperties => {
    const base: CSSProperties = {
      transition: `opacity ${TRANSITION_DURATION}ms ${EASE_IN_OUT_EXPO}, transform ${TRANSITION_DURATION}ms ${EASE_IN_OUT_EXPO}`,
    };
    if (animPhase === 'exiting') {
      return {
        ...base,
        opacity: 0,
        transform: direction === 'forward' ? 'translateX(-50%)' : 'translateX(50%)',
      };
    }
    if (animPhase === 'entering') {
      return {
        ...base,
        transition: 'none',
        opacity: 0,
        transform: direction === 'forward' ? 'translateX(50%)' : 'translateX(-50%)',
      };
    }
    return { ...base, opacity: 1, transform: 'translateX(0)' };
  }, [animPhase, direction]);

  /* Submit by populating a hidden Webflow Form Block (the "shadow form")
     and triggering its native submit. We use the native value setter via
     property descriptor so React-style listeners don't swallow the change,
     then poll for Webflow's `.w-form-done` / `.w-form-fail` elements. A
     6-second timeout falls back to success — Webflow occasionally fails to
     toggle those indicators even when the submission succeeds, and a stuck
     loading state is a worse UX than a false-positive confirmation. */
  const submit = useCallback(async () => {
    if (!selectedSituation || !config) return;
    const showCompany = !!config.contactConfig.showCompany;
    const companyRequired = config.contactConfig.companyRequired !== false;
    const stepErrors = validateStep2(fieldValues, showCompany, companyRequired);
    if (stepErrors.length > 0) {
      setErrors(stepErrors);
      setAttempted(true);
      return;
    }
    setAttempted(false);
    setErrors([]);
    setSubmitting(true);
    setSubmitError(false);

    try {
      const shadowForm = document.querySelector<HTMLFormElement>('form[data-name="Routing Form"]');
      if (!shadowForm) {
        throw new Error('Shadow form not found (form[data-name="Routing Form"])');
      }

      const setField = (name: string, value: string) => {
        const input = shadowForm.querySelector<HTMLInputElement | HTMLTextAreaElement>(
          `[name="${name}"]`,
        );
        if (!input) {
          console.warn('[Routing Form] ✗ — shadow field not found:', name);
          return;
        }
        const proto =
          input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
        if (nativeSetter) nativeSetter.call(input, value);
        else input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      };

      /* Note: `core-service` and `department` fields on the shadow form are
         bound directly to the page's CMS fields in Webflow. We don't touch
         them here — they're already populated by the time the form submits. */
      setField('routing-statement', selectedSituation.label);
      setField('full-name', String(fieldValues['full-name'] || ''));
      setField('company', String(fieldValues['company'] || ''));
      setField('role', String(fieldValues['role'] || ''));
      setField('email', String(fieldValues['email'] || ''));
      setField('phone', String(fieldValues['phone'] || ''));
      setField('preferred-contact', String(fieldValues['preferred-contact'] || ''));
      setField('urgency', String(fieldValues['urgency'] || ''));
      setField('enquiry-details', serializeEnquiryDetails(selectedSituation, fieldValues));
      setField(
        'uploaded-documents',
        uploadedFiles.length ? uploadedFiles.map((f) => `${f.name}: ${f.url}`).join(' | ') : '',
      );

      /* ─── Diagnostic: log all shadow form fields before submit ─── */
      const allInputs = shadowForm.querySelectorAll<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >('input, textarea, select');
      const formSnapshot: Record<string, string> = {};
      allInputs.forEach((el) => {
        if (el.name) formSnapshot[el.name] = el.value;
      });
      console.log('[Routing Form] ▸ Shadow form fields before submit:', formSnapshot);

      /* ─── Trigger native Webflow form submission ─── */
      const submitBtn = shadowForm.querySelector<HTMLButtonElement | HTMLInputElement>(
        '[type="submit"], button:not([type]), input[type="submit"]',
      );
      if (submitBtn) {
        submitBtn.click();
      } else {
        // Fallback: dispatch a submit event on the form
        shadowForm.requestSubmit?.() ?? shadowForm.submit();
      }

      /* ─── Poll for Webflow's success/fail indicators ─── */
      const parent = shadowForm.parentElement;
      const POLL_INTERVAL = 200;
      const TIMEOUT = 6000;
      let elapsed = 0;

      await new Promise<void>((resolve, reject) => {
        const poll = setInterval(() => {
          elapsed += POLL_INTERVAL;
          if (parent) {
            const done = parent.querySelector<HTMLElement>('.w-form-done');
            const fail = parent.querySelector<HTMLElement>('.w-form-fail');
            if (done && done.style.display === 'block') {
              clearInterval(poll);
              resolve();
              return;
            }
            if (fail && fail.style.display === 'block') {
              clearInterval(poll);
              reject(new Error('Webflow form submission failed (.w-form-fail visible)'));
              return;
            }
          }
          if (elapsed >= TIMEOUT) {
            clearInterval(poll);
            // Timeout fallback — Webflow occasionally doesn't toggle indicators
            // even on success. Treat as success to avoid stuck loading state.
            console.warn('[Routing Form] ▸ Poll timeout — assuming success');
            resolve();
          }
        }, POLL_INTERVAL);
      });

      setSubmitted(true);
      console.log('[Routing Form] ✓ — submission complete (native Webflow form)');
    } catch (err) {
      console.error('[Routing Form] ✗ — submission failed:', err);
      setSubmitError(true);
    }
    setSubmitting(false);
  }, [selectedSituation, config, fieldValues, uploadedFiles]);

  /* ─── button styles (default, used if no slotted buttons provided) ─── */
  const btnPrimary: CSSProperties = {
    padding: '12px 32px',
    fontFamily: 'var(--_typography---font--primary-family)',
    fontSize: 15,
    fontWeight: 700,
    color: C.white,
    backgroundColor: C.primary,
    border: 'none',
    borderRadius: 2,
    cursor: 'pointer',
    transition: 'background-color .2s',
  };

  const btnSecondary: CSSProperties = {
    padding: '12px 32px',
    fontFamily: 'var(--_typography---font--primary-family)',
    fontSize: 15,
    fontWeight: 600,
    color: C.primary,
    backgroundColor: 'transparent',
    border: `1.5px solid ${C.primary}`,
    borderRadius: 2,
    cursor: 'pointer',
    transition: 'all .2s',
  };

  /* ─── Success state ─── */
  if (submitted) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            maxWidth: 640,
            width: '100%',
            fontFamily: 'var(--_typography---font--primary-family)',
            textAlign: 'center',
          }}
        >
          <svg
            viewBox="0 0 22259 4701"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Barnard Inc."
            role="img"
            style={{
              width: '20vw',
              minWidth: '10rem',
              maxWidth: '16rem',
              height: 'auto',
              margin: '0 auto 28px',
              display: 'block',
              fill: 'var(--_theme---heading-accent)',
            }}
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M5570 1076H6507.7C6612.75 1080.26 6715.25 1099.16 6815.2 1132.71C6898.2 1161.51 6972.65 1204.39 7038.52 1261.32C7147.48 1364.48 7207.69 1491.34 7219.16 1641.89C7227.18 1726.71 7219.77 1810.11 7196.95 1892.1C7175.69 1961.94 7140.61 2023.52 7091.72 2076.84C7006.44 2166.77 6904.52 2230.88 6785.97 2269.17C6784.91 2271.16 6784.52 2273.3 6784.8 2275.6C6891.69 2282.84 6988.35 2317.72 7074.76 2380.25C7148.89 2434.87 7207.94 2502.5 7251.9 2583.1C7319.03 2709.1 7344.76 2843.17 7329.06 2985.31C7316.22 3116.57 7266.71 3231.54 7180.58 3330.22C7109.82 3408.18 7026.6 3469.18 6930.95 3513.2C6819.95 3562.98 6703.8 3593.76 6582.53 3605.57C6554.71 3608.17 6527.04 3610.3 6499.52 3612H5570V1076ZM5914.91 1377.65C6105.89 1377.46 6296.85 1377.65 6487.82 1378.24C6556.72 1379.78 6621.81 1396.15 6683.08 1427.35C6729.93 1454.71 6767.54 1491.54 6795.91 1537.83C6846.1 1621.12 6864.81 1711.15 6852.03 1807.92C6837.22 1921.61 6780.51 2007.15 6681.91 2064.56C6625.17 2094.77 6564.76 2113.48 6500.69 2120.68C6481.64 2123.17 6462.55 2125.12 6443.39 2126.53C6267.25 2128.25 6091.09 2128.83 5914.91 2128.28V1377.65ZM5914.91 2431.11C6107.07 2430.54 6299.21 2431.13 6491.33 2432.86C6568.12 2437.06 6642.17 2453.43 6713.48 2481.97C6781.25 2509.5 6838.35 2551.39 6884.77 2607.66C6930.2 2669.89 6956.32 2739.66 6963.1 2816.94C6970.19 2880.79 6966.3 2943.93 6951.41 3006.35C6942.35 3040.46 6927.92 3072.03 6908.15 3101.06C6846.64 3186.7 6765.38 3245.36 6664.37 3277.02C6602.41 3294.36 6539.27 3304.89 6474.96 3308.59C6288.29 3310.31 6101.61 3310.9 5914.91 3310.35V2431.11Z"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M8620.45 1076H8934.96C9296.47 1921.24 9657.75 2766.57 10018.8 3612H9616.61C9532.28 3403.43 9447.71 3194.92 9362.89 2986.48C9086.18 2985.31 8809.47 2984.92 8532.76 2985.31C8568.92 2885.01 8605.55 2784.85 8642.66 2684.82C8840.65 2684.04 9038.64 2683.27 9236.62 2682.48C9079.02 2295.62 8921.76 1908.61 8764.85 1521.47C8762.73 1519.99 8760.58 1519.99 8758.42 1521.47C8474.28 2218.34 8190.16 2915.19 7906.07 3612H7503.86C7876.29 2766.76 8248.48 1921.43 8620.45 1076Z"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M10347.4 1076H11303.8C11389.9 1078.93 11474.9 1091.2 11558.7 1112.83C11667.8 1144.37 11765.2 1196.59 11851 1269.5C11942.8 1354.81 12002.3 1459.07 12029.3 1582.26C12054.5 1684.15 12060 1787.04 12045.6 1890.93C12009 2089.98 11905.9 2243.73 11736.4 2352.18C11643 2410.61 11541.2 2445.3 11431.2 2456.24C11671.4 2841.26 11911.1 3226.51 12150.3 3612H11718.8C11504.5 3240.23 11290.1 2868.42 11075.8 2496.58C10947.9 2495.41 10820.1 2495.03 10692.3 2495.41V3612H10347.4V1076ZM10692.3 1377.65C10865.7 1377.11 11039.2 1377.7 11212.6 1379.41C11264.4 1382.38 11315.9 1388.62 11366.9 1398.12C11421.8 1409.01 11473.7 1428.11 11522.4 1455.41C11600.6 1503.19 11651 1571.59 11673.8 1660.6C11691.3 1741.97 11691.7 1823.42 11675 1904.96C11646.6 2017.75 11578.6 2096.28 11471 2140.56C11416.8 2162.28 11360.7 2176.31 11302.6 2182.65C11266.1 2187.44 11229.5 2190.55 11192.7 2192C11025.9 2192.59 10859.1 2192.78 10692.3 2192.59V1377.65Z"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12536.1 1076H12989.8C13448 1760.88 13906.5 2445.64 14365.3 3130.29C14372.2 3139.83 14378.9 3149.57 14385.2 3159.52C14387.2 3160.58 14389.3 3160.97 14391.6 3160.69V1076H14736.5V3612H14298.1C13832.6 2924.16 13367 2236.27 12901.5 1548.36C12896.6 1542.23 12892.1 1535.8 12888 1529.07C12885.7 1528.49 12883.4 1528.29 12881 1528.48V3612H12536.1V1076Z"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M16181.7 1076H16496.2C16857.6 1921.47 17219.2 2766.81 17581.2 3612H17177.8C17093.6 3403.38 17009 3194.88 16924.1 2986.48C16647.4 2985.69 16370.7 2984.92 16094 2984.14C16130.6 2884.37 16167.3 2784.59 16203.9 2684.82C16401.9 2684.04 16599.9 2683.27 16797.9 2682.48C16640.6 2295.48 16483.3 1908.47 16326.1 1521.47C16324 1519.99 16321.8 1519.99 16319.6 1521.47C16317.6 1526.58 16315.5 1531.65 16313.2 1536.67C16031.3 2228.34 15749.7 2920.12 15468.5 3612H15065.1C15437.6 2766.81 15809.8 1921.47 16181.7 1076Z"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M17908.6 1076H18865C18946.6 1078.84 19027.3 1089.95 19107 1109.32C19212.7 1137.84 19308.2 1185.77 19393.5 1253.13C19494 1338.99 19559.3 1446.75 19589.3 1576.42C19613.5 1672.25 19620.5 1769.29 19610.4 1867.55C19585.8 2042.82 19506.1 2186.83 19371.3 2299.57C19298.1 2359.38 19215.9 2403.02 19124.6 2430.52C19081.4 2442.22 19037.8 2450.99 18993.6 2456.83C19233.4 2841.61 19472.8 3226.68 19711.5 3612H19280.1C19066.2 3239.94 18851.9 2868.13 18637 2496.58C18509.6 2495.41 18382.1 2495.03 18254.7 2495.41V3612H17908.6V1076ZM18254.7 1377.65C18419.2 1377.46 18583.6 1377.65 18748.1 1378.24C18808.6 1380.33 18868.6 1386.96 18928.1 1398.12C18983.1 1408.9 19034.9 1428 19083.6 1455.41C19153.2 1497.77 19201.4 1557.59 19228 1634.88C19242.5 1683.89 19249.4 1733.97 19248.5 1785.12C19250.1 1845.78 19240.2 1904.44 19218.7 1961.09C19181 2046.31 19118.8 2106.13 19032.2 2140.56C18978.1 2162.28 18921.9 2176.31 18863.8 2182.65C18827.4 2187.44 18790.8 2190.55 18753.9 2192C18587.5 2192.59 18421.1 2192.78 18254.7 2192.59V1377.65Z"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M20040 1076H20998.8C21107.9 1079.35 21215.8 1092.8 21322.7 1116.34C21463.3 1149.32 21595.1 1203.5 21717.9 1278.86C21866 1373.63 21984.3 1496.98 22072.7 1648.91C22167.6 1813.53 22226.1 1990.47 22248.1 2179.73C22252.4 2216.07 22255.7 2252.31 22258 2288.46V2403.04C22246.5 2630.62 22179.6 2840.3 22057.5 3032.08C21927.6 3225.73 21757.1 3372.08 21546 3471.11C21396.7 3542.25 21239.7 3585.89 21074.8 3602.06C21029.9 3606.6 20985.1 3609.91 20940.3 3612H20040V1076ZM20385 1398.7C20568.2 1398.5 20751.3 1398.7 20934.5 1399.28C21045.7 1399.97 21154.8 1415.17 21261.9 1444.88C21338.4 1467.96 21410.1 1501.09 21477 1544.27C21657.1 1657.8 21778.9 1816.61 21842.4 2020.72C21873.2 2127.9 21889.7 2237.22 21892.1 2348.68C21893.4 2471.31 21872.5 2589.99 21829.5 2704.7C21741.1 2916.63 21593.2 3071.93 21385.8 3170.63C21249.4 3232.7 21106.4 3270.11 20956.7 3282.87C20921.7 3285.98 20886.7 3287.93 20851.5 3288.72C20696 3289.3 20540.5 3289.5 20385 3289.3V1398.7Z"
            />
            {/* Ring — outer + inner circle sub-paths create the ring via evenodd */}
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M2311.65 0H2386.11C3071.82 23.1942 3645.41 286.521 4106.9 789.975C4486.48 1225.72 4684.52 1734.02 4701 2314.89V2386.11C4682.67 3003.12 4463.07 3535.17 4042.15 3982.25C3600.6 4428.78 3064.77 4668.36 2434.68 4701H2266.32C1604.1 4665.29 1048.85 4405.18 600.575 3920.74C228.037 3496.81 27.8434 3001.46 0 2434.68V2269.56C37.1903 1584.95 311.305 1016.75 822.351 564.962C1251.78 204.299 1748.21 15.9776 2311.65 0ZM2256.61 103.603C2870.61 88.7298 3405.89 283.527 3862.46 687.991C4264.6 1059.98 4503.64 1519.17 4579.59 2065.59C4654.57 2763.3 4458.15 3370.9 3990.35 3888.36C3510.95 4381.77 2925.48 4617.57 2233.95 4595.78C1607.73 4553.79 1084.85 4301.8 665.327 3839.8C268.511 3380.06 81.8078 2844.77 105.222 2233.95C147.842 1615.12 395.519 1096.56 848.252 678.278C1249.96 324.66 1719.41 133.101 2256.61 103.603Z"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M2295.46 223.396C2348.1 222.826 2400.45 224.986 2452.48 229.871C2468.46 279.296 2477.09 330.017 2478.39 382.038C2478.1 685.123 2438.17 982.983 2358.59 1275.62C2333.53 1365.94 2303.31 1454.43 2267.94 1541.1C2246.54 1596.37 2215.78 1645.47 2175.67 1688.41C2164.92 1696.52 2153.05 1699.76 2140.06 1698.12C1918.06 1578.48 1687.11 1480.28 1447.21 1403.5C1272.17 1348.97 1093.02 1319.29 909.767 1314.47C737.351 1314.13 576.553 1355.68 427.364 1439.12C677.692 931.936 1065.13 572.562 1589.66 360.994C1817.63 275.359 2052.9 229.492 2295.46 223.396Z"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M2580.37 236.346C2775.42 260.557 2964.28 308.58 3146.95 380.419C3152.07 382.708 3156.93 385.405 3161.52 388.513C3165.12 487.357 3158.65 585.567 3142.09 683.135C3107.99 882.131 3062.67 1078.55 3006.11 1272.38C2924.59 1572 2830.7 1867.7 2724.44 2159.48C2664.44 2322.27 2593.21 2479.84 2510.76 2632.17C2482.15 2678.02 2449.24 2720.64 2412.01 2760.06C2348.91 2717.61 2286.32 2673.36 2224.23 2627.32C2045.24 2497.84 1853.14 2389.92 1647.94 2303.56C1511.28 2251.53 1370.99 2212.68 1227.05 2187C934.861 2143.07 657.505 2188.4 394.987 2322.98C335.762 2356.86 279.644 2395.18 226.632 2437.92C213.15 2196.12 242.83 1959.77 315.666 1728.88C374.438 1628.03 456.997 1553.03 563.343 1503.87C673.246 1456.2 788.181 1433 908.147 1434.26C1074.16 1436.65 1236.58 1462.02 1395.41 1510.34C1624.77 1585.35 1846 1679.24 2059.12 1792.01C2089.47 1806.81 2121.3 1817.06 2154.62 1822.77C2214.13 1811.37 2261.61 1781.16 2297.08 1732.12C2340 1672.2 2374.53 1607.45 2400.68 1537.86C2539.02 1146.02 2603.77 742.396 2594.94 326.999C2592.34 296.368 2587.48 266.148 2580.37 236.346Z"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M3286.17 443.551C3329.29 459.175 3370.31 479.142 3409.2 503.446C3703.82 680.417 3947.19 911.906 4139.28 1197.91C4196.55 1297.3 4250.49 1398.75 4301.16 1502.25C4447.01 1847.5 4502.05 2206.88 4466.27 2580.37C4454.55 2700.46 4430.82 2818.09 4395.05 2933.27C4051.63 2749.98 3690.64 2704.11 3312.07 2795.67C3139.62 2840.32 2987.45 2921.26 2855.57 3038.49C2758.66 3143.3 2698.76 3266.87 2675.88 3409.2C2656.15 3532.55 2649.67 3656.68 2656.45 3781.52C2659.28 3838.83 2663.6 3896.03 2669.4 3953.11C2671.83 3955.15 2674.53 3956.77 2677.5 3957.97C2971.6 3994.23 3264.05 4040.63 3554.89 4097.19C3556.38 4098.51 3557.45 4100.13 3558.13 4102.04C3171.45 4370.34 2741.93 4494.99 2269.56 4475.99C1856.67 4463.49 1481.11 4340.46 1142.87 4106.9C1442.52 4044.54 1744.7 3996.53 2049.4 3962.83C2072.77 3788.16 2074.39 3613.33 2054.26 3438.33C2024.06 3216.44 1914.52 3046.47 1725.64 2928.41C1572.95 2837.22 1407.83 2782.18 1230.29 2763.29C923.733 2728.05 632.349 2778.77 356.136 2915.46C339.408 2925.71 322.682 2935.96 305.953 2946.22C299.689 2936.34 295.373 2925.55 293.003 2913.84C267.708 2806.8 248.282 2698.88 234.726 2590.08C323.644 2505.37 424.55 2437.92 537.442 2387.73C651.548 2335.76 771.339 2305.55 896.816 2297.08C1124.68 2279.53 1344.84 2312.98 1557.29 2397.44C1831.02 2509.93 2082.48 2657.78 2311.65 2841C2338.63 2862.58 2368.84 2878.23 2402.3 2887.94C2454.16 2877.38 2496.79 2851.48 2530.19 2810.24C2598.23 2719.55 2656.51 2622.42 2705.02 2518.85C2797.14 2319.13 2875.92 2114.08 2941.36 1903.71C3077.95 1501.47 3184.79 1091.37 3261.89 673.421C3277.17 597.509 3285.26 520.884 3286.17 443.551Z"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M3849.51 4701H3797.71C3723.99 4688.28 3672.74 4647.29 3643.92 4577.97C3614.95 4474.85 3645.7 4395.53 3736.19 4340.01C3812.47 4309.19 3883.7 4317.83 3949.88 4365.91C4013.11 4430.63 4028.78 4505.64 3996.82 4590.92C3965.58 4651.89 3916.46 4688.6 3849.51 4701ZM3794.47 4354.58C3904.26 4349.53 3965.77 4401.33 3979.01 4509.98C3978.04 4552.33 3963.47 4589.01 3935.31 4620.06C3923.42 4598.47 3884.48 4540.06 3875.41 4534.26C3911.64 4518.5 3926.21 4490.98 3919.12 4451.71C3909.18 4417.26 3885.97 4399.45 3849.51 4398.29C3810.66 4396.67 3771.81 4396.12 3732.96 4396.67V4623.3H3794.47V4539.12C3805.41 4538.34 3822.92 4538.46 3826.86 4545.71C3840.36 4570.54 3852.2 4595.23 3865.7 4620.06C3887.2 4622.75 3908.79 4624.37 3930.45 4624.92C3873.11 4673.74 3810.5 4681.32 3742.67 4647.58C3673 4597.17 3651.95 4530.8 3679.54 4448.47C3702.04 4397.35 3740.34 4366.04 3794.47 4354.58ZM3794.47 4445.23C3810.69 4444.68 3826.9 4445.06 3843.03 4446.85C3870.79 4449.93 3869.5 4490.41 3849.51 4492.18C3831.18 4493.79 3812.86 4494.34 3794.47 4493.79V4445.23Z"
            />
          </svg>
          <h3
            style={{
              fontFamily: 'var(--_typography---font--primary-family)',
              fontSize: 24,
              fontWeight: 600,
              color: 'var(--_theme---text)',
              margin: '0 0 12px',
              lineHeight: 1.2,
            }}
          >
            {successMessage}
          </h3>
          <p
            style={{
              fontSize: 15,
              color: 'color-mix(in srgb, var(--_theme---text) 60%, transparent)',
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            We'll be in touch shortly. If you have any urgent questions, feel free to contact us
            directly.
          </p>
        </div>
      </div>
    );
  }

  /* ─── Pre-event placeholder (drawer should be closed in this state) ─── */
  if (!config || selectedSituationIndex === null || !selectedSituation) {
    return (
      <div
        style={{
          padding: '40px 20px',
          boxSizing: 'border-box',
          fontFamily: 'var(--_typography---font--primary-family)',
          color: 'color-mix(in srgb, var(--_theme---text) 60%, transparent)',
          textAlign: 'center',
        }}
      >
        <FormStyles />
        <p style={{ fontSize: 14, margin: 0 }}>
          {config
            ? 'Choose a starting point to begin.'
            : 'Routing form configuration not available.'}
        </p>
      </div>
    );
  }

  /* ─── Step 1: conditional fields for the selected situation ─── */
  const renderStep1 = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h3
          style={{
            fontFamily: 'var(--_typography---font--primary-family)',
            fontSize: 'var(--_typography---font-size--h4, 20px)',
            fontWeight: 'var(--_typography---font--primary-semibold, 600)' as any,
            color: 'var(--_theme---text, #1a1a1a)',
            margin: '0 0 6px',
            lineHeight: 1.3,
          }}
        >
          {selectedSituation.label}
        </h3>
        <p
          style={{
            fontFamily: 'var(--_typography---font--primary-family)',
            fontSize: 'var(--_typography---font-size--text-small, 14px)',
            color: 'color-mix(in srgb, var(--_theme---text, #6b6b6b) 60%, transparent)',
            margin: 0,
            lineHeight: 1.6,
          }}
        >
          Tell us a bit about your situation. The more we know, the more useful our first reply will
          be.
        </p>
      </div>

      {selectedSituation.fields.map((field) => (
        <div key={field.name}>
          <Label required={field.required}>{field.label}</Label>
          {renderField(
            field,
            fieldValues[field.name],
            (v) => setFieldValue(field.name, v),
            hasError(field.name),
          )}
          <FieldError show={hasError(field.name)} />
        </div>
      ))}

      {(selectedSituation.showFileUpload || config.alwaysShowFileUpload) && (
        <div>
          <Label>
            {selectedSituation.fileUploadLabel || 'Upload relevant documents (optional)'}
          </Label>
          <FileUpload publicKey={uploadcareKey} files={uploadedFiles} onChange={setUploadedFiles} />
        </div>
      )}
    </div>
  );

  /* ─── Step 2: contact details ─── */
  const renderStep2 = () => {
    const cc = config.contactConfig;
    const showCompany = !!cc.showCompany;
    const companyRequired = cc.companyRequired !== false;
    return (
      <div className="rf-grid">
        <div className="rf-full">
          <h3
            style={{
              fontFamily: 'var(--_typography---font--primary-family)',
              fontSize: 'var(--_typography---font-size--h4, 20px)',
              fontWeight: 'var(--_typography---font--primary-semibold, 600)' as any,
              color: 'var(--_theme---text, #1a1a1a)',
              margin: '0 0 6px',
              lineHeight: 1.3,
            }}
          >
            Your contact details
          </h3>
          <p
            style={{
              fontFamily: 'var(--_typography---font--primary-family)',
              fontSize: 'var(--_typography---font-size--text-small, 14px)',
              color: 'color-mix(in srgb, var(--_theme---text, #6b6b6b) 60%, transparent)',
              margin: 0,
              lineHeight: 1.6,
            }}
          >
            Confidential. No obligation. Clear next steps.
          </p>
        </div>

        <div className="rf-half">
          <Label required>Full name</Label>
          <Input
            value={(fieldValues['full-name'] as string) || ''}
            onChange={(v) => setFieldValue('full-name', v)}
            placeholder="e.g. Jane Smith"
            hasError={hasError('full-name')}
          />
          <FieldError show={hasError('full-name')} />
        </div>

        {showCompany && (
          <div className="rf-half">
            <Label required={companyRequired}>{cc.companyLabel || 'Company / organisation'}</Label>
            <Input
              value={(fieldValues['company'] as string) || ''}
              onChange={(v) => setFieldValue('company', v)}
              placeholder="Organisation name"
              hasError={hasError('company')}
            />
            <FieldError show={hasError('company')} />
          </div>
        )}

        <div className="rf-half">
          <Label required>Role</Label>
          <Select
            options={cc.roleOptions}
            value={(fieldValues['role'] as string) || ''}
            onChange={(v) => setFieldValue('role', v)}
            hasError={hasError('role')}
          />
          <FieldError show={hasError('role')} />
        </div>

        <div className="rf-half">
          <Label required>Email address</Label>
          <Input
            type="email"
            value={(fieldValues['email'] as string) || ''}
            onChange={(v) => setFieldValue('email', v)}
            placeholder="you@example.com"
            hasError={hasError('email')}
          />
          <FieldError show={hasError('email')} message="Please enter a valid email address" />
        </div>

        <div className="rf-half">
          <Label required>Phone</Label>
          <Input
            type="tel"
            value={(fieldValues['phone'] as string) || ''}
            onChange={(v) => setFieldValue('phone', v)}
            placeholder="+27 82 000 0000"
            hasError={hasError('phone')}
          />
          <FieldError show={hasError('phone')} />
        </div>

        <div className="rf-full">
          <FieldDivider />
        </div>

        <div className="rf-full">
          <Label required>Preferred contact method</Label>
          <RadioGroup
            name="preferred-contact"
            options={PREFERRED_CONTACT_OPTIONS}
            value={(fieldValues['preferred-contact'] as string) || ''}
            onChange={(v) => setFieldValue('preferred-contact', v)}
            hasError={hasError('preferred-contact')}
          />
          <FieldError show={hasError('preferred-contact')} />
        </div>

        <div className="rf-full">
          <Label required>How urgent is this?</Label>
          <RadioGroup
            name="urgency"
            options={URGENCY_OPTIONS}
            value={(fieldValues['urgency'] as string) || ''}
            onChange={(v) => setFieldValue('urgency', v)}
            hasError={hasError('urgency')}
          />
          <FieldError show={hasError('urgency')} />
        </div>
      </div>
    );
  };

  /* ─── Main render ─── */
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '40px 20px',
        boxSizing: 'border-box',
      }}
    >
      <form
        className="rf-form-root"
        data-name={`Routing Form-ui`}
        name="Routing Form-ui"
        method="post"
        onSubmit={(e) => e.preventDefault()}
        style={{
          maxWidth: 720,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: 'var(--_typography---font--primary-family)',
          boxSizing: 'border-box',
          color: 'var(--_theme---text, #1a1a1a)',
        }}
      >
        <FormStyles />

        <h2
          style={{
            fontFamily: 'var(--_typography---font--primary-family)',
            fontSize: 'var(--_typography---font-size--h2)',
            fontWeight: 'var(--_typography---font--primary-semibold)' as any,
            color: 'var(--_theme---text, #1a1a1a)',
            margin: '0 0 8px',
            lineHeight: 1.2,
            letterSpacing: -0.5,
          }}
        >
          {formTitle}
        </h2>
        <p
          style={{
            fontFamily: 'var(--_typography---font--primary-family)',
            fontSize: 'var(--_typography---font-size--text-small)',
            color: 'color-mix(in srgb, var(--_theme---text, #6b6b6b) 60%, transparent)',
            margin: '0 0 28px',
            lineHeight: 1.6,
          }}
        >
          {formSubtext}
        </p>

        <StepProgress current={step} />

        <div style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ ...stepStyle, willChange: 'transform, opacity' }}>
            {displayedStep === 1 ? renderStep1() : renderStep2()}
          </div>
        </div>

        {/* ─── Navigation ─── */}
        <div
          style={{
            display: 'flex',
            justifyContent: step === 1 ? 'flex-end' : 'space-between',
            marginTop: 36,
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          {step === 2 &&
            (useCustomButtons ? (
              <SlotButton onClick={goBack} disabled={submitting}>
                {backButton}
              </SlotButton>
            ) : (
              <div
                role="button"
                tabIndex={0}
                onClick={goBack}
                style={{
                  ...btnSecondary,
                  ...(submitting
                    ? { opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' as const }
                    : {}),
                  userSelect: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onMouseEnter={(e) => {
                  if (!submitting)
                    (e.currentTarget as HTMLElement).style.backgroundColor = `${C.primary}0a`;
                }}
                onMouseLeave={(e) => {
                  if (!submitting)
                    (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                }}
              >
                ← Back
              </div>
            ))}
          {step === 1 ? (
            useCustomButtons ? (
              <SlotButton onClick={goNext}>{continueButton}</SlotButton>
            ) : (
              <div
                role="button"
                tabIndex={0}
                onClick={goNext}
                style={{
                  ...btnPrimary,
                  userSelect: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLElement).style.backgroundColor = C.primaryLight)
                }
                onMouseLeave={(e) =>
                  ((e.currentTarget as HTMLElement).style.backgroundColor = C.primary)
                }
              >
                Continue →
              </div>
            )
          ) : useCustomButtons ? (
            <SlotButton onClick={submit} disabled={submitting}>
              {submitButton}
            </SlotButton>
          ) : (
            <div
              role="button"
              tabIndex={0}
              onClick={submit}
              style={{
                ...btnPrimary,
                backgroundColor: submitting ? C.muted : C.gold,
                cursor: submitting ? 'not-allowed' : 'pointer',
                ...(submitting ? { pointerEvents: 'none' as const } : {}),
                userSelect: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onMouseEnter={(e) => {
                if (!submitting) (e.currentTarget as HTMLElement).style.backgroundColor = '#c49e3f';
              }}
              onMouseLeave={(e) => {
                if (!submitting) (e.currentTarget as HTMLElement).style.backgroundColor = C.gold;
              }}
            >
              {submitting ? 'Submitting…' : selectedSituation?.submitLabel || 'Submit enquiry'}
            </div>
          )}
        </div>

        {submitError && (
          <p
            style={{
              fontFamily: 'var(--_typography---font--primary-family)',
              fontSize: 'var(--_typography---font-size--text-main)',
              color: C.error,
              textAlign: 'center',
              marginTop: 16,
            }}
          >
            Something went wrong. Please try again or contact us directly.
          </p>
        )}
      </form>
    </div>
  );
}

export default declareComponent(RoutingForm, {
  name: 'Routing Form',
  description:
    'Config-driven routing form triggered by Routing Statement CTAs via the barnard:routing-form custom event. Reads situation config from window.RoutingFormConfigs[configKey]. Submits via a hidden Webflow shadow form.',
  group: 'Forms',
  props: {
    configKey: props.Text({
      name: 'Config key',
      defaultValue: 'trade-marks',
      tooltip:
        'Key into window.RoutingFormConfigs. Bind this to the CMS field that identifies the sub-practice (e.g. a slug like "trade-marks").',
    }),
    formTitle: props.Text({
      name: 'Form title',
      defaultValue: "Let's route this correctly",
    }),
    formSubtext: props.Text({
      name: 'Form subtext',
      defaultValue: "A couple of quick questions and we'll point you to the right team.",
    }),
    successMessage: props.Text({
      name: 'Success message',
      defaultValue: "Thanks — we've got what we need to route this correctly.",
    }),
    uploadcareKey: props.Text({
      name: 'Uploadcare public key',
      defaultValue: 'aed77060ec324cacad46',
    }),
    useCustomButtons: props.Boolean({
      name: 'Use custom buttons',
      defaultValue: false,
    }),
    continueButton: props.Slot({
      name: 'Continue Button',
      tooltip:
        'Drop a custom button component here for the "Continue" action. Requires "Use custom buttons" to be toggled on.',
    }),
    backButton: props.Slot({
      name: 'Back Button',
      tooltip:
        'Drop a custom button component here for the "Back" action. Requires "Use custom buttons" to be toggled on.',
    }),
    submitButton: props.Slot({
      name: 'Submit Button',
      tooltip:
        'Drop a custom button component here for the "Submit" action. Requires "Use custom buttons" to be toggled on.',
    }),
  },
});