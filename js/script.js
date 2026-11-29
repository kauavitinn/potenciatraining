const menuMobile = document.getElementById("menuMobile");
const nav = document.querySelector(".nav");
const loginModal = document.getElementById("loginModal");
const contentModal = document.getElementById("contentModal");
const openLogin = document.getElementById("openLogin");
const openRegister = document.getElementById("openRegister");
const openLoginMobile = document.getElementById("openLoginMobile");
const closeLogin = document.getElementById("closeLogin");
const closeContent = document.getElementById("closeContent");
const contentTitle = document.getElementById("contentTitle");
const contentDescription = document.getElementById("contentDescription");
const contentPoints = document.getElementById("contentPoints");
const videoFrame = document.getElementById("videoFrame");
const contentVideo = document.getElementById("contentVideo");
const contentTag = document.getElementById("contentTag");
const completeLesson = document.getElementById("completeLesson");
const landingPage = document.getElementById("landingPage");
const studentArea = document.getElementById("studentArea");
const studentFirstName = document.getElementById("studentFirstName");
const progressCount = document.getElementById("progressCount");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const dashboardLogout = document.getElementById("dashboardLogout");
let activeStudentLesson = null;
const isLocalPreview = location.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const demoRequested = isLocalPreview && new URLSearchParams(location.search).get("demo") === "1";

function showDemoStudentArea() {
    studentFirstName.textContent = "Aluno";
    landingPage.hidden = true;
    studentArea.hidden = false;
    progressCount.textContent = "0 de 6 aulas";
    progressText.textContent = "Prévia da área do aluno: escolha uma aula para conhecer o conteúdo.";
    window.scrollTo({ top: 0 });
}

const presentations = {
    prompts: {
        title: "Prompts que geram resultado",
        description: "Um prompt útil explica a situação, o resultado desejado e o formato da entrega. Depois, você revisa antes de usar.",
        points: ["Contexto antes do comando", "Objetivo e público claros", "Formato e critérios de revisão"]
    },
    conteudo: {
        title: "Conteúdo com direção",
        description: "Use IA para levantar possibilidades e estruturar rascunhos, mantendo sua voz, suas referências e sua decisão final.",
        points: ["Ideias alinhadas ao público", "Roteiros e variações", "Revisão de tom e informações"]
    },
    servicos: {
        title: "Descrições e ofertas de produtos",
        description: "Use IA para organizar características, preços e condições verdadeiras em uma apresentação clara do produto.",
        points: ["Características reais", "Preço e condições", "Revisão antes de publicar"]
    }
};

const lessons = {
    fundamentos: {
        title: "Aula 01 — Conheça seu negócio e seu cliente",
        description: "Organize os dados do seu produto, conheça as dúvidas do seu público e escolha uma tarefa para começar.",
        points: ["Produto e público", "Dúvidas dos clientes", "Uso responsável da IA"]
    },
    rotina: {
        title: "Aula 02 — Prompts para o seu negócio",
        description: "Aprenda a dar contexto, definir objetivo e solicitar um formato que deixe a resposta mais útil.",
        points: ["Contexto", "Objetivo", "Formato e iteração"]
    },
    progressao: {
        title: "Aula 04 — Descrições e ofertas de produtos",
        description: "Aprenda a apresentar produtos usando características, preços e condições reais.",
        points: ["Características confirmadas", "Preço e condições", "Revisão da oferta"]
    },
    execucao: {
        title: "Aula 03 — Posts e vídeos para Instagram",
        description: "Use IA para estruturar ideias e materiais, sem abrir mão da sua voz, do contexto e da checagem de fatos.",
        points: ["Ideias", "Roteiros", "Revisão humana"]
    },
    mobilidade: {
        title: "Aula 05 — Atendimento pelo WhatsApp",
        description: "Prepare respostas para dúvidas frequentes e adapte cada mensagem à conversa com o cliente.",
        points: ["Preço e disponibilidade", "Entrega e pagamento", "Respostas personalizadas"]
    },
    recuperacao: {
        title: "Aula 06 — Calendário e acompanhamento",
        description: "Monte uma rotina de testes simples, registro e melhoria contínua para transformar aprendizado em prática.",
        points: ["Próximo passo", "Métrica simples", "Melhoria contínua"]
    }
};

function openModal(modal) {
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    const focusTarget = modal.querySelector("input, button");
    if (focusTarget) focusTarget.focus();
}

function stopVideo() {
    contentVideo.src = "";
    videoFrame.hidden = true;
}

