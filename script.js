const ZODIAC_SIGNS = [
    'Aries',
    'Taurus',
    'Gemini',
    'Cancer',
    'Leo',
    'Virgo',
    'Libra',
    'Scorpio',
    'Sagittarius',
    'Capricorn',
    'Aquarius',
    'Pisces'
];

const ZODIAC_ABBREVIATIONS = {
    'Aries': 'Ari',
    'Taurus': 'Tau',
    'Gemini': 'Gem',
    'Cancer': 'Can',
    'Leo': 'Leo',
    'Virgo': 'Vir',
    'Libra': 'Lib',
    'Scorpio': 'Sco',
    'Sagittarius': 'Sag',
    'Capricorn': 'Cap',
    'Aquarius': 'Aqu',
    'Pisces': 'Pis'
};

const PLACEMENTS = [
    { id: 'sun', name: 'sun', label: 'Sun' },
    { id: 'moon', name: 'moon', label: 'Moon' },
    { id: 'mercury', name: 'mercury', label: 'Mercury' },
    { id: 'venus', name: 'venus', label: 'Venus' },
    { id: 'mars', name: 'mars', label: 'Mars' },
    { id: 'jupiter', name: 'jupiter', label: 'Jupiter' },
    { id: 'saturn', name: 'saturn', label: 'Saturn' }
];

const PLANET_SVG = {
    'sun': '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    'moon': '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9 9.75 9.75 0 0 1-9-9Z" fill="currentColor"/></svg>',
    'mercury': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="15" r="4"/><path d="M12 11V7M9 4a3 3 0 0 1 6 0M12 19v3M9 21h6"/></svg>',
    'venus': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="9" r="5"/><path d="M12 14v7M9 18h6"/></svg>',
    'mars': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="14" r="5"/><path d="M14 10l5-5M14 5h5v5"/></svg>',
    'jupiter': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M7 14h8M7 10c0-3 2-4 4-4"/></svg>',
    'saturn': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 5v13c0 2 1 3 3 3M8 8h6M10 15h5M13 13V5c0-1-1-2-2-2"/></svg>'
};

const SIGN_TO_ABBREV = {
    'Aries': 'Ari',
    'Taurus': 'Tau',
    'Gemini': 'Gem',
    'Cancer': 'Can',
    'Leo': 'Leo',
    'Virgo': 'Vir',
    'Libra': 'Lib',
    'Scorpio': 'Sco',
    'Sagittarius': 'Sag',
    'Capricorn': 'Cap',
    'Aquarius': 'Aqu',
    'Pisces': 'Pis'
};

let chartPlacements = {}; // Track which planet is on which sign
let signPatterns = [];
let currentMatchingDates = [];

// Initialize the page
document.addEventListener('DOMContentLoaded', async () => {
    // Load sign patterns from JSON
    try {
        const response = await fetch('sign_patterns.json');
        const data = await response.json();
        signPatterns = data;
    } catch (error) {
        console.error('Error loading sign patterns:', error);
    }

    // Create dodecagon
    createDodecagon();
    
    // Pre-populate chart with default placements
    initializeDefaultChart();
    
    // Setup drag and drop
    setupDragAndDrop();

    // Setup event listeners
    document.getElementById('submitChartBtn').addEventListener('click', submitChart);
    document.getElementById('clearBtn').addEventListener('click', clearChart);
});

function initializeDefaultChart() {
    // Set up initial chart: one planet per sign for the first 7 signs
    chartPlacements = {
        'Aries': ['sun'],
        'Taurus': ['moon'],
        'Gemini': ['mercury'],
        'Cancer': ['venus'],
        'Leo': ['mars'],
        'Virgo': ['jupiter'],
        'Libra': ['saturn']
    };
    
    updateDodecagonDisplay();
    updatePlanetSymbolStatus();
}

