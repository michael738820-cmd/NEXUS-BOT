const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } = require('discord.js');

const admin = PermissionFlagsBits.Administrator;
const purple = 0x7655D9;
const commands = [
  new SlashCommandBuilder().setName('purge').setDescription('Delete recent messages').setDefaultMemberPermissions(admin).addIntegerOption(o => o.setName('amount').setDescription('Number of messages (1-100)').setMinValue(1).setMaxValue(100).setRequired(true)),
  new SlashCommandBuilder().setName('lock').setDescription('Lock this channel for regular members').setDefaultMemberPermissions(admin),
  new SlashCommandBuilder().setName('unlock').setDescription('Unlock this channel for regular members').setDefaultMemberPermissions(admin),
  new SlashCommandBuilder().setName('protection').setDescription('Toggle an automatic protection').setDefaultMemberPermissions(admin).addStringOption(o => o.setName('type').setDescription('Protection type').setRequired(true).addChoices({name:'Anti-spam',value:'antiSpam'},{name:'Anti-link',value:'antiLink'},{name:'Anti-raid alerts',value:'antiRaid'})).addBooleanOption(o => o.setName('enabled').setDescription('Enable or disable').setRequired(true)),
  new SlashCommandBuilder().setName('welcome').setDescription('Configure welcome messages').setDefaultMemberPermissions(admin).addChannelOption(o => o.setName('channel').setDescription('Text channel').addChannelTypes(ChannelType.GuildText).setRequired(true)).addStringOption(o => o.setName('message').setDescription('Use {user} for the member').setMaxLength(1800).setRequired(true)),
  new SlashCommandBuilder().setName('goodbye').setDescription('Configure goodbye messages').setDefaultMemberPermissions(admin).addChannelOption(o => o.setName('channel').setDescription('Text channel').addChannelTypes(ChannelType.GuildText).setRequired(true)).addStringOption(o => o.setName('message').setDescription('Use {user} for the member').setMaxLength(1800).setRequired(true)),
  new SlashCommandBuilder().setName('autorole').setDescription('Set a role for new members').setDefaultMemberPermissions(admin).addRoleOption(o => o.setName('role').setDescription('Role to assign').setRequired(true)),
  new SlashCommandBuilder().setName('userinfo').setDescription('Show a member profile').setDefaultMemberPermissions(admin).addUserOption(o => o.setName('user').setDescription('Member').setRequired(false)),
  new SlashCommandBuilder().setName('serverinfo').setDescription('Show server information').setDefaultMemberPermissions(admin),
  new SlashCommandBuilder().setName('avatar').setDescription('Show a member avatar').setDefaultMemberPermissions(admin).addUserOption(o => o.setName('user').setDescription('Member').setRequired(false)),
  new SlashCommandBuilder().setName('poll').setDescription('Create a simple yes/no poll').setDefaultMemberPermissions(admin).addStringOption(o => o.setName('question').setDescription('Poll question').setMaxLength(250).setRequired(true)),
  new SlashCommandBuilder().setName('embed').setDescription('Send a purple-blue embed').setDefaultMemberPermissions(admin).addStringOption(o => o.setName('title').setDescription('Embed title').setMaxLength(256).setRequired(true)).addStringOption(o => o.setName('description').setDescription('Embed text').setMaxLength(3500).setRequired(true)),
  new SlashCommandBuilder().setName('botstats').setDescription('Show bot status').setDefaultMemberPermissions(admin)
];

async function execute(interaction, client, store) {
  if (!interaction.inGuild()) return interaction.reply({ content: 'Use this command in a server.', ephemeral: true });
  if (!interaction.memberPermissions?.has(admin)) return interaction.reply({ content: 'Administrator permission required.', ephemeral: true });
  const name = interaction.commandName;
  const embed = (title, description) => new EmbedBuilder().setColor(purple).setTitle(title).setDescription(description).setTimestamp();
  if (name === 'purge') {
    const amount = interaction.options.getInteger('amount');
    const deleted = await interaction.channel.bulkDelete(amount, true);
    return interaction.reply({ content: `Deleted ${deleted.size} eligible message(s). Messages older than 14 days cannot be bulk-deleted.`, ephemeral: true });
  }
  if (name === 'lock' || name === 'unlock') {
    const locked = name === 'lock';
    await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: locked ? false : null });
    return interaction.reply({ embeds: [embed(locked ? '🔒 Channel locked' : '🔓 Channel unlocked', `Updated ${interaction.channel}.`)] });
  }
  if (name === 'protection') {
    const type = interaction.options.getString('type'), enabled = interaction.options.getBoolean('enabled');
    store.setGuild(interaction.guildId, { [type]: enabled });
    return interaction.reply({ embeds: [embed('Protection updated', `**${type}** is now **${enabled ? 'ON' : 'OFF'}**.`)] });
  }
  if (name === 'welcome' || name === 'goodbye') {
    const channel = interaction.options.getChannel('channel'), message = interaction.options.getString('message');
    store.setGuild(interaction.guildId, name === 'welcome' ? { welcomeChannel: channel.id, welcomeMessage: message } : { goodbyeChannel: channel.id, goodbyeMessage: message });
    return interaction.reply({ embeds: [embed('Configuration saved', `${name} messages will use ${channel}.`)] });
  }
  if (name === 'autorole') {
    const role = interaction.options.getRole('role');
    store.setGuild(interaction.guildId, { autoRole: role.id });
    return interaction.reply({ embeds: [embed('Autorole saved', `New members will receive ${role} if the bot's role is high enough.`)] });
  }
  if (name === 'userinfo') {
    const user = interaction.options.getUser('user') || interaction.user;
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    return interaction.reply({ embeds: [embed(user.tag, `ID: \`${user.id}\`\nCreated: <t:${Math.floor(user.createdTimestamp/1000)}:R>\nJoined: ${member ? `<t:${Math.floor(member.joinedTimestamp/1000)}:R>` : 'Unknown'}`).setThumbnail(user.displayAvatarURL())] });
  }
  if (name === 'serverinfo') return interaction.reply({ embeds: [embed(interaction.guild.name, `Members: ${interaction.guild.memberCount}\nChannels: ${interaction.guild.channels.cache.size}\nCreated: <t:${Math.floor(interaction.guild.createdTimestamp/1000)}:D>`).setThumbnail(interaction.guild.iconURL())] });
  if (name === 'avatar') {
    const user = interaction.options.getUser('user') || interaction.user;
    return interaction.reply({ embeds: [embed(`${user.username}'s avatar`, user.displayAvatarURL({ size: 1024 }))] });
  }
  if (name === 'poll') {
    const msg = await interaction.channel.send({ embeds: [embed('📊 Poll', interaction.options.getString('question'))] });
    await msg.react('👍'); await msg.react('👎');
    return interaction.reply({ content: 'Poll posted.', ephemeral: true });
  }
  if (name === 'embed') {
    await interaction.channel.send({ embeds: [embed(interaction.options.getString('title'), interaction.options.getString('description'))] });
    return interaction.reply({ content: 'Embed sent.', ephemeral: true });
  }
  if (name === 'botstats') return interaction.reply({ embeds: [embed('NEXUS status', `Servers: ${client.guilds.cache.size}\nPing: ${client.ws.ping}ms\nUptime: ${Math.floor(client.uptime/60000)} minutes`)] });
}
module.exports = { commands, execute };