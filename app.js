/**
 * SnapDelhi - Main Application Logic
 * Handles API keys, search, data fetching, and UI rendering.
 */

// --- State Management ---
const state = {
    keys: {
        perplexity: localStorage.getItem('snapdelhi_pplx_key') || '',
        gemini: localStorage.getItem('snapdelhi_gemini_key') || ''
    },
    currentPlace: '',
    selectedDate: '',
    cache: JSON.parse(localStorage.getItem('snapdelhi_cache') || '{}')
};

// --- DOM Elements ---
const elements = {
    settingsBtn: document.getElementById('settings-btn'),
    settingsModal: document.getElementById('settings-modal'),
    closeSettings: document.getElementById('close-settings'),
    saveKeysBtn: document.getElementById('save-keys-btn'),
    clearKeysBtn: document.getElementById('clear-keys-btn'),
    perplexityInput: document.getElementById('perplexity-key'),
    geminiInput: document.getElementById('gemini-key'),
    settingsStatus: document.getElementById('settings-status'),

    placeInput: document.getElementById('place-input'),
    suggestionsDropdown: document.getElementById('suggestions-dropdown'),
    dateInput: document.getElementById('date-input'),
    generateBtn: document.getElementById('generate-btn'),

    loadingOverlay: document.getElementById('loading-overlay'),
    loadingText: document.getElementById('loading-text'),

    resultsSection: document.getElementById('results-section'),
    errorContainer: document.getElementById('error-container'),

    // Result Fields
    resultPlaceName: document.getElementById('result-place-name'),
    resultDate: document.getElementById('result-date'),
    resultTagline: document.getElementById('result-tagline'),
    cacheBadge: document.getElementById('cache-badge'),
    refreshBtn: document.getElementById('refresh-btn'),

    summaryText: document.getElementById('summary-text'),
    weatherContent: document.getElementById('weather-content'),
    safetyContent: document.getElementById('safety-content'),
    photoContent: document.getElementById('photo-content'),
    logisticsContent: document.getElementById('logistics-content'),
    factsContent: document.getElementById('facts-content')
};

// --- Rotating Text Logic ---
function initRotatingText() {
    const words = ["Delhi", "You"];
    let currentWordIndex = 0;
    const container = document.getElementById('rotating-text-wrapper');

    if (!container) return;

    function splitText(text) {
        return text.split('').map((char, i) => {
            const span = document.createElement('span');
            span.textContent = char;
            span.className = 'char';
            // Stagger delay: 0.05s per char
            span.style.transitionDelay = `${i * 0.05}s`;
            return span;
        });
    }

    function animateText() {
        const word = words[currentWordIndex];
        container.innerHTML = '';
        const chars = splitText(word);
        chars.forEach(c => container.appendChild(c));

        // Force reflow to ensure browser registers the initial state
        void container.offsetWidth;

        // Animate In
        chars.forEach(c => c.classList.add('in'));

        // Schedule Exit
        setTimeout(() => {
            chars.forEach((c, i) => {
                // Reset delay for exit to be consistent or reverse? 
                // Let's keep same stagger for exit
                c.style.transitionDelay = `${i * 0.05}s`;
                c.classList.remove('in');
                c.classList.add('out');
            });

            // Schedule Next Word
            // Wait for the last character to finish its transition
            const exitDuration = 500; // 0.5s transition
            const totalStagger = chars.length * 50; // 0.05s * N

            setTimeout(() => {
                currentWordIndex = (currentWordIndex + 1) % words.length;
                animateText();
            }, exitDuration + totalStagger);

        }, 2000); // Rotation interval (visible time)
    }

    // Start the loop
    animateText();
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initRotatingText();
    initFloatingLinesBackground();
});

