require('dotenv').config();
const { 
    Client, 
    GatewayIntentBits, 
    PermissionsBitField, 
    ChannelType,
    MessageFlags 
} = require('discord.js');
const config = require('./config');
const { getPainelIphoneEmbed, getPainelAndroidEmbed, getPainelBypassIphoneEmbed, getPainelKitIphoneEmbed, getPagamentoEmbed } = require('./embed');
const { getPainelSuporteEmbed, getTicketSuporteEmbed, getAdminAssumiuEmbed } = require('./suporte');
const { iniciarSistemaFeedbacks, executarComandoFeedback, feedbackCommand } = require('./feedbacks');
const { getPainelGratisEmbed, getAlertaAtividadeSuspeitaEmbed, getVerificarConvitesEmbed } = require('./painelgratis');
const { 
    initUser, 
    registrarConvite, 
    removerConvite, 
    getUserInvites,
    marcarAlertaRecebido,
    podeReceberAlerta
} = require('./invites');
const { commands, executarAddInvite, executarConvites } = require('./commands');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildInvites
    ]
});

// Cache para controle de tickets
const ticketsAtivos = new Map();
const ticketsSuporteAtivos = new Map();

// Cache para invites
let guildInvites = new Map();

// Função para logging bonito
function log(message, type = 'INFO') {
    const colors = {
        'INFO': '\x1b[36m',
        'SUCCESS': '\x1b[32m',
        'ERROR': '\x1b[31m',
        'WARNING': '\x1b[33m',
        'FEEDBACK': '\x1b[35m'
    };
    const reset = '\x1b[0m';
    const timestamp = new Date().toLocaleString('pt-BR');
    console.log(`${colors[type]}[${timestamp}] [${type}]${reset} ${message}`);
}

// Enviar painel em um canal
async function sendPanel(channelId, panelFunction, panelName) {
    try {
        if (!channelId) {
            log(`❌ ID do canal ${panelName} não fornecido!`, 'ERROR');
            return false;
        }
        
        const channel = await client.channels.fetch(channelId);
        if (!channel) {
            log(`❌ Canal ${panelName} não encontrado! ID: ${channelId}`, 'ERROR');
            return false;
        }
        
        if (!channel.permissionsFor(client.user)?.has(PermissionsBitField.Flags.SendMessages)) {
            log(`❌ Bot sem permissão para enviar mensagens no canal ${channel.name}!`, 'ERROR');
            return false;
        }
        
        try {
            const messages = await channel.messages.fetch({ limit: 10 });
            if (messages.size > 0) {
                const hasOldMessage = messages.some(msg => (Date.now() - msg.createdTimestamp) > 1209600000);
                if (hasOldMessage) {
                    for (const msg of messages.values()) {
                        await msg.delete().catch(e => null);
                    }
                } else {
                    await channel.bulkDelete(messages);
                }
            }
        } catch (deleteError) {}
        
        const result = panelFunction();
        
        if (result.embeds) {
            await channel.send({ embeds: result.embeds, components: result.components || [] });
        } else if (result.components) {
            await channel.send({ components: result.components, flags: result.flags });
        } else {
            await channel.send(result);
        }
        
        log(`📊 Painel ${panelName} enviado com sucesso no canal ${channel.name}`, 'SUCCESS');
        return true;
    } catch (error) {
        log(`❌ Erro ao enviar painel ${panelName}: ${error.message}`, 'ERROR');
        return false;
    }
}

// Encontrar categoria disponível para vendas
async function getCategoriaDisponivel(guild) {
    try {
        const categoriaPrimaria = await guild.channels.fetch(config.CategoriasVendas.primaria).catch(() => null);
        const categoriaSecundaria = await guild.channels.fetch(config.CategoriasVendas.secundaria).catch(() => null);
        
        if (categoriaPrimaria && categoriaPrimaria.type === ChannelType.GuildCategory) {
            const ticketsNaPrimaria = categoriaPrimaria.children.cache.filter(ch => ch.type === ChannelType.GuildText && ch.name.startsWith('ticket-')).size;
            if (ticketsNaPrimaria < 49) {
                return categoriaPrimaria;
            }
        }
        
        if (categoriaSecundaria && categoriaSecundaria.type === ChannelType.GuildCategory) {
            return categoriaSecundaria;
        }
        
        return null;
    } catch (error) {
        return null;
    }
}

