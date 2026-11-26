import { camposEndereco, layout } from './layout';

// Páginas das áreas logadas. O HTML é só a casca: os dados vêm da API com o token do usuário,
// e cada endpoint confere o perfil no servidor (AuthGuard), então esconder a tela não é a única proteção.

const carregando = `
  <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
`;

const scriptAcesso = `
  const precisaLogin =
    '<div class="text-center py-5">' +
      '<i class="bi bi-person-lock display-4 text-secondary"></i>' +
      '<p class="mt-3 text-secondary">Entre na sua conta para continuar.</p>' +
      '<button class="btn btn-primary" onclick="HotelPet.abrirLogin()">Entrar</button>' +
    '</div>';

  const semPermissao =
    '<div class="text-center py-5">' +
      '<i class="bi bi-shield-x display-4 text-secondary"></i>' +
      '<p class="mt-3 text-secondary">Você não tem permissão para acessar esta área.</p>' +
      '<a href="/" class="btn btn-primary">Voltar para a loja</a>' +
    '</div>';

  function verificarAcesso(container, papeis) {
    const usuario = HotelPet.usuario();
    if (!usuario) {
      container.innerHTML = precisaLogin;
      return null;
    }
    if (papeis && !papeis.includes(usuario.papel)) {
      container.innerHTML = semPermissao;
      return null;
    }
    return usuario;
  }

  function erroHtml(e) {
    return '<div class="alert alert-danger">' + HotelPet.esc(e.message) + '</div>';
  }
`;

// ---------------------------------------------------------------- Meus pets

