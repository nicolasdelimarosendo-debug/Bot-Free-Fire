const fs = require('fs');
const path = require('path');
const { MessageFlags } = require('discord.js');

// Caminho do arquivo JSON
const invitesPath = path.join(__dirname, 'invites.json');

// Função para garantir que o arquivo existe e é válido
function ensureValidFile() {
    try {
        if (!fs.existsSync(invitesPath)) {
            const defaultData = { usuarios: {}, convitesRegistrados: {} };
            fs.writeFileSync(invitesPath, JSON.stringify(defaultData, null, 2));
            console.log('📁 Arquivo invites.json criado com sucesso!');
            return defaultData;
        }
        
        // Tentar ler e validar o JSON
        const content = fs.readFileSync(invitesPath, 'utf8');
        if (!content || content.trim() === '') {
            throw new Error('Arquivo vazio');
        }
        
        const parsed = JSON.parse(content);
        if (!parsed.usuarios) parsed.usuarios = {};
        if (!parsed.convitesRegistrados) parsed.convitesRegistrados = {};
        
        return parsed;
    } catch (error) {
        console.error('❌ Arquivo invites.json corrompido, recriando...', error.message);
        // Backup do arquivo corrompido
        if (fs.existsSync(invitesPath)) {
            const backupPath = invitesPath + '.backup';
            fs.copyFileSync(invitesPath, backupPath);
            console.log(`📁 Backup criado em ${backupPath}`);
        }
        
        const defaultData = { usuarios: {}, convitesRegistrados: {} };
        fs.writeFileSync(invitesPath, JSON.stringify(defaultData, null, 2));
        console.log('✅ invites.json recriado com sucesso!');
        return defaultData;
    }
}

// Carregar dados dos convites
function loadInvitesData() {
    try {
        return ensureValidFile();
    } catch (error) {
        console.error('Erro ao carregar invites.json:', error);
        return { usuarios: {}, convitesRegistrados: {} };
    }
}

