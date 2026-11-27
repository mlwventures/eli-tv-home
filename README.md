# Eli Home for Samsung Tizen

A no-clutter, remote-first home screen for the Samsung UN55MU7100. It runs as a TizenBrew module and launches only the apps Eli chose.

## Included

- Prime Video â€” `evKhCgZelL.AmazonIgnitionLauncher2`
- Plex â€” `kIciSQlYEM.plex`
- Netflix â€” `org.tizen.netflix-app`
- Spotify â€” `rJeHak5zRg.Spotify`
- SiriusXM â€” visible as unavailable until an installable TV package exists

## Install

The saved TizenBrew configuration selects the GitHub module `gh/mlwventures/eli-tv-home` as its auto-launch module. To reproduce that setup, choose the GitHub repository `mlwventures/eli-tv-home` in Module Manager and select Eli Home for auto-launch.

For an npm installation, publish the package first, then add `npm/eli-tv-home`. Both routes use the entry points declared in `package.json`.

TizenBrew should keep Developer Mode host `127.0.0.1`. On this 2017 TV, enable **Autorun Last App** and disable **Autorun Smart Hub** so Eli Home returns after power-on when it was the last open app.

## Controls

- Left / Right â€” select an app
- OK â€” launch
- Red â€” show the kept-app summary
- Green â€” refresh
- Back â€” remain in the launcher

## Performance profile

The launcher is intentionally self-contained for the 2017 Tizen 3 browser: no
remote assets, web fonts, frameworks, blur filters, animated focus transitions,
or repeated textures. Focus is visible immediately, the clock updates once per
minute. The app-launch service accepts only local origins and the four
allowlisted installed app IDs; it uses the TV's loopback app API first and the
Tizen application API as a bounded fallback.

The separate read-only diagnostics route accepts the configured maintenance workstation, including its IPv4-mapped address. Run `npm test` on a development machine to check launcher and diagnostics routing with simulated TV APIs.