export function paginaMeusPets(): string {
  return layout({
    titulo: 'Meus pets | HotelPet',
    conteudo: `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 class="fw-bold mb-0">Meus pets</h2>
          <div class="text-muted small">Raças validadas pela <a href="https://dog.ceo/dog-api/" target="_blank" rel="noopener">Dog CEO API</a></div>
        </div>
        <button id="btn-novo-pet" class="btn btn-primary d-none" onclick="abrirFormPet()"><i class="bi bi-plus-lg"></i> Cadastrar cachorro</button>
      </div>
      <div id="pets">${carregando}</div>

      <div class="modal fade" id="petModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
          <form class="modal-content" id="form-pet" novalidate>
            <div class="modal-header">
              <h5 class="modal-title" id="titulo-form-pet">Cadastrar cachorro</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
            </div>
            <div class="modal-body">
              <div class="row g-4">
                <div class="col-md-7 d-grid gap-3 align-content-start">
                  <div>
                    <label class="form-label small text-muted mb-1" for="pet-nome">Nome</label>
                    <input id="pet-nome" name="nome" class="form-control" maxlength="60" required />
                  </div>
                  <div>
                    <label class="form-label small text-muted mb-1" for="pet-raca-busca">Raça</label>
                    <div class="position-relative">
                      <input id="pet-raca-busca" class="form-control" autocomplete="off" placeholder="Carregando raças..." disabled
                        role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="pet-raca-sugestoes" />
                      <input type="hidden" name="raca" />
                      <ul id="pet-raca-sugestoes" class="list-group position-absolute w-100 shadow d-none" role="listbox"
                        style="z-index: 1060; max-height: 280px; overflow-y: auto;"></ul>
                      <div class="invalid-feedback">Escolha uma raça da lista de sugestões.</div>
                    </div>
                    <div class="form-text">Digite em português ou inglês: "golden", "buldogue", "salsicha", "vira-lata"...</div>
                  </div>
                  <div class="row g-2">
                    <div class="col-4">
                      <label class="form-label small text-muted mb-1" for="pet-sexo">Sexo</label>
                      <select id="pet-sexo" name="sexo" class="form-select">
                        <option value="macho">Macho</option>
                        <option value="femea">Fêmea</option>
                      </select>
                    </div>
                    <div class="col-4">
                      <label class="form-label small text-muted mb-1" for="pet-idade">Idade (anos)</label>
                      <input id="pet-idade" name="idade" type="number" min="0" max="30" class="form-control" required />
                    </div>
                    <div class="col-4">
                      <label class="form-label small text-muted mb-1" for="pet-peso">Peso (kg)</label>
                      <input id="pet-peso" name="peso" type="number" min="0.5" max="120" step="0.1" class="form-control" required />
                    </div>
                  </div>
                  <div class="small" id="aviso-peso"></div>
                  <div class="d-flex gap-4">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="pet-castrado" name="castrado" />
                      <label class="form-check-label" for="pet-castrado">Castrado</label>
                    </div>
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="pet-vacinado" name="vacinado" />
                      <label class="form-check-label" for="pet-vacinado">Vacinas em dia</label>
                    </div>
                  </div>
                  <div>
                    <label class="form-label small text-muted mb-1" for="pet-obs">Observações (alergias, remédios, comportamento)</label>
                    <textarea id="pet-obs" name="observacoes" class="form-control" rows="3" maxlength="1000"></textarea>
                  </div>
                </div>
                <div class="col-md-5">
                  <div class="card border-0 bg-light rounded-4 overflow-hidden">
                    <img id="pet-foto" class="pet-foto w-100 bg-secondary-subtle" alt="Foto da raça" />
                    <div class="card-body">
                      <button type="button" class="btn btn-sm btn-outline-secondary w-100 mb-3" id="btn-outra-foto" disabled>
                        <i class="bi bi-arrow-repeat"></i> Outra foto da raça
                      </button>
                      <div id="pet-ficha" class="small text-muted">Escolha uma raça para ver as características.</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <div class="text-danger small me-auto d-none" id="erro-pet"></div>
              <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancelar</button>
              <button type="submit" class="btn btn-primary" id="btn-salvar-pet">Salvar</button>
            </div>
          </form>
        </div>
      </div>
    `,
    script: `
      ${scriptAcesso}
      let racas = [];
      let pets = [];
      let editandoId = null;
      let fotoAtual = null;
      const modalPet = new bootstrap.Modal(document.getElementById('petModal'));
      const form = document.getElementById('form-pet');

      function buscarRaca(chave) {
        return racas.find((r) => r.chave === chave);
      }

      function fichaHtml(raca) {
        if (!raca) return '';
        if (!raca.temFicha) {
          return '<div class="fw-bold mb-1">' + HotelPet.esc(raca.nome) + '</div>' +
            '<div class="text-muted">Raça reconhecida pela Dog CEO, ainda sem ficha detalhada. Use as observações para contar como ele é.</div>';
        }
        return '<div class="fw-bold mb-2">' + HotelPet.esc(raca.nome) + '</div>' +
          '<div class="d-flex flex-wrap gap-1 mb-2">' +
            raca.temperamento.map((t) => '<span class="badge text-bg-primary">' + HotelPet.esc(t) + '</span>').join('') +
          '</div>' +
          '<dl class="row mb-2 small">' +
            '<dt class="col-6 fw-normal text-muted">Porte</dt><dd class="col-6 mb-1">' + raca.porte + '</dd>' +
            '<dt class="col-6 fw-normal text-muted">Peso típico</dt><dd class="col-6 mb-1">' + raca.peso + '</dd>' +
            '<dt class="col-6 fw-normal text-muted">Expectativa de vida</dt><dd class="col-6 mb-1">' + raca.expectativaVida + '</dd>' +
            '<dt class="col-6 fw-normal text-muted">Energia</dt><dd class="col-6 mb-1">' + raca.energia + '</dd>' +
          '</dl>' +
          '<div class="text-muted"><i class="bi bi-info-circle"></i> ' + HotelPet.esc(raca.cuidados) + '</div>';
      }

      // Compara o peso informado com a faixa típica da raça (só alerta, não bloqueia)
      function validarPeso() {
        const aviso = document.getElementById('aviso-peso');
        const raca = buscarRaca(form.raca.value);
        const peso = Number(form.peso.value);
        aviso.innerHTML = '';
        if (!raca || !raca.temFicha || !peso) return;

        const faixa = raca.peso.match(/([0-9]+(?:,[0-9]+)?) a ([0-9]+(?:,[0-9]+)?) kg/);
        if (!faixa) return;
        const min = Number(faixa[1].replace(',', '.'));
        const max = Number(faixa[2].replace(',', '.'));
        if (peso < min * 0.7 || peso > max * 1.3) {
          aviso.innerHTML = '<span class="text-warning-emphasis"><i class="bi bi-exclamation-triangle"></i> ' +
            'O peso típico de um ' + HotelPet.esc(raca.nome) + ' adulto é ' + raca.peso + '. Confira se está correto.</span>';
        }
      }

      async function carregarFotoRaca(chave) {
        const img = document.getElementById('pet-foto');
        const botao = document.getElementById('btn-outra-foto');
        botao.disabled = true;
        try {
          const { url } = await HotelPet.api('/breeds/imagem?raca=' + encodeURIComponent(chave));
          fotoAtual = url;
          img.src = url || '';
        } catch {
          fotoAtual = null;
        } finally {
          botao.disabled = !chave;
        }
      }

      function aoTrocarRaca(buscarFoto = true) {
        const raca = buscarRaca(form.raca.value);
        document.getElementById('pet-ficha').innerHTML = raca
          ? fichaHtml(raca)
          : 'Escolha uma raça para ver as características.';
        validarPeso();
        if (raca && buscarFoto) carregarFotoRaca(raca.chave);
      }

      // ---- Busca de raça: o tutor digita e escolhe uma sugestão; a chave da Dog CEO vai no campo oculto
      const campoBusca = document.getElementById('pet-raca-busca');
      const listaSugestoes = document.getElementById('pet-raca-sugestoes');
      let sugestoes = [];
      let destaque = -1;

      // Sem acentos, minúsculo e sem hífen: "Buldogue Francês" e "buldogue frances" batem
      function normalizar(texto) {
        return String(texto || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().replace(/[-/()]/g, ' ');
      }

      function textoBusca(raca) {
        const extra = raca.chave === 'mix' ? ' vira lata viralata srd mestico' : '';
        return normalizar(raca.nome + ' ' + raca.chave + extra);
      }

      async function carregarRacas() {
        racas = (await HotelPet.api('/breeds')).map((r) => ({ ...r, busca: textoBusca(r) }));
        campoBusca.disabled = false;
        campoBusca.placeholder = 'Digite para buscar a raça';
      }

      function filtrarRacas(consulta) {
        const termos = normalizar(consulta).split(/\\s+/).filter(Boolean);
        if (termos.length === 0) {
          return racas.filter((r) => r.temFicha).slice(0, 12);
        }
        const inicio = termos.join(' ');
        return racas
          .filter((r) => termos.every((t) => r.busca.includes(t)))
          .sort((a, b) =>
            Number(normalizar(b.nome).startsWith(inicio)) - Number(normalizar(a.nome).startsWith(inicio)) ||
            Number(b.temFicha) - Number(a.temFicha) ||
            a.nome.localeCompare(b.nome, 'pt-BR')
          )
          .slice(0, 12);
      }

      function mostrarSugestoes() {
        sugestoes = filtrarRacas(campoBusca.value);
        destaque = sugestoes.length ? 0 : -1;
        listaSugestoes.innerHTML = sugestoes.length
          ? sugestoes.map((r, i) =>
              '<li class="list-group-item list-group-item-action d-flex justify-content-between align-items-center' + (i === destaque ? ' active' : '') + '"' +
                ' role="option" data-indice="' + i + '" style="cursor: pointer">' +
                '<span>' + HotelPet.esc(r.nome) + '</span>' +
                (r.temFicha ? '<span class="badge text-bg-light">ficha completa</span>' : '') +
              '</li>'
            ).join('')
          : '<li class="list-group-item text-muted small">Nenhuma raça encontrada. Se não souber, use "Sem raça definida".</li>';
        listaSugestoes.classList.remove('d-none');
        campoBusca.setAttribute('aria-expanded', 'true');
      }

      function esconderSugestoes() {
        listaSugestoes.classList.add('d-none');
        campoBusca.setAttribute('aria-expanded', 'false');
      }

      function destacar(indice) {
        if (!sugestoes.length) return;
        destaque = (indice + sugestoes.length) % sugestoes.length;
        listaSugestoes.querySelectorAll('[data-indice]').forEach((li) => {
          li.classList.toggle('active', Number(li.dataset.indice) === destaque);
        });
        const ativo = listaSugestoes.querySelector('.active');
        if (ativo) ativo.scrollIntoView({ block: 'nearest' });
      }

      function definirRaca(raca, buscarFoto = true) {
        form.raca.value = raca ? raca.chave : '';
        campoBusca.value = raca ? raca.nome : '';
        campoBusca.classList.remove('is-invalid');
        esconderSugestoes();
        aoTrocarRaca(buscarFoto);
      }

      campoBusca.addEventListener('focus', mostrarSugestoes);
      campoBusca.addEventListener('input', () => {
        // Digitar de novo desfaz a escolha até o tutor escolher outra sugestão
        if (form.raca.value) {
          form.raca.value = '';
          aoTrocarRaca(false);
        }
        mostrarSugestoes();
      });
      campoBusca.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); if (listaSugestoes.classList.contains('d-none')) mostrarSugestoes(); else destacar(destaque + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); destacar(destaque - 1); }
        else if (e.key === 'Enter' && !listaSugestoes.classList.contains('d-none')) {
          e.preventDefault();
          if (sugestoes[destaque]) definirRaca(sugestoes[destaque]);
        }
        else if (e.key === 'Escape') esconderSugestoes();
      });
      campoBusca.addEventListener('blur', () => {
        esconderSugestoes();
        if (form.raca.value || !campoBusca.value.trim()) return;
        // Se o texto digitado bate exatamente com uma raça (ou só sobrou uma opção), aceita
        const digitado = normalizar(campoBusca.value).trim();
        const exata = racas.find((r) => normalizar(r.nome).trim() === digitado);
        const restantes = filtrarRacas(campoBusca.value);
        const escolhida = exata || (restantes.length === 1 ? restantes[0] : null);
        if (escolhida) definirRaca(escolhida);
        else campoBusca.classList.add('is-invalid');
      });
      // mousedown (e não click) para escolher antes do blur esconder a lista
      listaSugestoes.addEventListener('mousedown', (e) => {
        const item = e.target.closest('[data-indice]');
        if (!item) return;
        e.preventDefault();
        definirRaca(sugestoes[Number(item.dataset.indice)]);
      });

      function abrirFormPet(id) {
        const pet = pets.find((p) => p.id === id);
        editandoId = pet ? pet.id : null;
        form.reset();
        document.getElementById('erro-pet').classList.add('d-none');
        document.getElementById('titulo-form-pet').textContent = pet ? 'Editar ' + pet.nome : 'Cadastrar cachorro';
        document.getElementById('pet-foto').removeAttribute('src');
        fotoAtual = null;

        form.raca.value = '';
        campoBusca.value = '';
        campoBusca.classList.remove('is-invalid');

        if (pet) {
          form.nome.value = pet.nome;
          const racaDoPet = buscarRaca(pet.raca);
          form.raca.value = pet.raca;
          campoBusca.value = racaDoPet ? racaDoPet.nome : pet.racaNome;
          form.sexo.value = pet.sexo;
          form.idade.value = pet.idade;
          form.peso.value = pet.peso;
          form.castrado.checked = pet.castrado;
          form.vacinado.checked = pet.vacinado;
          form.observacoes.value = pet.observacoes || '';
          fotoAtual = pet.fotoUrl;
          if (pet.fotoUrl) document.getElementById('pet-foto').src = pet.fotoUrl;
          document.getElementById('btn-outra-foto').disabled = false;
          aoTrocarRaca(!pet.fotoUrl);
        } else {
          aoTrocarRaca(false);
        }
        modalPet.show();
      }

      function cartaoPet(pet) {
        const ficha = pet.ficha;
        return '<div class="col-md-6 col-lg-4">' +
          '<div class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden">' +
            (pet.fotoUrl
              ? '<img src="' + HotelPet.esc(pet.fotoUrl) + '" class="pet-foto" alt="' + HotelPet.esc(pet.nome) + '" />'
              : '<div class="pet-foto bg-light d-flex align-items-center justify-content-center"><i class="bi bi-heart display-4 text-secondary"></i></div>') +
            '<div class="card-body d-flex flex-column">' +
              '<div class="d-flex justify-content-between align-items-start">' +
                '<div>' +
                  '<h5 class="mb-0">' + HotelPet.esc(pet.nome) + '</h5>' +
                  '<div class="small text-muted">' + HotelPet.esc(pet.racaNome) + '</div>' +
                '</div>' +
                (ficha && ficha.porte ? '<span class="badge text-bg-light">Porte ' + ficha.porte + '</span>' : '') +
              '</div>' +
              '<div class="small my-2">' +
                (pet.sexo === 'femea' ? 'Fêmea' : 'Macho') + ' · ' + pet.idade + (pet.idade === 1 ? ' ano' : ' anos') + ' · ' +
                String(pet.peso).replace('.', ',') + ' kg' +
              '</div>' +
              '<div class="d-flex flex-wrap gap-1 mb-2">' +
                '<span class="badge ' + (pet.vacinado ? 'text-bg-success' : 'text-bg-warning') + '">' + (pet.vacinado ? 'Vacinado' : 'Vacinas pendentes') + '</span>' +
                (pet.castrado ? '<span class="badge text-bg-info">Castrado</span>' : '') +
                (ficha && ficha.temperamento ? ficha.temperamento.map((t) => '<span class="badge text-bg-light">' + HotelPet.esc(t) + '</span>').join('') : '') +
              '</div>' +
              (ficha && ficha.cuidados ? '<div class="small text-muted mb-2"><i class="bi bi-info-circle"></i> ' + HotelPet.esc(ficha.cuidados) + '</div>' : '') +
              (pet.observacoes ? '<div class="small texto-livre border-start ps-2 mb-2">' + HotelPet.esc(pet.observacoes) + '</div>' : '') +
              '<div class="mt-auto d-flex gap-2">' +
                '<button class="btn btn-sm btn-outline-primary" onclick="abrirFormPet(' + pet.id + ')"><i class="bi bi-pencil"></i> Editar</button>' +
                '<button class="btn btn-sm btn-outline-danger" onclick="removerPet(' + pet.id + ')"><i class="bi bi-trash"></i> Remover</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      }

      async function carregarPets() {
        const container = document.getElementById('pets');
        const usuario = verificarAcesso(container);
        if (!usuario) return;
        document.getElementById('btn-novo-pet').classList.remove('d-none');

        try {
          if (racas.length === 0) await carregarRacas();
          pets = await HotelPet.api('/pets');
        } catch (e) {
          container.innerHTML = erroHtml(e);
          return;
        }

        container.innerHTML = pets.length === 0
          ? '<div class="text-center py-5">' +
              '<i class="bi bi-heart display-4 text-secondary"></i>' +
              '<p class="mt-3 text-secondary">Você ainda não cadastrou nenhum cachorro.</p>' +
              '<button class="btn btn-primary" onclick="abrirFormPet()">Cadastrar meu primeiro pet</button>' +
            '</div>'
          : '<div class="row g-4">' + pets.map(cartaoPet).join('') + '</div>';
      }

      async function removerPet(id) {
        const pet = pets.find((p) => p.id === id);
        if (!confirm('Remover ' + pet.nome + '?')) return;
        try {
          await HotelPet.api('/pets/' + id, { method: 'DELETE' });
          HotelPet.aviso(pet.nome + ' foi removido');
          carregarPets();
        } catch (e) {
          HotelPet.aviso(e.message, 'danger');
        }
      }

      form.peso.addEventListener('input', validarPeso);
      document.getElementById('btn-outra-foto').addEventListener('click', () => carregarFotoRaca(form.raca.value));

      form.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        const erro = document.getElementById('erro-pet');
        erro.classList.add('d-none');

        // Campo oculto não entra no checkValidity, por isso a raça é conferida à parte
        if (!form.raca.value) {
          campoBusca.classList.add('is-invalid');
          erro.textContent = 'Escolha a raça na lista de sugestões.';
          erro.classList.remove('d-none');
          campoBusca.focus();
          return;
        }

        if (!form.checkValidity()) {
          erro.textContent = 'Preencha nome, idade e peso.';
          erro.classList.remove('d-none');
          return;
        }

        const dados = {
          nome: form.nome.value.trim(),
          raca: form.raca.value,
          sexo: form.sexo.value,
          idade: Number(form.idade.value),
          peso: Math.round(Number(form.peso.value) * 100) / 100,
          castrado: form.castrado.checked,
          vacinado: form.vacinado.checked,
          observacoes: form.observacoes.value.trim() || undefined,
          fotoUrl: fotoAtual || undefined,
        };

        const botao = document.getElementById('btn-salvar-pet');
        botao.disabled = true;
        try {
          await HotelPet.api(editandoId ? '/pets/' + editandoId : '/pets', {
            method: editandoId ? 'PATCH' : 'POST',
            body: JSON.stringify(dados),
          });
          modalPet.hide();
          HotelPet.aviso(editandoId ? 'Dados atualizados!' : dados.nome + ' foi cadastrado!');
          carregarPets();
        } catch (e) {
          erro.textContent = e.message;
          erro.classList.remove('d-none');
        } finally {
          botao.disabled = false;
        }
      });

      document.addEventListener('hotelpet:login', carregarPets);
      carregarPets();
    `,
  });
}

