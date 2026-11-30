// =========================================
// CONFIGURAÇÃO DO SUPABASE
// =========================================

// IMPORTANTE:
// Substitua pela URL real do seu projeto.
// Encontre em Supabase > Project Settings > API.

const SUPABASE_URL = "https://rirhllndepjbnflxfaob.supabase.co";

// Chave publishable do projeto
const SUPABASE_KEY = "sb_publishable_hjvxhcIJpj1XOOMxrbRQsQ_ujc53ExL";

// Número do WhatsApp com código do país e DDD
const SEU_NUMERO_WHATS = "5511966042173";

// Verificação da biblioteca
if (!window.supabase) {
  console.error("Biblioteca do Supabase não foi carregada.");
  alert("Não foi possível carregar o sistema. Atualize a página.");
  throw new Error("Supabase não encontrado.");
}

if (SUPABASE_URL.includes("SEU-PROJETO")) {
  console.error("Configure a URL real do Supabase.");
  alert("O site precisa ser configurado com a URL do Supabase.");
  throw new Error("URL do Supabase não configurada.");
}

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// =========================================
// CONTAGEM REGRESSIVA
// =========================================

// Contagem até a recepção na chácara:
// 19 de dezembro de 2026, às 9 horas.

const dataCasamento = new Date(2026, 11, 19, 9, 0, 0);

const inicioConteudo = document.querySelector(".inicio-conteudo");

if (inicioConteudo) {
  const contador = document.createElement("p");

  contador.classList.add("contador");

  inicioConteudo.appendChild(contador);

  function atualizarContagem() {
    const agora = new Date();

    const diferenca = dataCasamento - agora;

    if (diferenca <= 0) {
      contador.textContent = "O nosso grande dia chegou!";
      return;
    }

    const dias = Math.floor(diferenca / (1000 * 60 * 60 * 24));

    contador.textContent = `Faltam ${dias} dias para a nossa comemoração!`;
  }

  atualizarContagem();

  // Atualiza a contagem periodicamente.
  setInterval(atualizarContagem, 60000);
}

// =========================================
// CONFIRMAÇÃO DE PRESENÇA
// =========================================

const formulario = document.getElementById("form-presenca");

const mensagemForm = document.getElementById("mensagem-form");

const botaoEnviar = document.getElementById("btn-enviar");

