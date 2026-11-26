// Campos de endereço reutilizados no cadastro de usuário e no formulário de hotel
export function camposEndereco(obrigatorio = false): string {
  const req = obrigatorio ? 'required' : '';
  return `
    <div class="row g-2">
      <div class="col-sm-4">
        <input name="cep" class="form-control" placeholder="CEP" inputmode="numeric" maxlength="9" ${req} />
      </div>
      <div class="col-sm-8 small d-flex align-items-center" data-cep-status></div>
      <div class="col-sm-9"><input name="logradouro" class="form-control" placeholder="Rua / Avenida" maxlength="200" ${req} /></div>
      <div class="col-sm-3"><input name="numero" class="form-control" placeholder="Número" maxlength="20" ${req} /></div>
      <div class="col-sm-5"><input name="complemento" class="form-control" placeholder="Complemento" maxlength="100" /></div>
      <div class="col-sm-7"><input name="bairro" class="form-control" placeholder="Bairro" maxlength="100" ${req} /></div>
      <div class="col-sm-9"><input name="cidade" class="form-control" placeholder="Cidade" maxlength="100" ${req} /></div>
      <div class="col-sm-3"><input name="uf" class="form-control text-uppercase" placeholder="UF" maxlength="2" minlength="2" ${req} /></div>
    </div>
  `;
}