// Verificar se usuário já tem ticket de venda
async function usuarioTemTicketVenda(guild, userId) {
    for (const [channelId, data] of ticketsAtivos) {
        if (data.userId === userId) {
            const channel = await guild.channels.fetch(channelId).catch(() => null);
            if (channel) {
                return channel;
            } else {
                ticketsAtivos.delete(channelId);
            }
        }
    }
    return null;
}

// Verificar se usuário já tem ticket de suporte
async function usuarioTemTicketSuporte(guild, userId) {
    for (const [channelId, data] of ticketsSuporteAtivos) {
        if (data.userId === userId) {
            const channel = await guild.channels.fetch(channelId).catch(() => null);
            if (channel) {
                return channel;
            } else {
                ticketsSuporteAtivos.delete(channelId);
            }
        }
    }
    return null;
}

// Criar ticket de venda
async function criarTicketVenda(interaction, produto, tipoPainel) {
    const guild = interaction.guild;
    const userId = interaction.user.id;
    
    const ticketExistente = await usuarioTemTicketVenda(guild, userId);
    if (ticketExistente) {
        await interaction.editReply({
            content: `⚠️ Você já possui um ticket aberto em ${ticketExistente}. Feche-o antes de abrir outro!`,
            flags: MessageFlags.Ephemeral
        });
        return;
    }
    
    const categoria = await getCategoriaDisponivel(guild);
    if (!categoria) {
        await interaction.editReply({
            content: '❌ Sistema de tickets temporariamente indisponível. Tente novamente mais tarde!',
            flags: MessageFlags.Ephemeral
        });
        return;
    }
    
    try {
        const ticketChannel = await guild.channels.create({
            name: `ticket-${interaction.user.username}`,
            type: ChannelType.GuildText,
            parent: categoria.id,
            permissionOverwrites: [
                {
                    id: guild.id,
                    deny: [PermissionsBitField.Flags.ViewChannel],
                },
                {
                    id: interaction.user.id,
                    allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory],
                },
                {
                    id: client.user.id,
                    allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory, PermissionsBitField.Flags.ManageChannels],
                }
            ]
        });
        
        ticketsAtivos.set(ticketChannel.id, {
            userId: interaction.user.id,
            produtoId: produto.id,
            produtoNome: produto.nome,
            createdAt: Date.now()
        });
        
        const { components, flags } = getPagamentoEmbed(produto, interaction.user.id);
        
        await ticketChannel.send({
            components: components,
            flags: flags
        });
        
        await interaction.editReply({
            content: `✅ Ticket criado com sucesso! Acesse ${ticketChannel}`,
            flags: MessageFlags.Ephemeral
        });
        
        log(`Ticket venda criado para ${interaction.user.tag} (${produto.nome} - ${tipoPainel}) em ${ticketChannel.name}`, 'SUCCESS');
    } catch (error) {
        log(`Erro ao criar ticket: ${error.message}`, 'ERROR');
        await interaction.editReply({
            content: '❌ Erro ao criar ticket. Tente novamente mais tarde!',
            flags: MessageFlags.Ephemeral
        });
    }
}

