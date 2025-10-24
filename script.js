// script.js
document.addEventListener('DOMContentLoaded', () => {
    // Elementos del DOM
    const scheduleContainer = document.getElementById('schedule-container');
    const addButton = document.querySelector('.fab');
    const loginModal = document.getElementById('login-modal');
    const loginForm = document.getElementById('login-form');
    const cancelLoginBtn = document.getElementById('cancel-login');
    const sidebarUserInfo = document.getElementById('sidebar-user-info');
    const sidebar = document.getElementById('sidebar');
    const userAvatar = document.getElementById('user-avatar');
    const sidebarMenuContent = document.getElementById('sidebar-menu-content');
    const menuToggleBtn = document.getElementById('menu-toggle-btn');
    const sidebarFormContent = document.getElementById('sidebar-form-content');
    const userMenuButton = document.getElementById('user-menu-button');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    const editProgramModal = document.getElementById('edit-program-modal');
    const editProgramForm = document.getElementById('edit-program-form');
    const userDropdownMenu = document.getElementById('user-dropdown-menu');
    const logoutBtn = document.getElementById('logout-btn');
    const showCreationFormBtn = document.getElementById('show-creation-form-btn');
    const homeBtn = document.getElementById('home-btn');
    const backToMenuBtn = document.getElementById('back-to-menu-btn');
    const programForm = document.getElementById('program-form');
    const programDateInput = document.getElementById('program-date');
    const assignmentsFieldsContainer = document.getElementById('assignments-fields');
    const addAssignmentFieldBtn = document.getElementById('add-assignment-field-btn');
    const menuIcon = menuToggleBtn.querySelector('.material-icons');
    const userMenuIcon = document.getElementById('user-menu-icon');
    const cancelEditProgramBtn = document.getElementById('cancel-edit-program');
    const manageMembersBtn = document.getElementById('manage-members-btn');
    const showStatsBtn = document.getElementById('show-stats-btn');
    const eventsBtn = document.getElementById('events-btn');
    const dniInput = document.getElementById('dni-input');
    const supportBtn = document.getElementById('support-btn');
    const supportModal = document.getElementById('support-modal');
    const closeSupportModalBtn = document.getElementById('close-support-modal');
    const searchInput = document.getElementById('search-input');
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeSettingsModalBtn = document.getElementById('close-settings-modal');
    const darkModeSwitch = document.getElementById('dark-mode-switch');
    const editProfileBtn = document.getElementById('edit-profile-btn');
    const editProfileModal = document.getElementById('edit-profile-modal');
    const cancelEditProfileBtn = document.getElementById('cancel-edit-profile');
    const avatarFileInput = document.getElementById('avatar-file-input');
    const avatarPreview = document.getElementById('profile-avatar-preview');
    const saveAvatarBtn = document.getElementById('save-avatar-btn');
    const shareBtn = document.getElementById('export-pdf-btn');
    const clearDataBtn = document.getElementById('clear-data-btn');

    // --- Lógica de Autenticación y Datos ---

    let schedules = JSON.parse(localStorage.getItem('schedules')) || [];

    let usersData = JSON.parse(localStorage.getItem('usersData')) || {
        "96241884": { name: "Fabio Garcia", avatar: `https://i.pravatar.cc/40?u=96241884` },
        "12345678": { name: "Usuario de Prueba", avatar: `https://i.pravatar.cc/40?u=12345678` }
    };

    function saveUsersData() {
        localStorage.setItem('usersData', JSON.stringify(usersData));
    }


    let programasData = JSON.parse(localStorage.getItem('programasData')) || {
        "1-7 DE SEPTIEMBRE|PROVERBIOS 29": {
            fechaTexto: "1-7 DE SEPTIEMBRE",
            temaBiblico: "PROVERBIOS 29",
            congregacion: "OESTE LIBERTAD",
            presidente: "",
            oracionInicial: "",
            cancionInicial: "29",
            cancionIntermedia: "159",
            cancionFinal: "31",
            conductor: "Ariel Pascual",
            lector: "Fabio Garcia",
            oracionFinal: "",
            tesoros: [
                { nombre: "Rechace las costumbres y tradiciones antibíblicas", tiempo: "10 mins.", participante: "Juan Mendez", auditorio: "Auditorio principal" },
                { nombre: "Busquemos perlas escondidas", tiempo: "10 mins.", participante: "Lucas Calderon", auditorio: "" },
                { nombre: "Lectura de la Biblia", tiempo: "4-mins.", participante: "Guillermo Pascual", auditorio: "Auditorio principal" }
            ],
            seamos: [
                { tipo: "Empiece conversaciones", estudiante: "Vanina Zerraga", ayudante: "Viviana Thisler" },
                { tipo: "Empiece conversaciones", estudiante: "Yesica Silva", ayudante: "Paola Mendez" },
                { tipo: "Empiece conversaciones", estudiante: "Mauricia Bravo", ayudante: "Bianca Valdez" },
            ],
            vida: [
                { nombre: "Necesidades de la congregacion", tiempo: "15 mins.", participante: "" },
                { nombre: "Estudio bíblico de la congregación", tiempo: "30 mins.", participante: "" },
            ]
        },
        "8-14 DE SEPTIEMBRE|PROVERBIOS 30": {
            fechaTexto: "8-14 DE SEPTIEMBRE",
            temaBiblico: "PROVERBIOS 30",
            congregacion: "OESTE LIBERTAD",
            presidente: "Pablo Papaleo",
            oracionInicial: "",
            cancionInicial: "136",
            cancionIntermedia: "80",
            cancionFinal: "128",
            conductor: "Franco Palermo",
            lector: "Jorgue Valdez",
            oracionFinal: "",
            tesoros: [
                { nombre: "dcdcdcdcdc", tiempo: "10 mins.", participante: "Nicolas Contreras", auditorio: "" },
                { nombre: "Busquemos perlas escondidas", tiempo: "10 mins.", participante: "David Lizarazu", auditorio: "" },
                { nombre: "Lectura de la Biblia", tiempo: "10 mins.", participante: "Tomas Marquez", auditorio: "" }
            ],
            seamos: [
                { tipo: "Empiece conversaciones", estudiante: "Nahiara Ruiz", ayudante: "Nancy Avalos" },
                { tipo: "Haga revisitas", estudiante: "Silvia Papaleo", ayudante: "Celsa Martinez" },
                { tipo: "Explique sus creencias", estudiante: "Fabio Garcia", ayudante: "" }
            ],
            vida: [
                { nombre: "No se deje engañar por la paz de imitación", tiempo: "15 mins.", participante: "Agustin Calderon" },
                { nombre: "Logros de la organización septiembre", tiempo: "15 mins.", participante: "Pablo Papaleo" },
                { nombre: "Estudio bíblico de la congregación", tiempo: "15 mins.", participante: "" }
            ]
        },
        "15-21 DE SEPTIEMBRE|PROVERBIOS 31": { fechaTexto: "15-21 DE SEPTIEMBRE", temaBiblico: "PROVERBIOS 31", tesoros: [], seamos: [], vida: [] },
        "22-28 DE SEPTIEMBRE|ECLESIASTÉS 1, 2": { fechaTexto: "22-28 DE SEPTIEMBRE", temaBiblico: "ECLESIASTÉS 1, 2", tesoros: [], seamos: [], vida: [] },
        "29 SEP - 5 OCT|ECLESIASTÉS 3, 4": { fechaTexto: "29 SEP - 5 OCT", temaBiblico: "ECLESIASTÉS 3, 4", tesoros: [], seamos: [], vida: [] },
        "6-12 DE OCTUBRE|ECLESIASTÉS 5, 6": { fechaTexto: "6-12 DE OCTUBRE", temaBiblico: "ECLESIASTÉS 5, 6", tesoros: [], seamos: [], vida: [] },
        "13-19 DE OCTUBRE|ECLESIASTÉS 7, 8": { fechaTexto: "13-19 DE OCTUBRE", temaBiblico: "ECLESIASTÉS 7, 8", tesoros: [], seamos: [], vida: [] },
        "20-26 DE OCTUBRE|ECLESIASTÉS 9, 10": { fechaTexto: "20-26 DE OCTUBRE", temaBiblico: "ECLESIASTÉS 9, 10", tesoros: [], seamos: [], vida: [] }
    };

    // Si no hay programas en localStorage, crea la lista inicial de 8 semanas
    if (localStorage.getItem('schedules') === null) {
        schedules = Object.keys(programasData).map((key, index) => {
            const day = (index * 7) + 1; // Simula fechas para ordenamiento
            return {
                date: `2025-09-${day < 10 ? '0' + day : day}`,
                key: key
            };
        });
        saveSchedules();
        saveProgramasData();
        saveUsersData(); // Guardar datos de usuario iniciales si no existen
    }

    function saveSchedules() {
        localStorage.setItem('schedules', JSON.stringify(schedules));
    }

    function saveProgramasData() {
        localStorage.setItem('programasData', JSON.stringify(programasData));
    }

    function updateUIForLoginState() {
        const loggedInDNI = sessionStorage.getItem('loggedInUserDNI');
        const loggedInUser = loggedInDNI ? usersData[loggedInDNI] : null;
        if (loggedInUser) {
            addButton.classList.remove('hidden');
            showCreationFormBtn.classList.remove('hidden');
            manageMembersBtn.style.display = ''; // Mostrar
            showStatsBtn.style.display = '';    // Mostrar
            editProfileBtn.style.display = '';
        } else {
            addButton.classList.add('hidden');
            showCreationFormBtn.classList.add('hidden');
            menuToggleBtn.classList.remove('hidden');
            manageMembersBtn.style.display = 'none'; // Ocultar
            showStatsBtn.style.display = 'none';    // Ocultar
            editProfileBtn.style.display = 'none';
            sidebar.classList.remove('active');
            userDropdownMenu.classList.add('hidden');
            document.body.classList.remove('sidebar-open', 'sidebar-collapsed');
        }
        sidebarUserInfo.textContent = loggedInUser ? loggedInUser.name : 'Iniciar Sesión';
        userAvatar.src = loggedInUser ? loggedInUser.avatar : `data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%236b7280'%3e%3cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3e%3c/svg%3e`;
        userMenuIcon.textContent = loggedInUser ? 'expand_less' : 'login';
        renderSchedules(); // Vuelve a renderizar para mostrar/ocultar botones de eliminar
    }

    function applyDarkMode(isDark) {
        if (isDark) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
        localStorage.setItem('darkMode', isDark);
    }

    // Función mejorada para generar PDF de alta calidad
    async function shareAsPdf() {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
            orientation: 'p',
            unit: 'mm',
            format: 'a4'
        });

        const programCards = document.querySelectorAll('#schedule-container .programa-container');
        const elementsToHide = document.querySelectorAll('#sidebar, .fab, #login-modal, #edit-program-modal, #settings-modal, #edit-profile-modal, #support-modal, #sidebar-overlay, .actions-dropdown');

        // Ocultar elementos de la UI que no deben aparecer en el PDF
        elementsToHide.forEach(el => el.classList.add('print-hidden'));

        try {
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const margin = 10;
            const contentWidth = pdfWidth - (margin * 2);
            const halfPageHeight = pdfHeight / 2;

            // Procesar las tarjetas de dos en dos
            for (let i = 0; i < programCards.length; i += 2) {
                if (i > 0) {
                    pdf.addPage();
                }

                // --- Procesar la primera tarjeta (superior) ---
                const card1 = programCards[i];
                const canvas1 = await html2canvas(card1, {
                    scale: 3, // Alta resolución
                    useCORS: true,
                    backgroundColor: document.body.classList.contains('dark-mode') ? '#121212' : '#f0f2f5'
                });
                const imgData1 = canvas1.toDataURL('image/png');
                const ratio1 = canvas1.width / canvas1.height;
                const contentHeight1 = contentWidth / ratio1;
                const y1 = (halfPageHeight - contentHeight1) / 2 + margin / 2; // Centrar en la mitad superior

                pdf.addImage(imgData1, 'PNG', margin, y1, contentWidth, contentHeight1, undefined, 'FAST');

                // --- Procesar la segunda tarjeta (inferior), si existe ---
                if (i + 1 < programCards.length) {
                    const card2 = programCards[i + 1];
                    const canvas2 = await html2canvas(card2, {
                        scale: 3,
                        useCORS: true,
                        backgroundColor: document.body.classList.contains('dark-mode') ? '#121212' : '#f0f2f5'
                    });
                    const imgData2 = canvas2.toDataURL('image/png');
                    const ratio2 = canvas2.width / canvas2.height;
                    const contentHeight2 = contentWidth / ratio2;
                    const y2 = halfPageHeight + (halfPageHeight - contentHeight2) / 2 - margin / 2; // Centrar en la mitad inferior

                    pdf.addImage(imgData2, 'PNG', margin, y2, contentWidth, contentHeight2, undefined, 'FAST');
                }
            }

            pdf.save('Programa_Reuniones.pdf');

        } catch (error) {
            console.error("Error al generar el PDF:", error);
            // Usar un mensaje más amigable en caso de error
            const friendlyMessage = "Hubo un problema al generar el PDF. " +
                "Esto puede ocurrir si hay muchas imágenes o el contenido es muy complejo. " +
                "Intenta de nuevo o contacta a soporte si el problema persiste.";
            alert(friendlyMessage);
        } finally {
            // Volver a mostrar los elementos ocultos
            elementsToHide.forEach(el => el.classList.remove('print-hidden'));
        }
    }

    // Cargar preferencia de modo oscuro al iniciar
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    if (savedDarkMode) {
        darkModeSwitch.checked = true;
        applyDarkMode(true);
    }
    // --- Renderizado de Vistas ---

    function renderSchedules() {
        scheduleContainer.innerHTML = '';
        if (schedules.length === 0) {
            scheduleContainer.innerHTML = '<p style="text-align:center;">No hay programas. ¡Agrega uno nuevo!</p>';
            return;
        }
        schedules.sort((a, b) => new Date(a.date) - new Date(b.date));
        schedules.forEach(schedule => {
            const detailedProgramData = programasData[schedule.key];
            if (detailedProgramData) {
                const card = document.createElement('div');
                card.className = 'programa-container';
                renderSingleProgram(detailedProgramData, card);
                scheduleContainer.appendChild(card);
            }
        });
    }

    function renderSingleProgram(data, container) {
        const programaDiv = container || document.getElementById('programa-impreso');
        // Si no hay datos, no renderizar nada.
        if (!data || !data.key) {
            programaDiv.innerHTML = '';
            return;
        }

        const isLoggedIn = !!sessionStorage.getItem('loggedInUserDNI');
        const actionsMenuHTML = isLoggedIn && data.key ? `
            <div class="actions-dropdown">
                <button class="actions-dropdown-toggle" data-key="${data.key}"><i class="material-icons">more_vert</i></button>
                <div class="actions-dropdown-menu hidden">
                    <a href="#" class="actions-dropdown-item edit-program-from-card" data-key="${data.key}">Editar</a>
                    <a href="#" class="actions-dropdown-item delete-program-card-btn" data-key="${data.key}">Eliminar</a>
                </div>
            </div>
        ` : '';

        // Si está marcado como asamblea, muestra un aviso especial con el menú
        if (data.isAssembly) {
            programaDiv.innerHTML = `
                <div class="assembly-notice">
                    ${actionsMenuHTML}
                    Esta semana no hay reunión por asamblea
                </div>`;
            return;
        }

        const renderActividad = (act, index) => `
            <div class="actividad">
                <div class="actividad-detalle">
                    <span class="actividad-nombre">${index + 1}. ${act.nombre}</span> <span class="actividad-tiempo">(${act.tiempo})</span>
                    ${act.auditorio ? `<span style="font-style: italic;">(${act.auditorio})</span>` : ''}
                </div>
                <div class="actividad-participantes">${act.participante || ''}</div>
            </div>
        `;
        const renderSeamos = (act, index) => `
            <div class="actividad">
                <div class="actividad-detalle">
                    <span class="actividad-nombre">${index + 4}. ${act.tipo}</span>
                    <div style="font-style: italic; font-size: 11px;">Estudiante/Ayudante:</div>
                </div>
                <div class="actividad-participantes">${act.estudiante}${act.ayudante ? `/${act.ayudante}` : ''}</div>
            </div>
        `;
        programaDiv.innerHTML = `
            <div class="header">
                <span style="float: left; font-weight: bold;">${data.congregacion || ''}</span>
                <span style="font-weight: bold;"></span>
                <h1>Programa para la reunión de entre semana</h1>
            </div>
            <div class="semana-programa">
                <div class="semana-titulo">
                    <div class="fecha">${data.fechaTexto || 'Semana'} | ${data.temaBiblico || 'Tema'}</div>
                    ${actionsMenuHTML}
                </div>
                <div class="meta-info">
                    <div class="meta-info-item">• Canción <span>${data.cancionInicial || ''}</span> • Palabras de introducción <span>(1 min.)</span></div>
                    <div class="meta-info-item">Oración: <span>${data.oracionInicial || ''}</span></div>
                </div>
                <div class="parte-titulo seccion-tesoros">TESOROS DE LA BIBLIA</div>
                ${(data.tesoros || []).map(renderActividad).join('')}
                <div class="parte-titulo seccion-seamos">SEAMOS MEJORES MAESTROS</div>
                ${(data.seamos || []).map(renderSeamos).join('')}
                <div class="parte-titulo seccion-vida">NUESTRA VIDA CRISTIANA</div>
                <div class="meta-info"><div class="meta-info-item">• Canción <span>${data.cancionIntermedia || ''}</span></div></div>
                ${(data.vida || []).filter(act => !act.nombre.toLowerCase().includes("estudio bíblico")).map((act, index) => {
                    const num = index + (data.seamos?.length || 0) + 4; // Numera las partes de Vida Cristiana
                    return `<div class="actividad"><div class="actividad-detalle"><span class="actividad-nombre">${num}. ${act.nombre}</span> <span class="actividad-tiempo">(${act.tiempo})</span></div><div class="actividad-participantes">${act.participante || ''}</div></div>`;
                }).join('')}
                ${(() => {
                    const estudioBiblico = (data.vida || []).find(act => act.nombre.toLowerCase().includes("estudio bíblico"));
                    if (!estudioBiblico) return '';
                    const num = (data.vida || []).length - 1 + (data.seamos?.length || 0) + 4;
                    return `<div class="conclusions-section"><div class="conclusions-details"><div class="actividad"><div class="actividad-detalle"><span class="actividad-nombre">${num}. ${estudioBiblico.nombre}</span> <span class="actividad-tiempo">(${estudioBiblico.tiempo})</span> • Palabras de conclusión (3 mins.) • Canción <span>${data.cancionFinal || ''}</span></div></div></div><div class="conclusions-names"><div><strong>Conductor:</strong> ${data.conductor || ''}</div><div><strong>Lector:</strong> ${data.lector || ''}</div><div><strong>Oración:</strong> ${data.oracionFinal || ''}</div></div></div>`;
                })()}
            </div>
            <div style="text-align: right; font-size: 10px; margin-top: 20px;"></div>
        `;
    }

    function handleSearch() {
        const searchTerm = searchInput.value.toLowerCase();
        const allCards = scheduleContainer.querySelectorAll('.programa-container');

        allCards.forEach(card => {
            const programKey = card.querySelector('[data-key]')?.dataset.key;
            if (!programKey) return;

            const programData = programasData[programKey];
            if (!programData) return;

            // Crear una cadena de texto con todo el contenido del programa para buscar
            const searchableContent = [
                programData.fechaTexto,
                programData.temaBiblico,
                programData.presidente,
                programData.oracionInicial,
                programData.oracionFinal,
                programData.conductor,
                programData.lector,
                ...(programData.tesoros || []).map(a => [a.nombre, a.participante]),
                ...(programData.seamos || []).map(a => [a.tipo, a.estudiante, a.ayudante]),
                ...(programData.vida || []).map(a => [a.nombre, a.participante])
            ].flat().join(' ').toLowerCase();

            if (searchableContent.includes(searchTerm)) {
                card.style.display = '';
            } else {
                card.style.display = 'none';
            }
        });
    }

    // --- Lógica de Eventos y Tareas ---

    function showEventsView() {
        document.body.classList.add('editor-active'); // Reutilizar clase para la vista
        scheduleContainer.innerHTML = `
            <div class="events-container">
                <div class="controls">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver a la Lista</button>
                </div>
                <h2>Eventos y Tareas</h2>
                <form id="add-event-form">
                    <input type="text" id="new-event-desc" placeholder="Descripción del evento o tarea" required>
                    <input type="date" id="new-event-date" required>
                    <button type="submit" class="nav-button">Añadir</button>
                </form>
                <h3>Próximos Eventos</h3>
                <ul id="event-list"></ul>
            </div>
        `;

        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
        document.getElementById('add-event-form').addEventListener('submit', addEvent);
        renderEvents();
    }

    function renderEvents() {
        const list = document.getElementById('event-list');
        if (!list) return;

        let events = JSON.parse(localStorage.getItem('programEvents')) || [];
        events.sort((a, b) => new Date(a.date) - new Date(b.date)); // Ordenar por fecha

        list.innerHTML = events.map((event, index) => {
            const eventDate = new Date(event.date + 'T00:00:00');
            const formattedDate = eventDate.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
            return `
                <li class="event-item">
                    <div>
                        <strong>${event.description}</strong>
                        <div style="font-size: 0.9em; color: #666;">${formattedDate}</div>
                    </div>
                    <button class="nav-button" data-index="${index}" style="background-color: #dc3545;">Eliminar</button>
                </li>
            `;
        }).join('');

        list.addEventListener('click', (e) => {
            if (e.target.tagName === 'BUTTON' && e.target.dataset.index) {
                const index = parseInt(e.target.dataset.index, 10);
                events.splice(index, 1);
                localStorage.setItem('programEvents', JSON.stringify(events));
                renderEvents();
            }
        });
    }

    function addEvent(e) {
        e.preventDefault();
        const descInput = document.getElementById('new-event-desc');
        const dateInput = document.getElementById('new-event-date');
        let events = JSON.parse(localStorage.getItem('programEvents')) || [];
        events.push({ description: descInput.value, date: dateInput.value });
        localStorage.setItem('programEvents', JSON.stringify(events));
        descInput.value = '';
        dateInput.value = '';
        renderEvents();
    }

    function showProgramEditor() {
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `
            <div class="programa-container">
                <div class="controls">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver a la Lista</button>
                    <hr>
                    <label for="fecha-selector">Semana:</label>
                    <select id="fecha-selector">
                        ${Object.keys(programasData).map(key => `<option value="${key}">${programasData[key].fechaTexto}</option>`).join('')}
                    </select>
                    <button id="open-edit-program-modal-btn" class="nav-button">Editar Programa</button>
                    <button id="delete-program-btn" class="cancel-btn" style="background-color: #dc3545; color: white;">Eliminar Programa</button>
                </div>
                <div id="programa-impreso"></div>
            </div>
        `;
        document.getElementById('open-edit-program-modal-btn').addEventListener('click', () => {
            openEditProgramModal(programasData[document.getElementById('fecha-selector').value]);
        });
        document.getElementById('delete-program-btn').addEventListener('click', deleteCurrentProgram);
        document.getElementById('fecha-selector').addEventListener('change', loadProgram);
        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
        loadProgram();
    }

    function showCardView() {
        document.body.classList.remove('editor-active');
        renderSchedules();
    }

    function showStatsView() {
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `
            <div class="stats-container">
                <div class="controls">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver a la Lista</button>
                </div>
                <h2>Estadísticas de Participación</h2>
                <div id="stats-list"></div>
            </div>
        `;
        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
        renderStats();
    }

    function renderStats() {
        const statsList = document.getElementById('stats-list');
        if (!statsList) return;
        const participationCount = {};
        Object.values(programasData).forEach(program => {
            const participants = [
                program.presidente,
                program.oracionInicial,
                ...(program.tesoros || []).map(a => a.participante),
                ...(program.seamos || []).map(a => [a.estudiante, a.ayudante]).flat(),
                ...(program.vida || []).map(a => a.participante),
                program.conductor,
                program.lector,
                program.oracionFinal
            ];
            participants.flat().forEach(name => {
                if (name && name.trim() !== '') {
                    const cleanName = name.split('/')[0].trim();
                    if (cleanName) {
                        participationCount[cleanName] = (participationCount[cleanName] || 0) + 1;
                    }
                }
            });
        });
        const sortedStats = Object.entries(participationCount).sort(([, a], [, b]) => b - a);
        statsList.innerHTML = sortedStats.map(([name, count]) => `<div class="member-item stats-item"><span>${name}</span><strong>${count} participaciones</strong></div>`).join('');
    }

    // --- Lógica de Gestión de Integrantes ---

    const privilegesMap = {
        presidencia: 'Presidente',
        oracion_inicial: 'Oración Inicial',
        oracion_final: 'Oración Final',
        tesoros_discurso: 'Tesoros de la Biblia',
        busquemos_perlas: 'Busquemos Perlas',
        lectura_biblia: 'Lectura de la Biblia',
        seamos_conversacion: 'Empiece Conversación',
        seamos_revisita: 'Haga Revisita',
        seamos_discipulos: 'Haga Discípulos',
        seamos_discurso: 'Discurso',
        nvc_tema: 'Vida C: Tema...',
        necesidades: 'Vida C: Necesidades',
        logros_organizacion: 'Vida C: Logros',
        ebc_conductor: 'EBC: Conductor',
        ebc_lector: 'EBC: Lector'
    };

    function showMemberManager() {
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `
            <div class="member-manager-container">
                <div class="controls">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver a la Lista</button>
                </div>
                <h2>Gestionar Integrantes y Privilegios</h2>
                <form id="add-member-form">
                    <input type="text" id="new-member-name" placeholder="Nombre del integrante" required>
                    <fieldset id="privileges-fieldset">
                        <legend>Privilegios</legend>
                        <div class="privileges-grid">
                            ${Object.keys(privilegesMap).map(key => `
                                <label>
                                    <input type="checkbox" name="privilege" value="${key}">
                                    ${privilegesMap[key]}
                                </label>
                            `).join('')}
                        </div>
                    </fieldset>
                    <button type="submit" class="nav-button">Añadir</button>
                </form>
                <h3>Lista de Integrantes</h3>
                <div id="member-list"></div>
            </div>
        `;
        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
        document.getElementById('add-member-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const nameInput = document.getElementById('new-member-name');
            const name = nameInput.value.trim();
            const selectedPrivileges = Array.from(document.querySelectorAll('input[name="privilege"]:checked')).map(cb => cb.value);
            if (name) {
                let members = JSON.parse(localStorage.getItem('programMembers')) || [];
                if (!members.find(m => m.name === name)) {
                    members.push({ name, privileges: selectedPrivileges });
                    localStorage.setItem('programMembers', JSON.stringify(members));
                    renderMembers();
                }
                nameInput.value = '';
                document.querySelectorAll('input[name="privilege"]:checked').forEach(cb => cb.checked = false);
            }
        });
        renderMembers();
    }

    function renderMembers() {
        const container = document.getElementById('member-list');
        if (!container) return;
        let members = JSON.parse(localStorage.getItem('programMembers')) || [];
        container.innerHTML = '';
        members.forEach((member, index) => {
            const memberDiv = document.createElement('div');
            memberDiv.className = 'member-item';
            const privilegesText = member.privileges.map(p => privilegesMap[p] || p).join(', ') || 'Sin privilegios asignados';
            memberDiv.innerHTML = `
                <div>
                    <strong>${member.name}</strong>
                    <div style="font-size: 0.8em; color: #666;">${privilegesText}</div>
                </div>
                <button class="nav-button" data-index="${index}">Eliminar</button>
            `;
            container.appendChild(memberDiv);
        });
        container.addEventListener('click', (e) => {
            if (e.target.tagName === 'BUTTON' && e.target.dataset.index) {
                const index = parseInt(e.target.dataset.index, 10);
                members.splice(index, 1);
                localStorage.setItem('programMembers', JSON.stringify(members));
                renderMembers();
            }
        });
    }

    // --- Lógica de Asignación Automática ---

    function getAssignmentHelpers() {
        const members = JSON.parse(localStorage.getItem('programMembers')) || [];
        const assignmentHistory = JSON.parse(localStorage.getItem('assignmentHistory')) || {};
        const programDateText = document.getElementById('edit-fecha-texto').value;
        const dateMatch = programDateText.match(/(\d+)/);
        const day = dateMatch ? dateMatch[1] : '1';
        const currentProgramDate = new Date(`2025-09-${day}`);

        function getMemberFor(privilege, assignedInThisMeeting, excludeList = []) {
            // 1. Intenta encontrar un miembro que no haya sido asignado aún en esta reunión
            let eligibleMembers = members.filter(m =>
                m.privileges.includes(privilege) &&
                !assignedInThisMeeting.includes(m.name) &&
                !excludeList.includes(m.name)
            );

            // 2. Si no hay nadie "fresco", como último recurso, considera a todos los que tienen el privilegio.
            // Esto solo debería ocurrir si no hay suficientes personas para todas las partes.
            if (eligibleMembers.length === 0) { 
                eligibleMembers = members.filter(m =>
                    m.privileges.includes(privilege) &&
                    !excludeList.includes(m.name)
                );
            }
            if (eligibleMembers.length === 0) {
                return 'ASIGNAR';
            }
            eligibleMembers.sort((a, b) => {
                const lastA = (assignmentHistory[a.name] && assignmentHistory[a.name][privilege]) ? new Date(assignmentHistory[a.name][privilege]) : 0;
                const lastB = (assignmentHistory[b.name] && assignmentHistory[b.name][privilege]) ? new Date(assignmentHistory[b.name][privilege]) : 0;
                return lastA - lastB;
            });

            // Para mejorar la rotación, elige aleatoriamente entre los mejores candidatos (ej. los 2 primeros)
            const candidatePoolSize = Math.min(2, eligibleMembers.length);
            const randomIndex = Math.floor(Math.random() * candidatePoolSize);
            const chosenMember = eligibleMembers[randomIndex].name;
            
            if (!assignedInThisMeeting.includes(chosenMember)) {
                assignedInThisMeeting.push(chosenMember);
            }
            return chosenMember;
        }

        function assignHelper(mainParticipant, privilege, assignedInThisMeeting) {
            const potentialHelpers = members.filter(m =>
                m.privileges.includes(privilege) &&
                m.name !== mainParticipant &&
                !assignedInThisMeeting.includes(m.name)
            );
            if (potentialHelpers.length > 0) {
                const helper = potentialHelpers.sort(() => 0.5 - Math.random())[0].name;
                assignedInThisMeeting.push(helper);
                return `/${helper}`;
            }
            return '';
        }
        return { getMemberFor, assignHelper, members };
    }

    function autoAssign() {
        const { getMemberFor, assignHelper, members } = getAssignmentHelpers();
        if (members.length === 0) {
            alert('No hay integrantes en la lista. Añada integrantes en la sección "Gestionar Integrantes" antes de asignar.');
            return;
        }

        // Limpiar todas las asignaciones existentes antes de reasignar
        // Limpiar campos fijos de participantes
        document.getElementById('edit-presidente').value = '';
        document.getElementById('edit-oracion-inicial').value = '';
        document.getElementById('edit-oracion-final').value = '';

        // Limpiar campos dinámicos de participantes
        document.querySelectorAll('#edit-program-form .assignment-person-input').forEach(input => input.value = '');
        document.querySelectorAll('#edit-program-form .assignment-lector-input').forEach(input => input.value = '');

        const assignedInThisMeeting = []; // Se reinicia la lista de "ya asignados" cada vez que se presiona el botón
        const assignFixedPart = (elementId, privilege) => {
            const element = document.getElementById(elementId);
            if (element && !element.value) {
                element.value = getMemberFor(privilege, assignedInThisMeeting);
            }
        };
        assignFixedPart('edit-presidente', 'presidencia');
        assignFixedPart('edit-oracion-inicial', 'oracion_inicial');
        assignFixedPart('edit-oracion-final', 'oracion_final');
        document.querySelectorAll('#edit-tesoros-fields .assignment-input-group').forEach(group => {
            const title = group.querySelector('.assignment-title-input').value.toLowerCase();
            const personInput = group.querySelector('.assignment-person-input');
            if (!personInput.value) {
                if (title.includes('perlas')) personInput.value = getMemberFor('busquemos_perlas', assignedInThisMeeting);
                else if (title.includes('lectura')) personInput.value = getMemberFor('lectura_biblia', assignedInThisMeeting);
                else personInput.value = getMemberFor('tesoros_discurso', assignedInThisMeeting);
            }
        });
        document.querySelectorAll('#edit-seamos-fields .assignment-input-group').forEach(group => {
            const title = group.querySelector('.assignment-title-input').value.toLowerCase();
            const personInput = group.querySelector('.assignment-person-input');
            if (!personInput.value) {
                const privilege = title.includes('conversaci') ? 'seamos_conversacion' :
                    title.includes('revisita') ? 'seamos_revisita' :
                    title.includes('discípulo') ? 'seamos_discipulos' : 'seamos_discurso';
                const student = getMemberFor(privilege, assignedInThisMeeting, []);
                let fullAssignment = student;
                if (privilege !== 'seamos_discurso' && student !== 'ASIGNAR') {
                    fullAssignment += assignHelper(student, privilege, assignedInThisMeeting);
                }
                personInput.value = fullAssignment;
            }
        });
        document.querySelectorAll('#edit-vida-fields .assignment-input-group').forEach(group => {
            const title = group.querySelector('.assignment-title-input').value.toLowerCase();
            const personInput = group.querySelector('.assignment-person-input');
            if (title.includes('estudio bíblico')) {
                if (!personInput.value) {
                    personInput.value = getMemberFor('ebc_conductor', assignedInThisMeeting);
                }
                const lectorInput = group.querySelector('.assignment-lector-input');
                if (lectorInput && !lectorInput.value) {
                    lectorInput.value = getMemberFor('ebc_lector', assignedInThisMeeting);
                }
            } else if (!personInput.value) {
                if (title.includes('necesidades')) personInput.value = getMemberFor('necesidades', assignedInThisMeeting);
                else if (title.includes('logros')) personInput.value = getMemberFor('logros_organizacion', assignedInThisMeeting);
                else personInput.value = getMemberFor('nvc_tema', assignedInThisMeeting);
            }
        });
    }

    // --- Lógica del Modal de Edición ---

    function generateDatalists() {
        const members = JSON.parse(localStorage.getItem('programMembers')) || [];
        const datalistsContainer = document.getElementById('datalists-container');
        if (!datalistsContainer) return;
        datalistsContainer.innerHTML = '';
        for (const privilegeKey in privilegesMap) {
            const datalist = document.createElement('datalist');
            datalist.id = `${privilegeKey}-list`;
            const eligibleMembers = members.filter(m => m.privileges.includes(privilegeKey));
            eligibleMembers.forEach(member => {
                const option = document.createElement('option');
                option.value = member.name;
                datalist.appendChild(option);
            });
            datalistsContainer.appendChild(datalist);
        }
    }

    function ensureProgramKeys() {
        Object.keys(programasData).forEach(key => {
            if (!programasData[key].key) {
                programasData[key].key = key;
            }
        });
    }

    function openCreateProgramModal() {
        editProgramModal.classList.remove('hidden');
        editProgramForm.reset();
        const tesorosContainer = document.getElementById('edit-tesoros-fields');
        const seamosContainer = document.getElementById('edit-seamos-fields');
        const vidaContainer = document.getElementById('edit-vida-fields');
        tesorosContainer.innerHTML = '';
        seamosContainer.innerHTML = '';
        vidaContainer.innerHTML = '';
        generateDatalists();
        document.getElementById('edit-cancion-inicial').value = '29';
        document.getElementById('edit-oracion-inicial').value = '';
        document.getElementById('edit-cancion-intermedia').value = '159';
        document.getElementById('edit-cancion-final').value = '31';
        document.getElementById('edit-oracion-final').value = '';
        document.getElementById('edit-presidente').value = '';
        addDynamicField(tesorosContainer, 'Discurso (10 mins.)', '', 'tesoros_discurso');
        addDynamicField(tesorosContainer, 'Busquemos perlas escondidas (10 mins.)', '', 'busquemos_perlas', true);
        addDynamicField(tesorosContainer, 'Lectura de la Biblia (10 mins.)', '', 'lectura_biblia', true);
        editProgramModal.querySelector('h2').textContent = 'Crear Nuevo Programa';
        addDynamicField(seamosContainer, 'Empiece Conversación', '', 'seamos_conversacion');
        addDynamicField(seamosContainer, 'Haga Revisita', '', 'seamos_revisita');
        addDynamicField(seamosContainer, 'Haga Discípulos', '', 'seamos_discipulos');
        addDynamicField(vidaContainer, 'Necesidades de la congregacion (15 mins.)', '', 'necesidades');
        addDynamicField(vidaContainer, 'Estudio bíblico de la congregación (15 mins.)', '', 'ebc_conductor');
        delete editProgramForm.dataset.originalKey;
    }

    function openEditProgramModal(programData) {
        editProgramModal.classList.remove('hidden');
        const assemblySwitch = document.getElementById('assembly-switch');

        // Asegurarse de que programData no es nulo
        if (!programData) {
            alert("Error: No se pudieron cargar los datos del programa.");
            editProgramModal.classList.add('hidden');
            return;
        }

        assemblySwitch.checked = !!programData.isAssembly;
        updateAssemblyUI(assemblySwitch.checked);
        generateDatalists();
        document.getElementById('edit-fecha-texto').value = programData.fechaTexto;
        document.getElementById('edit-tema-biblico').value = programData.temaBiblico;
        document.getElementById('edit-presidente').value = programData.presidente;
        document.getElementById('edit-cancion-inicial').value = programData.cancionInicial;
        document.getElementById('edit-oracion-inicial').value = programData.oracionInicial;
        document.getElementById('edit-cancion-intermedia').value = programData.cancionIntermedia;
        document.getElementById('edit-cancion-final').value = programData.cancionFinal;
        document.getElementById('edit-oracion-final').value = programData.oracionFinal;
        editProgramModal.querySelector('h2').textContent = 'Editar Programa';
        const tesorosContainer = document.getElementById('edit-tesoros-fields');
        const seamosContainer = document.getElementById('edit-seamos-fields');
        const vidaContainer = document.getElementById('edit-vida-fields');
        tesorosContainer.innerHTML = '';
        seamosContainer.innerHTML = '';
        vidaContainer.innerHTML = '';
        if (programData.tesoros && programData.tesoros.length > 0) {
            programData.tesoros.forEach(a => {
                const title = a.nombre.toLowerCase();
                const isReadOnly = title.includes('perlas') || title.includes('lectura');
                let privilege = 'tesoros_discurso';
                if (title.includes('perlas')) privilege = 'busquemos_perlas';
                else if (title.includes('lectura')) privilege = 'lectura_biblia';
                addDynamicField(tesorosContainer, a.nombre, a.participante, privilege, isReadOnly);
            });
        } else {
            addDynamicField(tesorosContainer, 'Discurso (10 mins.)', '', 'tesoros_discurso');
            addDynamicField(tesorosContainer, 'Busquemos perlas escondidas (10 mins.)', '', 'busquemos_perlas', true);
            addDynamicField(tesorosContainer, 'Lectura de la Biblia (10 mins.)', '', 'lectura_biblia', true);
        }
        (programData.seamos || []).forEach(a => {
            const title = a.tipo.toLowerCase();
            const privilege = title.includes('conversaci') ? 'seamos_conversacion' :
                title.includes('revisita') ? 'seamos_revisita' :
                title.includes('discípulo') ? 'seamos_discipulos' : 'seamos_discurso';
            addDynamicField(seamosContainer, a.tipo, `${a.estudiante}${a.ayudante ? '/' + a.ayudante : ''}`, privilege);
        });
        (programData.vida || []).forEach(a => {
            const title = a.nombre.toLowerCase();
            if (title.includes('estudio bíblico')) {
                addDynamicField(vidaContainer, a.nombre, programData.conductor, 'ebc_conductor');
                const lectorInput = vidaContainer.querySelector('.assignment-lector-input');
                if (lectorInput) lectorInput.value = programData.lector || '';
            } else {
                const privilege = title.includes('necesidades') ? 'necesidades' : title.includes('logros') ? 'logros_organizacion' : 'nvc_tema';
                addDynamicField(vidaContainer, a.nombre, a.participante, privilege);
            }
        });
        editProgramForm.dataset.originalKey = programData.key; // Asegurarse de que la clave se guarda correctamente
    }

    function toggleAssemblyStatus() {
        const originalKey = editProgramForm.dataset.originalKey;
        const assemblySwitch = document.getElementById('assembly-switch');
        if (!originalKey || !programasData[originalKey]) return;

        programasData[originalKey].isAssembly = assemblySwitch.checked;

        updateAssemblyUI(assemblySwitch.checked);
        saveProgramasData();
        renderSchedules();
        editProgramModal.classList.add('hidden'); // Cierra el modal automáticamente
    }

    function updateAssemblyUI(isAssembly) {
        const form = document.getElementById('edit-program-form');
        form.classList.toggle('is-assembly', isAssembly);
    }

    function addDynamicField(container, title = '', person = '', privilege = '', isTitleReadOnly = false) {
        const assignmentGroup = document.createElement('div');
        assignmentGroup.className = 'assignment-input-group';
        if (privilege) {
            assignmentGroup.classList.add(`privilege-${privilege}`);
        }
        const listId = privilege ? `${privilege}-list` : '';
        const readonlyAttr = isTitleReadOnly ? 'readonly style="background-color: #f0f0f0; cursor: default;"' : '';
        if (title.toLowerCase().includes('estudio bíblico')) {
            assignmentGroup.innerHTML = `
                <input type="text" class="assignment-title-input" value="${title}" readonly style="background-color: #f0f0f0; cursor: default;" required>
                <input type="text" class="assignment-person-input" placeholder="Conductor" value="${person}" list="ebc_conductor-list" required>
                <input type="text" class="assignment-lector-input" placeholder="Lector" value="" list="ebc_lector-list" required>
                <button type="button" class="remove-assignment-btn"><i class="material-icons">close</i></button>
            `;
        } else {
            assignmentGroup.innerHTML = `
                <input type="text" class="assignment-title-input" placeholder="Título de la asignación" value="${title}" ${readonlyAttr} required>
                <input type="text" class="assignment-person-input" placeholder="Participante(s)" value="${person}" list="${listId}" required>
                <button type="button" class="remove-assignment-btn"><i class="material-icons">close</i></button>
            `;
        }
        container.appendChild(assignmentGroup);
        assignmentGroup.querySelector('.remove-assignment-btn').addEventListener('click', (e) => {
            e.target.closest('.assignment-input-group').remove();
        });
    }

    function deleteCurrentProgram() {
        const selector = document.getElementById('fecha-selector');
        const selectedKey = selector.value;
        if (!selectedKey || !programasData[selectedKey]) {
            alert('No hay un programa seleccionado para eliminar.');
            return;
        }
        const programNameToDelete = programasData[selectedKey].fechaTexto;
        if (confirm(`¿Estás seguro de que quieres eliminar el programa para la semana "${programNameToDelete}"? Esta acción no se puede deshacer.`)) {
            delete programasData[selectedKey];
            saveProgramasData();
            const cardIndex = schedules.findIndex(s => s.key === selectedKey);
            if (cardIndex > -1) {
                schedules.splice(cardIndex, 1);
                saveSchedules();
            }
            alert('Programa eliminado con éxito.');
            showCardView();
        }
    }

    function loadProgram() {
        const selector = document.getElementById('fecha-selector');
        if (!selector) return;
        const selectedKey = selector.value;
        const program = programasData[selectedKey];
        if (program) {
            renderSingleProgram(program);
        } else {
            const printContainer = document.getElementById('programa-impreso');
            if (printContainer) {
                printContainer.innerHTML = "<p style='text-align: center;'>No se encontró el programa para la semana seleccionada.</p>";
            }
        }
    }

    function handleDeleteProgram(e) {
        const deleteButton = e.target.closest('.delete-program-card-btn');
        if (!deleteButton) return;

        e.preventDefault();
        const programKey = deleteButton.dataset.key;
        if (!programKey || !programasData[programKey]) return;

        const programNameToDelete = programasData[programKey].fechaTexto;
        if (confirm(`¿Estás seguro de que quieres eliminar el programa para la semana "${programNameToDelete}"? Esta acción no se puede deshacer.`)) {
            delete programasData[programKey];
            saveProgramasData();
            const cardIndex = schedules.findIndex(s => s.key === programKey);
            if (cardIndex > -1) {
                schedules.splice(cardIndex, 1);
                saveSchedules();
            }
            renderSchedules();
        }
    }

    function handleEditProgramFromCard(e) {
        const editButton = e.target.closest('.edit-program-from-card');
        if (!editButton) return;

        e.preventDefault();
        const programKey = editButton.dataset.key;
        openEditProgramModal(programasData[programKey]);
    }

    // --- Event Listeners ---

    document.addEventListener('click', (e) => {
        // Manejar la apertura/cierre de los menús desplegables
        const toggle = e.target.closest('.actions-dropdown-toggle');
        if (toggle) {
            e.preventDefault();
            const menu = toggle.nextElementSibling;
            const isHidden = menu.classList.contains('hidden');
            // Cerrar todos los demás menús
            document.querySelectorAll('.actions-dropdown-menu').forEach(m => m.classList.add('hidden'));
            // Abrir o cerrar el menú actual
            if (isHidden) menu.classList.remove('hidden');
        } else if (!e.target.closest('.actions-dropdown')) {
            // Si se hace clic fuera de cualquier menú, cerrarlos todos
            document.querySelectorAll('.actions-dropdown-menu').forEach(m => m.classList.add('hidden'));
        }
    });

    addButton.addEventListener('click', () => {
        if (!sidebar.classList.contains('active')) {
            sidebar.classList.add('active');
        }
        showCreationFormBtn.click();
    });

    // --- Lógica de Compartir ---
    shareBtn.addEventListener('click', shareAsPdf);

    scheduleContainer.addEventListener('click', handleDeleteProgram);
    scheduleContainer.addEventListener('click', handleEditProgramFromCard);

    cancelLoginBtn.addEventListener('click', () => {
        loginModal.classList.add('hidden');
    });

    menuToggleBtn.addEventListener('click', () => {
        if (!sidebar.classList.contains('active')) {
            sidebar.classList.add('active');
            document.body.classList.add('sidebar-open');
            sidebarOverlay.classList.remove('hidden');
            menuToggleBtn.classList.add('hidden');
        }
    });

    function closeSidebar() {
        sidebar.classList.remove('active');
        document.body.classList.remove('sidebar-open');
        sidebarOverlay.classList.add('hidden');
        userDropdownMenu.classList.add('hidden');
        menuToggleBtn.classList.remove('hidden');
    }

    editProgramModal.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-field-btn')) {
            const targetId = `edit-${e.target.dataset.target}-fields`;
            const container = document.getElementById(targetId);
            if (container) {
                addDynamicField(container, '', '', e.target.dataset.target === 'tesoros' ? 'tesoros_discurso' : 'seamos_conversacion');
            }
        }
        if (e.target.id === 'auto-assign-btn') autoAssign();
    });

    // Listener para el cambio en el switch de asamblea
    document.getElementById('assembly-switch').addEventListener('change', toggleAssemblyStatus);

    cancelEditProgramBtn.addEventListener('click', () => {
        editProgramModal.classList.add('hidden');
    });

    editProgramForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const originalKey = editProgramForm.dataset.originalKey;

        // Si la semana está marcada como asamblea, no hacer nada y simplemente cerrar.
        if (programasData[originalKey] && programasData[originalKey].isAssembly) {
            editProgramModal.classList.add('hidden');
            renderSchedules();
            return;
        }

        const updatedProgram = {
            fechaTexto: document.getElementById('edit-fecha-texto').value,
            temaBiblico: document.getElementById('edit-tema-biblico').value,
            presidente: document.getElementById('edit-presidente').value,
            cancionInicial: document.getElementById('edit-cancion-inicial').value,
            oracionInicial: document.getElementById('edit-oracion-inicial').value,
            cancionIntermedia: document.getElementById('edit-cancion-intermedia').value,
            cancionFinal: document.getElementById('edit-cancion-final').value,
            oracionFinal: document.getElementById('edit-oracion-final').value,
            tesoros: [],
            seamos: [],
            vida: []
        };
        document.querySelectorAll('#edit-tesoros-fields .assignment-input-group').forEach(group => {
            updatedProgram.tesoros.push({
                nombre: group.querySelector('.assignment-title-input').value,
                participante: group.querySelector('.assignment-person-input').value,
                tiempo: '10 mins.'
            });
        });
        document.querySelectorAll('#edit-seamos-fields .assignment-input-group').forEach(group => {
            const [estudiante, ayudante] = group.querySelector('.assignment-person-input').value.split('/');
            updatedProgram.seamos.push({
                tipo: group.querySelector('.assignment-title-input').value,
                estudiante: estudiante ? estudiante.trim() : '',
                ayudante: ayudante ? ayudante.trim() : ''
            });
        });
        document.querySelectorAll('#edit-vida-fields .assignment-input-group').forEach(group => {
            const title = group.querySelector('.assignment-title-input').value;
            let participante = group.querySelector('.assignment-person-input')?.value || '';
            if (title.toLowerCase().includes('estudio bíblico')) {
                updatedProgram.conductor = participante;
                const lectorInput = group.querySelector('.assignment-lector-input');
                updatedProgram.lector = lectorInput ? lectorInput.value : '';
            }
            updatedProgram.vida.push({
                nombre: title,
                participante: participante,
                tiempo: '15 mins.'
            });
        });
        const newKey = `${updatedProgram.fechaTexto}|${updatedProgram.temaBiblico}`;
        updatedProgram.key = newKey;
        if (originalKey && originalKey !== newKey) {
            delete programasData[originalKey];
        }
        programasData[newKey] = updatedProgram;
        if (originalKey) {
            const selector = document.getElementById('fecha-selector');
            if (selector) {
                const option = selector.querySelector(`option[value="${originalKey}"]`);
                if (option) {
                    option.value = newKey;
                    option.textContent = updatedProgram.fechaTexto;
                }
                selector.value = newKey;
            }
        } else {
            const selector = document.getElementById('fecha-selector');
            if (selector) {
                const newOption = new Option(updatedProgram.fechaTexto, newKey);
                selector.add(newOption);
                selector.value = newKey;
            }
        }
        const existingCardIndex = schedules.findIndex(s => s.key === originalKey);
        if (existingCardIndex > -1) {
            schedules[existingCardIndex].key = newKey;
        } else {
            const dateParts = updatedProgram.fechaTexto.match(/(\d+)/);
            const day = dateParts ? dateParts[1].padStart(2, '0') : '01';
            const standardDate = `2025-09-${day}`;
            schedules.push({ date: standardDate, key: newKey });
        }
        const history = JSON.parse(localStorage.getItem('assignmentHistory')) || {};
        const dateForHistory = `2025-09-${schedules.find(s => s.key === newKey).date.split('-')[2]}`;
        function updateHistory(name, privilege) {
            if (!name || !privilege) return;
            const cleanName = name.split('/')[0].trim();
            if (!cleanName) return;
            if (!history[cleanName]) history[cleanName] = {};
            history[cleanName][privilege] = dateForHistory;
        }
        updateHistory(updatedProgram.presidente, 'presidencia');
        updateHistory(updatedProgram.oracionInicial, 'oracion_inicial');
        updateHistory(updatedProgram.oracionFinal, 'oracion_final');
        updateHistory(updatedProgram.conductor, 'ebc_conductor');
        updateHistory(updatedProgram.lector, 'ebc_lector');
        updatedProgram.tesoros.forEach(a => {
            const priv = a.nombre.toLowerCase().includes('perlas') ? 'busquemos_perlas' : a.nombre.toLowerCase().includes('lectura') ? 'lectura_biblia' : 'tesoros_discurso';
            updateHistory(a.participante, priv);
        });
        updatedProgram.seamos.forEach(a => {
            const priv = a.tipo.toLowerCase().includes('conversaci') ? 'seamos_conversacion' : a.tipo.toLowerCase().includes('revisita') ? 'seamos_revisita' : a.tipo.toLowerCase().includes('discípulo') ? 'seamos_discipulos' : 'seamos_discurso';
            updateHistory(a.estudiante, priv);
            updateHistory(a.ayudante, priv);
        });
        updatedProgram.vida.forEach(a => {
            if (!a.nombre.toLowerCase().includes('estudio bíblico')) {
                const priv = a.nombre.toLowerCase().includes('necesidades') ? 'necesidades' : a.nombre.toLowerCase().includes('logros') ? 'logros_organizacion' : 'nvc_tema';
                updateHistory(a.participante, priv);
            }
        });
        localStorage.setItem('assignmentHistory', JSON.stringify(history));
        saveProgramasData();
        saveSchedules();
        if (document.body.classList.contains('editor-active')) {
            loadProgram();
        } else {
            renderSchedules();
        }
        editProgramModal.classList.add('hidden');
    });

    showCreationFormBtn.addEventListener('click', () => {
        openCreateProgramModal();
        closeSidebar();
    });

    backToMenuBtn.addEventListener('click', () => {
        sidebarMenuContent.classList.remove('hidden');
        userDropdownMenu.classList.add('hidden');
        sidebarFormContent.classList.add('hidden');
    });

    // Define la lista de DNI válidos.
    // const VALID_DNIS = ["96241884", "12345678"]; // Obsoleto, ahora usamos usersData

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const dni = dniInput.value.trim();
        if (usersData[dni]) {
            sessionStorage.setItem('loggedInUserDNI', dni);
            loginModal.classList.add('hidden');
            updateUIForLoginState();
        } else {
            alert('DNI incorrecto. Por favor, inténtalo de nuevo.');
            dniInput.value = '';
        }
    });


    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        sessionStorage.removeItem('loggedInUserDNI');
        updateUIForLoginState();
    });

    sidebarOverlay.addEventListener('click', closeSidebar);

    manageMembersBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showMemberManager();
        closeSidebar();
    });

    homeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showCardView();
        closeSidebar();
    });

    showStatsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showStatsView();
        closeSidebar();
    });

    // --- Lógica de Configuración ---
    settingsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        settingsModal.classList.remove('hidden');
        closeSidebar();
    });

    closeSettingsModalBtn.addEventListener('click', () => {
        settingsModal.classList.add('hidden');
    });
    
    darkModeSwitch.addEventListener('change', () => {
        applyDarkMode(darkModeSwitch.checked);
    });
    
    editProfileBtn.addEventListener('click', () => {
        settingsModal.classList.add('hidden');
        editProfileModal.classList.remove('hidden');
        const loggedInDNI = sessionStorage.getItem('loggedInUserDNI');
        if (loggedInDNI && usersData[loggedInDNI]) {
            avatarPreview.src = usersData[loggedInDNI].avatar;
        }
    });
    
    cancelEditProfileBtn.addEventListener('click', () => {
        editProfileModal.classList.add('hidden');
        avatarFileInput.value = ''; // Resetea el input de archivo
    });
    
    avatarFileInput.addEventListener('change', () => {
        const file = avatarFileInput.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                avatarPreview.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    });
    
    saveAvatarBtn.addEventListener('click', () => {
        const loggedInDNI = sessionStorage.getItem('loggedInUserDNI');
        if (loggedInDNI && usersData[loggedInDNI]) {
            // Solo guarda si se ha cargado una nueva imagen (src es un data URL)
            if (avatarPreview.src.startsWith('data:image')) {
                usersData[loggedInDNI].avatar = avatarPreview.src;
                saveUsersData();
                updateUIForLoginState();
            }
        }
        editProfileModal.classList.add('hidden');
    });
    
    // --- Lógica de Eventos ---
    eventsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showEventsView();
        closeSidebar();
    });

    // --- Lógica de Búsqueda ---
    searchInput.addEventListener('input', handleSearch);

    // --- Lógica del Modal de Soporte ---
    supportBtn.addEventListener('click', (e) => {
        e.preventDefault();
        supportModal.classList.remove('hidden');
        closeSidebar();
    });

    closeSupportModalBtn.addEventListener('click', () => {
        supportModal.classList.add('hidden');
    });

    clearDataBtn.addEventListener('click', () => {
        if (confirm('¿ESTÁS SEGURO?\nEsta acción es irreversible y borrará TODOS los datos guardados (programas, integrantes, historial).')) {
            localStorage.removeItem('schedules');
            localStorage.removeItem('programasData');
            localStorage.removeItem('programMembers');
            localStorage.removeItem('assignmentHistory');
            location.reload(); // Recarga la página para aplicar el reseteo
        }
    });

    userMenuButton.addEventListener('click', () => {
        const loggedInUser = sessionStorage.getItem('loggedInUserDNI');
        if (loggedInUser) {
            userDropdownMenu.classList.toggle('hidden');
        } else {
            loginModal.classList.remove('hidden');
        }
    });

    // --- Lógica del Formulario de Creación de Programa (en la Sidebar, obsoleto) ---

    function addAssignmentField(title = '', person = '') {
        const assignmentGroup = document.createElement('div');
        assignmentGroup.className = 'assignment-input-group';
        assignmentGroup.innerHTML = `
            <input type="text" class="assignment-title-input" placeholder="Título" value="${title}" required>
            <input type="text" class="assignment-person-input" placeholder="Persona/Grupo" value="${person}" required>
            <button type="button" class="remove-assignment-btn">
                <i class="material-icons">close</i>
            </button>
        `;
        assignmentsFieldsContainer.appendChild(assignmentGroup);
        assignmentGroup.querySelector('.remove-assignment-btn').addEventListener('click', (e) => {
            e.target.closest('.assignment-input-group').remove();
        });
    }

    addAssignmentFieldBtn.addEventListener('click', () => addAssignmentField());

    programForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const date = programDateInput.value;
        if (!date) {
            alert('Por favor, selecciona una fecha para el programa.');
            return;
        }
        const assignments = [];
        const assignmentGroups = assignmentsFieldsContainer.querySelectorAll('.assignment-input-group');
        assignmentGroups.forEach(group => {
            const titleInput = group.querySelector('.assignment-title-input');
            const personInput = group.querySelector('.assignment-person-input');
            if (titleInput.value.trim() && personInput.value.trim()) {
                assignments.push({
                    title: titleInput.value.trim(),
                    person: personInput.value.trim()
                });
            }
        });
        if (assignments.length === 0) {
            alert('Por favor, añade al menos una asignación.');
            return;
        }
        schedules.push({ date, assignments });
        saveSchedules();
        renderSchedules();
        backToMenuBtn.click();
    });

    // --- Carga Inicial ---
    ensureProgramKeys();
    renderSchedules();
    updateUIForLoginState();
});
