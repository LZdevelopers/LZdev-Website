# Portfólio: o `projetos.json`

A seção **Projetos** do site sai de um arquivo só, o
[`projetos.json`](../projetos.json), na raiz deste repositório.

- **Quais projetos aparecem:** só os que estão listados no arquivo.
- **Ordem:** a mesma do arquivo. O primeiro é o card que aparece ao chegar na
  seção.
- **Textos e tags:** os que estão escritos no arquivo.
- **Botões:** "Abrir o site no ar" leva ao campo `site`, e "Acessar o
  repositório" leva ao campo `repositorio`.

Nada é lido dos repositórios dos projetos. A automação só abre o endereço do
`site` de cada um para tirar o print.

## Mudar texto, ordem, tags ou links

1. Abra o [`projetos.json` no GitHub](https://github.com/LZdevelopers/LZdev-Website/edit/main/projetos.json).
2. Edite e clique em **Commit changes**.

A Vercel publica em seguida, como qualquer outro commit. Não é preciso rodar o
workflow, porque os prints continuam os mesmos.

## Colocar um projeto novo

1. No `projetos.json`, copie o bloco de um projeto (de `{` até `}`), cole na
   posição em que ele deve aparecer e troque os textos. Os blocos são separados
   por vírgula.
2. Faça o commit.
3. Em **[Actions → Atualizar portfólio](https://github.com/LZdevelopers/LZdev-Website/actions/workflows/portfolio.yml)**,
   clique em **Run workflow**, deixe `novos` e confirme.

Entre o passo 2 e o 3, o card já aparece no site com uma moldura com o nome do
projeto no lugar do print. Em 2 ou 3 minutos o workflow tira o print, gera as
imagens, roda o build com a revisão automática e faz o commit, que a Vercel
publica.

## Tirar um projeto

Apague o bloco dele do `projetos.json` e faça o commit. O card sai na hora. Na
próxima vez que o workflow rodar, o print dele também é apagado.

## Refazer um print

Em **Run workflow**, escreva no campo *Prints* o nome do projeto em minúsculas e
com hífen no lugar do espaço (por exemplo, `fileosophy` ou `global-time`). Para
mais de um, separe por vírgula. Com `todos`, refaz o print de todos.

**Nenhum print muda sozinho.** O workflow só roda quando alguém clica, e com
`novos` só o projeto que ainda não tem print ganha um.

## Os campos

```json
{
  "nome": "Fileosophy",
  "categoria": {
    "pt": "Plataforma online",
    "en": "Online platform",
    "es": "Plataforma online"
  },
  "descricao": {
    "pt": "Fileosophy reúne mais de 70 ferramentas para…",
    "en": "Fileosophy brings together more than 70 tools to…",
    "es": "Fileosophy reúne más de 70 herramientas para…"
  },
  "tags": ["React", "Tailwind CSS", "Node.js", "WebAssembly"],
  "site": "https://fileosophy.lzdev.com.br",
  "repositorio": "https://github.com/LZdevelopers/Fileosophy"
}
```

| Campo | Obrigatório | O que faz |
|---|---|---|
| `nome` | sim | O título do card. Também dá nome ao print (`Global Time` → `global-time.png`), então não repita nomes. |
| `categoria` | sim | O rótulo acima do título, em `pt`, `en` e `es`. |
| `descricao` | sim | O texto do card, em `pt`, `en` e `es`. Duas ou três frases. Sem preço, prazo ou número sem comprovação: o build reprova (ver o README, "Regras de conteúdo"). |
| `tags` | sim | As tecnologias, na ordem dos chips. Os nomes iguais aos da seção Tecnologias (`React`, `Tailwind CSS`, `Node.js`, `HTML`, `CSS`, `JavaScript`, `TypeScript`, `PHP`, `Laravel`, `MySQL`…) ganham logo e cor; os outros aparecem como chip neutro. |
| `site` | não | O endereço público, com `https://`. É de onde sai o print. Sem ele, o card mostra "Publicação em breve". |
| `repositorio` | não | O link do botão "Acessar o repositório". Sem ele, o botão some. Use só repositório **público**. |
| `print` | não | O endereço de uma imagem (`https://…`) para usar no lugar do print automático. Um print de tela cheia recebe o mesmo recorte. |

### Se algo estiver errado no arquivo

Se faltar uma vírgula, um texto em algum idioma, ou um link vier sem
`https://`, **o build reprova e a Vercel mantém a versão anterior no ar**. O
erro aparece no log do deploy, dizendo qual projeto e qual campo. O workflow
também recusa o arquivo com erro e não tira nenhum print.

## Como é o print automático

O site abre numa tela de 1910×929 (Full HD menos a barra do navegador), em
português, tema escuro, fuso de Brasília e com movimento reduzido, para nenhuma
animação de entrada sair pela metade. Depois de 5 segundos, a automação recorta
a coluna central de 1380×929, do logo aos botões do cabeçalho, e reduz para
1280×862. É o mesmo padrão das capturas feitas à mão.

O print mostra o site como ele está naquele momento. Hora, clima e localização
saem da máquina do GitHub, que fica fora do Brasil, então um widget de clima
pode mostrar outra cidade. Quando o print automático não ficar bom, use o campo
`print`.

## Rodar no próprio computador

```bash
npm run portfolio                          # mesmo que o workflow com "novos"
PORTFOLIO_PRINTS=todos npm run portfolio   # refaz todos os prints
npm run images                             # WebP dos prints (sem isso o card não usa o print)
```

Precisa de Chrome ou Edge instalado. O commit, nesse caso, é por sua conta.

## Peças

| Arquivo | Papel |
|---|---|
| `projetos.json` | Os projetos. É o único arquivo que se edita. |
| `.github/workflows/portfolio.yml` | O workflow manual (`workflow_dispatch`) dos prints. |
| `scripts/sync-portfolio.mjs` | Valida o `projetos.json`, tira os prints e apaga os que sobraram. |
| `scripts/lib/browser.mjs` | Abre o Chrome sem dependência (DevTools Protocol). |
| `src/data/portfolio.js` | Lê o `projetos.json`, valida e entrega os projetos no idioma de cada página. |
