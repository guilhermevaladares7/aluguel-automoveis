# Modelos UML e evolução entre as sprints

Os diagramas estão escritos em **PlantUML** (`.puml`), um formato de texto. Assim, cada mudança fica registrada no histórico do Git. Cada sprint tem a própria pasta, o que preserva a evolução dos modelos:

| Diagrama | Sprint 1 | Sprint 2 | Sprint 3 (final) |
| :--- | :---: | :---: | :---: |
| Casos de uso | [casos-de-uso.puml](sprint-1/casos-de-uso.puml) | [casos-de-uso.puml](sprint-2/casos-de-uso.puml) | [casos-de-uso.puml](sprint-3/casos-de-uso.puml) |
| Classes | [classes.puml](sprint-1/classes.puml) | [classes.puml](sprint-2/classes.puml) | [classes.puml](sprint-3/classes.puml) |
| Pacotes | [pacotes.puml](sprint-1/pacotes.puml) | [pacotes.puml](sprint-2/pacotes.puml) | [pacotes.puml](sprint-3/pacotes.puml) |
| Componentes | — | [componentes.puml](sprint-2/componentes.puml) | [componentes.puml](sprint-3/componentes.puml) |
| Estados do pedido | — | — | [estados-pedido.puml](sprint-3/estados-pedido.puml) |

As histórias de usuário estão em [`docs/historias-de-usuario.md`](../historias-de-usuario.md).

## Como visualizar

- **No GitHub:** as imagens abaixo são geradas na hora pelo servidor público do PlantUML a partir dos arquivos `.puml` deste repositório.
- **No VS Code:** instale a extensão *PlantUML* (jebbs), abra um `.puml` e use `Alt + D` para pré-visualizar ou *PlantUML: Export Current Diagram* para gerar PNG/SVG.

## Diagramas finais (Sprint 3)

