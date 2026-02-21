// ===================== PAGE NAVIGATION =====================
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => { p.classList.remove('active'); p.style.display = 'none'; });
  const el = document.getElementById('page-' + page);
  if (el) { el.style.display = (page === 'dashboard' || page === 'profile') ? 'block' : (el.classList.contains('auth-page') ? 'flex' : 'block'); el.classList.add('active'); }
  window.scrollTo(0, 0);
  if (page === 'dashboard') showHome();
}

function toggleMenu() {
  const links = document.querySelector('.nav-links');
  links.style.display = links.style.display === 'flex' ? 'none' : 'flex';
}

function toggleSidebar() {
  document.querySelector('.sidebar').classList.toggle('open');
}

// ===================== DASHBOARD =====================
function showHome() {
  document.getElementById('view-home').style.display = 'block';
  document.getElementById('view-tool').style.display = 'none';
}

function showTool(tool) {
  document.getElementById('view-home').style.display = 'none';
  const vt = document.getElementById('view-tool');
  vt.style.display = 'block';
  document.getElementById('tool-content').innerHTML = getToolHTML(tool);
  initTool(tool);
}

// ===================== TOOL TEMPLATES =====================
function getToolHTML(tool) {
  const tools = {
    logo: `
      <div class="tool-panel">
        <div class="tool-header"><h2>🎨 Logo Creator</h2><p>Generate AI-powered logos instantly</p></div>
        <div class="tool-card-inner">
          <h3>Input Method</h3>
          <div class="input-method-tabs">
            <button class="tab-btn active" onclick="switchTab(this,'logo-text')">📝 Text Idea</button>
            <button class="tab-btn" onclick="switchTab(this,'logo-image')">🖼 Upload Reference</button>
            <button class="tab-btn" onclick="switchTab(this,'logo-voice')">🎤 Voice</button>
          </div>
          <div id="logo-text" class="input-area-tab active">
            <div class="form-group"><label>Business Idea</label><input type="text" id="logo-idea" class="form-input" placeholder="e.g. Tech startup for remote teams"/></div>
          </div>
          <div id="logo-image" class="input-area-tab">
            <div class="upload-area" onclick="document.getElementById('logo-file').click()">
              <div style="font-size:2rem">🖼</div>
              <p>Click to upload reference image (JPG / PNG)</p>
            </div>
            <input type="file" id="logo-file" accept="image/*" style="display:none" onchange="handleFileUpload(this,'logo-upload-name')"/>
            <p id="logo-upload-name" style="margin-top:.5rem;color:var(--primary);font-size:.85rem;"></p>
          </div>
          <div id="logo-voice" class="input-area-tab">
            <button class="btn-sm outline" onclick="startVoice('logo-voice-text')">🎤 Start Recording</button>
            <p id="logo-voice-text" style="margin-top:1rem;color:var(--text-muted);font-size:.9rem;">Press to record your brand idea...</p>
          </div>
          <div class="form-row-2" style="margin-top:1rem;">
            <div class="form-group"><label>Style</label><select class="form-input"><option>Modern</option><option>Minimalist</option><option>Bold</option><option>Vintage</option><option>Playful</option></select></div>
            <div class="form-group"><label>Primary Color</label><select class="form-input"><option>Blue</option><option>Purple</option><option>Green</option><option>Red</option><option>Black</option></select></div>
          </div>
          <button class="generate-btn" onclick="generateOutput('logo')">✨ Generate Logo</button>
        </div>
        <div class="tool-card-inner" id="logo-output" style="display:none">
          <h3>Logo Preview</h3>
          <div class="output-area has-content" id="logo-result" style="display:flex;gap:1rem;flex-wrap:wrap;justify-content:center;padding:2rem;"></div>
          <div class="output-actions">
            <button class="btn-sm primary" onclick="alert('Logo downloaded!')">⬇ Download</button>
            <button class="btn-sm outline" onclick="generateOutput('logo')">🔄 Regenerate</button>
          </div>
        </div>
      </div>`,

    brandname: `
      <div class="tool-panel">
        <div class="tool-header"><h2>🏷 Brand Name Generator</h2><p>Create creative brand names instantly</p></div>
        <div class="tool-card-inner">
          <div class="form-group"><label>Business Idea</label><input type="text" id="brandname-idea" class="form-input" placeholder="e.g. Eco-friendly clothing brand"/></div>
          <div class="form-row-2">
            <div class="form-group"><label>Industry</label><select class="form-input"><option>Technology</option><option>Fashion</option><option>Food</option><option>Health</option><option>Finance</option><option>Education</option></select></div>
            <div class="form-group"><label>Style</label><select class="form-input"><option>Modern</option><option>Classic</option><option>Playful</option><option>Bold</option></select></div>
          </div>
          <button class="generate-btn" onclick="generateOutput('brandname')">✨ Generate Names</button>
        </div>
        <div class="tool-card-inner" id="brandname-output" style="display:none">
          <h3>Suggested Brand Names</h3>
          <div class="name-list" id="brandname-result"></div>
        </div>
      </div>`,

    tagline: `
      <div class="tool-panel">
        <div class="tool-header"><h2>✨ Tagline Generator</h2><p>Generate powerful brand taglines</p></div>
        <div class="tool-card-inner">
          <div class="form-group"><label>Brand Name</label><input type="text" id="tagline-brand" class="form-input" placeholder="e.g. NovaTech"/></div>
          <div class="form-group"><label>Brand Tone</label><select class="form-input"><option>Professional</option><option>Bold</option><option>Fun</option><option>Luxury</option><option>Inspirational</option></select></div>
          <button class="generate-btn" onclick="generateOutput('tagline')">✨ Generate Taglines</button>
        </div>
        <div class="tool-card-inner" id="tagline-output" style="display:none">
          <h3>Suggested Taglines</h3>
          <div id="tagline-result"></div>
          <div class="output-actions"><button class="btn-sm primary" onclick="copyText('tagline-result')">📋 Copy</button></div>
        </div>
      </div>`,

    story: `
      <div class="tool-panel">
        <div class="tool-header"><h2>📖 Brand Story Creator</h2><p>Create mission & vision statements</p></div>
        <div class="tool-card-inner">
          <div class="form-group"><label>Brand Name</label><input type="text" id="story-brand" class="form-input" placeholder="e.g. GreenLeaf"/></div>
          <div class="form-row-2">
            <div class="form-group"><label>Business Type</label><select class="form-input"><option>Startup</option><option>SMB</option><option>Enterprise</option><option>NGO</option></select></div>
            <div class="form-group"><label>Target Audience</label><input type="text" class="form-input" placeholder="e.g. Millennials, eco-conscious"/></div>
          </div>
          <button class="generate-btn" onclick="generateOutput('story')">✨ Generate Story</button>
        </div>
        <div class="tool-card-inner" id="story-output" style="display:none">
          <h3>Brand Story</h3>
          <div class="output-area has-content" id="story-result"></div>
          <div class="output-actions">
            <button class="btn-sm primary" onclick="copyText('story-result')">📋 Copy</button>
            <button class="btn-sm outline" onclick="alert('Downloaded!')">⬇ Download</button>
          </div>
        </div>
      </div>`,

    colors: `
      <div class="tool-panel">
        <div class="tool-header"><h2>🎨 Color Palette Generator</h2><p>Get perfect brand color combinations</p></div>
        <div class="tool-card-inner">
          <div class="form-row-2">
            <div class="form-group"><label>Industry</label><select class="form-input"><option>Technology</option><option>Fashion</option><option>Food</option><option>Health</option><option>Finance</option></select></div>
            <div class="form-group"><label>Mood</label><select class="form-input"><option>Modern</option><option>Luxury</option><option>Calm</option><option>Bold</option><option>Playful</option></select></div>
          </div>
          <button class="generate-btn" onclick="generateOutput('colors')">✨ Generate Colors</button>
        </div>
        <div class="tool-card-inner" id="colors-output" style="display:none">
          <h3>Your Brand Palette</h3>
          <div class="color-swatches" id="colors-result"></div>
          <div class="output-actions"><button class="btn-sm primary" onclick="alert('Palette copied!')">📋 Copy Codes</button></div>
        </div>
      </div>`,

    fonts: `
      <div class="tool-panel">
        <div class="tool-header"><h2>🔤 Font Style Recommender</h2><p>Find perfect font combinations</p></div>
        <div class="tool-card-inner">
          <div class="form-row-2">
            <div class="form-group"><label>Industry</label><select class="form-input"><option>Technology</option><option>Fashion</option><option>Food</option><option>Health</option></select></div>
            <div class="form-group"><label>Style</label><select class="form-input"><option>Modern</option><option>Elegant</option><option>Playful</option><option>Bold</option></select></div>
          </div>
          <button class="generate-btn" onclick="generateOutput('fonts')">✨ Suggest Fonts</button>
        </div>
        <div class="tool-card-inner" id="fonts-output" style="display:none">
          <h3>Recommended Fonts</h3>
          <div class="font-preview" id="fonts-result"></div>
        </div>
      </div>`,

    content: `
      <div class="tool-panel">
        <div class="tool-header"><h2>📝 Marketing Content Generator</h2><p>Create website & product content</p></div>
        <div class="tool-card-inner">
          <h3>Input Method</h3>
          <div class="input-method-tabs">
            <button class="tab-btn active" onclick="switchTab(this,'content-text')">📝 Text</button>
            <button class="tab-btn" onclick="switchTab(this,'content-voice')">🎤 Voice</button>
          </div>
          <div id="content-text" class="input-area-tab active">
            <div class="form-row-2">
              <div class="form-group"><label>Brand Name</label><input type="text" class="form-input" placeholder="e.g. NovaTech"/></div>
              <div class="form-group"><label>Product / Service</label><input type="text" class="form-input" placeholder="e.g. AI Project Tool"/></div>
            </div>
          </div>
          <div id="content-voice" class="input-area-tab">
            <button class="btn-sm outline" onclick="startVoice('content-voice-text')">🎤 Start Recording</button>
            <p id="content-voice-text" style="margin-top:1rem;color:var(--text-muted);font-size:.9rem;">Press to record...</p>
          </div>
          <div class="form-group" style="margin-top:1rem;"><label>Tone</label><select class="form-input"><option>Professional</option><option>Friendly</option><option>Bold</option><option>Luxurious</option></select></div>
          <button class="generate-btn" onclick="generateOutput('content')">✨ Generate Content</button>
        </div>
        <div class="tool-card-inner" id="content-output" style="display:none">
          <h3>Generated Content</h3>
          <div class="output-area has-content" id="content-result"></div>
          <div class="output-actions">
            <button class="btn-sm primary" onclick="copyText('content-result')">📋 Copy</button>
            <button class="btn-sm outline" onclick="alert('Downloaded!')">⬇ Download</button>
          </div>
        </div>
      </div>`,

    social: `
      <div class="tool-panel">
        <div class="tool-header"><h2>📱 Social Media Post Generator</h2><p>Create ready-to-use posts</p></div>
        <div class="tool-card-inner">
          <div class="form-row-2">
            <div class="form-group"><label>Platform</label><select class="form-input"><option>Instagram</option><option>LinkedIn</option><option>Twitter/X</option><option>Facebook</option></select></div>
            <div class="form-group"><label>Tone</label><select class="form-input"><option>Fun</option><option>Professional</option><option>Inspirational</option><option>Bold</option></select></div>
          </div>
          <div class="form-group"><label>Topic / Caption Idea</label><input type="text" class="form-input" placeholder="e.g. New product launch"/></div>
          <button class="generate-btn" onclick="generateOutput('social')">✨ Generate Post</button>
        </div>
        <div class="tool-card-inner" id="social-output" style="display:none">
          <h3>Post Caption</h3>
          <div class="output-area has-content" id="social-result"></div>
          <div class="output-actions"><button class="btn-sm primary" onclick="copyText('social-result')">📋 Copy</button></div>
        </div>
      </div>`,

    adcopy: `
      <div class="tool-panel">
        <div class="tool-header"><h2>📢 Ad Copy Generator</h2><p>Generate high-converting ad text</p></div>
        <div class="tool-card-inner">
          <div class="form-row-2">
            <div class="form-group"><label>Product Name</label><input type="text" class="form-input" placeholder="e.g. ProDesk App"/></div>
            <div class="form-group"><label>Target Audience</label><input type="text" class="form-input" placeholder="e.g. Remote workers"/></div>
          </div>
          <div class="form-group"><label>Platform</label><select class="form-input"><option>Google Ads</option><option>Facebook Ads</option><option>Instagram Ads</option><option>LinkedIn Ads</option></select></div>
          <button class="generate-btn" onclick="generateOutput('adcopy')">✨ Generate Ad Copy</button>
        </div>
        <div class="tool-card-inner" id="adcopy-output" style="display:none">
          <h3>Generated Ad Copy</h3>
          <div class="output-area has-content" id="adcopy-result"></div>
          <div class="output-actions"><button class="btn-sm primary" onclick="copyText('adcopy-result')">📋 Copy</button></div>
        </div>
      </div>`,

    sentiment: `
      <div class="tool-panel">
        <div class="tool-header"><h2>😊 Sentiment Analyzer</h2><p>Analyze customer feedback instantly</p></div>
        <div class="tool-card-inner">
          <div class="form-group">
            <label>Paste Customer Feedback</label>
            <textarea id="sentiment-text" class="form-input" rows="5" placeholder="Paste review or feedback here..."></textarea>
          </div>
          <button class="generate-btn" onclick="generateOutput('sentiment')">🔍 Analyze Sentiment</button>
        </div>
        <div class="tool-card-inner" id="sentiment-output" style="display:none">
          <h3>Analysis Result</h3>
          <div class="sentiment-result" id="sentiment-result"></div>
        </div>
      </div>`,

    assistant: `
      <div class="tool-panel" style="max-width:700px">
        <div class="tool-header"><h2>🤖 AI Branding Assistant</h2><p>Ask anything about your brand strategy</p></div>
        <div class="tool-card-inner">
          <div class="chat-window" id="chat-window">
            <div class="chat-msg ai">
              <div class="chat-avatar">🤖</div>
              <div class="chat-bubble">Hi! I'm your AI Branding Assistant. Ask me anything — brand naming, color strategy, positioning, taglines, or marketing advice. I'm here to help! 🚀</div>
            </div>
          </div>
          <div class="chat-input-row">
            <input type="text" id="chat-input" class="form-input" placeholder="Ask about your brand strategy..." onkeypress="if(event.key==='Enter')sendChat()"/>
            <button class="chat-send" onclick="sendChat()">Send →</button>
          </div>
        </div>
      </div>`,

    analytics: `
      <div class="tool-panel" style="max-width:900px">
        <div class="tool-header"><h2>📊 Brand Analytics Dashboard</h2><p>Track your brand performance</p></div>
        <div class="analytics-grid">
          <div class="analytics-card"><div class="ac-value">78%</div><div class="ac-label">Engagement Score</div><div class="ac-change">↑ 12% this week</div></div>
          <div class="analytics-card"><div class="ac-value">94%</div><div class="ac-label">Positive Sentiment</div><div class="ac-change">↑ 5% this week</div></div>
          <div class="analytics-card"><div class="ac-value">24K</div><div class="ac-label">Total Reach</div><div class="ac-change">↑ 18% this month</div></div>
          <div class="analytics-card"><div class="ac-value">12</div><div class="ac-label">Posts Created</div><div class="ac-change">This month</div></div>
        </div>
        <div class="tool-card-inner">
          <h3>Engagement Trend</h3>
          <div class="bar-chart" id="bar-chart"></div>
          <div style="display:flex;gap:1.5rem;margin-top:.8rem;justify-content:center;">
            <span style="font-size:.8rem;color:var(--text-muted)">Mon</span>
            <span style="font-size:.8rem;color:var(--text-muted)">Tue</span>
            <span style="font-size:.8rem;color:var(--text-muted)">Wed</span>
            <span style="font-size:.8rem;color:var(--text-muted)">Thu</span>
            <span style="font-size:.8rem;color:var(--text-muted)">Fri</span>
            <span style="font-size:.8rem;color:var(--text-muted)">Sat</span>
            <span style="font-size:.8rem;color:var(--text-muted)">Sun</span>
          </div>
        </div>
      </div>`,

    scheduler: `
      <div class="tool-panel">
        <div class="tool-header"><h2>📅 Content Scheduler</h2><p>Plan and schedule your social content</p></div>
        <div class="tool-card-inner">
          <div class="form-row-2">
            <div class="form-group"><label>Platform</label><select class="form-input"><option>Instagram</option><option>LinkedIn</option><option>Twitter/X</option><option>Facebook</option></select></div>
            <div class="form-group"><label>Date</label><input type="date" class="form-input"/></div>
          </div>
          <div class="form-group"><label>Time</label><input type="time" class="form-input"/></div>
          <div class="form-group"><label>Caption</label><textarea class="form-input" rows="3" placeholder="Your post caption..."></textarea></div>
          <button class="generate-btn" onclick="schedulePost()">📅 Schedule Post</button>
        </div>
        <div class="tool-card-inner">
          <h3>Upcoming Scheduled Posts</h3>
          <div class="scheduled-list" id="scheduled-list">
            <div class="scheduled-item"><div class="si-info"><strong>Product Launch Announcement</strong><span>📸 Instagram · Feb 22, 2026 at 10:00 AM</span></div><span class="si-badge">Scheduled</span></div>
            <div class="scheduled-item"><div class="si-info"><strong>Weekly Tips Thread</strong><span>🐦 Twitter · Feb 23, 2026 at 2:00 PM</span></div><span class="si-badge">Scheduled</span></div>
          </div>
        </div>
      </div>`,

    brandkit: `
      <div class="tool-panel">
        <div class="tool-header"><h2>📦 Branding Kit Download</h2><p>Download your complete brand package</p></div>
        <div class="tool-card-inner">
          <h3>Select Items to Include</h3>
          <div class="kit-items">
            <div class="kit-item"><label><div class="ki-icon">🎨</div><div class="ki-label">Logo</div><input type="checkbox" checked/></label></div>
            <div class="kit-item"><label><div class="ki-icon">🎨</div><div class="ki-label">Colors</div><input type="checkbox" checked/></label></div>
            <div class="kit-item"><label><div class="ki-icon">🔤</div><div class="ki-label">Fonts</div><input type="checkbox" checked/></label></div>
            <div class="kit-item"><label><div class="ki-icon">📝</div><div class="ki-label">Content</div><input type="checkbox" checked/></label></div>
            <div class="kit-item"><label><div class="ki-icon">📱</div><div class="ki-label">Social Kit</div><input type="checkbox"/></label></div>
            <div class="kit-item"><label><div class="ki-icon">📖</div><div class="ki-label">Brand Story</div><input type="checkbox"/></label></div>
          </div>
          <button class="generate-btn" onclick="alert('🎉 Brand Kit downloaded successfully!')">⬇ Download Kit</button>
        </div>
      </div>`,

    poster: `
      <div class="tool-panel">
        <div class="tool-header"><h2>🖼 Poster & Banner Creator</h2><p>Design stunning promotional materials</p></div>
        <div class="tool-card-inner">
          <div class="form-row-2">
            <div class="form-group"><label>Campaign Name</label><input type="text" id="poster-name" class="form-input" placeholder="e.g. Summer Sale"/></div>
            <div class="form-group"><label>Offer Details</label><input type="text" id="poster-offer" class="form-input" placeholder="e.g. 50% OFF All Items"/></div>
          </div>
          <div class="form-group"><label>Style</label><select class="form-input"><option>Modern</option><option>Bold</option><option>Minimal</option><option>Colorful</option></select></div>
          <button class="generate-btn" onclick="generateOutput('poster')">✨ Generate Poster</button>
        </div>
        <div class="tool-card-inner" id="poster-output" style="display:none">
          <h3>Poster Preview</h3>
          <div class="poster-preview" id="poster-result"></div>
          <div class="output-actions" style="margin-top:1rem;">
            <button class="btn-sm primary" onclick="alert('Poster downloaded!')">⬇ Download</button>
            <button class="btn-sm outline" onclick="generateOutput('poster')">🔄 Regenerate</button>
          </div>
        </div>
      </div>`
  };
  return tools[tool] || '<div class="tool-panel"><div class="tool-header"><h2>Coming Soon</h2><p>This tool is under development.</p></div></div>';
}