export function escapeHtml(valor: string | number | null | undefined): string {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface LayoutOptions {
  titulo: string;
  conteudo: string;
  script?: string;
  mapa?: boolean;
}

// Leaflet + OpenStreetMap: mapas sem chave de API
const leafletHead = `
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>`;

export function layout({
  titulo,
  conteudo,
  script = '',
  mapa = false,
}: LayoutOptions) {
  return `
    <!doctype html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${escapeHtml(titulo)}</title>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" />
      <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet" />${mapa ? leafletHead : ''}
      <style>
        body { background: #f5f7fb; }
        .navbar-brand { font-weight: 700; }
        .carousel-item img { height: 420px; object-fit: cover; }
        .cart-thumb { width: 96px; height: 72px; object-fit: cover; }
        .mapa { height: 320px; border-radius: 1rem; z-index: 0; }
        .texto-livre { white-space: pre-line; }
        .foto-thumb { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
        .galeria-thumb { width: 84px; height: 64px; object-fit: cover; cursor: pointer; opacity: .7; }
        .galeria-thumb.ativa, .galeria-thumb:hover { opacity: 1; outline: 3px solid var(--bs-primary); }
        .pet-foto { height: 200px; object-fit: cover; }
        .pet-calendar-scroll { overflow-x: auto; }
        .pet-calendar { min-width: 620px; }
        .pet-calendar-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: .35rem; }
        .pet-calendar-day { height: 96px; overflow: hidden; }
        @media (max-width: 575px) { .pet-calendar-day { height: 72px; padding: .35rem; } }
      </style>
    </head>
    <body>
      <nav class="navbar navbar-light bg-white shadow-sm sticky-top">
        <div class="container">
          <a class="navbar-brand text-primary" href="/">HotelPet</a>
          <div class="d-flex align-items-center gap-2">
            <a href="/carrinho" class="btn btn-outline-secondary btn-sm position-relative" title="Carrinho">
              <i class="bi bi-cart3"></i> Carrinho
              <span id="cart-badge" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger d-none">0</span>
            </a>
            <div id="nav-actions" class="d-flex align-items-center gap-2"></div>
          </div>
        </div>
      </nav>

      <main class="container py-4">
        ${conteudo}
      </main>

      <div class="modal fade" id="authModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <ul class="nav nav-pills" role="tablist">
                <li class="nav-item">
                  <button class="nav-link active" id="tab-login" data-bs-toggle="pill" data-bs-target="#pane-login" type="button">Entrar</button>
                </li>
                <li class="nav-item">
                  <button class="nav-link" id="tab-cadastro" data-bs-toggle="pill" data-bs-target="#pane-cadastro" type="button">Cadastre-se</button>
                </li>
              </ul>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
            </div>
            <div class="modal-body tab-content">
              <div class="tab-pane fade show active" id="pane-login">
                <form id="form-login" class="d-grid gap-3">
                  <input name="email" type="email" class="form-control" placeholder="Email" required />
                  <input name="senha" type="password" class="form-control" placeholder="Senha" required />
                  <div class="text-danger small d-none" data-erro></div>
                  <button class="btn btn-primary" type="submit">Entrar</button>
                </form>
              </div>
              <div class="tab-pane fade" id="pane-cadastro">
                <form id="form-cadastro" class="d-grid gap-3">
                  <div>
                    <div class="small text-muted mb-1">Tipo de conta</div>
                    <div class="btn-group w-100" role="group">
                      <input type="radio" class="btn-check" name="tipoConta" id="conta-cliente" value="CLIENTE" checked />
                      <label class="btn btn-outline-primary" for="conta-cliente"><i class="bi bi-heart"></i> Sou tutor de pet</label>
                      <input type="radio" class="btn-check" name="tipoConta" id="conta-dono" value="DONO_HOTEL" />
                      <label class="btn btn-outline-primary" for="conta-dono"><i class="bi bi-building"></i> Sou dono de hotel</label>
                    </div>
                  </div>
                  <div class="row g-2">
                    <div class="col"><input name="nome" class="form-control" placeholder="Nome" minlength="2" maxlength="67" required /></div>
                    <div class="col"><input name="sobrenome" class="form-control" placeholder="Sobrenome" minlength="2" maxlength="67" required /></div>
                  </div>
                  <input name="email" type="email" class="form-control" placeholder="Email" required />
                  <input name="senha" type="password" class="form-control" placeholder="Senha (mínimo 8 caracteres)" minlength="8" maxlength="67" required />
                  <div class="small text-muted">Endereço <span class="text-secondary">(preenchido automaticamente pelo CEP)</span></div>
                  ${camposEndereco(true)}
                  <div class="text-danger small d-none" data-erro></div>
                  <button class="btn btn-primary" type="submit">Criar conta</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="toast-container position-fixed bottom-0 end-0 p-3" id="toasts"></div>

      <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
      <script>
        const HotelPet = {
          chaveUsuario: 'hotelpet:usuario',
          chaveToken: 'hotelpet:token',
          acaoPendente: null,

          // Sem token, ou sessão antiga sem perfil (papel), o usuário precisa entrar de novo
          usuario() {
            if (!localStorage.getItem(this.chaveToken)) {
              localStorage.removeItem(this.chaveUsuario);
              return null;
            }

            try {
              const usuario = JSON.parse(localStorage.getItem(this.chaveUsuario));
              if (usuario && !usuario.papel) {
                localStorage.removeItem(this.chaveUsuario);
                localStorage.removeItem(this.chaveToken);
                return null;
              }
              return usuario;
            } catch {
              return null;
            }
          },

          salvarUsuario(usuario) {
            const { accessToken, ...dadosUsuario } = usuario;
            localStorage.setItem(this.chaveToken, accessToken);
            localStorage.setItem(this.chaveUsuario, JSON.stringify(dadosUsuario));
          },

          sair() {
            localStorage.removeItem(this.chaveUsuario);
            localStorage.removeItem(this.chaveToken);
            window.location.href = '/';
          },

          dinheiro(valor) {
            return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
          },

          data(valor) {
            return new Date(valor).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
          },

          periodo(dataEntrada, diarias) {
            if (!dataEntrada) return '';
            const saida = new Date(dataEntrada);
            saida.setUTCDate(saida.getUTCDate() + diarias);
            return this.data(dataEntrada) + ' a ' + this.data(saida);
          },

          esc(valor) {
            const div = document.createElement('div');
            div.textContent = valor ?? '';
            return div.innerHTML;
          },

          aviso(mensagem, tipo = 'success') {
            const el = document.createElement('div');
            el.className = 'toast align-items-center border-0 text-bg-' + tipo;
            el.innerHTML = '<div class="d-flex"><div class="toast-body"></div>' +
              '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>';
            el.querySelector('.toast-body').textContent = mensagem;
            document.getElementById('toasts').appendChild(el);
            el.addEventListener('hidden.bs.toast', () => el.remove());
            new bootstrap.Toast(el, { delay: 3000 }).show();
          },

          async api(url, opcoes = {}) {
            const token = localStorage.getItem(this.chaveToken);
            const resposta = await fetch(url, {
              ...opcoes,
              headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: 'Bearer ' + token } : {}),
                ...(opcoes.headers || {}),
              },
            });
            const dados = await resposta.json().catch(() => null);

            // Token expirado ou inválido: limpa a sessão e pede login de novo
            // Token expirado (vale 1h) ou inválido: limpa a sessão e pede login de novo
            if (resposta.status === 401 && token) {
              localStorage.removeItem(this.chaveUsuario);
              localStorage.removeItem(this.chaveToken);
              this.renderizarNav();
              this.abrirLogin('login', () => window.location.reload());
            }

            if (!resposta.ok) {
              const mensagem = dados && dados.message;
              throw new Error(Array.isArray(mensagem) ? mensagem.join(', ') : mensagem || 'Erro inesperado');
            }

            return dados;
          },

          abrirLogin(aba = 'login', acao = null) {
            this.acaoPendente = acao;
            bootstrap.Tab.getOrCreateInstance(document.getElementById('tab-' + aba)).show();
            bootstrap.Modal.getOrCreateInstance(document.getElementById('authModal')).show();
          },

          exigirLogin(acao) {
            const usuario = this.usuario();
            if (usuario) return acao(usuario);
            this.abrirLogin('login', acao);
          },

          renderizarNav() {
            const usuario = this.usuario();
            const nav = document.getElementById('nav-actions');

            if (usuario) {
              const rotulos = { CLIENTE: 'Tutor', DONO_HOTEL: 'Dono de hotel', ADMIN: 'ADM' };
              const links = [];
              if (usuario.papel === 'ADMIN') links.push(['/admin', 'bi-shield-lock', 'Painel ADM']);
              if (usuario.papel === 'ADMIN' || usuario.papel === 'DONO_HOTEL') links.push(['/painel', 'bi-building', 'Meus hotéis']);
              links.push(['/perfil', 'bi-person', 'Meu perfil']);
              links.push(['/meus-pets', 'bi-heart', 'Meus pets']);
              links.push(['/pedidos', 'bi-receipt', 'Meus pedidos']);

              nav.innerHTML =
                '<div class="dropdown">' +
                  '<button class="btn btn-outline-primary btn-sm dropdown-toggle" data-bs-toggle="dropdown">' +
                    '<i class="bi bi-person-circle"></i> ' + this.esc(usuario.nome) +
                    ' <span class="badge text-bg-primary">' + rotulos[usuario.papel] + '</span>' +
                  '</button>' +
                  '<ul class="dropdown-menu dropdown-menu-end">' +
                    links.map(([href, icone, texto]) =>
                      '<li><a class="dropdown-item" href="' + href + '"><i class="bi ' + icone + ' me-2"></i>' + texto + '</a></li>'
                    ).join('') +
                    '<li><hr class="dropdown-divider" /></li>' +
                    '<li><button class="dropdown-item text-danger" onclick="HotelPet.sair()"><i class="bi bi-box-arrow-right me-2"></i>Sair</button></li>' +
                  '</ul>' +
                '</div>';
            } else {
              nav.innerHTML =
                '<button class="btn btn-outline-primary btn-sm" onclick="HotelPet.abrirLogin(\\'login\\')">Entrar</button>' +
                '<button class="btn btn-primary btn-sm" onclick="HotelPet.abrirLogin(\\'cadastro\\')">Cadastre-se</button>';
            }
          },

          async atualizarBadge() {
            const badge = document.getElementById('cart-badge');
            const usuario = this.usuario();

            if (!usuario) {
              badge.classList.add('d-none');
              return;
            }

            try {
              const carrinho = await this.api('/cart/' + usuario.id);
              const quantidade = carrinho.itens.length;
              badge.textContent = quantidade;
              badge.classList.toggle('d-none', quantidade === 0);
            } catch {
              badge.classList.add('d-none');
            }
          },

          // ViaCEP: preenche logradouro, bairro, cidade e UF a partir do CEP
          async buscarCep(cep) {
            const digitos = String(cep || '').replace(/\\D/g, '');
            if (digitos.length !== 8) return null;
            const resposta = await fetch('https://viacep.com.br/ws/' + digitos + '/json/');
            const dados = await resposta.json();
            return dados.erro ? null : dados;
          },

          ligarCep(form, aoPreencher) {
            const campo = form.querySelector('[name=cep]');
            const status = form.querySelector('[data-cep-status]');
            if (!campo) return;

            campo.addEventListener('input', () => {
              let v = campo.value.replace(/\\D/g, '').slice(0, 8);
              if (v.length > 5) v = v.slice(0, 5) + '-' + v.slice(5);
              campo.value = v;
              if (v.length === 9) preencher();
            });

            async function preencher() {
              if (status) status.innerHTML = '<span class="text-muted"><i class="bi bi-hourglass-split"></i> Buscando CEP...</span>';
              try {
                const dados = await HotelPet.buscarCep(campo.value);
                if (!dados) {
                  if (status) status.innerHTML = '<span class="text-danger">CEP não encontrado</span>';
                  return;
                }
                form.logradouro.value = dados.logradouro || '';
                form.bairro.value = dados.bairro || '';
                form.cidade.value = dados.localidade || '';
                form.uf.value = dados.uf || '';
                if (status) status.innerHTML = '<span class="text-success"><i class="bi bi-check-circle"></i> Endereço encontrado</span>';
                (dados.logradouro ? form.numero : form.logradouro).focus();
                if (aoPreencher) aoPreencher(dados);
              } catch {
                if (status) status.innerHTML = '<span class="text-danger">Não foi possível consultar o CEP</span>';
              }
            }
          },

          async entrou(usuario, mensagem) {
            this.salvarUsuario(usuario);
            bootstrap.Modal.getOrCreateInstance(document.getElementById('authModal')).hide();
            this.renderizarNav();
            this.aviso(mensagem);

            const acao = this.acaoPendente;
            this.acaoPendente = null;
            if (acao) await acao(usuario);
            await this.atualizarBadge();
            document.dispatchEvent(new CustomEvent('hotelpet:login', { detail: usuario }));
          },
        };

        function configurarFormulario(id, enviar) {
          const form = document.getElementById(id);
          const erro = form.querySelector('[data-erro]');

          form.addEventListener('submit', async (evento) => {
            evento.preventDefault();
            erro.classList.add('d-none');
            const botao = form.querySelector('button[type=submit]');
            botao.disabled = true;

            try {
              await enviar(Object.fromEntries(new FormData(form)));
              form.reset();
            } catch (e) {
              erro.textContent = e.message;
              erro.classList.remove('d-none');
            } finally {
              botao.disabled = false;
            }
          });
        }

        configurarFormulario('form-login', async (dados) => {
          const usuario = await HotelPet.api('/users/login', { method: 'POST', body: JSON.stringify(dados) });
          await HotelPet.entrou(usuario, 'Bem-vindo de volta, ' + usuario.nome + '!');
        });

        configurarFormulario('form-cadastro', async (dados) => {
          for (const chave of Object.keys(dados)) if (dados[chave] === '') delete dados[chave];
          const temAcaoPendente = Boolean(HotelPet.acaoPendente);
          const usuario = await HotelPet.api('/users', { method: 'POST', body: JSON.stringify(dados) });
          await HotelPet.entrou(usuario, 'Conta criada! Bem-vindo, ' + usuario.nome + '!');
          if (usuario.papel === 'DONO_HOTEL' && !temAcaoPendente) window.location.href = '/painel';
        });

        HotelPet.ligarCep(document.getElementById('form-cadastro'));

        HotelPet.renderizarNav();
        HotelPet.atualizarBadge();
      </script>
      <script>
        ${script}
      </script>
    </body>
    </html>
  `;
}
