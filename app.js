/* ==========================================================================
   LÓGICA DE LA APLICACIÓN (app.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- CONFIGURACIÓN DE FIREBASE (NUBE) ---
    const firebaseConfig = {
        apiKey: "AIzaSyB6Cd5vp3KmpZ2gm2siFUrGy9k-8resJaY",
        authDomain: "icfes-masterclass.firebaseapp.com",
        projectId: "icfes-masterclass",
        storageBucket: "icfes-masterclass.firebasestorage.app",
        messagingSenderId: "875427943135",
        appId: "1:875427943135:web:d2386e346ff6ecbdc58f6a",
        measurementId: "G-VY5CS7MPG8"
    };

    // Inicializar Firebase en la nube
    firebase.initializeApp(firebaseConfig);
    const db = firebase.firestore();
    const registrationsCollection = db.collection('registrations');

    // --- ESTADO GLOBAL ---
    let registrations = [];
    const TARGET_DATE = new Date('2026-06-13T09:00:00-05:00'); // Sábado, 13 de Junio de 2026, 9:00 AM COL
    
    // Datos de ejemplo para poblar el dashboard si está vacío
    const MOCK_REGISTRATIONS = [
        {
            id: 'ICFES-7182',
            fullName: 'Alejandro Restrepo Díaz',
            email: 'alejandro.res@gmail.com',
            phone: '3157849201',
            department: 'Antioquia',
            school: 'Colegio San Ignacio de Loyola',
            grade: '11°',
            weakSubject: 'Matemáticas',
            date: '2026-05-24T10:14:32-05:00'
        },
        {
            id: 'ICFES-4859',
            fullName: 'Valentina Silva Castro',
            email: 'valen.silva@hotmail.com',
            phone: '3004859203',
            department: 'Bogotá D.C.',
            school: 'Gimnasio Moderno',
            grade: '11°',
            weakSubject: 'Ciencias Naturales',
            date: '2026-05-25T14:22:10-05:00'
        },
        {
            id: 'ICFES-9204',
            fullName: 'Santiago Ortega Muñoz',
            email: 'santi.ortega@yahoo.com',
            phone: '3104928504',
            department: 'Valle del Cauca',
            school: 'Colegio Berchmans',
            grade: '10°',
            weakSubject: 'Lectura Crítica',
            date: '2026-05-25T17:45:00-05:00'
        },
        {
            id: 'ICFES-3019',
            fullName: 'Mariana Mendoza Gómez',
            email: 'mariana.mendoza@outlook.com',
            phone: '3204928192',
            department: 'Atlántico',
            school: 'Colegio Marymount',
            grade: 'Graduado',
            weakSubject: 'Inglés',
            date: '2026-05-26T08:30:15-05:00'
        },
        {
            id: 'ICFES-1153',
            fullName: 'Mateo Gutiérrez Vélez',
            email: 'mateogut@gmail.com',
            phone: '3128492019',
            department: 'Santander',
            school: 'Colegio San Pedro Claver',
            grade: '11°',
            weakSubject: 'Sociales y C.',
            date: '2026-05-26T11:05:44-05:00'
        }
    ];

    // --- DATOS DE LAS MATERIAS (SUBJECT DETAILS) ---
    const SUBJECT_DATA = {
        mat: {
            title: 'Matemáticas en el ICFES',
            desc: 'Representa el 20% del puntaje total. Aprenderás a dominar la interpretación de gráficas, álgebra elemental, estadística básica y geometría conceptual rápida para resolver problemas sin cálculos engorrosos.',
            bullets: [
                'Regla de tres simple y compuesta en problemas de la vida real.',
                'Interpretación rápida de tablas estadísticas y diagramas de barras/torta.',
                'Conceptos esenciales de probabilidad y geometría espacial aplicada.'
            ],
            questions: 24
        },
        lec: {
            title: 'Lectura Crítica en el ICFES',
            desc: 'Evalúa la capacidad de comprender, interpretar y evaluar textos. Te enseñaremos técnicas de escaneo rápido de lecturas extensas, identificación de premisas, tesis y tipos de argumentos.',
            bullets: [
                'Identificación del núcleo argumentativo y la tesis principal del autor.',
                'Diferenciación entre textos continuos (ensayos, novelas) y discontinuos (infografías, cómics).',
                'Técnicas de descarte para preguntas basadas en enunciados con doble negación.'
            ],
            questions: 36
        },
        nat: {
            title: 'Ciencias Naturales en el ICFES',
            desc: 'Integra conceptos de Física, Química y Biología, junto con la Ciencia, Tecnología y Sociedad. Dominarás el análisis de experimentos científicos, variables de laboratorio y ciclos naturales.',
            bullets: [
                'Identificación de variables dependientes, independientes y de control.',
                'Conceptos clave de termodinámica, química orgánica básica y genética celular.',
                'Comprensión del método científico y lectura veloz de diagramas experimentales.'
            ],
            questions: 29
        },
        soc: {
            title: 'Sociales y Ciudadanas en el ICFES',
            desc: 'Evalúa el conocimiento de la Constitución Colombiana, la historia del país, la geografía y el pensamiento social. Aprenderás a analizar problemáticas desde una perspectiva de multiperspectivismo.',
            bullets: [
                'Análisis de conflictos desde múltiples actores y sus intereses individuales.',
                'Principios constitucionales básicos, derechos fundamentales y mecanismos de participación.',
                'Estructura del Estado colombiano y análisis crítico de discursos socioeconómicos.'
            ],
            questions: 28
        },
        ing: {
            title: 'Inglés en el ICFES',
            desc: 'Dividido en 7 partes bien estructuradas. Te daremos los atajos para resolver rápido los avisos (Parte 1), emparejamiento de vocabulario (Parte 2), conversaciones cortas (Parte 3) y comprensión lectora avanzada (Partes 4 a 7).',
            bullets: [
                'Reconocimiento de palabras clave y conectores lógicos de causa, efecto y contraste.',
                'Dominio práctico de tiempos verbales (Pasado Simple, Presente Perfecto, Condicionales).',
                'Estrategias de "cloze test" (completar espacios) basadas en preposiciones y phrasal verbs.'
            ],
            questions: 45
        }
    };

    // --- ELEMENTOS DEL DOM ---
    // Vistas principales
    const studentView = document.getElementById('studentView');
    const adminView = document.getElementById('adminView');
    
    // Toggles de administración
    const toggleAdminBtnTop = document.getElementById('toggleAdminBtnTop');
    const toggleAdminBtnFooter = document.getElementById('toggleAdminBtnFooter');
    const exitAdminBtn = document.getElementById('exitAdminBtn');
    const footerHomeLink = document.getElementById('footerHomeLink');
    const navLogo = document.getElementById('navLogo');
    
    // Registro
    const registerForm = document.getElementById('registerForm');
    const formWrapper = document.getElementById('formWrapper');
    const successWrapper = document.getElementById('successWrapper');
    const registerAnotherBtn = document.getElementById('registerAnotherBtn');
    
    // Inputs del formulario
    const fullNameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const departmentSelect = document.getElementById('department');
    const schoolInput = document.getElementById('school');
    const gradeSelect = document.getElementById('grade');
    
    // Ticket digital
    const ticketStudentName = document.getElementById('ticketStudentName');
    const ticketStudentSchool = document.getElementById('ticketStudentSchool');
    const ticketFocus = document.getElementById('ticketFocus');
    const ticketNumber = document.getElementById('ticketNumber');
    const ticketQR = document.getElementById('ticketQR');
    const qrPlaceholder = document.getElementById('qrPlaceholder');
    const printTicketBtn = document.getElementById('printTicketBtn');
    const whatsappShareBtn = document.getElementById('whatsappShareBtn');
    
    // FAQ
    const faqItems = document.querySelectorAll('.faq-item');
    
    // Admin Dashboard Stats
    const statTotalUsers = document.getElementById('statTotalUsers');
    const statTopWeakSubject = document.getElementById('statTopWeakSubject');
    const statTopDept = document.getElementById('statTopDept');
    const statGradePercent = document.getElementById('statGradePercent');
    
    // Admin Charts & Tables
    const weakSubjectsChart = document.getElementById('weakSubjectsChart');
    const gradesChart = document.getElementById('gradesChart');
    const registrationsTable = document.getElementById('registrationsTable');
    const tableBody = document.getElementById('tableBody');
    const tableEmptyState = document.getElementById('tableEmptyState');
    const adminSearchInput = document.getElementById('adminSearchInput');
    const adminFilterSubject = document.getElementById('adminFilterSubject');
    const exportCsvBtn = document.getElementById('exportCsvBtn');

    // --- INICIALIZACIÓN ---
    function init() {
        // Cargar datos guardados
        loadRegistrations();
        
        // Iniciar temporizador
        startCountdown();
        
        // Configurar selector de materias
        setupSubjectSelector();
        
        // Configurar FAQ
        setupFAQ();
        
        // Validaciones en tiempo real para inputs
        setupInputValidations();
        
        // Inicializar ticket interactivo 3D parallax
        setupTicketInteractivity();
    }

    // --- CONTROL DE PERSISTENCIA (LOCALSTORAGE) ---
    // --- CONTROL DE PERSISTENCIA (FIREBASE FIRESTORE EN LA NUBE) ---
    function loadRegistrations() {
        // Escuchar cambios en tiempo real desde Firestore
        registrationsCollection.orderBy('date', 'desc').onSnapshot((snapshot) => {
            registrations = [];
            snapshot.forEach((doc) => {
                registrations.push(doc.data());
            });
            
            // Si la base de datos está vacía (por ejemplo, primer uso), poblarla con registros mock
            if (registrations.length === 0) {
                console.log("Base de datos en la nube vacía. Poblando con registros iniciales...");
                MOCK_REGISTRATIONS.forEach(mock => {
                    registrationsCollection.doc(mock.id).set(mock);
                });
            } else {
                // Forzar actualización de la tabla y estadísticas si el dashboard está activo
                if (adminView.classList.contains('active')) {
                    renderDashboard();
                }
            }
        }, (error) => {
            console.error("Error al leer desde Firebase Firestore: ", error);
            // Respaldo secundario local si falla la red
            const stored = localStorage.getItem('icfes_registrations');
            if (stored) {
                registrations = JSON.parse(stored);
            } else {
                registrations = [...MOCK_REGISTRATIONS];
            }
        });
    }

    function saveRegistration(newReg) {
        // Guardar en la nube (Firestore) usando el ID como identificador del documento
        return registrationsCollection.doc(newReg.id).set(newReg)
            .then(() => {
                console.log("Registro sincronizado exitosamente con la nube (Firebase Firestore).");
                // Guardar también una copia local
                localStorage.setItem('icfes_registrations', JSON.stringify(registrations));
            })
            .catch((error) => {
                console.error("Error al registrar en la nube, guardando localmente: ", error);
                // Respaldo local
                registrations.unshift(newReg);
                localStorage.setItem('icfes_registrations', JSON.stringify(registrations));
            });
    }

    // --- NAVEGACIÓN ENTRE VISTAS (SPA) ---
    function showView(viewId) {
        if (viewId === 'admin') {
            studentView.classList.remove('active');
            studentView.style.display = 'none';
            adminView.style.display = 'block';
            setTimeout(() => adminView.classList.add('active'), 50);
            
            // Actualizar datos del dashboard
            renderDashboard();
            
            // Marcar botón activo en footer
            footerHomeLink.classList.remove('footer-link-active');
            toggleAdminBtnFooter.classList.add('footer-link-active');
            toggleAdminBtnTop.classList.add('btn-primary');
            toggleAdminBtnTop.classList.remove('btn-secondary');
        } else {
            adminView.classList.remove('active');
            adminView.style.display = 'none';
            studentView.style.display = 'block';
            setTimeout(() => studentView.classList.add('active'), 50);
            
            // Marcar botón activo en footer
            toggleAdminBtnFooter.classList.remove('footer-link-active');
            footerHomeLink.classList.add('footer-link-active');
            toggleAdminBtnTop.classList.remove('btn-primary');
            toggleAdminBtnTop.classList.add('btn-secondary');
        }
    }

    // Listeners de navegación
    toggleAdminBtnTop.addEventListener('click', () => {
        if (adminView.classList.contains('active')) {
            showView('student');
        } else {
            showView('admin');
        }
    });

    toggleAdminBtnFooter.addEventListener('click', () => showView('admin'));
    exitAdminBtn.addEventListener('click', () => showView('student'));
    footerHomeLink.addEventListener('click', (e) => {
        e.preventDefault();
        showView('student');
    });
    navLogo.addEventListener('click', (e) => {
        e.preventDefault();
        showView('student');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // --- TEMPORIZADOR REGRESIVO (COUNTDOWN) ---
    function startCountdown() {
        const daysVal = document.getElementById('days');
        const hoursVal = document.getElementById('hours');
        const minutesVal = document.getElementById('minutes');
        const secondsVal = document.getElementById('seconds');
        
        function updateTimer() {
            const now = new Date();
            const difference = TARGET_DATE - now;
            
            if (difference <= 0) {
                document.getElementById('countdownTimer').innerHTML = `<div class="tag-badge" style="grid-column: span 4; font-size: 1.2rem; padding: 1rem;"><i class="fa-solid fa-satellite-dish pulse-effect"></i> ¡LA MASTERCLASS ESTÁ EN VIVO!</div>`;
                return;
            }
            
            const days = Math.floor(difference / (1000 * 60 * 60 * 24));
            const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((difference % (1000 * 60)) / 1000);
            
            daysVal.textContent = String(days).padStart(2, '0');
            hoursVal.textContent = String(hours).padStart(2, '0');
            minutesVal.textContent = String(minutes).padStart(2, '0');
            secondsVal.textContent = String(seconds).padStart(2, '0');
        }
        
        updateTimer();
        setInterval(updateTimer, 1000);
    }

    // --- INTERACTIVIDAD DE ÁREAS EVALUADAS ---
    function setupSubjectSelector() {
        const selectorItems = document.querySelectorAll('.subject-item');
        const subjectTitle = document.getElementById('subjectTitle');
        const subjectDesc = document.getElementById('subjectDesc');
        const subjectBullets = document.getElementById('subjectBullets');
        const detailCard = document.getElementById('subjectDetailCard');
        const badgeNumber = detailCard.querySelector('.badge-number');
        
        selectorItems.forEach(item => {
            item.addEventListener('click', () => {
                // Quitar clase activa de todos
                selectorItems.forEach(i => i.classList.remove('active'));
                
                // Agregar activa al seleccionado
                item.classList.add('active');
                
                // Obtener clave de la materia
                const key = item.getAttribute('data-subject');
                const data = SUBJECT_DATA[key];
                
                if (data) {
                    // Animación de salida sutil
                    detailCard.style.opacity = '0.3';
                    detailCard.style.transform = 'translateY(5px)';
                    
                    setTimeout(() => {
                        // Cambiar datos
                        subjectTitle.textContent = data.title;
                        subjectDesc.textContent = data.desc;
                        badgeNumber.textContent = data.questions;
                        
                        // Regenerar lista de viñetas
                        subjectBullets.innerHTML = '';
                        data.bullets.forEach(bullet => {
                            const li = document.createElement('li');
                            li.innerHTML = `<i class="fa-solid fa-check text-accent"></i> ${bullet}`;
                            subjectBullets.appendChild(li);
                        });
                        
                        // Animación de entrada
                        detailCard.style.opacity = '1';
                        detailCard.style.transform = 'translateY(0)';
                    }, 150);
                }
            });
        });
        
        // Estilos para transición en la tarjeta de detalles
        detailCard.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    }

    // --- ACCORDION PREGUNTAS FRECUENTES (FAQ) ---
    function setupFAQ() {
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                
                // Cerrar todas primero
                faqItems.forEach(i => i.classList.remove('active'));
                
                // Abrir la seleccionada si no estaba activa
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        });
    }

    // --- VALIDACIONES DE FORMULARIO EN TIEMPO REAL ---
    function setupInputValidations() {
        // Validación Nombre
        fullNameInput.addEventListener('blur', () => validateField(fullNameInput, 'fullNameError', val => val.trim().length >= 3));
        fullNameInput.addEventListener('input', () => clearFieldError(fullNameInput, 'fullNameError'));

        // Validación Correo
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        emailInput.addEventListener('blur', () => validateField(emailInput, 'emailError', val => emailRegex.test(val.trim())));
        emailInput.addEventListener('input', () => clearFieldError(emailInput, 'emailError'));

        // Validación Celular (Formato colombiano: 10 dígitos, empieza por 3)
        phoneInput.addEventListener('input', (e) => {
            // Filtrar solo números
            let val = e.target.value.replace(/\D/g, '');
            if (val.length > 10) val = val.substring(0, 10);
            e.target.value = val;
            
            clearFieldError(phoneInput, 'phoneError');
        });
        phoneInput.addEventListener('blur', () => {
            validateField(phoneInput, 'phoneError', val => val.length === 10 && val.startsWith('3'));
        });

        // Validación Departamento
        departmentSelect.addEventListener('change', () => {
            validateField(departmentSelect, 'departmentError', val => val !== '');
        });

        // Validación Colegio
        schoolInput.addEventListener('blur', () => validateField(schoolInput, 'schoolError', val => val.trim().length >= 3));
        schoolInput.addEventListener('input', () => clearFieldError(schoolInput, 'schoolError'));

        // Validación Grado
        gradeSelect.addEventListener('change', () => {
            validateField(gradeSelect, 'gradeError', val => val !== '');
        });
        
        // Limpieza de error en radios de materias al seleccionar
        const radioInputs = document.querySelectorAll('input[name="weakSubject"]');
        radioInputs.forEach(radio => {
            radio.addEventListener('change', () => {
                document.getElementById('weakSubjectError').style.display = 'none';
                document.querySelector('.subject-radio-group').parentNode.classList.remove('has-error');
            });
        });
    }

    function validateField(inputElement, errorId, validationFn) {
        const value = inputElement.value;
        const errorElement = document.getElementById(errorId);
        const formGroup = inputElement.closest('.form-group');
        
        if (validationFn(value)) {
            errorElement.style.display = 'none';
            formGroup.classList.remove('has-error');
            return true;
        } else {
            errorElement.style.display = 'block';
            formGroup.classList.add('has-error');
            return false;
        }
    }

    function clearFieldError(inputElement, errorId) {
        const errorElement = document.getElementById(errorId);
        const formGroup = inputElement.closest('.form-group');
        errorElement.style.display = 'none';
        formGroup.classList.remove('has-error');
    }

    function validateWholeForm() {
        let isValid = true;
        
        // Validar individuales
        if (!validateField(fullNameInput, 'fullNameError', val => val.trim().length >= 3)) isValid = false;
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!validateField(emailInput, 'emailError', val => emailRegex.test(val.trim()))) isValid = false;
        
        if (!validateField(phoneInput, 'phoneError', val => val.length === 10 && val.startsWith('3'))) isValid = false;
        
        if (!validateField(departmentSelect, 'departmentError', val => val !== '')) isValid = false;
        
        if (!validateField(schoolInput, 'schoolError', val => val.trim().length >= 3)) isValid = false;
        
        if (!validateField(gradeSelect, 'gradeError', val => val !== '')) isValid = false;
        
        // Validar radio de materia débil
        const weakSubjectChecked = document.querySelector('input[name="weakSubject"]:checked');
        const weakSubjectError = document.getElementById('weakSubjectError');
        const radioGroup = document.querySelector('.subject-radio-group');
        
        if (!weakSubjectChecked) {
            weakSubjectError.style.display = 'block';
            radioGroup.parentNode.classList.add('has-error');
            isValid = false;
        } else {
            weakSubjectError.style.display = 'none';
            radioGroup.parentNode.classList.remove('has-error');
        }
        
        return isValid;
    }

    // --- PROCESO DE REGISTRO ---
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // 1. Validar formulario completo
        if (!validateWholeForm()) {
            // Hacer scroll suave al primer error
            const firstError = document.querySelector('.form-group.has-error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }
        
        // Bloquear botón para simular procesamiento
        const submitBtn = document.getElementById('submitFormBtn');
        const originalBtnHTML = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Procesando tu Reserva...`;
        
        setTimeout(() => {
            // 2. Extraer datos
            const weakSubjectChecked = document.querySelector('input[name="weakSubject"]:checked').value;
            const regIdNum = Math.floor(1000 + Math.random() * 9000);
            
            const newReg = {
                id: `ICFES-${regIdNum}`,
                fullName: fullNameInput.value.trim(),
                email: emailInput.value.trim(),
                phone: phoneInput.value,
                department: departmentSelect.value,
                school: schoolInput.value.trim(),
                grade: gradeSelect.value,
                weakSubject: weakSubjectChecked,
                date: new Date().toISOString()
            };
            
            // 3. Guardar en localStorage
            saveRegistration(newReg);
            
            // 4. Poblar Ticket
            populateTicket(newReg);
            
            // 5. Transición Visual de Éxito
            formWrapper.classList.add('hidden');
            successWrapper.classList.remove('hidden');
            
            // Hacer scroll al ticket
            successWrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
            
            // Restaurar botón
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;
            
            // Limpiar formulario para el próximo registro
            registerForm.reset();
            
        }, 1200); // 1.2 segundos de simulación premium de carga
    });

    // --- RENDERIZADO DEL TICKET DIGITAL ---
    function populateTicket(regData) {
        // Inyectar textos
        ticketStudentName.textContent = regData.fullName.toUpperCase();
        ticketStudentSchool.textContent = regData.school;
        ticketFocus.textContent = regData.weakSubject.toUpperCase();
        ticketNumber.textContent = `#${regData.id}`;
        
        // Configurar WhatsApp Link
        const messageText = `Hola! Acabo de registrarme a la Masterclass ICFES Saber 11° y quiero reclamar mi cuadernillo de regalo. Mi ID de registro es ${regData.id}.`;
        whatsappShareBtn.href = `https://api.whatsapp.com/send?phone=573001234567&text=${encodeURIComponent(messageText)}`;
        
        // Generar QR Code real dinámicamente con API Pública gratuita
        const qrData = `https://icfesmasterclass.edu.co/ticket?id=${regData.id}&name=${encodeURIComponent(regData.fullName)}`;
        ticketQR.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}&color=0b0f19&bgcolor=ffffff&qzone=1`;
        
        // Manejar fallas de red de carga de QR
        ticketQR.onerror = () => {
            ticketQR.classList.add('hidden');
            qrPlaceholder.classList.remove('hidden');
        };
        ticketQR.onload = () => {
            ticketQR.classList.remove('hidden');
            qrPlaceholder.classList.add('hidden');
        };
    }

    // Registrar otro estudiante
    registerAnotherBtn.addEventListener('click', () => {
        successWrapper.classList.add('hidden');
        formWrapper.classList.remove('hidden');
        formWrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    // Impresión de ticket
    printTicketBtn.addEventListener('click', () => {
        window.print();
    });

    // --- INTERACTIVIDAD 3D DEL TICKET (PARALLAX EN RATÓN) ---
    function setupTicketInteractivity() {
        const ticket = document.getElementById('digitalTicket');
        const container = ticket.closest('.ticket-perspective');
        
        if (!ticket || !container) return;
        
        container.addEventListener('mousemove', (e) => {
            const rect = container.getBoundingClientRect();
            // Calcular posiciones relativas del puntero (-1 a 1)
            const x = (e.clientX - rect.left) / rect.width * 2 - 1;
            const y = (e.clientY - rect.top) / rect.height * 2 - 1;
            
            // Rotar sutilmente en base al cursor
            const rotateX = -y * 12; // Máximo 12 grados
            const rotateY = x * 12;
            
            ticket.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
            
            // Mover brillo dinámicamente
            const glow = ticket.querySelector('.ticket-glow');
            glow.style.background = `radial-gradient(circle at ${(x+1)*50}% ${(y+1)*50}%, hsla(224, 76%, 52%, 0.22) 0%, transparent 60%)`;
        });
        
        container.addEventListener('mouseleave', () => {
            // Retornar a estado inicial suave
            ticket.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
            const glow = ticket.querySelector('.ticket-glow');
            glow.style.background = `radial-gradient(circle at 10% 20%, hsla(224, 76%, 52%, 0.15) 0%, transparent 60%)`;
        });
    }

    // --- PANEL DE ADMINISTRACIÓN: CONTROLADORES & RENDER ---
    function renderDashboard() {
        // Asegurarse de tener los datos actualizados de localStorage
        loadRegistrations();
        
        // 1. Renderizar Métricas Principales
        const total = registrations.length;
        statTotalUsers.textContent = total;
        
        if (total === 0) {
            statTopWeakSubject.textContent = '-';
            statTopDept.textContent = '-';
            statGradePercent.textContent = '0%';
            renderEmptyTable();
            renderCharts(0, {}, {});
            return;
        }

        // Frecuencias
        const weakSubjectFreq = {};
        const deptFreq = {};
        let grade11Count = 0;
        
        registrations.forEach(r => {
            // Grados
            if (r.grade === '11°') grade11Count++;
            
            // Materias débiles
            weakSubjectFreq[r.weakSubject] = (weakSubjectFreq[r.weakSubject] || 0) + 1;
            
            // Departamentos
            deptFreq[r.department] = (deptFreq[r.department] || 0) + 1;
        });

        // Mayor dificultad (Materia top)
        let topSubject = '-';
        let maxSubjCount = 0;
        for (const [subj, count] of Object.entries(weakSubjectFreq)) {
            if (count > maxSubjCount) {
                maxSubjCount = count;
                topSubject = subj;
            }
        }
        statTopWeakSubject.textContent = topSubject;

        // Departamento Líder
        let topDept = '-';
        let maxDeptCount = 0;
        for (const [dept, count] of Object.entries(deptFreq)) {
            if (count > maxDeptCount) {
                maxDeptCount = count;
                topDept = dept;
            }
        }
        statTopDept.textContent = topDept;

        // Porcentaje grado 11
        const percent11 = Math.round((grade11Count / total) * 100);
        statGradePercent.textContent = `${percent11}%`;

        // 2. Renderizar Gráficas CSS
        renderCharts(total, weakSubjectFreq, deptFreq);

        // 3. Renderizar Tabla Filtrada
        filterAndRenderTable();
    }

    function renderCharts(total, weakSubjectFreq, deptFreq) {
        // Grafica de Materias Débiles
        const subjects = ['Matemáticas', 'Lectura Crítica', 'Ciencias Naturales', 'Sociales y C.', 'Inglés'];
        weakSubjectsChart.innerHTML = '';
        
        subjects.forEach(subj => {
            const count = weakSubjectFreq[subj] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            
            const barRow = document.createElement('div');
            barRow.className = 'chart-bar-row';
            barRow.innerHTML = `
                <div class="bar-label-group">
                    <span class="bar-label">${subj}</span>
                    <span class="bar-count">${count} estud. (${pct}%)</span>
                </div>
                <div class="bar-track">
                    <div class="bar-fill" style="width: 0%"></div>
                </div>
            `;
            weakSubjectsChart.appendChild(barRow);
            
            // Animar el ancho de la barra
            setTimeout(() => {
                const fill = barRow.querySelector('.bar-fill');
                if (fill) fill.style.width = `${pct}%`;
            }, 100);
        });

        // Gráfica de Grados Escolares
        const grades = ['10°', '11°', 'Graduado'];
        const gradeLabels = { '10°': '10° Grado', '11°': '11° Grado', 'Graduado': 'Bachilleres' };
        gradesChart.innerHTML = '';
        
        // Calcular frecuencias de grados
        const gradeFreq = {};
        registrations.forEach(r => {
            gradeFreq[r.grade] = (gradeFreq[r.grade] || 0) + 1;
        });

        grades.forEach(g => {
            const count = gradeFreq[g] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            
            const barRow = document.createElement('div');
            barRow.className = 'chart-bar-row';
            barRow.innerHTML = `
                <div class="bar-label-group">
                    <span class="bar-label">${gradeLabels[g]}</span>
                    <span class="bar-count">${count} estud. (${pct}%)</span>
                </div>
                <div class="bar-track">
                    <div class="bar-fill" style="width: 0%; background: linear-gradient(90deg, var(--accent), hsl(43, 96%, 65%));"></div>
                </div>
            `;
            gradesChart.appendChild(barRow);
            
            // Animar barra
            setTimeout(() => {
                const fill = barRow.querySelector('.bar-fill');
                if (fill) fill.style.width = `${pct}%`;
            }, 150);
        });
    }

    function filterAndRenderTable() {
        const search = adminSearchInput.value.toLowerCase().trim();
        const subjectFilter = adminFilterSubject.value;
        
        // Filtrar registros
        const filtered = registrations.filter(r => {
            const matchesSearch = 
                r.fullName.toLowerCase().includes(search) ||
                r.email.toLowerCase().includes(search) ||
                r.school.toLowerCase().includes(search) ||
                r.department.toLowerCase().includes(search) ||
                r.id.toLowerCase().includes(search);
                
            const matchesSubject = subjectFilter === '' || r.weakSubject === subjectFilter;
            
            return matchesSearch && matchesSubject;
        });
        
        // Limpiar tabla
        tableBody.innerHTML = '';
        
        if (filtered.length === 0) {
            registrationsTable.classList.add('hidden');
            tableEmptyState.classList.remove('hidden');
            return;
        }
        
        registrationsTable.classList.remove('hidden');
        tableEmptyState.classList.add('hidden');
        
        filtered.forEach((r, idx) => {
            const tr = document.createElement('tr');
            
            // Mapear materia a clase de badge
            let badgeClass = 'badge-mat';
            if (r.weakSubject === 'Lectura Crítica') badgeClass = 'badge-lec';
            else if (r.weakSubject === 'Ciencias Naturales') badgeClass = 'badge-nat';
            else if (r.weakSubject === 'Sociales y C.') badgeClass = 'badge-soc';
            else if (r.weakSubject === 'Inglés') badgeClass = 'badge-ing';
            
            // Formatear Fecha
            const regDate = new Date(r.date);
            const dateStr = regDate.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' }) + ' ' + 
                            regDate.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true });
            
            tr.innerHTML = `
                <td><strong>#${r.id}</strong></td>
                <td>
                    <div style="font-weight: 600; color: var(--text-main);">${r.fullName}</div>
                    <div class="table-subtext">${r.email}</div>
                </td>
                <td>
                    <div class="table-contact-cell">
                        <span>+57 ${r.phone}</span>
                        <a href="https://wa.me/57${r.phone}" target="_blank" class="table-subtext text-accent" style="width:fit-content">
                            <i class="fa-brands fa-whatsapp"></i> Chat WhatsApp
                        </a>
                    </div>
                </td>
                <td>
                    <div>${r.department}</div>
                </td>
                <td>
                    <div style="max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${r.school}">
                        ${r.school}
                    </div>
                    <div class="table-subtext">Grado: <strong>${r.grade}</strong></div>
                </td>
                <td>
                    <span class="subject-badge ${badgeClass}">${r.weakSubject}</span>
                </td>
                <td style="font-size: 0.8rem; color: var(--text-muted);">${dateStr}</td>
                <td>
                    <button class="action-delete-btn" data-id="${r.id}" title="Eliminar Registro">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            `;
            
            tableBody.appendChild(tr);
        });
        
        // Agregar listeners para botones de eliminación
        const deleteButtons = tableBody.querySelectorAll('.action-delete-btn');
        deleteButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.getAttribute('data-id');
                deleteRegistration(id);
            });
        });
    }

    function renderEmptyTable() {
        tableBody.innerHTML = '';
        registrationsTable.classList.add('hidden');
        tableEmptyState.classList.remove('hidden');
    }

    function deleteRegistration(id) {
        if (confirm(`¿Estás seguro de que deseas eliminar el registro con ID #${id}? Esta acción eliminará permanentemente al estudiante de la base de datos en la nube.`)) {
            // Borrar de Firestore en la nube
            registrationsCollection.doc(id).delete()
                .then(() => {
                    console.log(`Registro #${id} eliminado con éxito de Firestore.`);
                    // El listener onSnapshot actualizará y refrescará el panel automáticamente!
                })
                .catch((error) => {
                    console.error("Error al eliminar de Firebase Firestore: ", error);
                    alert("Ocurrió un error al intentar eliminar el registro de la nube.");
                });
        }
    }

    // Buscador y filtros de tabla en tiempo real
    adminSearchInput.addEventListener('input', filterAndRenderTable);
    adminFilterSubject.addEventListener('change', filterAndRenderTable);

    // --- ACCIÓN EXPORTAR A CSV ---
    exportCsvBtn.addEventListener('click', () => {
        if (registrations.length === 0) {
            alert('No hay registros para exportar.');
            return;
        }
        
        // Crear cabecera y filas del CSV
        let csvContent = "\ufeff"; // BOM para asegurar caracteres en español (tildes, eñes) en Excel
        csvContent += "ID Registro,Nombre Completo,Correo Electrónico,Celular,Departamento,Colegio,Grado Escolar,Materia Crítica,Fecha Registro\n";
        
        registrations.forEach(r => {
            // Escapar comillas dobles y comas en campos de texto libre
            const safeName = `"${r.fullName.replace(/"/g, '""')}"`;
            const safeSchool = `"${r.school.replace(/"/g, '""')}"`;
            const formattedDate = new Date(r.date).toISOString().replace(/T/, ' ').replace(/\..+/, '');
            
            csvContent += `${r.id},${safeName},${r.email},'${r.phone},${r.department},${safeSchool},${r.grade},${r.weakSubject},${formattedDate}\n`;
        });
        
        // Crear blob de descarga
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        link.setAttribute('href', url);
        link.setAttribute('download', `Registros_ICFES_Masterclass_${new Date().toISOString().slice(0,10)}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // --- INICIAR TODO ---
    init();
});
