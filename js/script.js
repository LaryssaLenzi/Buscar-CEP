const btn = document.getElementById("btnConsultar");
const loading = document.getElementById("loading");
const erro = document.getElementById("erro");
const inputCep = document.getElementById("cep");

// Mascara para o campo CEP
inputCep.addEventListener("input", function (e) {
    const el = e.target;


    const selection = el.selectionStart;
    const raw = el.value;
    const digitsBeforeCursor = (raw.slice(0, selection).match(/\d/g) || []).length;
    let digits = raw.replace(/\D/g, "").slice(0, 8);

    const formatted = digits.length > 5 ? digits.slice(0, 5) + "-" + digits.slice(5) : digits;
    el.value = formatted;

    let newPos = formatted.length; 
    let count = 0;
    for (let i = 0; i < formatted.length; i++) {
        if (/\d/.test(formatted[i])) count++;
        if (count === digitsBeforeCursor) {
            newPos = i + 1; 
            break;
        }
    }

 
    if (digitsBeforeCursor === 0) newPos = 0;
    el.setSelectionRange(newPos, newPos);
});

// Função para consultar o CEP
async function consultarCEP() {
    const cep = document.getElementById("cep").value.replace(/\D/g, "");

    erro.style.display = "none";
    erro.textContent = "";

    if (cep.length !== 8) {
        erro.textContent = "Digite um CEP válido com 8 números.";
        erro.style.display = "block";
        return;
    }

    try {
        btn.disabled = true;
        loading.style.display = "block";

        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

        if (!response.ok) {
            throw new Error("Erro ao acessar a API.");
        }

        const dados = await response.json();

        if (dados.erro) {
            throw new Error("CEP não encontrado.");
        }

        document.getElementById("rua").value = dados.logradouro;
        document.getElementById("bairro").value = dados.bairro;
        document.getElementById("cidade").value = dados.localidade;
        document.getElementById("estado").value = dados.uf;

    } catch (e) {
        erro.textContent = e.message;
        erro.style.display = "block";

        document.getElementById("rua").value = "";
        document.getElementById("bairro").value = "";
        document.getElementById("cidade").value = "";
        document.getElementById("estado").value = "";
    } finally {
        btn.disabled = false;
        loading.style.display = "none";
    }
}


// Permitir consulta ao pressionar Enter
inputCep.addEventListener("keypress", function (e) {
    if (e.key === "Enter" || e.keyCode === 13) {
        e.preventDefault();
        consultarCEP();
    }
});

// Atribuição que ao clicar no botão é feito a busca
btn.addEventListener("click", consultarCEP);