function closeModal(modal) {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (modal === contentModal) stopVideo();
}

function renderPoints(points = []) {
    contentPoints.innerHTML = points.map(point => `<li>${point}</li>`).join("");
}

function showPresentation(key) {
    const item = presentations[key];
    if (!item) return;
    contentTitle.textContent = item.title;
    contentDescription.textContent = item.description;
    renderPoints(item.points);
    contentTag.textContent = "PRÉVIA";
    completeLesson.hidden = true;
    activeStudentLesson = null;
    if (item.video) {
        contentVideo.src = item.video;
        videoFrame.hidden = false;
    } else {
        stopVideo();
    }
    openModal(contentModal);
}

menuMobile.addEventListener("click", () => {
    const active = nav.classList.toggle("active");
    menuMobile.setAttribute("aria-expanded", String(active));
});

document.querySelectorAll(".nav a").forEach(link => {
    link.addEventListener("click", () => {
        nav.classList.remove("active");
        menuMobile.setAttribute("aria-expanded", "false");
    });
});

function openStudentAccess() {
    nav.classList.remove("active");
    menuMobile.setAttribute("aria-expanded", "false");
    if (isLocalPreview) {
        showDemoStudentArea();
        return;
    }
    if (getCurrentUser()) {
        enterStudentArea();
        return;
    }
    renderAuthState();
    openModal(loginModal);
}

function openRegisterAccess() {
    if (isLocalPreview) {
        showDemoStudentArea();
        return;
    }
    if (getCurrentUser()) {
        enterStudentArea();
        return;
    }
    setAuthMode("register");
    openModal(loginModal);
}

openLogin.addEventListener("click", openStudentAccess);
openRegister.addEventListener("click", openRegisterAccess);
openLoginMobile.addEventListener("click", openStudentAccess);
document.querySelectorAll("[data-student-access]").forEach(button => {
    button.addEventListener("click", openStudentAccess);
});
closeLogin.addEventListener("click", () => closeModal(loginModal));
closeContent.addEventListener("click", () => closeModal(contentModal));
completeLesson.addEventListener("click", completeActiveLesson);

document.querySelectorAll("[data-student-lesson]").forEach(button => {
    button.addEventListener("click", () => showStudentLesson(button.dataset.studentLesson));
});

document.querySelectorAll(".link-button").forEach(button => {
    button.addEventListener("click", () => showPresentation(button.dataset.content));
});

document.querySelectorAll(".video-trigger").forEach(button => {
    button.addEventListener("click", () => showPresentation(button.dataset.video));
});

document.querySelectorAll(".preview-button").forEach(button => {
    button.addEventListener("click", () => {
        const lesson = lessons[button.dataset.lesson];
        if (!lesson) return;
        contentTitle.textContent = lesson.title;
        contentDescription.textContent = lesson.description;
        renderPoints(lesson.points);
        contentTag.textContent = "PRÉVIA";
        completeLesson.hidden = true;
        activeStudentLesson = null;
        stopVideo();
        openModal(contentModal);
    });
});

document.querySelectorAll(".method-tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".method-tab").forEach(item => item.classList.remove("active"));
        document.querySelectorAll(".tab-content").forEach(item => item.classList.remove("active"));
        tab.classList.add("active");
        document.getElementById(tab.dataset.tab)?.classList.add("active");
    });
});

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const authTabs = document.getElementById("authTabs");
const authHeading = document.getElementById("authHeading");
const authIntro = document.getElementById("authIntro");
const loginMessage = document.getElementById("loginMessage");
const registerMessage = document.getElementById("registerMessage");
const accountPanel = document.getElementById("accountPanel");
const accountName = document.getElementById("accountName");
const accountEmail = document.getElementById("accountEmail");
const accountAvatar = document.getElementById("accountAvatar");
const logoutButton = document.getElementById("logoutButton");
const headerLogout = document.getElementById("headerLogout");
const deleteAccountButton = document.getElementById("deleteAccountButton");
const dashboardDeleteAccount = document.getElementById("dashboardDeleteAccount");
const resendConfirmation = document.getElementById("resendConfirmation");
const recoveryModal = document.getElementById("recoveryModal");
const recoveryForm = document.getElementById("recoveryForm");
const recoveryMessage = document.getElementById("recoveryMessage");
const closeRecovery = document.getElementById("closeRecovery");
let recoveringPassword = false;
const STUDENT_PROGRESS_KEY = "potenciaAiLessonProgress";
const supabaseClient = isLocalPreview
    ? { auth: { onAuthStateChange() {}, async signOut() {} } }
    : window.supabase.createClient(
        "https://qskikljnenmozeanygtw.supabase.co",
        "sb_publishable_5ymf4X_2eJY0lL2qItjEgw_bNoyWEh-"
    );
