
const formProduto = document.getElementById("formProduto");
const listaProdutos = document.getElementById("listaProdutos");

let produtos = JSON.parse(localStorage.getItem("produtos")) || [];
let indiceEdicao = null;

function salvarProdutos() {
    localStorage.setItem("produtos", JSON.stringify(produtos));
}

function obterStatus(validade) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const dataValidade = new Date(validade + "T00:00:00");
    const diferenca = dataValidade - hoje;
    const dias = Math.ceil(diferenca / (1000 * 60 * 60 * 24));

    if (dias < 0) {
        return { texto: "Vencido", classe: "vencido" };
    }

    if (dias <= 7) {
        return { texto: "Próximo do vencimento", classe: "alerta" };
    }

    return { texto: "Dentro da validade", classe: "normal" };
}

function formatarData(data) {
    return new Date(data + "T00:00:00").toLocaleDateString("pt-BR");
}

function atualizarSistema() {
    listaProdutos.innerHTML = "";

    produtos.forEach((produto, indice) => {
        const status = obterStatus(produto.validade);
        const linha = document.createElement("tr");

        const nome = document.createElement("td");
        nome.textContent = produto.nome;

        const quantidade = document.createElement("td");
        quantidade.textContent = produto.quantidade;

        const validade = document.createElement("td");
        validade.textContent = formatarData(produto.validade);

        const situacao = document.createElement("td");
        situacao.textContent = status.texto;
        situacao.className = status.classe;

        const acao = document.createElement("td");

        const botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";
        botaoEditar.type = "button";
        botaoEditar.className = "botao-editar";
        botaoEditar.addEventListener("click", () => {
            editarProduto(indice);
        });

        const botaoExcluir = document.createElement("button");
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.type = "button";
        botaoExcluir.className = "botao-excluir";
        botaoExcluir.addEventListener("click", () => {
            excluirProduto(indice);
        });

        acao.append(botaoEditar, botaoExcluir);
        linha.append(nome, quantidade, validade, situacao, acao);
        listaProdutos.appendChild(linha);
    });

    if (produtos.length === 0) {
        const linha = document.createElement("tr");
        const celula = document.createElement("td");

        celula.colSpan = 5;
        celula.textContent = "Nenhum produto cadastrado.";

        linha.appendChild(celula);
        listaProdutos.appendChild(linha);
    }

    atualizarIndicadores();
}

function atualizarIndicadores() {
    let proximos = 0;
    let vencidos = 0;

    produtos.forEach(produto => {
        const status = obterStatus(produto.validade);

        if (status.classe === "alerta") proximos++;
        if (status.classe === "vencido") vencidos++;
    });

    document.getElementById("totalProdutos").textContent = produtos.length;
    document.getElementById("proximosVencer").textContent = proximos;
    document.getElementById("vencidos").textContent = vencidos;
}

function editarProduto(indice) {
    const produto = produtos[indice];

    document.getElementById("nome").value = produto.nome;
    document.getElementById("quantidade").value = produto.quantidade;
    document.getElementById("validade").value = produto.validade;

    indiceEdicao = indice;

    const botao = formProduto.querySelector('button[type="submit"]');
    botao.textContent = "Salvar alterações";
}

function excluirProduto(indice) {
    produtos.splice(indice, 1);

    salvarProdutos();
    atualizarSistema();

    if (indiceEdicao === indice) {
        cancelarEdicao();
    }
}

function cancelarEdicao() {
    indiceEdicao = null;
    formProduto.reset();

    const botao = formProduto.querySelector('button[type="submit"]');
    botao.textContent = "Cadastrar produto";
}

formProduto.addEventListener("submit", function(evento) {
    evento.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const quantidade = Number(document.getElementById("quantidade").value);
    const validade = document.getElementById("validade").value;

    if (!nome || !Number.isInteger(quantidade) || quantidade <= 0 || !validade) {
        alert("Preencha todos os campos corretamente.");
        return;
    }

    const produtoAtualizado = {
        nome: nome,
        quantidade: quantidade,
        validade: validade
    };

    if (indiceEdicao !== null) {
        produtos[indiceEdicao] = produtoAtualizado;
        alert("Produto atualizado com sucesso!");
    } else {
        produtos.push(produtoAtualizado);
        alert("Produto cadastrado com sucesso!");
    }

    salvarProdutos();
    atualizarSistema();
    cancelarEdicao();
});

atualizarSistema();
