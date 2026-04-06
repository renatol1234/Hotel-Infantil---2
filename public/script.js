import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, FacebookAuthProvider, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-storage.js";

// Configuração do Firebase
const firebaseConfig = {
    apiKey: "AIzaSyDOoZ5HigdLFOW3KW1UPEwyjQjf91o5Ie8",
    authDomain: "hotel-pedacinho-do-ceu.firebaseapp.com",
    projectId: "hotel-pedacinho-do-ceu",
    storageBucket: "hotel-pedacinho-do-ceu.firebasestorage.app",
    messagingSenderId: "524828819940",
    appId: "1:524828819940:web:e94a59b9f3f5682aea07f1"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Elementos DOM
const googleLoginButton = document.getElementById("google-login-button");
const facebookLoginButton = document.getElementById("facebook-login-button");
const loginButton = document.getElementById("login-button");
const logoutButton = document.getElementById("logout-button");
const cadastroButton = document.getElementById("cadastro-button");

const menuToggle = document.getElementById("menu-toggle");
const sideMenu = document.getElementById("side-menu");
const postArea = document.getElementById('post-area');

// IDs dos administradores - SUBSTITUA PELO SEU UID
const ADMIN_IDS = ['xkyd0uiJXeNpwknN5KrhfdnhpSu2', 'FzviXPBgXLRGEfIzHewKvE4A5Ne2']; // Substitua pelos UIDs dos admins

// Função para verificar se o usuário é administrador
function checkAdmin(user) {
    return user && ADMIN_IDS.includes(user.uid);
}

// Função para salvar estado de login no localStorage
function salvarLoginState(user) {
    if (user) {
        const userData = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            isAdmin: checkAdmin(user)
        };
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('auth', 'true');
    } else {
        localStorage.removeItem('user');
        localStorage.removeItem('auth');
    }
}

// Função para verificar login salvo
function verificarLoginSalvo() {
    const authSaved = localStorage.getItem('auth') === 'true';
    const userSaved = localStorage.getItem('user');
    
    if (authSaved && userSaved) {
        try {
            return JSON.parse(userSaved);
        } catch {
            return null;
        }
    }
    return null;
}

// Função para exibir ou ocultar a área de postagem (só para admin)
function updatePostAreaVisibility(user) {
    if (postArea) {
        postArea.style.display = (user && checkAdmin(user)) ? 'block' : 'none';
    }
}

// Função para atualizar a interface baseada no estado de autenticação
function atualizarInterface(user) {
    const logado = !!user;
    const isAdmin = checkAdmin(user);
    
    // Botão de login - aparece para todos que não estão logados
    if (loginButton) loginButton.style.display = logado ? 'none' : 'block';
    
    // Botões que só aparecem para ADMINISTRADOR
    if (logoutButton) {
        logoutButton.style.display = (logado && isAdmin) ? 'block' : 'none';
    }
    
    if (cadastroButton) {
        cadastroButton.style.display = (logado && isAdmin) ? 'block' : 'none';
    }
    
    // Menu só fica visível se estiver logado (qualquer usuário pode ver o menu)
    if (sideMenu) {
        if (!logado) {
            sideMenu.classList.add("hidden");
        }
    }
    
    updatePostAreaVisibility(user);
}

// Observa o estado de autenticação
onAuthStateChanged(auth, user => {
    salvarLoginState(user);
    atualizarInterface(user);
    carregarPostagens(user);
    
    // Se não tiver usuário, tenta carregar do localStorage
    if (!user) {
        const userSalvo = verificarLoginSalvo();
        if (userSalvo) {
            atualizarInterface(userSalvo);
        }
    }
});

// Login com Google para administrador
if (loginButton) {
    loginButton.addEventListener('click', () => {
        const provider = new GoogleAuthProvider();
        signInWithPopup(auth, provider)
            .then(result => {
                // Verifica se é admin após o login
                if (!checkAdmin(result.user)) {
                    alert('Esta área é restrita para administradores. Faça login com uma conta de administrador.');
                    signOut(auth);
                } else {
                    alert('Bem-vindo, administrador!');
                }
            })
            .catch(error => {
                console.error("Erro durante o login:", error);
                alert("Erro ao fazer login. Tente novamente.");
            });
    });
}

