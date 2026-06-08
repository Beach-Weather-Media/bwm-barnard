import puppeteer from 'puppeteer-core';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const artifactDir = '/Users/mac/.gemini/antigravity/brain/25d2e6f0-ff3e-48ff-b49c-41492297158a';

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  console.log('Starting browser automation test...');
  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    console.log('Navigating to http://localhost:5173/ ...');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0', timeout: 15000 });
    
    // Give react config parsing slightly more time to register everything
    await delay(2000);

    console.log('Capturing Screenshot 1: Dashboard with CTAs');
    await page.screenshot({ path: path.join(artifactDir, '1_dashboard.png') });

    console.log('Clicking the first situation: "Register a trade mark"...');
    // Find the CTA element for situation-0
    const situationCTA = await page.$('[data-routing="situation-0"]');
    if (!situationCTA) {
      throw new Error('Could not find situation CTA element');
    }
    await situationCTA.click();
    
    // Wait for the drawer to slide in and transition
    await delay(1500);

    console.log('Capturing Screenshot 2: Drawer Open (Step 1)');
    await page.screenshot({ path: path.join(artifactDir, '2_drawer_step1.png') });

    // --- Fill Step 1 ---
    console.log('Filling Step 1 forms...');
    
    // 1. Select mark type "Word / name" (index 0) or "Logo" (index 1)
    // The radios are rendered as custom toggle labels. Let's find inputs or click text.
    const radioOptions = await page.$$('input[type="radio"][name="mark_type"]');
    if (radioOptions.length > 1) {
      // Let's click the label containing the text "Logo" or click the parent element of the radio
      await page.evaluate(() => {
        const labels = Array.from(document.querySelectorAll('label'));
        const logoLabel = labels.find(el => el.textContent.includes('Logo'));
        if (logoLabel) logoLabel.click();
      });
    }
    await delay(300);

    // 2. Type into "Mark details"
    const markDetailsInput = await page.$('input[placeholder="Type the name/slogan, or describe the logo briefly."]');
    if (markDetailsInput) {
      await markDetailsInput.type('Barnard Inc Shield Logo');
    }

    // 3. Choose territories "South Africa" (checkbox)
    await page.evaluate(() => {
      const labels = Array.from(document.querySelectorAll('label'));
      const saLabel = labels.find(el => el.textContent.includes('South Africa'));
      if (saLabel) saLabel.click();
    });
    await delay(300);

    // 4. Fill text area
    const textarea = await page.$('textarea[placeholder="Describe the goods/services in plain language."]');
    if (textarea) {
      await textarea.type('Legal services, consulting, intellectual property registration, and brand enforcement services.');
    }

    // 5. Select is already in use "Not yet — planned launch"
    await page.evaluate(() => {
      const labels = Array.from(document.querySelectorAll('label'));
      const plannedLabel = labels.find(el => el.textContent.includes('Not yet — planned launch'));
      if (plannedLabel) plannedLabel.click();
    });
    await delay(300);

    console.log('Clicking Continue...');
    // Click default continue button
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const continueBtn = buttons.find(btn => btn.textContent.includes('Continue'));
      if (continueBtn) continueBtn.click();
    });
    
    // Wait for step transition animation
    await delay(1200);

    console.log('Capturing Screenshot 3: Drawer Contact Details (Step 2)');
    await page.screenshot({ path: path.join(artifactDir, '3_drawer_step2.png') });

    // --- Fill Step 2 ---
    console.log('Filling Step 2 contact details...');
    
    // 1. Full name input
    await page.type('input[placeholder="e.g. Jane Smith"]', 'John Doe');

    // 2. Company input
    await page.type('input[placeholder="Organisation name"]', 'Acme Legal Tech');

    // 3. Role select
    const roleSelect = await page.$('select');
    if (roleSelect) {
      await roleSelect.select('Director');
    }

    // 4. Email address
    await page.type('input[placeholder="you@example.com"]', 'john.doe@acmelegal.co.za');

    // 5. Phone
    await page.type('input[placeholder="+27 82 000 0000"]', '+27 82 555 1234');

    // 6. Preferred contact method (radio) -> Email
    await page.evaluate(() => {
      const labels = Array.from(document.querySelectorAll('label'));
      const emailLabel = labels.find(el => el.textContent.includes('Email') && !el.textContent.includes('address'));
      if (emailLabel) emailLabel.click();
    });
    await delay(300);

    // 7. How urgent is this? (radio) -> This week
    await page.evaluate(() => {
      const labels = Array.from(document.querySelectorAll('label'));
      const weekLabel = labels.find(el => el.textContent.includes('This week'));
      if (weekLabel) weekLabel.click();
    });
    await delay(300);

    console.log('Capturing Screenshot 4: Drawer Step 2 Fully Populated');
    await page.screenshot({ path: path.join(artifactDir, '4_drawer_step2_filled.png') });

    console.log('Submitting the form...');
    // Click submit button (labeled "Start a filing plan")
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const submitBtn = buttons.find(btn => btn.textContent.includes('Start a filing plan') || btn.textContent.includes('Submit'));
      if (submitBtn) submitBtn.click();
    });

    // Wait for the simulated submit progress and success screen
    await delay(2500);

    console.log('Capturing Screenshot 5: Success Screen');
    await page.screenshot({ path: path.join(artifactDir, '5_drawer_success.png') });

    console.log('All tests completed successfully. Saved screenshots in artifact directory.');
  } catch (error) {
    console.error('Test script encountered an error:', error);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

run();