if (formulario && mensagemForm && botaoEnviar) {
  formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const nome = document.getElementById("nome").value.trim();

    const telefone = document.getElementById("telefone").value.trim();

    const campoSelect = document.getElementById("confirmacao");

    const presenca = campoSelect.value;

    // Validação dos campos
    if (!nome || !telefone || !presenca) {
      mensagemForm.textContent = "Por favor, preencha todos os campos.";

      return;
    }

    if (!["Sim", "Não"].includes(presenca)) {
      mensagemForm.textContent = "Selecione uma opção válida de presença.";

      return;
    }

    if (nome.length > 150 || telefone.length > 20) {
      mensagemForm.textContent = "Verifique o tamanho dos dados informados.";

      return;
    }

    // Evita envios duplicados enquanto salva.
    botaoEnviar.disabled = true;

    botaoEnviar.textContent = "Enviando...";

    mensagemForm.textContent = "Gravando sua confirmação...";

    // Abre uma janela durante o clique do usuário para
    // evitar que o navegador bloqueie o WhatsApp depois
    // da operação assíncrona do banco.
    const janelaWhatsApp = window.open("about:blank", "_blank");

    try {
      // Salva os dados no Supabase.
      const { error } = await supabaseClient.from("convidados").insert([
        {
          nome: nome,
          telefone: telefone,
          presenca: presenca,
        },
      ]);

      if (error) {
        throw error;
      }

      // Monta a mensagem para o WhatsApp.
      let mensagem;

      if (presenca === "Sim") {
        mensagem = `Olá, David e Luísa! ❤️ Estou confirmando minha presença no casamento de vocês! Estarei muito feliz em compartilhar esse momento tão especial. Sei que no dia 18 de dezembro de 2026 será a cerimônia de casamento no cartório e, no dia 19 de dezembro de 2026, será a comemoração dessa união tão linda. Estou preparando tudo com carinho para celebrar com vocês! Nos vemos lá! ❤️, ${nome}.`;
      } else {
        mensagem = `Olá, David e Luísa! ❤️ Infelizmente não poderei comparecer à comemoração do casamento de vocês, mas agradeço imensamente o carinho e o convite. Desejo toda a felicidade do mundo para essa nova fase! Com carinho, ${nome}.`;
      }

      const mensagemCodificada = encodeURIComponent(mensagem);

      const linkWhatsApp = `https://wa.me/${SEU_NUMERO_WHATS}?text=${mensagemCodificada}`;

      // Confirma que os dados foram registrados.
      mensagemForm.textContent =
        "Sua confirmação foi registrada com sucesso! ❤️";

      formulario.reset();

      // Redireciona a janela aberta para o WhatsApp.
      if (janelaWhatsApp && !janelaWhatsApp.closed) {
        janelaWhatsApp.location.href = linkWhatsApp;
      } else {
        // Caso o navegador bloqueie a janela, disponibiliza
        // um link para o próprio convidado abrir.
        const link = document.createElement("a");

        link.href = linkWhatsApp;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Clique aqui para abrir o WhatsApp.";

        mensagemForm.appendChild(document.createElement("br"));

        mensagemForm.appendChild(link);
      }
    } catch (erro) {
      // Fecha a janela em branco caso o cadastro falhe.
      if (janelaWhatsApp && !janelaWhatsApp.closed) {
        janelaWhatsApp.close();
      }

      console.error("Erro ao registrar presença:", erro);

      mensagemForm.textContent = "Não foi possível registrar sua confirmação. ";

      const detalheErro = document.createElement("span");

      detalheErro.textContent = erro.message;

      mensagemForm.appendChild(detalheErro);
    } finally {
      // Libera o botão novamente.
      botaoEnviar.disabled = false;

      botaoEnviar.textContent = "Confirmar presença";
    }
  });
}

// =========================================
// LISTA DE CONVIDADOS
// PAINEL ADMINISTRATIVO
// =========================================

const botaoLista = document.getElementById("mostrar-lista");

const listaConvidados = document.getElementById("lista-convidados");