// Login com Google para usuários comuns
if (googleLoginButton) {
    googleLoginButton.addEventListener('click', async () => {
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            
            // Verifica se é admin - se for, redireciona para o login de admin
            if (checkAdmin(result.user)) {
                alert("Você é administrador! Use o botão de login de administrador.");
                await signOut(auth);
                return;
            }
            
            await salvarSeguidor(result.user);
            alert("Login realizado com sucesso!");
        } catch (error) {
            console.error("Erro ao fazer login com Google:", error);
            alert("Erro ao fazer login com Google. Tente novamente.");
        }
    });
}

// Login com Facebook
if (facebookLoginButton) {
    facebookLoginButton.addEventListener('click', async () => {
        const provider = new FacebookAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            
            // Verifica se é admin - se for, redireciona para o login de admin
            if (checkAdmin(result.user)) {
                alert("Você é administrador! Use o botão de login de administrador.");
                await signOut(auth);
                return;
            }
            
            await salvarSeguidor(result.user);
            alert("Login realizado com sucesso!");
        } catch (error) {
            console.error("Erro ao fazer login com Facebook:", error);
            alert("Erro ao fazer login com Facebook. Tente novamente.");
        }
    });
}

// Logout - só pode ser executado por admin
if (logoutButton) {
    logoutButton.addEventListener('click', () => {
        const user = auth.currentUser;
        if (!user || !checkAdmin(user)) {
            alert("Apenas administradores podem fazer logout.");
            return;
        }
        
        signOut(auth).then(() => {
            salvarLoginState(null);
            if (sideMenu) sideMenu.classList.add("hidden");
            alert("Logout realizado com sucesso!");
        }).catch(error => {
            console.error('Erro durante o logout:', error);
            alert("Erro ao fazer logout.");
        });
    });
}

// Toggle do menu - só funciona se estiver logado
if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        const logado = auth.currentUser || verificarLoginSalvo();
        if (logado && sideMenu) {
            sideMenu.classList.toggle("hidden");
        } else {
            alert("Você precisa estar logado para acessar o menu.");
        }
    });
}

// Cadastro - só pode ser acessado por admin
// Cadastro - Acesso automático após login do Firebase
if (cadastroButton) {
    cadastroButton.addEventListener('click', async () => {
        // 1. Puxa os dados do usuário que já está logado no Firebase (ou no localStorage)
        const user = auth.currentUser || verificarLoginSalvo();

        // 2. Verifica se ele está logado e se é um dos Administradores
        if (!user || !checkAdmin(user)) {
            alert("Acesso restrito. Apenas administradores podem acessar o cadastro.");
            return;
        }

        try {
            // 3. ENVIO AUTOMÁTICO: Manda o UID do admin direto pro servidor liberar a porta
            const response = await fetch('/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // Pega o UID do Firebase automaticamente, sem o usuário digitar nada!
                body: JSON.stringify({ adminId: user.uid }) 
            });

            const data = await response.json();

            // 4. Servidor liberou? Vai pra página!
            if (data.success) {
                window.location.href = "/cadastro";
            } else {
                alert("Acesso Negado pelo servidor principal.");
            }
        } catch (error) {
            alert("Erro ao comunicar com o servidor. Verifique se o Node.js está rodando.");
            console.error(error);
        }
    });
}

// Função para carregar postagens
async function carregarPostagens(user) {
    const postsContainer = document.getElementById('posts');
    if (!postsContainer) return;
    
    postsContainer.innerHTML = '<p class="loading">Carregando postagens...</p>';

    try {
        const q = query(collection(db, "postagens"), orderBy("timestamp", "desc"));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            postsContainer.innerHTML = '<p>Nenhuma postagem encontrada.</p>';
            return;
        }

        postsContainer.innerHTML = '';
        querySnapshot.forEach(doc => {
            const post = doc.data();
            const postElement = criarElementoPost(post, doc.id, user);
            postsContainer.appendChild(postElement);
        });
    } catch (error) {
        console.error("Erro ao carregar postagens:", error);
        postsContainer.innerHTML = '<p>Erro ao carregar postagens. Tente novamente mais tarde.</p>';
    }
}

