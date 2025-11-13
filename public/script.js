// script.js
document.addEventListener('DOMContentLoaded', async () => {
    // Inicializar Firebase
    const db = firebase.firestore();
    const storage = firebase.storage();

    // Elementos del DOM
    const scheduleContainer = document.getElementById('schedule-container');
    const addButton = document.querySelector('.fab');
    const loginModal = document.getElementById('login-modal');
    const loginForm = document.getElementById('login-form');
    const cancelLoginBtn = document.getElementById('cancel-login');
    const navbarUserInfo = document.getElementById('navbar-user-info');
    const sidebar = document.getElementById('sidebar');
    const userAvatar = document.getElementById('user-avatar');
    const sidebarMenuContent = document.getElementById('sidebar-menu-content');
    const sidebarCreationMenu = document.getElementById('sidebar-creation-menu');
    const menuToggleBtn = document.getElementById('menu-toggle-btn');
    const userMenuButton = document.getElementById('user-menu-button');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    const editProgramModal = document.getElementById('edit-program-modal');
    const editProgramForm = document.getElementById('edit-program-form');
    const userDropdownMenu = document.getElementById('user-dropdown-menu');
    const logoutBtn = document.getElementById('logout-btn');
    const showCreationFormBtn = document.getElementById('show-creation-form-btn');
    const homeBtn = document.getElementById('home-btn');
    const cancelEditProgramBtn = document.getElementById('cancel-edit-program');
    const manageMembersBtn = document.getElementById('manage-members-btn');
    const showStatsBtn = document.getElementById('show-stats-btn');
    const congregationGroupsBtn = document.getElementById('congregation-groups-btn');
    const eventsMenuToggle = document.getElementById('events-menu-toggle');
    const cleaningMenuToggle = document.getElementById('cleaning-menu-toggle');
    const cleaningSuggestionsBtn = document.getElementById('cleaning-suggestions-btn');
    const cleaningSuggestionsModal = document.getElementById('cleaning-suggestions-modal');
    const viewEventsBtn = document.getElementById('view-events-btn');
    const cleaningScheduleBtn = document.getElementById('cleaning-schedule-btn');
    const territoriesBtn = document.getElementById('territories-btn');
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
    const favicon = document.getElementById('favicon');
    const navbarLogo = document.getElementById('navbar-logo');
    const sidebarLogo = document.getElementById('sidebar-logo');
    const sendReportBtn = document.getElementById('send-report-btn');
    const sendReportModal = document.getElementById('send-report-modal');
    const sendReportForm = document.getElementById('send-report-form');
    const cancelReportBtn = document.getElementById('cancel-report-btn');
    const manageReportsBtn = document.getElementById('manage-reports-btn');
    const manageUsersBtn = document.getElementById('manage-users-btn'); // Nuevo botón
    const userManagerView = document.getElementById('user-manager-view'); // Nueva vista
    const addUserForm = document.getElementById('add-user-form');
    const cancelUserManagerBtn = document.getElementById('cancel-user-manager-btn');
    const usersListContainer = document.getElementById('users-list-container');
    const editUserRoleModal = document.getElementById('edit-user-role-modal');
    const saveUserRoleBtn = document.getElementById('save-user-role-btn');
    const cancelUserRoleBtn = document.getElementById('cancel-user-role-btn');
    
    let currentScheduleStartIndex = 0;
    const SCHEDULES_PER_LOAD = 5; // Número de programas a cargar por vez
    let scheduleObserver = null; // Para la instancia del IntersectionObserver

    // --- Lógica de Datos con Firebase ---
    let schedules = [];
    let usersData = {};
    let programasData = {};
    let programMembers = [];
    let assignmentHistory = {};
    let programEvents = [];
    let appConfig = {}; // Almacenará la configuración de la app, incluyendo logos
    let congregationGroups = [];
    let cleaningSuggestions = [];
    let cleaningInstructions = [];
    let cleaningRotationUpdated = false; // Flag para evitar múltiples actualizaciones

    let lastViewFunction = showMainSelectionView; // Variable global para rastrear la última vista activa
    let cleaningCountdownInterval = null; // Variable global para el intervalo del contador
    // Carga todos los datos iniciales desde Firestore
    async function loadInitialData() {
        try {
            // Cargar Programas
            const programasSnapshot = await db.collection('programas').get();
            programasData = {};
            programasSnapshot.forEach(doc => {
                programasData[doc.id] = doc.data();
            });
            schedules = Object.values(programasData).map(p => ({ ...p, type: 'meeting' }));

            // Cargar Usuarios
            const usersSnapshot = await db.collection('users').get();
            usersData = {};
            usersSnapshot.forEach(doc => {
                usersData[doc.id] = doc.data();
            });

            // Cargar Integrantes
            const membersSnapshot = await db.collection('members').get();
            programMembers = membersSnapshot.docs.map(doc => doc.data());

            // Cargar Historial y Eventos (documentos únicos)
            const historyDoc = await db.collection('appData').doc('assignmentHistory').get();
            assignmentHistory = historyDoc.exists ? historyDoc.data() : {};

            // Cargar Configuración de la App (incluye modo oscuro y logos)
            const configDoc = await db.collection('appData').doc('config').get();
            if (configDoc.exists) {
                appConfig = configDoc.data();
                // Iniciar la actualización automática de limpieza aquí, después de cargar la config
                if (appConfig.cleaningAutoMode && !cleaningRotationUpdated) {
                    await updateCleaningScheduleAutomatically();
                }
            }

            const eventsSnapshot = await db.collection('events').get();
            programEvents = eventsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            // Cargar Salidas de Predicación y unirlas a la lista principal
            const preachingSnapshot = await db.collection('preachingSchedules').get();
            preachingSnapshot.forEach(doc => {
                schedules.push({ ...doc.data(), id: doc.id, type: 'preaching' });
            });

            // Cargar Programas de Audio/Video y unirlos a la lista principal
            const avSnapshot = await db.collection('avSchedules').get();
            avSnapshot.forEach(doc => {
                schedules.push({ ...doc.data(), id: doc.id, type: 'av' });
            });

            // Cargar Programas de Acomodadores y unirlos a la lista principal
            const attendantSnapshot = await db.collection('attendantSchedules').get();
            attendantSnapshot.forEach(doc => {
                schedules.push({ ...doc.data(), id: doc.id, type: 'attendant' });
            });

            // Cargar Grupos de la Congregación
            const groupsSnapshot = await db.collection('congregationGroups').get();
            congregationGroups = groupsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            // Si no hay grupos, se añaden los grupos por defecto
            if (congregationGroups.length === 0) {
                await seedCongregationGroups();
            }

            // Cargar Sugerencias de Limpieza
            const suggestionsDoc = await db.collection('appData').doc('cleaningSuggestions').get();
            if (suggestionsDoc.exists) {
                cleaningSuggestions = suggestionsDoc.data().suggestions || [];
            } else {
                // Si no existe, crear con datos por defecto
                const defaultSuggestions = [
                    "Baños: Limpiar y desinfectar inodoros, lavamanos y espejos. Reponer papel y jabón.",
                    "Salón Principal: Aspirar o barrer y trapear el suelo. Limpiar y ordenar las sillas.",
                    "Plataforma: Limpiar el atril y los muebles. Ordenar cables.",
                    "Entrada y Vestíbulo: Limpiar puertas de vidrio y mostradores de publicaciones.",
                    "Superficies: Desinfectar manijas de puertas, interruptores de luz y otras superficies de alto contacto.",
                    "Basura: Vaciar todos los botes de basura y reemplazar las bolsas."
                ];
                await db.collection('appData').doc('cleaningSuggestions').set({ suggestions: defaultSuggestions });
                cleaningSuggestions = defaultSuggestions;
            }

            // Cargar Documentos de Instrucciones de Limpieza
            const instructionsSnapshot = await db.collection('cleaning_instructions').orderBy('uploadedAt', 'desc').get();
            cleaningInstructions = instructionsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));


        } catch (error) {
            console.error("Error al cargar datos desde Firebase:", error);
            alert("No se pudieron cargar los datos. Revisa la conexión y la configuración de Firebase.");
        }
    }

    // --- Funciones para guardar datos en Firebase ---
    const saveProgram = async (key, data) => db.collection('programas').doc(key).set(data);
    const deleteProgram = async (key) => db.collection('programas').doc(key).delete();
    const saveUser = async (dni, data) => db.collection('users').doc(dni).set(data);
    const saveMember = async (name, data) => db.collection('members').doc(name).set(data);
    const deleteMember = async (name) => db.collection('members').doc(name).delete();
    const saveHistory = async (history) => db.collection('appData').doc('assignmentHistory').set(history);
    const addEventToDB = async (event) => db.collection('events').add(event);
    const deleteEventFromDB = async (id) => db.collection('events').doc(id).delete();
    const savePreachingSchedule = async (key, data) => db.collection('preachingSchedules').doc(key).set(data);
    const deletePreachingSchedule = async (key) => db.collection('preachingSchedules').doc(key).delete();
    const saveAvSchedule = async (key, data) => db.collection('avSchedules').doc(key).set(data);
    const deleteAvSchedule = async (key) => db.collection('avSchedules').doc(key).delete();
    const saveAttendantSchedule = async (key, data) => db.collection('attendantSchedules').doc(key).set(data);
    const deleteAttendantSchedule = async (key) => db.collection('attendantSchedules').doc(key).delete();
    const saveCongregationGroup = async (id, data) => db.collection('congregationGroups').doc(id).set(data, { merge: true });
    const deleteCongregationGroup = async (id) => db.collection('congregationGroups').doc(id).delete();
    const saveReport = async (reportData) => db.collection('reports').add(reportData);
    const saveCleaningSuggestions = async (suggestions) => db.collection('appData').doc('cleaningSuggestions').set({ suggestions });
    const addCleaningInstruction = async (instructionData) => db.collection('cleaning_instructions').add(instructionData);
    const deleteCleaningInstruction = async (id) => db.collection('cleaning_instructions').doc(id).delete();
    const deleteUser = async (dni) => db.collection('users').doc(dni).delete();

    const appRoles = [
        { value: 'viewer', label: 'Lector' },
        { value: 'preaching_manager', label: 'Encargado Predicación' },
        { value: 'av_attendant_manager', label: 'Encargado A/V y Acomodadores' },
        { value: 'meeting_manager', label: 'Encargado Reuniones' },
        { value: 'cleaning_manager', label: 'Encargado Limpieza' },
        { value: 'admin', label: 'Administrador' }
    ];

    // Función para la rotación automática de la limpieza
    async function updateCleaningScheduleAutomatically() {
        if (!appConfig.cleaningAutoMode || congregationGroups.length < 2) return; // Solo rotar en modo automático

        const now = new Date();
        const startOfWeek = (d) => {
            const date = new Date(d);
            const day = date.getDay();
            const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Lunes como inicio de semana
            return new Date(date.setDate(diff));
        };

        const lastUpdateDate = appConfig.lastCleaningUpdate ? new Date(appConfig.lastCleaningUpdate) : null;

        // Si no hay fecha de actualización o si estamos en una semana diferente
        if (!lastUpdateDate || startOfWeek(now).getTime() !== startOfWeek(lastUpdateDate).getTime()) {
            let currentIndex = appConfig.cleaningRotationIndex || -2; // Empezar desde -2 para que la primera vez sea 0

            // Avanzar al siguiente par de grupos
            let nextIndex = (currentIndex + 2) % congregationGroups.length;

            const group1 = congregationGroups[nextIndex];
            // Asegurarse de que el segundo índice también rote correctamente
            const group2 = congregationGroups[(nextIndex + 1) % congregationGroups.length];

            if (group1 && group2) {
                const newAssignedGroups = [group1.name, group2.name];
                
                // Actualizar la configuración en memoria y en la base de datos
                appConfig.cleaningGroup = newAssignedGroups;
                appConfig.cleaningRotationIndex = nextIndex;
                appConfig.lastCleaningUpdate = now.toISOString();

                await db.collection('appData').doc('config').set({
                    cleaningGroup: newAssignedGroups,
                    cleaningRotationIndex: nextIndex,
                    lastCleaningUpdate: appConfig.lastCleaningUpdate
                }, { merge: true });

                cleaningRotationUpdated = true; // Marcar como actualizado para esta sesión
                console.log(`Rotación de limpieza actualizada a: ${newAssignedGroups.join(', ')}`);
            }
        }
    }

    // Función para precargar los grupos de la congregación si la base de datos está vacía
    async function seedCongregationGroups() {
        const defaultGroups = [
            {
                name: 'GRUPO 1',
                members: [
                    'Pablo Papaleo (Sup.)(A)(PR)', 'Nahuel Bravo (Aux.)(SM)', 'Silvia Papaleo(PR)', 'Alejandra Bravo',
                    'Mauricia Bravo', 'Samuel Márquez', 'Karina Márquez(PR)', 'Tomás Márquez', 'Israel Márquez (SM)',
                    'Tomasa Márquez', 'Ana Bonetto', 'Gastón Tischler', 'Viviana Tischler(PR)', 'Damaris Sotelo', 'Ramona Fernández'
                ]
            },
            {
                name: 'GRUPO 2',
                members: [
                    'Franco Palermo (Sup.)(A)(PR)', 'David Lizarazu (Aux.)(SM)', 'Daniela Palermo(PR)', 'Karen Lizarazu',
                    'Rogelio Duarte', 'Adrián Silva', 'Yésica Silva(PR)', 'Cristal Silva', 'Eva Suárez', 'Yohana Suárez',
                    'Marcos Suárez', 'Patricia Suárez', 'Mercedes Vanegas', 'Eugenia Olazar(PR)', 'Susana Cejas'
                ]
            },
            {
                name: 'GRUPO 3',
                members: [
                    'Javier Gómez (Sup.)(A)(PR)', 'Alfredo García (Aux.)(A)', 'Mirta Gómez(PR)', 'Mercedes García',
                    'Ailén García(PR)', 'Julieta García', 'Máximo García', 'Martín Palmaricciotti', 'Vladimir Sigalovsky',
                    'Jahaziel Liempe', 'Betina Sigalovsky', 'Roberto Zegarra', 'Vanina Zegarra', 'Julieta Zegarra',
                    'Norma Feraut(PR)', 'Mabel Borda', 'Daniela Lemos', 'Ciro Sir'
                ]
            },
            {
                name: 'GRUPO 4',
                members: [
                    'Juan Méndez (Sup.)(A)', 'Agustín Calderón (Aux)(SM)', 'Lucas Calderón(SM)', 'Claudia Calderón',
                    'Paola Méndez(PR)', 'Catalina Méndez', 'Juan Manuel Méndez', 'Jaqueline Méndez', 'Blanca Condorito',
                    'Romina Condorito', 'Carlos Gerez', 'Nancy Avalos', 'Blanca Velázquez(PR)', 'Stella Solís(PR)',
                    'Lucas Condorito', 'Yilda Orsi', 'Alberto Orsi'
                ]
            },
            {
                name: 'GRUPO 5',
                members: [
                    'Nicolas Contreras(A)', 'Rodolfo García (Aux)(A)', 'Vanina Contreras(PR)', 'Leli García(PR)',
                    'Pablo Orsi', 'Iris Orsi', 'Alma Orsi', 'Ian Orsi', 'Noa Orsi', 'Jorge Guerrero', 'Silvana Guerrero(PR)',
                    'Dylan Guerrero', 'Joaquín Guerrero', 'Berta Segovia(PR)', 'Jorge Valdéz(SM)', 'Roxana Valdéz', 'Bianca Valdéz'
                ]
            },
            {
                name: 'GRUPO 6',
                members: [
                    'Ariel Pascual (Sup.)(A)', 'Misael Papaleo (Aux.)(A)(PR)', 'Mabel Pascual(PR)', 'Luciana Pascual(PR)',
                    'Norma Romero', 'Celsa Martínez', 'Karina Martínez', 'Yamila Ruiz Díaz', 'Nahiara Ruiz Díaz',
                    'Sebastián Leyes(SM)', 'Juliana Leyes', 'Lucas Leyes', 'Gabriela Orellana(PR)', 'Rosa Romero'
                ]
            }
        ];

        const batch = db.batch();
        const membersToCreate = new Set();

        defaultGroups.forEach(group => {
            const groupId = group.name.replace(/\s+/g, '-').toLowerCase() + '-' + Date.now() + Math.random();
            const groupRef = db.collection('congregationGroups').doc(groupId);
            batch.set(groupRef, { name: group.name, members: group.members });

            // Añadir los miembros a la lista de integrantes si no existen
            group.members.forEach(memberName => {
                // Limpiamos el nombre de los sufijos como (Sup.), (A), etc. para la lista de integrantes.
                const cleanName = memberName.split('(')[0].trim();
                if (cleanName) {
                    membersToCreate.add(cleanName);
                }
            });
        });

        // Añadir los miembros a la colección 'members' si no están ya
        membersToCreate.forEach(memberName => {
            // Solo añadir si no está en la lista actual de programMembers
            if (!programMembers.some(pm => pm.name === memberName)) {
                const memberRef = db.collection('members').doc(memberName);
                batch.set(memberRef, { name: memberName, privileges: [] });
            }
        });

        await batch.commit();
        // Volver a cargar los datos para que la UI se actualice
        await loadInitialData();
    }

    // --- Funciones de ayuda para permisos ---
    const isAdmin = () => sessionStorage.getItem('loggedInUserRole') === 'admin';
    const canEditCleaning = () => ['admin', 'cleaning_manager'].includes(sessionStorage.getItem('loggedInUserRole'));
    const canEditMeetings = () => ['admin', 'meeting_manager'].includes(sessionStorage.getItem('loggedInUserRole'));
    const canEditAvAttendants = () => ['admin', 'av_attendant_manager'].includes(sessionStorage.getItem('loggedInUserRole'));
    const canEditPreaching = () => ['admin', 'preaching_manager'].includes(sessionStorage.getItem('loggedInUserRole'));
    const canEditPrograms = () => isAdmin(); // Solo los admins pueden editar programas generales
    const canManageMembers = () => ['admin', 'meeting_manager'].includes(sessionStorage.getItem('loggedInUserRole')); // Admin y editor de reuniones pueden gestionar miembros y grupos

    function updateUIForLoginState() {
        const loggedInDNI = sessionStorage.getItem('loggedInUserDNI');
        const loggedInUser = loggedInDNI ? usersData[loggedInDNI] : null;

        if (loggedInUser) {
            // Mostrar/ocultar basado en roles
            addButton.classList.toggle('hidden', !isAdmin() && !canEditMeetings() && !canEditAvAttendants() && !canEditPreaching());
            showCreationFormBtn.classList.toggle('hidden', !isAdmin() && !canEditMeetings() && !canEditAvAttendants() && !canEditPreaching());
            manageMembersBtn.style.display = canManageMembers() ? '' : 'none';
        congregationGroupsBtn.style.display = ''; // Visible para todos
            showStatsBtn.style.display = canEditMeetings() ? '' : 'none'; // Solo para admin y editor de reuniones
            cleaningMenuToggle.style.display = ''; // Visible para todos
        eventsMenuToggle.style.display = ''; // Visible para todos
            viewEventsBtn.style.display = isAdmin() ? '' : 'none'; // "Ver Eventos" solo para admin
            cleaningScheduleBtn.style.display = canEditCleaning() ? '' : 'none'; // "Limpieza" para quien pueda editarla
            supportBtn.style.display = isAdmin() ? '' : 'none'; // Solo admin
        manageReportsBtn.style.display = isAdmin() ? '' : 'none'; // Solo admin puede gestionar informes
        manageUsersBtn.style.display = isAdmin() ? '' : 'none'; // Solo admin puede gestionar usuarios
            editProfileBtn.style.display = ''; // Todos los logueados pueden editar su perfil
        } else {
            addButton.classList.add('hidden');
            showCreationFormBtn.classList.add('hidden');
            manageMembersBtn.style.display = 'none'; // Ocultar
            congregationGroupsBtn.style.display = ''; // Visible para todos
            cleaningMenuToggle.style.display = ''; // Visible para todos
        eventsMenuToggle.style.display = 'none'; // Ocultar para no registrados
            viewEventsBtn.style.display = 'none';
            cleaningScheduleBtn.style.display = 'none';
            supportBtn.style.display = 'none';
            manageUsersBtn.style.display = 'none';
        manageReportsBtn.style.display = 'none';
            showStatsBtn.style.display = 'none';    // Ocultar
            editProfileBtn.style.display = 'none';
            userDropdownMenu.classList.add('hidden');
        }

        navbarUserInfo.textContent = loggedInUser ? loggedInUser.name : 'Iniciar Sesión';
        
        // Comprobar si el avatar es una URL válida antes de asignarlo para evitar errores 404.
        const defaultAvatar = `data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%236b7280'%3e%3cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3e%3c/svg%3e`;
        const avatarUrl = loggedInUser ? loggedInUser.avatar : defaultAvatar;
        // Asigna la URL del avatar solo si es una URL http/https o una imagen en base64 (data:image).
        userAvatar.src = (avatarUrl && (avatarUrl.startsWith('http') || avatarUrl.startsWith('data:image'))) ? avatarUrl : defaultAvatar;
        
        lastViewFunction(); // Vuelve a renderizar la vista actual para aplicar permisos
    }

    async function applyDarkMode(isDark) {
        // Usar las URLs de Firebase si existen, si no, usar las locales como respaldo.
        const lightLogo = 'https://icongr.am/material/calendar-check.svg?color=2c5d87';
        const darkLogo = 'https://icongr.am/material/calendar-check.svg?color=5a9bd5';

        if (isDark) {
            document.body.classList.add('dark-mode');
            // Cambiar a logos oscuros
            if (favicon) favicon.href = darkLogo;
            if (navbarLogo) navbarLogo.src = darkLogo;
            if (sidebarLogo) sidebarLogo.src = darkLogo;
        } else {
            document.body.classList.remove('dark-mode');
            // Cambiar a logos claros
            if (favicon) favicon.href = lightLogo;
            if (navbarLogo) navbarLogo.src = lightLogo;
            if (sidebarLogo) sidebarLogo.src = lightLogo;
        }

        // Guardar la preferencia de modo oscuro de forma personal
        const loggedInDNI = sessionStorage.getItem('loggedInUserDNI');
        if (loggedInDNI) {
            // Si el usuario está logueado, guardar en su perfil de Firebase
            await db.collection('users').doc(loggedInDNI).update({ darkMode: isDark });
            // Actualizar también el objeto de datos local
            if (usersData[loggedInDNI]) {
                usersData[loggedInDNI].darkMode = isDark;
            }
        } else {
            // Si no está logueado, guardar en el almacenamiento local del navegador
            localStorage.setItem('darkMode', isDark ? 'true' : 'false');
        }
    }

    // Función mejorada para generar PDF de alta calidad
    async function shareAsPdf() {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4'
    });

    // Determinar el nombre del archivo y el título del PDF
    const scheduleType = scheduleContainer.dataset.scheduleType;
    let fileName = 'Programa.pdf';
    let pdfTitle = 'Programas';
    if (scheduleType === 'meeting') {
        fileName = 'Programa_Reuniones.pdf';
        pdfTitle = 'Programa de Reuniones';
    } else if (scheduleType === 'preaching') {
        fileName = 'Salidas_Predicacion.pdf';
        pdfTitle = 'Programa de Salidas a la Predicación';
    } else if (scheduleType === 'av') {
        fileName = 'Programa_AV.pdf';
        pdfTitle = 'Programa de Audio y Video';
    } else if (scheduleType === 'attendant') {
        fileName = 'Programa_Acomodadores.pdf';
        pdfTitle = 'Programa de Acomodadores';
    }

    // Crear un contenedor temporal para renderizar el HTML para el PDF
    const tempContainer = document.createElement('div');
    tempContainer.style.position = 'absolute';
    tempContainer.style.left = '-9999px'; // Moverlo fuera de la pantalla
    tempContainer.style.width = '800px'; // Ancho fijo para consistencia
    tempContainer.style.backgroundColor = 'white'; // Fondo blanco para el PDF

    // Clonar las tarjetas de programa visibles y añadirlas al contenedor temporal
    const programCards = document.querySelectorAll('#schedule-container .programa-container');
    let contentToPrint = `<div style="padding: 20px; font-family: sans-serif; color: #333;"><h1>${pdfTitle}</h1>`;
    programCards.forEach(card => {
        // Clonamos el contenido interno para no llevar los botones de acción
        const cardContent = card.querySelector('.semana-programa').cloneNode(true);
        cardContent.querySelector('.actions-dropdown')?.remove(); // Quitar menú de acciones
        contentToPrint += cardContent.outerHTML;
    });
    contentToPrint += '</div>';
    tempContainer.innerHTML = contentToPrint;

    document.body.appendChild(tempContainer);

    try {
        const canvas = await html2canvas(tempContainer, {
            scale: 2, // Buena resolución
            useCORS: true,
            backgroundColor: '#ffffff' // Asegurar fondo blanco
        });

        const imgData = canvas.toDataURL('image/png');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = imgWidth / imgHeight;

        let newWidth = pdfWidth;
        let newHeight = newWidth / ratio;
        let newX = 0;
        let newY = 0;

        // Si el contenido es más alto que la página, se ajustará a la altura
        if (newHeight > pdfHeight) {
            newHeight = pdfHeight;
            newWidth = newHeight * ratio;
            newX = (pdfWidth - newWidth) / 2; // Centrar horizontalmente
        }

        pdf.addImage(imgData, 'PNG', newX, newY, newWidth, newHeight);
        pdf.save(fileName);
        } catch (error) {
            console.error("Error al generar el PDF:", error);
            // Usar un mensaje más amigable en caso de error
            const friendlyMessage = "Hubo un problema al generar el PDF. " +
                "Esto puede ocurrir si hay muchas imágenes o el contenido es muy complejo. " +
                "Intenta de nuevo o contacta a soporte si el problema persiste.";
            alert(friendlyMessage);
        } finally {
            // Limpiar el contenedor temporal
            document.body.removeChild(tempContainer);
        }
    }

    // --- Renderizado de Vistas con Lazy Loading ---

    function renderSchedules(type = null) {
        lastViewFunction = () => renderSchedules(type); // Actualizar la última vista activa
        scheduleContainer.innerHTML = '';
        scheduleContainer.dataset.scheduleType = type || 'selection';

        // Si no se especifica un tipo, mostrar la vista de selección principal
        if (!type) {
            shareBtn.classList.add('hidden'); // Ocultar botón de descarga
            showMainSelectionView();
            return;
        }

        shareBtn.classList.remove('hidden'); // Mostrar botón de descarga

        const filteredSchedules = schedules.filter(s => s.type === type);

        // Ordenar los programas por fecha
        filteredSchedules.sort((a, b) => new Date(a.date) - new Date(b.date));

        // Resetear para la carga perezosa
        currentScheduleStartIndex = 0;
        if (filteredSchedules.length === 0 && currentScheduleStartIndex === 0) {
            scheduleContainer.innerHTML = `
                <div class="controls">
                    <button id="back-to-selection-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver</button>
                </div>
                <p style="text-align:center;">No hay programas de este tipo. ¡Agrega uno nuevo!</p>
            `;
            document.getElementById('back-to-selection-btn').addEventListener('click', showMainSelectionView);
            return;
        }

        // Añadir botón de volver
        const controls = document.createElement('div');
        controls.className = 'controls';
        controls.innerHTML = `<button id="back-to-selection-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver</button>`;
        scheduleContainer.appendChild(controls);
        document.getElementById('back-to-selection-btn').addEventListener('click', showMainSelectionView);

        filteredSchedules.sort((a, b) => new Date(a.date) - new Date(b.date));
        filteredSchedules.forEach(item => {
            const card = document.createElement('div');
            card.className = 'programa-container';
            if (item.type === 'meeting') {
                renderSingleProgram(item, card);
            } else if (item.type === 'preaching') {
                renderPreachingScheduleCard(item, card);
            } else if (item.type === 'av') {
                renderAvScheduleCard(item, card);
            } else if (item.type === 'attendant') {
                renderAttendantScheduleCard(item, card);
            }
            scheduleContainer.appendChild(card);
        });

        renderUpcomingEventBanner(); // Renderizar el banner DESPUÉS de que todo el contenido se haya añadido
    }

    function renderSingleProgram(data, container) {
        const programaDiv = container || document.getElementById('programa-impreso');
        // Si no hay datos, no renderizar nada.
        if (!data || !data.key) {
            programaDiv.innerHTML = '';
            return;
        }

        const isLoggedIn = canEditMeetings(); // Permitir a admins y editores de reuniones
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
            // Usamos la estructura de una tarjeta normal para mantener la consistencia visual.
            programaDiv.innerHTML = `
                <div class="semana-programa" style="padding: 20px;">
                    <div class="semana-titulo">
                        <div class="fecha">${data.fechaTexto || 'Semana'}</div>
                        ${actionsMenuHTML}
                    </div>
                    <p style="text-align: center; font-size: 1.3em; margin-top: 20px; color: #dc3545; font-weight: bold;">Esta semana no hay reunión por asamblea.</p>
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

    function renderPreachingScheduleCard(data, container) {
        const programaDiv = container || document.getElementById('programa-impreso');
        if (!data) return;

        const isLoggedIn = canEditPreaching();
        const actionsMenuHTML = isLoggedIn && data.id ? `
            <div class="actions-dropdown">
                <button class="actions-dropdown-toggle" data-key="${data.id}"><i class="material-icons">more_vert</i></button>
                <div class="actions-dropdown-menu hidden">
                    <a href="#" class="actions-dropdown-item edit-preaching-schedule-btn" data-id="${data.id}">Editar</a>
                    <a href="#" class="actions-dropdown-item delete-preaching-schedule-btn" data-id="${data.id}">Eliminar</a>
                </div>
            </div>
        ` : '';

        const outingsGridHTML = `
            <div class="preaching-grid"> <!-- Se mantiene el nombre de la clase para la tabla -->
                <div class="grid-row grid-header"> <!-- Fila de encabezado -->
                    <div>Día</div>
                    <div>Hora</div>
                    <div>Lugar</div>
                    <div>Encargados</div>
                    <div>Territorio</div>
                </div>
                ${data.outings.sort((a, b) => new Date(a.date) - new Date(b.date)).map(outing => `
                    <div class="grid-row"> <!-- Fila de datos -->
                        <div style="text-transform: capitalize;">${new Date(outing.date + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })}</div>
                        <div>${outing.time}</div>
                        <div>${outing.location}</div>
                        <div>${outing.leaders}</div>
                        <div>${outing.territory || '-'}</div>
                    </div>
                `).join('')}
            </div>
        `;

        programaDiv.innerHTML = `
            <div class="semana-programa" style="padding: 10px;">
                <div class="preaching-card-header" style="background: linear-gradient(135deg, #17a2b8, #138496);">
                    <p>Programa de</p>
                    <h2 style="flex-grow: 1; text-align: center;">Salidas - ${data.title}</h2>
                    ${actionsMenuHTML}
                </div>
                <div style="padding: 10px 0;">
                    ${outingsGridHTML}
                </div>
            </div>
        `;
    }

    function renderAvScheduleCard(data, container) {
        const programaDiv = container || document.getElementById('programa-impreso');
        if (!data) return;

        const isLoggedIn = canEditPrograms();
        const actionsMenuHTML = isLoggedIn && data.id ? `
            <div class="actions-dropdown">
                <button class="actions-dropdown-toggle" data-key="${data.id}"><i class="material-icons">more_vert</i></button>
                <div class="actions-dropdown-menu hidden">
                    <a href="#" class="actions-dropdown-item edit-av-schedule-btn" data-id="${data.id}">Editar</a>
                    <a href="#" class="actions-dropdown-item delete-av-schedule-btn" data-id="${data.id}">Eliminar</a>
                </div>
            </div>
        ` : '';

        const avGridHTML = `
            <div class="av-grid"> <!-- Contenedor principal de la tabla -->
                <div class="grid-row grid-header"> <!-- Fila de encabezado -->
                    <div>Fecha</div>
                    <div>Video</div>
                    <div>Audio</div>
                    <div>Micrófono</div>
                    <div>Plataforma</div>
                </div>
                ${data.assignments.sort((a, b) => new Date(a.date) - new Date(b.date)).map(assignment => `
                    <div class="grid-row"> <!-- Fila de datos -->
                        <div style="text-transform: capitalize;">${new Date(assignment.date + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })}</div>
                        <div>${assignment.video}</div>
                        <div>${assignment.audio}</div>
                        <div>${assignment.mic1 || ''} / ${assignment.mic2 || ''}</div>
                        <div>${assignment.platform}</div>
                    </div>
                `).join('')}
            </div>
        `;

        programaDiv.innerHTML = `
            <div class="semana-programa" style="padding: 10px;">
                <div class="preaching-card-header" style="background: linear-gradient(135deg, #6f42c1, #5a32a3);">
                    <p>Programa de</p>
                    <h2 style="flex-grow: 1; text-align: center;">Audio y Video - ${data.title}</h2>
                    ${actionsMenuHTML}
                </div>
                <div style="padding: 10px;">
                    ${avGridHTML}
                </div>
            </div>
        `;
    }

    function renderAttendantScheduleCard(data, container) {
        const programaDiv = container || document.getElementById('programa-impreso');
        if (!data) return;

        const isLoggedIn = canEditAvAttendants();
        // Añadimos el menú de acciones que faltaba
        const actionsMenuHTML = isLoggedIn && data.id ? `
            <div class="actions-dropdown">
                <button class="actions-dropdown-toggle" data-key="${data.id}"><i class="material-icons">more_vert</i></button>
                <div class="actions-dropdown-menu hidden">
                    <a href="#" class="actions-dropdown-item edit-attendant-schedule-btn" data-id="${data.id}">Editar</a>
                    <a href="#" class="actions-dropdown-item delete-attendant-schedule-btn" data-id="${data.id}">Eliminar</a>
                </div>
            </div>
        ` : '';
        const attendantGridHTML = `
            <div class="attendant-grid">
                <div class="grid-row grid-header">
                    <div>Fecha</div>
                    <div>Entrada</div>
                    <div>Auditorio</div>
                    <div>Estacionamiento</div>
                    <div>Cámaras</div>
                </div>
                ${data.assignments.sort((a, b) => new Date(a.date) - new Date(b.date)).map(assignment => `
                    <div class="grid-row">
                        <div style="text-transform: capitalize;">${new Date(assignment.date + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })}</div>
                        <div>${assignment.entrance}</div>
                        <div>${assignment.auditorium}</div>
                        <div>${assignment.parking}</div>
                        <div>${assignment.cameras}</div>
                    </div>
                `).join('')}
            </div>
        `;

        programaDiv.innerHTML = `
            <div class="semana-programa" style="padding: 10px;">
                <div class="preaching-card-header" style="background: linear-gradient(135deg, #fd7e14, #e85a19);">
                    <p>Programa de</p>
                    <h2 style="flex-grow: 1; text-align: center;">Acomodadores - ${data.title}</h2>
                    ${actionsMenuHTML}
                </div>
                <div style="padding: 10px;">
                    ${attendantGridHTML}
                </div>
            </div>
        `;
    }


    function showMainSelectionView() {
        lastViewFunction = showMainSelectionView; // Actualizar la última vista activa
        shareBtn.classList.add('hidden'); // Ocultar botón de descarga en la vista principal
        scheduleContainer.innerHTML = `
            <div class="main-selection-container" style="display: flex; flex-direction: column; gap: 20px; padding: 40px 20px; text-align: center;">
                <div class="selection-card" data-type="meeting" style="background-color: var(--card-background); padding: 40px; border-radius: var(--border-radius); box-shadow: var(--box-shadow); cursor: pointer;">
                    <i class="material-icons" style="font-size: 48px; color: var(--primary-color);">event_note</i>
                    <h2 style="color: var(--primary-color); margin-top: 10px;">Ver Asignaciones</h2>
                    <p style="color: var(--text-light);">Programas de las reuniones semanales.</p>
                </div>
                <div class="selection-card" data-type="preaching" style="background-color: var(--card-background); padding: 40px; border-radius: var(--border-radius); box-shadow: var(--box-shadow); cursor: pointer;">
                    <i class="material-icons" style="font-size: 48px; color: #17a2b8;">directions_walk</i>
                    <h2 style="color: #17a2b8; margin-top: 10px;">Ver Salidas</h2>
                    <p style="color: var(--text-light);">Programas de las salidas a predicar.</p>
                </div>
                <div class="selection-card" data-type="av" style="background-color: var(--card-background); padding: 40px; border-radius: var(--border-radius); box-shadow: var(--box-shadow); cursor: pointer;">
                    <i class="material-icons" style="font-size: 48px; color: #6f42c1;">headset_mic</i>
                    <h2 style="color: #6f42c1; margin-top: 10px;">Ver Audio y Video</h2>
                    <p style="color: var(--text-light);">Asignaciones del equipo de A/V.</p>
                </div>
                <div class="selection-card" data-type="attendant" style="background-color: var(--card-background); padding: 40px; border-radius: var(--border-radius); box-shadow: var(--box-shadow); cursor: pointer;">
                    <i class="material-icons" style="font-size: 48px; color: #fd7e14;">supervisor_account</i>
                    <h2 style="color: #fd7e14; margin-top: 10px;">Ver Acomodadores</h2>
                    <p style="color: var(--text-light);">Asignaciones del equipo de acomodadores.</p>
                </div>
            </div>
        `;
        scheduleContainer.querySelector('[data-type="meeting"]').addEventListener('click', () => renderSchedules('meeting'));
        scheduleContainer.querySelector('[data-type="preaching"]').addEventListener('click', () => renderSchedules('preaching'));
        const avCard = scheduleContainer.querySelector('[data-type="av"]');
        if (avCard) {
            avCard.addEventListener('click', () => renderSchedules('av'));
        }
        const attendantCard = scheduleContainer.querySelector('[data-type="attendant"]');
        if (attendantCard) {
            attendantCard.addEventListener('click', () => renderSchedules('attendant'));
        }

        renderUpcomingEventBanner(); // Renderizar el banner DESPUÉS de establecer el HTML
    }

    function renderUpcomingEventBanner() {
        // Como los eventos ya no tienen fecha, mostraremos el último evento creado.
        // Para esto, necesitamos que los eventos tengan una fecha de creación.
        const sortedEvents = [...programEvents].sort((a, b) => {
            return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
        });
        const nextEvent = sortedEvents[0]; // El evento más reciente

        // Eliminar cualquier banner existente para evitar duplicados
        const existingBanner = document.getElementById('upcoming-event-banner');
        if (existingBanner) {
            existingBanner.remove();
        }

        if (nextEvent) {
            const bannerHTML = `
                <div id="upcoming-event-banner">
                    <i class="material-icons">campaign</i>
                    <div class="event-banner-content">
                        <strong>Último Evento/Tarea:</strong>
                        <span>${nextEvent.description}</span>
                    </div>
                </div>
            `;
            // Insertar el banner al principio del contenedor principal
            scheduleContainer.insertAdjacentHTML('afterbegin', bannerHTML);
        }
    }

    // Nueva función de búsqueda global
    function handleSearch() {
        const searchTerm = searchInput.value.toLowerCase().trim();

        if (searchTerm === '') {
            // Si el término de búsqueda está vacío, vuelve a la última vista activa
            lastViewFunction();
            return;
        }

        // Si hay un término de búsqueda, muestra los resultados de la búsqueda global
        renderGlobalSearchResults(searchTerm);
    }

    function renderGlobalSearchResults(searchTerm) {
        scheduleContainer.innerHTML = `
            <div class="events-container global-search-results-container">
                <div class="controls">
                    <button id="back-from-global-search-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver</button>
                </div>
                <h2>Resultados de la Búsqueda Global para "${searchTerm}"</h2>
                <div id="global-search-results-list"></div>
            </div>
        `;

        const resultsList = document.getElementById('global-search-results-list');
        let results = [];

        // 1. Buscar en Programas de Reunión (tipo 'meeting')
        schedules.filter(s => s.type === 'meeting').forEach(program => {
            const searchableContent = [
                program.fechaTexto, program.temaBiblico, program.presidente, program.oracionInicial,
                program.oracionFinal, program.conductor, program.lector,
                ...(program.tesoros || []).map(a => [a.nombre, a.participante]),
                ...(program.seamos || []).map(a => [a.tipo, a.estudiante, a.ayudante]).flat(),
                ...(program.vida || []).map(a => [a.nombre, a.participante])
            ].flat().filter(Boolean).join(' ').toLowerCase();
            if (searchableContent.includes(searchTerm)) {
                results.push({ type: 'program', id: program.key, title: program.fechaTexto || program.temaBiblico, context: 'Programa de Reunión', action: 'edit-meeting-program' });
            }
        });

        // 2. Buscar en Programas de Salidas de Predicación (tipo 'preaching')
        schedules.filter(s => s.type === 'preaching').forEach(schedule => {
            const searchableContent = [
                schedule.title,
                ...(schedule.outings || []).map(o => [o.location, o.leaders, o.territory]).flat()
            ].flat().filter(Boolean).join(' ').toLowerCase();
            if (searchableContent.includes(searchTerm)) {
                results.push({ type: 'preaching', id: schedule.id, title: schedule.title, context: 'Salida de Predicación', action: 'edit-preaching-schedule' });
            }
        });

        // 3. Buscar en Programas de Audio y Video (tipo 'av')
        schedules.filter(s => s.type === 'av').forEach(schedule => {
            const searchableContent = [
                schedule.title,
                ...(schedule.assignments || []).map(a => [a.video, a.audio, a.mic1, a.mic2, a.platform]).flat()
            ].flat().filter(Boolean).join(' ').toLowerCase();
            if (searchableContent.includes(searchTerm)) {
                results.push({ type: 'av', id: schedule.id, title: schedule.title, context: 'Programa de Audio y Video', action: 'edit-av-schedule' });
            }
        });

        // 4. Buscar en Programas de Acomodadores (tipo 'attendant')
        schedules.filter(s => s.type === 'attendant').forEach(schedule => {
            const searchableContent = [
                schedule.title,
                ...(schedule.assignments || []).map(a => [a.entrance, a.auditorium, a.parking, a.cameras]).flat()
            ].flat().filter(Boolean).join(' ').toLowerCase();
            if (searchableContent.includes(searchTerm)) {
                results.push({ type: 'attendant', id: schedule.id, title: schedule.title, context: 'Programa de Acomodadores', action: 'edit-attendant-schedule' });
            }
        });

        // 5. Buscar en Integrantes
        programMembers.forEach(member => {
            const searchableContent = [
                member.name,
                ...(member.privileges || []).map(p => privilegesMap[p] || p)
            ].flat().filter(Boolean).join(' ').toLowerCase();
            if (searchableContent.includes(searchTerm)) {
                results.push({ type: 'member', id: member.name, title: member.name, context: 'Integrante', action: 'edit-member' });
            }
        });

        // 6. Buscar en Eventos
        programEvents.forEach(event => {
            const searchableContent = event.description.toLowerCase();
            if (searchableContent.includes(searchTerm)) {
                results.push({ type: 'event', id: event.id, title: event.description, context: 'Evento/Tarea', action: 'view-events' });
            }
        });

        // 7. Buscar en Grupos de la Congregación
        congregationGroups.forEach(group => {
            const searchableContent = [
                group.name,
                ...(group.members || []).map(m => parseMemberNameWithRoles(m).baseName)
            ].flat().filter(Boolean).join(' ').toLowerCase();
            if (searchableContent.includes(searchTerm)) {
                results.push({ type: 'group', id: group.id, title: group.name, context: 'Grupo de Congregación', action: 'view-groups' });
            }
        });

        if (results.length === 0) {
            resultsList.innerHTML = '<p class="no-results-message">No se encontraron resultados.</p>';
        } else {
            resultsList.innerHTML = results.map(result => `
                <div class="search-result-item" data-type="${result.type}" data-id="${result.id}" data-action="${result.action}">
                    <span class="result-member-name">${result.title}</span>
                    <span class="result-group-name">${result.context}</span>
                </div>
            `).join('');

            resultsList.addEventListener('click', (e) => {
                const resultItem = e.target.closest('.search-result-item');
                if (!resultItem) return;

                const type = resultItem.dataset.type;
                const id = resultItem.dataset.id;
                const action = resultItem.dataset.action;

                closeSidebar();
                searchInput.value = ''; // Limpiar el input de búsqueda después de navegar

                switch (action) {
                    case 'edit-meeting-program':
                        const programData = programasData[id];
                        if (programData) openEditProgramModal(programData);
                        break;
                    case 'edit-preaching-schedule':
                        const preachingData = schedules.find(s => s.id === id && s.type === 'preaching');
                        if (preachingData) showPreachingOutingEditor(preachingData);
                        break;
                    case 'edit-av-schedule':
                        const avData = schedules.find(s => s.id === id && s.type === 'av');
                        if (avData) showAvProgramEditor(avData);
                        break;
                    case 'edit-attendant-schedule':
                        const attendantData = schedules.find(s => s.id === id && s.type === 'attendant');
                        if (attendantData) showAttendantProgramEditor(attendantData);
                        break;
                    case 'edit-member':
                        showMemberManager();
                        // TODO: Podrías añadir lógica aquí para desplazarte o resaltar al miembro específico
                        break;
                    case 'view-events':
                        showEventsView();
                        // TODO: Podrías añadir lógica aquí para desplazarte o resaltar el evento específico
                        break;
                    case 'view-groups':
                        showCongregationGroupsView();
                        // TODO: Podrías añadir lógica aquí para desplazarte o resaltar el grupo específico
                        break;
                    default:
                        console.warn('Acción de búsqueda desconocida:', action);
                }
            });
        }

        document.getElementById('back-from-global-search-btn').addEventListener('click', () => {
            searchInput.value = ''; // Limpiar el input de búsqueda
            lastViewFunction(); // Volver a la última vista activa
        });
    }

    function toggleEventsSubmenu() {
        const submenu = document.getElementById('events-submenu');
        const icon = document.getElementById('events-toggle-icon');
        submenu.classList.toggle('hidden');
        if (submenu.classList.contains('hidden')) {
            icon.textContent = 'expand_more';
        } else {
            icon.textContent = 'expand_less';
        }
    }

    function toggleCleaningSubmenu() {
        const submenu = document.getElementById('cleaning-submenu');
        const icon = document.getElementById('cleaning-toggle-icon');
        submenu.classList.toggle('hidden');
        if (submenu.classList.contains('hidden')) {
            icon.textContent = 'expand_more';
        } else {
            icon.textContent = 'expand_less';
        }
    }
    // --- Lógica de Eventos y Tareas ---

    function showEventsView() {
        lastViewFunction = showEventsView; // Actualizar la última vista activa
        document.body.classList.add('editor-active'); // Reutilizar clase para la vista
        scheduleContainer.innerHTML = `
            <div class="events-container">
                <div class="controls" style="justify-content: space-between;">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver a la Lista</button>
                    ${isAdmin() ? `
                        <button id="delete-all-events-btn" class="cancel-btn" style="background-color: #c82333; color: white;">
                            <i class="material-icons" style="vertical-align: middle; font-size: 1.2em;">delete_sweep</i>
                            Borrar Todo
                        </button>
                    ` : ''}
                </div>
                <h2>Eventos y Tareas</h2>
                <form id="add-event-form">
                    <input type="text" id="new-event-desc" placeholder="Descripción del evento o tarea" required style="flex-grow: 1;">
                    <button type="submit" class="nav-button">Añadir</button>
                </form>
                <h3>Próximos Eventos</h3>
                <ul id="event-list"></ul>
            </div>
        `;

        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
        document.getElementById('add-event-form').addEventListener('submit', addEvent);
        
        const deleteAllEventsBtn = document.getElementById('delete-all-events-btn');
        if (deleteAllEventsBtn) {
            deleteAllEventsBtn.addEventListener('click', () => {
                showConfirmationModal('Borrar Todos los Eventos', '¿Estás seguro de que quieres eliminar <strong>TODOS</strong> los eventos y tareas? Esta acción es irreversible.', async () => {
                    const batch = db.batch();
                    programEvents.forEach(event => batch.delete(db.collection('events').doc(event.id)));
                    await batch.commit();
                    await loadInitialData(); // Recargar datos
                    showEventsView(); // Re-renderizar la vista
                });
            });
        }
        renderEvents();
    }

    function renderEvents() {
        const list = document.getElementById('event-list'); // programEvents ya está cargado
        if (!list) return;

        // Ordenar: eventos con fecha primero, luego los sin fecha.
        const events = [...programEvents]; // Ya no se necesita ordenar por fecha

        list.innerHTML = events.map((event, index) => {
            // Se elimina la lógica para mostrar la fecha
            return `
                <li class="event-item">
                    <div>
                        <strong>${event.description}</strong>
                    </div>
                    <button class="nav-button" data-id="${event.id}" style="background-color: #dc3545;">Eliminar</button>
                </li>
            `;
        }).join('');

        list.addEventListener('click', async (e) => {
            if (e.target.tagName === 'BUTTON' && e.target.dataset.id) {
                const eventId = e.target.dataset.id;
                await deleteEventFromDB(eventId);
                programEvents = programEvents.filter(event => event.id !== eventId);
                renderEvents();
            }
        });
    }

    async function addEvent(e) {
        e.preventDefault();
        const descInput = document.getElementById('new-event-desc');
        const newEvent = { description: descInput.value, date: null, createdAt: new Date() }; // Guardamos la fecha de creación
        const docRef = await addEventToDB(newEvent);
        programEvents.push({ id: docRef.id, ...newEvent });
        descInput.value = '';
        renderEvents();
    }

    function showCleaningView() {
        lastViewFunction = showCleaningView; // Actualizar la última vista activa
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `
            <div class="events-container">
                <div class="controls">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver a la Lista</button>
                </div>
                <h2>Limpieza Semanal</h2>
                <div id="cleaning-schedule-container" style="padding: 15px;">
                    <div id="cleaning-display-view">
                        <div class="setting-item" style="padding-bottom: 15px; border-bottom: 1px solid #eee; margin-bottom: 15px;">
                            <label for="cleaning-auto-switch" class="switch-label">Modo Automático de Rotación Semanal</label>
                            <label class="switch">
                                <input type="checkbox" id="cleaning-auto-switch">
                                <span class="slider"></span>
                            </label>
                        </div>
                        <p>Grupos de limpieza asignados: <strong id="current-cleaning-group" style="font-size: 1.2em;">No asignado</strong></p>
                        <button id="edit-cleaning-btn" class="nav-button hidden">Editar Manualmente</button>
                        <hr style="margin: 20px 0;">
                        <div id="next-rotation-info" class="hidden">
                            <h4>Próxima Rotación:</h4>
                            <p style="font-size: 1.1em; color: var(--text-light);" id="next-cleaning-group">Calculando...</p>
                            <div id="cleaning-countdown-container" class="hidden" style="margin-top: 10px;">
                                <p class="countdown-label">Tiempo para el cambio:</p>
                                <strong id="cleaning-countdown">--:--:--:--</strong>
                            </div>
                        </div>
                    </div>
                    <div id="cleaning-edit-view" class="hidden">
                        <div class="group-selection-grid">
                            <!-- Los botones de los grupos se cargarán aquí -->
                        </div>
                        <div class="modal-actions" style="justify-content: flex-end; padding: 15px 0 0 0; background: transparent;">
                            <button id="save-cleaning-btn" class="nav-button">Guardar</button>
                            <button id="cancel-cleaning-btn" class="cancel-btn">Cancelar</button>
                        </div>
                    </div>
                </div>
            </div>`;
        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
        renderCleaningSchedule();
    }

    function renderCleaningSuggestions() {
        const contentContainer = document.getElementById('cleaning-suggestions-content');
        const editorContainer = document.getElementById('cleaning-suggestions-editor');
        const canEdit = canEditCleaning();

        let html = `<p>Aquí tienes una lista de tareas recomendadas para mantener nuestro Salón del Reino en las mejores condiciones.</p>`;

        if (cleaningSuggestions.length === 0) {
            html += '<p style="color: var(--text-light);">No hay sugerencias de limpieza definidas.</p>';
        } else {
            html += '<ul style="list-style-type: disc; padding-left: 20px;">';
            cleaningSuggestions.forEach((suggestion, index) => {
                html += `
                    <li class="event-item" data-index="${index}">
                        <span>${suggestion}</span>
                        ${canEdit ? `
                            <div style="display: flex; gap: 5px;">
                                <button class="nav-button edit-suggestion-btn" style="padding: 4px 8px; font-size: 0.8em; background-color: #17a2b8;">Editar</button>
                                <button class="nav-button delete-suggestion-btn" style="padding: 4px 8px; font-size: 0.8em; background-color: #dc3545;">Eliminar</button>
                            </div>
                        ` : ''}
                    </li>`;
            });
            html += '</ul>';
        }
        html += `<p><strong>Recordatorio:</strong> Siempre es bueno revisar si hay algún producto de limpieza que se esté acabando para informar al encargado.</p>`;

        contentContainer.innerHTML = html;
        editorContainer.classList.toggle('hidden', !canEdit);
        renderCleaningInstructions(); // Renderizar también la lista de documentos
    }

    document.getElementById('cleaning-suggestions-content').addEventListener('click', async (e) => {
        const target = e.target;
        const item = target.closest('.event-item');
        if (!item) return;

        const index = parseInt(item.dataset.index, 10);

        if (target.classList.contains('edit-suggestion-btn')) {
            const currentText = cleaningSuggestions[index];
            const newText = prompt('Edita la sugerencia:', currentText);
            if (newText && newText.trim() !== '' && newText !== currentText) {
                cleaningSuggestions[index] = newText.trim();
                await saveCleaningSuggestions(cleaningSuggestions);
                renderCleaningSuggestions();
            }
        }

        if (target.classList.contains('delete-suggestion-btn')) {
            if (confirm('¿Estás seguro de que quieres eliminar esta sugerencia?')) {
                cleaningSuggestions.splice(index, 1);
                await saveCleaningSuggestions(cleaningSuggestions);
                renderCleaningSuggestions();
            }
        }
    });

    document.getElementById('add-suggestion-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = document.getElementById('new-suggestion-text');
        const newText = input.value.trim();
        if (newText) {
            cleaningSuggestions.push(newText);
            await saveCleaningSuggestions(cleaningSuggestions);
            renderCleaningSuggestions();
            input.value = '';
        }
    });

    function renderCleaningInstructions() {
        const listContainer = document.getElementById('cleaning-instructions-list');
        const uploadForm = document.getElementById('upload-instruction-form');
        const canEdit = canEditCleaning();

        uploadForm.classList.toggle('hidden', !canEdit);

        if (cleaningInstructions.length === 0) {
            listContainer.innerHTML = '<p style="color: var(--text-light);">No hay documentos de instrucciones disponibles.</p>';
            return;
        }

        listContainer.innerHTML = cleaningInstructions.map(doc => `
            <div class="event-item">
                <a href="${doc.url}" target="_blank" rel="noopener noreferrer" style="display: flex; align-items: center; gap: 8px; text-decoration: none; color: var(--primary-color);">
                    <i class="material-icons">description</i>
                    <span>${doc.name}</span>
                </a>
                ${canEdit ? `<button class="nav-button delete-instruction-btn" data-id="${doc.id}" data-path="${doc.path}" style="background-color: #dc3545; padding: 4px 8px; font-size: 0.8em;">Eliminar</button>` : ''}
            </div>
        `).join('');
    }

    document.getElementById('upload-instruction-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fileInput = document.getElementById('instruction-file-input');
        const file = fileInput.files[0];
        const progressEl = document.getElementById('upload-progress');

        if (!file) {
            alert('Por favor, selecciona un archivo para subir.');
            return;
        }

        const filePath = `cleaning_instructions/${Date.now()}_${file.name}`;
        const fileRef = storage.ref(filePath);
        const uploadTask = fileRef.put(file);

        uploadTask.on('state_changed', (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            progressEl.textContent = `Subiendo: ${Math.round(progress)}%`;
        }, (error) => {
            console.error("Error al subir archivo:", error);
            alert('Hubo un error al subir el archivo.');
            progressEl.textContent = '';
        }, async () => {
            const downloadURL = await uploadTask.snapshot.ref.getDownloadURL();
            const newInstruction = {
                name: file.name,
                url: downloadURL,
                path: filePath,
                uploadedAt: new Date()
            };
            const docRef = await addCleaningInstruction(newInstruction);
            cleaningInstructions.unshift({ id: docRef.id, ...newInstruction }); // Añadir al principio de la lista
            renderCleaningInstructions();
            fileInput.value = '';
            progressEl.textContent = '¡Subido!';
            setTimeout(() => progressEl.textContent = '', 2000);
        });
    });

    document.getElementById('cleaning-instructions-list').addEventListener('click', async (e) => {
        if (e.target.classList.contains('delete-instruction-btn')) {
            const docId = e.target.dataset.id;
            const filePath = e.target.dataset.path;
            if (confirm('¿Estás seguro de que quieres eliminar este documento?')) {
                try {
                    // Eliminar de Firestore
                    await deleteCleaningInstruction(docId);
                    // Eliminar de Storage
                    await storage.ref(filePath).delete();
                    // Actualizar UI
                    cleaningInstructions = cleaningInstructions.filter(doc => doc.id !== docId);
                    renderCleaningInstructions();
                    alert('Documento eliminado.');
                } catch (error) {
                    console.error("Error al eliminar documento:", error);
                    alert('No se pudo eliminar el documento.');
                }
            }
        }
    });

    function startCleaningCountdown() {
        if (cleaningCountdownInterval) {
            clearInterval(cleaningCountdownInterval);
        }

        const countdownElement = document.getElementById('cleaning-countdown');
        const countdownContainer = document.getElementById('cleaning-countdown-container');
        if (!countdownElement || !countdownContainer) return;

        if (!appConfig.cleaningAutoMode) {
            countdownContainer.classList.add('hidden');
            return;
        }
        countdownContainer.classList.remove('hidden');

        const calculateNextSundayNight = () => {
            const now = new Date();
            const nextSunday = new Date(now);
            const day = now.getDay(); // 0=Dom, 1=Lun, ..., 6=Sáb
            // Calcular días hasta el próximo domingo.
            // Si hoy es domingo y ya pasaron las 9 PM, apuntar al próximo domingo.
            const daysUntilSunday = (day === 0 && now.getHours() >= 21) ? 7 : (7 - day) % 7;

            nextSunday.setDate(now.getDate() + daysUntilSunday);
            nextSunday.setHours(21, 0, 0, 0); // A las 9 PM

            return nextSunday;
        };

        const updateCountdown = () => {
            const now = new Date();
            const nextRotationDate = calculateNextSundayNight();
            const diff = nextRotationDate - now;

            if (diff <= 0) {
                countdownElement.textContent = "Rotando...";
                return;
            }

            const d = Math.floor(diff / (1000 * 60 * 60 * 24));
            const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const s = Math.floor((diff % (1000 * 60)) / 1000);

            countdownElement.textContent = `${d}d ${h}h ${m}m ${s}s`;
        };

        updateCountdown();
        cleaningCountdownInterval = setInterval(updateCountdown, 1000);
    }
    function renderCleaningSchedule() {
        const displayView = document.getElementById('cleaning-display-view');
        const editView = document.getElementById('cleaning-edit-view');
        const groupText = document.getElementById('current-cleaning-group');
        const editBtn = document.getElementById('edit-cleaning-btn');
        const autoSwitch = document.getElementById('cleaning-auto-switch');
        const nextRotationInfo = document.getElementById('next-rotation-info');
        const nextGroupEl = document.getElementById('next-cleaning-group');

        if (!displayView) return;

        const canUserEditCleaning = canEditCleaning();

        // Configurar el interruptor de modo automático
        autoSwitch.checked = !!appConfig.cleaningAutoMode;
        autoSwitch.disabled = !canUserEditCleaning; // Desactivar si no tiene permiso

        // Mostrar/ocultar información de próxima rotación y botón de editar
        nextRotationInfo.classList.toggle('hidden', !appConfig.cleaningAutoMode);
        editBtn.classList.toggle('hidden', !!appConfig.cleaningAutoMode || !canUserEditCleaning);

        // Mostrar grupos asignados
        const assignedGroups = Array.isArray(appConfig.cleaningGroup) 
            ? appConfig.cleaningGroup 
            : (appConfig.cleaningGroup ? [appConfig.cleaningGroup] : []);
        groupText.textContent = assignedGroups.length > 0 ? assignedGroups.join(', ') : 'No asignado';

        // Calcular y mostrar la próxima rotación si el modo automático está activo
        if (appConfig.cleaningAutoMode && congregationGroups.length > 1 && nextGroupEl) {
            let currentIndex = appConfig.cleaningRotationIndex !== undefined ? appConfig.cleaningRotationIndex : -2;
            let nextRotationStartIndex = (currentIndex + 2) % congregationGroups.length;
            const nextGroup1 = congregationGroups[nextRotationStartIndex];
            const nextGroup2 = congregationGroups[(nextRotationStartIndex + 1) % congregationGroups.length];
            if (nextGroup1 && nextGroup2) {
                nextGroupEl.textContent = `${nextGroup1.name} y ${nextGroup2.name}`;
            }
            startCleaningCountdown(); // Iniciar o actualizar el contador
        } else {
            document.getElementById('cleaning-countdown-container').classList.add('hidden');
        }

        // Event listener para el interruptor
        autoSwitch.onchange = async () => {
            appConfig.cleaningAutoMode = autoSwitch.checked;
            await db.collection('appData').doc('config').set({ cleaningAutoMode: appConfig.cleaningAutoMode }, { merge: true });
            if (appConfig.cleaningAutoMode) {
                await updateCleaningScheduleAutomatically(); // Forzar actualización al activar
            }
            renderCleaningSchedule(); // Re-renderizar la vista
        };

        // Event listener para el botón de editar manual
        editBtn.onclick = () => {
            displayView.classList.add('hidden');
            editView.classList.remove('hidden');
            renderGroupButtonsForManualSelection();
        };

        document.getElementById('cancel-cleaning-btn').onclick = () => {
            displayView.classList.remove('hidden');
            editView.classList.add('hidden');
        };

        document.getElementById('save-cleaning-btn').onclick = async () => {
            const selectedButtons = editView.querySelectorAll('.group-select-btn.active');
            const newGroups = Array.from(selectedButtons).map(btn => btn.dataset.groupName);

            await db.collection('appData').doc('config').set({ cleaningGroup: newGroups }, { merge: true });
            appConfig.cleaningGroup = newGroups;

            groupText.textContent = newGroups.length > 0 ? newGroups.join(', ') : 'No asignado';
            displayView.classList.remove('hidden');
            editView.classList.add('hidden');
            alert(`Se ha asignado la limpieza a: ${newGroups.join(', ')}.`);
            showCleaningAlert(); // Actualizar la alerta flotante
        };
    }

    function renderGroupButtonsForManualSelection() {
        const container = document.querySelector('#cleaning-edit-view .group-selection-grid');
        if (!container) return;

        const assignedGroups = Array.isArray(appConfig.cleaningGroup) 
            ? appConfig.cleaningGroup 
            : (appConfig.cleaningGroup ? [appConfig.cleaningGroup] : []);

        container.innerHTML = congregationGroups.map((group, index) => {
            const isActive = assignedGroups.includes(group.name);
            return `<button class="group-select-btn color-${(index % 6) + 1} ${isActive ? 'active' : ''}" data-group-name="${group.name}">${group.name}</button>`;
        }).join('');

        container.onclick = (e) => {
            const button = e.target.closest('.group-select-btn');
            if (!button) return;
            button.classList.toggle('active');
        };
    }
    // --- Lógica de la Vista de Territorios ---

    function showTerritoriesView() {
        document.body.classList.add('editor-active'); // Reutilizar clase para la vista
        scheduleContainer.innerHTML = `
            <div class="territories-container" style="background-color: var(--card-background); padding: 30px; border-radius: var(--border-radius);">
                <div class="controls">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver a la Lista</button>
                </div>
                <h2>Territorios</h2>
                <iframe 
                    src="https://www.google.com/maps/d/embed?mid=1TeIhf3RcIRtq9j_ZLhwhooSIp1eGxAQ" 
                    width="100%" 
                    height="600" 
                    style="border:none; border-radius: 8px;">
                </iframe>
            </div>
        `;
        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
    }

    function showPreachingOutingEditor(data) {
        lastViewFunction = () => showPreachingOutingEditor(data); // Actualizar la última vista activa, capturando los datos
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `
            <div class="events-container preaching-creator-form">
                <div class="controls">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver a la Lista</button>
                </div>
                <h2>Editar Programa de Salidas</h2>
                <form id="add-preaching-form" data-original-key="${data.id}">
                    <fieldset style="border: none; padding: 0; margin-bottom: 20px;">
                        <label for="preaching-week-title">Título del Programa de Salidas:</label>
                        <input type="text" id="preaching-week-title" value="${data.title}" required>
                    </fieldset>
                    <div id="preaching-outings-container"></div>
                    <button type="button" id="add-outing-btn" class="add-field-btn">Añadir Salida</button>
                    <hr style="margin: 20px 0;">
                    <button type="submit" class="nav-button">Guardar Cambios</button>
                </form>
            </div>
        `;
        document.getElementById('back-to-cards-btn').addEventListener('click', () => renderSchedules('preaching'));
        document.getElementById('add-outing-btn').addEventListener('click', addPreachingOutingField);
        document.getElementById('add-preaching-form').addEventListener('submit', handleSavePreachingSchedule);
        data.outings.forEach(outing => addPreachingOutingField(outing));
    }

    // --- Lógica para Crear Salida de Predicación ---

    function showPreachingOutingCreator() {
        lastViewFunction = showPreachingOutingCreator; // Actualizar la última vista activa
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `
            <div class="events-container preaching-creator-form"> <!-- Usamos una clase específica para el formulario -->
                <div class="controls">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver a la Lista</button>
                </div>
                <h2>Crear Programa de Salidas Semanal</h2>
                <form id="add-preaching-form">
                    <fieldset style="border: none; padding: 0; margin-bottom: 20px;">
                        <label for="preaching-week-title">Título del Programa de Salidas:</label>
                        <input type="text" id="preaching-week-title" placeholder="Ej: Salidas del 1 al 7 de Septiembre" required>
                    </fieldset>
                    
                    <div id="preaching-outings-container"></div>

                    <button type="button" id="add-outing-btn" class="add-field-btn">Añadir Salida</button>
                    <hr style="margin: 20px 0;">
                    <button type="submit" class="nav-button">Guardar Programa de Salidas</button>
                </form>
            </div>
        `;
        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
        document.getElementById('add-outing-btn').addEventListener('click', addPreachingOutingField);
        document.getElementById('add-preaching-form').addEventListener('submit', handleSavePreachingSchedule);
        addPreachingOutingField(); // Añadir el primer campo por defecto
    }

    function addPreachingOutingField(outing = {}) {
        const container = document.getElementById('preaching-outings-container');
        const group = document.createElement('div');
        group.className = 'preaching-outing-group';
        group.innerHTML = `
            <div class="form-group"><label for="outing-date">Fecha:</label><input type="date" class="outing-date" value="${outing.date || ''}" required></div>
            <div class="form-group"><label for="outing-time">Hora:</label><input type="time" class="outing-time" value="${outing.time || ''}" required></div>
            <div class="form-group"><label for="outing-location">Punto de Encuentro:</label><input type="text" class="outing-location" value="${outing.location || ''}" required></div>
            <div class="form-group"><label for="outing-leaders">Encargados:</label><input type="text" class="outing-leaders" value="${outing.leaders || ''}" required></div>
            <div class="form-group"><label for="outing-territory">N° Territorio:</label><input type="text" class="outing-territory" value="${outing.territory || ''}" placeholder="Opcional"></div>
            <button type="button" class="remove-assignment-btn" style="position: absolute; top: 5px; right: 5px;"><i class="material-icons">close</i></button>
        `;
        container.appendChild(group);
        group.querySelector('.remove-assignment-btn').addEventListener('click', () => group.remove());
    }

    async function handleSavePreachingSchedule(e) {
        e.preventDefault();
        const form = e.target;
        const originalKey = form.dataset.originalKey;
        const title = document.getElementById('preaching-week-title').value;
        const outings = [];
        document.querySelectorAll('.preaching-outing-group').forEach(group => {
            outings.push({
                date: group.querySelector('.outing-date').value,
                time: group.querySelector('.outing-time').value,
                location: group.querySelector('.outing-location').value,
                leaders: group.querySelector('.outing-leaders').value,
                territory: group.querySelector('.outing-territory').value,
            });
        });

        // Si es una edición, usa la clave original. Si es nuevo, crea una nueva.
        const key = originalKey || title.replace(/\s+/g, '-').toLowerCase() + '-' + Date.now();
        const firstDate = outings.length > 0 ? outings.sort((a, b) => new Date(a.date) - new Date(b.date))[0].date : new Date().toISOString().split('T')[0];
        const scheduleData = { id: key, title, outings, date: firstDate, type: 'preaching' };

        await savePreachingSchedule(key, scheduleData);
        alert('Programa de salidas guardado con éxito.');

        // Recargar los datos y mostrar la lista actualizada
        await loadInitialData();
        renderSchedules('preaching');
    }

    function showProgramEditor() {
        lastViewFunction = showProgramEditor; // Actualizar la última vista activa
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
        if (cleaningCountdownInterval) {
            clearInterval(cleaningCountdownInterval); // Detener el contador al salir de la vista
            cleaningCountdownInterval = null;
        }
        if (scheduleObserver) { // Desconectar observer al salir de la vista de programas
            scheduleObserver.disconnect();
            scheduleObserver = null;
        }
        lastViewFunction = showMainSelectionView; // Al volver a la vista de tarjetas, se considera la vista principal
        document.body.classList.remove('editor-active');
        showMainSelectionView();
    }

    function showStatsView() {
        lastViewFunction = showStatsView; // Actualizar la última vista activa
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `
            <div class="stats-container">
                <div class="controls" style="justify-content: space-between;">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver a la Lista</button>
                    ${canEditMeetings() ? `
                        <button id="reset-stats-btn" class="cancel-btn" style="background-color: #c82333; color: white;">
                            <i class="material-icons" style="vertical-align: middle; font-size: 1.2em;">delete_sweep</i>
                            Borrar Historial
                        </button>
                    ` : ''}
                </div>
                <h2>Estadísticas de Participación</h2>
                <div id="stats-list"></div>
            </div>
        `;
        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);

        const resetBtn = document.getElementById('reset-stats-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                showConfirmationModal('Borrar Historial de Estadísticas', '¿Estás seguro de que quieres borrar <strong>TODO</strong> el historial de participaciones? Las estadísticas se reiniciarán a cero. Esta acción es irreversible.', async () => {
                    await saveHistory({}); // Guarda un objeto vacío en el historial
                    await loadInitialData(); // Recarga los datos para que assignmentHistory esté vacío
                    renderStats(); // Vuelve a renderizar las estadísticas (que ahora estarán vacías)
                });
            });
        }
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
        // Nuevos privilegios para A/V y Acomodadores
        av_video: 'A/V: Video',
        av_audio: 'A/V: Audio',
        av_mic: 'A/V: Micrófonos',
        av_platform: 'A/V: Plataforma',
        attendant_entrance: 'Acomodador: Entrada',
        attendant_auditorium: 'Acomodador: Auditorio',
        attendant_parking: 'Acomodador: Estacionamiento',
        attendant_cameras: 'Acomodador: Cámaras',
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
        lastViewFunction = showMemberManager; // Actualizar la última vista activa
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `
            <div class="member-manager-container">
                <div class="controls" style="justify-content: space-between;">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver a la Lista</button>
                    ${canManageMembers() ? `
                        <button id="delete-all-members-btn" class="cancel-btn" style="background-color: #c82333; color: white;">
                            <i class="material-icons" style="vertical-align: middle; font-size: 1.2em;">delete_sweep</i>
                            Borrar Todos
                        </button>
                    ` : ''}
                </div>
                <h2>Gestionar Integrantes y Privilegios</h2>
                <form id="add-member-form">
                    <input type="text" id="new-member-name" placeholder="Nombre del integrante" required>
                    <fieldset id="privileges-fieldset" style="border: none; padding: 0; margin-top: 15px;">
                        <div id="privileges-header" class="collapsible-header">
                            <legend style="padding: 0; font-weight: bold; color: var(--primary-color);">Privilegios</legend>
                            <i class="material-icons" id="privileges-toggle-icon">expand_more</i>
                        </div>
                        <div id="privileges-content" class="hidden privileges-grid-container">
                            <div class="privileges-grid">
                            ${Object.keys(privilegesMap).map(key => `
                                <label>
                                    <input type="checkbox" name="privilege" value="${key}">
                                    ${privilegesMap[key]}
                                </label>
                            `).join('')}
                            </div>
                        </div>
                    </fieldset>
                    <button type="submit" class="nav-button" style="margin-top: 15px;">Añadir</button>
                </form>
                <h3>Lista de Integrantes</h3>
                <div id="member-list"></div>

                <hr style="margin: 30px 0;">

                <div id="groups-section-container">
                    <div id="groups-header" style="cursor: pointer; display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid #eee;">
                        <h3>Grupos de la Congregación</h3>
                        <i class="material-icons" id="groups-toggle-icon">expand_more</i>
                    </div>
                    <div id="groups-content" class="hidden" style="padding: 15px;">
                        <form id="add-group-form" style="display: flex; gap: 10px; margin-bottom: 20px;">
                            <input type="text" id="new-group-name" placeholder="Nombre del nuevo grupo" required style="flex-grow: 1; padding: 10px; border: 1px solid #ccc; border-radius: var(--border-radius);">
                            <button type="submit" class="nav-button">Crear Grupo</button>
                        </form>
                        
                        <div id="congregation-groups-list"></div>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
        document.getElementById('add-member-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const nameInput = document.getElementById('new-member-name');
            const name = nameInput.value.trim();
            const selectedPrivileges = Array.from(document.querySelectorAll('input[name="privilege"]:checked')).map(cb => cb.value);
            if (name && !programMembers.find(m => m.name === name)) {
                const newMember = { name, privileges: selectedPrivileges };
                await saveMember(name, newMember);
                programMembers.push(newMember);
                nameInput.value = '';
                document.querySelectorAll('input[name="privilege"]:checked').forEach(cb => cb.checked = false);
                renderMembers();
            }
        });
        document.getElementById('privileges-header').addEventListener('click', togglePrivilegesSection);
        document.getElementById('groups-header').addEventListener('click', toggleGroupsSection);
        document.getElementById('add-group-form').addEventListener('submit', handleAddGroup);

        const deleteAllMembersBtn = document.getElementById('delete-all-members-btn');
        if (deleteAllMembersBtn) {
            deleteAllMembersBtn.addEventListener('click', () => {
                showConfirmationModal('Borrar Todos los Integrantes', '¿Estás seguro de que quieres eliminar a <strong>TODOS</strong> los integrantes? Esto también los quitará de los grupos de congregación. Esta acción es irreversible.', async () => {
                    const batch = db.batch();
                    programMembers.forEach(member => batch.delete(db.collection('members').doc(member.name)));
                    await batch.commit();
                    await loadInitialData(); // Recargar datos
                    showMemberManager(); // Re-renderizar la vista
                });
            });
        }
        renderMembers();
        renderCongregationGroups();
    }

    function showCongregationGroupsView() {
        lastViewFunction = showCongregationGroupsView; // Actualizar la última vista activa
        document.body.classList.add('editor-active'); 
        const isLoggedIn = canManageMembers(); // Usar la función de permiso
        scheduleContainer.innerHTML = `
            <div class="member-manager-container">
                <div class="controls">
                    <button id="download-groups-pdf-btn" class="nav-button" style="background-color: #17a2b8;"><i class="material-icons" style="vertical-align: middle; font-size: 1.2em; margin-right: 5px;">picture_as_pdf</i>Descargar PDF</button>
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver a la Lista</button>
                </div>
                <h2>Grupos de la Congregación</h2>
                <div id="group-filter-controls" style="display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; align-items: center; padding: 10px; background-color: var(--background-color); border-radius: var(--border-radius);">
                    <input type="text" id="group-member-search" placeholder="Buscar por nombre..." style="flex-grow: 1; padding: 10px; border: 1px solid #ccc; border-radius: var(--border-radius);">
                    <div class="filter-buttons" style="display: flex; gap: 5px;">
                        <button class="filter-btn active" data-filter="all">Todos</button>
                        <button class="filter-btn role-a" data-filter="A">Ancianos</button>
                        <button class="filter-btn role-sm" data-filter="SM">S.M.</button>
                        <button class="filter-btn role-pr" data-filter="PR">Precursores</button>
                    </div>
                    <div id="role-counters-container" style="display: flex; gap: 20px; width: 100%; margin-top: 15px; justify-content: center; padding-top: 10px; border-top: 1px solid var(--background-color);">
                        <div class="role-counter">Ancianos: <strong id="ancianos-count">0</strong></div>
                        <div class="role-counter">S.M.: <strong id="sm-count">0</strong></div>
                        <div class="role-counter">Precursores: <strong id="pr-count">0</strong></div>
                        <div class="role-counter total-publishers">Total de Publicadores: <strong id="publishers-count">0</strong></div>
                    </div>
                </div>
                ${isLoggedIn ? `<form id="add-group-form" style="display: flex; gap: 10px; margin-bottom: 20px;"><input type="text" id="new-group-name" placeholder="Nombre del nuevo grupo" required style="flex-grow: 1; padding: 10px; border: 1px solid #ccc; border-radius: var(--border-radius);"><button type="submit" class="nav-button">Crear Grupo</button></form>` : ''}
                <div id="congregation-groups-list"></div>
                <div id="group-search-results" class="hidden"></div>
            </div>`;
        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
        document.getElementById('download-groups-pdf-btn').addEventListener('click', downloadGroupsAsPdf);
        document.getElementById('group-member-search').addEventListener('input', applyCongregationGroupFilter);
        document.querySelector('.filter-buttons').addEventListener('click', handleFilterButtonClick);
        if (isLoggedIn) {
            document.getElementById('add-group-form').addEventListener('submit', handleAddGroup);
        }
        renderCongregationGroups();
        updateRoleCounters();
    }
    // --- Lógica para el modal de edición de privilegios (guardado automático al cerrar) ---
    const editPrivilegesModal = document.getElementById('edit-privileges-modal');

    // Clic en el fondo o en el botón 'X'
    editPrivilegesModal.addEventListener('click', (e) => {
        if (e.target === editPrivilegesModal || e.target.classList.contains('close-modal-btn')) {
            handleSavePrivileges();
        }
    });

    // Clic en el botón 'Cancelar' (que ahora también guarda)
    document.getElementById('cancel-edit-privileges').addEventListener('click', () => {
        handleSavePrivileges();
    });

    function renderMembers() {
        const container = document.getElementById('member-list');
        if (!container) return;
        const members = [...programMembers]; // Usar la variable global
        container.innerHTML = members.map((member, index) => {
            const memberDiv = document.createElement('div');
            memberDiv.className = 'member-item';
            const privilegesText = member.privileges && member.privileges.length > 0
                ? member.privileges.map(p => privilegesMap[p] || p).join(', ')
                : 'Sin privilegios asignados';
            memberDiv.innerHTML = `
                <div style="flex-grow: 1;">
                    <strong>${member.name}</strong>
                    <div style="font-size: 0.8em; color: #666;">${privilegesText}</div>
                </div>
                <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 10px;">
                    <button class="nav-button edit-member-btn" data-name="${member.name}" style="background-color: #17a2b8; margin-right: 5px;">Editar</button>
                    <button class="nav-button delete-member-btn" data-name="${member.name}" style="background-color: #dc3545;">Eliminar</button>
                </div>
            `;
            return memberDiv.outerHTML;
        }).join('');

        container.addEventListener('click', async (e) => {
            if (e.target.classList.contains('delete-member-btn')) {
                const memberName = e.target.dataset.name;
                if (confirm(`¿Estás seguro de que quieres eliminar a ${memberName}?`)) {
                    await deleteMember(memberName);
                    programMembers = programMembers.filter(m => m.name !== memberName);
                    renderMembers();
                }
            } else if (e.target.classList.contains('edit-member-btn')) {
                const memberName = e.target.dataset.name;
                const member = programMembers.find(m => m.name === memberName);
                if (member) {
                    openPrivilegesEditor(member);
                }
            }
        });
    }

    function openPrivilegesEditor(member) {
        const modal = document.getElementById('edit-privileges-modal');
        const title = document.getElementById('edit-privileges-title');
        const grid = document.getElementById('edit-privileges-grid');
        const form = document.getElementById('edit-privileges-form');

        title.textContent = `Editar Privilegios de ${member.name}`;
        form.dataset.memberName = member.name;

        grid.innerHTML = Object.keys(privilegesMap).map(key => {
            const isChecked = member.privileges.includes(key);
            return `
                <label>
                    <input type="checkbox" name="privilege" value="${key}" ${isChecked ? 'checked' : ''}>
                    ${privilegesMap[key]}
                </label>
            `;
        }).join('');

        modal.classList.remove('hidden');
    }

    async function handleSavePrivileges() {
        const form = document.getElementById('edit-privileges-form');
        const memberName = form.dataset.memberName;
        const member = programMembers.find(m => m.name === memberName);
        if (!member) return;

        member.privileges = Array.from(document.querySelectorAll('#edit-privileges-form input[name="privilege"]:checked')).map(cb => cb.value);
        await saveMember(memberName, { name: member.name, privileges: member.privileges });
        document.getElementById('edit-privileges-modal').classList.add('hidden');
        renderMembers();
    }

    function togglePrivilegesSection() {
        const content = document.getElementById('privileges-content');
        const icon = document.getElementById('privileges-toggle-icon');
        content.classList.toggle('hidden');
        icon.textContent = content.classList.contains('hidden') ? 'expand_more' : 'expand_less';
    }
    function toggleGroupsSection() {
        const content = document.getElementById('groups-content');
        const icon = document.getElementById('groups-toggle-icon');
        content.classList.toggle('hidden');
        icon.textContent = content.classList.contains('hidden') ? 'expand_more' : 'expand_less';
    }

    async function handleAddGroup(e) {
        e.preventDefault();
        const input = document.getElementById('new-group-name');
        const groupName = input.value.trim();
        if (!groupName) return;

        const newGroupId = groupName.replace(/\s+/g, '-').toLowerCase() + '-' + Date.now();
        const newGroup = {
            id: newGroupId,
            name: groupName,
            members: []
        };

        await saveCongregationGroup(newGroupId, newGroup);
        congregationGroups.push(newGroup);
        renderCongregationGroups();
        input.value = '';
    }

    // --- Funciones de ayuda para los nombramientos en los grupos ---
    function parseMemberNameWithRoles(fullName) {
        const nameMatch = fullName.match(/^([^()]+)/);
        const baseName = nameMatch ? nameMatch[0].trim() : fullName;
        const roles = (fullName.match(/\(([^)]+)\)/g) || []).map(r => r.replace(/[()]/g, ''));
        return { baseName, roles };
    }

    function buildMemberNameWithRoles(baseName, roles) {
        if (roles.length === 0) return baseName;
        // Mantenemos un orden consistente para los nombramientos
        const roleOrder = ['Sup.', 'Aux.', 'A', 'SM', 'PR'];
        const sortedRoles = roles.sort((a, b) => {
            const indexA = roleOrder.indexOf(a);
            const indexB = roleOrder.indexOf(b);
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
        });
        return `${baseName} ${sortedRoles.map(r => `(${r})`).join('')}`;
    }

    // --- Función para el modal de confirmación ---
    function showConfirmationModal(title, message, onConfirm) {
        const modal = document.getElementById('confirmation-modal');
        const modalTitle = document.getElementById('confirmation-modal-title');
        const modalBody = document.getElementById('confirmation-modal-body');
        const confirmBtn = document.getElementById('confirm-action-btn');
        const cancelBtn = document.getElementById('cancel-action-btn');

        modalTitle.textContent = title;
        modalBody.innerHTML = message; // Usamos innerHTML para poder usar <strong>

        // Clonamos el botón para limpiar listeners previos y evitar ejecuciones múltiples
        const newConfirmBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);

        newConfirmBtn.onclick = () => {
            onConfirm();
            modal.classList.add('hidden');
        };

        cancelBtn.onclick = () => modal.classList.add('hidden');
        modal.classList.remove('hidden');
    }

    // --- Función para la Notificación Toast ---
    function showToast(message, duration = 3000) {
        const toast = document.getElementById('toast-notification');
        const toastMessage = document.getElementById('toast-message');

        if (!toast || !toastMessage) return;

        toastMessage.textContent = message;
        toast.classList.remove('hidden');
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.classList.add('hidden'), 500); // Espera a que la animación de fade-out termine
        }, duration);
    }
    function updateRoleCounters() {
        let ancianos = 0;
        let ministeriales = 0;
        let precursores = 0;
        const allPublishers = new Set();
    
        congregationGroups.forEach(group => {
            group.members.forEach(memberName => {
                const { baseName, roles } = parseMemberNameWithRoles(memberName);
                // Añadir al Set para contar publicadores únicos
                allPublishers.add(baseName);

                if (roles.includes('A')) ancianos++;
                if (roles.includes('SM')) ministeriales++;
                if (roles.includes('PR')) precursores++;
            });
        });
    
        const ancianosCountEl = document.getElementById('ancianos-count');
        const smCountEl = document.getElementById('sm-count');
        const prCountEl = document.getElementById('pr-count');
        const pubCountEl = document.getElementById('publishers-count');

        if (ancianosCountEl) ancianosCountEl.textContent = ancianos;
        if (smCountEl) smCountEl.textContent = ministeriales;
        if (prCountEl) prCountEl.textContent = precursores;
        if (pubCountEl) pubCountEl.textContent = allPublishers.size;
    }

    function handleFilterButtonClick(e) {
        const button = e.target.closest('.filter-btn');
        if (!button) return;

        // Gestionar la clase 'active'
        document.querySelectorAll('.filter-buttons .filter-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        applyCongregationGroupFilter();
    }

    function applyCongregationGroupFilter() {
        const searchText = document.getElementById('group-member-search').value.toLowerCase();
        const activeFilterButton = document.querySelector('.filter-buttons .filter-btn.active');
        const roleFilter = activeFilterButton ? activeFilterButton.dataset.filter : 'all';

        const groupListContainer = document.getElementById('congregation-groups-list');
        const searchResultsContainer = document.getElementById('group-search-results');

        // Si no hay texto de búsqueda y el filtro es "Todos", mostrar la vista normal
        if (searchText === '' && roleFilter === 'all') {
            groupListContainer.classList.remove('hidden');
            searchResultsContainer.classList.add('hidden');
            searchResultsContainer.innerHTML = '';
            return;
        }

        // Si hay búsqueda, ocultar la vista normal y mostrar los resultados
        groupListContainer.classList.add('hidden');
        searchResultsContainer.classList.remove('hidden');

        let resultsHTML = '';
        let matchCount = 0;

        congregationGroups.forEach(group => {
            group.members.forEach(memberName => {
                const { baseName, roles } = parseMemberNameWithRoles(memberName);
                const nameMatch = baseName.toLowerCase().includes(searchText);
                const roleMatch = roleFilter === 'all' || roles.includes(roleFilter);

                if (nameMatch && roleMatch) {
                    matchCount++;
                    resultsHTML += `
                        <div class="search-result-item">
                            <span class="result-member-name">${baseName}</span>
                            <span class="result-group-name">${group.name}</span>
                        </div>`;
                }
            });
        });

        searchResultsContainer.innerHTML = matchCount > 0 ? resultsHTML : '<p class="no-results-message">No se encontraron coincidencias.</p>';
    }

    async function downloadGroupsAsPdf() {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
            orientation: 'p',
            unit: 'mm',
            format: 'a4'
        });

        let ancianos = 0, ministeriales = 0, precursores = 0;
        const allPublishers = new Set();

        congregationGroups.forEach(group => {
            group.members.forEach(memberName => {
                const { baseName, roles } = parseMemberNameWithRoles(memberName);
                allPublishers.add(baseName);
                if (roles.includes('A')) ancianos++;
                if (roles.includes('SM')) ministeriales++;
                if (roles.includes('PR')) precursores++;
            });
        });

        // Crear un contenedor temporal para renderizar el HTML
        const tempContainer = document.createElement('div');
        tempContainer.style.position = 'absolute';
        tempContainer.style.left = '-9999px'; // Moverlo fuera de la pantalla
        tempContainer.style.width = '800px'; // Ancho fijo para consistencia

        // El mismo contenido HTML que se usaba para imprimir
        tempContainer.innerHTML = `
            <style>
                body { font-family: sans-serif; margin: 20px; color: #333; }
                h1, h2 { text-align: center; color: #333; }
                .print-container { max-width: 800px; margin: auto; background-color: white; padding: 20px; }
                .summary { display: flex; justify-content: space-around; padding: 10px; background-color: #f4f4f4; border-radius: 8px; margin-bottom: 20px; }
                .summary-item { text-align: center; }
                .summary-item strong { font-size: 1.2em; }
                .groups-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
                .group-card { border: 1px solid #ccc; border-radius: 8px; padding: 15px; break-inside: avoid; }
                .group-card h3 { margin-top: 0; border-bottom: 1px solid #eee; padding-bottom: 5px; }
                ul { list-style: none; padding: 0; }
                li { padding: 4px 0; border-bottom: 1px solid #f0f0f0; }
                li:last-child { border-bottom: none; }
                .role-sup { font-weight: bold; color: #0056b3; }
                .role-aux { font-weight: 500; color: #1e7e34; }
                .roles { font-size: 0.8em; color: #666; margin-left: 8px; }
            </style>
            <div class="print-container">
                <h1>Grupos de la Congregación</h1>
                <div class="summary">
                    <div class="summary-item">Total de Publicadores<br><strong>${allPublishers.size}</strong></div>
                    <div class="summary-item">Ancianos<br><strong>${ancianos}</strong></div>
                    <div class="summary-item">Siervos Ministeriales<br><strong>${ministeriales}</strong></div>
                    <div class="summary-item">Precursores Regulares<br><strong>${precursores}</strong></div>
                </div>
                <div class="groups-grid">
                    ${congregationGroups.map(group => `
                        <div class="group-card">
                            <h3>${group.name}</h3>
                            <ul>
                                ${group.members.slice().sort((a, b) => {
                                    const rolesA = parseMemberNameWithRoles(a).roles;
                                    const rolesB = parseMemberNameWithRoles(b).roles;
                                    const isSupA = rolesA.includes('Sup.');
                                    const isSupB = rolesB.includes('Sup.');
                                    const isAuxA = rolesA.includes('Aux.');
                                    const isAuxB = rolesB.includes('Aux.');
                                    if (isSupA) return -1; if (isSupB) return 1;
                                    if (isAuxA) return -1; if (isAuxB) return 1;
                                    return a.localeCompare(b);
                                }).map(memberName => {
                                    const { baseName, roles } = parseMemberNameWithRoles(memberName);
                                    let itemClass = '';
                                    if (roles.includes('Sup.')) itemClass = 'role-sup';
                                    if (roles.includes('Aux.')) itemClass = 'role-aux';
                                    const rolesText = roles.length > 0 ? `(${roles.join(', ')})` : '';
                                    return `<li class="${itemClass}">${baseName} <span class="roles">${rolesText}</span></li>`;
                                }).join('')}
                            </ul>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        document.body.appendChild(tempContainer);

        try {
            const canvas = await html2canvas(tempContainer.querySelector('.print-container'), {
                scale: 2, // Aumentar la escala para mejor resolución
                useCORS: true
            });
            const imgData = canvas.toDataURL('image/png');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = imgWidth / imgHeight;
            let newWidth = pdfWidth;
            let newHeight = newWidth / ratio;

            if (newHeight > pdfHeight) {
                newHeight = pdfHeight;
                newWidth = newHeight * ratio;
            }

            const x = (pdfWidth - newWidth) / 2;
            const y = (pdfHeight - newHeight) / 2;

            pdf.addImage(imgData, 'PNG', x, y, newWidth, newHeight);
            pdf.save('lista-de-grupos.pdf');
        } catch (error) {
            console.error("Error al generar el PDF de los grupos:", error);
            alert("Hubo un problema al generar el PDF. Por favor, inténtalo de nuevo.");
        } finally {
            document.body.removeChild(tempContainer);
        }
    }

    function renderCongregationGroups() {
        const container = document.getElementById('congregation-groups-list');
        const isLoggedIn = canManageMembers(); // Usar la función de permiso
        if (!container) return;

        container.innerHTML = congregationGroups.map(group => {
            const unassignedMembers = programMembers.filter(pm => !congregationGroups.some(g => g.members.includes(pm.name)));
            const deleteButtonHTML = isLoggedIn ? `<button class="remove-assignment-btn delete-group-btn"><i class="material-icons">delete_forever</i></button>` : '';
            const addMemberHTML = isLoggedIn ? `
                <div style="display: flex; gap: 10px; margin-top: 10px;">
                    <select class="add-member-to-group-select" style="flex-grow: 1; padding: 8px; border-radius: var(--border-radius);">
                        <option value="">Añadir miembro...</option>
                        ${unassignedMembers.map(m => `<option value="${m.name}">${m.name}</option>`).join('')}
                    </select>
                    <button class="nav-button add-member-to-group-btn">Añadir</button>
                </div>
            ` : '';

            const appointmentTypes = { 
                'Sup.': 'Superintendente de Grupo',
                'Aux.': 'Auxiliar de Grupo',
                'A': 'Anciano', 
                'SM': 'Siervo Ministerial', 
                'PR': 'Precursor Regular' 
            };
            const groupSpecificRoles = ['Sup.', 'Aux.']; // Roles que son específicos del grupo

            return `
                <div class="assignment-group" data-group-id="${group.id}">
                    <h4 style="display: flex; justify-content: space-between; align-items: center;">
                        ${group.name}
                        ${deleteButtonHTML}
                    </h4>
                    <ul class="group-member-list">
                        ${group.members.slice().sort((a, b) => {
                            const rolesA = (a.match(/\(([^)]+)\)/g) || []).map(r => r.replace(/[()]/g, ''));
                            const rolesB = (b.match(/\(([^)]+)\)/g) || []).map(r => r.replace(/[()]/g, ''));
                            const isSupA = rolesA.includes('Sup.');
                            const isSupB = rolesB.includes('Sup.');
                            const isAuxA = rolesA.includes('Aux.');
                            const isAuxB = rolesB.includes('Aux.');

                            if (isSupA) return -1;
                            if (isSupB) return 1;
                            if (isAuxA) return -1;
                            if (isAuxB) return 1;

                            return a.localeCompare(b);
                        }).map(memberName => {
                            const { roles } = parseMemberNameWithRoles(memberName);
                            const isSup = roles.includes('Sup.');
                            const isAux = roles.includes('Aux.');
                            let itemClass = 'group-member-item';
                            if (isSup) itemClass += ' is-superintendent';
                            if (isAux) itemClass += ' is-auxiliary';
                            return `<li class="${itemClass}" data-full-name="${memberName}">
                                <span class="member-name-display">${parseMemberNameWithRoles(memberName).baseName}</span>
                                <div class="member-actions">
                                    <div class="appointment-badges">
                                        ${Object.keys(appointmentTypes).map(type => {
                                            const { roles } = parseMemberNameWithRoles(memberName);
                                            const hasRole = roles.includes(type);
                                            const isEditable = isLoggedIn && !groupSpecificRoles.includes(type) ? 'editable' : '';
                                            
                                            // No mostrar las insignias de Sup. y Aux. si no están activas, ya que tienen sus propios botones.
                                            if (groupSpecificRoles.includes(type) && !hasRole) return '';
                                            return `<span class="appointment-badge role-${type.toLowerCase()} ${hasRole ? 'active' : ''} ${isEditable}" data-role="${type}" title="${appointmentTypes[type]}">${type}</span>`;
                                        }).join('')}
                                    </div>
                                    ${isLoggedIn ? `
                                        <div class="actions-dropdown">
                                            <button class="actions-dropdown-toggle"><i class="material-icons">more_vert</i></button>
                                            <div class="actions-dropdown-menu hidden">
                                                <a href="#" class="actions-dropdown-item set-superintendent-btn">Nombrar Superintendente</a>
                                                <a href="#" class="actions-dropdown-item set-auxiliary-btn">Nombrar Auxiliar</a>
                                                <a href="#" class="actions-dropdown-item remove-member-from-group-btn" style="color: #dc3545;">Quitar del grupo</a>
                                            </div>
                                        </div>
                                    ` : ''}
                                </div>
                            </li>`;
                        }).join('') || '<li style="color: #888;">No hay miembros en este grupo.</li>'}
                    </ul>
                    ${addMemberHTML}
                </div>
            `;
        }).join('');

        // Solo añadir el listener si el usuario está logueado, ya que los botones no existirán si no lo está.
        if (!isLoggedIn) return;

        container.addEventListener('click', async (e) => {
            const groupId = e.target.closest('.assignment-group')?.dataset.groupId;
            if (!groupId) return;

            const group = congregationGroups.find(g => g.id === groupId);
            if (!group) return;

            // Prevenir la ejecución si los botones no existen (doble seguridad)
            const isDelete = e.target.closest('.delete-group-btn');
            const isRemoveMember = e.target.closest('.remove-member-from-group-btn');
            const isAddMember = e.target.closest('.add-member-to-group-btn');
            const isToggleRole = e.target.closest('.appointment-badge.editable');
            const isSetSup = e.target.closest('.set-superintendent-btn');
            const isSetAux = e.target.closest('.set-auxiliary-btn');

            if (!isDelete && !isRemoveMember && !isAddMember && !isToggleRole && !isSetSup && !isSetAux) return;

            const appointmentTypes = { 'Sup.': 'Superintendente', 'Aux.': 'Auxiliar', 'A': 'Anciano', 'SM': 'Siervo Ministerial', 'PR': 'Precursor Regular' };

            if (e.target.closest('.delete-group-btn')) {
                if (confirm(`¿Estás seguro de que quieres eliminar "${group.name}"?`)) {
                    await deleteCongregationGroup(groupId);
                    congregationGroups = congregationGroups.filter(g => g.id !== groupId);
                    renderCongregationGroups();
                }
            } else if (e.target.closest('.remove-member-from-group-btn')) {
                const memberName = e.target.closest('.group-member-item').dataset.fullName;
                group.members = group.members.filter(m => m !== memberName);
                await saveCongregationGroup(groupId, { members: group.members });
                renderCongregationGroups();
            } else if (isSetSup || isSetAux) {
                const roleToSet = isSetSup ? 'Sup.' : 'Aux.';
                const roleName = appointmentTypes[roleToSet];
                const memberItem = (isSetSup || isSetAux).closest('.group-member-item');
                const fullName = memberItem.dataset.fullName;
                const { baseName } = parseMemberNameWithRoles(fullName);

                const confirmationMessage = `¿Estás seguro de que quieres nombrar a <strong>${baseName}</strong> como <strong>${roleName}</strong> de este grupo?`;

                showConfirmationModal(`Confirmar ${roleName}`, confirmationMessage, async () => {
                    // 1. Quitar el rol (Sup. o Aux.) de cualquier otro miembro del grupo
                    group.members = group.members.map(m => {
                        const { baseName: currentBaseName, roles: currentRoles } = parseMemberNameWithRoles(m);
                        const newRoles = currentRoles.filter(r => r !== roleToSet);
                        return buildMemberNameWithRoles(currentBaseName, newRoles);
                    });

                    // 2. Encontrar al miembro seleccionado y añadirle el rol
                    const memberIndex = group.members.findIndex(m => parseMemberNameWithRoles(m).baseName === baseName);
                    if (memberIndex !== -1) {
                        const { baseName: selectedBaseName, roles: selectedRoles } = parseMemberNameWithRoles(group.members[memberIndex]);
                        if (!selectedRoles.includes(roleToSet)) {
                            selectedRoles.push(roleToSet);
                        }
                        // Quitar el rol opuesto si lo tuviera (un Sup. no puede ser Aux. y viceversa)
                        const oppositeRole = roleToSet === 'Sup.' ? 'Aux.' : 'Sup.';
                        const finalRoles = selectedRoles.filter(r => r !== oppositeRole);

                        group.members[memberIndex] = buildMemberNameWithRoles(selectedBaseName, finalRoles);
                    }

                    await saveCongregationGroup(groupId, { members: group.members });
                    renderCongregationGroups();
                });
            } else if (isToggleRole) {
                const roleToToggle = isToggleRole.dataset.role;
                const memberItem = isToggleRole.closest('.group-member-item');
                const fullName = memberItem.dataset.fullName;
                const memberIndex = group.members.findIndex(m => m === fullName);
    
                if (memberIndex !== -1) {
                    const { baseName, roles } = parseMemberNameWithRoles(fullName);
                    const hasRole = roles.includes(roleToToggle);
                    const actionText = hasRole ? 'quitar el nombramiento de' : 'asignar como';
                    const roleName = appointmentTypes[roleToToggle] || roleToToggle;
    
                    const confirmationMessage = `¿Estás seguro de que quieres ${actionText} <strong>${roleName}</strong> a <strong>${baseName}</strong>?`;
    
                    showConfirmationModal('Confirmar Cambio', confirmationMessage, async () => {
                        let updatedRoles = [...roles];
                        if (hasRole) {
                            updatedRoles = roles.filter(r => r !== roleToToggle); // Quitar rol
                        } else {
                            updatedRoles.push(roleToToggle); // Añadir rol
                        }
                        const newFullName = buildMemberNameWithRoles(baseName, updatedRoles);
                        group.members[memberIndex] = newFullName;
                        await saveCongregationGroup(groupId, { members: group.members });
                        renderCongregationGroups(); // Re-renderizar para mostrar el cambio
                        updateRoleCounters(); // Actualizar contadores
                    });
                }
            } else if (e.target.closest('.add-member-to-group-btn')) {
                const select = e.target.previousElementSibling;
                const memberName = select.value;
                if (memberName && !group.members.includes(memberName)) {
                    group.members.push(memberName);
                    await saveCongregationGroup(groupId, { members: group.members });
                    renderCongregationGroups();
                }
            }
        });
    }

    // Función para obtener una lista plana de todos los publicadores de los grupos
    function getAllPublisherNames() {
        const publisherNames = new Set();
        congregationGroups.forEach(group => {
            group.members.forEach(memberName => {
                const { baseName } = parseMemberNameWithRoles(memberName);
                publisherNames.add(baseName);
            });
        });
        return Array.from(publisherNames);
    }

    // --- Lógica de Asignación Automática ---
    function getAssignmentHelpers() {
        const members = programMembers; // Usar variable global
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
        const { getMemberFor, assignHelper } = getAssignmentHelpers();
        const members = programMembers;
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
        const members = programMembers; // Usar variable global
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
        const assemblySwitch = document.getElementById('assembly-switch');
        updateAssemblyUI(assemblySwitch.checked);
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

    async function deleteCurrentProgram() {
        const selector = document.getElementById('fecha-selector');
        const selectedKey = selector.value;
        if (!selectedKey || !programasData[selectedKey]) {
            alert('No hay un programa seleccionado para eliminar.');
            return;
        }
        const programNameToDelete = programasData[selectedKey].fechaTexto;
        if (confirm(`¿Estás seguro de que quieres eliminar el programa para la semana "${programNameToDelete}"? Esta acción no se puede deshacer.`)) {
            await deleteProgram(selectedKey);
            delete programasData[selectedKey];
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

    async function handleDeleteProgram(e) {
        const deleteButton = e.target.closest('.delete-program-card-btn');
        if (!deleteButton) return;

        e.preventDefault();
        const programKey = deleteButton.dataset.key;
        if (!programKey || !programasData[programKey]) return;

        const programNameToDelete = programasData[programKey].fechaTexto;
        if (confirm(`¿Estás seguro de que quieres eliminar el programa para la semana "${programNameToDelete}"? Esta acción no se puede deshacer.`)) {
            await deleteProgram(programKey);
            delete programasData[programKey];
            schedules = schedules.filter(s => s.key !== programKey);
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

    scheduleContainer.addEventListener('click', (e) => {
        const editBtn = e.target.closest('.edit-preaching-schedule-btn');
        if (editBtn) {
            e.preventDefault();
            const scheduleId = editBtn.dataset.id;
            const scheduleData = schedules.find(s => s.id === scheduleId);
            if (scheduleData) {
                showPreachingOutingEditor(scheduleData);
            }
        }

        const deleteBtn = e.target.closest('.delete-preaching-schedule-btn');
        if (deleteBtn) {
            e.preventDefault();
            const scheduleId = deleteBtn.dataset.id;
            if (confirm('¿Estás seguro de que quieres eliminar este programa de salidas?')) {
                deletePreachingSchedule(scheduleId).then(async () => {
                    await loadInitialData();
                    renderSchedules('preaching');
                });
            }
        }

        const editAvBtn = e.target.closest('.edit-av-schedule-btn');
        if (editAvBtn) {
            e.preventDefault();
            const scheduleId = editAvBtn.dataset.id;
            const scheduleData = schedules.find(s => s.id === scheduleId);
            if (scheduleData) {
                showAvProgramEditor(scheduleData);
            }
        }

        const deleteAvBtn = e.target.closest('.delete-av-schedule-btn');
        if (deleteAvBtn) {
            e.preventDefault();
            const scheduleId = deleteAvBtn.dataset.id;
            if (confirm('¿Estás seguro de que quieres eliminar este programa de Audio y Video?')) {
                deleteAvSchedule(scheduleId).then(async () => {
                    await loadInitialData();
                    renderSchedules('av');
                });
            }
        }

        const editAttendantBtn = e.target.closest('.edit-attendant-schedule-btn');
        if (editAttendantBtn) {
            e.preventDefault();
            const scheduleId = editAttendantBtn.dataset.id;
            const scheduleData = schedules.find(s => s.id === scheduleId);
            if (scheduleData) {
                showAttendantProgramEditor(scheduleData);
            }
        }

        const deleteAttendantBtn = e.target.closest('.delete-attendant-schedule-btn');
        if (deleteAttendantBtn) {
            e.preventDefault();
            const scheduleId = deleteAttendantBtn.dataset.id;
            if (confirm('¿Estás seguro de que quieres eliminar este programa de Acomodadores?')) {
                // Aquí iría la lógica para eliminar
                deleteAttendantSchedule(scheduleId).then(async () => {
                    await loadInitialData();
                    renderSchedules('attendant');
                });
            }
        }

        // Botón para ir a gestionar capacidades
        if (e.target.classList.contains('manage-capabilities-btn')) {
            e.preventDefault();
            showMemberManager();
        }
    });

    cancelLoginBtn.addEventListener('click', () => {
        loginModal.classList.add('hidden');
    });

    menuToggleBtn.addEventListener('click', () => sidebar.classList.toggle('active'));
    function closeSidebar() {
        sidebar.classList.remove('active');
        sidebarOverlay.classList.add('hidden');
        userDropdownMenu.classList.add('hidden');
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

    editProgramForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const originalKey = editProgramForm.dataset.originalKey;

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
            vida: [],
            isAssembly: document.getElementById('assembly-switch').checked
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
                // FIX: Solo buscar el lector si el campo existe.
                const lectorInput = group.querySelector('.assignment-lector-input');
                updatedProgram.lector = lectorInput ? lectorInput.value : '';
                participante = ''; // El conductor y lector ya se guardaron por separado.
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
            await deleteProgram(originalKey);
        }
        programasData[newKey] = updatedProgram;
        if (originalKey && originalKey !== newKey) {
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

        const dateParts = updatedProgram.fechaTexto.match(/(\d+)/);
        const day = dateParts ? dateParts[1].padStart(2, '0') : '01';
        const standardDate = `2025-09-${day}`;
        updatedProgram.date = standardDate;

        await saveProgram(newKey, updatedProgram);

        const history = { ...assignmentHistory };
        // FIX: Usar la fecha del programa que acabamos de crear en lugar de buscar en el array 'schedules'.
        // 'updatedProgram.date' ya tiene el formato 'YYYY-MM-DD' que necesitamos.
        // Esto evita el error "Cannot read properties of undefined (reading 'date')".
        const dateForHistory = updatedProgram.date;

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
        await saveHistory(history);
        assignmentHistory = history;

        if (document.body.classList.contains('editor-active')) { // Recargar vista de editor
            loadProgram();
        } else {
            renderSchedules('meeting'); // Volver a la lista de reuniones
        }
        editProgramModal.classList.add('hidden');
    });

    // --- Lógica de los menús de la Sidebar ---

    showCreationFormBtn.addEventListener('click', (e) => {
        e.preventDefault();
        sidebarMenuContent.classList.add('hidden');
        sidebarCreationMenu.classList.remove('hidden');

        // Ajustar visibilidad de opciones de creación según el rol
        const isAdminUser = isAdmin();
        const canManageMeetings = canEditMeetings();
        const canManagePreaching = canEditPreaching();
        const canManageAvAttendants = canEditAvAttendants();
        document.getElementById('create-meeting-program-btn').style.display = canManageMeetings ? '' : 'none';
        document.getElementById('create-preaching-outing-btn').style.display = canManagePreaching ? '' : 'none';
        document.getElementById('create-av-program-btn').style.display = canManageAvAttendants ? '' : 'none';
        document.getElementById('create-attendant-program-btn').style.display = canManageAvAttendants ? '' : 'none';
    });

    document.getElementById('back-to-main-menu-btn').addEventListener('click', () => {
        sidebarCreationMenu.classList.add('hidden');
        sidebarMenuContent.classList.remove('hidden');
    });

    document.getElementById('create-meeting-program-btn').addEventListener('click', () => {
        openCreateProgramModal();
        closeSidebar();
    });

    document.getElementById('create-preaching-outing-btn').addEventListener('click', () => {
        showPreachingOutingCreator();
        closeSidebar();
    });

    function showAvProgramCreator() {
        lastViewFunction = showAvProgramCreator; // Actualizar la última vista activa
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `
            <div class="events-container assignment-creator-form">
                <div class="controls">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver</button>
                </div>
                <h2>Programa de Audio y Video</h2>
                <form id="add-av-form">
                    <fieldset style="border: none; padding: 0; margin-bottom: 20px;">
                        <label for="av-program-title">Mes del Programa:</label>
                        <input type="text" id="av-program-title" placeholder="Ej: Octubre" required>
                    </fieldset>
                    <div id="av-assignments-container"></div>
                    <button type="button" id="add-av-assignment-btn" class="add-field-btn">Añadir Asignación</button>
                    <hr style="margin: 20px 0;">
                    <div class="modal-actions" style="background: transparent; padding: 0; justify-content: flex-end;">
                        <button type="button" id="auto-assign-av-btn" class="nav-button" style="background-color: #28a745;">Asignar Automáticamente</button>
                        <button type="submit" class="nav-button">Guardar Programa de A/V</button>
                    </div>
                    <div id="eligible-members-collapsible" style="margin-top: 30px;">
                        <div class="collapsible-header">
                            <h4 style="margin:0; padding:0; font-size: 1em;">Ver Personal Capacitado</h4>
                            <i class="material-icons">expand_more</i>
                        </div>
                        <div class="eligible-members-section hidden" style="border: 1px solid #ddd; border-top: none; padding: 15px;">
                            <ul class="eligible-members-list">
                                ${programMembers.filter(m => m.privileges.some(p => p.startsWith('av_'))).map(member => `
                                    <li>
                                        <strong>${member.name}</strong>: 
                                        <span style="color: var(--text-light); font-size: 0.9em;">
                                            ${member.privileges.filter(p => p.startsWith('av_')).map(p => privilegesMap[p].split(': ')[1]).join(', ')}
                                        </span>
                                    </li>
                                `).join('') || '<li>No hay personal asignado.</li>'}
                            </ul>
                            <div style="text-align: right; margin-top: 10px;">
                                <button class="nav-button manage-capabilities-btn" style="background-color: #6c757d;">Gestionar Capacidades</button>
                            </div>
                        </div>
                    </div>
                    <div id="av-relevant-privileges-collapsible" style="margin-top: 15px;">
                        <div class="collapsible-header">
                            <h4 style="margin:0; padding:0; font-size: 1em;">Ver Privilegios Requeridos</h4>
                            <i class="material-icons">expand_more</i>
                        </div>
                        <div class="hidden" style="border: 1px solid #ddd; border-top: none; padding: 15px;">
                            <ul style="list-style: none; padding: 0; margin: 0;">
                                ${Object.keys(privilegesMap)
                                    .filter(p => p.startsWith('av_'))
                                    .map(key => `<li style="padding: 4px 0;">${privilegesMap[key]}</li>`)
                                    .join('')}
                            </ul>
                        </div>
                    </div>
                </form>
            </div>
        `;
        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
        document.getElementById('add-av-assignment-btn').addEventListener('click', addAvAssignmentField);
        document.getElementById('auto-assign-av-btn').addEventListener('click', autoAssignAv);
        addAvAssignmentField(); // Añadir el primer campo por defecto
        // Listeners para los nuevos desplegables
        document.querySelector('#eligible-members-collapsible .collapsible-header').addEventListener('click', (e) => {
            const header = e.currentTarget;
            header.nextElementSibling.classList.toggle('hidden');
            header.querySelector('.material-icons').textContent = header.nextElementSibling.classList.contains('hidden') ? 'expand_more' : 'expand_less';
        });
        document.querySelector('#av-relevant-privileges-collapsible .collapsible-header').addEventListener('click', (e) => {
            const header = e.currentTarget;
            header.nextElementSibling.classList.toggle('hidden');
            header.querySelector('.material-icons').textContent = header.nextElementSibling.classList.contains('hidden') ? 'expand_more' : 'expand_less';
        });
    }

    function showAvProgramEditor(data) {
        lastViewFunction = () => showAvProgramEditor(data); // Actualizar la última vista activa, capturando los datos
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `
            <div class="events-container assignment-creator-form">
                <div class="controls">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver</button>
                </div>
                <h2>Editar Programa de Audio y Video</h2>
                <form id="add-av-form" data-original-key="${data.id}">
                    <fieldset style="border: none; padding: 0; margin-bottom: 20px;">
                        <label for="av-program-title">Mes del Programa:</label>
                        <input type="text" id="av-program-title" value="${data.title}" required>
                    </fieldset>
                    <div id="av-assignments-container"></div>
                    <button type="button" id="add-av-assignment-btn" class="add-field-btn">Añadir Asignación</button>
                    <hr style="margin: 20px 0;">
                    <div class="modal-actions" style="background: transparent; padding: 0; justify-content: flex-end;">
                        <button type="button" id="auto-assign-av-btn" class="nav-button" style="background-color: #28a745;">Asignar Automáticamente</button>
                        <button type="submit" class="nav-button">Guardar Cambios</button>
                    </div>
                    <div id="av-relevant-privileges-collapsible" style="margin-top: 15px;">
                        <div class="collapsible-header">
                            <h4 style="margin:0; padding:0; font-size: 1em;">Ver Privilegios Requeridos</h4>
                            <i class="material-icons">expand_more</i>
                        </div>
                        <div class="hidden" style="border: 1px solid #ddd; border-top: none; padding: 15px;">
                            <ul style="list-style: none; padding: 0; margin: 0;">
                                ${Object.keys(privilegesMap)
                                    .filter(p => p.startsWith('av_'))
                                    .map(key => `<li style="padding: 4px 0;">${privilegesMap[key]}</li>`)
                                    .join('')}
                            </ul>
                        </div>
                    </div>
                    <div id="eligible-members-collapsible" style="margin-top: 30px;">
                        <div class="collapsible-header">
                            <h4 style="margin:0; padding:0; font-size: 1em;">Ver Personal Capacitado</h4>
                            <i class="material-icons">expand_more</i>
                        </div>
                        <div class="eligible-members-section hidden" style="border: 1px solid #ddd; border-top: none; padding: 15px;">
                            <ul class="eligible-members-list">
                                ${programMembers.filter(m => m.privileges.some(p => p.startsWith('av_'))).map(member => `
                                    <li>
                                        <strong>${member.name}</strong>: 
                                        <span style="color: var(--text-light); font-size: 0.9em;">
                                            ${member.privileges.filter(p => p.startsWith('av_')).map(p => privilegesMap[p].split(': ')[1]).join(', ')}
                                        </span>
                                    </li>
                                `).join('') || '<li>No hay personal asignado.</li>'}
                            </ul>
                            <div style="text-align: right; margin-top: 10px;">
                                <button class="nav-button manage-capabilities-btn" style="background-color: #6c757d;">Gestionar Capacidades</button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        `;
        document.getElementById('back-to-cards-btn').addEventListener('click', () => renderSchedules('av'));
        document.getElementById('add-av-assignment-btn').addEventListener('click', addAvAssignmentField);
        document.getElementById('add-av-form').addEventListener('submit', handleSaveAvSchedule);
        document.getElementById('auto-assign-av-btn').addEventListener('click', autoAssignAv);
        data.assignments.forEach(assignment => addAvAssignmentField(assignment));
        document.querySelector('#av-relevant-privileges-collapsible .collapsible-header').addEventListener('click', (e) => {
            const header = e.currentTarget;
            header.nextElementSibling.classList.toggle('hidden');
            header.querySelector('.material-icons').textContent = header.nextElementSibling.classList.contains('hidden') ? 'expand_more' : 'expand_less';
        });
    }

    async function handleSaveAvSchedule(e) {
        e.preventDefault();
        const title = document.getElementById('av-program-title').value;
        const assignments = [];
        document.querySelectorAll('#av-assignments-container .assignment-group').forEach(group => {
            assignments.push({
                date: group.querySelector('.av-date').value,
                video: group.querySelector('.av-video').value, // FIX: Corregido para que lea el valor correcto
                audio: group.querySelector('.av-audio').value,
                mic1: group.querySelector('.av-mic-1').value,
                mic2: group.querySelector('.av-mic-2').value,
                platform: group.querySelector('.av-platform').value,
            });
        });

        // Actualizar historial
        assignments.forEach(assignment => {
            updateAssignmentHistoryForRole(assignment.video, 'av_video', assignment.date);
            // ... y así para los demás roles de A/V
        });

        const form = e.target;
        const originalKey = form.dataset.originalKey;
        const key = originalKey || title.replace(/\s+/g, '-').toLowerCase() + '-' + Date.now();
        const firstDate = assignments.length > 0 ? assignments.sort((a, b) => new Date(a.date) - new Date(b.date))[0].date : new Date().toISOString().split('T')[0];
        const scheduleData = { id: key, title, assignments, date: firstDate, type: 'av' };

        await saveAvSchedule(key, scheduleData);
        alert('Programa de Audio y Video guardado con éxito.');
        await loadInitialData();
        renderSchedules('av');
    }

    function addAvAssignmentField(assignment = {}) {
        const container = document.getElementById('av-assignments-container');
        const group = document.createElement('div');
        group.className = 'assignment-group';
        group.innerHTML = `
            <button type="button" class="remove-assignment-btn" style="position: absolute; top: 10px; right: 10px;"><i class="material-icons">close</i></button>
            <div class="form-group"><label>Fecha:</label><input type="date" class="av-date" value="${assignment.date || ''}" required></div>
            <div class="form-group"><label>Video:</label><input type="text" class="av-video" value="${assignment.video || ''}" required></div> 
            <div class="form-group"><label>Audio:</label><input type="text" class="av-audio" value="${assignment.audio || ''}" required></div>
            <div class="form-group"><label>Plataforma:</label><input type="text" class="av-platform" value="${assignment.platform || ''}" required></div>
            <div class="form-group"><label>Micrófonos:</label><div class="mic-inputs">
                <input type="text" class="av-mic-1" placeholder="Encargado 1" value="${assignment.mic1 || ''}" required><input type="text" class="av-mic-2" placeholder="Encargado 2" value="${assignment.mic2 || ''}" required>
            </div></div>
        `;
        container.appendChild(group);
        group.querySelector('.remove-assignment-btn').addEventListener('click', () => group.remove());
    }

    function autoAssignAv() {
        // Guardar las asignaciones manuales y limpiar las automáticas
        const manualAssignments = new Map();
        document.querySelectorAll('#av-assignments-container .assignment-group').forEach((group, groupIndex) => {
            group.querySelectorAll('input[type="text"]').forEach(input => {
                if (input.dataset.manual === 'true') {
                    manualAssignments.set(`${groupIndex}-${input.className}`, input.value);
                } else {
                    input.value = ''; // Limpiar solo las automáticas
                }
            });
        });
        const assignmentGroups = document.querySelectorAll('#av-assignments-container .assignment-group');
        const roles = [
            { inputClass: 'av-video', privilege: 'av_video' },
            { inputClass: 'av-audio', privilege: 'av_audio' },
            { inputClass: 'av-mic-1', privilege: 'av_mic' },
            { inputClass: 'av-mic-2', privilege: 'av_mic' },
            { inputClass: 'av-platform', privilege: 'av_platform' }
        ];
    
        // Un objeto para rastrear quién ha sido asignado a qué privilegio en esta tanda.
        const assignedThisBatch = {};
        roles.forEach(r => assignedThisBatch[r.privilege] = []);
    
        // Primero, recorremos para ver quién ya está asignado manualmente.
        assignmentGroups.forEach((group, groupIndex) => {
            roles.forEach(role => {
                const input = group.querySelector(`.${role.inputClass}`);
                const manualValue = manualAssignments.get(`${groupIndex}-${input.className}`);
                if (input && manualValue) {
                    // Si ya hay alguien asignado, lo agregamos a la lista de "ya usados" para ese privilegio.
                    if (!assignedThisBatch[role.privilege].includes(manualValue)) {
                        assignedThisBatch[role.privilege].push(manualValue);
                    }
                }
            });
        });
    
        // Ahora, asignamos los campos vacíos.
        assignmentGroups.forEach(group => {
            const assignedThisDay = Array.from(group.querySelectorAll('input[type="text"]'))
                                         .map(input => input.value)
                                         .filter(Boolean);
    
            roles.forEach(roleInfo => {
                const input = group.querySelector(`.${roleInfo.inputClass}`);
                if (input && !input.value) { // Solo asignar si el campo está vacío
                    const memberName = getMemberForRole(roleInfo.privilege, [...assignedThisDay, ...assignedThisBatch[roleInfo.privilege]], 'av_');
                    if (memberName) {
                        input.value = memberName;
                        assignedThisDay.push(memberName);
                        input.dataset.manual = 'false'; // Marcar como automática
                        assignedThisBatch[roleInfo.privilege].push(memberName);
                    }
                }
            });
        });
    }

    // Usar delegación de eventos en un contenedor padre que siempre existe
    scheduleContainer.addEventListener('input', (e) => {
        // Marcar una asignación como manual cuando el usuario escribe en ella
        const avContainer = e.target.closest('#av-assignments-container');
        const attendantContainer = e.target.closest('#attendant-assignments-container');

        if ((avContainer || attendantContainer) && e.target.tagName === 'INPUT' && e.target.type === 'text') {
            e.target.dataset.manual = 'true';
        }
    });
    function updateAssignmentHistoryForRole(memberName, privilege, date) {
        if (!memberName || !privilege || !date) return;
        const cleanName = memberName.trim();
        if (!cleanName) return;
        if (!assignmentHistory[cleanName]) assignmentHistory[cleanName] = {};
        assignmentHistory[cleanName][privilege] = date;
    }

    document.getElementById('create-av-program-btn').addEventListener('click', () => {
        showAvProgramCreator();
        document.getElementById('add-av-form').addEventListener('submit', handleSaveAvSchedule);
        closeSidebar();
    });

    function showAttendantProgramCreator() {
        lastViewFunction = showAttendantProgramCreator; // Actualizar la última vista activa
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `
            <div class="events-container assignment-creator-form">
                <div class="controls">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver</button>
                </div>
                <h2>Programa de Acomodadores</h2>
                <form id="add-attendant-form">
                    <fieldset style="border: none; padding: 0; margin-bottom: 20px;">
                        <label for="attendant-program-title">Mes del Programa:</label>
                        <input type="text" id="attendant-program-title" placeholder="Ej: Octubre" required>
                    </fieldset>
                    <div id="attendant-assignments-container"></div>
                    <button type="button" id="add-attendant-assignment-btn" class="add-field-btn">Añadir Asignación</button>
                    <hr style="margin: 20px 0;">
                    <div class="modal-actions" style="background: transparent; padding: 0; justify-content: flex-end;">
                        <button type="button" id="auto-assign-attendant-btn" class="nav-button" style="background-color: #28a745;">Asignar Automáticamente</button>
                        <button type="submit" class="nav-button">Guardar Programa de Acomodadores</button>
                    </div>
                    <div id="eligible-members-collapsible" style="margin-top: 30px;">
                        <div class="collapsible-header">
                            <h4 style="margin:0; padding:0; font-size: 1em;">Ver Personal Capacitado</h4>
                            <i class="material-icons">expand_more</i>
                        </div>
                        <div class="eligible-members-section hidden" style="border: 1px solid #ddd; border-top: none; padding: 15px;">
                            <ul class="eligible-members-list">
                                ${programMembers.filter(m => m.privileges.some(p => p.startsWith('attendant_'))).map(member => `
                                    <li>
                                        <strong>${member.name}</strong>: 
                                        <span style="color: var(--text-light); font-size: 0.9em;">
                                            ${member.privileges.filter(p => p.startsWith('attendant_')).map(p => privilegesMap[p].split(': ')[1]).join(', ')}
                                        </span>
                                    </li>
                                `).join('') || '<li>No hay personal asignado.</li>'}
                            </ul>
                            <div style="text-align: right; margin-top: 10px;">
                                <button class="nav-button manage-capabilities-btn" style="background-color: #6c757d;">Gestionar Capacidades</button>
                            </div>
                        </div>
                    </div>
                    <div id="attendant-relevant-privileges-collapsible" style="margin-top: 15px;">
                        <div class="collapsible-header">
                            <h4 style="margin:0; padding:0; font-size: 1em;">Ver Privilegios Requeridos</h4>
                            <i class="material-icons">expand_more</i>
                        </div>
                        <div class="hidden" style="border: 1px solid #ddd; border-top: none; padding: 15px;">
                            <ul style="list-style: none; padding: 0; margin: 0;">
                                ${Object.keys(privilegesMap)
                                    .filter(p => p.startsWith('attendant_'))
                                    .map(key => `<li style="padding: 4px 0;">${privilegesMap[key]}</li>`)
                                    .join('')}
                            </ul>
                        </div>
                    </div>
                </form>
            </div>
        `;
        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
        document.getElementById('add-attendant-assignment-btn').addEventListener('click', addAttendantAssignmentField);
        document.getElementById('auto-assign-attendant-btn').addEventListener('click', autoAssignAttendants);
        addAttendantAssignmentField(); // Añadir el primer campo por defecto
        // Listeners para los nuevos desplegables
        document.querySelector('#eligible-members-collapsible .collapsible-header').addEventListener('click', (e) => {
            const header = e.currentTarget;
            header.nextElementSibling.classList.toggle('hidden');
            header.querySelector('.material-icons').textContent = header.nextElementSibling.classList.contains('hidden') ? 'expand_more' : 'expand_less';
        });
        document.querySelector('#attendant-relevant-privileges-collapsible .collapsible-header').addEventListener('click', (e) => {
            const header = e.currentTarget;
            header.nextElementSibling.classList.toggle('hidden');
            header.querySelector('.material-icons').textContent = header.nextElementSibling.classList.contains('hidden') ? 'expand_more' : 'expand_less';
        });
    }

    function showAttendantProgramEditor(data) {
        lastViewFunction = () => showAttendantProgramEditor(data); // Actualizar la última vista activa, capturando los datos
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `
            <div class="events-container assignment-creator-form">
                <div class="controls">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver</button>
                </div>
                <h2>Editar Programa de Acomodadores</h2>
                <form id="add-attendant-form" data-original-key="${data.id}">
                    <fieldset style="border: none; padding: 0; margin-bottom: 20px;">
                        <label for="attendant-program-title">Mes del Programa:</label>
                        <input type="text" id="attendant-program-title" value="${data.title}" required>
                    </fieldset>
                    <div id="attendant-assignments-container"></div>
                    <button type="button" id="add-attendant-assignment-btn" class="add-field-btn">Añadir Asignación</button>
                    <hr style="margin: 20px 0;">
                    <div class="modal-actions" style="background: transparent; padding: 0; justify-content: flex-end;">
                        <button type="button" id="auto-assign-attendant-btn" class="nav-button" style="background-color: #28a745;">Asignar Automáticamente</button>
                        <button type="submit" class="nav-button">Guardar Cambios</button>
                    </div>
                    <div id="attendant-relevant-privileges-collapsible" style="margin-top: 15px;">
                        <div class="collapsible-header">
                            <h4 style="margin:0; padding:0; font-size: 1em;">Ver Privilegios Requeridos</h4>
                            <i class="material-icons">expand_more</i>
                        </div>
                        <div class="hidden" style="border: 1px solid #ddd; border-top: none; padding: 15px;">
                            <ul style="list-style: none; padding: 0; margin: 0;">
                                ${Object.keys(privilegesMap)
                                    .filter(p => p.startsWith('attendant_'))
                                    .map(key => `<li style="padding: 4px 0;">${privilegesMap[key]}</li>`)
                                    .join('')}
                            </ul>
                        </div>
                    </div>
                    <div id="eligible-members-collapsible" style="margin-top: 30px;">
                        <div class="collapsible-header">
                            <h4 style="margin:0; padding:0; font-size: 1em;">Ver Personal Capacitado</h4>
                            <i class="material-icons">expand_more</i>
                        </div>
                        <div class="eligible-members-section hidden" style="border: 1px solid #ddd; border-top: none; padding: 15px;">
                            <ul class="eligible-members-list">
                                ${programMembers.filter(m => m.privileges.some(p => p.startsWith('attendant_'))).map(member => `
                                    <li>
                                        <strong>${member.name}</strong>: 
                                        <span style="color: var(--text-light); font-size: 0.9em;">
                                            ${member.privileges.filter(p => p.startsWith('attendant_')).map(p => privilegesMap[p].split(': ')[1]).join(', ')}
                                        </span>
                                    </li>
                                `).join('') || '<li>No hay personal asignado.</li>'}
                            </ul>
                            <div style="text-align: right; margin-top: 10px;">
                                <button class="nav-button manage-capabilities-btn" style="background-color: #6c757d;">Gestionar Capacidades</button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        `;
        document.getElementById('back-to-cards-btn').addEventListener('click', () => renderSchedules('attendant'));
        document.getElementById('add-attendant-assignment-btn').addEventListener('click', addAttendantAssignmentField);
        document.getElementById('auto-assign-attendant-btn').addEventListener('click', autoAssignAttendants);
        data.assignments.forEach(assignment => addAttendantAssignmentField(assignment));
        document.getElementById('add-attendant-form').addEventListener('submit', handleSaveAttendantSchedule);
        document.querySelector('#attendant-relevant-privileges-collapsible .collapsible-header').addEventListener('click', (e) => {
            const header = e.currentTarget;
            header.nextElementSibling.classList.toggle('hidden');
            header.querySelector('.material-icons').textContent = header.nextElementSibling.classList.contains('hidden') ? 'expand_more' : 'expand_less';
        });
        document.querySelector('#eligible-members-collapsible .collapsible-header').addEventListener('click', (e) => {
            const header = e.currentTarget;
            header.nextElementSibling.classList.toggle('hidden');
            header.querySelector('.material-icons').textContent = header.nextElementSibling.classList.contains('hidden') ? 'expand_more' : 'expand_less';
        });
    }
    async function handleSaveAttendantSchedule(e) {
        e.preventDefault();
        const title = document.getElementById('attendant-program-title').value;
        const assignments = [];
        document.querySelectorAll('#attendant-assignments-container .assignment-group').forEach(group => {
            assignments.push({
                date: group.querySelector('.attendant-date').value,
                entrance: group.querySelector('.attendant-entrance').value,
                auditorium: group.querySelector('.attendant-auditorium').value,
                parking: group.querySelector('.attendant-parking').value,
                cameras: group.querySelector('.attendant-cameras').value,
            });
        });

        // Actualizar historial
        assignments.forEach(assignment => {
            updateAssignmentHistoryForRole(assignment.entrance, 'attendant_entrance', assignment.date);
            updateAssignmentHistoryForRole(assignment.auditorium, 'attendant_auditorium', assignment.date);
            // ... y así para los demás roles de acomodador
        });

        const form = e.target;
        const originalKey = form.dataset.originalKey;
        const key = originalKey || title.replace(/\s+/g, '-').toLowerCase() + '-' + Date.now();
        const firstDate = assignments.length > 0 ? assignments.sort((a, b) => new Date(a.date) - new Date(b.date))[0].date : new Date().toISOString().split('T')[0];
        const scheduleData = { id: key, title, assignments, date: firstDate, type: 'attendant' };

        await saveAttendantSchedule(key, scheduleData);
        alert('Programa de Acomodadores guardado con éxito.');
        await loadInitialData();
        renderSchedules('attendant');
    }

    function autoAssignAttendants() {
        // Guardar las asignaciones manuales y limpiar las automáticas
        const manualAssignments = new Map();
        document.querySelectorAll('#attendant-assignments-container .assignment-group').forEach((group, groupIndex) => {
            group.querySelectorAll('input[type="text"]').forEach(input => {
                if (input.dataset.manual === 'true') {
                    manualAssignments.set(`${groupIndex}-${input.className}`, input.value);
                } else {
                    input.value = ''; // Limpiar solo las automáticas
                }
            });
        });
        const assignmentGroups = document.querySelectorAll('#attendant-assignments-container .assignment-group');
        const roles = [
            { inputClass: 'attendant-entrance', privilege: 'attendant_entrance' },
            { inputClass: 'attendant-auditorium', privilege: 'attendant_auditorium' },
            { inputClass: 'attendant-parking', privilege: 'attendant_parking' },
            { inputClass: 'attendant-cameras', privilege: 'attendant_cameras' }
        ];
    
        // Objeto para rastrear asignaciones en esta tanda y evitar repeticiones en la misma tarea.
        const assignedThisBatch = {};
        roles.forEach(r => assignedThisBatch[r.privilege] = []);
    
        // 1. Revisar asignaciones manuales existentes.
        assignmentGroups.forEach((group, groupIndex) => {
            roles.forEach(role => {
                const input = group.querySelector(`.${role.inputClass}`);
                const manualValue = manualAssignments.get(`${groupIndex}-${input.className}`);
                if (input && manualValue) {
                    if (!assignedThisBatch[role.privilege].includes(manualValue)) {
                        assignedThisBatch[role.privilege].push(manualValue);
                    }
                }
            });
        });
    
        // 2. Asignar los campos vacíos.
        assignmentGroups.forEach(group => {
            const assignedThisDay = Array.from(group.querySelectorAll('input[type="text"]'))
                                         .map(input => input.value)
                                         .filter(Boolean);
    
            roles.forEach(roleInfo => {
                const input = group.querySelector(`.${roleInfo.inputClass}`);
                if (input && !input.value) {
                    const memberName = getMemberForRole(roleInfo.privilege, [...assignedThisDay, ...assignedThisBatch[roleInfo.privilege]], 'attendant_');
                    if (memberName) {
                        input.value = memberName;
                        assignedThisDay.push(memberName);
                        input.dataset.manual = 'false'; // Marcar como automática
                        assignedThisBatch[roleInfo.privilege].push(memberName);
                    }
                }
            });
        });
    }

    function getMemberForRole(privilege, excludeList = [], categoryPrefix) {
        const eligibleMembers = programMembers
            .filter(m => m.privileges.includes(privilege) && !excludeList.includes(m.name))
            .sort((a, b) => {
                // Función para encontrar la fecha de participación más reciente en la categoría
                const getLatestParticipationDate = (member, prefix) => {
                    let latestDate = 0;
                    if (assignmentHistory[member.name]) {
                        for (const p in assignmentHistory[member.name]) {
                            if (p.startsWith(prefix)) {
                                const d = new Date(assignmentHistory[member.name][p]);
                                if (d > latestDate) latestDate = d;
                            }
                        }
                    }
                    return latestDate;
                };

                const lastParticipationA = getLatestParticipationDate(a, categoryPrefix);
                const lastParticipationB = getLatestParticipationDate(b, categoryPrefix);

                return lastParticipationA - lastParticipationB; // Ordena por fecha más antigua primero
            });

        if (eligibleMembers.length > 0) {
            // Para añadir variedad, elige aleatoriamente entre los 2 mejores candidatos
            const poolSize = Math.min(2, eligibleMembers.length);
            const randomIndex = Math.floor(Math.random() * poolSize);
            return eligibleMembers[randomIndex].name;
        }
        return ''; // No se encontró a nadie
    }

    function showCleaningAlert() {
        const alertElement = document.getElementById('cleaning-alert');
        const groupsText = document.getElementById('cleaning-alert-groups');
        const assignedGroups = Array.isArray(appConfig.cleaningGroup) 
            ? appConfig.cleaningGroup 
            : (appConfig.cleaningGroup ? [appConfig.cleaningGroup] : []);

        if (assignedGroups.length > 0) {
            groupsText.textContent = assignedGroups.join(', ');
            alertElement.classList.remove('hidden');
        }
    }

    function openCleaningMembersModal() {
        const modal = document.getElementById('cleaning-members-modal');
        const listContainer = document.getElementById('cleaning-members-list');
        const modalTitle = document.getElementById('cleaning-members-modal-title');

        const assignedGroups = Array.isArray(appConfig.cleaningGroup) 
            ? appConfig.cleaningGroup 
            : (appConfig.cleaningGroup ? [appConfig.cleaningGroup] : []);

        if (assignedGroups.length === 0) return;

        let membersHtml = '';
        assignedGroups.forEach(groupName => {
            const group = congregationGroups.find(g => g.name === groupName);
            if (group) {
                membersHtml += `<h4 style="color: var(--primary-color); margin-top: 15px; margin-bottom: 5px;">${group.name}</h4>`;
                membersHtml += '<ul>';
                group.members.forEach(member => {
                    membersHtml += `<li>${member}</li>`;
                });
                membersHtml += '</ul>';
            }
        });

        modalTitle.textContent = `Integrantes de Limpieza: ${assignedGroups.join(', ')}`;
        listContainer.innerHTML = membersHtml || '<p>No se encontraron miembros para los grupos asignados.</p>';
        modal.classList.remove('hidden');
    }

    document.getElementById('cleaning-alert').addEventListener('click', openCleaningMembersModal);
    document.getElementById('close-cleaning-alert').addEventListener('click', (e) => {
        e.stopPropagation(); // Evita que se abra el modal al cerrar la alerta
        document.getElementById('cleaning-alert').classList.add('hidden');
    });
    document.getElementById('close-cleaning-members-modal').addEventListener('click', () => {
        document.getElementById('cleaning-members-modal').classList.add('hidden');
    });

    function addAttendantAssignmentField(assignment = {}) {
        const container = document.getElementById('attendant-assignments-container');
        const group = document.createElement('div');
        group.className = 'assignment-group';
        group.innerHTML = `
            <button type="button" class="remove-assignment-btn" style="position: absolute; top: 10px; right: 10px;"><i class="material-icons">close</i></button>
            <div class="form-group"><label>Fecha:</label><input type="date" class="attendant-date" value="${assignment.date || ''}" required></div>
            <div class="form-group"><label>Entrada:</label><input type="text" class="attendant-entrance" value="${assignment.entrance || ''}" required></div>
            <div class="form-group"><label>Auditorio:</label><input type="text" class="attendant-auditorium" value="${assignment.auditorium || ''}" required></div>
            <div class="form-group"><label>Estacionamiento:</label><input type="text" class="attendant-parking" value="${assignment.parking || ''}" required></div>
            <div class="form-group"><label>Cámaras:</label><input type="text" class="attendant-cameras" value="${assignment.cameras || ''}" required></div>
        `;
        container.appendChild(group);
        group.querySelector('.remove-assignment-btn').addEventListener('click', () => group.remove());
    }

    document.getElementById('create-attendant-program-btn').addEventListener('click', () => {
        showAttendantProgramCreator();
        document.getElementById('add-attendant-form').addEventListener('submit', handleSaveAttendantSchedule);
        closeSidebar();
    });

    // --- Lógica del Modal de Enviar Informe ---
    sendReportBtn.addEventListener('click', (e) => {
        e.preventDefault();

        // Poblar el selector de mes con todos los meses del año actual
        const reportMonthSelect = document.getElementById('report-month-select');
        reportMonthSelect.innerHTML = ''; // Limpiar opciones previas

        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonthIndex = now.getMonth(); // 0-11

        for (let i = 0; i < 12; i++) {
            const monthDate = new Date(currentYear, i, 1);
            const option = document.createElement('option');
            const monthYearValue = monthDate.toISOString().slice(0, 7); // Formato "YYYY-MM"
            
            option.value = monthYearValue;
            option.textContent = monthDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());
            if (i === currentMonthIndex) option.selected = true; // Seleccionar mes actual por defecto
            reportMonthSelect.appendChild(option);
        }

        sendReportModal.classList.remove('hidden');
        closeSidebar();
    });

    // Lógica para mostrar/ocultar campos de precursor regular
    document.getElementById('report-regular-pioneer').addEventListener('change', (e) => {
        const detailsContainer = document.getElementById('regular-pioneer-details');
        if (e.target.checked) {
            detailsContainer.classList.remove('hidden');
        } else {
            detailsContainer.classList.add('hidden');
        }
    });

    cancelReportBtn.addEventListener('click', () => {
        sendReportModal.classList.add('hidden');
        sendReportForm.reset(); // Limpia el formulario al cancelar
    });

    sendReportForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        // El botón está fuera del form, lo buscamos por su ID en el modal.
        const submitBtn = document.querySelector('#send-report-modal button[type="submit"]');
        submitBtn.classList.add('loading'); // Añadir animación de carga
        submitBtn.disabled = true; // Deshabilitar botón

        const name = document.getElementById('report-name').value;
        const participated = document.getElementById('report-participated').checked;
        const isRegularPioneer = document.getElementById('report-regular-pioneer').checked;
        const pioneerType = document.querySelector('input[name="pioneer-type"]:checked').value;
        const notes = document.getElementById('report-notes').value;
        const reportMonth = document.getElementById('report-month-select').value; // Obtener mes del selector
        const hours = document.getElementById('report-hours').value;
        const studies = document.getElementById('report-studies').value;
        
        try {
            // Ya no se requiere DNI para enviar el informe
            const reportData = {
                isRegularPioneer,
                name,
                participated,
                pioneerType,
                notes,
                reportMonth,
                submittedAt: new Date(),
                hours: null, // Inicializar como null
                studies: null // Inicializar como null
            };

            if (isRegularPioneer) {
                reportData.hours = hours ? parseInt(hours, 10) : 0;
                reportData.studies = studies ? parseInt(studies, 10) : 0;
            }

            // Verificar si ya existe un informe para este NOMBRE en este mes
            const existingReportQuery = await db.collection('reports')
                .where('name', '==', name)
                .where('reportMonth', '==', reportMonth)
                .get();

            if (!existingReportQuery.empty) {
                showConfirmationModal(
                    'Informe ya enviado',
                    'Ya has enviado un informe para este mes. ¿Deseas reemplazarlo con la nueva información?',
                    async () => {
                        // Si confirma, borrar el anterior y guardar el nuevo
                        const batch = db.batch();
                        existingReportQuery.docs.forEach(doc => batch.delete(doc.ref));
                        await batch.commit();
                        await saveReport(reportData);
                        sendReportModal.classList.add('hidden');
                        sendReportForm.reset();
                        showToast('Informe actualizado con éxito.');
                    }
                );
            } else {
                // Si no existe, simplemente guardarlo
                await saveReport(reportData);
                sendReportModal.classList.add('hidden');
                sendReportForm.reset();
                showToast('Informe enviado con éxito.');
            }
        } catch (error) {
            console.error("Error al enviar el informe:", error);
            sendReportModal.classList.add('hidden');
            showToast("Hubo un problema al enviar el informe.", 4000);
        } finally {
            submitBtn.classList.remove('loading'); // Quitar animación
            submitBtn.disabled = false; // Volver a habilitar
        }
    });

    // --- Lógica para Gestionar Informes ---
    async function showManageReportsView() {
        lastViewFunction = showManageReportsView;
        document.body.classList.add('editor-active');
        scheduleContainer.innerHTML = `<div class="spinner-container" style="padding: 50px;"><div class="spinner"></div></div>`;

        const reportsSnapshot = await db.collection('reports').orderBy('submittedAt', 'desc').get();
        const reports = reportsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const reportsByMonth = reports.reduce((acc, report) => {
            const month = report.reportMonth; // AAAA-MM
            if (!acc[month]) {
                acc[month] = [];
            }
            acc[month].push(report);
            return acc;
        }, {});

        scheduleContainer.innerHTML = `
            <div class="events-container">
                <div class="controls" style="justify-content: space-between;">
                    <button id="back-to-cards-btn" class="back-button"><i class="material-icons">arrow_back</i>Volver</button>
                    ${isAdmin() ? `
                        <button id="delete-all-reports-btn" class="cancel-btn" style="background-color: #c82333; color: white;">
                            <i class="material-icons" style="vertical-align: middle; font-size: 1.2em;">delete_sweep</i>
                            Borrar Todo
                        </button>
                    ` : ''}
                </div>
                <h2>Gestionar Informes Enviados</h2>
                <div id="new-publisher-reminder-banner">
                    <i class="material-icons">group_add</i>
                    <div class="event-banner-content">
                        <strong>Recordatorio:</strong>
                        <span>Si hay publicadores nuevos este mes, asegúrate de que hayan sido añadidos a un grupo de la congregación.</span>
                    </div>
                    <button id="go-to-groups-btn" class="banner-action-btn">Gestionar Grupos</button>
                </div>
                <div id="reports-list-container">
                    ${Object.keys(reportsByMonth).length === 0 
                        ? '<p style="text-align: center; color: var(--text-light); margin-top: 30px;">Aún no se han enviado informes.</p>'
                        : Object.keys(reportsByMonth).sort().reverse().map(month => renderMonthReportGroup(month, reportsByMonth[month])).join('')
                    }
                </div>
            </div>`;
        document.getElementById('back-to-cards-btn').addEventListener('click', showCardView);
        document.getElementById('go-to-groups-btn').addEventListener('click', showCongregationGroupsView);

        const deleteAllBtn = document.getElementById('delete-all-reports-btn');
        if (deleteAllBtn) {
            deleteAllBtn.addEventListener('click', () => {
                showConfirmationModal('Borrar Todos los Informes', '¿Estás seguro de que quieres eliminar <strong>TODOS</strong> los informes enviados? Esta acción es irreversible.', async () => {
                    const batch = db.batch();
                    reports.forEach(report => batch.delete(db.collection('reports').doc(report.id)));
                    await batch.commit();
                    showManageReportsView(); // Re-renderizar la vista
                });
            });
        }
    }

    // --- Lógica para Gestionar Usuarios ---
    async function showUserManagerView() {
        lastViewFunction = showUserManagerView;
        document.body.classList.add('editor-active');
        userManagerView.classList.remove('hidden');
        
        // Limpiar formulario al abrir
        addUserForm.reset();

        renderUsersList();
    }

    function renderUsersList() {
        usersListContainer.innerHTML = ''; // Limpiar lista
        const usersArray = Object.values(usersData).sort((a, b) => a.name.localeCompare(b.name));

        if (usersArray.length === 0) {
            usersListContainer.innerHTML = '<p style="text-align: center; color: var(--text-light); margin-top: 20px;">No hay usuarios registrados.</p>';
            return;
        }

        usersArray.forEach(user => {
            const userDiv = document.createElement('div');
            userDiv.className = 'member-item'; // Reutilizamos el estilo de member-item
            userDiv.innerHTML = `
                <div style="flex-grow: 1;">
                    <strong>${user.name}</strong> (${user.dni})
                    <div style="font-size: 0.8em; color: var(--text-light);">Rol: ${appRoles.find(r => r.value === user.role)?.label || user.role || 'viewer'}</div>
                </div>
                <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 10px;">
                    <button class="nav-button edit-user-role-btn" data-dni="${user.dni}" style="background-color: #17a2b8; margin-right: 5px;">Editar Rol</button>
                    <button class="nav-button delete-user-btn" data-dni="${user.dni}" style="background-color: #dc3545;">Eliminar</button>
                </div>
            `;
            usersListContainer.appendChild(userDiv);
        });
    }

    addUserForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const dni = document.getElementById('new-user-dni').value.trim();
        const name = document.getElementById('new-user-name').value.trim();
        const role = document.getElementById('new-user-role').value;

        if (usersData[dni]) {
            alert('Ya existe un usuario con este DNI. Por favor, usa un DNI único.');
            return;
        }

        const newUser = { dni, name, role, avatar: '' }; // Avatar vacío por defecto
        await saveUser(dni, newUser);
        usersData[dni] = newUser; // Actualizar datos en memoria
        alert(`Usuario ${name} (${dni}) añadido con rol ${appRoles.find(r => r.value === role)?.label || role}.`);
        addUserForm.reset();
        renderUsersList();
    });

    cancelUserManagerBtn.addEventListener('click', () => {
        userManagerView.classList.add('hidden');
        document.body.classList.remove('editor-active');
        showMainSelectionView(); // Volver a la vista principal
    });

    usersListContainer.addEventListener('click', async (e) => {
        const target = e.target;
        const dni = target.dataset.dni || target.closest('button')?.dataset.dni;
        if (!dni) return;

        if (target.classList.contains('edit-user-role-btn')) {
            const user = usersData[dni];
            if (!user) return;

            document.getElementById('edit-user-role-title').textContent = `Editar Rol de ${user.name}`;
            document.getElementById('edit-user-role-name').textContent = `DNI: ${user.dni}`;
            const select = document.getElementById('edit-user-role-select');
            select.innerHTML = appRoles.map(r => `<option value="${r.value}" ${user.role === r.value ? 'selected' : ''}>${r.label}</option>`).join('');
            select.dataset.editingDni = dni; // Guardar el DNI que se está editando
            editUserRoleModal.classList.remove('hidden');
        } else if (target.classList.contains('delete-user-btn')) {
            const user = usersData[dni];
            if (!user) return;
            showConfirmationModal(`Eliminar Usuario`, `¿Estás seguro de que quieres eliminar a <strong>${user.name} (${user.dni})</strong>? Esta acción es irreversible.`, async () => {
                await deleteUser(dni);
                delete usersData[dni];
                alert(`Usuario ${user.name} eliminado.`);
                renderUsersList();
                updateUIForLoginState(); // Actualizar UI por si el usuario logueado fue eliminado
            });
        }
    });

    saveUserRoleBtn.addEventListener('click', async () => {
        const select = document.getElementById('edit-user-role-select');
        const dni = select.dataset.editingDni;
        const newRole = select.value;
        if (!dni || !usersData[dni]) return;

        await saveUser(dni, { role: newRole });
        usersData[dni].role = newRole; // Actualizar en memoria
        alert(`Rol de ${usersData[dni].name} actualizado a ${appRoles.find(r => r.value === newRole)?.label || newRole}.`);
        editUserRoleModal.classList.add('hidden');
        renderUsersList();
        updateUIForLoginState(); // Actualizar UI por si el rol del usuario logueado cambió
    });

    cancelUserRoleBtn.addEventListener('click', () => {
        editUserRoleModal.classList.add('hidden');
    });

    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        sessionStorage.removeItem('loggedInUserDNI');
        sessionStorage.removeItem('loggedInUserRole'); // Limpiar el rol al cerrar sesión
        updateUIForLoginState();
    });

    sidebarOverlay.addEventListener('click', closeSidebar);

    manageMembersBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showMemberManager();
        closeSidebar();
    });

    manageReportsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (isAdmin()) { // Solo permitir si es admin
            showManageReportsView();
            closeSidebar();
        }
    });

    manageUsersBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showUserManagerView();
        closeSidebar();
    });

    // Función de ayuda para normalizar nombres (minúsculas, sin acentos)
    function normalizeName(name) {
        if (!name) return '';
        return name.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }

    function renderMonthReportGroup(month, reports) {
        const [year, monthNum] = month.split('-');
        const monthName = new Date(year, monthNum - 1).toLocaleString('es-ES', { month: 'long' });
        const formattedTitle = `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} de ${year}`;
    
        const allPublishers = getAllPublisherNames();
        
        // Crear un mapa de informes usando nombres normalizados para evitar duplicados por mayúsculas/minúsculas/acentos
        const reportsByNormalizedName = new Map();
        reports.forEach(report => {
            reportsByNormalizedName.set(normalizeName(report.name), report);
        });
    
        // Crear una lista combinada para ordenar
        const displayItems = allPublishers.map(publisherName => {
            const normalized = normalizeName(publisherName);
            const report = reportsByNormalizedName.get(normalized);
            return report ? { ...report, submitted: true } : { name: publisherName, submitted: false };
        });
    
        // Ordenar alfabéticamente por nombre
        displayItems.sort((a, b) => a.name.localeCompare(b.name));
    
        return `
            <div class="report-month-group">
                <details open>
                    <summary class="report-month-header">
                        ${formattedTitle}
                        <span class="report-count-badge">${reportsByNormalizedName.size} / ${allPublishers.length} informes</span>
                    </summary>
                    <div class="report-month-content">
                        ${displayItems.map(item => {
                            if (item.submitted) {
                                // Renderizar informe entregado
                                return `
                                    <div class="report-item">
                                        <div class="report-item-header">
                                            <strong>${item.name}</strong>
                                            <small>${new Date(item.submittedAt.seconds * 1000).toLocaleString('es-ES')}</small>
                                        </div>
                                        ${item.isRegularPioneer ? `<p style="color: var(--primary-color); font-weight: bold;">Precursor Regular (Horas: ${item.hours || 0}, Estudios: ${item.studies || 0})</p>` : ''}
                                        <p><strong>Participó:</strong> ${item.participated ? 'Sí' : 'No'}</p>
                                        <p><strong>Precursorado Auxiliar:</strong> ${item.pioneerType === 'none' ? 'No' : item.pioneerType + 'h'}</p>
                                        ${item.notes ? `<p class="report-notes"><strong>Notas:</strong> ${item.notes}</p>` : ''}
                                    </div>`;
                            } else {
                                // Renderizar publicador faltante
                                return `
                                <div class="report-item report-item-missing">
                                    <strong>${item.name}</strong>
                                    <p style="font-weight: bold; margin-top: 8px;">Informe no entregado</p>
                                </div>
                                `;
                            }
                        }).join('')}
                    </div>
                </details>
            </div>`;
    }

    congregationGroupsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showCongregationGroupsView();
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
    
    avatarFileInput.addEventListener('change', async () => {
        const file = avatarFileInput.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                avatarPreview.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    });
    
    saveAvatarBtn.addEventListener('click', async () => {
        const file = avatarFileInput.files[0];
        const loggedInDNI = sessionStorage.getItem('loggedInUserDNI');
    
        if (!loggedInDNI || !usersData[loggedInDNI]) {
            alert("No se ha podido identificar al usuario.");
            return;
        }
    
        // Si no se seleccionó un archivo nuevo, no hacer nada.
        if (!file) {
            editProfileModal.classList.add('hidden');
            return;
        }
    
        // Cambiar el texto del botón para dar feedback al usuario
        saveAvatarBtn.textContent = 'Subiendo...';
        saveAvatarBtn.disabled = true;
    
        try {
            // 1. Crear una referencia en Firebase Storage
            const filePath = `avatars/${loggedInDNI}/${file.name}`;
            const fileRef = storage.ref(filePath);
    
            // 2. Subir el archivo
            const uploadTask = await fileRef.put(file);
    
            // 3. Obtener la URL de descarga
            const downloadURL = await uploadTask.ref.getDownloadURL();
    
            // 4. Actualizar solo el campo 'avatar' en Firestore
            await db.collection('users').doc(loggedInDNI).update({ avatar: downloadURL });
    
            // 5. Actualizar la UI localmente
            usersData[loggedInDNI].avatar = downloadURL;
            updateUIForLoginState();
            alert("¡Avatar actualizado con éxito!");
    
        } catch (error) {
            console.error("Error al subir el avatar:", error);
            alert("Hubo un problema al guardar la imagen. Inténtalo de nuevo.");
        } finally {
            // Restaurar el botón y cerrar el modal
            saveAvatarBtn.textContent = 'Guardar';
            saveAvatarBtn.disabled = false;
            editProfileModal.classList.add('hidden');
            avatarFileInput.value = ''; // Limpiar el input
        }
    });
    
    // --- Lógica de Eventos ---
    eventsMenuToggle.addEventListener('click', (e) => {
        e.preventDefault();
        toggleEventsSubmenu();
    });

    cleaningMenuToggle.addEventListener('click', (e) => {
        e.preventDefault();
        toggleCleaningSubmenu();
    });

    cleaningSuggestionsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        renderCleaningSuggestions(); // Renderizar el contenido antes de mostrar
        cleaningSuggestionsModal.classList.remove('hidden');
        closeSidebar();
    });

    viewEventsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showEventsView();
        closeSidebar();
    });
    cleaningScheduleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showCleaningView();
        closeSidebar();
    });

    document.getElementById('close-cleaning-suggestions-btn').addEventListener('click', () => {
        cleaningSuggestionsModal.classList.add('hidden');
    });

    territoriesBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showTerritoriesView();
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

    clearDataBtn.addEventListener('click', async () => {
        if (confirm('¿ESTÁS SEGURO?\nEsta acción es irreversible y borrará TODOS los datos guardados (programas, integrantes, historial).')) {
            // Esta es una operación peligrosa. Idealmente, se haría con permisos de administrador.
            // Por ahora, borraremos las colecciones principales.
            alert("Funcionalidad de borrado total debe ser implementada con cuidado en el servidor.");
            // location.reload();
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

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const dni = dniInput.value.trim();
        if (usersData[dni]) {
            sessionStorage.setItem('loggedInUserDNI', dni);
            sessionStorage.setItem('loggedInUserRole', usersData[dni].role || 'viewer'); // Guardar el rol
            loginModal.classList.add('hidden');
            updateUIForLoginState();
            showMainSelectionView(); // Recargar la vista principal para mostrar opciones de admin
        } else {
            alert('DNI incorrecto. Por favor, inténtalo de nuevo.');
            dniInput.value = '';
        }
    });

    // --- Lógica para forzar solo números en campos DNI ---
    const enforceNumericInput = (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
    };
    dniInput.addEventListener('input', enforceNumericInput);
    document.getElementById('new-user-dni').addEventListener('input', enforceNumericInput);

    // --- Carga Inicial ---
    const appLoader = document.getElementById('app-loader');
    await loadInitialData();

    // Ocultar el loader después de la carga
    if (appLoader) {
        appLoader.style.opacity = '0';
        setTimeout(() => {
            appLoader.style.display = 'none';
        }, 500); // Coincide con la duración de la transición en CSS
    }

    showMainSelectionView(); // Mostrar la nueva vista de selección al inicio

    // Cargar preferencia de modo oscuro personal al iniciar
    const loggedInDNI = sessionStorage.getItem('loggedInUserDNI');
    let userPrefersDark = false;

    if (loggedInDNI && usersData[loggedInDNI]) {
        // Si el usuario está logueado, usar su preferencia de Firebase
        userPrefersDark = usersData[loggedInDNI].darkMode === true;
    } else {
        // Si no está logueado, usar la preferencia del almacenamiento local
        userPrefersDark = localStorage.getItem('darkMode') === 'true';
    }

    // Aplicar la preferencia cargada
    darkModeSwitch.checked = userPrefersDark;
    // Llamar a la función sin 'await' para no bloquear la carga de la UI
    applyDarkMode(userPrefersDark);

    // Mostrar la alerta de limpieza después de cargar todo
    showCleaningAlert();

    // Control de la visibilidad de la sidebar y el overlay
    sidebar.addEventListener('transitionend', () => {
        if (sidebar.classList.contains('active')) {
            sidebarOverlay.classList.remove('hidden');
        }
    });
    updateUIForLoginState();
});
