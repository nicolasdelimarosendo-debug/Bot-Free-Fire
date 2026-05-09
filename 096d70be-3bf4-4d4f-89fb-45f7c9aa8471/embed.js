const { 
    TextDisplayBuilder, 
    ThumbnailBuilder, 
    SectionBuilder, 
    MediaGalleryBuilder, 
    MediaGalleryItemBuilder, 
    SeparatorBuilder, 
    SeparatorSpacingSize, 
    StringSelectMenuBuilder,
    StringSelectMenuOptionBuilder,
    ButtonBuilder,
    ButtonStyle,
    ActionRowBuilder, 
    ContainerBuilder,
    MessageFlags
} = require('discord.js');

// URL da imagem do ticket
const URL_IMAGEM_TICKET = "https://media.discordapp.net/attachments/1488965579875291190/1498502993333456916/image_3.jpg?ex=69f20dea&is=69f0bc6a&hm=20869504c4c146766cd8fef1eba2b00d9150e3c297f00e66d900a928085285f5&=&format=webp&width=1856&height=393";

// ---------- PAINEL IPHONE ----------
function getPainelIphoneEmbed() {
    const components = [
        new ContainerBuilder()
            .addSectionComponents(
                new SectionBuilder()
                    .setThumbnailAccessory(
                        new ThumbnailBuilder()
                            .setURL("https://media.discordapp.net/attachments/1487908164933259324/1498459822683590847/MckK7-removebg-preview.png?ex=69f13cf5&is=69efeb75&hm=0cd5e846e8f9da11581922ec8201cf01ed5ff1dee5a7645f9072f85879fdc2bc&=&format=webp&quality=lossless&width=563&height=563")
                    )
                    .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent("**Painel Iphone - Todas As Versões ⚙️ **\n\n📲 **Instala direto no iPhone — sem precisar de PC ou Mac**\n🛡️ **Sem jailbreak, sem riscos — instalação limpa e segura**\n🍎 **Suporte total para todas as versões do iOS**\n\n## Funções Disponíveis:\n\n- Aimbot configurável 🎯\n- ESP configurável 🎯\n- No Recoil 🎯\n- Troca rápida de arma 🎯\n- 120 FPS 🎯\n- Resetar convidado 🎯\n- Modo Stream 🎯\n- Speed 🎯\n- AIMKILL 🎯\n- Teleport 10m 🎯\n- Recarregamento rápida 🎯\n- Kit médico rápido 🎯\n\n## Vantagens:\n- Fácil instalação e suporte completo\n- Compatível com todas as versões do iOS\n- Material de ajuda incluso para facilitar o uso\n"),
                    ),
            )
            .addMediaGalleryComponents(
                new MediaGalleryBuilder()
                    .addItems(
                        new MediaGalleryItemBuilder()
                            .setURL("https://media.discordapp.net/attachments/1487908164933259324/1498521132201152592/Viper_Cheats_Banner.jpg?ex=69f1760f&is=69f0248f&hm=d92b3cd4834218d5cf6f3dc1b4eed81eef13a28e8c77f9b546bf873e684fd1b5&=&format=webp&width=619&height=129"),
                    ),
            )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
            )
            .addActionRowComponents(
                new ActionRowBuilder()
                    .addComponents(
                        new StringSelectMenuBuilder()
                            .setCustomId("663fda64bf34421aca92cb63ea829eba")
                            .addOptions(
                                new StringSelectMenuOptionBuilder()
                                    .setLabel("Painel 30 DIAS - 5,90$")
                                    .setValue("4cEha9fMQ9QK3lMLUPYh0A4Q")
                                    .setEmoji({ name: "🛒" }),
                                new StringSelectMenuOptionBuilder()
                                    .setLabel("Painel Life Time - 14,99$")
                                    .setValue("FzWWtRyzy3AyWMaIYPBuIfd7")
                                    .setEmoji({ name: "🛒" }),
                            ),
                    ),
            ),
    ];
    
    return { components, flags: MessageFlags.IsComponentsV2 };
}