function createDodecagon() {
    const container = document.getElementById('dodecagon');
    container.innerHTML = ''; // Clear any existing content
    
    ZODIAC_SIGNS.forEach((fullName, index) => {
        const sign = SIGN_TO_ABBREV[fullName];
        const rotation = index * 30;
        const counterRotation = -rotation;
        
        const position = document.createElement('div');
        position.className = 'zodiac-position';
        position.id = `zodiac-${sign}`;
        position.dataset.sign = sign;
        position.dataset.fullname = fullName;
        position.dataset.shortname = sign;
        position.style.transform = `rotate(${rotation}deg)`;
        
        // Create a wrapper for content to counter-rotate text
        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'zodiac-content-wrapper';
        
        // Create sign name and planet display areas
        const signNameDiv = document.createElement('div');
        signNameDiv.className = 'zodiac-sign-name';
        signNameDiv.textContent = sign;
        
        const planetDiv = document.createElement('div');
        planetDiv.className = 'zodiac-planet';
        planetDiv.textContent = '';
        
        contentWrapper.appendChild(signNameDiv);
        contentWrapper.appendChild(planetDiv);
        position.appendChild(contentWrapper);
        
        container.appendChild(position);
    });

    // Add drag and drop listeners to the container instead of individual segments
    container.addEventListener('dragover', handleDragOver);
    container.addEventListener('drop', handleDrop);
    container.addEventListener('dragleave', handleDragLeave);
}

function setupDragAndDrop() {
    const planetSymbols = document.querySelectorAll('.planet-symbol');
    
    planetSymbols.forEach(symbol => {
        symbol.addEventListener('dragstart', handleDragStart);
        symbol.addEventListener('dragend', handleDragEnd);
    });
}

let draggedPlanet = null;

function handleDragStart(e) {
    draggedPlanet = e.target.dataset.planet;
    e.target.style.opacity = '0.6';
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
    e.target.style.opacity = '1';
    document.querySelectorAll('.zodiac-position').forEach(pos => {
        pos.classList.remove('drop-target');
    });
}

function getSignFromCoords(x, y) {
    const container = document.getElementById('dodecagon');
    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Calculate angle in degrees (0 is pointing right, increases clockwise)
    const angle = Math.atan2(y - centerY, x - centerX) * 180 / Math.PI;
    
    // Adjust so that the first segment (Aries) centered at 0deg covers -15 to +15
    const normalizedAngle = (angle + 15 + 360) % 360;
    const index = Math.floor(normalizedAngle / 30);
    
    return ZODIAC_SIGNS[index];
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    const fullName = getSignFromCoords(e.clientX, e.clientY);
    const abbrev = SIGN_TO_ABBREV[fullName];
    
    // Highlight the nearest sign
    document.querySelectorAll('.zodiac-position').forEach(pos => {
        pos.classList.toggle('drop-target', pos.id === `zodiac-${abbrev}`);
    });
}

function handleDragLeave(e) {
    // Remove all highlights if we leave the wheel container
    if (!this.contains(e.relatedTarget)) {
        document.querySelectorAll('.zodiac-position').forEach(pos => {
            pos.classList.remove('drop-target');
        });
    }
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    
    document.querySelectorAll('.zodiac-position').forEach(pos => pos.classList.remove('drop-target'));
    
    if (!draggedPlanet) return;
    
    const fullName = getSignFromCoords(e.clientX, e.clientY);
    
    // Remove planet from any existing sign
    for (const sign in chartPlacements) {
        chartPlacements[sign] = chartPlacements[sign].filter(p => p !== draggedPlanet);
    }
    
    // Initialize sign's planet array if it doesn't exist
    if (!chartPlacements[fullName]) {
        chartPlacements[fullName] = [];
    }
    
    // Add planet to the new sign
    chartPlacements[fullName].push(draggedPlanet);
    
    // Update visual display
    updateDodecagonDisplay();
    updatePlanetSymbolStatus();
}

function getSelectedChart() {
    const chart = {};
    
    // Map from chartPlacements (sign -> [planets]) to chart (planet -> sign)
    for (const [sign, planets] of Object.entries(chartPlacements)) {
        if (Array.isArray(planets)) {
            planets.forEach(planet => {
                chart[planet] = sign;
            });
        }
    }
    
    return chart;
}

function submitChart() {
    const chart = getSelectedChart();
    const selectedCount = Object.keys(chart).length;
    
    if (selectedCount === 0) {
        alert('Please drag at least one planet onto the zodiac wheel');
        return;
    }
    
    searchPatterns(chart);
}

