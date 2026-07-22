const STORAGE_KEY = 'guestRegistrations';
const ADMIN_PASSWORD = '050926301212';

const guestForm = document.getElementById('guestForm');
const message = document.getElementById('message');
const adminButton = document.getElementById('adminButton');
const adminPanel = document.getElementById('adminPanel');
const totalPeople = document.getElementById('totalPeople');
const totalRegistrations = document.getElementById('totalRegistrations');
const registrationsTable = document.getElementById('registrationsTable');
const familyNamesField = document.getElementById('familyNames');
const hasFamilyRadios = document.querySelectorAll('input[name="hasFamily"]');
const familyOptionCards = document.querySelectorAll('.option-card');
const menuTabs = document.querySelectorAll('.menu-tab');
const topNavLinks = document.querySelectorAll('.top-nav-link');
const summaryPanel = document.getElementById('summaryPanel');
const namesPanel = document.getElementById('namesPanel');

function getRegistrations() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveRegistrations(registrations) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(registrations));
}

function updateFamilyNamesStatus() {
  const hasFamily = document.querySelector('input[name="hasFamily"]:checked')?.value;
  familyNamesField.disabled = hasFamily !== 'sim';

  familyOptionCards.forEach((card) => {
    const input = card.querySelector('input');
    card.classList.toggle('selected', input.checked);
  });

  if (hasFamily !== 'sim') {
    familyNamesField.value = '';
  }
}

function renderAdminPanel() {
  const registrations = getRegistrations();
  const total = registrations.reduce((sum, item) => {
    const relatives = item.familyNames
      ? item.familyNames.split(/\n|,|;/).map((name) => name.trim()).filter(Boolean).length
      : 0;
    return sum + 1 + relatives;
  }, 0);

  totalPeople.textContent = total;
  totalRegistrations.textContent = registrations.length;

  registrationsTable.innerHTML = '';

  if (!registrations.length) {
    registrationsTable.innerHTML = '<tr><td colspan="3">Nenhum cadastro encontrado.</td></tr>';
    return;
  }

  registrations.forEach((item) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.name}</td>
      <td>${item.phone}</td>
      <td>${item.familyNames || 'Nenhum'}</td>
    `;
    registrationsTable.appendChild(row);
  });
}

function switchAdminPanel(panelId) {
  if (!summaryPanel || !namesPanel) {
    return;
  }

  menuTabs.forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.panel === panelId);
  });

  summaryPanel.classList.toggle('hidden', panelId !== 'summaryPanel');
  namesPanel.classList.toggle('hidden', panelId !== 'namesPanel');
}

guestForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const formData = new FormData(guestForm);
  const name = formData.get('name').toString().trim();
  const phone = formData.get('phone').toString().trim();
  const hasFamily = formData.get('hasFamily').toString();
  const familyNames = familyNamesField.value.trim();

  if (!name || !phone || !hasFamily) {
    message.textContent = 'Preencha todos os campos obrigatórios.';
    message.style.color = '#9b2c2c';
    return;
  }

  const registrations = getRegistrations();
  registrations.push({
    name,
    phone,
    hasFamily,
    familyNames: hasFamily === 'sim' ? familyNames : ''
  });

  saveRegistrations(registrations);
  renderAdminPanel();

  message.textContent = 'Cadastro salvo com sucesso!';
  message.style.color = '#1f7a4f';
  guestForm.reset();
  familyNamesField.disabled = true;
  updateFamilyNamesStatus();
});

adminButton.addEventListener('click', () => {
  const password = prompt('Digite a senha administrativa para visualizar os cadastros:');

  if (password === ADMIN_PASSWORD) {
    if (adminPanel) {
      adminPanel.classList.remove('hidden');
    }
    renderAdminPanel();
    switchAdminPanel('summaryPanel');
  } else if (password !== null) {
    alert('Senha incorreta.');
  }
});

menuTabs.forEach((tab) => {
  tab.addEventListener('click', () => switchAdminPanel(tab.dataset.panel));
});

topNavLinks.forEach((link) => {
  link.addEventListener('click', () => {
    const target = document.getElementById(link.dataset.target);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

hasFamilyRadios.forEach((radio) => radio.addEventListener('change', updateFamilyNamesStatus));

familyNamesField.disabled = true;
updateFamilyNamesStatus();
renderAdminPanel();
