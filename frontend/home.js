const API = 'http://localhost:5000/api';
const enterBtn = document.getElementById('enterGardenBtn');
const openLogin = document.getElementById('openLoginBtn');
const authModal = document.getElementById('authModal');
const authToggle = document.getElementById('authToggle');
const authSubmit = document.getElementById('authSubmit');
const closeAuth = document.getElementById('closeAuth');
const authTitle = document.getElementById('authTitle');
const authName = document.getElementById('authName');
const authEmail = document.getElementById('authEmail');
const authPassword = document.getElementById('authPassword');

const profileBox = document.getElementById('profileBox');
const welcomeName = document.getElementById('welcomeName');
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const logoutBtn = document.getElementById('logoutBtn');

let isRegister = false;

function token() { return localStorage.getItem('giardino_token'); }
function setToken(t) { if(t) localStorage.setItem('giardino_token', t); else localStorage.removeItem('giardino_token'); }

function showProfile(user){
  welcomeName.textContent = user?.name || 'Guest';
  if(user){
    profileBox.classList.remove('hidden');
    profileName.textContent = user.name;
    profileEmail.textContent = user.email;
  } else {
    profileBox.classList.add('hidden');
  }
}

async function fetchProfile(){
  const t = token();
  if(!t) { showProfile(null); return; }
  // profile endpoint could be /api/auth/profile or decode token:
  // For simplicity decode JWT payload (not secure) or just store user on login
  const userStr = localStorage.getItem('giardino_user');
  if(userStr) showProfile(JSON.parse(userStr));
  else showProfile(null);
}

enterBtn.addEventListener('click', () => window.location.href = 'garden.html');

openLogin.addEventListener('click', () => {
  authModal.classList.remove('hidden');
});

closeAuth.addEventListener('click', () => authModal.classList.add('hidden'));

authToggle.addEventListener('click', () => {
  isRegister = !isRegister;
  authTitle.textContent = isRegister ? 'Register' : 'Login';
  authName.style.display = isRegister ? 'block' : 'none';
  authToggle.textContent = isRegister ? 'Switch to Login' : 'Switch to Register';
});

authSubmit.addEventListener('click', async () => {
  const email = authEmail.value.trim();
  const password = authPassword.value;
  const name = authName.value.trim();

  const path = isRegister ? '/auth/register' : '/auth/login';
  const body = isRegister ? { name, email, password } : { email, password };

  const res = await fetch(API + path, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if(res.ok) {
    setToken(data.token);
    localStorage.setItem('giardino_user', JSON.stringify(data.user));
    await fetchProfile();
    authModal.classList.add('hidden');
  } else {
    alert(data.error || 'Auth failed');
  }
});

logoutBtn.addEventListener('click', () => { setToken(null); localStorage.removeItem('giardino_user'); fetchProfile(); });

fetchProfile();