// Função auxiliar para criar elemento de postagem
function criarElementoPost(post, postId, user) {
    const postElement = document.createElement('div');
    postElement.classList.add('post');

    // Texto da postagem
    if (post.texto) {
        const textElement = document.createElement('p');
        textElement.textContent = post.texto;
        postElement.appendChild(textElement);
    }

    // Imagens da postagem
    if (post.imagens && post.imagens.length > 0) {
        const imagesContainer = document.createElement('div');
        imagesContainer.classList.add('images-container');
        
        post.imagens.forEach(url => {
            const img = document.createElement('img');
            img.src = url;
            img.alt = "Imagem da postagem";
            img.loading = "lazy";
            img.onerror = () => img.style.display = 'none';
            imagesContainer.appendChild(img);
        });
        
        postElement.appendChild(imagesContainer);
    }

    // Botão de excluir para administradores
    if (checkAdmin(user)) {
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Excluir';
        deleteButton.classList.add('delete-button');
        deleteButton.addEventListener('click', () => excluirPost(postId));
        postElement.appendChild(deleteButton);
    }

    return postElement;
}

// Função para excluir postagem
async function excluirPost(postId) {
    if (!confirm('Tem certeza que deseja excluir esta postagem?')) return;
    
    try {
        await deleteDoc(doc(db, "postagens", postId));
        alert('Postagem excluída com sucesso.');
        await carregarPostagens(auth.currentUser);
    } catch (error) {
        console.error("Erro ao excluir a postagem: ", error);
        alert('Ocorreu um erro ao excluir a postagem. Tente novamente.');
    }
}

// Envio de postagens
document.getElementById('post-button')?.addEventListener('click', async () => {
    const user = auth.currentUser;
    if (!user || !checkAdmin(user)) {
        alert('Apenas administradores podem criar postagens.');
        return;
    }
    
    const postText = document.getElementById('post-text')?.value;
    const postImages = document.getElementById('post-images')?.files;
    
    if (!postText && (!postImages || postImages.length === 0)) {
        alert('Adicione texto ou imagens para publicar.');
        return;
    }
    
    try {
        const imageUrls = [];
        
        if (postImages && postImages.length > 0) {
            for (let i = 0; i < postImages.length; i++) {
                const image = postImages[i];
                const imageRef = storageRef(storage, `postImages/${Date.now()}_${image.name}`);
                await uploadBytes(imageRef, image);
                const imageUrl = await getDownloadURL(imageRef);
                imageUrls.push(imageUrl);
            }
        }

        await addDoc(collection(db, "postagens"), {
            texto: postText || '',
            imagens: imageUrls,
            timestamp: new Date()
        });

        // Limpar campos
        document.getElementById('post-text').value = '';
        document.getElementById('post-images').value = '';
        
        alert('Postagem publicada com sucesso!');
        await carregarPostagens(auth.currentUser);
    } catch (error) {
        console.error("Erro ao criar postagem:", error);
        alert('Erro ao criar postagem. Tente novamente.');
    }
});

// Função para salvar seguidor
async function salvarSeguidor(user) {
    if (!user) return;
    
    try {
        await addDoc(collection(db, "seguidores"), {
            uid: user.uid,
            nome: user.displayName || 'Usuário',
            email: user.email || '',
            fotoURL: user.photoURL || '',
            timestamp: new Date()
        });
        await carregarSeguidores();
    } catch (error) {
        console.error("Erro ao adicionar seguidor: ", error);
    }
}

// Função para carregar seguidores
async function carregarSeguidores() {
    const seguidoresContainer = document.getElementById('followers');
    if (!seguidoresContainer) return;
    
    try {
        const querySnapshot = await getDocs(collection(db, "seguidores"));
        seguidoresContainer.innerHTML = '';
        
        if (querySnapshot.empty) {
            seguidoresContainer.innerHTML = '<p>Nenhum seguidor encontrado.</p>';
            return;
        }
        
        querySnapshot.forEach((doc) => {
            const seguidor = doc.data();
            const seguidorElemento = document.createElement('div');
            seguidorElemento.classList.add('seguidor');
            
            seguidorElemento.innerHTML = `
                <img src="${seguidor.fotoURL || 'https://via.placeholder.com/50'}" alt="${seguidor.nome}">
                <p>${seguidor.nome}</p>
            `;
            
            seguidoresContainer.appendChild(seguidorElemento);
        });
    } catch (error) {
        console.error("Erro ao carregar seguidores: ", error);
    }
}