### Casos de uso
![Casos de uso](https://www.plantuml.com/plantuml/proxy?cache=no&src=https://raw.githubusercontent.com/guilhermevaladares7/aluguel-automoveis/main/docs/uml/sprint-3/casos-de-uso.puml)

### Classes
![Classes](https://www.plantuml.com/plantuml/proxy?cache=no&src=https://raw.githubusercontent.com/guilhermevaladares7/aluguel-automoveis/main/docs/uml/sprint-3/classes.puml)

### Pacotes
![Pacotes](https://www.plantuml.com/plantuml/proxy?cache=no&src=https://raw.githubusercontent.com/guilhermevaladares7/aluguel-automoveis/main/docs/uml/sprint-3/pacotes.puml)

### Componentes
![Componentes](https://www.plantuml.com/plantuml/proxy?cache=no&src=https://raw.githubusercontent.com/guilhermevaladares7/aluguel-automoveis/main/docs/uml/sprint-3/componentes.puml)

### Estados do pedido
![Estados do pedido](https://www.plantuml.com/plantuml/proxy?cache=no&src=https://raw.githubusercontent.com/guilhermevaladares7/aluguel-automoveis/main/docs/uml/sprint-3/estados-pedido.puml)

## O que mudou e por quê

### Sprint 1 → Sprint 2

| Mudança | Motivo |
| :--- | :--- |
| `Empresa` e `Banco` deixaram de ser subclasses de `Agente` e viraram o atributo `tipo: TipoAgente`. | As duas classes não tinham atributos nem comportamentos próprios. A diferença é só um dado, e um atributo simplifica a persistência e a regra "contrato só por banco". |
| `empregadores: String[3]` e `rendimentos: double[3]` viraram a classe `Emprego` com multiplicidade `0..3`. | Dois vetores paralelos podiam ficar com tamanhos diferentes. Na classe, cada entidade fica junto do seu rendimento, e o limite de 3 vira multiplicidade validada no model. |
| `endereco: String` virou a classe `Endereco` (composição). | Permite validar cidade, UF e CEP separadamente, e o endereço é reaproveitado por `Cliente` e `Agente`. |
| `status: String` virou a enumeração `StatusPedido`. | Restringe os valores possíveis aos status documentados no enunciado. |
| `Avaliacao` virou `AvaliacaoFinanceira`, uma composição dentro de `Pedido`. | A avaliação não existe sem o pedido e é sempre lida junto com ele. No MongoDB, ela é um subdocumento do pedido. |
| `Usuario` ganhou `perfil` e os métodos de senha. | O perfil define as permissões de acesso, e a senha é guardada criptografada (bcrypt). |
| Casos de uso detalhados (consultar clientes, confirmar execução, manter contratos) com `<<include>>` para "Atualizar status". | Refinamento a partir das histórias de usuário. |
| Pacotes passaram a refletir as pastas reais (`routes`, `middlewares`, `controllers`, `models`, `views`, `utils`, `config`, `public`). | Alinhamento com a estrutura MVC implementada. |
| Novo **diagrama de componentes**. | Entrega da Sprint 2. |

### Sprint 2 → Sprint 3

| Mudança | Motivo |
| :--- | :--- |
| `Pedido` ganhou os métodos de regra de negócio: `avaliar`, `cancelar`, `confirmarExecucao`, `validarReserva`, `verificarDisponibilidade` e os `podeSer...`. | As regras de status foram implementadas no model (MVC), e o diagrama passou a mostrar exatamente esses métodos. |
| Nova regra: o automóvel não pode ter dois pedidos aprovados ou em execução no mesmo período. | Decisão técnica do protótipo para evitar duas reservas do mesmo carro ao mesmo tempo. Documentada no README e no caso de uso "Verificar disponibilidade". |
| `Pedido` ganhou a associação com o **agente responsável**. | Requisito 4.4: o pedido guarda o agente que fez a análise. |
| `ContratoCredito` ganhou `prazoMeses`, `situacao: SituacaoCredito`, `dataConcessao` e `valorParcela()`. | Os dados do contrato foram definidos na implementação. |
| `Pedido` ganhou o **histórico** (`historico: EventoPedido[1..*]`, composição) e o método `registrarEvento()`. Cada mudança de status registra o status, a descrição, a data e quem fez. | O enunciado pede que o cliente consulte "o histórico ou, ao menos, o status". Implementamos o histórico completo, exibido como linha do tempo na página do pedido. |
| `Pedido.contarPorStatus()` e `ContratoCredito.resumoDoBanco()` (métodos estáticos com agregação do MongoDB). | Alimentam o painel inicial com os totais por status e o resumo de contratos do banco, usando `$match` e `$group`. |
| Nova camada de serviço: `ContratoService.concederContrato()` e `PedidoService.cancelarPedido()` (estereótipo `<<service>>` no diagrama de classes, pacote `services` e componente Services). | São casos de uso que envolvem vários objetos (pedido, banco e contrato), então não pertencem a um único model. Seguimos a orientação "Fat Model, Skinny Controller" + Service Layer (Fowler): regra de um objeto no model, regra de vários objetos no serviço, e o controller só com HTTP. |
| O proprietário do `Automovel` passou a ser uma associação com `Usuario` (cliente, empresa ou banco). | Garante um proprietário identificado e cadastrado (regra de negócio do enunciado). |
| Métodos `validarExclusao()` em `Cliente`, `Agente` e `Automovel`. | Impedem excluir registros que têm pedidos, avaliações, contratos ou automóveis vinculados. |
| Casos de uso: "Consultar agentes" e "Verificar disponibilidade do automóvel". | Funcionalidades implementadas na Sprint 3. |
| Pacotes e componentes detalhados até o nível de arquivo e de coleção do MongoDB. | Coerência final entre modelo e código. |
| Novo **diagrama de estados** do pedido. | Deixa explícitas as transições de status e a regra "pedido cancelado não pode ser aprovado nem executado". |
