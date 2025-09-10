document.addEventListener('DOMContentLoaded', function () {
    // Elementos da interface
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    const saldoTotalElement = document.getElementById('saldo-total');
    const saldoMensagemElement = document.getElementById('saldo-mensagem');
    const salarioInput = document.getElementById('salario-input');
    const salvarSalarioBtn = document.getElementById('salvar-salario');
    const valorSalarioAtualElement = document.getElementById('valor-salario-atual');
    const despesaDescricaoInput = document.getElementById('despesa-descricao');
    const despesaValorInput = document.getElementById('despesa-valor');
    const despesaCategoriaSelect = document.getElementById('despesa-categoria');
    const adicionarDespesaBtn = document.getElementById('adicionar-despesa');
    const tabelaDespesas = document.getElementById('tabela-despesas');
    const tabelaCategorias = document.getElementById('tabela-categorias');

    // Dados da aplicação
    let salario = 0;
    let despesas = [];

    // Carregar dados do localStorage, se existirem
    function carregarDados() {
        const salarioLS = localStorage.getItem('salario');
        const despesasLS = localStorage.getItem('despesas');
        if (salarioLS) salario = parseFloat(salarioLS);
        if (despesasLS) despesas = JSON.parse(despesasLS);
    }

    // Salvar dados no localStorage
    function salvarDados() {
        localStorage.setItem('salario', salario.toString());
        localStorage.setItem('despesas', JSON.stringify(despesas));
    }

    carregarDados();

    // Atualizar a exibição inicial
    valorSalarioAtualElement.textContent = formatarMoeda(salario);
    atualizarResumo();
    atualizarTabelaDespesas();
    atualizarTabelaCategorias();

    // Configurar tabs
    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const tabId = tab.getAttribute('data-tab');

            // Remover classe active de todas as tabs e conteúdos
            tabs.forEach((t) => t.classList.remove('active'));
            tabContents.forEach((tc) => tc.classList.remove('active'));

            // Adicionar classe active à tab clicada e seu conteúdo
            tab.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });

    // Salvar salário
    salvarSalarioBtn.addEventListener('click', () => {
        const valor = parseFloat(salarioInput.value);

        if (isNaN(valor) || valor <= 0) {
            alert('Por favor, insira um valor válido para o salário.');
            return;
        }

        salario = valor;
        salvarDados();
        valorSalarioAtualElement.textContent = formatarMoeda(salario);
        salarioInput.value = '';

        atualizarResumo();
        alert('Salário salvo com sucesso!');
    });

    // Adicionar despesa
    adicionarDespesaBtn.addEventListener('click', () => {
        const descricao = despesaDescricaoInput.value.trim();
        const valor = parseFloat(despesaValorInput.value);
        const categoria = despesaCategoriaSelect.value;

        if (!descricao) {
            alert('Por favor, insira uma descrição para a despesa.');
            return;
        }

        if (isNaN(valor) || valor <= 0) {
            alert('Por favor, insira um valor válido para a despesa.');
            return;
        }

        // Adicionar despesa ao array
        despesas.push({
            id: Date.now(),
            descricao,
            valor,
            categoria,
        });

        salvarDados();

        // Limpar campos
        despesaDescricaoInput.value = '';
        despesaValorInput.value = '';

        atualizarResumo();
        atualizarTabelaDespesas();
        atualizarTabelaCategorias();

        alert('Despesa adicionada com sucesso!');
    });

    // Função para formatar moeda em Real brasileiro
    function formatarMoeda(valor) {
        return valor.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        });
    }

    // Função para calcular e atualizar o resumo
    function atualizarResumo() {
        const totalDespesas = despesas.reduce((total, despesa) => total + despesa.valor, 0);
        const saldo = salario - totalDespesas;

        saldoTotalElement.textContent = formatarMoeda(saldo);

        if (saldo > 0) {
            saldoTotalElement.className = 'saldo-valor positivo';
            saldoMensagemElement.textContent = 'Você está com saldo positivo!';
        } else if (saldo < 0) {
            saldoTotalElement.className = 'saldo-valor negativo';
            saldoMensagemElement.textContent = 'Atenção: seu saldo está negativo!';
        } else {
            saldoTotalElement.className = 'saldo-valor';
            saldoMensagemElement.textContent = 'Seu saldo está zerado.';
        }
    }

    // Função para atualizar a tabela de despesas
    function atualizarTabelaDespesas() {
        if (despesas.length === 0) {
            tabelaDespesas.innerHTML = `
                <tr>
                    <td colspan="4">
                        <div class="empty-state">Nenhuma despesa cadastrada ainda</div>
                    </td>
                </tr>
            `;
            return;
        }

        tabelaDespesas.innerHTML = '';
        despesas.forEach((despesa) => {
            const tr = document.createElement('tr');

            tr.innerHTML = `
                <td>${despesa.descricao}</td>
                <td>${formatarMoeda(despesa.valor)}</td>
                <td>${despesa.categoria}</td>
                <td><button class="btn-danger btn-excluir" data-id="${despesa.id}">Excluir</button></td>
            `;

            tabelaDespesas.appendChild(tr);
        });

        // Adicionar evento para excluir despesa
        document.querySelectorAll('.btn-excluir').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                const id = Number(e.target.getAttribute('data-id'));
                despesas = despesas.filter((d) => d.id !== id);
                salvarDados();
                atualizarResumo();
                atualizarTabelaDespesas();
                atualizarTabelaCategorias();
            });
        });
    }

    // Função para atualizar a tabela de categorias (soma por categoria)
    function atualizarTabelaCategorias() {
        if (despesas.length === 0) {
            tabelaCategorias.innerHTML = `
                <tr>
                    <td colspan="2">
                        <div class="empty-state">Nenhuma despesa cadastrada ainda</div>
                    </td>
                </tr>
            `;
            return;
        }

        // Agrupar despesas por categoria
        const categoriasMap = {};
        despesas.forEach((d) => {
            if (!categoriasMap[d.categoria]) categoriasMap[d.categoria] = 0;
            categoriasMap[d.categoria] += d.valor;
        });

        tabelaCategorias.innerHTML = '';
        for (const [categoria, valor] of Object.entries(categoriasMap)) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${categoria}</td>
                <td>${formatarMoeda(valor)}</td>
            `;
            tabelaCategorias.appendChild(tr);
        }
    }
});