// ===================== INIT TOOLS =====================
function initTool(tool) {
  if (tool === 'analytics') {
    setTimeout(() => {
      const chart = document.getElementById('bar-chart');
      if (!chart) return;
      const values = [45, 72, 58, 88, 65, 92, 78];
      const max = Math.max(...values);
      chart.innerHTML = values.map(v => `<div class="bar" style="height:${(v/max)*100}%;"></div>`).join('');
    }, 100);
  }
}

// ===================== TABS =====================
function switchTab(btn, tabId) {
  const parent = btn.closest('.tool-card-inner');
  parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  parent.querySelectorAll('.input-area-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  const tab = document.getElementById(tabId);
  if (tab) tab.classList.add('active');
}

// ===================== GENERATE OUTPUT =====================
const brandNames = ['Nexora','Veloura','Brandify','Lumitech','Zestiq','Amplio','Korus','Prismly','Vexio','Torchly','Glowvex','Nimara'];
const taglines = [
  'Where Vision Meets Innovation.',
  'Build Bold. Brand Better.',
  'Your Story, Amplified.',
  'Beyond Branding — Beyond Limits.',
  'Create. Connect. Conquer.',
  'The Future of Your Brand Starts Here.'
];
const colorPalettes = [
  ['#6C3EFF','#00C6FF','#1a1a2e','#e8e8f0','#FF6B6B'],
  ['#2D6A4F','#52B788','#D8F3DC','#40916C','#1B4332'],
  ['#F72585','#7209B7','#3A0CA3','#4361EE','#4CC9F0'],
  ['#E63946','#1D3557','#457B9D','#A8DADC','#F1FAEE'],
  ['#FF9F1C','#FFBF69','#CBF3F0','#2EC4B6','#011627'],
];
const fontPairings = [
  { heading:'Syne', body:'DM Sans', sample:'Modern & Clean' },
  { heading:'Playfair Display', body:'Lato', sample:'Elegant & Classic' },
  { heading:'Space Grotesk', body:'Inter', sample:'Tech & Minimal' },
  { heading:'Bebas Neue', body:'Open Sans', sample:'Bold & Strong' },
];
const storyTemplates = [
  (brand) => `🌟 About ${brand}\n\nWe started with a simple belief: great brands are built on great stories.\n\n📌 Our Mission\nTo empower entrepreneurs and businesses with AI-driven branding tools that make professional branding accessible to everyone.\n\n🔭 Our Vision\nA world where every business — regardless of size — can build a brand that truly resonates with its audience.\n\n💡 Our Values\n• Innovation: Always pushing boundaries\n• Accessibility: Tools for everyone\n• Impact: Results that matter`,
  (brand) => `✨ The ${brand} Story\n\nBorn from the frustration of expensive, slow branding processes — ${brand} was created to give every founder the tools they deserve.\n\n🎯 Mission: Democratize professional branding through the power of artificial intelligence.\n\n🌍 Vision: To become the world's most trusted AI branding platform, helping 1 million brands tell their story.\n\n🤝 We believe your brand is your most valuable asset. Let's build it together.`
];

function generateOutput(tool) {
  const outputEl = document.getElementById(tool + '-output');
  const resultEl = document.getElementById(tool + '-result');
  if (!outputEl || !resultEl) return;

  const btn = document.querySelector('.generate-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="loading-dots"><span></span><span></span><span></span></div>';

  setTimeout(() => {
    btn.disabled = false;
    btn.innerHTML = '✨ Generate';
    outputEl.style.display = 'block';
    outputEl.scrollIntoView({ behavior:'smooth', block:'nearest' });

    switch(tool) {
      case 'logo':
        const colors = ['#6C3EFF','#00C6FF','#FF6B6B','#6BCB77','#FFD93D'];
        const styles = ['◆','◉','⬡','⬟','✦'];
        resultEl.innerHTML = Array.from({length:3}, (_,i) => {
          const c = colors[Math.floor(Math.random()*colors.length)];
          const s = styles[Math.floor(Math.random()*styles.length)];
          return `<div style="width:100px;height:100px;border-radius:16px;background:${c};display:flex;align-items:center;justify-content:center;font-size:3rem;cursor:pointer;transition:transform .2s;flex-shrink:0;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'" title="Variation ${i+1}">${s}</div>`;
        }).join('');
        break;

      case 'brandname':
        const names = shuffle(brandNames).slice(0,5);
        resultEl.innerHTML = names.map(n => `<div class="name-item"><span>${n}</span><button onclick="alert('${n} selected!')">Select</button></div>`).join('');
        break;

      case 'tagline':
        const tlines = shuffle(taglines).slice(0,3);
        resultEl.innerHTML = tlines.map(t => `<div class="output-area has-content" style="margin-bottom:.8rem;padding:1rem 1.5rem;">• ${t}</div>`).join('');
        break;

      case 'story':
        const brandInput = document.getElementById('story-brand');
        const bName = (brandInput && brandInput.value) || 'YourBrand';
        const storyFn = storyTemplates[Math.floor(Math.random()*storyTemplates.length)];
        resultEl.style.whiteSpace = 'pre-line';
        resultEl.innerHTML = storyFn(bName);
        break;

      case 'colors':
        const palette = colorPalettes[Math.floor(Math.random()*colorPalettes.length)];
        resultEl.innerHTML = palette.map(c => `<div class="color-swatch" style="background:${c};color:${isLight(c)?'#000':'#fff'}" title="${c}" onclick="navigator.clipboard.writeText('${c}').then(()=>alert('${c} copied!'))">${c}</div>`).join('');
        break;

      case 'fonts':
        const fp = fontPairings[Math.floor(Math.random()*fontPairings.length)];
        resultEl.innerHTML = `
          <h4>Heading Font</h4>
          <div class="font-sample" style="font-family:'${fp.heading}',sans-serif">${fp.heading}</div>
          <h4>Body Font</h4>
          <p style="font-family:'${fp.body}',sans-serif;font-size:1rem;color:var(--text)">The quick brown fox jumps over the lazy dog — ${fp.body}</p>
          <p style="margin-top:.8rem;font-size:.8rem;color:var(--text-muted)">${fp.sample}</p>`;
        break;

      case 'content':
        resultEl.innerHTML = `🚀 Headline: Supercharge Your Brand with Intelligent AI Tools\n\n📣 Hero Copy:\nStop struggling with branding. Our AI platform creates professional logos, captivating content, and winning strategies in seconds — so you can focus on what matters: growing your business.\n\n✅ Key Benefits:\n• Save 10+ hours per week on content creation\n• Professional results without hiring an agency\n• Consistent brand voice across all channels\n\n📢 CTA: Start your free trial today →`;
        resultEl.style.whiteSpace = 'pre-line';
        break;

      case 'social':
        const posts = [
          '🚀 Big news! We just launched something incredible that will change the way you think about branding. Ready to level up? Click the link in bio. #BrandStrategy #AIBranding #Startup',
          '✨ Your brand is your story — make it unforgettable. Here\'s how we helped 100+ businesses stand out in crowded markets... 🧵 Thread ↓ #Branding #Marketing #Business',
          '💡 Pro tip: Consistency is the #1 brand-building secret that most businesses overlook. Here\'s our 3-step formula → #BrandBuilding #GrowthHacks #Entrepreneur'
        ];
        resultEl.innerHTML = posts[Math.floor(Math.random()*posts.length)];
        break;

      case 'adcopy':
        resultEl.style.whiteSpace = 'pre-line';
        const ads = [
          '📣 Headline: Build Your Brand in Minutes, Not Months\n\n📝 Description: Tired of expensive agencies? Our AI creates professional logos, content & strategy instantly. Join 10,000+ brands already growing with AI. Try free today!',
          '📣 Headline: Stop Struggling with Branding — Let AI Do It\n\n📝 Description: Generate logos, taglines, social content & complete brand kits in seconds. No design skills needed. Start your free trial now — no credit card required.',
        ];
        resultEl.innerHTML = ads[Math.floor(Math.random()*ads.length)];
        break;

      case 'sentiment':
        const text = document.getElementById('sentiment-text')?.value || '';
        const positiveWords = ['great','love','amazing','excellent','good','fantastic','wonderful','best','perfect','happy','satisfied'];
        const negativeWords = ['bad','terrible','awful','hate','worst','disappointing','poor','horrible','unhappy','dissatisfied'];
        let score = 50;
        const lc = text.toLowerCase();
        positiveWords.forEach(w => { if(lc.includes(w)) score += 10; });
        negativeWords.forEach(w => { if(lc.includes(w)) score -= 12; });
        score = Math.min(99, Math.max(10, score));
        let sentiment, emoji, badgeClass;
        if (score >= 65) { sentiment = 'Positive'; emoji = '😊'; badgeClass = 'badge-positive'; }
        else if (score <= 45) { sentiment = 'Negative'; emoji = '😞'; badgeClass = 'badge-negative'; }
        else { sentiment = 'Neutral'; emoji = '😐'; badgeClass = 'badge-neutral'; }
        resultEl.innerHTML = `<div class="sentiment-emoji">${emoji}</div><div class="sentiment-badge ${badgeClass}">${sentiment}</div><p style="color:var(--text-muted);margin-bottom:1rem;">Confidence Score: ${score}%</p><div class="confidence-bar"><div class="confidence-fill" style="width:${score}%"></div></div>`;
        break;

      case 'poster':
        const pName = document.getElementById('poster-name')?.value || 'Campaign Name';
        const pOffer = document.getElementById('poster-offer')?.value || '50% OFF';
        resultEl.innerHTML = `<h2>${pName}</h2><p style="font-size:2rem;font-weight:800;margin:1rem 0;">${pOffer}</p><p>Limited time offer — Don't miss out!</p>`;
        break;
    }
  }, 1500);
}

// ===================== AI CHAT =====================
const aiResponses = [
  "Great question! For brand positioning, focus on your unique value proposition — what makes you different from competitors. I'd recommend the *Brand Trinity*: Purpose (why you exist), Promise (what you deliver), and Personality (how you communicate).",
  "For naming your brand, aim for names that are: easy to pronounce, memorable, and meaningful. Avoid generic terms. Consider coined words (like Google, Kodak) or descriptive compounds (like Facebook, YouTube).",
  "Your color palette says a lot about your brand. Blue signals trust and professionalism (think LinkedIn, PayPal). Purple suggests creativity and luxury. Green evokes nature and health. What's your brand's core emotion?",
  "For social media content strategy, I recommend the 80/20 rule: 80% value-driven content (tips, insights, entertainment) and 20% promotional. Consistency beats frequency — posting 3x/week reliably outperforms daily posting that burns out.",
  "Building brand authority starts with content leadership. Publish original insights, case studies, and thought leadership pieces in your industry. Guest posting and podcast appearances can rapidly expand your reach.",
  "Your tagline should communicate your core value in 5-7 words or fewer. Test it by asking: Would a competitor claim this? If yes, it's too generic. Your tagline should be uniquely yours.",
];
let aiIdx = 0;

function sendChat() {
  const input = document.getElementById('chat-input');
  const window_ = document.getElementById('chat-window');
  if (!input || !window_ || !input.value.trim()) return;

  const userMsg = input.value.trim();
  window_.innerHTML += `<div class="chat-msg user"><div class="chat-avatar">U</div><div class="chat-bubble">${userMsg}</div></div>`;
  window_.innerHTML += `<div class="chat-msg ai" id="typing-msg"><div class="chat-avatar">🤖</div><div class="chat-bubble"><div class="loading-dots"><span></span><span></span><span></span></div></div></div>`;
  input.value = '';
  window_.scrollTop = window_.scrollHeight;

  setTimeout(() => {
    const typingMsg = document.getElementById('typing-msg');
    const response = aiResponses[aiIdx % aiResponses.length];
    aiIdx++;
    if (typingMsg) typingMsg.querySelector('.chat-bubble').innerHTML = response;
    window_.scrollTop = window_.scrollHeight;
  }, 1200);
}

// ===================== SCHEDULER =====================
function schedulePost() {
  const list = document.getElementById('scheduled-list');
  if (!list) return;
  const platforms = ['📸 Instagram','🐦 Twitter','💼 LinkedIn','📘 Facebook'];
  const p = platforms[Math.floor(Math.random()*platforms.length)];
  const item = document.createElement('div');
  item.className = 'scheduled-item';
  item.innerHTML = `<div class="si-info"><strong>New Scheduled Post</strong><span>${p} · Just now</span></div><span class="si-badge">Scheduled</span>`;
  list.prepend(item);
  alert('✅ Post scheduled successfully!');
}

// ===================== UTILITIES =====================
function copyText(id) {
  const el = document.getElementById(id);
  if (!el) return;
  navigator.clipboard.writeText(el.innerText).then(() => alert('📋 Copied to clipboard!'));
}

function handleFileUpload(input, labelId) {
  const label = document.getElementById(labelId);
  if (input.files.length && label) label.textContent = '✅ ' + input.files[0].name;
}

function startVoice(outputId) {
  const el = document.getElementById(outputId);
  if (!el) return;
  if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
    el.textContent = '⚠️ Voice recording not supported in this browser. Try Chrome.';
    return;
  }
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  el.textContent = '🔴 Recording... speak now';
  recognition.start();
  recognition.onresult = (e) => { el.textContent = '✅ ' + e.results[0][0].transcript; };
  recognition.onerror = () => { el.textContent = '⚠️ Could not capture voice. Please try again.'; };
}

function isLight(hex) {
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
  return (r*299 + g*587 + b*114) / 1000 > 128;
}

function shuffle(arr) { return [...arr].sort(() => Math.random() - .5); }

// ===================== INIT =====================
document.addEventListener('DOMContentLoaded', () => {
  showPage('landing');
  // Animate elements on scroll
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if(e.isIntersecting) { e.target.style.animation = 'fadeUp .6s ease forwards'; e.target.style.opacity = '1'; }});
  }, { threshold: 0.1 });
  document.querySelectorAll('.feature-card, .step, .price-card, .tool-card').forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
  });
});