// Criar ticket de suporte
async function criarTicketSuporte(interaction) {
    const guild = interaction.guild;
    const userId = interaction.user.id;
    
    const ticketExistente = await usuarioTemTicketSuporte(guild, userId);
    if (ticketExistente) {
        await interaction.editReply({
            content: `⚠️ Você já possui um ticket de suporte aberto em ${ticketExistente}. Feche-o antes de abrir outro!`,
            flags: MessageFlags.Ephemeral
        });
        return;
    }
    
    const categoriaSuporte = await guild.channels.fetch(config.CategoriaSuporte).catch(() => null);
    if (!categoriaSuporte || categoriaSuporte.type !== ChannelType.GuildCategory) {
        await interaction.editReply({
            content: '❌ Sistema de suporte temporariamente indisponível. Tente novamente mais tarde!',
            flags: MessageFlags.Ephemeral
        });
        return;
    }
    
    try {
        const ticketChannel = await guild.channels.create({
            name: `suporte-${interaction.user.username}`,
            type: ChannelType.GuildText,
            parent: categoriaSuporte.id,
            permissionOverwrites: [
                {
                    id: guild.id,
                    deny: [PermissionsBitField.Flags.ViewChannel],
                },
                {
                    id: interaction.user.id,
                    allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory],
                },
                {
                    id: client.user.id,
                    allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory, PermissionsBitField.Flags.ManageChannels],
                }
            ]
        });
        
        const cargoAdmin = await guild.roles.fetch(config.CargoAdmin).catch(() => null);
        if (cargoAdmin) {
            await ticketChannel.permissionOverwrites.create(cargoAdmin, {
                ViewChannel: true,
                SendMessages: true,
                ReadMessageHistory: true
            });
        }
        
        ticketsSuporteAtivos.set(ticketChannel.id, {
            userId: interaction.user.id,
            userName: interaction.user.tag,
            assumido: false,
            adminId: null,
            createdAt: Date.now()
        });
        
        const { components, flags } = getTicketSuporteEmbed(interaction.user.id);
        
        await ticketChannel.send({
            components: components,
            flags: flags
        });
        
        await interaction.editReply({
            content: `✅ Ticket de suporte criado com sucesso! Acesse ${ticketChannel}`,
            flags: MessageFlags.Ephemeral
        });
        
        log(`Ticket suporte criado para ${interaction.user.tag} em ${ticketChannel.name}`, 'SUCCESS');
    } catch (error) {
        log(`Erro ao criar ticket suporte: ${error.message}`, 'ERROR');
        await interaction.editReply({
            content: '❌ Erro ao criar ticket de suporte. Tente novamente mais tarde!',
            flags: MessageFlags.Ephemeral
        });
    }
}

// Assumir ticket de suporte
async function assumirTicket(interaction) {
    const channel = interaction.channel;
    
    if (!channel.name.startsWith('suporte-')) {
        await interaction.reply({
            content: '❌ Este não é um canal de suporte!',
            flags: MessageFlags.Ephemeral
        });
        return;
    }
    
    const member = interaction.member;
    if (!member.roles.cache.has(config.CargoAdmin)) {
        await interaction.reply({
            content: '❌ Você não tem permissão para assumir tickets!',
            flags: MessageFlags.Ephemeral
        });
        return;
    }
    
    const ticketData = ticketsSuporteAtivos.get(channel.id);
    if (!ticketData) {
        await interaction.reply({
            content: '❌ Ticket não encontrado!',
            flags: MessageFlags.Ephemeral
        });
        return;
    }
    
    if (ticketData.assumido) {
        await interaction.reply({
            content: `⚠️ Este ticket já foi assumido por <@${ticketData.adminId}>!`,
            flags: MessageFlags.Ephemeral
        });
        return;
    }
    
    ticketData.assumido = true;
    ticketData.adminId = interaction.user.id;
    ticketsSuporteAtivos.set(channel.id, ticketData);
    
    const { components, flags } = getAdminAssumiuEmbed(interaction.user.toString(), ticketData.userId);
    
    await channel.send({
        components: components,
        flags: flags
    });
    
    await interaction.reply({
        content: `✅ Você assumiu o ticket de suporte de <@${ticketData.userId}>!`,
        flags: MessageFlags.Ephemeral
    });
    
    log(`Admin ${interaction.user.tag} assumiu ticket de ${ticketData.userName} em ${channel.name}`, 'SUCCESS');
}

