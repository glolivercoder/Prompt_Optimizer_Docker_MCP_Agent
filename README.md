# 🚀 Prompt Optimizer Pro MCP

**Sistema de Otimização de Prompts com IA + MCP Gateway - Zero Alucinações**

[![Docker MCP](https://img.shields.io/badge/Docker-MCP-blue)](https://github.com/docker/mcp-gateway)
[![MCP Compatible](https://img.shields.io/badge/MCP-Compatible-green)](https://spec.modelcontextprotocol.io/)

## 📋 Visão Geral

O **Prompt Optimizer Pro MCP** é um sistema completo para desenvolvimento orientado por PRD (Product Requirements Document) que combina:

- 🎯 **Otimizador Decisivo** - Escolhe tecnologia DEFINITIVA baseada no contexto
- 📊 **Market Analysis Pro** - Pesquisa de mercado com MCP DuckDuckGo
- ✅ **Tasklist Interativa** - Player de desenvolvimento com acompanhamento visual
- 📚 **Histórico Automático** - Salva tudo automaticamente com captura VSCode
- 🧠 **MCP Context7** - Zero alucinações através de validação factual
- 🐳 **MCP Gateway** - 63+ ferramentas em containers Docker seguros

## ✨ Funcionalidades Principais

### 🎯 Otimizador Incisivo
- **Não mais "use X ou Y"** - Escolhe UMA tecnologia definitiva
- **Análise contextual** baseada em domínio, prioridade e complexidade
- **Recomendações objetivas** com justificativas claras

### ✅ Tasklist Interativa
- **Player de desenvolvimento** com navegação anterior/próximo
- **Barra de progresso** visual em tempo real
- **Tarefas específicas** com dicas e dependências
- **Rastreamento de conclusão** salvo automaticamente

### 📊 Market Analysis Pro
- **Pesquisa MCP-powered** usando DuckDuckGo e Context7
- **Análise de concorrentes** com dados reais
- **Tendências de mercado** e previsões
- **SWOT Analysis** automática
- **Relatórios salvos** no banco de dados

### 📚 Histórico Completo
- **Salvamento automático** de prompts, PRDs e tasklists
- **Captura VSCode** de conversas em tempo real
- **Busca e filtros** avançados
- **Export/Import** de dados históricos

### 🧠 Integração MCP Completa
- **8 servidores MCP** rodando em Docker
- **63 ferramentas** disponíveis via Gateway
- **Context7** para validação factual
- **DuckDuckGo** para pesquisa inteligente
- **GitHub, Filesystem, Playwright** e mais

## 🚀 Instalação Rápida

### Pré-requisitos
- ✅ **Docker Desktop** (com MCP Toolkit habilitado)
- ✅ **Node.js** 18+ instalado
- ✅ **Docker MCP Plugin** instalado

### Verificação de Pré-requisitos
```bash
# Verificar Docker
docker --version

# Verificar Node.js
node --version

# Verificar Docker MCP Plugin
docker mcp --help
```

## 🏃‍♂️ Como Usar

### 1. Iniciar Sistema (Automático)
```bash
# Execute o arquivo batch
INICIAR_Prompt_Optimizer_MCP.bat
```
**O que acontece:**
- ✅ Verifica pré-requisitos automaticamente
- 🌐 Inicia servidor web (porta 3000)
- 🐳 Inicia MCP Gateway (porta 8080)
- 🌍 Abre navegador automaticamente

### 2. Configurar LLMs
1. Abra: http://localhost:3000
2. Vá para aba **"🤖 Agent Configuration"**
3. Configure suas chaves API:
   - OpenRouter
   - Google Gemini
   - OpenAI

### 3. Analisar Mercado (Opcional)
1. Vá para aba **"📊 Market Analysis"**
2. Digite consulta ou use **"Usar PRD Atual"**
3. Configure profundidade, região e período
4. Clique **"🔍 Analisar Mercado"**
5. Veja concorrentes, tendências e SWOT

### 4. Analisar PRD
1. Vá para aba **"📝 PRD Input"**
2. Cole seu documento PRD
3. Selecione nível de otimização, domínio e prioridade
4. Clique **"🔍 Analisar PRD"**
5. Veja métricas e tecnologia DEFINITIVA recomendada

### 5. Otimizar Prompts
1. Vá para aba **"🎯 Prompt Optimizer"**
2. Digite o prompt original
3. Clique **"🚀 Otimizar Prompt"**
4. Receba sugestões MCP específicas

### 6. Acompanhar Desenvolvimento
1. Vá para aba **"✅ Interactive Tasklist"**
2. Clique **"🚀 Gerar Tasklist Interativa"**
3. Use o **player** para navegar tarefas
4. Marque tarefas como concluídas

### 7. Ver Histórico
1. Vá para aba **"📚 Project History"**
2. Veja timeline cronológica
3. Use filtros para buscar
4. Exporte dados se necessário

## 🛑 Parar Sistema

```bash
# Execute o arquivo batch
PARAR_Serviços.bat
```

**Para:**
- ✅ Parar servidor Node.js
- 🐳 Parar containers MCP
- 🧹 Limpar containers parados

## 🏗️ Arquitetura Técnica

```
┌─────────────────┐    ┌─────────────────┐
│   Frontend      │────│   Backend       │
│   (HTML/JS)     │    │   (Node.js)     │
│   Port: 3000    │    │   Port: 8080    │
└─────────────────┘    └─────────────────┘
         │                       │
         └───────────────────────┘
                 │
          ┌─────────────────┐
          │ MCP Gateway     │
          │ (Docker)        │
          │ 63+ Tools       │
          └─────────────────┘
                 │
        ┌─────────────────┐
        │ MCP Servers     │
        │ (Docker)        │
        │ Context7, DDG,  │
        │ GitHub, etc.    │
        └─────────────────┘
```

## 🔧 Configuração Avançada

### Configurar Secrets MCP
```bash
# Configurar API keys para MCPs que precisam
docker mcp secret set github.personal_access_token "your-token"
docker mcp secret set brave.api_key "your-key"
```

### Habilitar Novos MCPs
```bash
# Ver catálogo disponível
docker mcp catalog show docker-mcp

# Habilitar novo servidor
docker mcp server enable brave-search

# Reiniciar gateway
docker mcp gateway restart
```

### Personalizar Configurações
Edite `server.js` para:
- Alterar portas
- Modificar CORS settings
- Customizar comportamento

## 📊 Métricas e Monitoramento

### Dashboard MCP
- **63 ferramentas** disponíveis
- **8 servidores** ativos
- **Zero alucinações** com Context7
- **Cache inteligente** de respostas
- **Histórico completo** salvo

### Logs e Debugging
```bash
# Ver logs MCP Gateway
docker logs $(docker ps -q --filter "label=docker-mcp")

# Ver containers ativos
docker ps --filter "label=docker-mcp"
```

## 🎯 Casos de Uso

### Desenvolvimento Web
1. Cole PRD de aplicação web
2. Receba: **React + Material-UI + Node.js + PostgreSQL**
3. Tasklist guiada para implementação
4. Histórico de decisões tomadas

### Aplicação Mobile
1. Cole PRD de app mobile
2. Receba: **React Native + Paper + SQLite**
3. Checklist específico para mobile
4. Integração com ferramentas nativas

### Sistema Enterprise
1. Cole PRD corporativo
2. Receba: **React + Ant Design + Java Spring + PostgreSQL**
3. Tasklist enterprise-grade
4. Validações de segurança incluídas

## 🤝 Integração com IDEs

### VSCode / Cursor / Windsurf
O sistema está pronto para integração via:
- **MCP Gateway streaming** na porta 8080
- **Protocolo STDIO** para comunicação direta
- **WebSocket** para atualizações em tempo real

### Extensões Futuras
- Captura automática de conversas
- Sincronização bidirecional
- Integração com Git workflows
- Dashboards de progresso em tempo real

## 💾 Backup e Recuperação

### 📦 Criar Backup
O sistema cria automaticamente backups dos arquivos principais em `backup/`:

```bash
# Estrutura do backup
backup/
├── prd-generator (1).html      # Frontend principal
├── server.js                   # Backend Node.js
├── .env                        # Configurações
├── INICIAR_Prompt_Optimizer_MCP.bat
├── INICIAR_Prompt_Optimizer_MCP.ps1
├── PARAR_Serviços.bat
├── README.md                   # Documentação
├── mcp-research/               # Dados de pesquisa
│   ├── design/laws-of-ux.json
│   └── javascript/
│       ├── ant-design.json
│       ├── material-ui.json
│       └── react.json
└── BACKUP_MANIFEST.md          # Manifesto do backup
```

### 🔄 Restaurar Backup
Para restaurar o sistema de um backup:

1. **Pare o sistema atual:**
   ```bash
   PARAR_Serviços.bat
   ```

2. **Restaure os arquivos:**
   ```bash
   # Copie arquivos da pasta backup para o diretório raiz
   copy backup\*.* .
   xcopy backup\mcp-research mcp-research /E /I /Y
   ```

3. **Reinicie o sistema:**
   ```bash
   INICIAR_Prompt_Optimizer_MCP.bat
   ```

### 📋 Backup Automático
- ✅ Criado automaticamente durante desenvolvimento
- ✅ Inclui todos os arquivos essenciais
- ✅ Preserva configurações e dados de pesquisa
- ✅ Documentação completa incluída

## 🐛 Troubleshooting

### Servidor não inicia
```bash
# Verificar portas livres
netstat -ano | findstr :3000
netstat -ano | findstr :8080

# Matar processos usando portas
taskkill /PID <PID> /F
```

### MCP Gateway falha
```bash
# Resetar configuração
docker mcp config reset

# Reabilitar servidores
docker mcp server reset
docker mcp server enable context7 duckduckgo filesystem github
```

### CORS Issues
```bash
# O sistema inclui servidor HTTP dedicado
# Se ainda houver problemas, verifique server.js
node server.js
```

## 📈 Roadmap

### Próximas Funcionalidades
- [ ] **Auto-instalação MCP** baseada em necessidades detectadas
- [ ] **Integração VSCode nativa** com extensão dedicada
- [ ] **Dashboards em tempo real** para equipes
- [ ] **Templates PRD** pré-configurados
- [ ] **Integração CI/CD** automática

### Melhorias Planejadas
- [ ] **LLM local** com Ollama integration
- [ ] **Multi-idioma** para documentação
- [ ] **Integração Git** automática
- [ ] **Analytics avançado** de uso
- [ ] **APIs REST** para integração externa

## 📄 Licença

Este projeto é distribuído sob a licença MIT. Veja o arquivo `LICENSE` para detalhes.

## 🤝 Contribuição

Contribuições são bem-vindas! Por favor:

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📞 Suporte

- 📧 **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- 💬 **Discussões**: [GitHub Discussions](https://github.com/your-repo/discussions)
- 📖 **Documentação**: [Docker MCP](https://docs.docker.com/desktop/mcp/)
- 🧠 **MCP Spec**: [Model Context Protocol](https://spec.modelcontextprotocol.io/)

---

**🚀 Pronto para revolucionar seu desenvolvimento com IA + MCP!**

Execute `INICIAR_Prompt_Optimizer_MCP.bat` e comece a otimizar seus projetos hoje mesmo.