// ---------------------------------------------------------------- Painel do dono de hotel

export function paginaPainel(): string {
  return layout({
    titulo: 'Meus hotéis | HotelPet',
    conteudo: `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 class="fw-bold mb-0" id="titulo-painel">Meus hotéis</h2>
          <div class="text-muted small">Cadastre seus locais, fotos, descrição e localização no mapa</div>
        </div>
        <a href="/painel/hotel/novo" id="btn-novo-hotel" class="btn btn-primary d-none"><i class="bi bi-plus-lg"></i> Cadastrar hotel</a>
      </div>
      <div id="painel">${carregando}</div>
    `,
    script: `
      ${scriptAcesso}
      let hoteis = [];

      function cartaoHotel(hotel, ehAdmin) {
        const capa = hotel.fotos.length ? hotel.fotos[0].url : null;
        return '<div class="col-md-6 col-lg-4">' +
          '<div class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden">' +
            (capa
              ? '<img src="' + HotelPet.esc(capa) + '" class="foto-thumb" alt="" />'
              : '<div class="foto-thumb bg-light d-flex flex-column align-items-center justify-content-center text-secondary"><i class="bi bi-image display-5"></i><span class="small">Sem fotos</span></div>') +
            '<div class="card-body d-flex flex-column">' +
              '<div class="d-flex justify-content-between align-items-start gap-2">' +
                '<h5 class="mb-1">' + HotelPet.esc(hotel.nome) + '</h5>' +
                (hotel.ativo
                  ? '<span class="badge text-bg-success">Publicado</span>'
                  : '<span class="badge text-bg-secondary">Oculto</span>') +
              '</div>' +
              '<div class="small text-muted mb-1"><i class="bi bi-geo-alt"></i> ' + HotelPet.esc(hotel.endereco) + '</div>' +
              (ehAdmin && hotel.dono ? '<div class="small text-muted mb-1"><i class="bi bi-person"></i> ' + HotelPet.esc(hotel.dono.nome + ' ' + hotel.dono.sobrenome) + '</div>' : '') +
              '<div class="small mb-3">' + HotelPet.dinheiro(hotel.preco) + ' / diária · ' + hotel.fotos.length + ' foto(s)' +
                (hotel.latitude === null ? ' · <span class="text-warning-emphasis">sem mapa</span>' : '') +
              '</div>' +
              '<div class="mt-auto d-flex flex-wrap gap-2">' +
                '<a class="btn btn-sm btn-primary" href="/painel/hotel/' + hotel.id + '"><i class="bi bi-pencil"></i> Editar</a>' +
                '<a class="btn btn-sm btn-outline-secondary" href="/hotel/' + hotel.id + '" target="_blank"><i class="bi bi-box-arrow-up-right"></i> Ver página</a>' +
                '<button class="btn btn-sm btn-outline-secondary" onclick="alternarAtivo(' + hotel.id + ')">' + (hotel.ativo ? 'Ocultar' : 'Publicar') + '</button>' +
                '<button class="btn btn-sm btn-outline-danger" onclick="removerHotel(' + hotel.id + ')"><i class="bi bi-trash"></i></button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      }

      function tabelaReservas(reservas) {
        if (reservas.length === 0) {
          return '<p class="text-secondary">Nenhuma reserva ainda.</p>';
        }
        return '<div class="table-responsive"><table class="table align-middle bg-white rounded-4 overflow-hidden shadow-sm">' +
          '<thead><tr><th>Pedido</th><th>Hotel</th><th>Tutor</th><th>Período</th><th class="text-end">Valor</th></tr></thead><tbody>' +
          reservas.map((r) =>
            '<tr>' +
              '<td>#' + r.order.id + '<div class="small text-muted">' + HotelPet.data(r.order.criadoEm) + '</div></td>' +
              '<td>' + HotelPet.esc(r.nomeHotel) + '</td>' +
              '<td>' + HotelPet.esc(r.order.user.nome + ' ' + r.order.user.sobrenome) + '<div class="small text-muted">' + HotelPet.esc(r.order.user.email) + '</div></td>' +
              '<td>' + (r.dataEntrada ? HotelPet.periodo(r.dataEntrada, r.diarias) : '—') + '<div class="small text-muted">' + r.diarias + ' diária(s)</div></td>' +
              '<td class="text-end">' + HotelPet.dinheiro(r.subtotal) + '</td>' +
            '</tr>'
          ).join('') +
          '</tbody></table></div>';
      }

      async function carregarPainel() {
        const container = document.getElementById('painel');
        const usuario = verificarAcesso(container, ['DONO_HOTEL', 'ADMIN']);
        if (!usuario) return;
        const ehAdmin = usuario.papel === 'ADMIN';
        document.getElementById('btn-novo-hotel').classList.remove('d-none');
        if (ehAdmin) document.getElementById('titulo-painel').textContent = 'Todos os hotéis';

        try {
          const [lista, reservas] = await Promise.all([
            HotelPet.api('/hotels/gerenciar'),
            HotelPet.api('/hotels/reservas'),
          ]);
          hoteis = lista;

          container.innerHTML =
            (hoteis.length === 0
              ? '<div class="text-center py-5 bg-white rounded-4 shadow-sm mb-4">' +
                  '<i class="bi bi-building-add display-4 text-secondary"></i>' +
                  '<p class="mt-3 text-secondary">Você ainda não cadastrou nenhum hotel.</p>' +
                  '<a href="/painel/hotel/novo" class="btn btn-primary">Cadastrar meu primeiro hotel</a>' +
                '</div>'
              : '<div class="row g-4 mb-5">' + hoteis.map((h) => cartaoHotel(h, ehAdmin)).join('') + '</div>') +
            '<h4 class="fw-bold mb-3">Reservas recebidas</h4>' + tabelaReservas(reservas);
        } catch (e) {
          container.innerHTML = erroHtml(e);
        }
      }

      async function alternarAtivo(id) {
        const hotel = hoteis.find((h) => h.id === id);
        try {
          await HotelPet.api('/hotels/' + id, { method: 'PATCH', body: JSON.stringify({ ativo: !hotel.ativo }) });
          HotelPet.aviso(hotel.ativo ? 'Hotel ocultado da loja' : 'Hotel publicado na loja');
          carregarPainel();
        } catch (e) {
          HotelPet.aviso(e.message, 'danger');
        }
      }

      async function removerHotel(id) {
        const hotel = hoteis.find((h) => h.id === id);
        if (!confirm('Excluir o hotel "' + hotel.nome + '"? Fotos e itens de carrinho dele também serão removidos.')) return;
        try {
          await HotelPet.api('/hotels/' + id, { method: 'DELETE' });
          HotelPet.aviso('Hotel excluído');
          carregarPainel();
        } catch (e) {
          HotelPet.aviso(e.message, 'danger');
        }
      }

      document.addEventListener('hotelpet:login', carregarPainel);
      carregarPainel();
    `,
  });
}