// Fechar ticket de venda
async function fecharTicketVenda(interaction) {
    const channel = interaction.channel;
    if (!channel.name.startsWith('ticket-')) {
        await interaction.reply({ 
            content: '❌ Este não é um canal de ticket de venda!',
            flags: MessageFlags.Ephemeral
        });
        return;
    }
    
    await interaction.reply({ 
        content: '🔒 Fechando ticket em 5 segundos...',
        flags: MessageFlags.Ephemeral
    });
    
    setTimeout(async () => {
        try {
            ticketsAtivos.delete(channel.id);
            await channel.delete();
            log(`Ticket venda ${channel.name} foi fechado`, 'INFO');
        } catch (error) {
            log(`Erro ao fechar ticket: ${error.message}`, 'ERROR');
        }
    }, 5000);
}

// Fechar ticket de suporte
async function fecharTicketSuporte(interaction) {
    const channel = interaction.channel;
    if (!channel.name.startsWith('suporte-')) {
        await interaction.reply({ 
            content: '❌ Este não é um canal de suporte!',
            flags: MessageFlags.Ephemeral
        });
        return;
    }
    
    await interaction.reply({ 
        content: '🔒 Fechando ticket de suporte em 5 segundos...',
        flags: MessageFlags.Ephemeral
    });
    
    setTimeout(async () => {
        try {
            ticketsSuporteAtivos.delete(channel.id);
            await channel.delete();
            log(`Ticket suporte ${channel.name} foi fechado`, 'INFO');
        } catch (error) {
            log(`Erro ao fechar ticket: ${error.message}`, 'ERROR');
        }
    }, 5000);
}

// Evento: Bot pronto
client.once('ready', async () => {
    log(`✅ Bot logado como ${client.user.tag}`, 'SUCCESS');
    log(`🚀 Bot está online e pronto para uso!`, 'SUCCESS');
    
    // Enviar os 4 painéis de vendas
    await sendPanel(config.EmbedPainelIphone, getPainelIphoneEmbed, "iPhone");
    await sendPanel(config.EmbedPainelAndroid, getPainelAndroidEmbed, "Android");
    await sendPanel(config.EmbedBypassIphone, getPainelBypassIphoneEmbed, "Bypass iPhone");
    await sendPanel(config.EmbedKitIphone, getPainelKitIphoneEmbed, "Kit iPhone");
    
    // Enviar painel de suporte
    await sendPanel(config.EmbedSuporte, getPainelSuporteEmbed, "Suporte");
    
    // Enviar painel grátis
    await sendPanel(config.EmbedRecompensa, getPainelGratisEmbed, "Painel Grátis");
    
    // Iniciar sistema de feedbacks automáticos
    if (config.CanalFeedbacks) {
        iniciarSistemaFeedbacks(client, config.CanalFeedbacks);
    } else {
        log(`⚠️ Canal de feedbacks não configurado! Adicione CanalFeedbacks no config.js`, 'WARNING');
    }
    
    // Registrar comandos slash
    try {
        const guild = client.guilds.cache.first();
        if (guild) {
            await guild.commands.set(commands);
            log(`✅ ${commands.length} comandos registrados com sucesso!`, 'SUCCESS');
        } else {
            log(`⚠️ Nenhum servidor encontrado para registrar comandos!`, 'WARNING');
        }
    } catch (error) {
        log(`❌ Erro ao registrar comandos: ${error.message}`, 'ERROR');
    }
    
    // Carregar invites de todos os servidores
    for (const guild of client.guilds.cache.values()) {
        try {
            const invites = await guild.invites.fetch();
            guildInvites.set(guild.id, invites);
            log(`📋 Carregados ${invites.size} convites do servidor ${guild.name}`, 'INFO');
        } catch (error) {
            log(`❌ Erro ao carregar invites de ${guild.name}: ${error.message}`, 'ERROR');
        }
    }
    
    // Verificar categorias
    try {
        const categoriaPrimaria = await client.channels.fetch(config.CategoriasVendas.primaria);
        const categoriaSecundaria = await client.channels.fetch(config.CategoriasVendas.secundaria);
        const categoriaSuporte = await client.channels.fetch(config.CategoriaSuporte);
        
        if (categoriaPrimaria && categoriaPrimaria.type === ChannelType.GuildCategory) {
            log(`✅ Categoria vendas primária: ${categoriaPrimaria.name}`, 'SUCCESS');
        }
        if (categoriaSecundaria && categoriaSecundaria.type === ChannelType.GuildCategory) {
            log(`✅ Categoria vendas secundária: ${categoriaSecundaria.name}`, 'SUCCESS');
        }
        if (categoriaSuporte && categoriaSuporte.type === ChannelType.GuildCategory) {
            log(`✅ Categoria suporte: ${categoriaSuporte.name}`, 'SUCCESS');
        }
        
        const cargoAdmin = await client.guilds.cache.first()?.roles.fetch(config.CargoAdmin);
        if (cargoAdmin) {
            log(`✅ Cargo admin configurado: ${cargoAdmin.name}`, 'SUCCESS');
        } else {
            log(`⚠️ Cargo admin não encontrado! ID: ${config.CargoAdmin}`, 'WARNING');
        }
    } catch (error) {
        log(`❌ Erro ao verificar categorias: ${error.message}`, 'ERROR');
    }
});

