import { compareVersions, getPackageManager, getPackageVersionsFromRegistry, getVersionType } from './package'

const assertEqual = (testRes: unknown, expectedRes: unknown, label: string) => {
	if (testRes !== expectedRes)
		throw new Error(
			`[${label}] Expected result "${String(expectedRes)}" is not equal to test result "${String(testRes)}"`,
		)
	console.log(`✔ ${label}: ${String(testRes)}`)
}

///////////////////////////////////////////////////////////////////////////////////////////////////
// getVersionType
///////////////////////////////////////////////////////////////////////////////////////////////////

assertEqual(getVersionType('1.2.3', '2.0.0'), 'major', 'major bump')
assertEqual(getVersionType('1.2.3', '1.3.0'), 'minor', 'minor bump')
assertEqual(getVersionType('1.2.3', '1.2.4'), 'patch', 'patch bump')
assertEqual(getVersionType('1.2.3', '1.2.3-alpha.1'), 'prerelease', 'release to prerelease')
assertEqual(getVersionType('1.2.3-alpha.1', '1.2.3'), 'prerelease', 'prerelease to release')
assertEqual(getVersionType('1.2.3', '1.2.3+build.001'), 'build', 'build metadata')
assertEqual(getVersionType('1.2.3', '1.2.3'), 'latest', 'same version')

// The type is based on the difference, not on the direction of the change.
assertEqual(getVersionType('2.0.0', '1.0.0'), 'major', 'major downgrade')
assertEqual(getVersionType('1.2.3+build.001', '1.2.3+build.002'), 'build', 'build metadata change')
assertEqual(getVersionType('2.0.0-alpha.1', '2.0.0-alpha.2'), 'prerelease', 'prerelease change')

///////////////////////////////////////////////////////////////////////////////////////////////////
// compareVersions
///////////////////////////////////////////////////////////////////////////////////////////////////

assertEqual(compareVersions('1.0.0', '1.0.0'), 0, 'equal versions')
assertEqual(compareVersions('1.0.0', '2.0.0'), -1, 'older major')
assertEqual(compareVersions('2.0.0', '1.0.0'), 1, 'newer major')
assertEqual(compareVersions('1.2.0', '1.3.0'), -1, 'older minor')
assertEqual(compareVersions('1.2.3', '1.2.4'), -1, 'older patch')
assertEqual(compareVersions('1.2.3-alpha.1', '1.2.3'), -1, 'prerelease is lower than release')
assertEqual(compareVersions('1.2.3', '1.2.3-alpha.1'), 1, 'release is higher than prerelease')
assertEqual(compareVersions('1.2.3-alpha.1', '1.2.3-alpha.2'), -1, 'prerelease ordering')
assertEqual(compareVersions('1.2.3+build.001', '1.2.3+build.002'), 0, 'build metadata is ignored in precedence')

///////////////////////////////////////////////////////////////////////////////////////////////////
// getPackageManager
///////////////////////////////////////////////////////////////////////////////////////////////////

const packageManager = await getPackageManager()
console.log(`✔ package manager: ${packageManager ?? 'not detected'}`)

// You can also check a specific directory:
const packageManagerInCwd = await getPackageManager(process.cwd())
console.log(`✔ package manager in "${process.cwd()}": ${packageManagerInCwd ?? 'not detected'}`)

///////////////////////////////////////////////////////////////////////////////////////////////////
// getPackageVersionsFromRegistry
///////////////////////////////////////////////////////////////////////////////////////////////////

// Network request. Enable it explicitly to avoid running it in tests/offline environments.
if (process.env.CLIPPIUM_EXAMPLE_REGISTRY === '1') {
	const versions = await getPackageVersionsFromRegistry('clippium')
	console.log(`✔ clippium versions published: ${versions.length}`)
	console.log(versions.slice(-5))
}