let currentUser = null;
const COURSE_ACCESS_KEY = "potencia-ia-pequenos-negocios";

function getCurrentUser() {
    return currentUser;
}

async function hasPaidCourseAccess() {
    const { data, error } = await supabaseClient.rpc("has_course_access", { requested_course: COURSE_ACCESS_KEY });
    return !error && data === true;
}

function getUserName(user) {
    return user?.user_metadata?.name || user?.email?.split("@")[0] || "Aluno";
}

function getCompletedLessons() {
    const user = getCurrentUser();
    if (!user) return [];
    try {
        const progress = JSON.parse(localStorage.getItem(STUDENT_PROGRESS_KEY) || "{}");
        return Array.isArray(progress[user.id]) ? progress[user.id] : [];
    } catch {
        return [];
    }
}

function renderStudentProgress() {
    const completed = getCompletedLessons();
    const total = Object.keys(lessons).length;
    const percentage = total ? (completed.length / total) * 100 : 0;
    progressCount.textContent = `${completed.length} de ${total} aulas`;
    progressBar.style.width = `${percentage}%`;
    progressText.textContent = completed.length === total
        ? "Trilha concluída. Continue revisando e aplicando o que aprendeu."
        : completed.length
            ? "Ótimo ritmo. Escolha a próxima aula e leve uma ideia para a prática."
            : "Comece pela primeira aula para construir sua base de uso responsável da IA.";
    document.querySelectorAll("[data-lesson-card]").forEach(card => {
        card.classList.toggle("is-complete", completed.includes(card.dataset.lessonCard));
    });
}

