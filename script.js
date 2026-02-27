// Mensagem de log para confirmar que o JS está carregado
console.log("Site Branfix - Sistema Premium carregado com sucesso!");

// --- BANCO DE DADOS DE PREÇOS ---
const tabelaPrecos = {
    "f50": { "500 ML": 22.90, "1 LITRO": 29.90, "5 LITROS": 58.90 },      
    "pneu": { "500 ML": 32.90, "1 LITRO": 53.90, "5 LITROS": 71.90 },     
    "vidros": { "500 ML": 18.50, "1 LITRO": 28.90, "5 LITROS": 48.90 },   
    "vmax": { "500 ML": 24.90, "1 LITRO": 32.90, "5 LITROS": 58.90 },     
    "fs40": { "1 LITRO": 24.90, "5 LITROS": 49.90 } ,                   
    "silicone": { "300 GRAMAS": 34.90, "2,8 LITROS": 89.90 }                   
};

// 1. FUNÇÃO PARA ATUALIZAR O PREÇO NA TELA
function updatePriceDisplay(productId) {
    const volumeElement = document.getElementById(`vol-${productId}`);
    const priceElement = document.getElementById(`price-${productId}`);
    
    if (volumeElement && priceElement) {
        const volume = volumeElement.value;
        if (tabelaPrecos[productId] && tabelaPrecos[productId][volume]) {
            const precoReal = tabelaPrecos[productId][volume];
            priceElement.innerText = `R$ ${precoReal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
        }
    }
}

// 2. SISTEMA DE CARRINHO
let cart = [];

function addToCart(name, priceBaseIgnore, volId, qtyId) {
    const productId = volId.replace('vol-', ''); 
    const volumeElement = document.getElementById(volId);
    const qtyElement = document.getElementById(qtyId);
    
    if (!volumeElement) return;

    const volume = volumeElement.value;
    const qty = qtyElement ? parseInt(qtyElement.value) : 1;
    
    let precoFinal = 0;
    if (tabelaPrecos[productId] && tabelaPrecos[productId][volume]) {
        precoFinal = tabelaPrecos[productId][volume];
    }

    const item = { name, price: precoFinal, volume, qty };
    cart.push(item);
    updateCart();

    const sidebar = document.getElementById('cart-sidebar');
    if (sidebar) sidebar.classList.add('open');
}

function updateCart() {
    const container = document.getElementById('cart-items-container');
    const totalElement = document.getElementById('cart-total-value');
    const countElement = document.getElementById('cart-count');
    
    if (!container) return;

    container.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        const subtotal = item.price * item.qty;
        total += subtotal;
        container.innerHTML += `
            <div class="cart-item" style="border-bottom: 1px solid #222; padding: 10px 0; color: #fff;">
                <div style="display:flex; justify-content:space-between;">
                    <div>
                        <h4 style="color:#00d4ff; margin:0;">${item.name}</h4>
                        <small>${item.volume} (${item.qty}x)</small>
                    </div>
                    <button onclick="removeFromCart(${index})" style="background:none; border:none; color:#ff3e3e; cursor:pointer;">&times;</button>
                </div>
                <p style="text-align:right; margin:5px 0; font-weight:bold;">R$ ${subtotal.toFixed(2)}</p>
            </div>
        `;
    });

    if (totalElement) totalElement.innerText = `R$ ${total.toFixed(2)}`;
    if (countElement) countElement.innerText = cart.length;
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
}

function toggleCart() {
    const sidebar = document.getElementById('cart-sidebar');
    if (sidebar) sidebar.classList.toggle('open');
}

// 3. EFEITOS E MODAL
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById("modalEntrega");
    const btnEntrega = document.querySelectorAll(".box")[1]; 
    const closeBtn = document.querySelector(".close-btn");

    if (btnEntrega && modal) {
        btnEntrega.onclick = () => modal.style.display = "block";
    }
    if (closeBtn && modal) {
        closeBtn.onclick = () => modal.style.none = "none";
    }
    window.onclick = (event) => {
        if (modal && event.target == modal) modal.style.display = "none";
    };
});

// 4. CONSULTA DE CEP
function consultarCep() {
    const input = document.getElementById('cep-input');
    const resultado = document.getElementById('cep-resultado');

    if (!input || !resultado) return;

    const cep = input.value.replace(/\D/g, '');

    if (cep.length !== 8) {
        resultado.innerHTML = '<span style="color: #ff3e3e;">⚠️ Digite um CEP válido.</span>';
        return;
    }

    resultado.innerHTML = '<p style="color: #00d4ff;">Verificando CEP...</p>';

    fetch(`https://viacep.com.br/ws/${cep}/json/`)
        .then(response => response.json())
        .then(data => {
            if (data.erro) {
                resultado.innerHTML = '<span style="color: #ff3e3e;">❌ CEP inexistente.</span>';
            } else {
                let valorFrete = "R$ 25,00"; 
                let prazo = "3 a 7 dias úteis";

                if (data.uf === "SP") {
                    valorFrete = "R$ 12,00";
                    prazo = "Até 24h para Capital / 2 dias interior";
                }

                resultado.innerHTML = `
                    <div style="text-align: left; background: #1a1a1a; padding: 15px; border-radius: 8px; border: 1px solid #333; border-left: 4px solid #00d4ff; margin-top: 15px;">
                        <p style="margin: 0; color: #fff;"><strong>📍 ${data.localidade} - ${data.uf}</strong></p>
                        <p style="margin: 5px 0; font-size: 0.85rem; color: #bbb;">${data.logradouro}, ${data.bairro}</p>
                        <hr style="border: 0; border-top: 1px solid #333; margin: 10px 0;">
                        <p style="margin: 0; color: #00d4ff; font-weight: bold;">🚚 Frete: ${valorFrete}</p>
                        <p style="margin: 0; font-size: 0.85rem; color: #fff;">⏱️ Prazo: ${prazo}</p>
                    </div>
                `;
            }
        })
        .catch(() => {
            resultado.innerHTML = '<span style="color: #ff3e3e;">Erro de conexão.</span>';
        });
}

// 5. ENVIO WHATSAPP (CONTATO)
const formContato = document.getElementById('formContato');
if (formContato) {
    formContato.addEventListener('submit', function(e) {
        e.preventDefault();
        const nome = document.getElementById('nomeCliente').value;
        const email = document.getElementById('emailCliente').value;
        const mensagem = document.getElementById('msgCliente').value;
        const seuNumero = "5511943909078"; 

        const textoFez = `*NOVO CONTATO PELO SITE* 🚀\n\n` +
                         `*Nome:* ${nome}\n` +
                         `*E-mail:* ${email}\n` +
                         `*Mensagem:* ${mensagem}`;

        const linkWpp = `https://wa.me/${seuNumero}?text=${encodeURIComponent(textoFez)}`;
        window.open(linkWpp, '_blank');
    });
}

// --- LÓGICA DO BANNER ROTATIVO (CORRIGIDA PARA 4 IMAGENS) ---
let currentSlide = 0;
const track = document.querySelector('.slider-track');
const slides = document.querySelectorAll('.slider-track img');

function moveSlider() {
    if (!track || slides.length === 0) return;

    currentSlide++;
    
    // Se chegar ao final das imagens (ex: 4 fotos), volta para a primeira
    if (currentSlide >= slides.length) {
        currentSlide = 0;
    }

    // AJUSTE CRUCIAL: Como o trilho tem 400% e cada foto 25%, 
    // movemos de 25 em 25 para focar uma imagem por vez.
    const offset = currentSlide * -25; 
    track.style.transform = `translateX(${offset}%)`;
}

if (track && slides.length > 0) {
    track.style.transition = 'transform 0.8s ease-in-out';
    // Troca a cada 3 segundos
    setInterval(moveSlider, 3000); 
}