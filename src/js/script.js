const SUPABASE_URL = "https://dytkhrkgkirarxpwxdzc.supabase.co";
const SUPABASE_KEY = "sb_publishable_22dmyvK3djkUZ4CVwRgXGQ_YpTdZIiO";

// =========================================
// CONTAGEM REGRESSIVA
// =========================================
const dataCasamento = new Date("2026-12-19T09:00:00");
const inicioConteudo = document.querySelector(".inicio-conteudo");

if (inicioConteudo) {
  const contador = document.createElement("p");
  contador.classList.add("contador");
  inicioConteudo.appendChild(contador);

  const dias = Math.floor((dataCasamento - new Date()) / (1000 * 60 * 60 * 24));
  contador.textContent = dias > 0
    ? `Faltam ${dias} dias para o nosso casamento!`
    : "O nosso grande dia chegou!";
}

// =========================================
// CONFIRMAÇÃO DE PRESENÇA
// =========================================
const formulario = document.getElementById("form-presenca");
const mensagemForm = document.getElementById("mensagem-form");

if (formulario) {
  formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const telefone = document.getElementById("telefone").value.trim();
    const presenca = document.getElementById("confirmacao").value;

    if (!nome || !telefone || !presenca) {
      alert("Por favor, preencha todos os campos!");
      return;
    }

    mensagemForm.textContent = "Gravando sua confirmação...";

    try {
      if (!window.supabase) {
        throw new Error("A biblioteca do Supabase não carregou. Verifique sua internet.");
      }

      const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
      const { error } = await supabaseClient
        .from("convidados")
        .insert([{ nome: nome, telefone: telefone, presenca: presenca }]);

      if (error) {
        alert("Erro do Supabase: " + error.message);
        mensagemForm.textContent = "Erro: " + error.message;
        return;
      }

      const textoWhats = presenca === "Sim"
        ? `Olá, David e Luísa! ❤️ Estou confirmando minha presença no casamento de vocês! Estou super feliz e preparando tudo para esse dia tão especial. Nos vemos no dia 19 de dezembro de 2026! Com carinho, ${nome}.`
        : `Olá, David e Luísa! ❤️ Infelizmente não poderei comparecer ao casamento de vocês, mas agradeço imensamente o carinho e o convite. Desejamos toda a felicidade do mundo para essa nova fase! Com carinho, ${nome}.`;

      mensagemForm.textContent = "Sua confirmação foi registrada! Abrindo o WhatsApp... ❤️";
      formulario.reset();

      window.open(`https://wa.me{encodeURIComponent(textoWhats)}`, "_blank");

    } catch (erro) {
      alert("Erro: " + erro.message);
      mensagemForm.textContent = "Erro: " + erro.message;
    }
  });
}

// =========================================
// LISTA DE CONVIDADOS (PAINEL ADMIN)
// =========================================
const botaoLista = document.getElementById("mostrar-lista");
const listaConvidados = document.getElementById("lista-convidados");

if (botaoLista && listaConvidados) {
  listaConvidados.style.display = "none";

  botaoLista.addEventListener("click", async function () {
    if (listaConvidados.style.display === "block") {
      listaConvidados.style.display = "none";
      botaoLista.textContent = "Mostrar convidados";
      return;
    }

    if (prompt("Digite a senha de administrador:") !== "Dl@19042207") {
      alert("Senha incorreta!");
      return;
    }

    listaConvidados.style.display = "block";
    botaoLista.textContent = "Ocultar convidados";
    listaConvidados.innerHTML = "<p>Carregando lista...</p>";

    try {
      const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
      const { data, error } = await supabaseClient
        .from("convidados")
        .select("nome, telefone, presenca")
        .order("nome", { ascending: true });

      if (error) throw error;

      if (!data || data.length === 0) {
        listaConvidados.innerHTML = "<p>Nenhum convidado registrado ainda.</p>";
        return;
      }

      const linhas = data.map(item => `
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 10px 15px;">${item.nome}</td>
          <td style="padding: 10px 15px;">${item.telefone}</td>
          <td style="padding: 10px 15px; color: ${item.presenca === "Sim" ? "green" : "red"}; font-weight: bold;">${item.presenca}</td>
        </tr>
      `).join("");

      listaConvidados.innerHTML = `
        <div style="margin-top: 15px; overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; text-align: left; background: #fff; color: #333; border-radius: 8px; overflow: hidden;">
            <thead>
              <tr style="background-color: #f4f4f4;">
                <th style="padding: 12px 15px;">Nome</th>
                <th style="padding: 12px 15px;">Telefone</th>
                <th style="padding: 12px 15px;">Confirmou?</th>
              </tr>
            </thead>
            <tbody>${linhas}</tbody>
          </table>
          <p style="margin-top: 10px; font-weight: bold;">Total de registros: ${data.length}</p>
        </div>
      `;
    } catch (erro) {
      alert("Erro ao carregar lista: " + erro.message);
      listaConvidados.innerHTML = "<p>Erro: " + erro.message + "</p>";
    }
  });
}