// ---------- PAINEL ANDROID ----------
function getPainelAndroidEmbed() {
    const components = [
        new ContainerBuilder()
            .addSectionComponents(
                new SectionBuilder()
                    .setThumbnailAccessory(
                        new ThumbnailBuilder()
                            .setURL("https://media.discordapp.net/attachments/1487908164933259324/1498459822683590847/MckK7-removebg-preview.png?ex=69f28e75&is=69f13cf5&hm=0358dd00cf18b417a897aa347e75f33d45604686760106a08124f90c6f79bd65&=&format=webp&quality=lossless")
                    )
                    .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent("**Painel Android ⚙️ **\n\n📱 **Compatível com todas as versões Android**\n📂 **Arquivo acompanha tutorial completo de instalação**\n⚡ **Instalação rápida — sem necessidade de PC ou notebook**\n🔒 **Sem root, sem formatação — 100% seguro para o seu dispositivo**\n\n## Vantagens:\n- Fácil instalação e suporte completo\n- Produto seguro e estável\n- Material de ajuda incluso para facilitar o uso"),
                    ),
            )
            .addMediaGalleryComponents(
                new MediaGalleryBuilder()
                    .addItems(
                        new MediaGalleryItemBuilder()
                            .setURL("https://media.discordapp.net/attachments/1487908164933259324/1498521132201152592/Viper_Cheats_Banner.jpg?ex=69f21ecf&is=69f0cd4f&hm=1455e6cae609b57cd624135b7777dffdc61fd61e3f0d9bb957fedea0956f0917&=&format=webp&width=1862&height=388"),
                    ),
            )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
            )
            .addActionRowComponents(
                new ActionRowBuilder()
                    .addComponents(
                        new StringSelectMenuBuilder()
                            .setCustomId("8afd7fe5af1c47b3d1687fd938dc70c9")
                            .addOptions(
                                new StringSelectMenuOptionBuilder()
                                    .setLabel("Painel Android 30 DIAS - 5,90$")
                                    .setValue("5sgJevDBkqLyZeOePZphzu5")
                                    .setEmoji({ name: "🛒" }),
                                new StringSelectMenuOptionBuilder()
                                    .setLabel("Painel Android Life Time - 14,99$")
                                    .setValue("FzWWtRyzy3AyWMaIYPBuIfd7")
                                    .setEmoji({ name: "🛒" }),
                            ),
                    ),
            ),
    ];
    
    return { components, flags: MessageFlags.IsComponentsV2 };
}

// ---------- PAINEL BYPASS IPHONE ----------
function getPainelBypassIphoneEmbed() {
    const components = [
        new ContainerBuilder()
            .addSectionComponents(
                new SectionBuilder()
                    .setThumbnailAccessory(
                        new ThumbnailBuilder()
                            .setURL("https://media.discordapp.net/attachments/1487908164933259324/1498459822683590847/MckK7-removebg-preview.png?ex=69f5da35&is=69f488b5&hm=5a51e4a962e339a1c1328cd2ffb8e69ef478593063ccc4f1f6338497b8cccc7d&=&format=webp&quality=lossless")
                    )
                    .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent("** Painel Iphone - Todas As Versões ⚙️ **\n\n✔️**FUNCIONA EM IPHONE NA VERSAO 14.0 A 16.6.1 e 17.0 EXATO!\n(SEM PC – TROLLSTORE)**\n✔️ **FUNCIONA NO IOS 17.0 — VERSÕES ACIMA DO 17.0 AINDA NÃO SÃO SUPORTADAS**\n✔️ **TUTORIAL COMPLETO DE INSTALAÇÃO INCLUSO NO DOWNLOAD**\n⚠️ **SEM RISCO DE BAN OU BLACKLIST!**\n\nbypassFULL OPÇÕES 🡇\n\n> ✅ COMPATILHAR APP\n> ✅ FREE FIRE ORIGINAL DA APP STORE\n> ✅ COMPRAR DIAMANTE"),
                    ),
            )
            .addMediaGalleryComponents(
                new MediaGalleryBuilder()
                    .addItems(
                        new MediaGalleryItemBuilder()
                            .setURL("https://media.discordapp.net/attachments/1487908164933259324/1498521132201152592/Viper_Cheats_Banner.jpg?ex=69f6134f&is=69f4c1cf&hm=4aa45a1e0ca9260ac15eb63275035425197e8e03ba548f8e90d69e8c2963856c&=&format=webp&width=1862&height=388"),
                    ),
            )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
            )
            .addActionRowComponents(
                new ActionRowBuilder()
                    .addComponents(
                        new StringSelectMenuBuilder()
                            .setCustomId("ba02349bfcf44028fd6538460753403e")
                            .addOptions(
                                new StringSelectMenuOptionBuilder()
                                    .setLabel("Bypass Full Iphone 30 DIAS - 22,00$")
                                    .setValue("zJnMINGSveZk4kVsY2rS8SM9")
                                    .setEmoji({ name: "🛒" }),
                            ),
                    ),
            ),
    ];
    
    return { components, flags: MessageFlags.IsComponentsV2 };
}

