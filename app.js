/* PDF.js config */
if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

const books = [
    { id: 1, title: 'Becoming a Leader', author: 'Myles Munroe', file: './books_pdf/_OceanofPDF.com_Becoming_a_leader_-_myles_munroe.pdf', isNew: true },
    { id: 2, title: 'Burden of Freedom', author: 'Myles Munroe', file: './books_pdf/_OceanofPDF.com_Burden_of_freedom_-_Myles_munroe.pdf', isNew: false },
    { id: 3, title: 'Ego is the Enemy', author: 'Ryan Holiday', file: './books_pdf/_OceanofPDF.com_Ego_is_the_enemy_-_Ryan_Holiday.pdf', isNew: true },
    { id: 4, title: 'Never Split the Difference', author: 'Chris Voss', file: './books_pdf/_OceanofPDF.com_Never_split_the_difference_-_Chris_Voss.pdf', isNew: false },
    { id: 5, title: 'Rediscovering The Kingdom', author: 'Myles Munroe', file: './books_pdf/_OceanofPDF.com_Rediscovering_The_Kingdom_-_Myles_Munroe.pdf', isNew: false },
    { id: 6, title: 'Rich Dad Poor Dad', author: 'Robert T. Kiyosaki', file: './books_pdf/_OceanofPDF.com_Rich_Dad_Poor_Dad_-_ROBERT_T_KIOYSAKI.pdf', isNew: false },
    { id: 7, title: 'The Richest Man in Babylon', author: 'George S. Clason', file: './books_pdf/_OceanofPDF.com_The_Richest_Man_in_Babylon_-_George_S_Clason.pdf', isNew: true },
    { id: 8, title: 'The Power of Personality', author: 'Sylvia Loehken', file: './books_pdf/_OceanofPDF.com_The_power_of_personality_-_Sylvia_Loehken.pdf', isNew: false },
    { id: 9, title: 'The Psychology of Money', author: 'Morgan Housel', file: './books_pdf/_OceanofPDF.com_The_psychology_of_money_-_Morgan_housel.pdf', isNew: true },
    { id: 10, title: 'Think and Grow Rich', author: 'Napoleon Hill', file: './books_pdf/_OceanofPDF.com_Think_and_grow_rich_-_Napoleon_hills.pdf', isNew: false },
    { id: 11, title: 'Time Management', author: 'Brian Tracy', file: './books_pdf/_OceanofPDF.com_Time_Management_-_Brian_Tracy.pdf', isNew: false },
    { id: 12, title: 'Zero to One', author: 'Peter Thiel', file: './books_pdf/_OceanofPDF.com_Zero_to_One__Notes_on_Startups_or_How_to_-_Peter_Thiel.pdf', isNew: false },
    { id: 13, title: 'Surrounded by Idiots', author: 'Thomas Erikson', file: './books_pdf/_OceanofPDF.com_sorrounded_by_idiots_-_thomas_erikson.pdf', isNew: true }
];

let currentUser = null;
let userData = {
    favorites: [],
    records: []
};
let currentBookId = null;

// Auth
let authMode = 'login'; // login or register

function switchAuthTab(mode) {
    authMode = mode;
    document.getElementById('tab-login').classList.toggle('active', mode === 'login');
    document.getElementById('tab-register').classList.toggle('active', mode === 'register');
    document.getElementById('auth-submit-btn').textContent = mode === 'login' ? 'Login' : 'Register';
}

function handleAuth(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value;
    
    if(!username || !pass) return alert('Fill all fields');

    const users = JSON.parse(localStorage.getItem('asbon_users_glassy') || '{}');

    if (authMode === 'register') {
        if (users[username]) return alert('User already exists');
        users[username] = { password: pass, favorites: [], records: [] };
        localStorage.setItem('asbon_users_glassy', JSON.stringify(users));
        alert('Registered successfully. Please log in.');
        switchAuthTab('login');
    } else {
        if (users[username] && users[username].password === pass) {
            currentUser = username;
            userData = users[username];
            initDashboard();
        } else {
            alert('Invalid credentials');
        }
    }
}