// Detectar quando alguém entra por convite
client.on('guildMemberAdd', async (member) => {
    try {
        const guild = member.guild;
        const cachedInvites = guildInvites.get(guild.id);
        const newInvites = await guild.invites.fetch();
        
        guildInvites.set(guild.id, newInvites);
        
        let usedInvite = null;
        for (const [code, invite] of newInvites) {
            const cached = cachedInvites?.get(code);
            if (cached && invite.uses > cached.uses) {
                usedInvite = invite;
                break;
            }
        }
        
        if (usedInvite && usedInvite.inviter) {
            const convidadorId = usedInvite.inviter.id;
            const convidadoId = member.id;
            
            if (convidadorId !== convidadoId) {
                const resultado = await registrarConvite(convidadoId, convidadorId, client);
                
                if (resultado.success) {
                    log(`✅ Convite registrado: ${member.user.tag} foi convidado por ${usedInvite.inviter.tag}`, 'SUCCESS');
                    
                    const podeAlertar = podeReceberAlerta(convidadorId);
                    if (podeAlertar) {
                        const convidador = await client.users.fetch(convidadorId);
                        const { embeds, components } = getAlertaAtividadeSuspeitaEmbed();
                        await convidador.send({ embeds, components }).catch(() => {});
                        marcarAlertaRecebido(convidadorId);
                        log(`📨 Alerta enviado para ${convidador.tag} sobre atividade suspeita`, 'SUCCESS');
                    }
                }
            }
        }
    } catch (error) {
        log(`❌ Erro ao processar entrada de ${member.user.tag}: ${error.message}`, 'ERROR');
    }
});

// Quando alguém sai, remover convites
client.on('guildMemberRemove', async (member) => {
    const removido = await removerConvite(member.id, client);
    if (removido) {
        log(`🗑️ Convites removidos para ${member.user.tag} que saiu do servidor`, 'INFO');
    }
});

