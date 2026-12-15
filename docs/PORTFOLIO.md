# Portfólio: projetos que vêm do GitHub

A seção **Projetos** do site não é editada no código. Ela é montada a partir dos
repositórios da organização [LZdevelopers](https://github.com/LZdevelopers), e
só muda quando alguém roda o workflow **Atualizar portfólio**.

## Colocar um projeto no site

1. No repositório do projeto, crie um `portfolio.json` na raiz da branch
   principal (modelo abaixo).
2. Na página do repositório no GitHub, clique na engrenagem ao lado de
   **About** e adicione o tópico **`lzdev-portfolio`**. O repositório precisa
   ser **público**.
3. No repositório do site: **Actions → Atualizar portfólio → Run workflow**.
   Deixe `novos` no campo *Prints* e confirme.

Em 2 ou 3 minutos o workflow tira o print do site no ar, gera as imagens, roda o
build com a revisão automática e faz o commit. A Vercel publica esse commit
como qualquer outro.

## Tirar um projeto do site

Remova o tópico `lzdev-portfolio` do repositório e rode o workflow. O card e as
imagens dele saem juntos.

## Mudar um texto, a ordem ou a stack

Edite o `portfolio.json` do projeto e rode o workflow com `novos`. Os textos
mudam e os prints continuam os mesmos.

## Refazer um print

Rode o workflow com o nome do repositório no campo *Prints* (por exemplo,
`fileosophy` ou `global-time,fileosophy`). Com `todos`, refaz o print de todos os
projetos.

**Nenhum print muda sozinho.** Com `novos`, só o projeto que ainda não tem print
ganha um.

## O `portfolio.json`

```json
{
  "nome": "Fileosophy",
  "ordem": 1,
  "site": "https://fileosophy.lzdev.com.br",
  "stack": ["React", "Tailwind CSS", "Node.js", "WebAssembly"],
  "categoria": {
    "pt": "Plataforma online",
    "en": "Online platform",
    "es": "Plataforma online"
  },
  "descricao": {
    "pt": "Fileosophy reúne mais de 70 ferramentas para…",
    "en": "Fileosophy brings together more than 70 tools to…",
    "es": "Fileosophy reúne más de 70 herramientas para…"
  }
}
```

| Campo | Obrigatório | O que faz |
|---|---|---|
| `nome` | não | Título do card. Sem ele, vale o nome do repositório. |
| `ordem` | não | Posição no carrossel: `1` é o card que aparece primeiro. Sem `ordem`, o projeto vai para o fim. |
| `site` | sim, se não houver `print` | Endereço público, com `https://`. É dele que sai o print, e é para ele que o botão "Abrir o site no ar" leva. Sem `site`, o card mostra "Publicação em breve". |
| `stack` | sim | Tecnologias, na ordem dos chips. Os nomes iguais aos da seção Tecnologias (`React`, `Tailwind CSS`, `Node.js`, `HTML`, `CSS`, `JavaScript`, `TypeScript`, `PHP`, `Laravel`, `MySQL`…) ganham logo e cor; os outros aparecem como chip neutro. |
| `categoria` | sim | O rótulo acima do título, em `pt`, `en` e `es`. |
| `descricao` | sim | O texto do card, em `pt`, `en` e `es`. Duas ou três frases. Sem preço, prazo ou número sem comprovação: o build reprova (ver o README, "Regras de conteúdo"). |
| `print` | não | Caminho de uma imagem **no repositório** (ex.: `docs/preview.png`) para usar no lugar do print automático. |

O botão **Acessar o repositório** sai sozinho, com o endereço do repositório.

Se um `portfolio.json` estiver com erro (JSON inválido, texto faltando num
idioma, `site` sem `https://`), o workflow falha, lista o problema e **não
publica nada**. O site continua como estava.

## Como é o print automático

O workflow abre o site numa tela de 1910×929 (Full HD menos a barra do
navegador), em português, tema escuro, fuso de Brasília e com movimento reduzido,
para nenhuma animação de entrada sair pela metade. Depois de 5 segundos, ele
recorta a coluna central de 1380×929, do logo aos botões do cabeçalho, e reduz
para 1280×862. É o mesmo padrão das capturas feitas à mão.

O print mostra o site como ele está naquele momento. Hora, clima e localização
saem da máquina do GitHub, que fica fora do Brasil, então um widget de clima
pode mostrar outra cidade. Quando o print automático não ficar bom, ponha uma
imagem no repositório e aponte o campo `print` para ela. Um print de tela cheia
recebe o mesmo recorte.

## Rodar no próprio computador

```bash
npm run portfolio                          # mesmo que o workflow com "novos"
PORTFOLIO_PRINTS=todos npm run portfolio   # refaz todos os prints
npm run images                             # WebP dos prints
```

Precisa de Chrome ou Edge instalado. O commit, nesse caso, é por sua conta.

## Peças

| Arquivo | Papel |
|---|---|
| `.github/workflows/portfolio.yml` | O workflow manual (`workflow_dispatch`). |
| `scripts/sync-portfolio.mjs` | Lê o GitHub, valida os `portfolio.json`, tira os prints e escreve os dados. |
| `scripts/lib/browser.mjs` | Abre o Chrome sem dependência (DevTools Protocol). |
| `src/data/portfolio.generated.js` | Os projetos. **Gerado, não edite à mão.** |
| `src/data/portfolio.js` | Entrega os projetos já no idioma de cada página. |
