const { transformJavaScriptWithBlaShield } = require('bla-agents')
const { minify } = require('terser')
const { Script } = require('node:vm')
const { gzipSync } = require('node:zlib')

// Process browser routes after minification and before webpack computes real content hashes.
module.exports = class ProtectRoutes {
  apply(compiler) {
    const name = 'ProtectRoutes'
    const { Compilation, sources } = compiler.webpack
    compiler.hooks.thisCompilation.tap(name, compilation => {
      compilation.hooks.processAssets.tapPromise({
        name, stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 10
      }, async () => {
        let count = 0
        for (const asset of compilation.getAssets()) {
          const file = asset.name
          if (!/^static\/chunks\/(?:app\/(?:.*\/)?page|pages\/.+)-[\da-f]+\.js$/i.test(file)) continue
          if (/\/(?:_not-found|_global-error|_app|_error|_document)[/-]/.test(file)) continue
          const input = asset.source.source().toString()
          const result = transformJavaScriptWithBlaShield(input, {
            seed: 'release-v1:' + file, filename: file, intensity: 'stealth',
            enableRuntimeShield: false, llmDirectives: false, sourceType: 'script'
          })
          // Isolate generated names across independently loaded routes.
          const wrapped = ';(function(){\n' + result.code + '\n}).call(self);'
          const { code: output } = await minify(wrapped, { compress: false, mangle: true, keep_fnames: true, keep_classnames: true })
          new Script(output, {filename: file})
          const extra = gzipSync(output).length - gzipSync(input).length
          if (extra > 32768) throw new Error('BLA overhead ' + extra + ' exceeds 32 KiB compressed: ' + file)
          compilation.updateAsset(file, new sources.RawSource(output))
          console.log('[BLA]', file, extra, 'additional gzip bytes')
          count++
        }
        if (!count) throw new Error('No browser route matched the protection policy')
      })
    })
  }
}

