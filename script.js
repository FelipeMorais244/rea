document.addEventListener('DOMContentLoaded', () => {
    // ---------------------------------------------------------
    // ELEMENTOS DA TELA DE LOGIN
    // ---------------------------------------------------------
    const loginForm = document.querySelector('#loginForm');
    const userInput = document.querySelector('#user-id');
    const passwordInput = document.querySelector('#password');
    const togglePassword = document.querySelector('#togglePassword');
    const submitBtn = document.querySelector('#submitBtn');

    if (loginForm) {
        const btnText = submitBtn.querySelector('.btn-text');
        const loader = submitBtn.querySelector('.loader');

        // Máscara de CPF
        userInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length <= 11) {
                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
            }
            e.target.value = value;
            clearError(userInput, 'user-error');
        });

        // Mostrar/Ocultar Senha
        const handleTogglePassword = () => {
            const isPassword = passwordInput.getAttribute('type') === 'password';
            passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
            togglePassword.classList.toggle('fa-eye-slash');
            togglePassword.classList.toggle('fa-eye');
            togglePassword.setAttribute('aria-label', isPassword ? 'Ocultar senha' : 'Mostrar senha');
        };

        togglePassword.addEventListener('click', handleTogglePassword);

        // Lógica de Redirecionamento ao "Entrar"
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (userInput.value.trim().length < 4) {
                showError(userInput, 'user-error');
                return;
            }

            const rawCpf = userInput.value.replace(/\D/g, '');
            
            // Lógica específica para a Amanda
            if (rawCpf === '11492829919') {
                const amandaProfile = {
                    userType: 'student',
                    name: 'Amanda',
                    email: 'amanda@fazendavelha.edu.br',
                    school: 'Colégio Fazenda Velha',
                    course: 'Técnico em Estética',
                    class: '1º Ano - Ensino Médio',
                    registration: '2024009919'
                };
                localStorage.setItem('userProfile', JSON.stringify(amandaProfile));
            } 
            // Lógica específica para o Antônio
            else if (rawCpf === '11346834530') {
                const antonioProfile = {
                    userType: 'teacher',
                    name: 'Antônio',
                    email: 'antonio.ads@educ.gov.br',
                    subject: 'ADS', // Matéria atualizada
                    schools: ['Szymanski', 'Helena Wysocki'],
                    registration: 'PROF2024001'
                };
                localStorage.setItem('userProfile', JSON.stringify(antonioProfile));
            } 
            // Lógica específica para o Isaac
            else if (rawCpf === '11532036930') {
                const isaacProfile = {
                    userType: 'student',
                    name: 'Isaac',
                    email: 'isaac.ads@educ.gov.br',
                    school: 'Colégio Helena Wysocki',
                    course: 'ADS',
                    class: '3º Ano - Ensino Médio',
                    registration: '2024003693'
                };
                localStorage.setItem('userProfile', JSON.stringify(isaacProfile));
            } else {
                // CPF que não está na lista -> Aluno RAE Genérico
                const genericStudentProfile = {
                    userType: 'student',
                    name: 'Estudante RAE',
                    email: 'estudante@rae.com.br',
                    school: 'Escola RAE',
                    course: 'Ensino Regular',
                    class: '3º Ano A - Ensino Médio',
                    registration: '202400' + Math.floor(1000 + Math.random() * 9000) // Matrícula aleatória
                };
                localStorage.setItem('userProfile', JSON.stringify(genericStudentProfile));
            }

            setLoading(true);
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        });

        function setLoading(isLoading) {
            if (isLoading) {
                submitBtn.classList.add('loading');
                btnText.style.display = 'none';
                loader.style.display = 'block';
            }
        }

        function showError(input, errorId) {
            input.classList.add('input-error');
            document.getElementById(errorId).style.display = 'block';
        }

        function clearError(input, errorId) {
            input.classList.remove('input-error');
            const err = document.getElementById(errorId);
            if(err) err.style.display = 'none';
        }

        passwordInput.addEventListener('input', () => clearError(passwordInput, 'password-error'));
    }

    // ---------------------------------------------------------
    // ELEMENTOS DO DASHBOARD
    // ---------------------------------------------------------
    const todoForm = document.querySelector('#todoForm');
    const todoInput = document.querySelector('#todoInput');
    const todoList = document.querySelector('#todoList');
    const logoutBtn = document.querySelector('#logoutBtn');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    if (tabBtns.length > 0) {
        // --- LOGICA DE ABAS ---
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetTab = btn.dataset.tab;
                tabBtns.forEach(b => b.classList.remove('active'));
                tabPanes.forEach(p => p.classList.remove('active'));
                btn.classList.add('active');
                document.getElementById(targetTab).classList.add('active');
                
                // Atualiza o resumo se for para a home
                if (targetTab === 'home') updateHomeSummary();
            });
        });

        // --- LOGICA DO TODO LIST ---
        let tasks = JSON.parse(localStorage.getItem('tasks')) || [
            { id: 1, text: 'Estudar para a prova de Matemática', completed: false },
            { id: 2, text: 'Entregar trabalho de História', completed: true }
        ];

        const saveTasks = () => {
            localStorage.setItem('tasks', JSON.stringify(tasks));
            updateHomeSummary(); // Atualiza contador na home
        };

        const renderTasks = () => {
            if (!todoList) return;
            todoList.innerHTML = '';
            tasks.forEach(task => {
                const li = document.createElement('li');
                li.className = `todo-item ${task.completed ? 'completed' : ''}`;
                li.innerHTML = `
                    <input type="checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
                    <span>${task.text}</span>
                    <button class="btn-delete-todo" data-id="${task.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                `;
                todoList.appendChild(li);
            });
        };

        if (todoForm) {
            todoForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const text = todoInput.value.trim();
                if (text) {
                    tasks.push({ id: Date.now(), text, completed: false });
                    todoInput.value = '';
                    saveTasks();
                    renderTasks();
                }
            });
        }

        if (todoList) {
            todoList.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('[data-id]')?.dataset.id);
                if (!id) return;
                if (e.target.type === 'checkbox') {
                    const task = tasks.find(t => t.id === id);
                    if (task) {
                        task.completed = e.target.checked;
                        saveTasks();
                        renderTasks();
                    }
                } else if (e.target.closest('.btn-delete-todo')) {
                    tasks = tasks.filter(t => t.id !== id);
                    saveTasks();
                    renderTasks();
                }
            });
        }

        // --- LOGICA DE DIA REAL E RESUMO DA HOME ---
        const defaultMenu = {
            1: "Arroz, Feijão, Frango Grelhado e Salada",
            2: "Macarronada à Bolonhesa e Fruta",
            3: "Feijoada Light, Arroz e Couve",
            4: "Iscas de Carne, Purê de Batata e Legumes",
            5: "Peixe Assado, Arroz Integral e Mix de Folhas"
        };

        const amandaMenu = {
            1: "Salada Caesar com Croutons e Suco Natural",
            2: "Sopa de Legumes com Pão Integral",
            3: "Quiche de Alho Poró e Mix de Folhas Verde",
            4: "Sanduíche Natural de Frango e Iogurte",
            5: "Omelete de Ervas com Tomate Cereja"
        };

        const getMenu = () => {
            const userProfile = JSON.parse(localStorage.getItem('userProfile'));
            if (userProfile && userProfile.name === 'Amanda') {
                return JSON.parse(localStorage.getItem('schoolMenu_Amanda')) || amandaMenu;
            }
            return JSON.parse(localStorage.getItem('schoolMenu')) || defaultMenu;
        };

        const renderMenu = () => {
            const menuGrid = document.querySelector('#menuGrid');
            if (!menuGrid) return;
            
            const menu = getMenu();
            const now = new Date();
            const dayOfWeek = now.getDay();

            menuGrid.innerHTML = '';
            const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];
            
            days.forEach((dayName, index) => {
                const dayNum = index + 1;
                const isToday = dayNum === dayOfWeek;
                const card = document.createElement('div');
                card.className = `menu-card ${isToday ? 'active' : ''}`;
                card.dataset.day = dayNum;
                card.innerHTML = `
                    <span class="day">${dayName}${isToday ? ' (Hoje)' : ''}</span>
                    <p class="meal">${menu[dayNum]}</p>
                `;
                menuGrid.appendChild(card);
            });
        };

        const updateHomeSummary = () => {
            const menu = getMenu();
            const now = new Date();
            const dayOfWeek = now.getDay();
            const mealToday = menu[dayOfWeek] || "Sem cardápio para hoje.";
            
            const todayMealText = document.getElementById('todayMealText');
            if (todayMealText) todayMealText.textContent = mealToday;

            const pendingTasks = tasks.filter(t => !t.completed).length;
            const todoCountText = document.getElementById('todoCountText');
            if (todoCountText) {
                todoCountText.textContent = pendingTasks === 0 
                    ? "Tudo pronto! Nenhuma tarefa pendente." 
                    : `Você tem ${pendingTasks} ${pendingTasks === 1 ? 'tarefa' : 'tarefas'} ${pendingTasks === 1 ? 'pendente' : 'pendentes'}.`;
            }
        };

        // --- LOGICA DE EDIÇÃO DE CARDÁPIO (PROFESSOR) ---
        const btnEditMenu = document.querySelector('#btnEditMenu');
        const editMenuModal = document.querySelector('#editMenuModal');
        const closeMenuModalBtn = document.querySelector('#closeMenuModalBtn');
        const editMenuForm = document.querySelector('#editMenuForm');

        if (btnEditMenu && editMenuModal) {
            btnEditMenu.addEventListener('click', () => {
                const menu = getMenu();
                document.querySelector('#editSeg').value = menu[1];
                document.querySelector('#editTer').value = menu[2];
                document.querySelector('#editQua').value = menu[3];
                document.querySelector('#editQui').value = menu[4];
                document.querySelector('#editSex').value = menu[5];
                editMenuModal.classList.add('active');
            });

            const closeMenuModal = () => editMenuModal.classList.remove('active');
            closeMenuModalBtn.addEventListener('click', closeMenuModal);
            editMenuModal.addEventListener('click', (e) => {
                if (e.target === editMenuModal) closeMenuModal();
            });

            editMenuForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const newMenu = {
                    1: document.querySelector('#editSeg').value,
                    2: document.querySelector('#editTer').value,
                    3: document.querySelector('#editQua').value,
                    4: document.querySelector('#editQui').value,
                    5: document.querySelector('#editSex').value
                };
                
                const userProfile = JSON.parse(localStorage.getItem('userProfile'));
                if (userProfile && userProfile.name === 'Amanda') {
                    localStorage.setItem('schoolMenu_Amanda', JSON.stringify(newMenu));
                } else {
                    localStorage.setItem('schoolMenu', JSON.stringify(newMenu));
                }

                renderMenu();
                updateHomeSummary();
                closeMenuModal();
                alert('Cardápio atualizado com sucesso!');
            });
        }

        // --- LOGICA DE LOGOUT ---
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                window.location.href = 'index.html';
            });
        }

        // --- LÓGICA DE EDIÇÃO DE PERFIL ---
        const editProfileBtn = document.querySelector('#openEditProfileBtn');
        const editModal = document.querySelector('#editProfileModal');
        const closeModalBtn = document.querySelector('#closeModalBtn');
        const editForm = document.querySelector('#editProfileForm');

        const profileName = document.querySelector('#profileName');
        const profileEmail = document.querySelector('#profileEmail');
        const profileClass = document.querySelector('#profileClass');
        const profileSchool = document.querySelector('#profileSchool');
        const profileCourse = document.querySelector('#profileCourse');
        const profileRegistration = document.querySelector('#profileRegistration');

        if (editProfileBtn && editModal) {
            // Abrir Modal
            editProfileBtn.addEventListener('click', () => {
                document.querySelector('#editName').value = profileName.textContent;
                document.querySelector('#editEmail').value = profileEmail.textContent;
                document.querySelector('#editClass').value = profileClass.textContent;
                editModal.classList.add('active');
            });

            // Fechar Modal (Botão X ou Clicar fora)
            const closeModal = () => editModal.classList.remove('active');
            closeModalBtn.addEventListener('click', closeModal);
            editModal.addEventListener('click', (e) => {
                if (e.target === editModal) closeModal();
            });

            // Salvar Alterações
            editForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const newName = document.querySelector('#editName').value;
                const newEmail = document.querySelector('#editEmail').value;
                const newClass = document.querySelector('#editClass').value;

                // Atualiza na tela
                profileName.textContent = newName;
                profileEmail.textContent = newEmail;
                profileClass.textContent = newClass;
                
                // Atualiza na Home (Welcome Message)
                const welcomeMsg = document.querySelector('#welcomeMessage');
                if (welcomeMsg) welcomeMsg.textContent = `Olá, ${newName.split(' ')[0]}!`;

                // Salva no LocalStorage mantendo os outros campos
                const currentProfile = JSON.parse(localStorage.getItem('userProfile')) || {};
                const updatedProfile = {
                    ...currentProfile,
                    name: newName,
                    email: newEmail,
                    class: newClass
                };
                localStorage.setItem('userProfile', JSON.stringify(updatedProfile));

                closeModal();
                alert('Perfil atualizado com sucesso!');
            });

            // Carregar perfil salvo ao iniciar
            const savedProfile = JSON.parse(localStorage.getItem('userProfile'));
            if (savedProfile) {
                // Preenche os dados comuns
                profileName.textContent = savedProfile.name || 'Usuário';
                profileEmail.textContent = savedProfile.email || 'email@nao.definido';
                const welcomeMsg = document.querySelector('#welcomeMessage');
                if (welcomeMsg && savedProfile.name) {
                    welcomeMsg.textContent = `Olá, ${savedProfile.name.split(' ')[0]}!`;
                } else if (welcomeMsg) {
                    welcomeMsg.textContent = 'Rede de Apoio Escolar';
                }

                // Esconde todos os campos específicos
                document.querySelectorAll('.student-field, .teacher-field').forEach(f => f.style.display = 'none');

                // Mostra os campos de acordo com o tipo de usuário
                if (savedProfile.userType === 'teacher') {
                    document.querySelectorAll('.teacher-field').forEach(f => f.style.display = 'flex');
                    document.querySelector('#teacherId').textContent = savedProfile.registration;
                    document.querySelector('#teacherSubject').textContent = savedProfile.subject;
                    const schoolsList = document.querySelector('#teacherSchools');
                    schoolsList.innerHTML = ''; // Limpa a lista
                    savedProfile.schools.forEach(school => {
                        const schoolEl = document.createElement('span');
                        schoolEl.textContent = school;
                        schoolsList.appendChild(schoolEl);
                    });
                    // Esconde o card de frequência para professores
                    const frequencyCard = document.querySelector('#frequencySummary');
                    if (frequencyCard) frequencyCard.style.display = 'none';
                } else {
                    // Assume que é aluno se não for professor
                    document.querySelectorAll('.student-field').forEach(f => f.style.display = 'flex');
                    profileClass.textContent = savedProfile.class || 'Não definida';
                    if (profileSchool) profileSchool.textContent = savedProfile.school || 'Não definida';
                    if (profileCourse) profileCourse.textContent = savedProfile.course || 'Não definido';
                    if (profileRegistration) profileRegistration.textContent = savedProfile.registration || 'Não definida';
                }
            }
        }

        // Inicialização
        renderTasks();
        renderMenu();
        updateHomeSummary();
    }

    // ---------------------------------------------------------
    // LÓGICA DE TEMA (CLARO/ESCURO)
    // ---------------------------------------------------------
    const themeToggleBtn = document.querySelector('#themeToggleBtn');
    const htmlElement = document.documentElement; // Aplica no HTML para cobrir tudo

    if (themeToggleBtn) {
        const icon = themeToggleBtn.querySelector('i');
        
        // Sempre garante o modo claro ao carregar (requisito do usuário)
        htmlElement.classList.remove('dark-mode');
        if (icon) icon.className = 'fas fa-moon';

        themeToggleBtn.addEventListener('click', () => {
            const isDark = htmlElement.classList.toggle('dark-mode');
            const currentIcon = themeToggleBtn.querySelector('i');
            
            if (isDark) {
                if (currentIcon) currentIcon.className = 'fas fa-sun';
            } else {
                if (currentIcon) currentIcon.className = 'fas fa-moon';
            }
        });
    }
});