// Evento: Interações
client.on('interactionCreate', async (interaction) => {
    try {
        // ========== COMANDOS SLASH ==========
        if (interaction.isCommand()) {
            if (interaction.commandName === 'feedback') {
                await executarComandoFeedback(interaction, config.CanalFeedbacks);
            } else if (interaction.commandName === 'addinvite') {
                await executarAddInvite(interaction);
            } else if (interaction.commandName === 'convites') {
                await executarConvites(interaction);
            }
        }
        
        // ========== PAINÉIS DE VENDAS ==========
        if (interaction.isStringSelectMenu() && interaction.customId === "663fda64bf34421aca92cb63ea829eba") {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            const produtoId = interaction.values[0];
            const produto = config.ProdutosIPhone[produtoId];
            if (!produto) {
                await interaction.editReply({ content: '❌ Produto inválido!', flags: MessageFlags.Ephemeral });
                return;
            }
            await criarTicketVenda(interaction, { ...produto, id: produtoId }, "iPhone");
        }
        
        if (interaction.isStringSelectMenu() && interaction.customId === "8afd7fe5af1c47b3d1687fd938dc70c9") {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            const produtoId = interaction.values[0];
            const produto = config.ProdutosAndroid[produtoId];
            if (!produto) {
                await interaction.editReply({ content: '❌ Produto inválido!', flags: MessageFlags.Ephemeral });
                return;
            }
            await criarTicketVenda(interaction, { ...produto, id: produtoId }, "Android");
        }
        
        if (interaction.isStringSelectMenu() && interaction.customId === "ba02349bfcf44028fd6538460753403e") {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            const produtoId = interaction.values[0];
            const produto = config.ProdutosBypassIPhone[produtoId];
            if (!produto) {
                await interaction.editReply({ content: '❌ Produto inválido!', flags: MessageFlags.Ephemeral });
                return;
            }
            await criarTicketVenda(interaction, { ...produto, id: produtoId }, "Bypass iPhone");
        }
        
        if (interaction.isStringSelectMenu() && interaction.customId === "kit_iphone_select") {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            const produtoId = interaction.values[0];
            const produto = config.ProdutosKitIPhone[produtoId];
            if (!produto) {
                await interaction.editReply({ content: '❌ Produto inválido!', flags: MessageFlags.Ephemeral });
                return;
            }
            await criarTicketVenda(interaction, { ...produto, id: produtoId }, "Kit iPhone");
        }
        
        // ========== PAINEL DE SUPORTE ==========
        if (interaction.isButton() && interaction.customId === "iniciar_atendimento") {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            await criarTicketSuporte(interaction);
        }
        
        if (interaction.isButton() && interaction.customId === "assumir_ticket") {
            await assumirTicket(interaction);
        }
        
        if (interaction.isButton() && interaction.customId === "cancelar_ticket_suporte") {
            await fecharTicketSuporte(interaction);
        }
        
        if (interaction.isButton() && interaction.customId === "cancelar_ticket") {
            await fecharTicketVenda(interaction);
        }
        
        // ========== PAINEL GRÁTIS ==========
        if (interaction.isButton() && interaction.customId === "verificar_convites") {
            try {
                const userInvites = getUserInvites(interaction.user.id);
                
                const { embeds, flags } = getVerificarConvitesEmbed(
                    interaction.user.username,
                    userInvites.convites,
                    userInvites.convidados
                );
                
                await interaction.reply({ embeds, flags });
                log(`✅ Verificação de convites enviada para ${interaction.user.tag}`, 'SUCCESS');
            } catch (error) {
                log(`❌ Erro ao enviar verificação de convites: ${error.message}`, 'ERROR');
                await interaction.reply({
                    content: `❌ Erro ao verificar convites. Tente novamente mais tarde.`,
                    flags: MessageFlags.Ephemeral
                }).catch(() => {});
            }
        }
        
    } catch (error) {
        log(`❌ Erro ao processar interação: ${error.message}`, 'ERROR');
        if (!interaction.replied && !interaction.deferred) {
            await interaction.reply({ 
                content: '❌ Ocorreu um erro ao processar sua solicitação!',
                flags: MessageFlags.Ephemeral
            }).catch(() => {});
        } else if (interaction.deferred && !interaction.replied) {
            await interaction.editReply({ 
                content: '❌ Ocorreu um erro ao processar sua solicitação!'
            }).catch(() => {});
        }
    }
});

// Eventos de status
client.on('error', (error) => log(`Erro no cliente: ${error.message}`, 'ERROR'));
client.on('reconnecting', () => log('🔄 Bot está se reconectando...', 'WARNING'));
client.on('disconnect', () => log('⚠️ Bot foi desconectado!', 'WARNING'));

// Login
client.login(process.env.DISCORD_TOKEN).catch(error => {
    log(`❌ Erro ao fazer login: ${error.message}`, 'ERROR');
    process.exit(1);
});

process.on('unhandledRejection', (error) => log(`Erro não tratado (Promise): ${error}`, 'ERROR'));
process.on('uncaughtException', (error) => log(`Erro não tratado (Exception): ${error}`, 'ERROR'));