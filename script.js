const helix = document.getElementById('helix');
for (let i = 0; i < 22; i++) {
  const rung = document.createElement('span');
  rung.style.top = `${i * 19}px`;
  rung.style.animationDelay = `${i * -0.13}s`;
  helix.appendChild(rung);
}

const card = document.getElementById('identityCard');
const readerText = document.getElementById('readerText');
const scanStatus = document.getElementById('scanStatus');
const list = document.getElementById('identityList');
const modal = document.getElementById('identityModal');
let identities = [
  { name: 'Ananya Nair', grade: 'Grade 12', section: 'B', id: 'BP-24-0719-A7C' },
  { name: 'Aarav Mehta', grade: 'Grade 11', section: 'A', id: 'BP-24-0543-J2B' },
  { name: 'Diya Shah', grade: 'Grade 12', section: 'C', id: 'BP-24-0308-K9D' }
];
let selected = identities[0];

const initials = name => name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase();
const time = () => new Date().toLocaleTimeString('en-GB', { hour12: false });
const makeQr = person => {
  const target = document.getElementById('scanQr');
  target.innerHTML = '';
  new QRCode(target, { text: `BIOPASS|${person.id}|${person.name}`, width: 116, height: 116, colorDark: '#102e31', colorLight: '#eefad9', correctLevel: QRCode.CorrectLevel.H });
};
const render = () => {
  document.getElementById('identityCount').textContent = `${identities.length} ACTIVE`;
  if (selected) makeQr(selected); else document.getElementById('scanQr').innerHTML = '';
  list.innerHTML = identities.map(person => `<article class="identity-row ${selected && person.id === selected.id ? 'selected' : ''}" data-id="${person.id}"><div class="list-avatar">${initials(person.name)}</div><div><strong>${person.name}</strong><span>${person.grade} · ${person.section} · ${person.id.slice(0, 10)}</span></div><button class="show-qr" title="Show QR pass">QR</button><button class="delete-id" title="Delete identity">×</button></article>`).join('') || '<p class="registry-empty">No identities yet. Add one to create a QR pass.</p>';
};
const selectIdentity = person => { selected = person; card.classList.remove('verified'); readerText.textContent = `QR PASS READY — ${person.name.toUpperCase()}`; render(); };
const verify = () => {
  if (!selected) return;
  readerText.textContent = 'READING IDENTITY SIGNATURE...';
  scanStatus.textContent = 'SEQUENCING...';
  setTimeout(() => {
    card.classList.add('verified');
    const access = document.querySelector('.access');
    access.classList.remove('rejected');
    access.innerHTML = '<span>✓</span> ENTRY GRANTED <small>' + time() + '</small>';
    document.getElementById('resultAvatar').textContent = initials(selected.name);
    document.getElementById('resultName').textContent = selected.name;
    document.getElementById('resultMeta').textContent = `${selected.grade} · Section ${selected.section}`;
    document.getElementById('resultId').textContent = selected.id;
    document.getElementById('resultTime').textContent = time();
    readerText.textContent = 'SIGNATURE MATCHED — ACCESS APPROVED';
    scanStatus.textContent = 'IDENTITY VERIFIED';
    document.getElementById('log').insertAdjacentHTML('afterbegin', `<div><b class="green"></b><span>${selected.name}</span><code>${selected.id.slice(0, 10)}</code><em>ENTRY · NOW</em></div>`);
  }, 850);
};
list.addEventListener('click', event => {
  const row = event.target.closest('.identity-row'); if (!row) return;
  const person = identities.find(item => item.id === row.dataset.id);
  if (event.target.closest('.delete-id')) { identities = identities.filter(item => item.id !== person.id); selected = identities[0] || null; if (!selected) readerText.textContent = 'NO ACTIVE IDENTITIES IN REGISTRY'; render(); return; }
  selectIdentity(person);
});
document.getElementById('verifyBtn').addEventListener('click', verify);
document.getElementById('scanBtn').addEventListener('click', () => { document.getElementById('dashboard').scrollIntoView({behavior:'smooth'}); setTimeout(verify, 650); });
document.getElementById('addIdentityBtn').addEventListener('click', () => { modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.getElementById('studentName').focus(); });
document.getElementById('closeModal').addEventListener('click', () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); });
modal.addEventListener('click', event => { if (event.target === modal) document.getElementById('closeModal').click(); });
document.getElementById('identityForm').addEventListener('submit', event => { event.preventDefault(); const id = `BP-26-${String(Math.floor(1000 + Math.random() * 8999))}-X${Math.floor(Math.random() * 9)}`; const person = { name: document.getElementById('studentName').value.trim(), grade: document.getElementById('studentGrade').value.trim(), section: document.getElementById('studentSection').value.trim(), id }; identities.push(person); selected = person; render(); event.target.reset(); document.getElementById('closeModal').click(); readerText.textContent = 'NEW BIOPASS QR GENERATED'; });
render();
setInterval(() => document.getElementById('dashTime').textContent = new Date().toLocaleTimeString('en-GB', {hour12:false}), 1000);

