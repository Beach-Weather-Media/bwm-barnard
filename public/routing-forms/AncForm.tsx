import { declareComponent } from '@webflow/react';
import { props } from '@webflow/data-types';
import { useState, useCallback, useMemo, useRef, useEffect } from 'react';

/* ─── types ─── */
interface UploadedFile {
  name: string;
  url: string;
  uuid: string;
}

interface FormData {
  partner1: string;
  partner2: string;
  email: string;
  mobile: string;
  preferredContact: string;
  weddingDate: string;
  inSouthAfrica: string;
  propertyOption: string;
  ownsBusiness: string;
  significantAssets: string;
  excludeAssets: string;
  concerns: string[];
  notedConcerns: string;
  bookedDate: string;
  urgency: string;
  availablePretoria: string;
  specialInstructions: string;
  uploadedFiles: UploadedFile[];
}

const INITIAL: FormData = {
  partner1: '',
  partner2: '',
  email: '',
  mobile: '',
  preferredContact: '',
  weddingDate: '',
  inSouthAfrica: '',
  propertyOption: '',
  ownsBusiness: '',
  significantAssets: '',
  excludeAssets: '',
  concerns: [],
  notedConcerns: '',
  bookedDate: '',
  urgency: '',
  availablePretoria: '',
  specialInstructions: '',
  uploadedFiles: [],
};

const STEPS = [
  'Basic details',
  'What are you looking for?',
  'Practical considerations',
  'Timing & logistics',
  'Optional details',
];

const CONCERN_OPTIONS = [
  'Asset protection',
  'Existing property',
  'Business risk',
  'Debt separation',
  'General planning',
  'Other',
];

/* ─── palette (from site styles) ─── */
const C = {
  primary: '#582c83',
  primaryLight: '#7a4faa',
  gold: '#ad8935',
  goldLight: '#eee8d7',
  bg: '#ffffff',
  surface: '#f8f7f5',
  border: '#d9d5ce',
  text: '#1a1a1a',
  muted: '#6b6b6b',
  error: '#c0392b',
  white: '#ffffff',
};

/* ─── small helpers ─── */
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(step: number, d: FormData): string[] {
  const e: string[] = [];
  if (step === 0) {
    if (!d.partner1.trim()) e.push('partner1');
    if (!d.partner2.trim()) e.push('partner2');
    if (!d.email.trim() || !emailRegex.test(d.email)) e.push('email');
    if (!d.mobile.trim()) e.push('mobile');
    if (!d.preferredContact.trim()) e.push('preferredContact');
    if (!d.inSouthAfrica) e.push('inSouthAfrica');
  }
  if (step === 1) {
    if (!d.propertyOption) e.push('propertyOption');
  }
  if (step === 2) {
    if (!d.ownsBusiness) e.push('ownsBusiness');
    if (!d.significantAssets) e.push('significantAssets');
    if (!d.excludeAssets) e.push('excludeAssets');
  }
  if (step === 3) {
    if (!d.bookedDate) e.push('bookedDate');
    if (!d.urgency) e.push('urgency');
    if (!d.availablePretoria) e.push('availablePretoria');
  }
  return e;
}

