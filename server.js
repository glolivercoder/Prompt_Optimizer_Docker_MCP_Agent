/**
 * 🚀 Prompt Optimizer Pro MCP - Servidor HTTP com SQLite
 * Servidor completo com APIs REST e persistência automática
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

// Importa banco de dados
const db = require('./database');

// Função para parse de corpo JSON
function parseJSONBody(req, callback) {
    let body = '';
    req.on('data', chunk => {
        body += chunk.toString();
    });
    req.on('end', () => {
        try {
            const data = body ? JSON.parse(body) : {};
            callback(null, data);
        } catch (error) {
            callback(error);
        }
    });
}

// Função para enviar resposta JSON
function sendJSONResponse(res, statusCode, data) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end(JSON.stringify(data));
}

// Função para enviar resposta de erro
function sendErrorResponse(res, statusCode, message, details = null) {
    const error = { error: message };
    if (details) error.details = details;

    // Log do erro
    db.log('error', `HTTP ${statusCode}: ${message}`, { details });

    sendJSONResponse(res, statusCode, error);
}

// Router de API
function handleAPIRequest(req, res, parsedUrl) {
    const pathname = parsedUrl.pathname;
    const method = req.method;

    // Remove /api prefix
    const apiPath = pathname.replace(/^\/api/, '');

    try {
        // ========== LLM CONFIGS ==========
        if (apiPath === '/llm-configs' && method === 'GET') {
            const configs = db.getAllLLMConfigs();
            sendJSONResponse(res, 200, { configs });

        } else if (apiPath.startsWith('/llm-configs/') && method === 'GET') {
            const provider = apiPath.split('/')[2];
            const config = db.getLLMConfig(provider);
            if (config) {
                sendJSONResponse(res, 200, { config });
            } else {
                sendErrorResponse(res, 404, 'Configuração LLM não encontrada');
            }

        } else if (apiPath === '/llm-configs' && method === 'POST') {
            parseJSONBody(req, (err, data) => {
                if (err) return sendErrorResponse(res, 400, 'JSON inválido');

                try {
                    const id = db.saveLLMConfig(data.provider, data);
                    sendJSONResponse(res, 201, { id, message: 'Configuração salva' });
                } catch (error) {
                    sendErrorResponse(res, 500, 'Erro ao salvar configuração', error.message);
                }
            });

        } else if (apiPath.startsWith('/llm-configs/') && method === 'DELETE') {
            const provider = apiPath.split('/')[2];
            try {
                db.deleteLLMConfig(provider);
                sendJSONResponse(res, 200, { message: 'Configuração removida' });
            } catch (error) {
                sendErrorResponse(res, 500, 'Erro ao remover configuração', error.message);
            }

        // ========== PROMPTS HISTORY ==========
        } else if (apiPath === '/prompts' && method === 'GET') {
            const { searchParams } = parsedUrl;
            const limit = parseInt(searchParams.get('limit')) || 50;
            const offset = parseInt(searchParams.get('offset')) || 0;

            const prompts = db.getPromptsHistory(limit, offset);
            sendJSONResponse(res, 200, { prompts });

        } else if (apiPath === '/prompts' && method === 'POST') {
            parseJSONBody(req, (err, data) => {
                if (err) return sendErrorResponse(res, 400, 'JSON inválido');

                try {
                    const id = db.savePromptHistory(data);
                    sendJSONResponse(res, 201, { id, message: 'Prompt salvo no histórico' });
                } catch (error) {
                    sendErrorResponse(res, 500, 'Erro ao salvar prompt', error.message);
                }
            });

        } else if (apiPath.startsWith('/prompts/') && method === 'GET') {
            const id = parseInt(apiPath.split('/')[2]);
            const prompt = db.getPromptById(id);
            if (prompt) {
                sendJSONResponse(res, 200, { prompt });
            } else {
                sendErrorResponse(res, 404, 'Prompt não encontrado');
            }

        // ========== PRD ANALYSES ==========
        } else if (apiPath === '/prd-analyses' && method === 'GET') {
            const { searchParams } = parsedUrl;
            const limit = parseInt(searchParams.get('limit')) || 20;
            const offset = parseInt(searchParams.get('offset')) || 0;

            const analyses = db.getPRDAnalyses(limit, offset);
            sendJSONResponse(res, 200, { analyses });

        } else if (apiPath === '/prd-analyses' && method === 'POST') {
            parseJSONBody(req, (err, data) => {
                if (err) return sendErrorResponse(res, 400, 'JSON inválido');

                try {
                    const id = db.savePRDAnalysis(data);
                    sendJSONResponse(res, 201, { id, message: 'Análise PRD salva' });
                } catch (error) {
                    sendErrorResponse(res, 500, 'Erro ao salvar análise PRD', error.message);
                }
            });

        // ========== TASKLISTS ==========
        } else if (apiPath === '/tasklists' && method === 'GET') {
            const { searchParams } = parsedUrl;
            const status = searchParams.get('status');
            const limit = parseInt(searchParams.get('limit')) || 20;
            const offset = parseInt(searchParams.get('offset')) || 0;

            const tasklists = db.getTasklists(status, limit, offset);
            sendJSONResponse(res, 200, { tasklists });

        } else if (apiPath === '/tasklists' && method === 'POST') {
            parseJSONBody(req, (err, data) => {
                if (err) return sendErrorResponse(res, 400, 'JSON inválido');

                try {
                    const id = db.saveTasklist(data);
                    sendJSONResponse(res, 201, { id, message: 'Tasklist salva' });
                } catch (error) {
                    sendErrorResponse(res, 500, 'Erro ao salvar tasklist', error.message);
                }
            });

        } else if (apiPath.startsWith('/tasklists/') && method === 'PUT') {
            const id = parseInt(apiPath.split('/')[2]);

            parseJSONBody(req, (err, data) => {
                if (err) return sendErrorResponse(res, 400, 'JSON inválido');

                try {
                    db.updateTasklist(id, data);
                    sendJSONResponse(res, 200, { message: 'Tasklist atualizada' });
                } catch (error) {
                    sendErrorResponse(res, 500, 'Erro ao atualizar tasklist', error.message);
                }
            });

        // ========== PROJECT HISTORY ==========
        } else if (apiPath === '/projects' && method === 'GET') {
            const { searchParams } = parsedUrl;
            const status = searchParams.get('status');
            const limit = parseInt(searchParams.get('limit')) || 20;
            const offset = parseInt(searchParams.get('offset')) || 0;

            const projects = db.getProjectHistory(status, limit, offset);
            sendJSONResponse(res, 200, { projects });

        } else if (apiPath === '/projects' && method === 'POST') {
            parseJSONBody(req, (err, data) => {
                if (err) return sendErrorResponse(res, 400, 'JSON inválido');

                try {
                    const id = db.saveProject(data);
                    sendJSONResponse(res, 201, { id, message: 'Projeto salvo no histórico' });
                } catch (error) {
                    sendErrorResponse(res, 500, 'Erro ao salvar projeto', error.message);
                }
            });

        // ========== SYSTEM SETTINGS ==========
        } else if (apiPath === '/settings' && method === 'GET') {
            const { searchParams } = parsedUrl;
            const key = searchParams.get('key');

            if (key) {
                const value = db.getSystemSetting(key);
                sendJSONResponse(res, 200, { key, value });
            } else {
                const settings = db.getAllSystemSettings();
                sendJSONResponse(res, 200, { settings });
            }

        } else if (apiPath === '/settings' && method === 'POST') {
            parseJSONBody(req, (err, data) => {
                if (err) return sendErrorResponse(res, 400, 'JSON inválido');

                try {
                    db.setSystemSetting(data.key, data.value, data.type, data.description);
                    sendJSONResponse(res, 200, { message: 'Configuração salva' });
                } catch (error) {
                    sendErrorResponse(res, 500, 'Erro ao salvar configuração', error.message);
                }
            });

        // ========== MCP CACHE ==========
        } else if (apiPath === '/cache' && method === 'GET') {
            const { searchParams } = parsedUrl;
            const key = searchParams.get('key');

            if (key) {
                const data = db.getCache(key);
                if (data) {
                    sendJSONResponse(res, 200, { key, data });
                } else {
                    sendErrorResponse(res, 404, 'Cache não encontrado ou expirado');
                }
            } else {
                sendErrorResponse(res, 400, 'Parâmetro key necessário');
            }

        } else if (apiPath === '/cache' && method === 'POST') {
            parseJSONBody(req, (err, data) => {
                if (err) return sendErrorResponse(res, 400, 'JSON inválido');

                try {
                    db.setCache(data.key, data.data, data.ttlMinutes);
                    sendJSONResponse(res, 200, { message: 'Dados salvos no cache' });
                } catch (error) {
                    sendErrorResponse(res, 500, 'Erro ao salvar cache', error.message);
                }
            });

        // ========== DATABASE STATS ==========
        } else if (apiPath === '/db-stats' && method === 'GET') {
            const stats = db.getStats();
            sendJSONResponse(res, 200, { stats });

        // ========== BACKUP/RESTORE ==========
        } else if (apiPath === '/backup' && method === 'POST') {
            try {
                const backupPath = db.backup();
                sendJSONResponse(res, 200, {
                    message: 'Backup criado com sucesso',
                    path: backupPath
                });
            } catch (error) {
                sendErrorResponse(res, 500, 'Erro ao criar backup', error.message);
            }

        } else if (apiPath === '/restore' && method === 'POST') {
            parseJSONBody(req, (err, data) => {
                if (err) return sendErrorResponse(res, 400, 'JSON inválido');

                try {
                    db.restore(data.backupPath);
                    sendJSONResponse(res, 200, { message: 'Backup restaurado com sucesso' });
                } catch (error) {
                    sendErrorResponse(res, 500, 'Erro ao restaurar backup', error.message);
                }
            });

        // ========== MARKET ANALYSIS ==========
        } else if (apiPath === '/market-analysis' && method === 'POST') {
            parseJSONBody(req, (err, data) => {
                if (err) return sendErrorResponse(res, 400, 'JSON inválido');

                // Save market analysis to database
                const analysisId = db.savePRDAnalysis({
                    prdContent: data.query || data.prdContent,
                    domain: 'market',
                    priority: data.priority || 'medium',
                    complexityScore: 0, // Will be calculated
                    recommendedTechStack: data.marketData || {},
                    uxUiValidations: [],
                    mcpInsights: data.analysis || {},
                    providerUsed: 'market-analysis',
                    modelUsed: 'integrated'
                });

                sendJSONResponse(res, 201, { id: analysisId, message: 'Market analysis saved' });
            });

        } else if (apiPath === '/market-searches' && method === 'POST') {
            parseJSONBody(req, (err, searchData) => {
                if (err) return sendErrorResponse(res, 400, 'JSON inválido');

                // Save search data to cache
                db.setCache(`market_search_${Date.now()}`, searchData, 60); // 1 hour TTL

                sendJSONResponse(res, 200, { message: 'Market search cached' });
            });

        } else if (apiPath === '/market-reports' && method === 'GET') {
            const { searchParams } = parsedUrl;
            const limit = parseInt(searchParams.get('limit')) || 10;
            const offset = parseInt(searchParams.get('offset')) || 0;

            // Get market analyses from PRD analyses table
            const analyses = db.getPRDAnalyses(limit, offset);
            const marketReports = analyses.filter(a => a.domain === 'market');

            sendJSONResponse(res, 200, { reports: marketReports });

        // ========== MIGRATION ==========
        } else if (apiPath === '/migrate-localStorage' && method === 'POST') {
            parseJSONBody(req, (err, localStorageData) => {
                if (err) return sendErrorResponse(res, 400, 'JSON inválido');

                try {
                    // Migração de configurações LLM
                    if (localStorageData.llmConfigs) {
                        for (const [provider, config] of Object.entries(localStorageData.llmConfigs)) {
                            db.saveLLMConfig(provider, config);
                        }
                    }

                    // Migração de histórico de prompts
                    if (localStorageData.promptsHistory) {
                        for (const prompt of localStorageData.promptsHistory) {
                            db.savePromptHistory(prompt);
                        }
                    }

                    // Migração de projetos
                    if (localStorageData.projectHistory) {
                        for (const project of localStorageData.projectHistory) {
                            db.saveProject(project);
                        }
                    }

                    // Marca migração como completa
                    db.setSystemSetting('migration_completed_v2', 'true', 'boolean', 'Migração localStorage realizada');

                    sendJSONResponse(res, 200, { message: 'Migração realizada com sucesso' });

                } catch (error) {
                    sendErrorResponse(res, 500, 'Erro na migração', error.message);
                }
            });

        } else {
            sendErrorResponse(res, 404, 'Endpoint API não encontrado');
        }

    } catch (error) {
        sendErrorResponse(res, 500, 'Erro interno do servidor', error.message);
    }
}

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);

    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // Handle API requests
    if (parsedUrl.pathname.startsWith('/api')) {
        return handleAPIRequest(req, res, parsedUrl);
    }

    // Handle static file requests
    let filePath = path.join(__dirname, req.url === '/' ? 'prd-generator (1).html' : req.url);

    // Check if file exists
    fs.access(filePath, fs.constants.F_OK, (err) => {
        if (err) {
            res.writeHead(404);
            res.end('File not found');
            return;
        }

        // Get file extension
        const ext = path.extname(filePath);
        let contentType = 'text/plain';

        switch (ext) {
            case '.html':
                contentType = 'text/html';
                break;
            case '.css':
                contentType = 'text/css';
                break;
            case '.js':
                contentType = 'text/javascript';
                break;
            case '.json':
                contentType = 'application/json';
                break;
        }

        // Read and serve file
        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end('Internal server error');
                return;
            }

            res.writeHead(200, { 'Content-Type': contentType });
            res.end(data);
        });
    });
});

// Inicializa banco de dados e limpa cache expirado
db.init();
db.cleanExpiredCache();

// Log de inicialização
db.log('info', 'Servidor HTTP iniciado com integração SQLite', {
    port: 3000,
    databaseInitialized: true
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🚀 Prompt Optimizer Pro MCP - Server running at http://localhost:${PORT}`);
    console.log(`📝 Frontend: http://localhost:${PORT}`);
    console.log(`🗄️ Database: SQLite (prompt_optimizer.db)`);
    console.log(`🔗 API Endpoints: /api/*`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Encerrando servidor...');

    // Fecha conexão com banco
    db.close();

    server.close(() => {
        console.log('✅ Servidor encerrado com sucesso');
        process.exit(0);
    });
});