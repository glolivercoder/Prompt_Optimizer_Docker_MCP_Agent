/**
 * 🗄️ Database Module - SQLite para Prompt Optimizer Pro MCP
 * Sistema completo de persistência automática de dados
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

class PromptOptimizerDB {
    constructor() {
        this.dbPath = path.join(__dirname, 'prompt_optimizer.db');
        this.db = null;
        this.initialized = false;
    }

    /**
     * Inicializa o banco de dados e cria tabelas se necessário
     */
    init() {
        if (this.initialized) return;

        try {
            // Cria banco se não existir
            this.db = new Database(this.dbPath);

            // Habilita WAL mode para melhor performance
            this.db.pragma('journal_mode = WAL');
            this.db.pragma('synchronous = NORMAL');
            this.db.pragma('cache_size = -64000'); // 64MB cache
            this.db.pragma('foreign_keys = ON');

            // Cria tabelas
            this.createTables();

            // Migração automática de dados do localStorage (se existir)
            this.migrateFromLocalStorage();

            this.initialized = true;
            console.log('✅ Banco de dados inicializado com sucesso');

        } catch (error) {
            console.error('❌ Erro ao inicializar banco de dados:', error);
            throw error;
        }
    }

    /**
     * Cria todas as tabelas do sistema
     */
    createTables() {
        const tables = [
            // Configurações LLM
            `CREATE TABLE IF NOT EXISTS llm_configs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                provider TEXT NOT NULL, -- 'openrouter', 'gemini', 'openai'
                api_key TEXT NOT NULL,
                model TEXT, -- modelo específico (opcional)
                base_url TEXT, -- URL base customizada (opcional)
                max_tokens INTEGER DEFAULT 4000,
                temperature REAL DEFAULT 0.7,
                is_active BOOLEAN DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(provider)
            )`,

            // Histórico de prompts
            `CREATE TABLE IF NOT EXISTS prompts_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                original_prompt TEXT NOT NULL,
                optimized_prompt TEXT,
                optimization_level TEXT DEFAULT 'medium', -- 'basic', 'medium', 'advanced'
                provider_used TEXT, -- provedor LLM usado
                model_used TEXT, -- modelo específico
                tokens_used INTEGER,
                cost_estimate REAL,
                mcp_suggestions TEXT, -- sugestões MCP em JSON
                tags TEXT, -- tags separadas por vírgula
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,

            // Análises PRD
            `CREATE TABLE IF NOT EXISTS prd_analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                prd_content TEXT NOT NULL,
                domain TEXT, -- 'web', 'mobile', 'desktop', 'api'
                priority TEXT DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
                complexity_score INTEGER, -- 1-10
                recommended_tech_stack TEXT, -- JSON com tecnologias recomendadas
                ui_framework TEXT, -- framework UI recomendado
                architecture_type TEXT, -- 'monolithic', 'microservices', 'serverless'
                estimated_effort_days INTEGER,
                estimated_cost REAL,
                ux_ui_validations TEXT, -- JSON com validações UX/UI
                mcp_insights TEXT, -- insights do MCP em JSON
                provider_used TEXT,
                model_used TEXT,
                tokens_used INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,

            // Tasklists
            `CREATE TABLE IF NOT EXISTS tasklists (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                prd_analysis_id INTEGER, -- referência à análise PRD
                title TEXT NOT NULL,
                description TEXT,
                tasks_json TEXT NOT NULL, -- JSON array com tarefas
                current_task_index INTEGER DEFAULT 0,
                completed_tasks INTEGER DEFAULT 0,
                total_tasks INTEGER DEFAULT 0,
                progress_percentage REAL DEFAULT 0,
                status TEXT DEFAULT 'active', -- 'active', 'completed', 'paused'
                estimated_completion_date DATE,
                actual_completion_date DATE,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (prd_analysis_id) REFERENCES prd_analyses(id) ON DELETE CASCADE
            )`,

            // Histórico de projetos
            `CREATE TABLE IF NOT EXISTS project_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_name TEXT,
                prd_analysis_id INTEGER,
                tasklist_id INTEGER,
                vscode_conversation TEXT, -- conversa capturada do VSCode
                notes TEXT,
                status TEXT DEFAULT 'active', -- 'active', 'completed', 'archived'
                tags TEXT, -- tags do projeto
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (prd_analysis_id) REFERENCES prd_analyses(id) ON DELETE SET NULL,
                FOREIGN KEY (tasklist_id) REFERENCES tasklists(id) ON DELETE SET NULL
            )`,

            // Configurações do sistema
            `CREATE TABLE IF NOT EXISTS system_settings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                setting_key TEXT NOT NULL UNIQUE,
                setting_value TEXT,
                setting_type TEXT DEFAULT 'string', -- 'string', 'number', 'boolean', 'json'
                description TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,

            // Cache de pesquisa MCP
            `CREATE TABLE IF NOT EXISTS mcp_cache (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                cache_key TEXT NOT NULL UNIQUE,
                cache_data TEXT NOT NULL, -- JSON
                expires_at DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,

            // Logs do sistema
            `CREATE TABLE IF NOT EXISTS system_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                level TEXT NOT NULL, -- 'info', 'warning', 'error'
                message TEXT NOT NULL,
                context TEXT, -- JSON adicional
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`
        ];

        // Executa criação de tabelas
        tables.forEach(sql => {
            this.db.exec(sql);
        });

        // Cria índices para melhor performance
        this.createIndexes();
    }

    /**
     * Cria índices para otimizar consultas
     */
    createIndexes() {
        const indexes = [
            'CREATE INDEX IF NOT EXISTS idx_llm_configs_provider ON llm_configs(provider)',
            'CREATE INDEX IF NOT EXISTS idx_prompts_created ON prompts_history(created_at)',
            'CREATE INDEX IF NOT EXISTS idx_prd_domain ON prd_analyses(domain)',
            'CREATE INDEX IF NOT EXISTS idx_tasklists_status ON tasklists(status)',
            'CREATE INDEX IF NOT EXISTS idx_projects_status ON project_history(status)',
            'CREATE INDEX IF NOT EXISTS idx_settings_key ON system_settings(setting_key)',
            'CREATE INDEX IF NOT EXISTS idx_cache_key ON mcp_cache(cache_key)',
            'CREATE INDEX IF NOT EXISTS idx_logs_level ON system_logs(level)',
            'CREATE INDEX IF NOT EXISTS idx_logs_created ON system_logs(created_at)'
        ];

        indexes.forEach(sql => {
            this.db.exec(sql);
        });
    }

    /**
     * Migração automática de dados do localStorage
     */
    migrateFromLocalStorage() {
        try {
            // Verifica se já foi migrado
            const migrationKey = 'migration_completed_v2';
            const migrationDone = this.getSystemSetting(migrationKey);

            if (migrationDone) {
                console.log('ℹ️ Migração já realizada anteriormente');
                return;
            }

            console.log('🔄 Iniciando migração de dados do localStorage...');

            // Tenta ler dados do localStorage via arquivo temporário (simulação)
            // Nota: localStorage não está disponível aqui, mas podemos criar
            // uma função para ser chamada do frontend

            // Marca migração como completa
            this.setSystemSetting(migrationKey, 'true', 'boolean', 'Migração v2.0 realizada');

            console.log('✅ Migração preparada (será executada pelo frontend)');

        } catch (error) {
            console.error('❌ Erro na migração:', error);
        }
    }

    // ========== LLM CONFIGS ==========

    /**
     * Salva configuração LLM
     */
    saveLLMConfig(provider, config) {
        const sql = `
            INSERT OR REPLACE INTO llm_configs
            (provider, api_key, model, base_url, max_tokens, temperature, is_active, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        `;

        const stmt = this.db.prepare(sql);
        const result = stmt.run(
            provider,
            config.apiKey || config.api_key,
            config.model,
            config.baseUrl || config.base_url,
            config.maxTokens || config.max_tokens || 4000,
            config.temperature || 0.7,
            config.isActive || config.is_active ? 1 : 0
        );

        return result.lastInsertRowid;
    }

    /**
     * Busca configuração LLM
     */
    getLLMConfig(provider) {
        const sql = 'SELECT * FROM llm_configs WHERE provider = ?';
        const stmt = this.db.prepare(sql);
        const row = stmt.get(provider);

        if (row) {
            return {
                id: row.id,
                provider: row.provider,
                apiKey: row.api_key,
                model: row.model,
                baseUrl: row.base_url,
                maxTokens: row.max_tokens,
                temperature: row.temperature,
                isActive: Boolean(row.is_active),
                createdAt: row.created_at,
                updatedAt: row.updated_at
            };
        }
        return null;
    }

    /**
     * Lista todas as configurações LLM
     */
    getAllLLMConfigs() {
        const sql = 'SELECT * FROM llm_configs ORDER BY provider';
        const stmt = this.db.prepare(sql);
        const rows = stmt.all();

        return rows.map(row => ({
            id: row.id,
            provider: row.provider,
            apiKey: row.api_key,
            model: row.model,
            baseUrl: row.base_url,
            maxTokens: row.max_tokens,
            temperature: row.temperature,
            isActive: Boolean(row.is_active),
            createdAt: row.created_at,
            updatedAt: row.updated_at
        }));
    }

    /**
     * Remove configuração LLM
     */
    deleteLLMConfig(provider) {
        const sql = 'DELETE FROM llm_configs WHERE provider = ?';
        const stmt = this.db.prepare(sql);
        return stmt.run(provider);
    }

    // ========== PROMPTS HISTORY ==========

    /**
     * Salva prompt no histórico
     */
    savePromptHistory(promptData) {
        const sql = `
            INSERT INTO prompts_history
            (original_prompt, optimized_prompt, optimization_level, provider_used,
             model_used, tokens_used, cost_estimate, mcp_suggestions, tags, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        `;

        const stmt = this.db.prepare(sql);
        const result = stmt.run(
            promptData.originalPrompt,
            promptData.optimizedPrompt,
            promptData.optimizationLevel || 'medium',
            promptData.providerUsed,
            promptData.modelUsed,
            promptData.tokensUsed,
            promptData.costEstimate,
            JSON.stringify(promptData.mcpSuggestions || []),
            promptData.tags ? promptData.tags.join(',') : null
        );

        return result.lastInsertRowid;
    }

    /**
     * Busca histórico de prompts
     */
    getPromptsHistory(limit = 50, offset = 0) {
        const sql = `
            SELECT * FROM prompts_history
            ORDER BY created_at DESC
            LIMIT ? OFFSET ?
        `;
        const stmt = this.db.prepare(sql);
        const rows = stmt.all(limit, offset);

        return rows.map(row => ({
            id: row.id,
            originalPrompt: row.original_prompt,
            optimizedPrompt: row.optimized_prompt,
            optimizationLevel: row.optimization_level,
            providerUsed: row.provider_used,
            modelUsed: row.model_used,
            tokensUsed: row.tokens_used,
            costEstimate: row.cost_estimate,
            mcpSuggestions: JSON.parse(row.mcp_suggestions || '[]'),
            tags: row.tags ? row.tags.split(',').map(t => t.trim()) : [],
            createdAt: row.created_at,
            updatedAt: row.updated_at
        }));
    }

    /**
     * Busca prompt por ID
     */
    getPromptById(id) {
        const sql = 'SELECT * FROM prompts_history WHERE id = ?';
        const stmt = this.db.prepare(sql);
        const row = stmt.get(id);

        if (row) {
            return {
                id: row.id,
                originalPrompt: row.original_prompt,
                optimizedPrompt: row.optimized_prompt,
                optimizationLevel: row.optimization_level,
                providerUsed: row.provider_used,
                modelUsed: row.model_used,
                tokensUsed: row.tokens_used,
                costEstimate: row.cost_estimate,
                mcpSuggestions: JSON.parse(row.mcp_suggestions || '[]'),
                tags: row.tags ? row.tags.split(',').map(t => t.trim()) : [],
                createdAt: row.created_at,
                updatedAt: row.updated_at
            };
        }
        return null;
    }

    // ========== PRD ANALYSES ==========

    /**
     * Salva análise PRD
     */
    savePRDAnalysis(prdData) {
        const sql = `
            INSERT INTO prd_analyses
            (prd_content, domain, priority, complexity_score, recommended_tech_stack,
             ui_framework, architecture_type, estimated_effort_days, estimated_cost,
             ux_ui_validations, mcp_insights, provider_used, model_used, tokens_used, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        `;

        const stmt = this.db.prepare(sql);
        const result = stmt.run(
            prdData.prdContent,
            prdData.domain,
            prdData.priority || 'medium',
            prdData.complexityScore,
            JSON.stringify(prdData.recommendedTechStack || {}),
            prdData.uiFramework,
            prdData.architectureType,
            prdData.estimatedEffortDays,
            prdData.estimatedCost,
            JSON.stringify(prdData.uxUiValidations || []),
            JSON.stringify(prdData.mcpInsights || {}),
            prdData.providerUsed,
            prdData.modelUsed,
            prdData.tokensUsed
        );

        return result.lastInsertRowid;
    }

    /**
     * Busca análises PRD
     */
    getPRDAnalyses(limit = 20, offset = 0) {
        const sql = `
            SELECT * FROM prd_analyses
            ORDER BY created_at DESC
            LIMIT ? OFFSET ?
        `;
        const stmt = this.db.prepare(sql);
        const rows = stmt.all(limit, offset);

        return rows.map(row => ({
            id: row.id,
            prdContent: row.prd_content,
            domain: row.domain,
            priority: row.priority,
            complexityScore: row.complexity_score,
            recommendedTechStack: JSON.parse(row.recommended_tech_stack || '{}'),
            uiFramework: row.ui_framework,
            architectureType: row.architecture_type,
            estimatedEffortDays: row.estimated_effort_days,
            estimatedCost: row.estimated_cost,
            uxUiValidations: JSON.parse(row.ux_ui_validations || '[]'),
            mcpInsights: JSON.parse(row.mcp_insights || '{}'),
            providerUsed: row.provider_used,
            modelUsed: row.model_used,
            tokensUsed: row.tokens_used,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        }));
    }

    // ========== TASKLISTS ==========

    /**
     * Salva tasklist
     */
    saveTasklist(tasklistData) {
        const sql = `
            INSERT INTO tasklists
            (prd_analysis_id, title, description, tasks_json, current_task_index,
             completed_tasks, total_tasks, progress_percentage, status,
             estimated_completion_date, actual_completion_date, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        `;

        const stmt = this.db.prepare(sql);
        const result = stmt.run(
            tasklistData.prdAnalysisId,
            tasklistData.title,
            tasklistData.description,
            JSON.stringify(tasklistData.tasks || []),
            tasklistData.currentTaskIndex || 0,
            tasklistData.completedTasks || 0,
            tasklistData.totalTasks || 0,
            tasklistData.progressPercentage || 0,
            tasklistData.status || 'active',
            tasklistData.estimatedCompletionDate,
            tasklistData.actualCompletionDate
        );

        return result.lastInsertRowid;
    }

    /**
     * Atualiza tasklist
     */
    updateTasklist(id, updates) {
        const fields = [];
        const values = [];

        if (updates.currentTaskIndex !== undefined) {
            fields.push('current_task_index = ?');
            values.push(updates.currentTaskIndex);
        }
        if (updates.completedTasks !== undefined) {
            fields.push('completed_tasks = ?');
            values.push(updates.completedTasks);
        }
        if (updates.progressPercentage !== undefined) {
            fields.push('progress_percentage = ?');
            values.push(updates.progressPercentage);
        }
        if (updates.status !== undefined) {
            fields.push('status = ?');
            values.push(updates.status);
        }
        if (updates.actualCompletionDate !== undefined) {
            fields.push('actual_completion_date = ?');
            values.push(updates.actualCompletionDate);
        }
        if (updates.tasksJson !== undefined) {
            fields.push('tasks_json = ?');
            values.push(JSON.stringify(updates.tasksJson));
        }

        if (fields.length === 0) return;

        fields.push('updated_at = CURRENT_TIMESTAMP');
        values.push(id);

        const sql = `UPDATE tasklists SET ${fields.join(', ')} WHERE id = ?`;
        const stmt = this.db.prepare(sql);
        return stmt.run(...values);
    }

    /**
     * Busca tasklists
     */
    getTasklists(status = null, limit = 20, offset = 0) {
        let sql = `
            SELECT t.*, p.domain, p.recommended_tech_stack
            FROM tasklists t
            LEFT JOIN prd_analyses p ON t.prd_analysis_id = p.id
        `;
        const params = [];

        if (status) {
            sql += ' WHERE t.status = ?';
            params.push(status);
        }

        sql += ' ORDER BY t.created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const stmt = this.db.prepare(sql);
        const rows = stmt.all(...params);

        return rows.map(row => ({
            id: row.id,
            prdAnalysisId: row.prd_analysis_id,
            title: row.title,
            description: row.description,
            tasks: JSON.parse(row.tasks_json || '[]'),
            currentTaskIndex: row.current_task_index,
            completedTasks: row.completed_tasks,
            totalTasks: row.total_tasks,
            progressPercentage: row.progress_percentage,
            status: row.status,
            estimatedCompletionDate: row.estimated_completion_date,
            actualCompletionDate: row.actual_completion_date,
            prdDomain: row.domain,
            prdTechStack: JSON.parse(row.recommended_tech_stack || '{}'),
            createdAt: row.created_at,
            updatedAt: row.updated_at
        }));
    }

    // ========== PROJECT HISTORY ==========

    /**
     * Salva projeto no histórico
     */
    saveProject(projectData) {
        const sql = `
            INSERT INTO project_history
            (project_name, prd_analysis_id, tasklist_id, vscode_conversation,
             notes, status, tags, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        `;

        const stmt = this.db.prepare(sql);
        const result = stmt.run(
            projectData.projectName,
            projectData.prdAnalysisId,
            projectData.tasklistId,
            projectData.vscodeConversation,
            projectData.notes,
            projectData.status || 'active',
            projectData.tags ? projectData.tags.join(',') : null
        );

        return result.lastInsertRowid;
    }

    /**
     * Busca histórico de projetos
     */
    getProjectHistory(status = null, limit = 20, offset = 0) {
        let sql = `
            SELECT p.*, prd.domain, prd.recommended_tech_stack, t.title as tasklist_title
            FROM project_history p
            LEFT JOIN prd_analyses prd ON p.prd_analysis_id = prd.id
            LEFT JOIN tasklists t ON p.tasklist_id = t.id
        `;
        const params = [];

        if (status) {
            sql += ' WHERE p.status = ?';
            params.push(status);
        }

        sql += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const stmt = this.db.prepare(sql);
        const rows = stmt.all(...params);

        return rows.map(row => ({
            id: row.id,
            projectName: row.project_name,
            prdAnalysisId: row.prd_analysis_id,
            tasklistId: row.tasklist_id,
            vscodeConversation: row.vscode_conversation,
            notes: row.notes,
            status: row.status,
            tags: row.tags ? row.tags.split(',').map(t => t.trim()) : [],
            prdDomain: row.domain,
            prdTechStack: JSON.parse(row.recommended_tech_stack || '{}'),
            tasklistTitle: row.tasklist_title,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        }));
    }

    // ========== SYSTEM SETTINGS ==========

    /**
     * Define configuração do sistema
     */
    setSystemSetting(key, value, type = 'string', description = '') {
        const sql = `
            INSERT OR REPLACE INTO system_settings
            (setting_key, setting_value, setting_type, description, updated_at)
            VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
        `;

        const stmt = this.db.prepare(sql);
        return stmt.run(key, String(value), type, description);
    }

    /**
     * Busca configuração do sistema
     */
    getSystemSetting(key) {
        const sql = 'SELECT * FROM system_settings WHERE setting_key = ?';
        const stmt = this.db.prepare(sql);
        const row = stmt.get(key);

        if (row) {
            let value = row.setting_value;
            switch (row.setting_type) {
                case 'number':
                    value = Number(value);
                    break;
                case 'boolean':
                    value = value === 'true';
                    break;
                case 'json':
                    try {
                        value = JSON.parse(value);
                    } catch (e) {
                        value = null;
                    }
                    break;
            }
            return value;
        }
        return null;
    }

    /**
     * Lista todas as configurações
     */
    getAllSystemSettings() {
        const sql = 'SELECT * FROM system_settings ORDER BY setting_key';
        const stmt = this.db.prepare(sql);
        const rows = stmt.all();

        return rows.map(row => ({
            key: row.setting_key,
            value: row.setting_value,
            type: row.setting_type,
            description: row.description,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        }));
    }

    // ========== MCP CACHE ==========

    /**
     * Salva no cache MCP
     */
    setCache(key, data, ttlMinutes = 60) {
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + ttlMinutes);

        const sql = `
            INSERT OR REPLACE INTO mcp_cache
            (cache_key, cache_data, expires_at, updated_at)
            VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        `;

        const stmt = this.db.prepare(sql);
        return stmt.run(key, JSON.stringify(data), expiresAt.toISOString());
    }

    /**
     * Busca do cache MCP
     */
    getCache(key) {
        const sql = 'SELECT * FROM mcp_cache WHERE cache_key = ? AND expires_at > CURRENT_TIMESTAMP';
        const stmt = this.db.prepare(sql);
        const row = stmt.get(key);

        if (row) {
            try {
                return JSON.parse(row.cache_data);
            } catch (e) {
                return null;
            }
        }
        return null;
    }

    /**
     * Limpa cache expirado
     */
    cleanExpiredCache() {
        const sql = 'DELETE FROM mcp_cache WHERE expires_at <= CURRENT_TIMESTAMP';
        const stmt = this.db.prepare(sql);
        return stmt.run();
    }

    // ========== LOGGING ==========

    /**
     * Registra log no sistema
     */
    log(level, message, context = {}) {
        const sql = 'INSERT INTO system_logs (level, message, context) VALUES (?, ?, ?)';

        const stmt = this.db.prepare(sql);
        stmt.run(level, message, JSON.stringify(context));

        // Também log no console
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] ${level.toUpperCase()}: ${message}`);
    }

    // ========== UTILITIES ==========

    /**
     * Executa backup do banco
     */
    backup(backupPath = null) {
        if (!backupPath) {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            backupPath = path.join(__dirname, `backup-${timestamp}.db`);
        }

        // Fecha conexão atual
        this.db.close();

        // Copia arquivo
        fs.copyFileSync(this.dbPath, backupPath);

        // Reabre conexão
        this.db = new Database(this.dbPath);
        this.db.pragma('journal_mode = WAL');

        return backupPath;
    }

    /**
     * Restaura backup
     */
    restore(backupPath) {
        if (!fs.existsSync(backupPath)) {
            throw new Error('Arquivo de backup não encontrado');
        }

        // Fecha conexão atual
        this.db.close();

        // Restaura backup
        fs.copyFileSync(backupPath, this.dbPath);

        // Reabre conexão
        this.db = new Database(this.dbPath);
        this.db.pragma('journal_mode = WAL');

        return true;
    }

    /**
     * Fecha conexão com banco
     */
    close() {
        if (this.db) {
            this.db.close();
            this.db = null;
            this.initialized = false;
        }
    }

    /**
     * Obtém estatísticas do banco
     */
    getStats() {
        const stats = {};

        // Conta registros em cada tabela
        const tables = [
            'llm_configs', 'prompts_history', 'prd_analyses',
            'tasklists', 'project_history', 'system_settings',
            'mcp_cache', 'system_logs'
        ];

        tables.forEach(table => {
            const result = this.db.prepare(`SELECT COUNT(*) as count FROM ${table}`).get();
            stats[table] = result.count;
        });

        // Tamanho do arquivo
        try {
            const fileStats = fs.statSync(this.dbPath);
            stats.fileSize = fileStats.size;
            stats.fileSizeFormatted = `${(fileStats.size / 1024 / 1024).toFixed(2)} MB`;
        } catch (e) {
            stats.fileSize = 0;
            stats.fileSizeFormatted = '0 MB';
        }

        return stats;
    }
}

// Exporta instância singleton
const db = new PromptOptimizerDB();

module.exports = db;