# controle-estoque-validade
MVP para controle de estoque e acompanhamento de validade de produtos de um pequeno mercado.
## Revisão técnica do MVP

O sistema utiliza uma arquitetura simples baseada em HTML, CSS e JavaScript, separando a estrutura da interface, a apresentação visual e as regras de funcionamento.

Durante a revisão, foram observados os seguintes pontos:

- Validação dos campos para evitar nomes vazios e quantidades inválidas.
- Verificação do formato da data de validade.
- Uso de textContent na exibição dos dados dos produtos, evitando interpretar os nomes cadastrados como código HTML.
- Organização das funções de cadastro, edição, exclusão e atualização dos indicadores.
- Uso do localStorage para manter os dados no navegador.

Como limitação, os dados ficam armazenados localmente no navegador, sem compartilhamento entre diferentes dispositivos ou usuários.
A revisão também identificou como melhoria futura a implementação de testes automatizados para validar as operações do sistema.
