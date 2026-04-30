# Visão Geral dos principais scripts do projeto

## Módulo detect_realtime

###  Funcionalidades Principais
*   **Visão computacional**:  Para monitorar a interação do usuário com os produtos e comunicar-se instantaneamente com a interface de checkout.
*   **Auto detecção de câmeras:** O script testa automaticamente as portas disponíveis (incluindo suporte a câmeras virtuais como **Iriun Webcam**).
*   **Inferência YOLOv8:** Processamento de frames em milissegundos utilizando o modelo treinado `dataset/runs/detect/train_v12/weights/best.pt`.
*   **Integração com API:** Envio em tempo real da contagem de produtos para o servidor Node.js/

---

###  Demonstração de Funcionamento

Aqui você pode ver o sistema operando em diferentes cenários:

| Cenário 1: Inicialização | Cenário 2: Detecção Nutren |
| :---: | :---: |
| ![Print 1 - Setup](TelasAplicacao/nutren_suco_ft8.jpg) | ![Print 2 - Nutren](TelasAplicacao/nutren_suco_ft4.jpg) |

| Cenário 3: Detecção Suco | Cenário 4: Múltiplos Itens | 
| :---: | :---: | 
| ![Print 3 - Suco](TelasAplicacao/nutren_suco_ft9.jpg) | ![Print 4 - Mix](TelasAplicacao/nutren_suco_ft6.jpg) |
| Cenário 5: Detecção Nutren ambiente escuro | Cenário 6: Suco em pó embiente escuro |  
| ![Print 5 - Suco](TelasAplicacao/nutren_suco_ft7.jpg) | ![Print 4 - Mix](TelasAplicacao/suco_po_escuro.jpg) |


---

### Fluxo de Operação (Pipeline)

1.  **Warm-up:** O script carrega os pesos da rede neural (`dataset/runs/detect/train_v12/weights/best.pt`).
2.  **Capture:** Inicia o stream de vídeo (definido 640x480 para performance).
3.  **Process:** Cada frame é enviado para a rede neural. O modelo identifica os objetos e gera caixas delimitadoras (bounding boxes).
4.  **Count & Validate:** O script conta quantos itens de cada classe (`Nutren`, `suco_po`) estão presentes com confiança superior a 80%.
5.  **Sync:** Caso haja alteração no estado dos itens no cenário rodado como, remoção de um produto, uma requisição `POST` é enviada para `http://localhost:3000/api/camera-update`.

###  Como Rodar
1. Certifique-se de estar com o ambiente virtual ativo e o servidor backend rodando.
2. Instale as bibliotecas no arquivo requeriments.txt
3.  Entre na pasta dataset/ e rode o comando abaixo
```bash
python detect_realtime.py
```

### Tecnologias Utilizadas
*   **Ultralytics YOLOv8:** Motor de inferência.
*   **OpenCV:** Manipulação de vídeo e buffers de imagem.
*   **Requests:** Comunicação assíncrona com a API.

---


## Módulo interface aplicação


Esta é a camada de interação com o usuário final. Uma aplicação web desenvolvida para ser intuitiva, rápida e visualmente impactante, servindo como o painel principal entre o cliente e com o totem de autoatendimento caso o mesmo, opte por verificar os proodutos antes de ir ao mercado autonomo 
###  Funcionalidades Principais
*   **Sincronização em Tempo Real:** O carrinho de compras é atualizado instantaneamente assim que a IA detecta ou remove um produto da gôndola.
*   **Interface (UX/UI):** Design baseado em **Glassmorphism**, focada em legibilidade e modernidade.
*   **Gestão de Checkout:** Controle total de itens, cálculo automático de totais e integração com o fluxo de faturamento.
*   **Responsividade Tática:** Interface otimizada para telas touch de totens e quiosques de autoatendimento.
---

### Telas da Aplicação
Abaixo estão as principais interfaces que compõem a jornada do cliente no totem:
| Tela 1: Landing Page (Início) | Tela 2: Totem de Autoatendimento |
| :---: | :---: |
| ![Home Page](TelasAplicacao/tela_inicial.jpg) | ![Market Totem](TelasAplicacao/totem_produtos.jpg) |
| Tela 3: Carrinho em Tempo Real | Tela 4: Confirmação de Checkout |
| :---: | :---: |
| ![Cart Update](TelasAplicacao/totem_carrinho.jpg) | ![Checkout Final](TelasAplicacao/registro_banco.jpg) |
---
### Como o Front-end Funciona
1.  **Escuta de Eventos:** A aplicação React monitora o endpoint de sinalização da câmera em tempo real.
2.  **Processamento de Estado:** Ao receber os dados do script de IA, o sistema atualiza o estado global, adicionando ou removendo produtos do carrinho automaticamente.
3.  **Feedback Visual:** Utiliza micro-animações e efeitos de vidro (Glassmorphism) para indicar mudanças no carrinho, garantindo uma experiência fluida.
4.  **Finalização:** O usuário revisa os itens detectados visualmente e prossegue para a conclusão da compra de forma autônoma.

### Como Rodar
1.  Certifique-se de ter o **Node.js** e o **pnpm** instalados.
2.  Entre na pasta do projeto:
    ```bash
    cd zenix-seguranca-hub
    ```
3.  Instale as dependências:
    ```bash
    pnpm install
    ```
4.  Inicie o servidor de desenvolvimento:
    ```bash
    pnpm dev
    ```
### Tecnologias Utilizadas
*   **React + TypeScript:** Base para construção de interfaces componentes e seguras.
*   **Vite:** Ferramenta de build rápida para desenvolvimento moderno.
*   **CSS / Glassmorphism:** Estilização para efeitos visuais de profundidade e transparência.
*   **Oxanium Font:** Tipografia personalizada para reforçar a identidade visual tecnológica.
---






