// ========================================
// Demo Request Module
// ========================================
import { showToast } from './toast.js';

const DEMO_KEY = 'obj3d_admin_demos';

function saveDemoRequest(data) {
    try {
        const existing = JSON.parse(localStorage.getItem(DEMO_KEY)) || [];
        existing.push({
            ...data,
            id: Date.now(),
            date: new Date().toISOString(),
            status: 'pending'
        });
        localStorage.setItem(DEMO_KEY, JSON.stringify(existing));
    } catch {
        localStorage.setItem(DEMO_KEY, JSON.stringify([data]));
    }
}

// Send email via EmailJS (if configured)
async function sendDemoEmail(data) {
    // EmailJS integration placeholder
    // Install: <script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js"></script>
    // Then configure with your service ID, template ID, and public key
    if (typeof emailjs !== 'undefined') {
        try {
            await emailjs.send(
                'YOUR_SERVICE_ID',
                'YOUR_TEMPLATE_ID',
                {
                    product_name: data.productName,
                    customer_email: data.email,
                    details: JSON.stringify(data.details, null, 2),
                    date: new Date().toLocaleDateString('fr-FR')
                },
                'YOUR_PUBLIC_KEY'
            );
        } catch (err) {
            console.error('EmailJS error:', err);
        }
    }
}

// Handle Dual Text demo form
export function initDualTextDemo() {
    const form = document.getElementById('demo-form-dual-text');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const text1 = form.querySelector('#demo-text1').value.trim();
        const text2 = form.querySelector('#demo-text2').value.trim();
        const email = form.querySelector('#demo-email').value.trim();

        if (!text1 || !text2 || !email) {
            showToast('Veuillez remplir tous les champs.', 'error');
            return;
        }

        const data = {
            productId: 'dual-text',
            productName: 'Dual Texte Illusion 3D',
            email,
            details: { text1, text2 }
        };

        saveDemoRequest(data);
        await sendDemoEmail(data);

        showToast('✨ Demande de démo envoyée ! Nous vous recontacterons par email.', 'success', 5000);
        form.reset();

        // Save to conversation tunnel
        addToTunnel(email, 'demo_request', `Demande de démo Dual Texte: "${text1}" / "${text2}"`);
    });
}

// Handle 3D Map demo form
export function initMapDemo() {
    const form = document.getElementById('demo-form-3d-map');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const location = form.querySelector('#demo-location').value.trim();
        const email = form.querySelector('#demo-email').value.trim();
        const notes = form.querySelector('#demo-notes')?.value.trim() || '';

        if (!location || !email) {
            showToast('Veuillez remplir tous les champs obligatoires.', 'error');
            return;
        }

        const data = {
            productId: '3d-map',
            productName: 'Map 3D de Lieu',
            email,
            details: { location, notes }
        };

        saveDemoRequest(data);
        await sendDemoEmail(data);

        showToast('🗺️ Demande de démo envoyée ! Nous vous recontacterons par email.', 'success', 5000);
        form.reset();
        addToTunnel(email, 'demo_request', `Demande de démo Map 3D: "${location}"`);
    });
}

// Handle GPX Map demo form
export function initGpxDemo() {
    const form = document.getElementById('demo-form-gpx');
    if (!form) return;

    const dropZone = form.querySelector('.drop-zone');
    const fileInput = form.querySelector('#demo-gpx-file');
    let selectedFile = null;

    if (dropZone && fileInput) {
        // Click to browse
        dropZone.addEventListener('click', () => fileInput.click());

        // Drag events
        ['dragenter', 'dragover'].forEach(event => {
            dropZone.addEventListener(event, (e) => {
                e.preventDefault();
                dropZone.classList.add('dragover');
            });
        });

        ['dragleave', 'drop'].forEach(event => {
            dropZone.addEventListener(event, (e) => {
                e.preventDefault();
                dropZone.classList.remove('dragover');
            });
        });

        dropZone.addEventListener('drop', (e) => {
            const file = e.dataTransfer.files[0];
            handleFile(file);
        });

        fileInput.addEventListener('change', (e) => {
            handleFile(e.target.files[0]);
        });

        function handleFile(file) {
            if (!file) return;
            if (!file.name.toLowerCase().endsWith('.gpx')) {
                showToast('Veuillez sélectionner un fichier .gpx', 'error');
                return;
            }
            selectedFile = file;
            const dropText = dropZone.querySelector('.drop-text');
            if (dropText) {
                dropText.innerHTML = `<span class="file-selected">📎 ${file.name}</span>`;
            }
            showToast(`Fichier "${file.name}" sélectionné`, 'success');
        }
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = form.querySelector('#demo-email').value.trim();

        if (!selectedFile || !email) {
            showToast('Veuillez fournir un fichier GPX et votre email.', 'error');
            return;
        }

        // Read file content
        const reader = new FileReader();
        reader.onload = async (event) => {
            const data = {
                productId: 'gpx-map',
                productName: 'Map 3D depuis GPX',
                email,
                details: {
                    fileName: selectedFile.name,
                    fileSize: selectedFile.size,
                    fileContent: event.target.result.substring(0, 5000) // First 5000 chars
                }
            };

            saveDemoRequest(data);
            await sendDemoEmail(data);

            showToast('📍 Demande de démo envoyée ! Nous vous recontacterons par email.', 'success', 5000);
            form.reset();
            selectedFile = null;
            const dropText = dropZone?.querySelector('.drop-text');
            if (dropText) {
                dropText.textContent = 'Glissez votre fichier GPX ici ou cliquez pour parcourir';
            }
            addToTunnel(email, 'demo_request', `Demande de démo GPX: "${selectedFile?.name}"`);
        };
        reader.readAsText(selectedFile);
    });
}

// Conversation tunnel
function addToTunnel(email, eventType, description) {
    const TUNNEL_KEY = 'obj3d_admin_tunnel';
    try {
        const tunnel = JSON.parse(localStorage.getItem(TUNNEL_KEY)) || [];
        tunnel.push({
            id: Date.now(),
            email,
            type: eventType,
            description,
            date: new Date().toISOString()
        });
        localStorage.setItem(TUNNEL_KEY, JSON.stringify(tunnel));
    } catch {
        // ignore
    }
}

export { addToTunnel };