// --- Floating Lines Background Logic (Three.js) ---
function initFloatingLinesBackground() {
    const container = document.getElementById('floating-lines-background');
    if (!container || typeof THREE === 'undefined') {
        console.error('Container or THREE.js not found');
        return;
    }

    const { Scene, OrthographicCamera, WebGLRenderer, PlaneGeometry, Mesh, ShaderMaterial, Vector3, Vector2, Clock } = THREE;

    const vertexShader = `
precision highp float;

void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

    const fragmentShader = `
precision highp float;

uniform float iTime;
uniform vec3  iResolution;
uniform float animationSpeed;

uniform bool enableTop;
uniform bool enableMiddle;
uniform bool enableBottom;

uniform int topLineCount;
uniform int middleLineCount;
uniform int bottomLineCount;

uniform float topLineDistance;
uniform float middleLineDistance;
uniform float bottomLineDistance;

uniform vec3 topWavePosition;
uniform vec3 middleWavePosition;
uniform vec3 bottomWavePosition;

uniform vec2 iMouse;
uniform bool interactive;
uniform float bendRadius;
uniform float bendStrength;
uniform float bendInfluence;

uniform bool parallax;
uniform float parallaxStrength;
uniform vec2 parallaxOffset;

const vec3 BLACK = vec3(0.0);
const vec3 PINK  = vec3(233.0, 71.0, 245.0) / 255.0;
const vec3 BLUE  = vec3(47.0,  75.0, 162.0) / 255.0;

mat2 rotate(float r) {
  return mat2(cos(r), sin(r), -sin(r), cos(r));
}

vec3 background_color(vec2 uv) {
  vec3 col = vec3(0.0);

  float y = sin(uv.x - 0.2) * 0.3 - 0.1;
  float m = uv.y - y;

  col += mix(BLUE, BLACK, smoothstep(0.0, 1.0, abs(m)));
  col += mix(PINK, BLACK, smoothstep(0.0, 1.0, abs(m - 0.8)));
  return col * 0.5;
}

float wave(vec2 uv, float offset, vec2 screenUv, vec2 mouseUv, bool shouldBend) {
  float time = iTime * animationSpeed;

  float x_offset   = offset;
  float x_movement = time * 0.1;
  float amp        = sin(offset + time * 0.2) * 0.3;
  float y          = sin(uv.x + x_offset + x_movement) * amp;

  if (shouldBend) {
    vec2 d = screenUv - mouseUv;
    float influence = exp(-dot(d, d) * bendRadius);
    float bendOffset = (mouseUv.y - screenUv.y) * influence * bendStrength * bendInfluence;
    y += bendOffset;
  }

  float m = uv.y - y;
  return 0.0175 / max(abs(m) + 0.01, 1e-3) + 0.01;
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 baseUv = (2.0 * fragCoord - iResolution.xy) / iResolution.y;
  baseUv.y *= -1.0;
  
  if (parallax) {
    baseUv += parallaxOffset;
  }

  vec3 col = vec3(0.0);
  vec3 b = background_color(baseUv);

  vec2 mouseUv = vec2(0.0);
  if (interactive) {
    mouseUv = (2.0 * iMouse - iResolution.xy) / iResolution.y;
    mouseUv.y *= -1.0;
  }
  
  if (enableBottom) {
    for (int i = 0; i < 20; ++i) {
      if (i >= bottomLineCount) break;
      float fi = float(i);
      
      float angle = bottomWavePosition.z * log(length(baseUv) + 1.0);
      vec2 ruv = baseUv * rotate(angle);
      col += b * wave(
        ruv + vec2(bottomLineDistance * fi + bottomWavePosition.x, bottomWavePosition.y),
        1.5 + 0.2 * fi,
        baseUv,
        mouseUv,
        interactive
      ) * 0.2;
    }
  }

  if (enableMiddle) {
    for (int i = 0; i < 20; ++i) {
      if (i >= middleLineCount) break;
      float fi = float(i);
      
      float angle = middleWavePosition.z * log(length(baseUv) + 1.0);
      vec2 ruv = baseUv * rotate(angle);
      col += b * wave(
        ruv + vec2(middleLineDistance * fi + middleWavePosition.x, middleWavePosition.y),
        2.0 + 0.15 * fi,
        baseUv,
        mouseUv,
        interactive
      );
    }
  }

  if (enableTop) {
    for (int i = 0; i < 20; ++i) {
      if (i >= topLineCount) break;
      float fi = float(i);
      
      float angle = topWavePosition.z * log(length(baseUv) + 1.0);
      vec2 ruv = baseUv * rotate(angle);
      ruv.x *= -1.0;
      col += b * wave(
        ruv + vec2(topLineDistance * fi + topWavePosition.x, topWavePosition.y),
        1.0 + 0.2 * fi,
        baseUv,
        mouseUv,
        interactive
      ) * 0.1;
    }
  }

  fragColor = vec4(col * 0.3, 1.0); // Reduced opacity for subtlety
}

void main() {
  vec4 color = vec4(0.0);
  mainImage(color, gl_FragCoord.xy);
  gl_FragColor = color;
}
`;

    // Configuration
    const config = {
        enabledWaves: ['top', 'middle', 'bottom'],
        lineCount: [5, 8, 10], // Reduced from [10, 15, 20]
        lineDistance: [8, 6, 4],
        animationSpeed: 0.6, // Slower animation
        interactive: true,
        bendRadius: 5.0,
        bendStrength: -0.5,
        mouseDamping: 0.05,
        parallax: true,
        parallaxStrength: 0.2
    };

    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    camera.position.z = 1;

    const renderer = new WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const getLineCount = (waveType) => {
        const index = config.enabledWaves.indexOf(waveType);
        return config.lineCount[index] ?? 6;
    };

    const getLineDistance = (waveType) => {
        const index = config.enabledWaves.indexOf(waveType);
        return (config.lineDistance[index] ?? 0.1) * 0.01;
    };

    const uniforms = {
        iTime: { value: 0 },
        iResolution: { value: new Vector3(1, 1, 1) },
        animationSpeed: { value: config.animationSpeed },

        enableTop: { value: config.enabledWaves.includes('top') },
        enableMiddle: { value: config.enabledWaves.includes('middle') },
        enableBottom: { value: config.enabledWaves.includes('bottom') },

        topLineCount: { value: getLineCount('top') },
        middleLineCount: { value: getLineCount('middle') },
        bottomLineCount: { value: getLineCount('bottom') },

        topLineDistance: { value: getLineDistance('top') },
        middleLineDistance: { value: getLineDistance('middle') },
        bottomLineDistance: { value: getLineDistance('bottom') },

        topWavePosition: { value: new Vector3(10.0, 0.5, -0.4) },
        middleWavePosition: { value: new Vector3(5.0, 0.0, 0.2) },
        bottomWavePosition: { value: new Vector3(2.0, -0.7, 0.4) },

        iMouse: { value: new Vector2(-1000, -1000) },
        interactive: { value: config.interactive },
        bendRadius: { value: config.bendRadius },
        bendStrength: { value: config.bendStrength },
        bendInfluence: { value: 0 },

        parallax: { value: config.parallax },
        parallaxStrength: { value: config.parallaxStrength },
        parallaxOffset: { value: new Vector2(0, 0) }
    };

    const material = new ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader
    });

    const geometry = new PlaneGeometry(2, 2);
    const mesh = new Mesh(geometry, material);
    scene.add(mesh);

    const clock = new Clock();

    const targetMouse = new Vector2(-1000, -1000);
    const currentMouse = new Vector2(-1000, -1000);
    let targetInfluence = 0;
    let currentInfluence = 0;
    const targetParallax = new Vector2(0, 0);
    const currentParallax = new Vector2(0, 0);

    const setSize = () => {
        const width = container.clientWidth || 1;
        const height = container.clientHeight || 1;

        renderer.setSize(width, height, false);

        const canvasWidth = renderer.domElement.width;
        const canvasHeight = renderer.domElement.height;
        uniforms.iResolution.value.set(canvasWidth, canvasHeight, 1);
    };

    setSize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(setSize) : null;
    if (ro) ro.observe(container);

    const handlePointerMove = (event) => {
        const rect = renderer.domElement.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const dpr = renderer.getPixelRatio();

        targetMouse.set(x * dpr, (rect.height - y) * dpr);
        targetInfluence = 1.0;

        if (config.parallax) {
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const offsetX = (x - centerX) / rect.width;
            const offsetY = -(y - centerY) / rect.height;
            targetParallax.set(offsetX * config.parallaxStrength, offsetY * config.parallaxStrength);
        }
    };

    const handlePointerLeave = () => {
        targetInfluence = 0.0;
    };

    if (config.interactive) {
        renderer.domElement.addEventListener('pointermove', handlePointerMove);
        renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    }

    let raf = 0;
    const renderLoop = () => {
        uniforms.iTime.value = clock.getElapsedTime();

        if (config.interactive) {
            currentMouse.lerp(targetMouse, config.mouseDamping);
            uniforms.iMouse.value.copy(currentMouse);

            currentInfluence += (targetInfluence - currentInfluence) * config.mouseDamping;
            uniforms.bendInfluence.value = currentInfluence;
        }

        if (config.parallax) {
            currentParallax.lerp(targetParallax, config.mouseDamping);
            uniforms.parallaxOffset.value.copy(currentParallax);
        }

        renderer.render(scene, camera);
        raf = requestAnimationFrame(renderLoop);
    };
    renderLoop();

    // Cleanup is handled by page unload
    console.log('Floating Lines background initialized');
}


// --- Settings & Keys ---

function openSettings() {
    elements.perplexityInput.value = state.keys.perplexity;
    elements.geminiInput.value = state.keys.gemini;
    elements.settingsModal.classList.remove('hidden');
    elements.settingsStatus.textContent = '';
}

function closeSettings() {
    elements.settingsModal.classList.add('hidden');
}

function saveKeys() {
    const pKey = elements.perplexityInput.value.trim();
    const gKey = elements.geminiInput.value.trim();

    if (!pKey || !gKey) {
        elements.settingsStatus.textContent = 'Both keys are required.';
        elements.settingsStatus.style.color = 'var(--danger-color)';
        return;
    }

    state.keys.perplexity = pKey;
    state.keys.gemini = gKey;

    localStorage.setItem('snapdelhi_pplx_key', pKey);
    localStorage.setItem('snapdelhi_gemini_key', gKey);

    elements.settingsStatus.textContent = 'Keys saved securely!';
    elements.settingsStatus.style.color = 'var(--success-color)';

    // Clear error if it was about missing keys
    if (elements.errorContainer.textContent.includes('Settings')) {
        elements.errorContainer.classList.add('hidden');
    }

    setTimeout(closeSettings, 1000);
}

function clearKeys() {
    state.keys.perplexity = '';
    state.keys.gemini = '';
    localStorage.removeItem('snapdelhi_pplx_key');
    localStorage.removeItem('snapdelhi_gemini_key');
    elements.perplexityInput.value = '';
    elements.geminiInput.value = '';
    elements.settingsStatus.textContent = 'Keys cleared.';
    elements.settingsStatus.style.color = 'var(--text-muted)';
}

// --- Search & Autocomplete ---

let debounceTimer;

function handleSearchInput(e) {
    const query = e.target.value.trim();

    // Hide dropdown if empty
    if (query.length < 3) {
        elements.suggestionsDropdown.classList.add('hidden');
        return;
    }

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => fetchSuggestions(query), 500);
}

async function fetchSuggestions(query) {
    if (!state.keys.gemini) return; // Can't suggest without key

    try {
        const prompt = `You are a helper for a Delhi travel app. The user typed "${query}". 
        Return a JSON list of 3-5 valid, correctly spelled place names in Delhi that match this. 
        Example output: ["India Gate", "Indira Gandhi Memorial"]. 
        Only return the JSON array, no markdown.`;

        const suggestions = await callGemini(prompt, true); // true = expect JSON

        if (Array.isArray(suggestions) && suggestions.length > 0) {
            renderSuggestions(suggestions);
        }
    } catch (error) {
        console.error("Autocomplete failed", error);
        // Fail silently for autocomplete
    }
}

function renderSuggestions(list) {
    elements.suggestionsDropdown.innerHTML = '';
    list.forEach(place => {
        const div = document.createElement('div');
        div.className = 'dropdown-item';
        div.textContent = place;
        div.onclick = () => selectPlace(place);
        elements.suggestionsDropdown.appendChild(div);
    });
    elements.suggestionsDropdown.classList.remove('hidden');
}

function selectPlace(place) {
    state.currentPlace = place;
    elements.placeInput.value = place;
    elements.suggestionsDropdown.classList.add('hidden');
    checkGenerateEnabled();
}

function checkGenerateEnabled() {
    state.selectedDate = elements.dateInput.value;
    if (elements.placeInput.value && state.selectedDate) {
        elements.generateBtn.disabled = false;
    } else {
        elements.generateBtn.disabled = true;
    }
}

// --- API Helpers ---

// --- Helper: Robust JSON Extractor ---
function extractJson(text) {
    try {
        // 1. Try parsing directly
        return JSON.parse(text);
    } catch (e) {
        // 2. Try extracting from markdown code blocks
        const match = text.match(/```json([\s\S]*?)```/);
        if (match) {
            try { return JSON.parse(match[1]); } catch (e) { }
        }

        // 3. Try finding the first { or [ and the last } or ]
        const firstOpen = text.indexOf('{');
        const firstArray = text.indexOf('[');
        let start = -1;
        let end = -1;

        if (firstOpen !== -1 && (firstArray === -1 || firstOpen < firstArray)) {
            start = firstOpen;
            end = text.lastIndexOf('}');
        } else if (firstArray !== -1) {
            start = firstArray;
            end = text.lastIndexOf(']');
        }

        if (start !== -1 && end !== -1) {
            const jsonStr = text.substring(start, end + 1);
            try { return JSON.parse(jsonStr); } catch (e) { }
        }

        throw new Error("Could not parse JSON response.");
    }
}

async function callGemini(prompt, expectJson = false) {
    if (!state.keys.gemini) throw new Error("Missing Gemini Key");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${state.keys.gemini}`;

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
        })
    });

    if (!response.ok) {
        const errorBody = await response.text();
        let errorMsg = response.statusText;
        try {
            const errorJson = JSON.parse(errorBody);
            errorMsg = errorJson.error?.message || errorBody;
        } catch (e) {
            errorMsg = errorBody;
        }
        throw new Error(`Gemini Error (${response.status}): ${errorMsg}`);
    }

    const data = await response.json();
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
        throw new Error("Gemini returned an unexpected response format.");
    }

    let text = data.candidates[0].content.parts[0].text;

    if (expectJson) {
        return extractJson(text);
    }
    return text;
}

