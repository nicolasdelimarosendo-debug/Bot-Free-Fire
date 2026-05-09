const { 
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder,
    MessageFlags
} = require('discord.js');

// Embed do painel grátis (enviada no canal)
function getPainelGratisEmbed() {
    const embed = new EmbedBuilder()
        .setTitle("🎁 Painel Grátis - Evento Limitado")
        .setDescription(`Adquira seu **painel** totalmente de graça apenas convidando **3 amigos** para nosso **servidor**\n\n> Quando convidar seus **3 convites** abra um ticket - <#1498354558496145439>\n-# **Painel é o mesmo que vendemos, você irá receber a key e o link do xit, no ticket já fale qual é o modelo do seu celular se é iPhone ou Android.**`)
        .setImage("https://media.discordapp.net/attachments/1488965579875291190/1498503449229131796/Banner_Viper.jpg?ex=69f75457&is=69f602d7&hm=5845dd8aca536ce40e2f64829a35caaa2d3f477b849e0df5b1803e670a242227&=&format=webp")
        .setColor(0x2ecc71)
        .setFooter({ text: "Viper Cheats - Sistema de Recompensas" });
    
    const row = new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setStyle(ButtonStyle.Secondary)
                .setLabel("📊 Verificar Convites")
                .setCustomId("verificar_convites")
        );
    
    return { embeds: [embed], components: [row] };
}

// Embed de alerta de atividade suspeita (enviada em DM)
function getAlertaAtividadeSuspeitaEmbed() {
    const embed = new EmbedBuilder()
        .setTitle("🚨 DETECTAMOS UMA ATIVIDADE SUSPEITA 🚨")
        .setDescription(`Percebemos que você fez **3 convites** em nosso servidor, para provar que você não é um robô faça mais **2 convites** para liberar seu **Painel Grátis** - fique tranquilo após fazer mais **2 convites** só abrir um ticket que o adm irá passar tudo certinho para você.\n\n-# **Obrigatório fazer os 2 convites pois se não o adm não irá entregar seu Painel.**`)
        .setImage("https://media.discordapp.net/attachments/1488965579875291190/1498503449229131796/Banner_Viper.jpg?ex=69f8a5d7&is=69f75457&hm=c7534cda280aab338410648155cf097f1c413c78ae26b88e036489b9d21ced59&=&format=webp&width=1567&height=717")
        .setColor(0xe74c3c);
    
    const row = new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setStyle(ButtonStyle.Danger)
                .setLabel("Comportamento Estranho Detectado")
                .setDisabled(true)
                .setCustomId("comportamento_estranho"),
            new ButtonBuilder()
                .setStyle(ButtonStyle.Secondary)
                .setLabel("Viper Sistema Anti Bot")
                .setDisabled(true)
                .setCustomId("viper_anti_bot")
        );
    
    return { embeds: [embed], components: [row] };
}

// Embed de verificação de convites (APENAS PARA QUEM CLICOU - ephemeral)
function getVerificarConvitesEmbed(userName, convites, convidados) {
    const totalConvites = convites || 0;
    
    let statusMessage = "";
    let cor = 0xf1c40f; // Amarelo padrão
    
    if (totalConvites >= 3) {
        statusMessage = "✅ **PARABÉNS!** Você atingiu **3 convites**! Abra um ticket para pegar seu painel grátis!";
        cor = 0x2ecc71; // Verde
    } else if (totalConvites === 2) {
        statusMessage = "🎯 **FALTA APENAS 1 CONVITE!**\nContinue convidando para liberar seu painel grátis!";
        cor = 0xf1c40f; // Amarelo
    } else if (totalConvites === 1) {
        statusMessage = "🎯 **FALTAM 2 CONVITES!**\nChame mais amigos para ganhar seu painel grátis!";
        cor = 0xf1c40f;
    } else {
        statusMessage = "🎯 **VOCÊ AINDA NÃO TEM CONVITES!**\nConvide **3 amigos** para ganhar um painel grátis!";
        cor = 0xe74c3c; // Vermelho
    }
    
    // Criar lista de convidados
    let convidadosTexto = "Nenhum convite registrado ainda.";
    if (convidados && Array.isArray(convidados) && convidados.length > 0) {
        const convidadosReais = convidados.filter(id => id && !String(id).startsWith('manual_'));
        if (convidadosReais.length > 0) {
            convidadosTexto = convidadosReais.map((id, i) => `${i + 1}. <@${id}>`).join('\n');
        }
    }
    
    const embed = new EmbedBuilder()
        .setTitle("📊 Seus Convites")
        .setDescription(`**${userName}**, você tem **${totalConvites}** convite(s) registrado(s)!`)
        .addFields(
            { name: "📋 Detalhes dos Convites", value: convidadosTexto, inline: false },
            { name: "🎯 Meta", value: "**3 convites** = Painel Grátis Liberado!", inline: false },
            { name: "📌 Status", value: statusMessage, inline: false }
        )
        .setColor(cor)
        .setFooter({ text: "Viper Cheats - Sistema de Convites" })
        .setTimestamp();
    
    if (totalConvites >= 3) {
        embed.addFields({ name: "🔓 Ação", value: "👉 Abra um ticket em <#1498354558496145439>", inline: false });
    }
    
    return { embeds: [embed], flags: MessageFlags.Ephemeral };
}

module.exports = {
    getPainelGratisEmbed,
    getAlertaAtividadeSuspeitaEmbed,
    getVerificarConvitesEmbed
};