// Envio de comentários
document.getElementById('comment-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const usuario = document.getElementById('comment-user')?.value;
    const texto = document.getElementById('comment-text')?.value;
    
    if (!usuario || !texto) {
        alert('Preencha todos os campos.');
        return;
    }
    
    try {
        await addDoc(collection(db, "comentarios"), {
            usuario: usuario,
            texto: texto,
            timestamp: new Date()
        });
        
        // Limpar campos
        document.getElementById('comment-user').value = '';
        document.getElementById('comment-text').value = '';
        
        alert('Comentário adicionado!');
        await carregarComentarios();
    } catch (error) {
        console.error("Erro ao adicionar comentário: ", error);
        alert('Erro ao adicionar comentário.');
    }
});

// Carregar comentários
async function carregarComentarios() {
    const comentariosContainer = document.getElementById('comments-list');
    if (!comentariosContainer) return;
    
    try {
        const querySnapshot = await getDocs(collection(db, "comentarios"));
        comentariosContainer.innerHTML = '';
        
        if (querySnapshot.empty) {
            comentariosContainer.innerHTML = '<p>Nenhum comentário ainda.</p>';
            return;
        }
        
        querySnapshot.forEach((doc) => {
            const comentario = doc.data();
            const comentarioElemento = document.createElement('div');
            comentarioElemento.classList.add('comentario');
            comentarioElemento.innerHTML = `
                <p><strong>${comentario.usuario}</strong>: ${comentario.texto}</p>
            `;
            comentariosContainer.appendChild(comentarioElemento);
        });
    } catch (error) {
        console.error("Erro ao carregar comentários: ", error);
    }
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    // Verificar login salvo ao carregar a página
    const userSalvo = verificarLoginSalvo();
    if (userSalvo) {
        atualizarInterface(userSalvo);
    }
    
    // Carregar dados iniciais
    carregarSeguidores();
    carregarComentarios();

    // Configurar flatpickr se disponível
    if (typeof flatpickr !== 'undefined' && document.getElementById('contact-datetime')) {
        flatpickr("#contact-datetime", {
            enableTime: true,
            dateFormat: "d-m-Y H:i",
            time_24hr: true,
            locale: "pt"
        });
    }

    // Formulário de contato
    document.getElementById('contact-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const nome = document.getElementById('contact-name')?.value;
        const assunto = document.getElementById('contact-subject')?.value;
        const datetime = document.getElementById('contact-datetime')?.value;
        const mensagem = document.getElementById('contact-message')?.value;

        if (!nome || !assunto || !mensagem) {
            alert('Preencha todos os campos obrigatórios.');
            return;
        }

        const whatsappNumber = "5519993066649";
        const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
            `Nome: ${nome}\nAssunto: ${assunto}\nData e Hora: ${datetime || 'Não informada'}\nMensagem: ${mensagem}`
        )}`;

        window.open(whatsappURL, '_blank');
        e.target.reset();
    });

    // Carregar apresentação
    fetch('./presentation.json')
        .then(response => {
            if (!response.ok) throw new Error('Erro ao carregar apresentação');
            return response.json();
        })
        .then(data => {
            const container = document.getElementById('presentation-container');
            if (container) container.innerHTML = data.presentation || '';
        })
        .catch(error => console.error('Erro ao carregar a apresentação:', error));

    // Configurar scroll containers
    const scrollContainers = document.querySelectorAll('.scroll-container, .container1');
    scrollContainers.forEach(container => {
        if (container) {
            container.style.overflow = 'hidden';
            container.addEventListener('mouseenter', () => {
                container.style.overflowY = 'scroll';
            });
            container.addEventListener('mouseleave', () => {
                container.style.overflowY = 'hidden';
            });
        }
    });
});