// ---------- PAINEL KIT IPHONE ----------
function getPainelKitIphoneEmbed() {
    const components = [
        new ContainerBuilder()
            .addSectionComponents(
                new SectionBuilder()
                    .setThumbnailAccessory(
                        new ThumbnailBuilder()
                            .setURL("https://media.discordapp.net/attachments/1487908164933259324/1498459822683590847/MckK7-removebg-preview.png?ex=69f5da35&is=69f488b5&hm=5a51e4a962e339a1c1328cd2ffb8e69ef478593063ccc4f1f6338497b8cccc7d&=&format=webp&quality=lossless")
                    )
                    .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent("** Kit Iphone - Todas As Versões ⚙️ **\n\n🍎 - **Suporte completo para todas as versões do iOS**\n📦 - **Acompanha guia de instalação passo a passo**\n🛡️ - **Sem jailbreak, sem riscos — instalação limpa e 100% segura**\n\n✅ - Antiban e Antiblacklist\n✅ - Pode jogar Rank, CS Rank, Upar etc.\n\n## 🚀 - Vantagens:\n\nInstalação fácil com suporte completo\n\nCompatível com todas as versões do iOS\n\nMaterial de ajuda incluso para facilitar o uso\n\n🌟 - Exclusivo para clientes de alta performance\n⚡ - Atendimento rápido e direto com o dono, Uriel\n🥇 - Produto premium para usuários exigentes que buscam o melhor"),
                    ),
            )
            .addMediaGalleryComponents(
                new MediaGalleryBuilder()
                    .addItems(
                        new MediaGalleryItemBuilder()
                            .setURL("https://media.discordapp.net/attachments/1487908164933259324/1498521132201152592/Viper_Cheats_Banner.jpg?ex=69f6134f&is=69f4c1cf&hm=4aa45a1e0ca9260ac15eb63275035425197e8e03ba548f8e90d69e8c2963856c&=&format=webp&width=1862&height=388"),
                    ),
            )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
            )
            .addActionRowComponents(
                new ActionRowBuilder()
                    .addComponents(
                        new StringSelectMenuBuilder()
                            .setCustomId("kit_iphone_select")
                            .addOptions(
                                new StringSelectMenuOptionBuilder()
                                    .setLabel("Kit Iphone - 49,99$")
                                    .setValue("4cEha9fMQ9QK3lMLUPYh0A4Q")
                                    .setDescription("Painel e Bypass e Life Time!! Certificado Dura 1 Ano")
                                    .setEmoji({ name: "🛒" }),
                            ),
                    ),
            ),
    ];
    
    return { components, flags: MessageFlags.IsComponentsV2 };
}

// ---------- EMBED DE PAGAMENTO (unificada) ----------
function getPagamentoEmbed(produto, userId) {
    const components = [
        new ContainerBuilder()
            .addSectionComponents(
                new SectionBuilder()
                    .setThumbnailAccessory(
                        new ThumbnailBuilder()
                            .setURL("https://media.discordapp.net/attachments/1487908164933259324/1498459822683590847/MckK7-removebg-preview.png?ex=69f13cf5&is=69efeb75&hm=0cd5e846e8f9da11581922ec8201cf01ed5ff1dee5a7645f9072f85879fdc2bc&=&format=webp&quality=lossless&width=563&height=563")
                    )
                    .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(`**Hora Do Pagamento!!**\n\n## CLIQUE NO BOTÃO ABAIXO PARA PODER FAZER SEU PAGAMENTO.\n-# Após pagamento você ira receber tudo normalmente com seu cheat e key e tambem tutorial, lembrando que damos total suporte!!\n\n**Cliente:** <@${userId}>\n**Produto:** ${produto.nome}`),
                    ),
            )
            .addMediaGalleryComponents(
                new MediaGalleryBuilder()
                    .addItems(
                        new MediaGalleryItemBuilder()
                            .setURL(URL_IMAGEM_TICKET)
                    ),
            )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
            )
            .addActionRowComponents(
                new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setStyle(ButtonStyle.Link)
                            .setLabel("Fazer Pagamento (Clique Aqui)")
                            .setEmoji({ name: "🟢" })
                            .setURL(produto.url_pagamento),
                        new ButtonBuilder()
                            .setStyle(ButtonStyle.Secondary)
                            .setLabel("Aguardando Pagamento")
                            .setEmoji({ name: "🔁" })
                            .setDisabled(true)
                            .setCustomId("aguardando_pagamento"),
                        new ButtonBuilder()
                            .setStyle(ButtonStyle.Danger)
                            .setLabel("Cancelar Ticket")
                            .setEmoji({ name: "❌" })
                            .setCustomId("cancelar_ticket"),
                    ),
            ),
    ];
    
    return { components, flags: MessageFlags.IsComponentsV2 };
}

module.exports = { 
    getPainelIphoneEmbed,
    getPainelAndroidEmbed,
    getPainelBypassIphoneEmbed,
    getPainelKitIphoneEmbed,
    getPagamentoEmbed
};