/* ─── shared field styles (matching .form_field) ─── */
const fieldStyle: React.CSSProperties = {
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

/* ─── CSS for ::placeholder (can't be set inline) ─── */
function FormStyles() {
  return (
    <style>{`
      .anc-field::placeholder {
        color: color-mix(in srgb, var(--_theme---text, #6b6b6b) 60%, transparent);
      }
      .anc-field:focus {
        border-color: ${fieldFocusBorder};
      }
      .anc-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 20px;
      }
      .anc-grid > .anc-half {
        flex: 1 1 calc(50% - 10px);
        min-width: 220px;
      }
      .anc-grid > .anc-full {
        flex: 1 1 100%;
      }
      @media (max-width: 480px) {
        .anc-grid > .anc-half {
          flex: 1 1 100%;
          min-width: 0;
        }
      }
      .anc-field[type="date"]::-webkit-calendar-picker-indicator {
        color: var(--_theme---heading-accent);
        cursor: pointer;
        opacity: 1;
      }
    `}</style>
  );
}

/* ─── reusable sub-components ─── */
function Label({ children, required }: { children: React.ReactNode; required?: boolean }) {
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
          fontFamily:
            'var(--_typography---font--primary-family, var(--_typography---font--primary-family))',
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
      className="anc-field"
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
              fontFamily:
                'var(--_typography---font--primary-family, var(--_typography---font--primary-family))',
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
            {/* Pill toggle track */}
            <span
              style={{
                position: 'relative',
                width: 40,
                height: 22,
                borderRadius: 11,
                backgroundColor: checked
                  ? 'var(--_theme---button-primary--background)'
                  : 'transparent',
                border: `2px solid ${checked ? 'var(--_theme---button-primary--background)' : hasError ? C.error : 'var(--_theme---border, #d9d5ce)'}`,
                transition: 'all .2s',
                flexShrink: 0,
              }}
            >
              {/* Toggle knob */}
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

function CheckboxGroup({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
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
              fontFamily:
                'var(--_typography---font--primary-family, var(--_typography---font--primary-family))',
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
            {/* Pill toggle track */}
            <span
              style={{
                position: 'relative',
                width: 40,
                height: 22,
                borderRadius: 11,
                backgroundColor: checked
                  ? 'var(--_theme---button-primary--background)'
                  : 'transparent',
                border: `2px solid ${checked ? 'var(--_theme---button-primary--background)' : 'var(--_theme---border, #d9d5ce)'}`,
                transition: 'all .2s',
                flexShrink: 0,
              }}
            >
              {/* Toggle knob */}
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

function FieldError({ show }: { show: boolean }) {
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
      This field is required
    </p>
  );
}

function EmailError({ show }: { show: boolean }) {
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
      Please enter a valid email address
    </p>
  );
}

/* ─── field divider ─── */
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

/* ─── step progress ─── */
function StepProgress({ current, total }: { current: number; total: number }) {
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
          Step {current + 1} of {total}
        </span>
        <span
          style={{
            fontFamily: 'var(--_typography---font--primary-family)',
            fontSize: 13,
            fontWeight: 600,
            color: C.primary,
          }}
        >
          {STEPS[current]}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              // CHANGED: active segments use button-primary background; inactive use theme border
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

/* ─── Uploadcare file upload ─── */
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

          const res = await fetch('https://upload.uploadcare.com/base/', {
            method: 'POST',
            body,
          });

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

      if (newFiles.length > 0) {
        onChange([...files, ...newFiles]);
      }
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
      {/* Upload field styled to match screenshot */}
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
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || !publicKey}
          style={{
            height: '100%',
            padding: '0 1.2rem',
            fontFamily:
              'var(--_typography---font--primary-family, var(--_typography---font--primary-family))',
            fontSize: 14,
            fontWeight: 700,
            color: C.white,
            backgroundColor: uploading ? C.muted : C.primary,
            border: 'none',
            cursor: uploading ? 'not-allowed' : 'pointer',
            transition: 'background-color .2s',
            flexShrink: 0,
            borderTopLeftRadius: 'calc(var(--radius--main) - 1px)',
            borderBottomLeftRadius: 'calc(var(--radius--small) - 1px)',
          }}
        >
          {uploading ? 'Uploading…' : 'Upload'}
        </button>
        <span
          style={{
            flex: 1,
            padding: '0 0.9rem',
            fontFamily:
              'var(--_typography---font--primary-family, var(--_typography---font--primary-family))',
            fontSize: 14,
            // CHANGED: was C.muted — now uses theme text at 60% opacity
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

      {/* Uploaded file list */}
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
                fontFamily:
                  'var(--_typography---font--primary-family, var(--_typography---font--primary-family))',
                fontSize: 13,
              }}
            >
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: C.primary,
                  textDecoration: 'none',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  flex: 1,
                }}
              >
                {f.name}
              </a>
              <button
                type="button"
                onClick={() => removeFile(f.uuid)}
                style={{
                  background: 'none',
                  border: 'none',
                  // CHANGED: was C.muted — now uses theme text at 60% opacity
                  color: 'color-mix(in srgb, var(--_theme---text) 60%, transparent)',
                  cursor: 'pointer',
                  fontSize: 16,
                  padding: '0 0 0 12px',
                  lineHeight: 1,
                  flexShrink: 0,
                }}
                title="Remove file"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload error */}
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
            // CHANGED: was C.muted — now uses theme text at 60% opacity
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

