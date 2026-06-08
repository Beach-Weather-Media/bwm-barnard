import { useState, useEffect } from 'react';
import './App.css';
import RoutingFormDef from './RoutingForm';

const RoutingForm = RoutingFormDef.component;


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
  department?: string;
  alwaysShowFileUpload?: boolean;
  contactConfig: RoutingFormContactConfig;
  situations: RoutingFormSituation[];
}

function App() {
  const [configKeys, setConfigKeys] = useState<string[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>('trademarks');
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [activeSituationIndex, setActiveSituationIndex] = useState<number | null>(null);
  
  // Real-time monitor values for shadow form fields
  const [shadowFields, setShadowFields] = useState<Record<string, string>>({
    'core-service': 'Trade Marks',
    'department': 'Brands & IP',
    'routing-statement': '',
    'full-name': '',
    'company': '',
    'role': '',
    'email': '',
    'phone': '',
    'preferred-contact': '',
    'urgency': '',
    'enquiry-details': '',
    'uploaded-documents': '',
  });

  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);

  // Capture original console.log and console.warn to show in our debug log
  useEffect(() => {
    const originalLog = console.log;
    const originalWarn = console.warn;

    console.log = (...args: any[]) => {
      originalLog(...args);
      const text = args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' ');
      setConsoleLogs((prev) => [text, ...prev].slice(0, 50));
    };

    console.warn = (...args: any[]) => {
      originalWarn(...args);
      const text = args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' ');
      setConsoleLogs((prev) => [`[WARN] ${text}`, ...prev].slice(0, 50));
    };

    return () => {
      console.log = originalLog;
      console.warn = originalWarn;
    };
  }, []);

  // On mount, load config keys from window.RoutingFormConfigs
  useEffect(() => {
    const checkConfigs = setInterval(() => {
      const registry = (window as any).RoutingFormConfigs;
      if (registry) {
        clearInterval(checkConfigs);
        const keys = Object.keys(registry);
        setConfigKeys(keys);
        if (keys.length > 0 && !keys.includes(selectedKey)) {
          setSelectedKey(keys[0]);
        }
      }
    }, 100);
    return () => clearInterval(checkConfigs);
  }, [selectedKey]);

  // Handle key change
  const handleKeyChange = (key: string) => {
    setSelectedKey(key);
    setIsDrawerOpen(false);
    setActiveSituationIndex(null);
    
    // Clear shadow fields monitor except Core Service and Department
    const registry = (window as any).RoutingFormConfigs;
    const config = registry?.[key];
    setShadowFields({
      'core-service': key.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      'department': config?.department || 'General Practice',
      'routing-statement': '',
      'full-name': '',
      'company': '',
      'role': '',
      'email': '',
      'phone': '',
      'preferred-contact': '',
      'urgency': '',
      'enquiry-details': '',
      'uploaded-documents': '',
    });
  };

  // Listen for the custom event dispatched by cta script or clicked by user
  useEffect(() => {
    const handleRoutingEvent = (e: Event) => {
      const detail = (e as CustomEvent).detail || {};
      const idx = detail.situationIndex;
      setActiveSituationIndex(idx);
      setIsDrawerOpen(true);
      
      // Reset form-done and form-fail states when opening new situation
      const done = document.querySelector('.w-form-done') as HTMLElement;
      const fail = document.querySelector('.w-form-fail') as HTMLElement;
      if (done) done.style.display = 'none';
      if (fail) fail.style.display = 'none';
    };

    document.addEventListener('barnard:routing-form', handleRoutingEvent);
    return () => document.removeEventListener('barnard:routing-form', handleRoutingEvent);
  }, []);

  // Monitor the shadow form inputs by polling/observing values
  useEffect(() => {
    const interval = setInterval(() => {
      const form = document.querySelector('form[data-name="Routing Form"]') as HTMLFormElement;
      if (!form) return;

      const currentValues: Record<string, string> = {};
      const names = [
        'core-service',
        'department',
        'routing-statement',
        'full-name',
        'company',
        'role',
        'email',
        'phone',
        'preferred-contact',
        'urgency',
        'enquiry-details',
        'uploaded-documents',
      ];

      names.forEach(name => {
        const el = form.querySelector(`[name="${name}"]`) as HTMLInputElement | HTMLTextAreaElement;
        if (el) {
          currentValues[name] = el.value;
        }
      });

      setShadowFields(prev => {
        let changed = false;
        const next = { ...prev };
        names.forEach(name => {
          if (prev[name] !== currentValues[name]) {
            next[name] = currentValues[name] || '';
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);

  // Simulate Webflow submit success in the DOM
  useEffect(() => {
    const form = document.querySelector('form[data-name="Routing Form"]') as HTMLFormElement;
    if (!form) return;

    const handleSubmit = (e: Event) => {
      e.preventDefault();
      console.log('[Test Environment] Intercepted submit, simulating API latency...');
      
      // Set to submitting mock state
      const done = document.querySelector('.w-form-done') as HTMLElement;
      const fail = document.querySelector('.w-form-fail') as HTMLElement;
      if (done) done.style.display = 'none';
      if (fail) fail.style.display = 'none';

      setTimeout(() => {
        console.log('[Test Environment] Simulation complete. Marking form as done.');
        if (done) done.style.display = 'block';
      }, 1500);
    };

    form.addEventListener('submit', handleSubmit);
    return () => form.removeEventListener('submit', handleSubmit);
  }, [selectedKey]);

  const registry = (window as any).RoutingFormConfigs || {};
  const currentConfig: RoutingFormConfig | undefined = registry[selectedKey];
  const situations = currentConfig?.situations || [];

  return (
    <div className="test-dashboard">
      <header className="dashboard-header">
        <div className="logo-section">
          <span className="brand-dot"></span>
          <h1>Barnard Inc.</h1>
          <span className="badge">Routing Form Test Suite</span>
        </div>
        
        <div className="config-selector">
          <label htmlFor="config-select">Active Core Service Config:</label>
          <select 
            id="config-select"
            value={selectedKey} 
            onChange={(e) => handleKeyChange(e.target.value)}
          >
            {configKeys.map(k => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </div>
      </header>

      <main className="dashboard-body">
        {/* Left Side: Core Service Page Mockup */}
        <section className="mockup-page">
          <div className="mockup-header">
            <span className="dept-label">{currentConfig?.department || 'Brands & IP'}</span>
            <h2>{selectedKey.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</h2>
            <p className="subtitle">
              Simulating the Barnard Inc CMS template layout. Below is the list of Routing Statements (CMS collection list) which auto-numbers and triggers the form.
            </p>
          </div>

          <div className="mockup-content">
            <h3>Choose a situation below:</h3>
            
            {/* The actual element structure required by routing-form-cta.js */}
            <div className="statements-container" data-routing="statements-list">
              {situations.map((sit, index) => (
                <button
                  key={sit.id}
                  type="button"
                  className={`situation-cta ${activeSituationIndex === index ? 'active' : ''}`}
                  data-routing={`situation-${index}`}
                  onClick={() => {
                    // Clicks will be intercepted by routing-form-cta.js
                    // We don't need manual state setting here, cta script dispatches event
                  }}
                >
                  <div className="cta-index">0{index + 1}</div>
                  <div className="cta-label">{sit.label}</div>
                  <div className="cta-arrow">→</div>
                </button>
              ))}
            </div>

            {situations.length === 0 && (
              <div className="empty-state">
                No situations registered for config key: <code>{selectedKey}</code>. 
                Please ensure this key exists in <code>routing-form-configs.js</code>.
              </div>
            )}
          </div>
        </section>

        {/* Right Side: Shadow Form & Console Monitor */}
        <section className="monitor-panel">
          <div className="panel-section">
            <h3>Webflow Shadow Form Monitor</h3>
            <p className="panel-desc">
              Webflow submits forms using real input tags hidden in the DOM. The React component populates these fields before submission.
            </p>
            
            <div className="shadow-fields-grid">
              {Object.entries(shadowFields).map(([name, val]) => (
                <div key={name} className="shadow-field-item">
                  <span className="field-name">{name}</span>
                  <div className="field-value-box">
                    {name === 'enquiry-details' ? (
                      <pre className="pre-value">{val || '(empty)'}</pre>
                    ) : (
                      <span className="text-value">{val || '(empty)'}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-section logs-section">
            <h3>Debug Output Console</h3>
            <div className="console-box">
              {consoleLogs.length === 0 ? (
                <div className="log-line empty">Console is listening for logs...</div>
              ) : (
                consoleLogs.map((log, index) => (
                  <div key={index} className={`log-line ${log.startsWith('[WARN]') ? 'warn' : ''}`}>
                    {log}
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Slide-out Drawer Container */}
      <div className={`drawer-overlay ${isDrawerOpen ? 'open' : ''}`} onClick={() => setIsDrawerOpen(false)}>
        <div className={`drawer-panel ${isDrawerOpen ? 'open' : ''}`} onClick={(e) => e.stopPropagation()}>
          <div className="drawer-header">
            <button className="close-btn" onClick={() => {
              setIsDrawerOpen(false);
              setActiveSituationIndex(null);
            }}>✕ Close Form</button>
            <div className="drawer-meta">
              <span>Config: {selectedKey}</span>
              <span>•</span>
              <span>Situation: {activeSituationIndex !== null ? activeSituationIndex : 'None'}</span>
            </div>
          </div>
          
          <div className="drawer-body">
            <RoutingForm 
              configKey={selectedKey}
              formTitle="Let's route this correctly"
              formSubtext="A couple of quick questions and we'll point you to the right team."
              successMessage="Thanks — we've got what we need to route this correctly."
              uploadcareKey="aed77060ec324cacad46"
              continueButton={null}
              submitButton={null}
              backButton={null}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