function searchPatterns(chart) {
    // Convert chart to abbreviations for comparison
    const chartAbbrev = {};
    for (const [planet, signName] of Object.entries(chart)) {
        chartAbbrev[planet] = ZODIAC_ABBREVIATIONS[signName];
    }
    
    // Find matching patterns
    const matchingPatterns = signPatterns.filter(patternData => {
        const pattern = patternData.pattern;
        const patternLower = {
            sun: pattern[0],
            moon: pattern[1],
            mercury: pattern[2],
            venus: pattern[3],
            mars: pattern[4],
            jupiter: pattern[5],
            saturn: pattern[6]
        };
        
        for (const [planet, abbrev] of Object.entries(chartAbbrev)) {
            if (patternLower[planet] !== abbrev) return false;
        }
        return true;
    });
    
    const allDates = new Set();
    matchingPatterns.forEach(p => p.dates.forEach(d => allDates.add(d)));
    currentMatchingDates = Array.from(allDates).sort();
    
    populateDateDropdown();
}

function populateDateDropdown() {
    const select = document.getElementById('birthDateSelect');
    const section = document.getElementById('dateSelectionSection');
    
    const allOptions = select.querySelectorAll('option:not(:first-child)');
    allOptions.forEach(opt => opt.remove());
    
    currentMatchingDates.forEach(date => {
        const option = document.createElement('option');
        option.value = date;
        option.textContent = date;
        select.appendChild(option);
    });
    
    section.style.display = currentMatchingDates.length > 0 ? 'block' : 'none';
    if (currentMatchingDates.length === 0) alert('No matching dates found for this placement.');
}

function updateDodecagonDisplay() {
    // Clear all planet displays first
    document.querySelectorAll('.zodiac-planet').forEach(planetDiv => {
        planetDiv.innerHTML = '';
    });
    
    // Place planets on their signs
    for (const [sign, planets] of Object.entries(chartPlacements)) {
        const abbrev = SIGN_TO_ABBREV[sign];
        const position = document.getElementById(`zodiac-${abbrev}`);
        if (position) {
            const planetDiv = position.querySelector('.zodiac-planet');
            if (planetDiv && planets && Array.isArray(planets)) {
                // Create draggable spans for each planet emoji
                planets.forEach(planet => {
                    const span = document.createElement('span');
                    span.innerHTML = PLANET_SVG[planet];
                    span.draggable = true;
                    span.dataset.planet = planet;
                    span.style.cursor = 'grab';
                    
                    span.addEventListener('dragstart', (e) => {
                        draggedPlanet = e.currentTarget.dataset.planet;
                        e.currentTarget.style.opacity = '0.6';
                        e.dataTransfer.effectAllowed = 'move';
                    });
                    
                    span.addEventListener('dragend', (e) => {
                        e.currentTarget.style.opacity = '1';
                        document.querySelectorAll('.zodiac-position').forEach(pos => {
                            pos.classList.remove('drop-target');
                        });
                    });
                    
                    planetDiv.appendChild(span);
                });
            }
        }
    }
}

function clearChart() {
    // Clear all planet placements
    for (const sign in chartPlacements) {
        chartPlacements[sign] = [];
    }
    
    // Hide date selection
    document.getElementById('dateSelectionSection').style.display = 'none';

    // Reset visual state
    updatePlanetSymbolStatus();
    
    // Clear all planet displays from zodiac positions
    document.querySelectorAll('.zodiac-planet').forEach(planetDiv => {
        planetDiv.textContent = '';
    });
}

function updatePlanetSymbolStatus() {
    const placedPlanets = new Set();
    
    // Collect all placed planets from all signs
    for (const planets of Object.values(chartPlacements)) {
        if (Array.isArray(planets)) {
            planets.forEach(planet => placedPlanets.add(planet));
        }
    }
    
    document.querySelectorAll('.planet-symbol').forEach(symbol => {
        const planet = symbol.dataset.planet;
        if (placedPlanets.has(planet)) {
            symbol.classList.add('placed');
        } else {
            symbol.classList.remove('placed');
        }
    });
}
