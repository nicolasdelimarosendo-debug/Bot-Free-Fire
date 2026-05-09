const { 
    ContainerBuilder,
    MediaGalleryBuilder,
    MediaGalleryItemBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    TextDisplayBuilder,
    ButtonBuilder,
    ButtonStyle,
    ActionRowBuilder,
    MessageFlags
} = require('discord.js');

// Embed do painel de suporte
function getPainelSuporteEmbed() {
    const components = [
        new ContainerBuilder()
            .setAccentColor(12058624)
            .addMediaGalleryComponents(
                new MediaGalleryBuilder()
                    .addItems(
                        new MediaGalleryItemBuilder()
                            .setURL("https://media.discordapp.net/attachments/1498506373401673728/1500194408941879346/Banner_Viper.jpg?ex=69f78c6b&is=69f63aeb&hm=7c8f875b5a9f21301fd10107f22a3ab7b1607035330699c8b8105ba6a6d28c4c&=&format=webp&width=1410&height=645"),
                    ),
            )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent("## 🧑‍💻 Bem-vindo à Central de Atendimento\nPara que possamos iniciar o seu atendimento, **clique no botão abaixo para iniciar o atendimento.**\n\n**Horário de Atendimento:**\n\n**⏱️ Segunda a Sexta**\n➡️08:00 as 22:00\n\n**⏱️ Sábado e Domingo**\n➡️08:00 as 22:00\n"),
            )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
            )
            .addActionRowComponents(
                new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setStyle(ButtonStyle.Secondary)
                            .setLabel("Iniciar Atendimento")
                            .setCustomId("iniciar_atendimento"),
                    ),
            ),
    ];
    
    return { components, flags: MessageFlags.IsComponentsV2 };
}

// Embed do ticket de suporte
function getTicketSuporteEmbed(userId) {
    const components = [
        new ContainerBuilder()
            .setAccentColor(12058624)
            .addMediaGalleryComponents(
                new MediaGalleryBuilder()
                    .addItems(
                        new MediaGalleryItemBuilder()
                            .setURL("https://media.discordapp.net/attachments/1498506373401673728/1500194408941879346/Banner_Viper.jpg?ex=69f78c6b&is=69f63aeb&hm=7c8f875b5a9f21301fd10107f22a3ab7b1607035330699c8b8105ba6a6d28c4c&=&format=webp&width=1410&height=645"),
                    ),
            )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`## Areá De Atendimento\n**Aguarde um admin assumir seu ticket, isso não irá demorar mais de 10 minutos.**\n\n**Cliente:** <@${userId}>`),
            )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
            )
            .addActionRowComponents(
                new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setStyle(ButtonStyle.Danger)
                            .setLabel("Cancelar Ticket")
                            .setCustomId("cancelar_ticket_suporte"),
                        new ButtonBuilder()
                            .setStyle(ButtonStyle.Success)
                            .setLabel("Assumir Ticket")
                            .setCustomId("assumir_ticket"),
                    ),
            ),
    ];
    
    return { components, flags: MessageFlags.IsComponentsV2 };
}

// Embed avisando que admin assumiu o ticket
function getAdminAssumiuEmbed(adminUser, userId) {
    const components = [
        new ContainerBuilder()
            .setAccentColor(5763719)
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`## ✅ Ticket Assumido\n**O administrador ${adminUser} assumiu seu atendimento!**\n\nEle irá te atender em breve. Por favor, aguarde.\n\n**Cliente:** <@${userId}>\n**Atendente:** ${adminUser}`),
            ),
    ];
    
    return { components, flags: MessageFlags.IsComponentsV2 };
}

module.exports = { 
    getPainelSuporteEmbed,
    getTicketSuporteEmbed,
    getAdminAssumiuEmbed
};