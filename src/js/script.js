let dataVisualizacao = new Date();
let dataSelecionadaTxt = "";
let horarioSelecionadoTxt = "";
let totalAgendamentos = 0;

const containerDias = document.getElementById('containerDias');
const gradeHorarios = document.getElementById('gradeHorarios');
const textoData = document.getElementById('textoDataSelecionada');
const exibicaoMes = document.getElementById('exibicaoMes');
const btnAnterior = document.getElementById('mesAnterior');
const btnProximo = document.getElementById('proximoMes');

// 2. FUNÇÃO PRINCIPAL DO CALENDÁRIO
function carregarCalendario() {
    const mes = dataVisualizacao.getMonth();
    const ano = dataVisualizacao.getFullYear();
    const mensagemInicial = document.querySelector(".escolher-data");
    
    if (mensagemInicial) mensagemInicial.style.display = 'flex';

    const mesesNomes = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

    if (exibicaoMes) exibicaoMes.innerText = `${mesesNomes[mes]} ${ano}`;
    
    // Limpa os dias para não acumular quando mudar o mês
    if (containerDias) containerDias.innerHTML = "";

    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    const ultimoDiaDoMes = new Date(ano, mes + 1, 0).getDate();

    // Cria os espaços vazios do início do mês
    for (let x = 0; x < primeiroDiaSemana; x++) {
        const vazio = document.createElement('div');
        containerDias.appendChild(vazio);
    }

    // Lógica para bloquear dias que já passaram
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0); 

    for (let dia = 1; dia <= ultimoDiaDoMes; dia++) {
        const dataVerificada = new Date(ano, mes, dia);
        const diaDaSemana = dataVerificada.getDay();
        const elementoDia = document.createElement('button');
        elementoDia.classList.add('dia');
        elementoDia.innerText = dia;

        const eDomingo = (diaDaSemana === 0);
        const jaPassou = (dataVerificada < hoje);

        if (eDomingo || jaPassou) {
            elementoDia.disabled = true;
            elementoDia.style.opacity = "0.2"; 
            elementoDia.style.cursor = "not-allowed";
            if (jaPassou && !eDomingo) elementoDia.style.backgroundColor = "#222"; 
        } else {
            elementoDia.onclick = () => {
                document.querySelectorAll('.dia').forEach(d => d.classList.remove('selecionado'));
                elementoDia.classList.add('selecionado');
                if (textoData) textoData.innerText = `${dia} de ${mesesNomes[mes]} de ${ano}`;
                gerarHorarios(dia);
            };
        }
        containerDias.appendChild(elementoDia);
    }
    if (gradeHorarios) gradeHorarios.innerHTML = '';
}

// 3. FUNÇÃO PARA GERAR HORÁRIOS
function gerarHorarios(dia) {
    const mensagemInicial = document.querySelector('.escolher-data');
    if (mensagemInicial) mensagemInicial.style.display = 'none';

    gradeHorarios.innerHTML = '';
    const mesesNomes = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    const mes = dataVisualizacao.getMonth();
    const ano = dataVisualizacao.getFullYear();

    for (let hora = 8; hora <= 18.5; hora += 0.5) {
        const h = Math.floor(hora).toString().padStart(2, '0');
        const m = (hora % 1 === 0) ? '00' : '30';
        const botaoHora = document.createElement('button');
        botaoHora.classList.add('slot-hora');
        botaoHora.innerText = `${h}:${m}`;

        botaoHora.onclick = () => {
            dataSelecionadaTxt = `${dia} de ${mesesNomes[mes]} de ${ano}`;
            horarioSelecionadoTxt = `${h}:${m}`;
            document.querySelector('.confirmar-agendamento').style.display = 'block';
            document.querySelector('.confirmar-agendamento').scrollIntoView({ behavior: 'smooth' });
        };
        gradeHorarios.appendChild(botaoHora);
    }
}

// 4. NAVEGAÇÃO E EVENTOS
if (btnAnterior) {
    btnAnterior.onclick = () => {
        dataVisualizacao.setMonth(dataVisualizacao.getMonth() - 1);
        carregarCalendario();
    };
}

if (btnProximo) {
    btnProximo.onclick = () => {
        dataVisualizacao.setMonth(dataVisualizacao.getMonth() + 1);
        carregarCalendario();
    };
}

document.getElementById('voltar').onclick = () => {
    document.querySelector('.confirmar-agendamento').style.display = 'none';
};

document.getElementById('confirmar').onclick = () => {
    const nome = document.querySelector('.caixa input').value;
    const tel = document.querySelector('.tel input').value;
    const servicoSelect = document.getElementById('servico');
    const servicoTexto = servicoSelect.options[servicoSelect.selectedIndex].text;

    if (nome === "" || servicoSelect.value === "" || servicoSelect.value === "Selecione um serviço") {
        alert("Por favor, preencha o nome e escolha um serviço.");
        return;
    }

    const containerAgenda = document.getElementById('agenda');
    const novoAgendamento = document.createElement('div');
    novoAgendamento.classList.add('item-agendado');
    novoAgendamento.innerHTML = `
        <div class="agendamento-info">
            <strong>${nome.toUpperCase()}</strong> - ${servicoTexto}<br>
            <small>${dataSelecionadaTxt} às ${horarioSelecionadoTxt}</small>
        </div>
        <button class="btn-excluir">Excluir</button>
    `;

    novoAgendamento.querySelector('.btn-excluir').onclick = () => {
        novoAgendamento.remove();
        atualizarContador(-1);
    };

    containerAgenda.appendChild(novoAgendamento);
    atualizarContador(1);
    
    // Resetar formulário
    document.querySelector('.confirmar-agendamento').style.display = 'none';
    document.querySelector('.caixa input').value = "";
    document.querySelector('.tel input').value = "";
    servicoSelect.selectedIndex = 0;
    document.querySelector('.escolhido').style.display = 'none';
};

function atualizarContador(valor) {
    totalAgendamentos += valor;
    const contadorElemento = document.getElementById('agendamento');
    if (contadorElemento) contadorElemento.innerText = totalAgendamentos;
    if (totalAgendamentos === 0) {
        document.querySelector('.escolhido').style.display = 'block';
    }
}

// 5. STATUS ABERTO/FECHADO (Lógica de Minutos Totais)
function verificarStatusBarbearia() {
    const agora = new Date();
    const diaDaSemana = agora.getDay(); 
    const minutosAgora = (agora.getHours() * 60) + agora.getMinutes();

    const minAbertura = 8 * 60;          // 08:00
    const minFechamento = (18 * 60) + 30; // 18:30

    const distintivoStatus = document.getElementById('distintivoStatus');
    if (!distintivoStatus) return;

    if (minutosAgora >= minAbertura && minutosAgora < minFechamento && diaDaSemana !== 0) {
        distintivoStatus.classList.remove('status-fechado');
        distintivoStatus.classList.add('status-aberto');
    } else {
        distintivoStatus.classList.remove('status-aberto');
        distintivoStatus.classList.add('status-fechado');
    }
}

// 6. INICIALIZAÇÃO
verificarStatusBarbearia();
setInterval(verificarStatusBarbearia, 60000);
carregarCalendario();