async function callPerplexity(query) {
    if (!state.keys.perplexity) throw new Error("Missing Perplexity Key");

    const url = 'https://api.perplexity.ai/chat/completions';

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${state.keys.perplexity}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'sonar',
            messages: [
                { role: 'system', content: 'You are a helpful travel assistant for photographers in Delhi. Return strictly valid JSON.' },
                { role: 'user', content: query }
            ]
        })
    });

    if (!response.ok) {
        const errorBody = await response.text();
        let errorMsg = response.statusText;
        try {
            const errorJson = JSON.parse(errorBody);
            errorMsg = errorJson.error?.message || errorBody;
        } catch (e) {
            errorMsg = errorBody;
        }
        throw new Error(`Perplexity Error (${response.status}): ${errorMsg}`);
    }

    const data = await response.json();
    let content = data.choices[0].message.content;

    const parsedContent = extractJson(content);
    // Attach citations to the parsed object if it's an object
    if (typeof parsedContent === 'object' && parsedContent !== null) {
        parsedContent.citations = data.citations || [];
    }
    return parsedContent;
}

// --- Main Flow ---

async function generatePlan() {
    // 1. Validation
    if (!state.keys.perplexity || !state.keys.gemini) {
        showError("Please add your API keys in Settings first.");
        return;
    }

    const place = elements.placeInput.value;
    const date = elements.dateInput.value;
    const cacheKey = `${place}_${date}`;

    // 2. Check Cache
    if (state.cache[cacheKey]) {
        renderResults(state.cache[cacheKey], true);
        return;
    }

    // 3. Start Loading
    showLoading(true);
    updateLoadingText("Normalizing location...");
    elements.errorContainer.classList.add('hidden');
    elements.resultsSection.classList.add('hidden');

    try {
        // 4. Normalize Place Name (Gemini)
        const normalizedPlace = await callGemini(`Normalize this place name in Delhi: "${place}". Return ONLY the name, nothing else.`);
        state.currentPlace = normalizedPlace.trim();

        // 5. Parallel Fetching
        updateLoadingText("Scanning the city skies & checking history...");

        const perplexityPrompt = `
            Provide a detailed structured JSON report for a photographer visiting "${state.currentPlace}" in Delhi on ${date}.
            Include these keys:
            - weather: { temp_min, temp_max, conditions }
            - light: { sunrise, sunset, golden_hour_morning, golden_hour_evening, blue_hour }
            - safety: { alerts, scams_to_avoid, safe_areas }
            - photography: { best_spots, composition_tips, lens_recommendations }
            - logistics: { metro_station, entry_fee, timings, restrictions }
            - news: { recent_events_or_protests }
        `;

        const geminiFunFactPrompt = `Tell me 2 short, fascinating historical or cultural fun facts about ${state.currentPlace} in Delhi. Return as a JSON array of strings.`;

        const [perplexityData, funFacts] = await Promise.all([
            callPerplexity(perplexityPrompt),
            callGemini(geminiFunFactPrompt, true)
        ]);

        // 6. Final Summary (Gemini)
        updateLoadingText("Synthesizing final plan...");

        const summaryPrompt = `
            Act as a professional travel photographer. Read this data about ${state.currentPlace}:
            ${JSON.stringify(perplexityData)}
            
            Write a concise, inspiring summary paragraph (max 3 sentences) for a photographer visiting on ${date}. 
            Mention the light, safety, and overall vibe.
            Also write a short, catchy tagline (max 10 words).
            
            Return JSON: { "summary": "...", "tagline": "..." }
        `;

        const summaryData = await callGemini(summaryPrompt, true);

        // 7. Combine Data
        const finalResult = {
            place: state.currentPlace,
            date: date,
            ...perplexityData,
            fun_facts: funFacts,
            summary: summaryData.summary,
            tagline: summaryData.tagline,
            timestamp: Date.now()
        };

        // 8. Cache & Render
        state.cache[cacheKey] = finalResult;
        localStorage.setItem('snapdelhi_cache', JSON.stringify(state.cache));

        renderResults(finalResult, false);

    } catch (error) {
        console.error(error);
        showError(`Failed to generate plan: ${error.message}. Please check your keys and try again.`);
    } finally {
        showLoading(false);
    }
}