// Salvar dados dos convites
function saveInvitesData(data) {
    try {
        ensureValidFile();
        fs.writeFileSync(invitesPath, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Erro ao salvar invites.json:', error);
        return false;
    }
}

// Inicializar usuário no sistema
function initUser(userId) {
    const data = loadInvitesData();
    if (!data.usuarios[userId]) {
        data.usuarios[userId] = {
            convites: 0,
            convidados: [],
            alertaRecebido: false,
            recompensaRecebida: false,
            createdAt: Date.now()
        };
        saveInvitesData(data);
        console.log(`📝 Usuário ${userId} inicializado no sistema de convites`);
    }
    return data.usuarios[userId];
}

// Registrar convite
async function registrarConvite(convidadoId, convidadorId, client) {
    if (convidadoId === convidadorId) {
        return { success: false, message: "Você não pode convidar a si mesmo!" };
    }
    
    const data = loadInvitesData();
    
    const conviteKey = `${convidadoId}_${convidadorId}`;
    if (data.convitesRegistrados[conviteKey]) {
        return { success: false, message: "Este convite já foi registrado!" };
    }
    
    if (!data.usuarios[convidadorId]) {
        data.usuarios[convidadorId] = {
            convites: 0,
            convidados: [],
            alertaRecebido: false,
            recompensaRecebida: false,
            createdAt: Date.now()
        };
    }
    
    if (data.usuarios[convidadorId].convidados.includes(convidadoId)) {
        return { success: false, message: "Este usuário já foi convidado por você!" };
    }
    
    data.convitesRegistrados[conviteKey] = {
        convidadoId: convidadoId,
        convidadorId: convidadorId,
        data: Date.now()
    };
    
    data.usuarios[convidadorId].convites++;
    data.usuarios[convidadorId].convidados.push(convidadoId);
    
    saveInvitesData(data);
    
    return { 
        success: true, 
        message: "Convite registrado com sucesso!",
        totalConvites: data.usuarios[convidadorId].convites
    };
}

// Adicionar convite manualmente
async function adicionarConviteManual(convidadorId, quantidade, client) {
    console.log(`📝 Adicionando ${quantidade} convites manualmente para ${convidadorId}`);
    
    const data = loadInvitesData();
    
    if (!data.usuarios[convidadorId]) {
        data.usuarios[convidadorId] = {
            convites: 0,
            convidados: [],
            alertaRecebido: false,
            recompensaRecebida: false,
            createdAt: Date.now()
        };
    }
    
    const convitesAntigos = data.usuarios[convidadorId].convites;
    data.usuarios[convidadorId].convites += quantidade;
    
    for (let i = 0; i < quantidade; i++) {
        const convidadoFicticio = `manual_${Date.now()}_${i}_${Math.random().toString(36).substring(7)}`;
        data.usuarios[convidadorId].convidados.push(convidadoFicticio);
        
        const conviteKey = `${convidadoFicticio}_${convidadorId}`;
        data.convitesRegistrados[conviteKey] = {
            convidadoId: convidadoFicticio,
            convidadorId: convidadorId,
            data: Date.now(),
            manual: true
        };
    }
    
    saveInvitesData(data);
    
    return { 
        success: true, 
        message: `${quantidade} convite(s) adicionado(s) ao usuário!`,
        totalConvites: data.usuarios[convidadorId].convites
    };
}

// Remover convite
async function removerConvite(convidadoId, client) {
    const data = loadInvitesData();
    let removido = false;
    
    for (const [key, value] of Object.entries(data.convitesRegistrados)) {
        if (value.convidadoId === convidadoId) {
            const convidadorId = value.convidadorId;
            
            if (data.usuarios[convidadorId]) {
                const index = data.usuarios[convidadorId].convidados.indexOf(convidadoId);
                if (index !== -1) {
                    data.usuarios[convidadorId].convidados.splice(index, 1);
                    data.usuarios[convidadorId].convites--;
                    
                    if (data.usuarios[convidadorId].convites < 0) {
                        data.usuarios[convidadorId].convites = 0;
                    }
                }
            }
            
            delete data.convitesRegistrados[key];
            removido = true;
            break;
        }
    }
    
    if (removido) {
        saveInvitesData(data);
    }
    
    return removido;
}

// Obter informações de convites de um usuário
function getUserInvites(userId) {
    try {
        const data = loadInvitesData();
        const user = data.usuarios[userId];
        
        if (!user) {
            return {
                convites: 0,
                convidados: [],
                totalConvites: 0,
                alertaRecebido: false,
                recompensaRecebida: false
            };
        }
        
        return {
            convites: typeof user.convites === 'number' ? user.convites : 0,
            convidados: Array.isArray(user.convidados) ? user.convidados : [],
            totalConvites: typeof user.convites === 'number' ? user.convites : 0,
            alertaRecebido: user.alertaRecebido || false,
            recompensaRecebida: user.recompensaRecebida || false
        };
    } catch (error) {
        console.error('Erro ao obter convites do usuário:', error);
        return {
            convites: 0,
            convidados: [],
            totalConvites: 0,
            alertaRecebido: false,
            recompensaRecebida: false
        };
    }
}

// Marcar que o usuário já recebeu o alerta de 3 convites
function marcarAlertaRecebido(userId) {
    const data = loadInvitesData();
    if (data.usuarios[userId]) {
        data.usuarios[userId].alertaRecebido = true;
        saveInvitesData(data);
        return true;
    }
    return false;
}

// Marcar que o usuário já recebeu a recompensa
function marcarRecompensaRecebida(userId) {
    const data = loadInvitesData();
    if (data.usuarios[userId]) {
        data.usuarios[userId].recompensaRecebida = true;
        saveInvitesData(data);
        return true;
    }
    return false;
}

// Verificar se o usuário já pode receber o alerta (3 convites)
function podeReceberAlerta(userId) {
    const user = getUserInvites(userId);
    return user.convites >= 3 && !user.alertaRecebido;
}

// Verificar se o usuário pode receber a recompensa (3 convites)
function podeReceberRecompensa(userId) {
    const user = getUserInvites(userId);
    return user.convites >= 3 && !user.recompensaRecebida;
}

module.exports = {
    loadInvitesData,
    saveInvitesData,
    initUser,
    registrarConvite,
    adicionarConviteManual,
    removerConvite,
    getUserInvites,
    marcarAlertaRecebido,
    marcarRecompensaRecebida,
    podeReceberAlerta,
    podeReceberRecompensa
};