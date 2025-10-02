const {
    SERVICE_NAME,
    INDEX_NAME,
    QUERY_KEY,
    API_VERSION
} = window.APP_CONFIG || {};

const ENDPOINT = `https://${SERVICE_NAME}.search.windows.net`;
const SEARCH_URL = `${ENDPOINT}/indexes/${INDEX_NAME}/docs/search?api-version=${API_VERSION}`;


let lastResults = [];

let bgIndex = 0;
const backgrounds = [
    'https://images.unsplash.com/photo-1505692794403-34d4982d99ef?q=80&w=1600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1502005229762-cf1b2da7c52f?q=80&w=1600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1494526585095-c41746248156?q=80&w=1600&auto=format&fit=crop'
];

function cycleBackground() {
    bgIndex = (bgIndex + 1) % backgrounds.length;
    document.body.style.backgroundImage = `url("${backgrounds[bgIndex]}")`;
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundAttachment = 'fixed';
    document.body.style.backgroundPosition = 'center';
}

function getCurrentTimeHHMM() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
}

function showTimeDialog() {
    const timeDiv = document.getElementById('time');
    if (!timeDiv) return;
    timeDiv.textContent = getCurrentTimeHHMM();
    if (window.jQuery && typeof jQuery.fn.dialog === 'function') {
        jQuery('#time').dialog({
            modal: true,
            title: 'Current Time',
            width: 300
        });
    } else {
        alert(timeDiv.textContent);
    }
}

async function searchHomes(query) {
    const body = {
        search: query && query.length ? query : '*',
        queryType: 'simple',
        searchMode: 'any',
        top: 24
    };

    try {
        const res = await fetch(SEARCH_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': QUERY_KEY
            },
            body: JSON.stringify(body)
        });

        if (!res.ok) {
            const text = await res.text();
            throw new Error(`Search failed ${res.status}: ${text}`);
        }

        const data = await res.json();
        lastResults = data.value || [];
        renderResults(lastResults);
    } catch (err) {
        console.error(err);
        const el = document.getElementById('results');
        if (el) {
            el.innerHTML = `<p style="color:#ef4444;">${err.message}</p>`;
        }
    }
}

function renderCard(doc) {
    const title = doc.mlsNumber || doc.description || 'Listing';
    const price = typeof doc.price === 'number' ? `$${doc.price.toLocaleString()}` : '—';
    const addr = [doc.street, doc.city, doc.region, doc.postalCode].filter(Boolean).join(', ');
    const beds = doc.beds ?? '—';
    const baths = doc.baths ?? '—';

    return `
    <article class="card">
      <h3>${title}</h3>
      <div>${addr || 'Address unavailable'}</div>
      <div><strong>Price:</strong> ${price}</div>
      <div><strong>Beds/Baths:</strong> ${beds}/${baths}</div>
    </article>
  `;
}

function renderResults(docs) {
    const el = document.getElementById('results');
    if (!el) return;
    if (!docs || !docs.length) {
        el.innerHTML = '<p>No results.</p>';
        return;
    }
    el.innerHTML = docs.map(renderCard).join('');
}

function lucky() {
    if (!lastResults || !lastResults.length) return;
    const one = lastResults[Math.floor(Math.random() * lastResults.length)];
    renderResults([one]);
}

document.addEventListener('DOMContentLoaded', () => {
    const brand = document.getElementById('brand');
    const timeBtn = document.getElementById('timeBtn');
    const searchBtn = document.getElementById('searchBtn');
    const luckyBtn = document.getElementById('luckyBtn');
    const searchBox = document.getElementById('searchBox');

    if (brand) brand.addEventListener('click', cycleBackground);
    if (timeBtn) timeBtn.addEventListener('click', showTimeDialog);
    if (luckyBtn) luckyBtn.addEventListener('click', lucky);

    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            const q = (searchBox?.value || '').trim();
            searchHomes(q || '*');
        });
    }

    if (searchBox) {
        searchBox.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const q = searchBox.value.trim();
                searchHomes(q || '*');
            }
        });
    }
    document.querySelectorAll('#facetPanel .facet-list li').forEach(li => {
        li.style.cursor = 'pointer';
        li.addEventListener('click', () => {
            const term = li.textContent.trim();
            if (searchBox) searchBox.value = term;
            searchHomes(term);
        });
    });

    searchHomes('*');
});