// --- Rendering ---

function renderResults(data, isCached) {
    elements.resultPlaceName.textContent = data.place || state.currentPlace;
    elements.resultDate.textContent = data.date ? new Date(data.date).toDateString() : '';
    elements.resultTagline.textContent = data.tagline || 'Explore Delhi';
    elements.cacheBadge.classList.toggle('hidden', !isCached);
    elements.refreshBtn.classList.toggle('hidden', !isCached);

    // Summary
    elements.summaryText.textContent = data.summary || 'No summary available.';

    // Weather
    const weather = data.weather || {};
    const light = data.light || {};
    elements.weatherContent.innerHTML = `
        <p><strong>Temp:</strong> ${weather.temp_min || '--'}°C - ${weather.temp_max || '--'}°C</p>
        <p><strong>Conditions:</strong> ${weather.conditions || 'N/A'}</p>
        <div class="timeline">
            <p>🌅 Rise: ${light.sunrise || '--'} | 🌇 Set: ${light.sunset || '--'}</p>
            <p>✨ Golden: ${light.golden_hour_morning || '--'} & ${light.golden_hour_evening || '--'}</p>
        </div>
    `;

    // Safety
    const safety = data.safety || {};
    elements.safetyContent.innerHTML = `
        <ul>
            ${safety.alerts ? `<li>⚠️ ${safety.alerts}</li>` : ''}
            ${safety.scams_to_avoid ? `<li>🚫 ${safety.scams_to_avoid}</li>` : ''}
            <li>✅ Safe areas: ${safety.safe_areas || 'Generally safe'}</li>
        </ul>
    `;

    // Photo Guide
    const photo = data.photography || {};
    elements.photoContent.innerHTML = `
        <p><strong>Spots:</strong> ${photo.best_spots || 'Explore around the area.'}</p>
        <p><strong>Tips:</strong> ${photo.composition_tips || 'Use natural light.'}</p>
        <p><strong>Gear:</strong> ${photo.lens_recommendations || 'Standard zoom lens.'}</p>
    `;

    // Logistics
    const logistics = data.logistics || {};
    elements.logisticsContent.innerHTML = `
        <p>🚇 <strong>Metro:</strong> ${logistics.metro_station || 'Check local maps'}</p>
        <p>🎟️ <strong>Entry:</strong> ${logistics.entry_fee || 'N/A'} (${logistics.timings || 'Check timings'})</p>
        <p>🚫 <strong>Note:</strong> ${logistics.restrictions || 'None'}</p>
    `;

    // Fun Facts
    const facts = data.fun_facts || [];
    elements.factsContent.innerHTML = `
        <ul>
            ${facts.length ? facts.map(f => `<li>${f}</li>`).join('') : '<li>No facts found.</li>'}
        </ul>
    `;

    elements.resultsSection.classList.remove('hidden');

    // Smooth scroll to results
    elements.resultsSection.scrollIntoView({ behavior: 'smooth' });

    // Render Citations/Sources
    renderSources(data.citations);
}

