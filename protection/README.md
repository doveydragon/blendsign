# Protected release

Use Node 24 and npm from a clean checkout. Install the usual application dependencies and configure the usual build environment first. Run `npm run build:protected`. BLA is locked separately and is only used during this build. Ordinary builds are unchanged.

This uses Webpack for production, transforms browser page chunks before final hashing and disables browser source maps. Shared chunks, layouts, server code and public files are outside this transform. Check the [BLA] lines, inspect static output for maps, and stage the resulting Next build using the normal start command.

Compare initial load, sign-in, navigation, writes, offline updates where relevant and compressed sizes against a normal build. Check console errors. Roll back by restoring the previous complete release. Obfuscation cannot keep credentials or authorisation decisions private. Keep both server-side.