// Real QR demonstration: camera scanning with an image-upload fallback.
const scanPanel = document.querySelector('.scanner');
const realScanControls = document.createElement('div');
realScanControls.className = 'scan-actions';
realScanControls.innerHTML = '<button id="cameraBtn" class="camera-btn">⌁ Scan with camera</button><label class="upload-btn">↑ Upload QR<input id="qrUpload" type="file" accept="image/*" /></label>';
document.getElementById('verifyBtn').before(realScanControls);
const realScanner = document.createElement('div');
realScanner.className = 'modal';
realScanner.id = 'cameraModal';
realScanner.innerHTML = '<div class="modal-card camera-card"><button class="modal-close" id="closeCamera">×</button><div class="eyebrow"><i></i> Live QR reader</div><h3>Hold a BioPass QR<br>inside the frame</h3><div class="camera-view"><video id="cameraVideo" playsinline></video><div class="camera-frame"></div></div><p id="cameraMessage">Requesting camera access…</p></div>';
document.body.appendChild(realScanner);
let cameraStream, scanTimer;
const cameraVideo = document.getElementById('cameraVideo');
const scanPayload = payload => {
  const cleanPayload = decodeURIComponent(String(payload)).replace(/\s/g, '').toUpperCase();
  const scannedId = (cleanPayload.match(/BP-\d{2}-\d{4}-[A-Z0-9]+/) || [])[0];
  const person = identities.find(item => item.id === scannedId || cleanPayload.includes(item.id));
  if (person) { selectIdentity(person); verify(); return; }
  card.classList.add('verified');
  document.getElementById('resultAvatar').textContent = '×';
  document.getElementById('resultName').textContent = 'Access denied';
  document.getElementById('resultMeta').textContent = 'QR identity not found in registry';
  document.getElementById('resultId').textContent = 'UNRECOGNISED SIGNATURE';
  document.querySelector('.access').innerHTML = '<span>×</span> ENTRY REJECTED <small>' + new Date().toLocaleTimeString('en-GB', {hour12:false}) + '</small>';
  document.querySelector('.access').classList.add('rejected');
  readerText.textContent = 'NO REFERENCE MATCH — ACCESS DENIED';
  scanStatus.textContent = 'UNMATCHED SIGNATURE';
  document.getElementById('log').insertAdjacentHTML('afterbegin', '<div><b class="red"></b><span>Unknown QR code</span><code>UNRECOGNISED</code><em>REJECTED · NOW</em></div>');
};
const stopCamera = () => { clearInterval(scanTimer); if (cameraStream) cameraStream.getTracks().forEach(track => track.stop()); cameraStream = null; realScanner.classList.remove('open'); };
const readCamera = () => { if (!cameraVideo.videoWidth) return; const canvas = document.createElement('canvas'); canvas.width = cameraVideo.videoWidth; canvas.height = cameraVideo.videoHeight; const context = canvas.getContext('2d'); context.drawImage(cameraVideo, 0, 0); const image = context.getImageData(0, 0, canvas.width, canvas.height); const result = jsQR(image.data, image.width, image.height); if (result) { stopCamera(); scanPayload(result.data); } };
document.getElementById('cameraBtn').addEventListener('click', async () => { realScanner.classList.add('open'); try { cameraStream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}); cameraVideo.srcObject = cameraStream; await cameraVideo.play(); document.getElementById('cameraMessage').textContent = 'Scanning for a BioPass QR code…'; scanTimer = setInterval(readCamera, 250); } catch { document.getElementById('cameraMessage').textContent = 'Camera unavailable. Upload a QR image to demonstrate scanning.'; } });
document.getElementById('closeCamera').addEventListener('click', stopCamera);
document.getElementById('qrUpload').addEventListener('change', event => { const file = event.target.files[0]; if (!file) return; const image = new Image(); image.onload = () => { const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height; const context = canvas.getContext('2d'); context.drawImage(image,0,0); const pixels = context.getImageData(0,0,canvas.width,canvas.height); const result = jsQR(pixels.data,pixels.width,pixels.height); scanPayload(result ? result.data : 'INVALID'); URL.revokeObjectURL(image.src); }; image.src = URL.createObjectURL(file); event.target.value = ''; });