async function enterStudentArea() {
    const user = getCurrentUser();
    if (!user) {
        renderAuthState();
        openModal(loginModal);
        return;
    }
    if (!(await hasPaidCourseAccess())) {
        studentArea.hidden = true;
        landingPage.hidden = false;
        closeModal(loginModal);
        window.alert("Sua conta foi criada, mas o acesso às aulas é liberado somente após a confirmação do pagamento. Escolha o curso na oferta para continuar.");
        document.getElementById("loja")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
    }
    studentFirstName.textContent = getUserName(user).trim().split(/\s+/)[0] || "Aluno";
    landingPage.hidden = true;
    studentArea.hidden = false;
    nav.classList.remove("active");
    menuMobile.setAttribute("aria-expanded", "false");
    closeModal(loginModal);
    renderStudentProgress();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function showStudentLesson(key) {
    if (isLocalPreview && lessons[key]) {
        window.location.href = `aulas/${key}.html?preview=1`;
        return;
    }
    if (!lessons[key] || !getCurrentUser() || !(await hasPaidCourseAccess())) return;
    window.location.href = `aulas/${key}.html`;
}

function completeActiveLesson() {
    const user = getCurrentUser();
    if (!user || !activeStudentLesson) return;
    let progress;
    try {
        progress = JSON.parse(localStorage.getItem(STUDENT_PROGRESS_KEY) || "{}");
    } catch {
        progress = {};
    }
    const completed = Array.isArray(progress[user.id]) ? progress[user.id] : [];
    if (!completed.includes(activeStudentLesson)) {
        completed.push(activeStudentLesson);
        progress[user.id] = completed;
        localStorage.setItem(STUDENT_PROGRESS_KEY, JSON.stringify(progress));
    }
    completeLesson.textContent = "Aula concluída ✓";
    renderStudentProgress();
}

function setAuthMessage(element, text, type) {
    element.textContent = text;
    element.className = `login-message ${type}`;
}

function getAuthErrorMessage(error) {
    const message = error?.message?.toLowerCase() || "";
    if (message.includes("email not confirmed")) {
        return "Confirme sua conta pelo e-mail enviado pelo Supabase antes de entrar.";
    }
    if (message.includes("invalid login credentials")) {
        return "E-mail ou senha incorretos. Se acabou de criar a conta, confirme primeiro o e-mail recebido.";
    }
    if (message.includes("user already registered")) {
        return "Este e-mail já está cadastrado. Confira a caixa de entrada para confirmar a conta ou tente entrar.";
    }
    return error?.message || "Não foi possível concluir o acesso. Tente novamente.";
}

function setAuthMode(mode) {
    const isRegister = mode === "register";
    loginForm.hidden = isRegister;
    registerForm.hidden = !isRegister;
    accountPanel.hidden = true;
    authTabs.hidden = false;
    authHeading.textContent = isRegister ? "Crie sua conta" : "Bem-vindo de volta!";
    authIntro.textContent = isRegister
        ? "Cadastre-se para acompanhar conteúdos e novidades."
        : "Use sua conta existente para acessar seus conteúdos.";
    document.querySelectorAll("[data-auth-mode]").forEach(button => {
        const active = button.dataset.authMode === mode;
        button.classList.toggle("active", active);
        if (button.getAttribute("role") === "tab") {
            button.setAttribute("aria-selected", String(active));
        }
    });
    loginMessage.textContent = "";
    registerMessage.textContent = "";
    window.setTimeout(() => (isRegister ? registerForm : loginForm).querySelector("input")?.focus(), 0);
}

function renderAuthState() {
    const user = getCurrentUser();
    if (!user) {
        openLogin.textContent = "Login";
        openRegister.hidden = false;
        headerLogout.hidden = true;
        openLoginMobile.textContent = "Entrar na área do aluno";
        setAuthMode("login");
        return;
    }
    authTabs.hidden = true;
    loginForm.hidden = true;
    registerForm.hidden = true;
    accountPanel.hidden = false;
    authHeading.textContent = "Sua conta";
    authIntro.textContent = "Você está conectado à Potência IA.";
    accountName.textContent = getUserName(user);
    accountEmail.textContent = user.email;
    accountAvatar.textContent = getUserName(user).trim().charAt(0).toUpperCase();
    openLogin.textContent = "Minhas aulas";
    openRegister.hidden = true;
    headerLogout.hidden = false;
    openLoginMobile.textContent = "Minhas aulas";
}

document.querySelectorAll("[data-auth-mode]").forEach(button => {
    button.addEventListener("click", () => setAuthMode(button.dataset.authMode));
});

registerForm.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;
    const confirmation = form.elements.confirmPassword.value;

    if (name.length < 2) {
        setAuthMessage(registerMessage, "Informe seu nome completo.", "error");
        return;
    }
    if (password.length < 6) {
        setAuthMessage(registerMessage, "A senha precisa ter pelo menos 6 caracteres.", "error");
        return;
    }
    if (password !== confirmation) {
        setAuthMessage(registerMessage, "As senhas não coincidem.", "error");
        return;
    }

    const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
            data: { name },
            emailRedirectTo: window.location.origin
        }
    });

    if (error) {
        setAuthMessage(registerMessage, getAuthErrorMessage(error), "error");
        return;
    }

    form.reset();
    if (!data.session) {
        setAuthMessage(registerMessage, "Confira seu e-mail para confirmar a conta antes de entrar.", "success");
        return;
    }
    currentUser = data.user;
    renderAuthState();
    enterStudentArea();
});

loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const email = form.elements.email.value.trim().toLowerCase();
    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password: form.elements.password.value
    });
    if (error) {
        setAuthMessage(loginMessage, getAuthErrorMessage(error), "error");
        return;
    }

    currentUser = data.user;
    form.reset();
    renderAuthState();
    enterStudentArea();
});

resendConfirmation.addEventListener("click", async () => {
    const email = loginForm.elements.email.value.trim().toLowerCase();
    if (!email) {
        setAuthMessage(loginMessage, "Digite seu e-mail acima para receber uma nova confirmação.", "error");
        return;
    }
    const { error } = await supabaseClient.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: window.location.origin }
    });
    if (error) {
        setAuthMessage(loginMessage, getAuthErrorMessage(error), "error");
        return;
    }
    setAuthMessage(loginMessage, "E-mail de confirmação reenviado. Confira a caixa de entrada e o spam.", "success");
});

const forgotPassword = document.createElement("button");
forgotPassword.type = "button";
forgotPassword.className = "resend-button";
forgotPassword.style.display = "block";
forgotPassword.textContent = "Esqueci minha senha";
resendConfirmation.before(forgotPassword);
forgotPassword.addEventListener("click", async () => {
    const email = loginForm.elements.email.value.trim().toLowerCase();
    if (!email || !loginForm.elements.email.validity.valid) {
        setAuthMessage(loginMessage, "Digite seu e-mail acima para receber o link de recuperação.", "error");
        return;
    }
    forgotPassword.disabled = true;
    try {
        const { error } = await supabaseClient.auth.resetPasswordForEmail(email);
        if (error) throw error;
        setAuthMessage(loginMessage, "Se existir uma conta para este e-mail, você receberá um link. Confira a caixa de entrada e o spam.", "success");
    } catch {
        setAuthMessage(loginMessage, "Não foi possível solicitar a recuperação. Confira sua conexão e tente novamente.", "error");
    } finally {
        forgotPassword.disabled = false;
    }
});

