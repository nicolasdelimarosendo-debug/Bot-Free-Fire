const { SlashCommandBuilder, MessageFlags } = require('discord.js');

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

// Versão simplificada do feedback (sem geração de imagem)
async function enviarFeedBack(channel) {
    try {
        log(`📤 Enviando feedback no canal ${channel.name}...`, 'FEEDBACK');
        
        await channel.send({
            content: `## 🎉 **NOVA COMPRA REALIZADA!**\n\nUm cliente acabou de adquirir nosso produto!\n\n🛒 **Produto:** Painel VIP\n💰 **Valor:** R$ 9,90\n\n👉 **Garanta o seu também!**\n<#1498354558496145439>`
        });
        
        log(`✅ Feedback enviado com sucesso!`, 'SUCCESS');
        return true;
    } catch (error) {
        log(`❌ Erro ao enviar feedback: ${error.message}`, 'ERROR');
        return false;
    }
}

// Comando /feedback
async function executarComandoFeedback(interaction, canalFeedbacksId) {
    try {
        log(`⚡ Comando /feedback executado por ${interaction.user.tag}`, 'FEEDBACK');
        
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        
        const canalFeedbacks = await interaction.client.channels.fetch(canalFeedbacksId);
        
        if (!canalFeedbacks) {
            await interaction.editReply({
                content: `❌ Canal de feedbacks não encontrado!`,
                flags: MessageFlags.Ephemeral
            });
            return;
        }
        
        const sucesso = await enviarFeedBack(canalFeedbacks);
        
        await interaction.editReply({
            content: sucesso ? `✅ Feedback enviado com sucesso no canal ${canalFeedbacks}!` : `❌ Erro ao enviar feedback.`,
            flags: MessageFlags.Ephemeral
        });
        
    } catch (error) {
        log(`❌ Erro no comando /feedback: ${error.message}`, 'ERROR');
        try {
            if (!interaction.replied && !interaction.deferred) {
                await interaction.reply({
                    content: `❌ Erro ao executar comando: ${error.message}`,
                    flags: MessageFlags.Ephemeral
                }).catch(() => {});
            } else if (interaction.deferred && !interaction.replied) {
                await interaction.editReply({
                    content: `❌ Erro ao executar comando: ${error.message}`
                }).catch(() => {});
            }
        } catch (err) {}
    }
}

// Iniciar sistema de feedback (desativado pois não tem puppeteer)
function iniciarSistemaFeedbacks(client, canalId) {
    log(`⚠️ Sistema de feedbacks desativado (puppeteer não disponível no servidor atual)`, 'WARNING');
    log(`💡 Use o comando /feedback para testar manualmente`, 'INFO');
}

const feedbackCommand = new SlashCommandBuilder()
    .setName('feedback')
    .setDescription('Envia um feedback de compra no canal de feedbacks');

module.exports = {
    iniciarSistemaFeedbacks,
    enviarFeedBack,
    executarComandoFeedback,
    feedbackCommand
};