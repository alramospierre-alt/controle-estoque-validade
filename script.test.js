
/** @jest-environment jsdom */

const HTML = `
<form id="formProduto">
    <input id="nome">
    <input id="quantidade">
    <input id="validade">
    <button type="submit">Cadastrar produto</button>
</form>
<table>
    <tbody id="listaProdutos"></tbody>
</table>
<span id="totalProdutos"></span>
<span id="proximosVencer"></span>
<span id="vencidos"></span>
`;

let app;

beforeEach(() => {
    document.body.innerHTML = HTML;
    localStorage.clear();
    jest.resetModules();
    global.alert = jest.fn();
    app = require("./script.js");
});

describe("Testes unitários", () => {
    test("deve aceitar uma data válida", () => {
        expect(app.validarData("2027-12-25")).toBe(true);
    });

    test("deve rejeitar uma data inexistente", () => {
        expect(app.validarData("2027-02-30")).toBe(false);
    });

    test("deve rejeitar uma data fora do formato", () => {
        expect(app.validarData("25/12/2027")).toBe(false);
    });

    test("deve identificar produto vencido", () => {
        expect(app.obterStatus("2020-01-01").texto).toBe("Vencido");
    });

    test("deve identificar produto próximo do vencimento", () => {
        const hoje = new Date();
        hoje.setDate(hoje.getDate() + 3);
        const data = [
            hoje.getFullYear(),
            String(hoje.getMonth() + 1).padStart(2, "0"),
            String(hoje.getDate()).padStart(2, "0")
        ].join("-");

        expect(app.obterStatus(data).texto).toBe("Próximo do vencimento");
    });

    test("deve identificar produto dentro da validade", () => {
        expect(app.obterStatus("2099-12-31").texto).toBe("Dentro da validade");
    });
});

describe("Testes de integração", () => {
    function preencherFormulario(nome, quantidade, validade) {
        document.getElementById("nome").value = nome;
        document.getElementById("quantidade").value = quantidade;
        document.getElementById("validade").value = validade;

        document.getElementById("formProduto").dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true })
        );
    }

    test("deve cadastrar produto e salvar no localStorage", () => {
        preencherFormulario("Arroz", "10", "2099-12-31");

        const produtos = JSON.parse(localStorage.getItem("produtos"));

        expect(produtos).toHaveLength(1);
        expect(produtos[0].nome).toBe("Arroz");
        expect(document.getElementById("totalProdutos").textContent).toBe("1");
        expect(document.querySelector("#listaProdutos tr").textContent).toContain("Arroz");
    });

    test("não deve cadastrar produto com nome vazio", () => {
        preencherFormulario("   ", "10", "2099-12-31");

        expect(localStorage.getItem("produtos")).toBeNull();
        expect(global.alert).toHaveBeenCalledWith("Informe o nome do produto.");
    });

    test("não deve cadastrar quantidade inválida", () => {
        preencherFormulario("Arroz", "0", "2099-12-31");

        expect(localStorage.getItem("produtos")).toBeNull();
        expect(global.alert).toHaveBeenCalledWith(
            "Informe uma quantidade inteira maior que zero."
        );
    });

    test("deve editar um produto cadastrado", () => {
        preencherFormulario("Arroz", "10", "2099-12-31");

        app.editarProduto(0);
        document.getElementById("nome").value = "Feijão";
        document.getElementById("quantidade").value = "5";

        document.getElementById("formProduto").dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true })
        );

        const produtos = JSON.parse(localStorage.getItem("produtos"));

        expect(produtos).toHaveLength(1);
        expect(produtos[0].nome).toBe("Feijão");
        expect(produtos[0].quantidade).toBe(5);
    });

    test("deve excluir produto e atualizar os indicadores", () => {
        preencherFormulario("Arroz", "10", "2099-12-31");

        app.excluirProduto(0);

        const produtos = JSON.parse(localStorage.getItem("produtos"));

        expect(produtos).toHaveLength(0);
        expect(document.getElementById("totalProdutos").textContent).toBe("0");
        expect(document.querySelector("#listaProdutos").textContent)
            .toContain("Nenhum produto cadastrado.");
    });
});
