# Polaris
## Quickstart

1. Install dependencies and build:

   ```bash
   npm install
   npm run build
   ```

2. Copy the manifest into the build output:

   ```bash
   cp src\manifest.json dist\    # fill in browser_specific_settings.gecko.id 
   ```

3. Run with Firefox Developer API keys:

   ```powershell
   npx web-ext sign --source-dir dist --channel unlisted --api-key $env:AMO_JWT_ISSUER --api-secret $env:AMO_JWT_SECRET
   ```
   The signed `.xpi` is written to `web-ext-artifacts\`.

4. Set as Firefox Homepage 
   - Open a new tab
   - Settings → `Home and startup` → `Homepage` → `New windows` → `Custom URLs...` → `Replace with current open pages`

5. Set as Firefox startup page
   - Set about:config flag `browser.startup.homepage` to `moz-extension://EXTENSION-ID/index.html`

## Credit
   Adapted from [nightTab](https://github.com/zombieFox/nightTab)  
   Themed with [catppuccin](https://github.com/catppuccin/catppuccin)

## License
Licensed under the [GNU GPL v3.0](LICENSE)
