import { readFileSync } from 'fs'
import { join } from 'path'
import { ULTRA_BAILEYS_VERSION } from '../../Utils/banner'

describe('banner version', () => {
	it('matches package.json (the banner said rc13 after 7.0.1 and 7.0.2)', () => {
		const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as { version: string }
		expect(ULTRA_BAILEYS_VERSION).toBe(pkg.version)
	})
})
