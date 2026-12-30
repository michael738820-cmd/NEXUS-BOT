require('dotenv').config();
const { REST, Routes } = require('discord.js');
const { commands } = require('./commands');

if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) throw new Error('Set DISCORD_TOKEN and CLIENT_ID in .env');
const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
(async () => {
  const body = commands.map(c => c.toJSON());
  if (process.env.GUILD_ID) {
    await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body });
    console.log(`Registered ${body.length} guild commands.`);
  } else {
    await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body });
    console.log(`Registered ${body.length} global commands. Global updates may take time.`);
  }
})().catch(err => { console.error(err); process.exit(1); });