recoveryForm.addEventListener("submit", async event => {
    event.preventDefault();
    const password = recoveryForm.elements.newPassword.value;
    if (password.length < 6) {
        setAuthMessage(recoveryMessage, "A senha precisa ter pelo menos 6 caracteres.", "error");
        return;
    }
    if (password !== recoveryForm.elements.confirmNewPassword.value) {
        setAuthMessage(recoveryMessage, "As senhas não coincidem.", "error");
        return;
    }
    const button = recoveryForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
        const { error } = await supabaseClient.auth.updateUser({ password });
        if (error) throw error;
        recoveryForm.reset();
        setAuthMessage(recoveryMessage, "Senha alterada com sucesso. Você já pode voltar para a plataforma.", "success");
        recoveringPassword = false;
    } catch {
        setAuthMessage(recoveryMessage, "Não foi possível alterar a senha. O link pode ter expirado; solicite um novo e tente novamente.", "error");
    } finally {
        button.disabled = false;
    }
});
closeRecovery.addEventListener("click", () => {
    recoveryForm.reset();
    closeModal(recoveryModal);
    recoveringPassword = false;
    renderAuthState();
});

async function logout() {
    await supabaseClient.auth.signOut();
    currentUser = null;
    studentArea.hidden = true;
    landingPage.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
    renderAuthState();
}

async function deleteAccount() {
    const user = getCurrentUser();
    if (!user) return;
    const confirmed = window.confirm("Excluir sua conta permanentemente? Essa ação não pode ser desfeita.");
    if (!confirmed) return;

    const buttons = [deleteAccountButton, dashboardDeleteAccount];
    buttons.forEach(button => {
        button.disabled = true;
        button.textContent = "Excluindo...";
    });

    const { error } = await supabaseClient.rpc("delete_own_account");
    if (error) {
        buttons.forEach(button => {
            button.disabled = false;
            button.textContent = "Excluir minha conta";
        });
        window.alert("Não foi possível excluir a conta. Tente novamente em alguns instantes.");
        return;
    }

    try {
        const progress = JSON.parse(localStorage.getItem(STUDENT_PROGRESS_KEY) || "{}");
        delete progress[user.id];
        localStorage.setItem(STUDENT_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
        localStorage.removeItem(STUDENT_PROGRESS_KEY);
    }
    currentUser = null;
    await supabaseClient.auth.signOut();
    studentArea.hidden = true;
    landingPage.hidden = false;
    renderAuthState();
    window.alert("Sua conta foi excluída.");
}

logoutButton.addEventListener("click", logout);
headerLogout.addEventListener("click", logout);
dashboardLogout.addEventListener("click", logout);
deleteAccountButton.addEventListener("click", deleteAccount);
dashboardDeleteAccount.addEventListener("click", deleteAccount);

async function initializeAuth() {
    if (isLocalPreview) {
        if (demoRequested) showDemoStudentArea();
        return;
    }
    const { data } = await supabaseClient.auth.getUser();
    currentUser = data.user;
    if (!recoveringPassword) {
        renderAuthState();
        if (currentUser) enterStudentArea();
    }
}

supabaseClient.auth.onAuthStateChange((event, session) => {
    currentUser = session?.user || null;
    if (event === "PASSWORD_RECOVERY" && currentUser) {
        recoveringPassword = true;
        closeModal(loginModal);
        openModal(recoveryModal);
        recoveryForm.elements.newPassword.focus();
    }
});

initializeAuth();

document.getElementById("buyCourse").addEventListener("click", () => {
    addToCart("curso-completo");
    openCartDrawer();
});

document.getElementById("interestForm").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    const signup = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        createdAt: new Date().toISOString()
    };
    const signups = JSON.parse(localStorage.getItem("potenciaInterest") || "[]");
    const alreadyExists = signups.some(item => item.email.toLowerCase() === signup.email.toLowerCase());
    const message = document.getElementById("interestMessage");
    if (alreadyExists) {
        message.textContent = "Este e-mail já está na lista. Avisaremos você!";
        return;
    }
    signups.push(signup);
    localStorage.setItem("potenciaInterest", JSON.stringify(signups));
    message.textContent = `Tudo certo, ${signup.name}! Seu interesse foi registrado neste dispositivo.`;
    form.reset();
});