// ---------------------------------------------------------------- Formulário de hotel (criar/editar)

const SERVICOS_PADRAO = [
  'Área de lazer',
  'Monitoramento 24h',
  'Câmeras ao vivo',
  'Passeios diários',
  'Banho e tosa',
  'Veterinário de plantão',
  'Adestramento',
  'Piscina para cães',
  'Ar-condicionado',
  'Alimentação natural',
  'Táxi pet',
  'Aceita gatos',
];

export function paginaFormHotel(hotelId: number | null): string {
  const servicos = SERVICOS_PADRAO.map(
    (servico, i) => `
      <div class="col-sm-6 col-lg-4">
        <div class="form-check">
          <input class="form-check-input" type="checkbox" name="servico" value="${servico}" id="servico-${i}" />
          <label class="form-check-label" for="servico-${i}">${servico}</label>
        </div>
      </div>`,
  ).join('');

  return layout({
    titulo: `${hotelId ? 'Editar hotel' : 'Cadastrar hotel'} | HotelPet`,
    mapa: true,
    conteudo: `
      <nav class="mb-3 small"><a href="/painel">← Voltar para meus hotéis</a></nav>
      <div id="tela">${carregando}</div>

      <template id="tpl-form">
        <form id="form-hotel" novalidate>
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
            <h2 class="fw-bold mb-0">${hotelId ? 'Editar hotel' : 'Cadastrar hotel'}</h2>
            <div class="form-check form-switch fs-5">
              <input class="form-check-input" type="checkbox" id="hotel-ativo" name="ativo" checked />
              <label class="form-check-label fs-6" for="hotel-ativo">Publicado na loja</label>
            </div>
          </div>

          <div class="row g-4">
            <div class="col-lg-7 d-grid gap-4 align-content-start">
              <div class="card border-0 shadow-sm rounded-4"><div class="card-body d-grid gap-3">
                <h5 class="fw-bold mb-0"><i class="bi bi-info-circle"></i> Informações do local</h5>
                <div>
                  <label class="form-label small text-muted mb-1" for="hotel-nome">Nome do hotel</label>
                  <input id="hotel-nome" name="nome" class="form-control" maxlength="120" required />
                </div>
                <div class="row g-2">
                  <div class="col-sm-4">
                    <label class="form-label small text-muted mb-1" for="hotel-preco">Diária (R$)</label>
                    <input id="hotel-preco" name="preco" type="number" min="1" step="0.01" class="form-control" required />
                  </div>
                  <div class="col-sm-4">
                    <label class="form-label small text-muted mb-1" for="hotel-estrelas">Classificação</label>
                    <select id="hotel-estrelas" name="estrelas" class="form-select">
                      <option value="5">★★★★★</option><option value="4">★★★★☆</option><option value="3">★★★☆☆</option>
                      <option value="2">★★☆☆☆</option><option value="1">★☆☆☆☆</option>
                    </select>
                  </div>
                  <div class="col-sm-4">
                    <label class="form-label small text-muted mb-1" for="hotel-telefone">Telefone / WhatsApp</label>
                    <input id="hotel-telefone" name="telefone" class="form-control" maxlength="20" placeholder="(11) 99999-9999" />
                  </div>
                </div>
                <div>
                  <label class="form-label small text-muted mb-1" for="hotel-descricao">Descrição</label>
                  <textarea id="hotel-descricao" name="descricao" class="form-control" rows="6" minlength="10" maxlength="5000" required
                    placeholder="Conte como é o espaço, a rotina dos pets, horários de check-in/check-out, regras..."></textarea>
                </div>
                <div id="campo-dono" class="d-none">
                  <label class="form-label small text-muted mb-1" for="hotel-dono">Dono do hotel (somente ADM)</label>
                  <select id="hotel-dono" name="donoId" class="form-select"></select>
                </div>
              </div></div>

              <div class="card border-0 shadow-sm rounded-4"><div class="card-body">
                <h5 class="fw-bold mb-3"><i class="bi bi-stars"></i> Serviços e comodidades</h5>
                <div class="row g-2" id="lista-servicos">${servicos}</div>
                <div class="input-group input-group-sm mt-3">
                  <input id="novo-servico" class="form-control" maxlength="60" placeholder="Outro serviço (ex.: Hidroterapia)" />
                  <button class="btn btn-outline-primary" type="button" id="btn-add-servico">Adicionar</button>
                </div>
              </div></div>

              <div class="card border-0 shadow-sm rounded-4"><div class="card-body">
                <h5 class="fw-bold mb-1"><i class="bi bi-images"></i> Fotos</h5>
                <p class="small text-muted">A primeira foto é a capa. JPG, PNG ou WEBP; as imagens são reduzidas automaticamente.</p>
                <div class="row g-2 mb-3" id="grade-fotos"></div>
                <label class="btn btn-outline-primary w-100 mb-2">
                  <i class="bi bi-upload"></i> Enviar fotos do computador
                  <input type="file" id="arquivos-foto" accept="image/jpeg,image/png,image/webp" multiple hidden />
                </label>
                <div class="input-group input-group-sm">
                  <input id="url-foto" type="url" class="form-control" placeholder="ou cole o link de uma imagem (https://...)" />
                  <button class="btn btn-outline-secondary" type="button" id="btn-url-foto">Adicionar link</button>
                </div>
              </div></div>
            </div>

            <div class="col-lg-5 d-grid gap-4 align-content-start">
              <div class="card border-0 shadow-sm rounded-4"><div class="card-body d-grid gap-3">
                <h5 class="fw-bold mb-0"><i class="bi bi-geo-alt"></i> Endereço e mapa</h5>
                ${camposEndereco(true)}
                <button class="btn btn-sm btn-outline-primary" type="button" id="btn-localizar"><i class="bi bi-crosshair"></i> Localizar endereço no mapa</button>
                <div id="mapa-hotel" class="mapa"></div>
                <div class="small text-muted" id="status-mapa">Digite o CEP para localizar. Você pode arrastar o marcador ou clicar no mapa para ajustar.</div>
              </div></div>

              <div class="card border-0 shadow-sm rounded-4 position-sticky" style="top: 80px"><div class="card-body">
                <div class="text-danger small mb-2 d-none" id="erro-hotel"></div>
                <button type="submit" class="btn btn-success w-100" id="btn-salvar-hotel"><i class="bi bi-check-lg"></i> Salvar hotel</button>
                <a href="/painel" class="btn btn-outline-secondary w-100 mt-2">Cancelar</a>
              </div></div>
            </div>
          </div>
        </form>
      </template>
    `,
    script: `
      ${scriptAcesso}
      const HOTEL_ID = ${hotelId ?? 'null'};
      let hotel = null;
      let fotosPendentes = [];
      let mapa = null;
      let marcador = null;
      let coordenadas = null;

      // ---- Mapa (Leaflet + OpenStreetMap)
      function iniciarMapa() {
        mapa = L.map('mapa-hotel').setView([-14.235, -51.925], 4);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap',
        }).addTo(mapa);
        mapa.on('click', (e) => posicionar(e.latlng.lat, e.latlng.lng, false, 'Posição ajustada manualmente.'));
      }

      function posicionar(lat, lng, centralizar = true, mensagem) {
        coordenadas = { latitude: lat, longitude: lng };
        if (!marcador) {
          marcador = L.marker([lat, lng], { draggable: true }).addTo(mapa);
          marcador.on('dragend', () => {
            const p = marcador.getLatLng();
            coordenadas = { latitude: p.lat, longitude: p.lng };
            document.getElementById('status-mapa').textContent = 'Posição ajustada manualmente.';
          });
        } else {
          marcador.setLatLng([lat, lng]);
        }
        if (centralizar) mapa.setView([lat, lng], 16);
        if (mensagem) document.getElementById('status-mapa').textContent = mensagem;
      }

      async function localizar() {
        const form = document.getElementById('form-hotel');
        const status = document.getElementById('status-mapa');
        const rua = [form.logradouro.value, form.numero.value].filter(Boolean).join(', ');
        const cidade = [form.cidade.value, form.uf.value].filter(Boolean).join(' - ');
        const tentativas = [[rua, form.bairro.value, cidade], [rua, cidade], [cidade]]
          .map((partes) => partes.filter(Boolean).join(', '))
          .filter(Boolean);

        if (tentativas.length === 0) {
          status.textContent = 'Preencha o endereço primeiro.';
          return;
        }

        status.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Localizando...';
        for (const consulta of tentativas) {
          try {
            const r = await HotelPet.api('/geo/buscar?q=' + encodeURIComponent(consulta));
            if (r.latitude !== null) {
              posicionar(r.latitude, r.longitude, true, 'Local encontrado. Arraste o marcador se precisar ajustar.');
              return;
            }
          } catch {}
        }
        status.textContent = 'Não encontramos o endereço. Clique no mapa para marcar o local.';
      }

      // ---- Fotos
      function preparar(arquivo) {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            const escala = Math.min(1, 1600 / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * escala);
            canvas.height = Math.round(img.height * escala);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(img.src);
            resolve(canvas.toDataURL('image/jpeg', 0.85));
          };
          img.onerror = () => reject(new Error('Não foi possível ler a imagem ' + arquivo.name));
          img.src = URL.createObjectURL(arquivo);
        });
      }

      function renderizarFotos() {
        const grade = document.getElementById('grade-fotos');
        const salvas = hotel ? hotel.fotos : [];
        const itens = salvas.map((f, i) => ({ url: f.url, id: f.id, capa: i === 0 }))
          .concat(fotosPendentes.map((f, i) => ({ url: f.preview, pendente: i, capa: salvas.length === 0 && i === 0 })));

        if (itens.length === 0) {
          grade.innerHTML = '<div class="col-12 text-center text-secondary small py-3 border rounded-3">Nenhuma foto ainda</div>';
          return;
        }

        grade.innerHTML = itens.map((f) =>
          '<div class="col-6 col-md-4">' +
            '<div class="position-relative">' +
              '<img src="' + HotelPet.esc(f.url) + '" class="foto-thumb rounded-3" alt="" />' +
              (f.capa ? '<span class="badge text-bg-primary position-absolute top-0 start-0 m-1">Capa</span>' : '') +
              (f.pendente !== undefined ? '<span class="badge text-bg-warning position-absolute top-0 end-0 m-1">Envia ao salvar</span>' : '') +
              '<div class="d-flex gap-1 mt-1">' +
                (f.id && !f.capa ? '<button type="button" class="btn btn-sm btn-outline-primary flex-fill" onclick="definirCapa(' + f.id + ')">Capa</button>' : '') +
                (f.id
                  ? '<button type="button" class="btn btn-sm btn-outline-danger flex-fill" onclick="removerFoto(' + f.id + ')"><i class="bi bi-trash"></i></button>'
                  : '<button type="button" class="btn btn-sm btn-outline-danger flex-fill" onclick="removerPendente(' + f.pendente + ')"><i class="bi bi-trash"></i></button>') +
              '</div>' +
            '</div>' +
          '</div>'
        ).join('');
      }

      async function enviarFoto(corpo) {
        const foto = await HotelPet.api('/hotels/' + hotel.id + '/fotos', { method: 'POST', body: JSON.stringify(corpo) });
        hotel.fotos.push(foto);
      }

      async function adicionarArquivos(arquivos) {
        for (const arquivo of arquivos) {
          try {
            const dados = await preparar(arquivo);
            if (hotel) {
              await enviarFoto({ dados, mimeType: 'image/jpeg' });
            } else {
              fotosPendentes.push({ preview: dados, corpo: { dados, mimeType: 'image/jpeg' } });
            }
          } catch (e) {
            HotelPet.aviso(e.message, 'danger');
          }
          renderizarFotos();
        }
        if (hotel) HotelPet.aviso('Fotos enviadas!');
      }

      async function adicionarUrl() {
        const campo = document.getElementById('url-foto');
        const url = campo.value.trim();
        if (!/^https:[/][/]/.test(url)) {
          HotelPet.aviso('Informe um link que comece com https://', 'danger');
          return;
        }
        try {
          if (hotel) await enviarFoto({ url });
          else fotosPendentes.push({ preview: url, corpo: { url } });
          campo.value = '';
          renderizarFotos();
        } catch (e) {
          HotelPet.aviso(e.message, 'danger');
        }
      }

      async function definirCapa(fotoId) {
        try {
          hotel = await HotelPet.api('/hotels/' + hotel.id + '/fotos/' + fotoId + '/capa', { method: 'POST' });
          renderizarFotos();
        } catch (e) {
          HotelPet.aviso(e.message, 'danger');
        }
      }

      async function removerFoto(fotoId) {
        if (!confirm('Remover esta foto?')) return;
        try {
          await HotelPet.api('/hotels/' + hotel.id + '/fotos/' + fotoId, { method: 'DELETE' });
          hotel.fotos = hotel.fotos.filter((f) => f.id !== fotoId);
          renderizarFotos();
        } catch (e) {
          HotelPet.aviso(e.message, 'danger');
        }
      }

      function removerPendente(indice) {
        fotosPendentes.splice(indice, 1);
        renderizarFotos();
      }

      // ---- Serviços
      function adicionarServicoNaLista(nome, marcado) {
        const lista = document.getElementById('lista-servicos');
        const existente = [...lista.querySelectorAll('[name=servico]')].find((c) => c.value.toLowerCase() === nome.toLowerCase());
        if (existente) {
          existente.checked = existente.checked || marcado;
          return;
        }
        const id = 'servico-extra-' + lista.children.length;
        const col = document.createElement('div');
        col.className = 'col-sm-6 col-lg-4';
        col.innerHTML = '<div class="form-check"><input class="form-check-input" type="checkbox" name="servico" id="' + id + '" />' +
          '<label class="form-check-label" for="' + id + '"></label></div>';
        col.querySelector('input').value = nome;
        col.querySelector('input').checked = marcado;
        col.querySelector('label').textContent = nome;
        lista.appendChild(col);
      }

      // ---- Formulário
      function preencher(form) {
        for (const campo of ['nome', 'descricao', 'telefone', 'cep', 'logradouro', 'numero', 'complemento', 'bairro', 'cidade', 'uf']) {
          form[campo].value = hotel[campo] || '';
        }
        form.preco.value = hotel.preco;
        form.estrelas.value = hotel.estrelas;
        form.ativo.checked = hotel.ativo;
        hotel.servicos.forEach((s) => adicionarServicoNaLista(s, true));
        if (hotel.latitude !== null && hotel.longitude !== null) {
          posicionar(hotel.latitude, hotel.longitude, true, 'Arraste o marcador para ajustar a posição.');
        }
      }

      function lerFormulario(form) {
        const dados = {
          nome: form.nome.value.trim(),
          descricao: form.descricao.value.trim(),
          preco: Math.round(Number(form.preco.value) * 100) / 100,
          estrelas: Number(form.estrelas.value),
          telefone: form.telefone.value.trim(),
          ativo: form.ativo.checked,
          servicos: [...form.querySelectorAll('[name=servico]:checked')].map((c) => c.value),
          cep: form.cep.value.trim(),
          logradouro: form.logradouro.value.trim(),
          numero: form.numero.value.trim(),
          complemento: form.complemento.value.trim(),
          bairro: form.bairro.value.trim(),
          cidade: form.cidade.value.trim(),
          uf: form.uf.value.trim().toUpperCase(),
        };
        if (coordenadas) Object.assign(dados, coordenadas);
        if (!document.getElementById('campo-dono').classList.contains('d-none') && form.donoId.value) {
          dados.donoId = Number(form.donoId.value);
        }
        if (!hotel) {
          for (const chave of Object.keys(dados)) if (dados[chave] === '') delete dados[chave];
        }
        return dados;
      }

      async function salvar(evento) {
        evento.preventDefault();
        const form = evento.target;
        const erro = document.getElementById('erro-hotel');
        const botao = document.getElementById('btn-salvar-hotel');
        erro.classList.add('d-none');

        if (!form.checkValidity()) {
          form.classList.add('was-validated');
          erro.textContent = 'Preencha os campos obrigatórios: nome, diária, descrição (mín. 10 caracteres) e endereço.';
          erro.classList.remove('d-none');
          return;
        }

        botao.disabled = true;
        botao.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Salvando...';
        try {
          const dados = lerFormulario(form);
          if (hotel) {
            hotel = await HotelPet.api('/hotels/' + hotel.id, { method: 'PATCH', body: JSON.stringify(dados) });
            HotelPet.aviso('Hotel atualizado!');
            if (hotel.latitude !== null) posicionar(hotel.latitude, hotel.longitude, false);
            renderizarFotos();
          } else {
            hotel = await HotelPet.api('/hotels', { method: 'POST', body: JSON.stringify(dados) });
            for (const pendente of fotosPendentes) {
              botao.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Enviando fotos...';
              await enviarFoto(pendente.corpo);
            }
            fotosPendentes = [];
            window.location.href = '/painel';
            return;
          }
        } catch (e) {
          erro.textContent = e.message;
          erro.classList.remove('d-none');
          if (hotel && !HOTEL_ID) {
            // O hotel foi criado mas alguma foto falhou: segue para a edição dele
            window.location.href = '/painel/hotel/' + hotel.id;
            return;
          }
        }
        botao.disabled = false;
        botao.innerHTML = '<i class="bi bi-check-lg"></i> Salvar hotel';
      }

      async function carregarDonos(form, usuario) {
        if (usuario.papel !== 'ADMIN') return;
        const usuarios = await HotelPet.api('/admin/usuarios');
        const donos = usuarios.filter((u) => u.papel !== 'CLIENTE');
        form.donoId.innerHTML = donos.map((u) =>
          '<option value="' + u.id + '">' + HotelPet.esc(u.nome + ' ' + u.sobrenome + ' (' + u.email + ')') + '</option>'
        ).join('');
        form.donoId.value = String(hotel && hotel.donoId ? hotel.donoId : usuario.id);
        document.getElementById('campo-dono').classList.remove('d-none');
      }

      async function carregarTela() {
        const tela = document.getElementById('tela');
        const usuario = verificarAcesso(tela, ['DONO_HOTEL', 'ADMIN']);
        if (!usuario) return;

        try {
          if (HOTEL_ID) hotel = await HotelPet.api('/hotels/gerenciar/' + HOTEL_ID);
        } catch (e) {
          tela.innerHTML = erroHtml(e);
          return;
        }

        tela.replaceChildren(document.getElementById('tpl-form').content.cloneNode(true));
        const form = document.getElementById('form-hotel');
        iniciarMapa();
        if (hotel) preencher(form);
        renderizarFotos();
        carregarDonos(form, usuario).catch(() => {});

        HotelPet.ligarCep(form, () => localizar());
        form.numero.addEventListener('change', () => { if (form.cidade.value) localizar(); });
        document.getElementById('btn-localizar').addEventListener('click', localizar);
        document.getElementById('arquivos-foto').addEventListener('change', (e) => {
          adicionarArquivos([...e.target.files]);
          e.target.value = '';
        });
        document.getElementById('btn-url-foto').addEventListener('click', adicionarUrl);
        document.getElementById('btn-add-servico').addEventListener('click', () => {
          const campo = document.getElementById('novo-servico');
          if (campo.value.trim()) adicionarServicoNaLista(campo.value.trim(), true);
          campo.value = '';
        });
        form.addEventListener('submit', salvar);
      }

      document.addEventListener('hotelpet:login', carregarTela);
      carregarTela();
    `,
  });
}