/* ─── transition constants ─── */
const TRANSITION_DURATION = 250; // ms per phase (exit + enter = 500ms total)
const EASE_IN_OUT_EXPO = 'cubic-bezier(0.87, 0, 0.13, 1)';

/* ─── main component ─── */
function ANCForm({
  formTitle,
  formSubtext,
  formName,
  successMessage,
  uploadcareKey,
  continueButton,
  submitButton,
  backButton,
}: {
  formTitle: string;
  formSubtext: string;
  formName: string;
  successMessage: string;
  uploadcareKey: string;
  continueButton: React.ReactNode;
  submitButton: React.ReactNode;
  backButton: React.ReactNode;
}) {
  const [step, setStep] = useState(0);
  const [displayedStep, setDisplayedStep] = useState(0);
  const [animPhase, setAnimPhase] = useState<'idle' | 'exiting' | 'entering'>('idle');
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const pendingStepRef = useRef<number | null>(null);
  const [data, setData] = useState<FormData>(INITIAL);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  /* ─── Height measurement ─── */
  const [measuredHeight, setMeasuredHeight] = useState<number | null>(null);
  const measureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (measureRef.current) {
      const children = measureRef.current.children;
      let maxH = 0;
      for (let i = 0; i < children.length; i++) {
        const h = (children[i] as HTMLElement).offsetHeight;
        if (h > maxH) maxH = h;
      }
      if (maxH > 0) setMeasuredHeight(maxH);
    }
  }, []);

  const set = useCallback(<K extends keyof FormData>(key: K, value: FormData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => prev.filter((e) => e !== key));
  }, []);

  const has = useCallback(
    (field: string) => attempted && errors.includes(field),
    [attempted, errors],
  );

  const next = useCallback(() => {
    if (animPhase !== 'idle') return;
    const errs = validate(step, data);
    if (errs.length) {
      setErrors(errs);
      setAttempted(true);
      return;
    }
    setAttempted(false);
    setErrors([]);
    if (step < STEPS.length - 1) {
      pendingStepRef.current = step + 1;
      setDirection('forward');
      setAnimPhase('exiting');
    }
  }, [step, data, animPhase]);

  const prev = useCallback(() => {
    if (animPhase !== 'idle') return;
    setAttempted(false);
    setErrors([]);
    if (step > 0) {
      pendingStepRef.current = step - 1;
      setDirection('back');
      setAnimPhase('exiting');
    }
  }, [step, animPhase]);

  // Transition state machine
  useEffect(() => {
    if (animPhase === 'exiting') {
      const timer = setTimeout(() => {
        const nextStep = pendingStepRef.current ?? step;
        setStep(nextStep);
        setDisplayedStep(nextStep);
        pendingStepRef.current = null;
        setAnimPhase('entering');
      }, TRANSITION_DURATION);
      return () => clearTimeout(timer);
    }
    if (animPhase === 'entering') {
      // Single rAF for tighter handoff — paint the start position then immediately transition
      requestAnimationFrame(() => {
        setAnimPhase('idle');
      });
    }
  }, [animPhase, step]);

  // Compute transform + opacity for the step container
  const stepStyle = useMemo((): React.CSSProperties => {
    const base: React.CSSProperties = {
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
      // Start position (no transition yet — set instantly)
      return {
        transition: 'none',
        opacity: 0,
        transform: direction === 'forward' ? 'translateX(50%)' : 'translateX(-50%)',
      };
    }
    // idle
    return {
      ...base,
      opacity: 1,
      transform: 'translateX(0)',
    };
  }, [animPhase, direction]);

  const submit = useCallback(async () => {
    setSubmitting(true);
    setSubmitError(false);

    try {
      // Find the native Webflow shadow form in the parent document
      const shadowForm = document.querySelector<HTMLFormElement>(
        'form[data-name="ANC Multistep Form"]',
      );

      if (!shadowForm) {
        throw new Error('Shadow form not found on page');
      }

      // Helper to set a hidden input value by name attribute
      const setField = (name: string, value: string) => {
        const input = shadowForm.querySelector<HTMLInputElement>(`input[name="${name}"]`);
        if (input) {
          const nativeSetter = Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            'value',
          )?.set;
          if (nativeSetter) {
            nativeSetter.call(input, value);
          } else {
            input.value = value;
          }
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
      };

      // Populate shadow form fields with user data
      setField('Partner 1 Full Name', data.partner1);
      setField('Partner 2 Full Name', data.partner2);
      setField('Email Address', data.email);
      setField('Mobile Number', data.mobile);
      setField('Preferred Contact Person', data.preferredContact);
      setField('Wedding Date', data.weddingDate || 'Not provided');
      setField('Marriage in South Africa', data.inSouthAfrica);
      setField('Property Option', data.propertyOption);
      setField('Owns Business', data.ownsBusiness);
      setField('Significant Assets', data.significantAssets);
      setField('Exclude Assets from Accrual', data.excludeAssets);
      setField('Concerns', data.concerns.length ? data.concerns.join(', ') : 'None');
      setField('Noted Concerns', data.notedConcerns || 'None');
      setField('Booked Wedding Date', data.bookedDate);
      setField('Urgency', data.urgency);
      setField('Available in Pretoria', data.availablePretoria);
      setField('Special Instructions', data.specialInstructions || 'None');
      setField(
        'Uploaded Documents',
        data.uploadedFiles.length
          ? data.uploadedFiles.map((f) => `${f.name}: ${f.url}`).join(' | ')
          : 'None',
      );

      // Trigger native Webflow form submission
      const submitBtn = shadowForm.querySelector<HTMLElement>(
        'input[type="submit"], button[type="submit"]',
      );

      if (submitBtn) {
        submitBtn.click();
      } else {
        shadowForm.requestSubmit();
      }

      // Poll for Webflow's success/fail indicators
      await new Promise<void>((resolve, reject) => {
        let attempts = 0;
        const check = setInterval(() => {
          attempts++;
          const parent = shadowForm.parentElement;
          const done = parent?.querySelector('.w-form-done');
          const fail = parent?.querySelector('.w-form-fail');

          if (done && getComputedStyle(done).display !== 'none') {
            clearInterval(check);
            resolve();
          } else if (fail && getComputedStyle(fail).display !== 'none') {
            clearInterval(check);
            reject(new Error('Webflow form submission failed'));
          } else if (attempts > 50) {
            clearInterval(check);
            resolve();
          }
        }, 100);
      });

      setSubmitted(true);
    } catch {
      setSubmitError(true);
    } finally {
      setSubmitting(false);
    }
  }, [data]);

  /* ─── Global click listener for slotted buttons with data-action ─── */
  const nextRef = useRef(next);
  const prevRef = useRef(prev);
  const submitRef = useRef(submit);
  nextRef.current = next;
  prevRef.current = prev;
  submitRef.current = submit;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      // Walk up from the click target to find a data-action attribute
      const actionEl = target.closest<HTMLElement>('[data-action]');
      if (!actionEl) return;
      const action = actionEl.getAttribute('data-action');
      if (action === 'continue') {
        e.preventDefault();
        nextRef.current();
      } else if (action === 'submit') {
        e.preventDefault();
        submitRef.current();
      } else if (action === 'back') {
        e.preventDefault();
        prevRef.current();
      }
    };
    document.addEventListener('click', handler, true);
    return () => document.removeEventListener('click', handler, true);
  }, []);

  const fieldGap = 20;

  /* ─── button styles ─── */
  const btnPrimary: React.CSSProperties = {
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

  const btnSecondary: React.CSSProperties = {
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

  /* ─── success state ─── */
  if (submitted) {
    return (
      <div
        style={{
          minHeight: '100vh',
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
              // CHANGED: was C.text — now uses theme text variable directly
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
              // CHANGED: was C.muted — now uses theme text at 60% opacity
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

  /* ─── Step content renderer (used for both measurement and display) ─── */
  const renderStep = (s: number) => {
    const gap = fieldGap;
    switch (s) {
      case 0:
        return (
          <div className="anc-grid">
            <div className="anc-half">
              <Label required>Full name of Partner 1</Label>
              <Input
                value={data.partner1}
                onChange={(v) => set('partner1', v)}
                placeholder="e.g. Jane Smith"
                hasError={has('partner1')}
              />
              <FieldError show={has('partner1')} />
            </div>
            <div className="anc-half">
              <Label required>Full name of Partner 2</Label>
              <Input
                value={data.partner2}
                onChange={(v) => set('partner2', v)}
                placeholder="e.g. John Smith"
                hasError={has('partner2')}
              />
              <FieldError show={has('partner2')} />
            </div>
            <div className="anc-half">
              <Label required>Email address</Label>
              <Input
                type="email"
                value={data.email}
                onChange={(v) => set('email', v)}
                placeholder="you@example.com"
                hasError={has('email')}
              />
              <EmailError show={has('email')} />
            </div>
            <div className="anc-half">
              <Label required>Mobile number</Label>
              <Input
                type="tel"
                value={data.mobile}
                onChange={(v) => set('mobile', v)}
                placeholder="+27 82 000 0000"
                hasError={has('mobile')}
              />
              <FieldError show={has('mobile')} />
            </div>
            <div className="anc-half">
              <Label required>Preferred contact person</Label>
              <Input
                value={data.preferredContact}
                onChange={(v) => set('preferredContact', v)}
                placeholder="Who should we contact?"
                hasError={has('preferredContact')}
              />
              <FieldError show={has('preferredContact')} />
            </div>
            <div className="anc-half">
              <Label>Wedding date</Label>
              <Input type="date" value={data.weddingDate} onChange={(v) => set('weddingDate', v)} />
            </div>
            <div className="anc-full">
              <FieldDivider />
            </div>
            <div className="anc-full">
              <Label required>Is the marriage taking place in South Africa?</Label>
              <RadioGroup
                name="inSouthAfrica"
                options={['Yes', 'No']}
                value={data.inSouthAfrica}
                onChange={(v) => set('inSouthAfrica', v)}
                hasError={has('inSouthAfrica')}
              />
              <FieldError show={has('inSouthAfrica')} />
            </div>
          </div>
        );
      case 1:
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap }}>
            <div>
              <Label required>Which option are you considering?</Label>
              <RadioGroup
                name="propertyOption"
                options={[
                  'Out of community of property with accrual',
                  'Out of community of property without accrual',
                  'Not sure — we need guidance',
                ]}
                value={data.propertyOption}
                onChange={(v) => set('propertyOption', v)}
                hasError={has('propertyOption')}
              />
              <FieldError show={has('propertyOption')} />
            </div>
          </div>
        );
      case 2:
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div>
              <Label required>Does either person own a business?</Label>
              <RadioGroup
                name="ownsBusiness"
                options={['Yes', 'No']}
                value={data.ownsBusiness}
                onChange={(v) => set('ownsBusiness', v)}
                hasError={has('ownsBusiness')}
              />
              <FieldError show={has('ownsBusiness')} />
            </div>
            <FieldDivider />
            <div>
              <Label required>Does either person have significant existing assets?</Label>
              <RadioGroup
                name="significantAssets"
                options={['Yes', 'No']}
                value={data.significantAssets}
                onChange={(v) => set('significantAssets', v)}
                hasError={has('significantAssets')}
              />
              <FieldError show={has('significantAssets')} />
            </div>
            <FieldDivider />
            <div>
              <Label required>Do you want to exclude any specific assets from accrual?</Label>
              <RadioGroup
                name="excludeAssets"
                options={['Yes', 'No', 'Not sure']}
                value={data.excludeAssets}
                onChange={(v) => set('excludeAssets', v)}
                hasError={has('excludeAssets')}
              />
              <FieldError show={has('excludeAssets')} />
            </div>
            <FieldDivider />
            <div>
              <Label>Is there a particular concern we should know about?</Label>
              <CheckboxGroup
                options={CONCERN_OPTIONS}
                value={data.concerns}
                onChange={(v) => set('concerns', v)}
              />
            </div>
          </div>
        );
      case 3:
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div>
              <Label required>Have you already booked a wedding date?</Label>
              <RadioGroup
                name="bookedDate"
                options={['Yes', 'No']}
                value={data.bookedDate}
                onChange={(v) => set('bookedDate', v)}
                hasError={has('bookedDate')}
              />
              <FieldError show={has('bookedDate')} />
            </div>
            <FieldDivider />
            <div>
              <Label required>How urgent is this?</Label>
              <RadioGroup
                name="urgency"
                options={['Within 7 days', 'Within 14 days', 'More than 14 days away']}
                value={data.urgency}
                onChange={(v) => set('urgency', v)}
                hasError={has('urgency')}
              />
              <FieldError show={has('urgency')} />
            </div>
            <FieldDivider />
            <div>
              <Label required>Are both parties available to sign in Pretoria?</Label>
              <RadioGroup
                name="availablePretoria"
                options={['Yes', 'No', 'Not sure']}
                value={data.availablePretoria}
                onChange={(v) => set('availablePretoria', v)}
                hasError={has('availablePretoria')}
              />
              <FieldError show={has('availablePretoria')} />
            </div>
          </div>
        );
      case 4:
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap }}>
            <div>
              <Label>Upload ID copies or supporting documents if needed</Label>
              <FileUpload
                publicKey={uploadcareKey}
                files={data.uploadedFiles}
                onChange={(files) => set('uploadedFiles', files)}
              />
            </div>
            <div>
              <Label>Any special instructions or questions?</Label>
              <textarea
                className="anc-field"
                value={data.specialInstructions}
                onChange={(e) => set('specialInstructions', e.target.value)}
                placeholder="Let us know if there's anything else we should consider…"
                rows={5}
                style={{
                  ...fieldStyle,
                  height: 'auto',
                  padding: '0.7rem 0.9rem',
                  resize: 'vertical',
                }}
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        boxSizing: 'border-box',
      }}
    >
      <form
        ref={formRef}
        className="anc-form-root"
        data-name={`${formName}-ui`}
        name={`${formName}-ui`}
        method="post"
        onSubmit={(e) => e.preventDefault()}
        style={{
          maxWidth: 720,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          fontFamily:
            'var(--_typography---font--primary-family, var(--_typography---font--primary-family))',
          boxSizing: 'border-box',
          color: 'var(--_theme---text, #1a1a1a)',
        }}
      >
        <FormStyles />

        {/* Hidden measurement container — renders all steps invisibly to find max height */}
        {measuredHeight === null && (
          <div
            ref={measureRef}
            aria-hidden="true"
            style={{
              position: 'absolute',
              visibility: 'hidden',
              pointerEvents: 'none',
              width: '100%',
              maxWidth: 720,
              left: 0,
              top: 0,
            }}
          >
            {STEPS.map((_, i) => (
              <div key={i}>{renderStep(i)}</div>
            ))}
          </div>
        )}

        {/* Header */}
        <h2
          style={{
            fontFamily: 'var(--_typography---font--primary-family)',
            fontSize: 'var(--_typography---font-size--h2)',
            fontWeight: 'var(--_typography---font--primary-semibold)',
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

        <StepProgress current={step} total={STEPS.length} />

        {/* Step container — locked to tallest step height */}
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            minHeight: measuredHeight ?? 'auto',
          }}
        >
          <div style={{ ...stepStyle, willChange: 'transform, opacity' }}>
            {renderStep(displayedStep)}
          </div>
        </div>

        {/* ─── Navigation ─── */}
        <div
          style={{
            display: 'flex',
            justifyContent: step === 0 ? 'flex-end' : 'space-between',
            marginTop: 36,
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          {step > 0 &&
            (backButton ? (
              <div style={{ opacity: submitting ? 0.5 : 1 }}>{backButton}</div>
            ) : (
              <button
                type="button"
                onClick={prev}
                disabled={submitting}
                style={{
                  ...btnSecondary,
                  ...(submitting ? { opacity: 0.5, cursor: 'not-allowed' } : {}),
                }}
                onMouseEnter={(e) => {
                  if (!submitting) e.currentTarget.style.backgroundColor = `${C.primary}0a`;
                }}
                onMouseLeave={(e) => {
                  if (!submitting) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                ← Back
              </button>
            ))}
          {step < STEPS.length - 1 ? (
            continueButton ? (
              <div>{continueButton}</div>
            ) : (
              <button
                type="button"
                onClick={next}
                style={btnPrimary}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = C.primaryLight;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = C.primary;
                }}
              >
                Continue →
              </button>
            )
          ) : submitButton ? (
            <div style={{ opacity: submitting ? 0.5 : 1 }}>{submitButton}</div>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              style={{
                ...btnPrimary,
                backgroundColor: submitting ? C.muted : C.gold,
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
              onMouseEnter={(e) => {
                if (!submitting) e.currentTarget.style.backgroundColor = '#c49e3f';
              }}
              onMouseLeave={(e) => {
                if (!submitting)
                  e.currentTarget.style.backgroundColor = submitting ? C.muted : C.gold;
              }}
            >
              {submitting ? 'Submitting…' : 'Submit enquiry'}
            </button>
          )}
        </div>

        {/* Submit error message */}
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

export default declareComponent(ANCForm, {
  name: 'ANC Form',
  description:
    'A 5-step antenuptial contract intake form with validation, progress indicator, and success state.',
  group: 'Forms',
  props: {
    formTitle: props.Text({ name: 'Form title', defaultValue: 'ANC Form' }),
    formSubtext: props.Text({
      name: 'Form subtext',
      defaultValue: 'Complete the steps below so we can prepare your antenuptial contract.',
    }),
    formName: props.Text({ name: 'Form name', defaultValue: 'ANC Form' }),
    successMessage: props.Text({
      name: 'Success message',
      defaultValue: 'Thank you — your enquiry has been submitted!',
    }),
    uploadcareKey: props.Text({
      name: 'Uploadcare public key',
      defaultValue: 'aed77060ec324cacad46',
    }),
    continueButton: props.Slot({
      name: 'Continue button',
      group: 'Button slots',
      tooltip: 'Drop a custom button here to replace the default Continue button.',
    }),
    submitButton: props.Slot({
      name: 'Submit button',
      group: 'Button slots',
      tooltip: 'Drop a custom button here to replace the default Submit button.',
    }),
    backButton: props.Slot({
      name: 'Back button',
      group: 'Button slots',
      tooltip: 'Drop a custom button here to replace the default Back button.',
    }),
  },
});