if (botaoLista && listaConvidados) {
  // A lista começa escondida.
  listaConvidados.style.display = "none";

  // Cria uma célula da tabela sem interpretar HTML
  // enviado pelos convidados.
  function criarCelula(texto, elemento = "td") {
    const celula = document.createElement(elemento);

    celula.textContent = texto ?? "";

    celula.style.padding = "12px 15px";

    celula.style.borderBottom = "1px solid #eee";

    return celula;
  }

  // Carrega e apresenta os convidados.
  async function carregarConvidados() {
    listaConvidados.replaceChildren();

    const carregando = document.createElement("p");

    carregando.textContent = "Carregando lista de convidados...";

    listaConvidados.appendChild(carregando);

    try {
      const { data, error } = await supabaseClient
        .from("convidados")
        .select("nome, telefone, presenca")
        .order("nome", { ascending: true });

      if (error) {
        throw error;
      }

      listaConvidados.replaceChildren();

      if (!data || data.length === 0) {
        const vazio = document.createElement("p");

        vazio.textContent = "Nenhum convidado registrado ainda.";

        listaConvidados.appendChild(vazio);

        return;
      }

      // Container da tabela.
      const containerTabela = document.createElement("div");

      containerTabela.style.marginTop = "15px";
      containerTabela.style.overflowX = "auto";

      // Criação da tabela.
      const tabela = document.createElement("table");

      tabela.style.width = "100%";
      tabela.style.borderCollapse = "collapse";
      tabela.style.textAlign = "left";
      tabela.style.background = "#fff";
      tabela.style.color = "#333";
      tabela.style.borderRadius = "8px";
      tabela.style.overflow = "hidden";
      tabela.style.boxShadow = "0 4px 6px rgba(0,0,0,0.05)";

      // Cabeçalho.
      const cabecalho = document.createElement("thead");

      const linhaCabecalho = document.createElement("tr");

      linhaCabecalho.style.backgroundColor = "#f4f4f4";

      linhaCabecalho.style.fontWeight = "bold";

      linhaCabecalho.appendChild(criarCelula("Nome", "th"));

      linhaCabecalho.appendChild(criarCelula("Telefone", "th"));

      linhaCabecalho.appendChild(criarCelula("Confirmou?", "th"));

      cabecalho.appendChild(linhaCabecalho);

      // Corpo da tabela.
      const corpo = document.createElement("tbody");

      data.forEach((item) => {
        const linha = document.createElement("tr");

        linha.appendChild(criarCelula(item.nome));

        linha.appendChild(criarCelula(item.telefone));

        const celulaPresenca = criarCelula(item.presenca);

        celulaPresenca.style.fontWeight = "bold";

        celulaPresenca.style.color = item.presenca === "Sim" ? "green" : "red";

        linha.appendChild(celulaPresenca);

        corpo.appendChild(linha);
      });

      tabela.appendChild(cabecalho);

      tabela.appendChild(corpo);

      containerTabela.appendChild(tabela);

      // Total de registros.
      const total = document.createElement("p");

      total.textContent = `Total de registros: ${data.length}`;

      total.style.marginTop = "10px";
      total.style.fontWeight = "bold";
      total.style.color = "#fff";

      containerTabela.appendChild(total);

      listaConvidados.appendChild(containerTabela);
    } catch (erro) {
      console.error("Erro ao carregar convidados:", erro);

      listaConvidados.replaceChildren();

      const mensagemErro = document.createElement("p");

      mensagemErro.textContent = "Erro ao carregar a lista: " + erro.message;

      listaConvidados.appendChild(mensagemErro);
    }
  }

  // Botão de acesso à lista.
  botaoLista.addEventListener("click", async function () {
    // Se a lista estiver aberta, fecha e encerra a sessão.
    if (listaConvidados.style.display === "block") {
      listaConvidados.style.display = "none";

      botaoLista.textContent = "Mostrar convidados";

      const { error } = await supabaseClient.auth.signOut();

      if (error) {
        console.error("Erro ao encerrar sessão:", error);
      }

      return;
    }

    botaoLista.disabled = true;

    try {
      // Verifica se já existe uma sessão autenticada.
      const { data: sessao, error: erroSessao } =
        await supabaseClient.auth.getSession();

      if (erroSessao) {
        throw erroSessao;
      }

      let usuarioAutenticado = sessao.session;

      // Se não houver sessão, solicita as credenciais.
      if (!usuarioAutenticado) {
        const email = prompt("Digite o e-mail de administrador:");

        if (!email) {
          return;
        }

        const senha = prompt("Digite a senha de administrador:");

        if (!senha) {
          return;
        }

        // Autenticação real pelo Supabase.
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email: email.trim(),
          password: senha,
        });

        if (error) {
          throw error;
        }

        usuarioAutenticado = data.session;
      }

      if (!usuarioAutenticado) {
        throw new Error("Não foi possível autenticar o administrador.");
      }

      // Abre a área administrativa.
      listaConvidados.style.display = "block";

      botaoLista.textContent = "Ocultar convidados";

      await carregarConvidados();
    } catch (erro) {
      console.error("Erro na autenticação administrativa:", erro);

      alert("Não foi possível acessar a área administrativa: " + erro.message);

      listaConvidados.style.display = "none";

      botaoLista.textContent = "Mostrar convidados";

      await supabaseClient.auth.signOut();
    } finally {
      botaoLista.disabled = false;
    }
  });
}
