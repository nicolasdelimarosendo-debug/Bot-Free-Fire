const { SlashCommandBuilder, MessageFlags, PermissionFlagsBits } = require('discord.js');
const { adicionarConviteManual, getUserInvites } = require('./invites');

// Comando /addinvite
const addInviteCommand = new SlashCommandBuilder()
    .setName('addinvite')
    .setDescription('Adiciona convites manualmente a um usuário (APENAS ADMINS)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addUserOption(option =>
        option.setName('usuario')
            .setDescription('Usuário que receberá os convites')
            .setRequired(true))
    .addIntegerOption(option =>
        option.setName('quantidade')
            .setDescription('Quantidade de convites para adicionar')
            .setRequired(true)
            .setMinValue(1)
            .setMaxValue(10));

async function executarAddInvite(interaction) {
    try {
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            await interaction.reply({
                content: '❌ Você não tem permissão para usar este comando!',
                flags: MessageFlags.Ephemeral
            });
            return;
        }
        
        const usuario = interaction.options.getUser('usuario');
        const quantidade = interaction.options.getInteger('quantidade');
        
        if (!usuario) {
            await interaction.reply({
                content: '❌ Usuário não encontrado!',
                flags: MessageFlags.Ephemeral
            });
            return;
        }
        
        const resultado = await adicionarConviteManual(usuario.id, quantidade, interaction.client);
        
        if (resultado.success) {
            let mensagem = `✅ **${quantidade} convite(s) adicionado(s) para ${usuario}**\n`;
            mensagem += `📊 Total de convites agora: **${resultado.totalConvites}**`;
            
            await interaction.reply({
                content: mensagem,
                flags: MessageFlags.Ephemeral
            });
        } else {
            await interaction.reply({
                content: `❌ Erro ao adicionar convites: ${resultado.message}`,
                flags: MessageFlags.Ephemeral
            });
        }
    } catch (error) {
        console.error('Erro no comando addinvite:', error);
        await interaction.reply({
            content: `❌ Erro ao executar comando: ${error.message}`,
            flags: MessageFlags.Ephemeral
        }).catch(() => {});
    }
}

// Comando /convites
const convitesCommand = new SlashCommandBuilder()
    .setName('convites')
    .setDescription('Verifica quantos convites você tem');

async function executarConvites(interaction) {
    try {
        const userInvites = getUserInvites(interaction.user.id);
        const falta = Math.max(0, 3 - (userInvites.convites || 0));
        
        let mensagem = `## 📊 **Seus Convites**\n\n`;
        mensagem += `> Você tem **${userInvites.convites || 0}** convite(s) registrado(s)!\n\n`;
        mensagem += `**Meta de Convites:**\n`;
        mensagem += `> 🎯 **3 convites** = Painel Grátis Liberado!\n\n`;
        
        if (userInvites.convites >= 3) {
            mensagem += `✅ **PARABÉNS!** Você atingiu **3 convites**! Abra um ticket para pegar seu painel grátis!\n`;
            mensagem += `👉 <#1498354558496145439>`;
        } else {
            mensagem += `⚠️ Faltam **${falta}** convite(s) para liberar o painel grátis!`;
        }
        
        await interaction.reply({
            content: mensagem,
            flags: MessageFlags.Ephemeral
        });
    } catch (error) {
        console.error('Erro no comando convites:', error);
        await interaction.reply({
            content: `❌ Erro ao verificar convites: ${error.message}`,
            flags: MessageFlags.Ephemeral
        }).catch(() => {});
    }
}

const commands = [addInviteCommand, convitesCommand];

module.exports = {
    commands,
    executarAddInvite,
    executarConvites
};