require('dotenv').config();
const { Client, GatewayIntentBits, Partials, EmbedBuilder } = require('discord.js');
const store = require('./config');
const { execute } = require('./commands');

if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN is missing from .env');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent], partials: [Partials.Channel] });
const recent = new Map();
const joins = new Map();

client.once('ready', () => console.log(`NEXUS online as ${client.user.tag}`));
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;
  try { await execute(interaction, client, store); }
  catch (err) {
    console.error(err);
    const msg = 'Command failed. Check the bot permissions and console logs.';
    if (interaction.replied || interaction.deferred) await interaction.followUp({ content: msg, ephemeral: true }).catch(() => {});
    else await interaction.reply({ content: msg, ephemeral: true }).catch(() => {});
  }
});
client.on('guildMemberAdd', async member => {
  const cfg = store.getGuild(member.guild.id);
  if (cfg.autoRole) await member.roles.add(cfg.autoRole).catch(() => {});
  if (cfg.welcomeChannel) {
    const channel = member.guild.channels.cache.get(cfg.welcomeChannel);
    if (channel) channel.send({ embeds: [new EmbedBuilder().setColor(0x7655D9).setDescription(cfg.welcomeMessage.replaceAll('{user}', member.user.toString()))] }).catch(() => {});
  }
  if (cfg.antiRaid) {
    const now = Date.now(), list = (joins.get(member.guild.id) || []).filter(t => now - t < 15000);
    list.push(now); joins.set(member.guild.id, list);
    if (list.length >= 8) {
      const system = member.guild.systemChannel;
      if (system) system.send('⚠️ NEXUS anti-raid alert: unusual join burst detected. Please review new members.').catch(() => {});
      joins.set(member.guild.id, []);
    }
  }
});
client.on('guildMemberRemove', async member => {
  const cfg = store.getGuild(member.guild.id);
  if (cfg.goodbyeChannel) {
    const channel = member.guild.channels.cache.get(cfg.goodbyeChannel);
    if (channel) channel.send({ embeds: [new EmbedBuilder().setColor(0x7655D9).setDescription(cfg.goodbyeMessage.replaceAll('{user}', member.user.toString()))] }).catch(() => {});
  }
});
client.on('messageCreate', async message => {
  if (!message.guild || message.author.bot || !message.member) return;
  const cfg = store.getGuild(message.guild.id);
  if (message.member.permissions.has('Administrator')) return;
  if (cfg.antiLink && /https?:\/\/|discord\.gg\//i.test(message.content)) {
    await message.delete().catch(() => {});
    return;
  }
  if (cfg.antiSpam) {
    const key = `${message.guild.id}:${message.author.id}`, now = Date.now();
    const list = (recent.get(key) || []).filter(t => now - t < 6000);
    list.push(now); recent.set(key, list);
    if (list.length >= 6) {
      await message.member.timeout(60000, 'NEXUS anti-spam').catch(() => {});
      recent.delete(key);
    }
  }
});
client.login(process.env.DISCORD_TOKEN);