function renderSources(citations) {
    // Remove existing sources if any
    const existing = document.getElementById('sources-container');
    if (existing) existing.remove();

    if (!citations || citations.length === 0) return;

    const container = document.createElement('div');
    container.id = 'sources-container';
    container.className = 'sources-container';

    const title = document.createElement('h3');
    title.textContent = 'Verified Sources';
    container.appendChild(title);

    const list = document.createElement('div');
    list.className = 'sources-list';

    citations.forEach((url, index) => {
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'source-link';
        a.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
            Source ${index + 1}
        `;
        list.appendChild(a);
    });

    container.appendChild(list);
    elements.resultsSection.appendChild(container);
}

function showLoading(show) {
    elements.loadingOverlay.classList.toggle('hidden', !show);
}

function updateLoadingText(text) {
    elements.loadingText.textContent = text;
}

function showError(msg) {
    elements.errorContainer.textContent = msg;
    elements.errorContainer.classList.remove('hidden');
}

// --- Event Listeners ---

elements.settingsBtn.addEventListener('click', openSettings);
elements.closeSettings.addEventListener('click', closeSettings);
elements.saveKeysBtn.addEventListener('click', saveKeys);
elements.clearKeysBtn.addEventListener('click', clearKeys);

elements.placeInput.addEventListener('input', handleSearchInput);
elements.dateInput.addEventListener('change', checkGenerateEnabled);
elements.generateBtn.addEventListener('click', generatePlan);

// Add Enter key support
const handleEnter = (e) => {
    if (e.key === 'Enter' && !elements.generateBtn.disabled) {
        generatePlan();
    }
};
elements.placeInput.addEventListener('keypress', handleEnter);
elements.dateInput.addEventListener('keypress', handleEnter);

elements.refreshBtn.addEventListener('click', () => {
    // Bust cache for this key and regenerate
    const key = `${elements.placeInput.value}_${elements.dateInput.value}`;
    delete state.cache[key];
    localStorage.setItem('snapdelhi_cache', JSON.stringify(state.cache));
    generatePlan();
});

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (!elements.suggestionsDropdown.contains(e.target) && e.target !== elements.placeInput) {
        elements.suggestionsDropdown.classList.add('hidden');
    }
});