function animateNavigation(link, target) {
    link.classList.remove("nav-click");
    void link.offsetWidth;
    link.classList.add("nav-click");
    document.body.classList.add("nav-moving");

    window.setTimeout(() => {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        target.classList.remove("section-arrival");
        void target.offsetWidth;
        target.classList.add("section-arrival");
    }, 150);

    window.setTimeout(() => {
        document.body.classList.remove("nav-moving");
        link.classList.remove("nav-click");
        target.classList.remove("section-arrival");
    }, 850);
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
        const target = document.querySelector(link.getAttribute("href"));
        if (!target) return;
        event.preventDefault();
        animateNavigation(link, target);
    });
});

window.addEventListener("click", event => {
    if (event.target === loginModal) closeModal(loginModal);
    if (event.target === contentModal) closeModal(contentModal);
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeModal(loginModal);
        closeModal(contentModal);
    }
});

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll(".feature-card, .training-card, .preview-item, .contact-card").forEach(element => observer.observe(element));

const STORE_PRODUCTS = {
    "curso-completo": { name: "IA para Pequenos Negócios", price: 30, checkoutUrl: "https://pay.cakto.com.br/ptkn37j_1379556" }
};
const CART_KEY = "potenciaStoreCart";
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

function getCart() {
    try {
        const savedCart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
        const cart = Array.isArray(savedCart) && savedCart.includes("curso-completo")
            ? ["curso-completo"]
            : [];
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        return cart;
    } catch {
        return [];
    }
}

function money(value) {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function renderCart() {
    const cart = getCart();
    const total = cart.reduce((sum, id) => sum + STORE_PRODUCTS[id].price, 0);
    if (cartCount) cartCount.textContent = cart.length;
    cartTotal.textContent = money(total);
    cartItems.innerHTML = cart.length
        ? cart.map((id, index) => `<div class="cart-row"><div><strong>${STORE_PRODUCTS[id].name}</strong><span>${money(STORE_PRODUCTS[id].price)}</span><button class="cart-remove" type="button" data-remove-cart="${index}" aria-label="Remover ${STORE_PRODUCTS[id].name} do carrinho" title="Remover do carrinho"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M10 11v6m4-6v6M9 7l1-2h4l1 2m-9 0 1 13h10l1-13"/></svg></button></div><b>${money(STORE_PRODUCTS[id].price)}</b></div>`).join("")
        : '<p class="cart-empty">Seu carrinho está vazio. Escolha um produto na loja.</p>';
}

function addToCart(id) {
    if (!STORE_PRODUCTS[id]) return;
    localStorage.setItem(CART_KEY, JSON.stringify([id]));
    renderCart();
}

function openCartDrawer() {
    cartDrawer.classList.add("active");
    cartDrawer.setAttribute("aria-hidden", "false");
    cartOverlay.hidden = false;
    document.body.style.overflow = "hidden";
}

function closeCartDrawer() {
    cartDrawer.classList.remove("active");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartOverlay.hidden = true;
    document.body.style.overflow = "";
}

document.getElementById("openCart")?.addEventListener("click", openCartDrawer);
document.getElementById("viewCart")?.addEventListener("click", openCartDrawer);
document.getElementById("closeCart").addEventListener("click", closeCartDrawer);
cartOverlay.addEventListener("click", closeCartDrawer);
document.querySelectorAll(".add-cart").forEach(button => button.addEventListener("click", () => {
    addToCart(button.dataset.product);
    openCartDrawer();
}));
cartItems.addEventListener("click", event => {
    const removeButton = event.target.closest("[data-remove-cart]");
    const index = Number(removeButton?.dataset.removeCart);
    if (!Number.isInteger(index)) return;
    const cart = getCart();
    cart.splice(index, 1);
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCart();
});
document.getElementById("checkoutCart").addEventListener("click", () => {
    if (!getCart().length) return;
    if (!STORE_PRODUCTS["curso-completo"].checkoutUrl) {
        window.alert("O pagamento deste curso ainda está sendo configurado. Entre em contato para mais informações.");
        return;
    }
    if (!getCurrentUser()) {
        closeCartDrawer();
        setAuthMode("login");
        authIntro.textContent = "Para continuar a compra, entre na sua conta ou crie uma conta gratuita.";
        openModal(loginModal);
        return;
    }
    window.location.assign(STORE_PRODUCTS["curso-completo"].checkoutUrl);
});
renderCart();
