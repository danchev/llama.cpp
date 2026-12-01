import SettingsChat from '#lib/components/app/settings/SettingsChat/SettingsChat.svelte';
import { CONFIG_LOCALSTORAGE_KEY, SETTINGS_KEYS } from '#lib/constants/index.ts';
import { mcpStore } from '#lib/stores/mcp/index.svelte.ts';
import { settingsStore } from '#lib/stores/settings/index.svelte.ts';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

const MCP_SERVER = { enabled: true, url: 'https://mcp.example.com', useProxy: true };

describe('SettingsChat save', () => {
	afterEach(() => {
		localStorage.removeItem(CONFIG_LOCALSTORAGE_KEY);
		settingsStore.initialize();
	});

	it('keeps the settings draft clean after an MCP-only change', async () => {
		settingsStore.initialize();
		const screen = render(SettingsChat);

		mcpStore.addServer(MCP_SERVER);

		await expect
			.element(screen.getByRole('button', { name: 'Save settings' }))
			.not.toBeInTheDocument();
	});

	it('preserves an MCP server added while the settings dialog is open', async () => {
		settingsStore.initialize();
		const screen = render(SettingsChat);
		const livePreview = settingsStore.config[SETTINGS_KEYS.LIVE_MARKDOWN_PREVIEW];
		const server = mcpStore.addServer(MCP_SERVER);

		await screen
			.getByRole('checkbox', { name: 'Live markdown preview in the message input' })
			.click();
		await screen.getByRole('button', { name: 'Save settings' }).click();

		settingsStore.initialize();

		expect(settingsStore.config[SETTINGS_KEYS.LIVE_MARKDOWN_PREVIEW]).toBe(!livePreview);
		expect(mcpStore.getServers()).toContainEqual(
			expect.objectContaining({ id: server.id, useProxy: true })
		);
	});
});