// ---------------------------------------------------------------- Painel ADM

export function paginaAdmin(): string {
  return layout({
    titulo: 'Painel ADM | HotelPet',
    conteudo: `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 class="fw-bold mb-0"><i class="bi bi-shield-lock"></i> Painel ADM</h2>
        <a href="/painel/hotel/novo" id="btn-admin-hotel" class="btn btn-primary d-none"><i class="bi bi-plus-lg"></i> Cadastrar hotel</a>
      </div>
      <div id="admin">${carregando}</div>
    `,
    script: `
      ${scriptAcesso}
      const rotulos = { CLIENTE: 'Tutor', DONO_HOTEL: 'Dono de hotel', ADMIN: 'ADM' };
      let hoteis = [];

      function cartaoNumero(icone, titulo, valor, detalhe) {
        return '<div class="col-6 col-lg-3"><div class="card border-0 shadow-sm rounded-4 h-100"><div class="card-body">' +
          '<div class="text-muted small"><i class="bi ' + icone + '"></i> ' + titulo + '</div>' +
          '<div class="fs-3 fw-bold">' + valor + '</div>' +
          (detalhe ? '<div class="small text-muted">' + detalhe + '</div>' : '') +
        '</div></div></div>';
      }

      function tabelaUsuarios(usuarios, euId) {
        return '<div class="table-responsive"><table class="table align-middle bg-white">' +
          '<thead><tr><th>#</th><th>Nome</th><th>Cidade</th><th>Hotéis / Pets / Pedidos</th><th style="width: 200px">Perfil</th></tr></thead><tbody>' +
          usuarios.map((u) =>
            '<tr>' +
              '<td>' + u.id + '</td>' +
              '<td>' + HotelPet.esc(u.nome + ' ' + u.sobrenome) + '<div class="small text-muted">' + HotelPet.esc(u.email) + '</div></td>' +
              '<td class="small">' + HotelPet.esc([u.cidade, u.uf].filter(Boolean).join(' - ') || '—') + '</td>' +
              '<td class="small">' + u.totais.hoteis + ' / ' + u.totais.pets + ' / ' + u.totais.pedidos + '</td>' +
              '<td><select class="form-select form-select-sm" data-usuario="' + u.id + '"' + (u.id === euId ? ' disabled title="Você não pode alterar o próprio perfil"' : '') + '>' +
                Object.keys(rotulos).map((p) => '<option value="' + p + '"' + (p === u.papel ? ' selected' : '') + '>' + rotulos[p] + '</option>').join('') +
              '</select></td>' +
            '</tr>'
          ).join('') +
          '</tbody></table></div>';
      }

      function tabelaHoteis() {
        return '<div class="table-responsive"><table class="table align-middle bg-white">' +
          '<thead><tr><th>#</th><th>Hotel</th><th>Dono</th><th>Diária</th><th>Status</th><th class="text-end">Ações</th></tr></thead><tbody>' +
          hoteis.map((h) =>
            '<tr>' +
              '<td>' + h.id + '</td>' +
              '<td>' + HotelPet.esc(h.nome) + '<div class="small text-muted">' + HotelPet.esc(h.endereco) + ' · ' + h.fotos.length + ' foto(s)</div></td>' +
              '<td class="small">' + (h.dono ? HotelPet.esc(h.dono.nome + ' ' + h.dono.sobrenome) : '<span class="text-muted">Sem dono</span>') + '</td>' +
              '<td>' + HotelPet.dinheiro(h.preco) + '</td>' +
              '<td>' + (h.ativo ? '<span class="badge text-bg-success">Publicado</span>' : '<span class="badge text-bg-secondary">Oculto</span>') + '</td>' +
              '<td class="text-end text-nowrap">' +
                '<a class="btn btn-sm btn-outline-primary" href="/painel/hotel/' + h.id + '" title="Editar"><i class="bi bi-pencil"></i></a> ' +
                '<button class="btn btn-sm btn-outline-secondary" onclick="alternarAtivo(' + h.id + ')">' + (h.ativo ? 'Ocultar' : 'Publicar') + '</button> ' +
                '<button class="btn btn-sm btn-outline-danger" onclick="removerHotel(' + h.id + ')" title="Excluir"><i class="bi bi-trash"></i></button>' +
              '</td>' +
            '</tr>'
          ).join('') +
          '</tbody></table></div>';
      }

      function tabelaPedidos(pedidos) {
        if (pedidos.length === 0) return '<p class="text-secondary">Nenhum pedido ainda.</p>';
        return '<div class="table-responsive"><table class="table align-middle bg-white">' +
          '<thead><tr><th>#</th><th>Cliente</th><th>Hotéis</th><th>Pagamento</th><th class="text-end">Total</th></tr></thead><tbody>' +
          pedidos.map((p) =>
            '<tr>' +
              '<td>' + p.id + '<div class="small text-muted">' + HotelPet.data(p.criadoEm) + '</div></td>' +
              '<td>' + HotelPet.esc(p.user.nome + ' ' + p.user.sobrenome) + '<div class="small text-muted">' + HotelPet.esc(p.user.email) + '</div></td>' +
              '<td class="small">' + p.itens.map((i) => HotelPet.esc(i.nomeHotel)).join(', ') + '</td>' +
              '<td class="small">' + (p.formaPagamento === 'pix' ? 'PIX' : 'Cartão ' + p.parcelas + 'x') + '</td>' +
              '<td class="text-end">' + HotelPet.dinheiro(p.total) + '</td>' +
            '</tr>'
          ).join('') +
          '</tbody></table></div>';
      }

      async function carregarAdmin() {
        const container = document.getElementById('admin');
        const usuario = verificarAcesso(container, ['ADMIN']);
        if (!usuario) return;
        document.getElementById('btn-admin-hotel').classList.remove('d-none');

        try {
          const [resumo, usuarios, listaHoteis, pedidos] = await Promise.all([
            HotelPet.api('/admin/resumo'),
            HotelPet.api('/admin/usuarios'),
            HotelPet.api('/hotels/gerenciar'),
            HotelPet.api('/admin/pedidos'),
          ]);
          hoteis = listaHoteis;
          const totalUsuarios = resumo.usuarios.CLIENTE + resumo.usuarios.DONO_HOTEL + resumo.usuarios.ADMIN;

          container.innerHTML =
            '<div class="row g-3 mb-4">' +
              cartaoNumero('bi-people', 'Usuários', totalUsuarios, resumo.usuarios.CLIENTE + ' tutores · ' + resumo.usuarios.DONO_HOTEL + ' donos · ' + resumo.usuarios.ADMIN + ' ADM') +
              cartaoNumero('bi-building', 'Hotéis', resumo.hoteis, resumo.hoteisAtivos + ' publicados') +
              cartaoNumero('bi-heart', 'Pets cadastrados', resumo.pets) +
              cartaoNumero('bi-cash-coin', 'Faturamento', HotelPet.dinheiro(resumo.faturamento), resumo.pedidos + ' pedidos') +
            '</div>' +
            '<ul class="nav nav-tabs mb-3" role="tablist">' +
              '<li class="nav-item"><button class="nav-link active" data-bs-toggle="tab" data-bs-target="#aba-usuarios" type="button">Usuários</button></li>' +
              '<li class="nav-item"><button class="nav-link" data-bs-toggle="tab" data-bs-target="#aba-hoteis" type="button">Hotéis</button></li>' +
              '<li class="nav-item"><button class="nav-link" data-bs-toggle="tab" data-bs-target="#aba-pedidos" type="button">Pedidos</button></li>' +
            '</ul>' +
            '<div class="tab-content">' +
              '<div class="tab-pane fade show active" id="aba-usuarios">' + tabelaUsuarios(usuarios, usuario.id) + '</div>' +
              '<div class="tab-pane fade" id="aba-hoteis">' + tabelaHoteis() + '</div>' +
              '<div class="tab-pane fade" id="aba-pedidos">' + tabelaPedidos(pedidos) + '</div>' +
            '</div>';

          container.querySelectorAll('[data-usuario]').forEach((select) => {
            select.addEventListener('change', () => alterarPapel(Number(select.dataset.usuario), select.value));
          });
        } catch (e) {
          container.innerHTML = erroHtml(e);
        }
      }

      async function alterarPapel(id, papel) {
        try {
          await HotelPet.api('/admin/usuarios/' + id + '/papel', { method: 'PATCH', body: JSON.stringify({ papel }) });
          HotelPet.aviso('Perfil alterado para ' + rotulos[papel]);
        } catch (e) {
          HotelPet.aviso(e.message, 'danger');
          carregarAdmin();
        }
      }

      async function alternarAtivo(id) {
        const hotel = hoteis.find((h) => h.id === id);
        try {
          await HotelPet.api('/hotels/' + id, { method: 'PATCH', body: JSON.stringify({ ativo: !hotel.ativo }) });
          carregarAdmin();
        } catch (e) {
          HotelPet.aviso(e.message, 'danger');
        }
      }

      async function removerHotel(id) {
        const hotel = hoteis.find((h) => h.id === id);
        if (!confirm('Excluir o hotel "' + hotel.nome + '"?')) return;
        try {
          await HotelPet.api('/hotels/' + id, { method: 'DELETE' });
          HotelPet.aviso('Hotel excluído');
          carregarAdmin();
        } catch (e) {
          HotelPet.aviso(e.message, 'danger');
        }
      }

      document.addEventListener('hotelpet:login', carregarAdmin);
      carregarAdmin();
    `,
  });
}