function initDashboard() {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');
    document.getElementById('welcome-msg').textContent = `Welcome, ${currentUser}`;
    
    renderBooks();
}

function logout() {
    currentUser = null;
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    document.getElementById('dashboard-section').classList.add('hidden');
    document.getElementById('reader-section').classList.add('hidden');
    document.getElementById('auth-section').classList.remove('hidden');
}

// Navigation & Rendering
function showSection(sectionId) {
    document.querySelectorAll('.book-grid').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
    
    document.getElementById(sectionId).classList.remove('hidden');
    event.target.classList.add('active');
    
    renderBooks();
}

function renderBooks() {
    renderGrid('all-books', books);
    renderGrid('new-arrivals', books.filter(b => b.isNew));
    renderGrid('favorites', books.filter(b => userData.favorites.includes(b.id)));
    
    // Records are books that user has opened
    renderGrid('records', books.filter(b => userData.records.includes(b.id)));
}

function renderGrid(containerId, bookList) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    if (bookList.length === 0) {
        container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #777;">No books found in this section.</p>';
        return;
    }

    bookList.forEach(book => {
        const isFav = userData.favorites.includes(book.id);
        
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <div class="book-cover">${book.title}</div>
            <div class="book-info">
                <h3 class="book-title">${book.title}</h3>
                <p class="book-author">${book.author}</p>
            </div>
            <div class="card-actions">
                <button class="read-btn" onclick="openBook(${book.id})">Read Text</button>
                <button class="fav-btn ${isFav ? 'favorited' : ''}" onclick="toggleFavorite(${book.id}, event)">
                    ${isFav ? '❤️' : '🤍'}
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

function toggleFavorite(id, e) {
    if (e) e.stopPropagation();
    
    const idx = userData.favorites.indexOf(id);
    if (idx > -1) {
        userData.favorites.splice(idx, 1);
    } else {
        userData.favorites.push(id);
    }
    
    saveUserData();
    renderBooks();
}

function toggleFavoriteCurrent() {
    if(currentBookId) {
        toggleFavorite(currentBookId);
        updateReaderFavoriteBtn();
    }
}

function updateReaderFavoriteBtn() {
    const btn = document.getElementById('btn-reader-fav');
    if(userData.favorites.includes(currentBookId)) {
        btn.innerHTML = '❤️';
    } else {
        btn.innerHTML = '🤍';
    }
}

function saveUserData() {
    if(!currentUser) return;
    const users = JSON.parse(localStorage.getItem('asbon_users_glassy'));
    users[currentUser] = userData;
    localStorage.setItem('asbon_users_glassy', JSON.stringify(users));
}

// Reader System - Text Extraction
function openBook(id) {
    const book = books.find(b => b.id === id);
    if (!book) return;

    currentBookId = id;
    
    // Add to records if not there
    if (!userData.records.includes(id)) {
        userData.records.push(id);
        saveUserData();
    }

    document.getElementById('dashboard-section').classList.add('hidden');
    document.getElementById('reader-section').classList.remove('hidden');
    
    document.getElementById('reader-title').textContent = book.title;
    updateReaderFavoriteBtn();
    
    extractTextFromPdf(book.file);
}

function closeReader() {
    document.getElementById('reader-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');
    currentBookId = null;
    document.getElementById('textContent').innerHTML = '';
    renderBooks(); // update records if needed
}

function toggleTheme() {
    document.getElementById('reader-section').classList.toggle('dark-reader');
}

// Reader Engine variables
let pdfDoc = null;
let pageNum = 1;
let pageRendering = false;
let pageNumPending = null;

const canvas = document.getElementById('pdf-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;

// PDF Text/Render Logic (iPhone optimized)
async function extractTextFromPdf(url) {
    const textContainer = document.getElementById('textContent');
    const loading = document.getElementById('loadingIndicator');
    
    textContainer.innerHTML = '';
    loading.classList.remove('hidden');
    canvas.style.display = 'none'; // hide canvas till loaded
    document.getElementById('page-indicator').textContent = 'Loading Engine...';
    
    try {
        const loadingTask = pdfjsLib.getDocument(url);
        pdfDoc = await loadingTask.promise;
        
        document.getElementById('page-indicator').textContent = `1 / ${pdfDoc.numPages}`;
        canvas.style.display = 'block';
        pageNum = 1;
        renderPage(pageNum);
        
    } catch (error) {
        console.error('Error fetching PDF directly:', error);
        
        // Handle Browser CORS/Local File Security with a beautiful glassy fallback
        const filename = url.split('/').pop();
        textContainer.innerHTML = `
            <div style="text-align:center; padding: 2rem; border: 1px dashed var(--glass-border); border-radius: 12px; background: rgba(255,255,255,0.05); margin-top: 2rem;">
                <h3 style="color: var(--primary-gold-dark); margin-bottom: 1rem;">Local Testing Mode Active</h3>
                <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.95rem;">
                    Because you are opening this file from your computer's Desktop, the browser blocked the automatic background loading for security.<br><br>
                    <strong>When hosted online, this book will instantly open automatically.</strong><br><br>
                    To test the reader locally right now, please select:<br>
                    <strong style="color: var(--primary-gold);">${filename}</strong>
                </p>
                <input type="file" id="localPdfInput" accept="application/pdf" style="display: none;" onchange="handleLocalPdfUpload(event)">
                <button onclick="document.getElementById('localPdfInput').click()" class="btn-primary" style="max-width: 250px;">Manually Load Book For Testing</button>
            </div>
        `;
        document.getElementById('page-indicator').textContent = `Local Mode`;
    } finally {
        loading.classList.add('hidden');
    }
}

// Render the specified page on iPhone/Desktop friendly Canvas
function renderPage(num) {
    pageRendering = true;
    
    pdfDoc.getPage(num).then(page => {
        // High quality scale for crisp text (especially on retina iPhones)
        const scale = window.devicePixelRatio || 1.5; 
        const viewport = page.getViewport({scale: scale});
        
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        const renderContext = {
            canvasContext: ctx,
            viewport: viewport
        };
        
        const renderTask = page.render(renderContext);
        
        renderTask.promise.then(() => {
            pageRendering = false;
            
            if (pageNumPending !== null) {
                renderPage(pageNumPending);
                pageNumPending = null;
            }
        });
    });

    document.getElementById('page-indicator').textContent = `${num} / ${pdfDoc.numPages}`;
    
    // Scroll to top of reader when page turns
    document.getElementById('text-container').scrollTo(0, 0);
}

function queueRenderPage(num) {
    if (pageRendering) {
        pageNumPending = num;
    } else {
        renderPage(num);
    }
}

function prevPage() {
    if (!pdfDoc || pageNum <= 1) return;
    pageNum--;
    queueRenderPage(pageNum);
}

function nextPage() {
    if (!pdfDoc || pageNum >= pdfDoc.numPages) return;
    pageNum++;
    queueRenderPage(pageNum);
}

// Fallback logic for when the user selects a file manually
function handleLocalPdfUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async function(e) {
        const arrayBuffer = e.target.result;
        
        const textContainer = document.getElementById('textContent');
        const loading = document.getElementById('loadingIndicator');
        
        textContainer.innerHTML = '';
        loading.classList.remove('hidden');
        document.getElementById('page-indicator').textContent = 'Processing PDF...';

        try {
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            pdfDoc = await loadingTask.promise;
            
            canvas.style.display = 'block';
            pageNum = 1;
            renderPage(pageNum);

        } catch (error) {
            console.error('Error loading arrayBuffer:', error);
            textContainer.innerHTML = `<p style="color:red;">Error parsing mobile pdf format.</p>`;
        } finally {
            loading.classList.add('hidden');
        }
    };
    reader.readAsArrayBuffer(file);
}
